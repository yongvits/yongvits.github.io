import {crossSection} from './faces.js';
import * as T from 'three';

// Solidify the locks in head coordinates, then extract one smooth outer surface.
// Keep the cache in bind space: skinning transforms geometry in place.
const cache=new Map();
// A fused cap extends down to the nape even on a buzz cut. Only styles
// with loose lengths should enter the secondary hair rig.
const looseLengths=new Set([
 'thaiPlait','clayTwins','clayPony','clayBraids','clayWaves','clayLocs','clayLob',
 'straightLob','lowPony','longSide','halfUp','bangsLong','lowBraid','pony',
 'braids','pigtails','waves','lob','hime','sleek','sideBraid','highPony',
 'butterfly','bubble','mullet','lowTie','softLayers','locs'
]);
export const hasLengths=id=>looseLengths.has(id);

// Deform only the cloned surface. Fade to zero at the skull so that
// changing volume cannot open a gap along the fitted hairline.
function styleHair(parts,s){
 const volume=((s.hairVolume??50)-50)/50;
 const lift=((s.crownHeight??50)-50)/50;
 const length=hasLengths(s.hair)?((s.hairLength??50)-50)/50:0;
 if(!volume&&!lift&&!length)return;
 const smooth=T.MathUtils.smoothstep;
 function shape(p){
   const h=p.y-1.43;
   const width=.79*crossSection(s.face,T.MathUtils.clamp(h,-1,1),s.jaw);
   const r=Math.hypot(p.x/width,p.z/.70,h);
   const free=smooth(r,1.018,1.22);
   const top=smooth(p.y,1.86,2.53);
   const spread=1+volume*.14*free;
   p.x*=spread;p.z*=spread;
   p.y+=lift*.18*free*top-length*.32*Math.max(0,1.49-p.y)*free;
   // Clamp inward edits to the original clearance near the surface.
   const t=p.y-1.43,limit=Math.min(r,1.025);
   if(Math.abs(t)<limit){
     const w=.79*crossSection(s.face,t,s.jaw);
     const scale=Math.sqrt(limit*limit-t*t)/Math.max(1e-6,Math.hypot(p.x/w,p.z/.70));
     if(scale>1){p.x*=scale;p.z*=scale}
   }
 }
 const point=new T.Vector3();
 for(const m of parts){
   if(m.name!=='Sculpted hair'){shape(m.position);continue}
   const g=m.geometry,pos=g.attributes.position;
   for(let i=0;i<pos.count;i++){
     point.fromBufferAttribute(pos,i);shape(point);pos.setXYZ(i,point.x,point.y,point.z);
   }
   g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();
 }
}
export function sculpt(head,first,state,material){
 const pieces=head.children.slice(first).filter(m=>m.material===material);
 if(!pieces.length)return;
 const key=[state.hair,state.face,state.jaw].join('/');
 if(!cache.has(key)){
   const geometry=fuse(pieces);
   if(cache.size>=5)cache.delete(cache.keys().next().value);
   cache.set(key,geometry);
 }
 for(const m of pieces){head.remove(m);m.geometry.dispose();}
 const mesh=new T.Mesh(cache.get(key).clone(),material);
 mesh.name='Sculpted hair';
 if(looseLengths.has(state.hair))mesh.userData.hairPart=true;
 head.add(mesh);
 mesh.userData.braid=state.hair==='sideBraid';
 finishCut(mesh,state.hair);
 styleHair(head.children.slice(first),state);
 comb(mesh,state.hair);
}

function fuse(pieces){
 const box=new T.Box3();
 for(const m of pieces){
   m.updateMatrix();
   const g=m.geometry;g.applyMatrix4(m.matrix);g.computeBoundingBox();box.union(g.boundingBox);
 }
 box.expandByPoint(new T.Vector3(0,1.55,0));
 const step=.023, origin=box.min.clone().addScalar(-5*step);
 const size=box.getSize(new T.Vector3()).divideScalar(step).ceil().addScalar(12);
 const {x:X,y:Y,z:Z}=size, XY=X*Y, count=XY*Z;
 const grid=new Uint8Array(count), queue=new Int32Array(count),axes=[1,X,XY];
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3();
 function stamp(a,b,c){
   const n=Math.max(1,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),a.distanceTo(c))*1.65));
   const dx=(b.x-a.x)/n,dy=(b.y-a.y)/n,dz=(b.z-a.z)/n;
   for(let j=0;j<=n;j++){
     const t=j/n;
     let x=a.x+(c.x-a.x)*t+.5,y=a.y+(c.y-a.y)*t+.5,z=a.z+(c.z-a.z)*t+.5;
     for(let i=0;i<=n-j;i++,x+=dx,y+=dy,z+=dz)grid[(x|0)+(y|0)*X+(z|0)*XY]=1;
   }
 }
 for(const m of pieces){
   const g=m.geometry,p=g.attributes.position,ix=g.index.array;
   const get=(v,i)=>v.fromBufferAttribute(p,i).sub(origin).divideScalar(step);
   for(let i=0;i<ix.length;i+=3)stamp(get(A,ix[i]),get(B,ix[i+1]),get(C,ix[i+2]));
   if(/hair cap/i.test(m.name)){
     const n=g.parameters.widthSegments;
     C.set(0,1.55,0).sub(origin).divideScalar(step);
     for(let i=p.count-n-1;i<p.count-1;i++)stamp(get(A,i),get(B,i+1),C);
   }
 }
 // Seal small seams and rounded gaps with a separable box filter.
 let field=Float32Array.from(grid),tmp=new Float32Array(count);
 function blur(){
   for(const d of axes){
     for(let i=d;i<count-d;i++)tmp[i]=(field[i-d]+field[i]+field[i+d])/3;
     [tmp,field]=[field,tmp];
   }
 }
 blur();blur();
 for(let i=0;i<count;i++)grid[i]=field[i]>.136?1:0;
 // Flood from outside, removing all internal intersections and hidden shells.
 let tail=1;grid[0]=2;
 for(let j=0;j<tail;j++){
   const i=queue[j];
   for(let k=0;k<3;k++){
     const d=axes[k];
     if(grid[i+d]===0){grid[i+d]=2;queue[tail++]=i+d;}
     if(grid[i-d]===0){grid[i-d]=2;queue[tail++]=i-d;}
   }
 }
 for(let i=0;i<count;i++)field[i]=grid[i]===2?0:1;
 blur();blur();blur();
 // Surface nets: one vertex per straddling cell. Adjacent cells share indices.
 const ids=new Int32Array(count),pos=[],idx=[],offset=[0,1,X,X+1,XY,XY+1,XY+X,XY+X+1],iso=.59;
 for(let z=1;z<Z-1;z++)for(let y=1;y<Y-1;y++)for(let x=1;x<X-1;x++){
   const i=x+y*X+z*XY;
   let mask=0;
   for(let k=0;k<8;k++)if(field[i+offset[k]]>iso)mask|=1<<k;
   if(!mask||mask===255)continue;
   let sx=0,sy=0,sz=0,n=0;
   for(let a=0;a<3;a++){
     const bit=1<<a;
     for(let k=0;k<8;k++){
       if(k&bit)continue;
       const l=k+bit;
       if(((mask>>k)^(mask>>l))&1){
         const u=field[i+offset[k]],t=(iso-u)/(field[i+offset[l]]-u);
         sx+=(k&1)+(a===0?t:0);sy+=((k>>1)&1)+(a===1?t:0);sz+=(k>>2)+(a===2?t:0);n++;
       }
     }
   }
   const v=ids[i]=pos.length/3;
   pos.push(origin.x+(x+sx/n)*step,origin.y+(y+sy/n)*step,origin.z+(z+sz/n)*step);
   for(let a=0;a<3;a++){
     if(!((mask^(mask>>(1<<a)))&1))continue;
     const b=axes[(a+1)%3],c=axes[(a+2)%3],r=ids[i-b],s=ids[i-b-c],t=ids[i-c];
     if(mask&1)idx.push(v,r,s,v,s,t);else idx.push(v,t,s,v,s,r);
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 return g;
}

function finishCut(mesh,key){
 const g=mesh.geometry,p=g.attributes.position,S=T.MathUtils.smoothstep;
 const curl=/curl|wave|coil|afro|locs|shag/i.test(key);
 const straight=/bob|lob|straight|hime|sleek|bang|page/i.test(key);
 const tight=/buzz|crew|thaiMahat|shortTaper/i.test(key);
 const phase=[...key].reduce((v,c)=>(v*31+c.charCodeAt(0))%127,0);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=p.getY(i),a=Math.atan2(x,z);
  const crown=S(y,1.76,2.41),r=Math.hypot(x,z);
  const flow=a+.12*Math.sin(y*3+phase);
  const ridge=Math.sin(flow*(curl?8:straight?14:10)+phase)*S(r,.08,.49);
  const volume=(tight?.008:curl?.044:.022)*(1+.62*ridge)*S(y,.95,1.95);
  const tip=straight?.022*Math.sin(a*7+phase)*(1-S(y,.82,1.54)):0;
  p.setXYZ(i,x*(1+volume),y+crown*volume+tip,z*(1+volume));
 }
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()
}
// Continuous periodic pigment in bind space, so highlights stay on the locks.
function comb(mesh,key){
 const p=mesh.geometry.attributes.position,c=new Float32Array(p.count*3);
 const {sin,cos,exp}=Math, wave=/curl|coil|afro|wave/i.test(key),sweep=/sweep|lob|part|asym|pixie|quiff|business|ivy/i.test(key);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z),r=Math.hypot(x,z);
  const t=a+(sweep?.72:.11)*(2.32-y)*cos(a)+(wave?.22:.036)*sin(6*y+3*a);
  const stroke=.46*cos(31*t)+.23*sin(57*t+2)+.31*sin(13*t+y);
  const band=y-2.19+.055*cos(3*a)+.026*sin(8*t)+.032*stroke;
  const light=.78-.19*T.MathUtils.smoothstep(y,2.26,2.53)+.21*T.MathUtils.smoothstep(y,.96,1.99)+T.MathUtils.smoothstep(r,.09,.46)*(.078*stroke+.49*exp(-band*band/.0048)*(.94+stroke*.66)+.088*exp(-((band+.13)**2)/.002));
  c.set([light,light,light],i*3);
 }
 mesh.geometry.setAttribute('color',new T.BufferAttribute(c,3));
 mesh.material=mesh.material.clone();mesh.material.vertexColors=true;
}
