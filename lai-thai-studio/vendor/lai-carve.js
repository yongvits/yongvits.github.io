/* Engraved relief built from nested vector offsets. Each cross-section is
 * a real contour, not an irregular sampled heightfield. Rings are shared by
 * adjoining bands; analytic profile normals follow the direction of each ring. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./clipper-6.4.2.js'),require('./lai-round.js'));
 else root.LaiCarve=factory(root.ClipperLib,root.LaiRound);
})(typeof globalThis!=='undefined'?globalThis:this,function(C,R){
 const S=1e6,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),key=(a,b)=>a<b?a+':'+b:b+':'+a;
 let cache=new WeakMap();
 const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 function clean(path,tol=7){return C.Clipper.CleanPolygon(path,tol).filter((p,i,a)=>i===0||p.X!==a[i-1].X||p.Y!==a[i-1].Y)}
 function bounds(path){let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;for(const p of path){x0=Math.min(x0,p.X);x1=Math.max(x1,p.X);y0=Math.min(y0,p.Y);y1=Math.max(y1,p.Y)}return {x0,x1,y0,y1}}
 function offset(paths,d){
  if(d<=0)return paths;
  const co=new C.ClipperOffset(2,Math.max(12,Math.min(160,d*0.012)));
  co.AddPaths(paths,C.JoinType.jtRound,C.EndType.etClosedPolygon);
  const out=new C.Paths();co.Execute(out,-d);
  return out.map(p=>clean(p)).filter(p=>p.length>=3&&Math.abs(C.Clipper.Area(p))>25);
 }
 function ring(path,t,vertices,normals){
  const idx=[],xy=[],n=path.length;
  for(let i=0;i<n;i++){
   const a=path[(i+n-1)%n],b=path[i],c=path[(i+1)%n];
   const u=[b.X-a.X,b.Y-a.Y],v=[c.X-b.X,c.Y-b.Y],l=Math.hypot(...u)||1,m=Math.hypot(...v)||1;
   let nx=-u[1]/l-v[1]/m,ny=u[0]/l+v[0]/m;const q=Math.hypot(nx,ny)||1;nx/=q;ny/=q;
   idx.push(vertices.length);xy.push([b.X/S,b.Y/S]);vertices.push([b.X/S,b.Y/S,t]);normals.push([nx,ny]);
  }
  return {path,t,idx,xy,abs:Math.abs(C.Clipper.Area(path)),box:bounds(path),parent:null,depth:0};
 }
 function triangles(T,rings,out,vertices){
  // Nesting of the union of two contour levels is the geometric difference:
  // the shallower contours alternately enclose the deeper contours.
  const all=rings.slice().sort((a,b)=>b.abs-a.abs);
  const nodes=all.map(r=>({r,parent:null,depth:0,children:[]}));
  for(let i=0;i<nodes.length;i++){
   const n=nodes[i],p=n.r.path[0],b=n.r.box;
   for(let j=i-1;j>=0;j--){
    const m=nodes[j],B=m.r.box;
    if(b.x0<B.x0||b.x1>B.x1||b.y0<B.y0||b.y1>B.y1)continue;
    if(C.Clipper.PointInPolygon(p,m.r.path)===1){n.parent=m;n.depth=m.depth+1;m.children.push(n);break}
   }
  }
  for(const n of nodes){
   if(n.depth%2)continue;
   const rings=[n.r,...n.children.map(x=>x.r)],flat=rings.flatMap(r=>r.idx);
   const vec=rings.map(r=>r.xy.map(p=>new T.Vector2(...p)));
   const faces=T.ShapeUtils.triangulateShape(vec[0],vec.slice(1));
   let expect=rings[0].abs;for(const hole of rings.slice(1))expect-=hole.abs;
   let sum=0;
   for(const f of faces){
    let a=flat[f[0]],b=flat[f[1]],c=flat[f[2]];if(a===undefined||b===undefined||c===undefined)return false;
    const z=area(vertices[a],vertices[b],vertices[c]);if(Math.abs(z)<1e-15)continue;
    if(z<0)[b,c]=[c,b];
    sum+=Math.abs(z)*.5;out.push(a,b,c);
   }
   if(Math.abs(sum-expect/(S*S))>Math.max(1e-8,expect/(S*S)*.00008))return false;
  }
  return true;
 }
 function check(indices){
  const edges=new Map();
  for(let i=0;i<indices.length;i+=3)for(let j=0;j<3;j++){const k=key(indices[i+j],indices[i+(j+1)%3]);edges.set(k,(edges.get(k)||0)+1)}
  return [...edges.values()].every(n=>n===2);
 }
 function plan(T,shape,detail,q,source){
  const tag=detail+':'+q;
  if(source&&cache.get(source)?.tag===tag)return cache.get(source).plan;
  const original=R.shapeData(T,shape,q).map(r=>clean(r.map(p=>({X:Math.round(p[0]*S),Y:Math.round(p[1]*S)})))).filter(p=>p.length>=3);
  if(!original.length)return null;
  const count=original.reduce((sum,p)=>sum+p.length,0);
  // An entire perforated panel can contain tens of thousands of contour
  // vertices. Use the established simpler relief for that individual piece.
  if(count>2200)return null;
  const box=bounds(original[0]);let hi=Math.min(box.x1-box.x0,box.y1-box.y0)*.52,lo=0;
  if(hi<20)return null;
  for(let i=0;i<11;i++){const mid=(hi+lo)/2;if(offset(original,mid).length)lo=mid;else hi=mid}
  if(lo<=10)return null;
  const layers=[22,32,46,64][clamp(detail-1,0,3)];
  // Keep an upper bound for intricate source contours and tiny ornamental details.
  const fineLimit=lo/S<.012?16:lo/S<.020?26:layers;
  const steps=Math.max(12,Math.min(layers,fineLimit,Math.floor(52000/Math.max(1,count))));
  const vertices=[],normals=[],levels=[],idx=[];
  const first=original.map(p=>ring(p,0,vertices,normals));levels.push(first);
  for(let i=1;i<=steps;i++){
   const t=i/(steps+1),paths=offset(original,lo*t);if(!paths.length)break;
   const next=paths.map(p=>ring(p,t,vertices,normals));
   if(!triangles(T,[...levels.at(-1),...next],idx,vertices))return null;
   levels.push(next);
  }
  if(!triangles(T,levels.at(-1),idx,vertices))return null;
  // Use only the original perimeter for the flat back, preserving closed shells.
  const backmap=new Map();
  for(const r of first)for(const i of r.idx){backmap.set(i,vertices.length);vertices.push([vertices[i][0],vertices[i][1],-1]);normals.push([0,0])}
  const back=[];
  if(!triangles(T,first,back,vertices))return null;
  for(let i=0;i<back.length;i+=3)idx.push(backmap.get(back[i]),backmap.get(back[i+2]),backmap.get(back[i+1]));
  for(const r of first)for(let i=0;i<r.idx.length;i++){const a=r.idx[i],b=r.idx[(i+1)%r.idx.length];idx.push(backmap.get(a),backmap.get(b),b,backmap.get(a),b,a)}
  if(!check(idx))return null;
  const result={vertices,normals,idx,peak:lo/S,steps,lastT:levels.at(-1)[0]?.t||0};
  if(source)cache.set(source,{tag,plan:result});return result;
 }
 function create(T,shape,options={}){
  const {depth=.10,detail=3,q=1,round=.8,ridge=.8,grooves=3,source}=options;
  const P=plan(T,shape,detail,q,source);if(!P)return null;
  const {vertices,normals,idx,peak,steps,lastT}=P;
  const base=Math.min(.004,depth*.08),amp=(depth-base)*clamp(Math.sqrt(peak/.065),.15,1);
  const bands=Math.min(clamp(grooves|0,0,5),Math.max(0,Math.floor(peak/.007)),Math.floor(steps/11));
  const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
  // Rounded crest and clean continuous narrow incisions. The groove profile is
  // sampled at identical distances for every point along a contour.
  function h(t){
   t=clamp(t,0,1);
   const dome=(1-round)*(1-(1-t)**1.6)+round*Math.sin(Math.PI*t*.5);
   let z=dome;
   if(bands&&ridge){
    const fade=smooth(t/.13)*smooth((1-t)/.15),w=.19/(bands+1);
    for(let j=1;j<=bands;j++){
     const c=.08+.81*j/(bands+1);
     const valley=Math.exp(-(((t-c)/w)**2)),lip=Math.exp(-(((t-c-w*1.5)/(w*1.15))**2));
     z+=ridge*fade*(-.23*valley+.045*lip);
    }
   }
   return base+amp*clamp(z,0,1);
  }
  const p=new Float32Array(vertices.length*3),normal=new Float32Array(p.length);
  for(let i=0;i<vertices.length;i++){
   const v=vertices[i],t=v[2];p[i*3]=v[0];p[i*3+1]=v[1];p[i*3+2]=t<0?0:h(t);
   if(t<0){normal[i*3+2]=-1;continue;}
   const delta=.001,deriv=t>=lastT-1e-6?0:(h(Math.min(1,t+delta))-h(Math.max(0,t-delta)))/(Math.min(1,t+delta)-Math.max(0,t-delta))/peak;
   const nx=-normals[i][0]*deriv,ny=-normals[i][1]*deriv,len=Math.hypot(nx,ny,1);
   normal[i*3]=nx/len;normal[i*3+1]=ny/len;normal[i*3+2]=1/len;
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(normal,3));g.setIndex(idx);g.computeBoundingBox();g.computeBoundingSphere();g.userData.carvingBands=bands;g.userData.contourCarve=true;return g;
 }

 // Smooth edge-only round-over. Real inward contour offsets form a circular
 // fillet from the original upright wall into a flat face; no decorative
 // oscillations or arbitrary heightfield noise. No outward silhouette growth.
 function edge(T,shape,{depth=.08,radius=.045,segments=8,q=1}={}){
  if(radius<=1e-6)return null;
  const original=R.shapeData(T,shape,q).map(r=>clean(r.map(p=>({X:Math.round(p[0]*S),Y:Math.round(p[1]*S)})),3)).filter(p=>p.length>=3);
  if(!original.length||original.reduce((n,r)=>n+r.length,0)>6000)return null;
  const box=bounds(original[0]);
  let hi=Math.min(box.x1-box.x0,box.y1-box.y0)*.51,lo=0;
  for(let i=0;i<12;i++){const mid=(hi+lo)/2;if(offset(original,mid).length)lo=mid;else hi=mid}
  const requested=Math.min(radius,depth*.88,lo/S*.92);
  if(requested<.00004)return null;
  function build(rad){
   const vertices=[],normals=[],idx=[],first=original.map(p=>ring(p,0,vertices,normals));let prev=first;
   const N=Math.max(3,Math.min(14,segments|0)),angles=[0];
   for(let i=1;i<=N;i++){
    const angle=i*Math.PI/(2*N),d=rad*S*(1-Math.cos(angle));
    if(d-rad*S*(1-Math.cos(angles.at(-1)))<12&&i<N)continue;
    const paths=offset(original,d);
    if(!paths.length)return null;
    const next=paths.map(p=>ring(p,angle,vertices,normals));
    if(!triangles(T,[...prev,...next],idx,vertices))return null;
    prev=next;angles.push(angle);
   }
   if(!triangles(T,prev,idx,vertices))return null;
   const backmap=new Map();
   for(const r of first)for(const i of r.idx){backmap.set(i,vertices.length);vertices.push([vertices[i][0],vertices[i][1],-1]);normals.push([0,0])}
   const back=[];
   if(!triangles(T,first,back,vertices))return null;
   for(let j=0;j<back.length;j+=3)idx.push(backmap.get(back[j]),backmap.get(back[j+2]),backmap.get(back[j+1]));
   for(const r of first)for(let j=0;j<r.idx.length;j++){const a=r.idx[j],b=r.idx[(j+1)%r.idx.length];idx.push(backmap.get(a),backmap.get(b),b,backmap.get(a),b,a)}
   if(!check(idx))return null;
   const p=new Float32Array(vertices.length*3),n=new Float32Array(p.length);
   for(let i=0;i<vertices.length;i++){
    const [x,y,t]=vertices[i],a=i*3;p[a]=x;p[a+1]=y;p[a+2]=t<0?0:depth-rad+rad*Math.sin(t);
    if(t<0)n[a+2]=-1;
    else {n[a]=-normals[i][0]*Math.cos(t);n[a+1]=-normals[i][1]*Math.cos(t);n[a+2]=Math.sin(t)}
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(n,3));g.setIndex(idx);g.computeBoundingBox();g.computeBoundingSphere();g.userData.edgeRadius=rad;g.userData.edgeOnly=true;return g;
  }
  for(const multiplier of [1,.75,.5,.25]){const g=build(requested*multiplier);if(g)return g}
  return null;
 }
 return {create,edge,clearCache:()=>{cache=new WeakMap()}};

});
