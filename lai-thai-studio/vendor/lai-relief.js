/* Sculpted bas-relief from vector contours. Conforming triangle refinement of
 * the exact planar cap, distance-to-contour height field, smooth normals,
 * a closed flat underside and perimeter. No image shading baked into the mesh. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory(require('./lai-round.js'));
 else root.LaiRelief=factory(root.LaiRound);
})(typeof globalThis!=='undefined'?globalThis:this,function(R){
 const cache=new WeakMap(),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const ek=(a,b)=>a<b?a+':'+b:b+':'+a;
 const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 function boundaryEdges(faces){const e=new Map();for(const f of faces)for(let k=0;k<3;k++){const a=f[k],b=f[(k+1)%3],key=ek(a,b);if(e.has(key))e.get(key).count++;else e.set(key,{a,b,count:1})}return e}
 // Constrained Delaunay-style flips: preserve every contour edge, replace
 // skinny diagonal fans with locally better triangles. Never flip a concave quad.
 function fairMesh(p,faces,border){
  for(let pass=0;pass<8;pass++){
   const adj=new Map(),locked=new Set();
   for(let fi=0;fi<faces.length;fi++){const f=faces[fi];for(let k=0;k<3;k++){const a=f[k],b=f[(k+1)%3],c=f[(k+2)%3],key=ek(a,b);if(!adj.has(key))adj.set(key,[]);adj.get(key).push({a,b,c,fi})}}
   let changed=0;
   const cot=(a,b,c)=>((a[0]-c[0])*(b[0]-c[0])+(a[1]-c[1])*(b[1]-c[1]))/Math.max(1e-16,Math.abs(area(a,b,c)));
   for(const pair of adj.values()){
    if(pair.length!==2)continue;const A=pair[0],B=pair[1],a=A.a,b=A.b,c=A.c,d=B.c;
    if(locked.has(A.fi)||locked.has(B.fi)||c===d||adj.has(ek(c,d)))continue;
    if(area(p[c],p[d],p[b])<=1e-13||area(p[d],p[c],p[a])<=1e-13)continue;
    if(cot(p[a],p[b],p[c])+cot(p[a],p[b],p[d])>=-.025)continue;
    faces[A.fi]=[c,d,b];faces[B.fi]=[d,c,a];adj.set(ek(c,d),[]);locked.add(A.fi);locked.add(B.fi);changed++;
   }
   if(!changed)break;
  }
  const incidence=Array.from({length:p.length},()=>[]),near=Array.from({length:p.length},()=>new Set());
  for(const f of faces)for(let k=0;k<3;k++){const i=f[k];incidence[i].push(f);near[i].add(f[(k+1)%3]);near[i].add(f[(k+2)%3])}
  // Sequential relaxation avoids simultaneous edge crossings. Only move points
  // strictly inside the original cap and keep positive areas.
  for(let pass=0;pass<4;pass++)for(let i=0;i<p.length;i++){
   if(border.has(i)||near[i].size<3)continue;let x=0,y=0;for(const j of near[i]){x+=p[j][0];y+=p[j][1]}
   const old=p[i],dest=[x/near[i].size,y/near[i].size];
   let strength=.40;for(let tries=0;tries<4;tries++,strength*=.5){
    p[i]=[old[0]+(dest[0]-old[0])*strength,old[1]+(dest[1]-old[1])*strength];
    if(incidence[i].every(f=>area(p[f[0]],p[f[1]],p[f[2]])>1e-14))break;p[i]=old;
   }
  }
 }
 function distanceFunction(rings){
  const edges=[];for(const rr of rings)for(let i=0;i<rr.length;i++){const a=rr[i],b=rr[(i+1)%rr.length];const vx=b[0]-a[0],vy=b[1]-a[1];edges.push([a[0],a[1],vx,vy,vx*vx+vy*vy])}
  function dist2(p,e){let x=p[0]-e[0],y=p[1]-e[1],t=e[4]?clamp((x*e[2]+y*e[3])/e[4],0,1):0;return (x-t*e[2])**2+(y-t*e[3])**2}
  if(edges.length<100)return p=>Math.sqrt(edges.reduce((d,e)=>Math.min(d,dist2(p,e)),Infinity));
  const cell=.06,bins=new Map(),key=(x,y)=>x+','+y;
  for(let i=0;i<edges.length;i++){const e=edges[i],x=e[0],y=e[1],u=x+e[2],v=y+e[3];for(let a=Math.floor(Math.min(x,u)/cell);a<=Math.floor(Math.max(x,u)/cell);a++)for(let b=Math.floor(Math.min(y,v)/cell);b<=Math.floor(Math.max(y,v)/cell);b++){const k=key(a,b);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(i)}}
  return p=>{
   const x=Math.floor(p[0]/cell),y=Math.floor(p[1]/cell);let d=Infinity;const seen=new Set();
   for(let r=0;r<80;r++){
    for(let i=x-r;i<=x+r;i++)for(let j=y-r;j<=y+r;j++){
     if(r&&Math.abs(i-x)!==r&&Math.abs(j-y)!==r)continue;
     for(const n of bins.get(key(i,j))||[]){if(seen.has(n))continue;seen.add(n);d=Math.min(d,dist2(p,edges[n]))}
    }
    const border=Math.min(p[0]-(x-r)*cell,(x+r+1)*cell-p[0],p[1]-(y-r)*cell,(y+r+1)*cell-p[1]);
    if(d<=border*border)return Math.sqrt(d);
   }
   return Math.sqrt(edges.reduce((d,e)=>Math.min(d,dist2(p,e)),d));
  }
 }
 function plan(T,shape,detail,q,source){
  const key=detail+':'+q;
  if(source&&cache.has(source)){const c=cache.get(source);if(c.key===key)return c.plan}
  const rings=R.shapeData(T,shape,q);if(!rings.length)return null;
  const p=rings.flat(),r=rings.map(a=>a.map(v=>new T.Vector2(...v)));
  let faces=T.ShapeUtils.triangulateShape(r[0],r.slice(1)).map(f=>area(p[f[0]],p[f[1]],p[f[2]])<0?[f[0],f[2],f[1]]:f);
  const unique=new Set();faces=faces.filter(f=>{const k=f.slice().sort((a,b)=>a-b).join(':');if(unique.has(k)||Math.abs(area(p[f[0]],p[f[1]],p[f[2]]))<1e-14)return false;unique.add(k);return true});
  if(!faces.length||[...boundaryEdges(faces).values()].some(e=>e.count>2))return null;
  // Some native tessellations omit collinear points; the boundary is the actual
  // triangulated contour, not an independent approximation.
  const target=[.034,.019,.010,.0065][clamp((detail|0)-1,0,3)];
  const initialCount=faces.length,areaSum=faces.reduce((n,f)=>n+Math.abs(area(p[f[0]],p[f[1]],p[f[2]]))*.5,0);
  // Bound refinement by actual area and source detail rather than repeatedly
  // subdividing long skinny Earcut triangles into millions of faces.
  const budget=Math.max(initialCount*2+16,Math.min([8500,20000,48000,90000][clamp((detail|0)-1,0,3)],Math.ceil(initialCount*3+areaSum/(target*target)*4+24)));
  let edges=boundaryEdges(faces);
  for(let pass=0;pass<12;pass++){
   const border=new Set();for(const e of edges.values())if(e.count===1){border.add(e.a);border.add(e.b)}
   const mids=new Map(),candidates=[];
   for(const [k,e] of edges){
    const a=p[e.a],b=p[e.b],len=Math.hypot(a[0]-b[0],a[1]-b[1]);
    if(len>target || (pass===0&&e.count===2&&border.has(e.a)&&border.has(e.b))){
     candidates.push({k,e,len,force:pass===0&&e.count===2&&border.has(e.a)&&border.has(e.b)});
    }
   }
   candidates.sort((a,b)=>Number(b.force)-Number(a.force)||b.len-a.len);
   let remaining=budget-faces.length;for(const {k,e} of candidates){
    if(remaining<e.count)continue;remaining-=e.count;const a=p[e.a],b=p[e.b];mids.set(k,p.length);p.push([(a[0]+b[0])*.5,(a[1]+b[1])*.5])
   }
   if(!mids.size)break;
   const next=[];
   for(const [a,b,c] of faces){
    const ab=mids.get(ek(a,b)),bc=mids.get(ek(b,c)),ca=mids.get(ek(c,a)),n=Number(ab!==undefined)+Number(bc!==undefined)+Number(ca!==undefined);
    if(n===0)next.push([a,b,c]);
    else if(n===3)next.push([a,ab,ca],[ab,b,bc],[ca,bc,c],[ab,bc,ca]);
    else if(n===1){
     if(ab!==undefined)next.push([a,ab,c],[ab,b,c]);
     else if(bc!==undefined)next.push([b,bc,a],[bc,c,a]);
     else next.push([c,ca,b],[ca,a,b]);
    }else{
     if(ca===undefined)next.push([ab,b,bc],[a,ab,bc],[a,bc,c]);
     else if(ab===undefined)next.push([bc,c,ca],[b,bc,ca],[b,ca,a]);
     else next.push([ca,a,ab],[c,ca,ab],[c,ab,b]);
    }
   }
   faces=next;edges=boundaryEdges(faces);
   if(faces.length>175000)break;
  }
  // A tiny isolated motif still receives a sculpted crest.
  const border=new Set();for(const e of edges.values())if(e.count===1){border.add(e.a);border.add(e.b)}
  const detailed=[];
  for(const f of faces){
   if(f.every(i=>border.has(i))&&Math.abs(area(...f.map(i=>p[i])))>1e-14){
    const v=f.map(i=>p[i]),m=p.length;p.push([(v[0][0]+v[1][0]+v[2][0])/3,(v[0][1]+v[1][1]+v[2][1])/3]);detailed.push([f[0],f[1],m],[f[1],f[2],m],[f[2],f[0],m])
   }else detailed.push(f)
  }
  faces=detailed;fairMesh(p,faces,border);edges=boundaryEdges(faces);if([...edges.values()].some(e=>e.count>2))return null;
  const boundaryDegree=new Map();for(const e of edges.values())if(e.count===1){boundaryDegree.set(e.a,(boundaryDegree.get(e.a)||0)+1);boundaryDegree.set(e.b,(boundaryDegree.get(e.b)||0)+1)}
  if([...boundaryDegree.values()].some(d=>d!==2))return null;
  const used=new Set(faces.flat()),getDistance=distanceFunction(rings);
  const d=new Float32Array(p.length);
  let max=0;for(const i of used){d[i]=border.has(i)?0:getDistance(p[i]);max=Math.max(max,d[i]);}
  const neighbors=Array.from({length:p.length},()=>[]);for(const e of edges.values()){const w=1/(Math.hypot(p[e.a][0]-p[e.b][0],p[e.a][1]-p[e.b][1])+target*.5);neighbors[e.a].push([e.b,w]);neighbors[e.b].push([e.a,w])}
  // Smooth the distance field before carving: this rounds medial-axis
  // singularities without smoothing away the later fine grooves.
  let field=d;for(let it=0;it<5;it++){const next=new Float32Array(field);for(let i=0;i<p.length;i++){
   if(border.has(i)||!neighbors[i].length)continue;let sum=0,w=0;for(const [j,k] of neighbors[i]){sum+=field[j]*k;w+=k}
   const blend=.38*clamp(d[i]/(target*2),.12,1);next[i]=field[i]*(1-blend)+sum/w*blend;
  }field=next}
  let peak=0;for(const i of used)peak=Math.max(peak,field[i]);
  const out={p,faces,edges:[...edges.values()].filter(e=>e.count===1),d:field,max:peak,neighbors,border,target};
  if(source)cache.set(source,{key,plan:out});return out;
 }
 function create(T,shape,options={}){
  const {depth=.16,detail=2,q=1,round=.80,ridge=.80,grooves=3,source}=options;
  const P=plan(T,shape,detail,q,source);if(!P)return null;
  const {p,faces,edges,d,max,neighbors,border,target}=P;
  const n=p.length,positions=new Float32Array(n*6);
  const h=Math.max(.004,depth),base=Math.min(h*.08,.008),amp=Math.max(.001,(h-base)*clamp(Math.sqrt(max/.065),.18,1));
  const rr=clamp(round,0,1),rg=clamp(ridge,0,1);
  // The carving follows iso-distance curves of the actual shape (including
  // holes), not world-space stripes. Use as many ridges as the sampled width
  // supports. Fine motifs remain clean rather than acquiring aliasing.
  const bands=Math.min(clamp(grooves|0,0,5),Math.floor(max/(target*1.85)));
  const smooth=(x)=>{x=clamp(x,0,1);return x*x*(3-2*x)};
  for(let i=0;i<n;i++){
   const t=max?clamp(d[i]/max,0,1):0;
   // Rounded, low-relief dome with a horizontal tangent at the crest.
   const soft=Math.sin(Math.PI*.5*t),crisp=1-Math.pow(1-t,1.30);
   let profile=crisp*(1-rr)+soft*rr;
   if(bands&&rg>0){
    // Narrow troughs and broader raised lips following nested curves.
    // Fade to zero right on the edge and near the rounded central ridge.
    const envelope=smooth(t/.12)*smooth((1-t)/.22);
    for(let k=1;k<=bands;k++){
     const center=k/(bands+1)*.87;
     const width=.235/(bands+1);
     const groove=Math.exp(-(((t-center)/width)**2));
     const lip=Math.exp(-(((t-center-width*1.22)/(width*1.15))**2));
     profile+=rg*envelope*(.040*lip-.205*groove);
    }
   }
   const height=base+amp*clamp(profile,0,1);
   positions[i*3]=p[i][0];positions[i*3+1]=p[i][1];positions[i*3+2]=height;
   positions[(i+n)*3]=p[i][0];positions[(i+n)*3+1]=p[i][1];
  }
  // Light final smoothing removes sampling spikes but does not erase ridges.
  let heights=new Float32Array(n);for(let i=0;i<n;i++)heights[i]=positions[i*3+2];
  const strength=.12+.07*rr;
  for(let it=0;it<2;it++){
   const next=new Float32Array(heights);
   for(let i=0;i<n;i++){if(border.has(i)||!neighbors[i].length)continue;let sum=0,w=0;
    for(const [j,k] of neighbors[i]){sum+=heights[j]*k;w+=k;}
    const keep=clamp(d[i]/Math.max(.004,max*.20),.1,1);next[i]=heights[i]*(1-strength*keep)+sum/w*strength*keep;
   }heights=next;
  }
  // Restore height range lost to fairing, without raising the rim.
  let m=0;for(let i=0;i<n;i++)m=Math.max(m,heights[i]-base);
  const gain=m>1e-8?Math.min(1.35,amp/m):1;
  for(let i=0;i<n;i++)positions[i*3+2]=base+Math.max(0,heights[i]-base)*gain;
  const idx=[];for(const [a,b,c] of faces)idx.push(a,b,c,a+n,c+n,b+n);
  for(const {a,b} of edges)idx.push(a+n,b+n,b,a+n,b,a);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions,3));g.setIndex(idx);g.computeVertexNormals();
  // Smooth cap normals along the sculpted surface. The underside is flat.
  let normals=g.attributes.normal.array;
  for(let it=0;it<1;it++){
   const next=new Float32Array(normals);
   for(let i=0;i<n;i++){if(border.has(i)||!neighbors[i].length)continue;let x=0,y=0,z=0,w=0;for(const [j,k] of neighbors[i]){if(border.has(j))continue;x+=normals[j*3]*k;y+=normals[j*3+1]*k;z+=normals[j*3+2]*k;w+=k}if(!w)continue;let a=normals[i*3]*.52+x/w*.48,b=normals[i*3+1]*.52+y/w*.48,c=normals[i*3+2]*.52+z/w*.48,l=Math.hypot(a,b,c)||1;next[i*3]=a/l;next[i*3+1]=b/l;next[i*3+2]=c/l;}
   normals=next;
  }g.setAttribute('normal',new T.BufferAttribute(normals,3));g.computeBoundingBox();g.computeBoundingSphere();
  g.userData.relief=true;g.userData.reliefHeight=base+amp;g.userData.carvingBands=bands;return g;
 }
 return {create};
});
