import * as T from 'three';
const tau=2*Math.PI;
const normalMaps=new Map(),shadowMaps=new Map(),patterns=new Map();
// Double sampling along U (across strands); V varies slowly along the hair.
const w=2048,h=256;
export const hairFinishes77={classic:"Classic",matte:"Matte clay",satin:"Satin sculpt",gloss:"Glossy vinyl"};
// Shared continuous, periodic strand field: pigment and normals derive from
// the exact same UV-space fibers. Broad sculpted channels stay gently visible.
function pattern(profile){
 if(patterns.has(profile))return patterns.get(profile);
 const lock=profile==='lock',channels=lock?4:14,strands=lock?64:246;
 const cut=new Float32Array(w*h),ridge=new Float32Array(w*h),fine=new Float32Array(w*h),fiber=new Float32Array(w*h),glint=new Float32Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h,p=tau*(u+.003*Math.sin(tau*v)+.0018*Math.sin(2*tau*v+tau*u*3));
  const main=p*channels+.23*Math.sin(p*(lock?2:5))+.14*Math.sin(tau*v*2+p*3);
  const phase=p*strands+.70*Math.sin(p*7+.22*Math.sin(tau*v))+.35*Math.sin(p*19)+.24*Math.sin(tau*v*2+p*5);
  const line=.5+.5*Math.cos(main),strand=.5+.5*Math.cos(phase),i=y*w+x;
  cut[i]=Math.pow(line,4.5);ridge[i]=Math.pow(1-line,1.6);
  // Flowing groups of varied-width valleys, not alternating harsh black stripes.
  fine[i]=Math.pow(strand,3.9)*(.78+.22*Math.sin(p*31+.6*Math.sin(tau*v)));
  fiber[i]=Math.pow(1-strand,1.25);
  glint[i]=Math.pow(.5+.5*Math.cos(phase-.82),7)*(.55+.45*Math.cos(p*13+tau*v));
 }
 const p={cut,ridge,fine,fiber,glint};patterns.set(profile,p);return p;
}
function tex(bytes){const t=new T.DataTexture(bytes,w,h,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;}
export function hairMaps752(carved=false,profile='crown',shadow=30){
 const level=typeof carved==='number'?T.MathUtils.clamp(Math.round(carved),0,4):carved?3:2;
 const key=profile+'/'+level,p=pattern(profile);
 if(!normalMaps.has(key)){
  const height=new Float32Array(w*h),n=new Uint8Array(w*h*4),power=level/4;
  for(let i=0;i<height.length;i++)height[i]=(.10+.36*power)*(.38*p.ridge[i]-.65*p.cut[i])-(.025+.075*power)*p.fine[i]+(.012+.018*power)*p.fiber[i];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x,k=i*4,l=y*w+(x+w-1)%w,r=y*w+(x+1)%w,b=((y+h-1)%h)*w+x,t=((y+1)%h)*w+x;
   const dx=(height[l]-height[r])*7.6,dy=(height[b]-height[t])*4.3,inv=1/Math.hypot(dx,dy,1);
   n[k]=Math.round(127.5*(1+dx*inv));n[k+1]=Math.round(127.5*(1+dy*inv));n[k+2]=Math.round(127.5*(1+inv));n[k+3]=255;
  }
  if(normalMaps.size>=6){const oldest=normalMaps.keys().next().value;normalMaps.get(oldest).dispose();normalMaps.delete(oldest);}
  normalMaps.set(key,tex(n));
 }
 // mappable pigment, with no change to the normal map when shadow is edited.
 // Cache only recently used 5% settings; retain a small mobile GPU footprint.
 const amount=T.MathUtils.clamp(Math.round(shadow/5)*5,0,100)/100,shadowKey=profile+'/'+amount;
 if(!shadowMaps.has(shadowKey)){
  const a=new Uint8Array(w*h*4);
  for(let i=0;i<w*h;i++){
   const shade=T.MathUtils.clamp(Math.round(255-amount*(9+22*p.cut[i]+125*p.fine[i]+9*(1-p.fiber[i])-9*p.ridge[i]-18*p.glint[i])),0,255);
   a[i*4]=a[i*4+1]=a[i*4+2]=shade;a[i*4+3]=255;
  }
  const albedo=tex(a);albedo.colorSpace=T.SRGBColorSpace;
  if(shadowMaps.size>=4){const oldest=shadowMaps.keys().next().value;shadowMaps.get(oldest).dispose();shadowMaps.delete(oldest)}
  shadowMaps.set(shadowKey,albedo);
 }
 return {normal:normalMaps.get(key),albedo:shadowMaps.get(shadowKey)};
}
// Gentle, volume-preserving surface fairing. Removes the tiny fused-grid
// faceting that otherwise appears as zigzags when zoomed into fine fibers.
export function fairHair752(g){
 const p=g.attributes.position;if(!g.index||p.count<4)return g;
 const adj=Array.from({length:p.count},()=>new Set()),ix=g.index.array;
 for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++){
  const a=ix[i+j],b=ix[i+(j+1)%3];adj[a].add(b);adj[b].add(a);
 }
 const source=Float32Array.from(p.array),a=Float32Array.from(source),b=new Float32Array(a.length);
 for(let pass=0;pass<8;pass++){
  const f=pass%2===0?.48:-.51;
  for(let i=0;i<p.count;i++){
   const j=i*3,nei=adj[i];let x=0,y=0,z=0,w=0;
   for(const v of nei){
    const k=v*3,dist=Math.hypot(source[k]-source[j],source[k+1]-source[j+1],source[k+2]-source[j+2]),q=1/Math.max(.012,dist);
    x+=a[k]*q;y+=a[k+1]*q;z+=a[k+2]*q;w+=q;
   }
   let dx=w?(x/w-a[j])*f:0,dy=w?(y/w-a[j+1])*f:0,dz=w?(z/w-a[j+2])*f:0;
   dx+=a[j]-source[j];dy+=a[j+1]-source[j+1];dz+=a[j+2]-source[j+2];
   const d=Math.hypot(dx,dy,dz),max=.015;const s=d>max?max/d:1;
   b[j]=source[j]+dx*s;b[j+1]=source[j+1]+dy*s;b[j+2]=source[j+2]+dz*s;
  }
  a.set(b);
 }
 p.array.set(a);p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
// Refine only edges whose interpolated UV phase differs from the analytic
// phase. Midpoints stay on the original triangle plane, preserving the exact
// silhouette; normals and vertex color interpolate on the same surface.
export function refineHairUV752(g,makeUV,limit=12000){
 const wrap=d=>d-Math.round(d);
 for(let pass=0;pass<3;pass++){
  if(!g.index||g.index.count/3>=limit)break;
  const attrs=g.attributes,p=attrs.position,ix=g.index.array,n=p.count;
  const phases=Array.from({length:n},(_,i)=>makeUV(p.getX(i),p.getY(i),p.getZ(i))[0]);
  const edges=new Map(),keys=(a,b)=>a<b?a+':'+b:b+':'+a;
  for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++){
   const a=ix[i+j],b=ix[i+(j+1)%3],key=keys(a,b);
   if(edges.has(key))continue;
   const x=(p.getX(a)+p.getX(b))*.5,y=(p.getY(a)+p.getY(b))*.5,z=(p.getZ(a)+p.getZ(b))*.5;
   // Longitude at the crown axis is singular; leave the minute pole alone.
   if(Math.hypot(x,z)<.045)continue;
   const linear=phases[a]+wrap(phases[b]-phases[a])*.5;
   const error=Math.abs(wrap(makeUV(x,y,z)[0]-linear));
   if(error>.00018)edges.set(key,{a,b,error});
  }
  if(!edges.size)break;
  const room=Math.max(0,Math.floor((limit-ix.length/3)/2));
  const selected=[...edges.entries()].sort((a,b)=>b[1].error-a[1].error).slice(0,room);
  if(!selected.length)break;
  const chosen=new Map(),arr=Object.fromEntries(Object.entries(attrs).map(([k,v])=>[k,Array.from(v.array)])),out=[];
  for(const [k,{a,b}] of selected){
   const id=arr.position.length/3;chosen.set(k,id);
   for(const [name,v] of Object.entries(attrs)){
    const mid=[];for(let j=0;j<v.itemSize;j++)mid.push((v.array[a*v.itemSize+j]+v.array[b*v.itemSize+j])*.5);
    if(name==='normal'){const len=Math.hypot(...mid)||1;for(let j=0;j<mid.length;j++)mid[j]/=len;}
    arr[name].push(...mid);
   }
  }
  for(let i=0;i<ix.length;i+=3){
   let a=ix[i],b=ix[i+1],c=ix[i+2],ab=chosen.get(keys(a,b)),bc=chosen.get(keys(b,c)),ca=chosen.get(keys(c,a));
   const count=Number(ab!==undefined)+Number(bc!==undefined)+Number(ca!==undefined);
   if(!count){out.push(a,b,c);continue;}
   if(count===3){out.push(a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca);continue;}
   if(count===1){
    if(ab===undefined){if(bc!==undefined){[a,b,c]=[b,c,a];ab=bc;}else{[a,b,c]=[c,a,b];ab=ca;}}
    out.push(a,ab,c,ab,b,c);continue;
   }
   // Rotate so that AB and BC are the two split edges.
   if(ab===undefined){[a,b,c]=[b,c,a];[ab,bc]=[bc,ca];}
   else if(bc===undefined){[a,b,c]=[c,a,b];[ab,bc]=[ca,ab];}
   out.push(a,ab,c,ab,bc,c,ab,b,bc);
  }
  for(const [name,v] of Object.entries(attrs))g.setAttribute(name,new T.BufferAttribute(new v.array.constructor(arr[name]),v.itemSize,v.normalized));
  g.setIndex(out);
 }
 g.computeBoundingBox();g.computeBoundingSphere();
 return unwrapHair752(g,makeUV);
}
// Unwrap azimuth across the rear seam: only duplicate seam vertices,
// never triangles. Retain vertex colors and normals.
export function unwrapHair752(g,makeUV){
 const p=g.attributes.position;
 if(makeUV){const uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const [u,v]=makeUV(p.getX(i),p.getY(i),p.getZ(i));uv[2*i]=T.MathUtils.euclideanModulo(u,1);uv[2*i+1]=v;}g.setAttribute('uv',new T.BufferAttribute(uv,2));}
 if(!g.index)return g;
 const uv=g.attributes.uv,idx=Array.from(g.index.array),copies=new Map(),extra=[];
 if(!uv)return g;
 for(let i=0;i<idx.length;i+=3){
  const ids=idx.slice(i,i+3),us=ids.map(k=>uv.getX(k));
  if(Math.max(...us)-Math.min(...us)<.5)continue;
  for(let j=0;j<3;j++)if(us[j]<.5){let k=copies.get(ids[j]);if(k===undefined){k=p.count+extra.length;copies.set(ids[j],k);extra.push(ids[j]);}idx[i+j]=k;}
 }
 if(!extra.length)return g;
 for(const [key,attr] of Object.entries(g.attributes)){
  const out=new attr.array.constructor((p.count+extra.length)*attr.itemSize);out.set(attr.array);
  extra.forEach((id,k)=>{for(let j=0;j<attr.itemSize;j++)out[(p.count+k)*attr.itemSize+j]=attr.array[id*attr.itemSize+j];if(key==='uv')out[(p.count+k)*attr.itemSize]+=1;});
  g.setAttribute(key,new T.BufferAttribute(out,attr.itemSize,attr.normalized));
 }
 g.setIndex(idx);return g;
}
export function applyHairDetail752(mat,detail=1,state={}){
 const finish=hairFinishes77[state.hairFinish77]?state.hairFinish77:'classic';
 const groove=(state.hairGroove77??50)/100;
 const {normal,albedo}=hairMaps752(Math.round(groove*4),mat.userData.hairGrooveProfile805||'crown',state.hairShadow807??30);
 mat.normalMap=normal;mat.map=albedo;
 mat.normalScale.setScalar(Math.min(1.8,(.48+.40*detail)*(.32+1.55*groove)));
 mat.roughness={classic:.58,matte:.84,satin:.43,gloss:.28}[finish];mat.userData.hair74=true;mat.needsUpdate=true;
}
