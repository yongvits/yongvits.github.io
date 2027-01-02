/* Adaptive inward round-over: exact original silhouette, locally limited radius,
 * closed caps triangulated on the actual inset contours. No outward swelling. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./clipper-6.4.2.js'));
 else root.LaiRound=factory(root.ClipperLib);
})(typeof globalThis!=='undefined'?globalThis:this,function(C){
 const EPS=1e-9,S=1e7;
 function area(r){let a=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];a+=p[0]*q[1]-q[0]*p[1]}return a*.5}
 const norm=(x,y)=>{const l=Math.hypot(x,y)||1;return [x/l,y/l]};
 function ring(points,outer){
  let p=points.filter((v,i)=>{const q=points[(i+points.length-1)%points.length];return Math.hypot(v[0]-q[0],v[1]-q[1])>EPS});
  if((area(p)>0)!==outer)p.reverse();return p;
 }
 function shapeData(T,shape,q){const x=shape.extractPoints(q);return [ring(x.shape.map(p=>[p.x,p.y]),true),...x.holes.map(h=>ring(h.map(p=>[p.x,p.y]),false))].filter(p=>p.length>=3)}
 function valid(T,rings){
  const expect=rings.reduce((a,r)=>a+area(r),0);if(expect<=EPS||area(rings[0])<=0||rings.slice(1).some(r=>area(r)>=0))return null;
  const c=new C.Clipper();c.StrictlySimple=true;
  const ps=rings.map(r=>r.map(p=>({X:Math.round(p[0]*S),Y:Math.round(p[1]*S)})));
  c.AddPaths(ps,C.PolyType.ptSubject,true);const tree=new C.PolyTree();
  if(!c.Execute(C.ClipType.ctUnion,tree,C.PolyFillType.pftNonZero,C.PolyFillType.pftNonZero))return null;
  const paths=C.Clipper.PolyTreeToPaths(tree),actual=paths.reduce((a,r)=>a+C.Clipper.Area(r),0)/(S*S);
  if(paths.length!==rings.length||Math.abs(actual-expect)>Math.max(1e-8,expect*0.000015))return null;
  const contours=rings.map(r=>r.map(p=>new T.Vector2(...p)));
  const faces=T.ShapeUtils.triangulateShape(contours[0],contours.slice(1)),p=rings.flat();let sum=0;
  for(const [a,b,c] of faces){const u=p[a],v=p[b],w=p[c];sum+=Math.abs((v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]))*.5}
  if(Math.abs(sum-expect)>Math.max(2e-8,expect*.00002))return null;
  // Earcut can omit near-collinear boundary vertices. Reject such a cap rather
  // than joining a mismatched edge to its wall; the caller keeps that detail sharp.
  const edges=new Map(),ek=(a,b)=>a<b?a+':'+b:b+':'+a;
  for(const f of faces)for(let i=0;i<3;i++){const k=ek(f[i],f[(i+1)%3]);edges.set(k,(edges.get(k)||0)+1)}
  let offset=0;for(const r of rings){for(let i=0;i<r.length;i++){const k=ek(offset+i,offset+(i+1)%r.length);if(edges.get(k)!==1)return null;edges.delete(k)}offset+=r.length}
  if([...edges.values()].some(v=>v!==2))return null;
  return faces;
 }
 function make(T,shape,depth,radius,segments=3,q=1){
  const rings=shapeData(T,shape,q);if(!rings.length||!(radius>1e-6))return null;
  const vertexCount=rings.reduce((s,r)=>s+r.length,0);
  // Extremely dense perforated components remain exact/sharp rather than freezing mobile Safari.
  if(vertexCount>6000)return null;
  const xs=rings[0].map(p=>p[0]),ys=rings[0].map(p=>p[1]);
  const r=Math.min(.12,depth*.42,(Math.max(...xs)-Math.min(...xs))*.20,(Math.max(...ys)-Math.min(...ys))*.20),requested=Math.min(1,radius/r);
  let n=0;const all=[],grid=new Map(),cell=Math.max(r*2.5,.0001),key=(x,y)=>Math.floor(x/cell)+','+Math.floor(y/cell);
  // Interior-facing bisector, clipped at acute tips; shape stays within source.
  const moves=rings.map((v,ri)=>v.map((p,i)=>{
   const a=v[(i+v.length-1)%v.length],b=v[(i+1)%v.length],d1=norm(p[0]-a[0],p[1]-a[1]),d2=norm(b[0]-p[0],b[1]-p[1]);
   const u=norm(-d1[1]-d2[1],d1[0]+d2[0]),m=Math.min(2.0,1/Math.max(.50,u[0]*(-d1[1])+u[1]*d1[0]));
   const obj={p,u,m,ri,i,lim:r};all.push(obj);const k=key(...p);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(obj);n++;return obj;
  }));
  for(const o of all){
   const [x,y]=o.p,[nx,ny]=o.u,ix=Math.floor(x/cell),iy=Math.floor(y/cell);
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const v of grid.get((ix+a)+','+(iy+b))||[]){
    if(v===o||(v.ri===o.ri&&Math.min(Math.abs(v.i-o.i),rings[o.ri].length-Math.abs(v.i-o.i))<=2))continue;
    const dx=v.p[0]-x,dy=v.p[1]-y,d=Math.hypot(dx,dy);
    if(d>EPS && d<r*2.5 && (nx*v.u[0]+ny*v.u[1])<-.15 && (dx*nx+dy*ny)>d*.22){o.lim=Math.min(o.lim,d*.38/o.m)}
   }
  }
  let factor=1,cap,faces;
  function inset(t){return moves.map(row=>row.map(o=>[o.p[0]+o.u[0]*o.m*o.lim*t,o.p[1]+o.u[1]*o.m*o.lim*t]))}
  // Validate intermediate rings as well; thin grooves and independent islands survive.
  for(let tries=0;tries<9;tries++,factor*=.5){
   cap=inset(factor);faces=valid(T,cap);
   if(faces&&valid(T,inset(factor*.5)))break;faces=null;
  }
  if(!faces||factor<.003)return null;
  factor*=requested;cap=inset(factor);faces=valid(T,cap);
  if(!faces)return null;
  const pos=[],normal=[],index=[],rows=[],N=Math.max(2,Math.min(5,segments|0));
  const pushRow=(theta,front)=>{
   const f=1-Math.cos(theta),sin=Math.sin(theta),cos=Math.cos(theta),row=[];
   for(const v of moves){const rr=[];for(const o of v){const rad=o.lim*factor,off=rad*o.m*f,z=front?depth-rad+rad*sin:rad-rad*sin;
    rr.push(pos.length/3);pos.push(o.p[0]+o.u[0]*off,o.p[1]+o.u[1]*off,z);normal.push(-o.u[0]*cos,-o.u[1]*cos,(front?1:-1)*sin);
   }row.push(rr)}return row;
  };
  // Back cap -> back shoulder -> straight side -> front shoulder -> front cap.
  // Each row shares vertices with its adjacent bands and the caps.
  for(let k=N;k>=0;k--)rows.push(pushRow(k*Math.PI/(2*N),false));
  for(let k=0;k<=N;k++)rows.push(pushRow(k*Math.PI/(2*N),true));
  for(let k=0;k<rows.length-1;k++)for(let j=0;j<rings.length;j++){const a=rows[k][j],b=rows[k+1][j];for(let i=0;i<a.length;i++){const l=(i+1)%a.length;index.push(a[i],a[l],b[l],a[i],b[l],b[i])}}
  const back=rows[0].flat(),front=rows.at(-1).flat();
  // Earcut face order explicitly normalized against the inset planar positions.
  const xy=cap.flat();for(let [a,b,c] of faces){const A=xy[a],B=xy[b],D=xy[c];if((B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0])<0)[b,c]=[c,b];index.push(front[a],front[b],front[c],back[a],back[c],back[b])}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3));geo.setIndex(index);geo.computeBoundingBox();geo.computeBoundingSphere();geo.userData.roundRadius=r*factor;return geo;
 }
 return {make,shapeData,valid};
});
