import * as T from 'three';
import {USDZExporter} from './vendor/USDZExporter.js?v=79.4';
import {isHair794,preserveHairNormals794,shareHairPoints794} from './usdz-hair794.js?v=79.4';
import {captureSkin793,restoreBind793,animation793,packageAnimation793} from './usdz-animation793.js?v=79.3';
import {captureFace794} from './usdz-face794.js?v=79.3';
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
const srgbToLinear=Array.from({length:256},(_,i)=>{const n=i/255;return n<=.04045?n/12.92:Math.pow((n+.055)/1.055,2.4)});
const toByte=x=>Math.round(255*clamp(x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055));
function canvasForTexture(tex){
 const image=tex.image;if(!image)return null;
 if(image.data){
  const c=document.createElement('canvas');c.width=image.width;c.height=image.height;
  const ctx=c.getContext('2d'),out=ctx.createImageData(c.width,c.height);const count=c.width*c.height,channels=image.data.length/count;
  if(![1,2,3,4].includes(channels))throw Error('Unsupported texture format');
  for(let i=0;i<count;i++){
    for(let j=0;j<3;j++)out.data[4*i+j]=image.data[channels*i+Math.min(j,channels-1)];
    out.data[4*i+3]=channels===4?image.data[channels*i+3]:255;
  }
  ctx.putImageData(out,0,0);return c;
 }
 if(!image.width||!image.height)return null;
 if(image instanceof HTMLCanvasElement)return image;
 const c=document.createElement('canvas');c.width=image.width;c.height=image.height;c.getContext('2d').drawImage(image,0,0);return c;
}
function exportTexture(tex,cache,owned){
 if(!tex?.image)return null;if(!tex.image.data)return tex;
 if(cache.has(tex))return cache.get(tex);
 const c=canvasForTexture(tex),t=new T.CanvasTexture(c);
 t.colorSpace=tex.colorSpace;t.wrapS=tex.wrapS;t.wrapT=tex.wrapT;t.repeat.copy(tex.repeat);t.offset.copy(tex.offset);t.center.copy(tex.center);t.rotation=tex.rotation;t.channel=tex.channel;t.flipY=tex.flipY;t.needsUpdate=true;
 cache.set(tex,t);owned.push(t);return t;
}
function bakeGeometry(mesh){
 const src=mesh.geometry,pa=src.attributes.position;
 const g=new T.BufferGeometry(),positions=new Float32Array(pa.count*3),p=new T.Vector3();
 for(let i=0;i<pa.count;i++){
  mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld);
  if(!Number.isFinite(p.x+p.y+p.z))throw Error('Invalid posed geometry');
  p.toArray(positions,i*3);
 }
 g.setAttribute('position',new T.BufferAttribute(positions,3));
 const indices=src.index?Array.from(src.index.array):Array.from({length:pa.count},(_,i)=>i);
 if(mesh.matrixWorld.determinant()<0)for(let i=0;i<indices.length;i+=3)[indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
 g.setIndex(indices);
 for(const attr of ['uv','uv1','uv2','uv3','color'])if(src.attributes[attr])g.setAttribute(attr,src.attributes[attr].clone());
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function sampleImage(tex,cache){
 if(!tex?.image)return null;if(cache.has(tex))return cache.get(tex);
 const canvas=canvasForTexture(tex);if(!canvas)return null;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 const p={data:ctx.getImageData(0,0,canvas.width,canvas.height).data,w:canvas.width,h:canvas.height,tex};
 tex.updateMatrix();cache.set(tex,p);return p;
}
function constantColor(attr){
 if(!attr)return null;
 const a=[attr.getX(0),attr.getY(0),attr.getZ(0)];
 for(let i=1;i<attr.count;i++)if(Math.abs(attr.getX(i)-a[0])+Math.abs(attr.getY(i)-a[1])+Math.abs(attr.getZ(i)-a[2])>1e-5)return null;
 return a;
}
// Give every colored triangle a padded, non-overlapping UV island.
// This converts vertex gradients, AO and hair ombré into a real diffuse
// texture for Quick Look, which does not reliably reproduce vertex shaders.
function bakeColorAtlas(g,m,source,pixels,owned,limit,smoothHair=false){
 const color=g.attributes.color,base=m.color.clone(),uv=g.attributes.uv,index=g.index.array;
 const sample=source.map?sampleImage(source.map,pixels):null;
 const triangles=index.length/3,cols=Math.ceil(Math.sqrt(triangles)),cell=Math.max(5,Math.min(18,Math.floor(limit/cols))),rows=Math.ceil(triangles/cols);
 const w=cols*cell,h=rows*cell,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(w,h),out=im.data,coords=new Float32Array(triangles*6),temp=new T.Vector2();
 const imgSrgb=sample?.tex.colorSpace===T.SRGBColorSpace;
 const corner=[1.35,cell-1.35],span=corner[1]-corner[0];
 for(let t=0;t<triangles;t++){
  const a=index[t*3],b=index[t*3+1],c=index[t*3+2],ox=(t%cols)*cell,oy=Math.floor(t/cols)*cell;
  coords.set([(ox+corner[0])/w,1-(oy+corner[0])/h,(ox+corner[1])/w,1-(oy+corner[0])/h,(ox+corner[0])/w,1-(oy+corner[1])/h],t*6);
  const cr=[color.getX(a),color.getX(b),color.getX(c)],cg=[color.getY(a),color.getY(b),color.getY(c)],cb=[color.getZ(a),color.getZ(b),color.getZ(c)];
  const U=uv?[uv.getX(a),uv.getX(b),uv.getX(c)]:[0,0,0],V=uv?[uv.getY(a),uv.getY(b),uv.getY(c)]:[0,0,0];
  for(let py=0;py<cell;py++)for(let px=0;px<cell;px++){
   let j=clamp((px+.5-corner[0])/span),k=clamp((py+.5-corner[0])/span);if(j+k>1){const sum=j+k;j/=sum;k/=sum;}const i=1-j-k;
   let r=base.r*(i*cr[0]+j*cr[1]+k*cr[2]),gg=base.g*(i*cg[0]+j*cg[1]+k*cg[2]),bb=base.b*(i*cb[0]+j*cb[1]+k*cb[2]),alpha=255;
   if(sample&&uv){
    temp.set(i*U[0]+j*U[1]+k*U[2],i*V[0]+j*V[1]+k*V[2]);sample.tex.transformUv(temp);
    const x=clamp(Math.floor(temp.x*sample.w),0,sample.w-1),y=clamp(Math.floor(temp.y*sample.h),0,sample.h-1),offset=(y*sample.w+x)*4,p=sample.data;
    r*=imgSrgb?srgbToLinear[p[offset]]:p[offset]/255;gg*=imgSrgb?srgbToLinear[p[offset+1]]:p[offset+1]/255;bb*=imgSrgb?srgbToLinear[p[offset+2]]:p[offset+2]/255;alpha=p[offset+3];
   }
   const o=((oy+py)*w+ox+px)*4;out[o]=toByte(r);out[o+1]=toByte(gg);out[o+2]=toByte(bb);out[o+3]=alpha;
  }
 }
 ctx.putImageData(im,0,0);
 const flat=smoothHair?shareHairPoints794(g,coords):g.toNonIndexed();
 if(!smoothHair){g.dispose();flat.setAttribute('uv',new T.BufferAttribute(coords,2));}flat.deleteAttribute('color');
 for(const key of ['uv1','uv2','uv3'])flat.deleteAttribute(key);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.flipY=true;owned.push(tex);m.map=tex;m.color.set(0xffffff);m.vertexColors=false;
 // Normal/roughness textures use the old UVs. Their detail is replaced by
 // the baked albedo and actual sculpted geometry, not mapped incorrectly.
 m.normalMap=m.roughnessMap=m.metalnessMap=m.aoMap=m.alphaMap=m.emissiveMap=null;
 return flat;
}
export async function makeUSDZ791(model,heightMeters=.30,{maxTextureSize=1024,animation=null}={}){
 if(!model)throw Error('No character to export');
 const anim=animation?animation793(model,animation.skeleton,animation.clip):null;
 if(animation)restoreBind793(model,animation.skeleton);
 model.updateMatrixWorld(true);model.traverse(o=>{if(o.isSkinnedMesh)o.skeleton.update();});
 const root=new T.Group();root.name='Mushroom_Character';
 const texCache=new Map(),pixelCache=new Map(),owned=[];
 try{
  const meshes=[];model.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&o.material?.opacity!==0)meshes.push(o)});
  for(const obj of meshes){
   const src=Array.isArray(obj.material)?obj.material[0]:obj.material;if(!src)continue;
   const hair=isHair794(obj);
   const mat=src.isMeshStandardMaterial?src.clone():new T.MeshStandardMaterial({color:src.color||0xffffff,map:src.map||null,transparent:!!src.transparent,opacity:src.opacity??1,roughness:.75});
   mat.onBeforeCompile=()=>{};mat.customProgramCacheKey=()=>'';mat.side=T.DoubleSide;if(hair)mat.flatShading=false;
   const face=animation?.face&&obj.morphTargetInfluences?.length;
   const previous=face?obj.morphTargetInfluences.slice():null;
   if(face)obj.morphTargetInfluences.fill(0);
   let g;
   try{
    g=bakeGeometry(obj);
    if(hair)preserveHairNormals794(obj,g);
    if(face)captureFace794(obj,g);
   }finally{if(previous)for(let i=0;i<previous.length;i++)obj.morphTargetInfluences[i]=previous[i]}
   if(animation)captureSkin793(obj,g,animation.skeleton);
   if(src.vertexColors&&g.attributes.color){
    const c=constantColor(g.attributes.color);
    if(c){mat.color.multiply(new T.Color().setRGB(...c));g.deleteAttribute('color');mat.vertexColors=false;}
    else g=bakeColorAtlas(g,mat,src,pixelCache,owned,Math.min(maxTextureSize,1024),hair);
   }else g.deleteAttribute('color');
   for(const key of ['map','normalMap','roughnessMap','metalnessMap','alphaMap','emissiveMap'])if(mat[key])mat[key]=exportTexture(mat[key],texCache,owned);
   const mesh=new T.Mesh(g,mat);mesh.name=obj.name||'Part';if(face)mesh.userData.sourceFace794=obj;root.add(mesh);
  }
  if(!root.children.length)throw Error('No visible character geometry');
  root.updateMatrixWorld(true);const b=new T.Box3().setFromObject(root),size=b.getSize(new T.Vector3()),mid=b.getCenter(new T.Vector3());
  const scale=clamp(heightMeters,.1,2)/Math.max(.001,size.y);root.scale.setScalar(scale);root.position.set(-mid.x*scale,-b.min.y*scale,-mid.z*scale);root.updateMatrixWorld(true);
  const stage=new T.Group();stage.add(root);stage.updateMatrixWorld(true);
  const data=await new USDZExporter().parseAsync(stage,{maxTextureSize,quickLookCompatible:true,includeAnchoringProperties:true,onlyVisible:true});
  const bytes=data instanceof Uint8Array?data:new Uint8Array(data);
  if(bytes.length<64||bytes[0]!==0x50||bytes[1]!==0x4b)throw Error('Invalid USDZ archive');
  return anim?packageAnimation793(bytes,root,anim,animation.face):bytes;
 }finally{
  for(const m of root.children){m.geometry.dispose();m.material.dispose();}owned.forEach(t=>t.dispose());
 }
}
