import * as THREE from 'three';
import type {HumanAvatar} from '../src/human/runtime';
import {EYE_SWATCH} from '../src/human/catalog';
import {DEFAULT_LIGHTING,LightingSettings,lightDirection} from './lighting';
const baseColors={body:new THREE.Color('#b7bdc0'),eye:new THREE.Color('#e2e5e1'),teeth:new THREE.Color('#e9e5dc'),tongue:new THREE.Color('#9a7b78')};
const texturePixels=new WeakMap<THREE.Texture,{w:number,h:number,p:Uint8ClampedArray,flip:boolean}>();
const lin=(x:number)=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
function pixelMap(tex:THREE.Texture|null){
 if(!tex?.image||typeof document==='undefined')return null;
 try{let i=texturePixels.get(tex);if(!i){const img=tex.image as HTMLImageElement;if(!img.width)return null;const cvs=document.createElement('canvas');cvs.width=img.width;cvs.height=img.height;const ctx=cvs.getContext('2d')!;ctx.drawImage(img,0,0);i={w:cvs.width,h:cvs.height,p:ctx.getImageData(0,0,cvs.width,cvs.height).data,flip:tex.flipY};texturePixels.set(tex,i)}
 return i;}catch{return null;}
}
function sampleMap(tex:THREE.Texture|null,uv:THREE.BufferAttribute,n:number,raw=false):Float32Array|null{
 const i=pixelMap(tex);if(!i)return null;
 const d=new Float32Array(n*3);
 for(let v=0;v<n;v++){const x=Math.max(0,Math.min(i.w-1,Math.round(uv.getX(v)*(i.w-1)))),y=Math.max(0,Math.min(i.h-1,Math.round((i.flip?1-uv.getY(v):uv.getY(v))*(i.h-1)))),o=(y*i.w+x)*4;
 for(let k=0;k<3;k++)d[v*3+k]=raw?i.p[o+k]/255:lin(i.p[o+k]/255);}
 return d;
}
// Vertex-color the MakeHuman eye geometry directly. This keeps a clean
// sclera/iris/pupil in the single-material clay export without a texture atlas.
function eyeVertexColors(g:THREE.BufferGeometry,hex='#5b4230'){
 const p=g.getAttribute('position'),n=p.count,d=new Float32Array(n*3);
 const box=([-1,1]).map(sign=>{const lo=new THREE.Vector3(Infinity,Infinity,Infinity),hi=new THREE.Vector3(-Infinity,-Infinity,-Infinity);for(let i=0;i<n;i++)if(p.getX(i)*sign>0){const q=new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i));lo.min(q);hi.max(q)}return {center:lo.clone().add(hi).multiplyScalar(.5),radius:hi.clone().sub(lo).multiplyScalar(.5)}});
 const white=new THREE.Color('#eeeae4'),iris=new THREE.Color(hex),rim=iris.clone().multiplyScalar(.43),pupil=new THREE.Color('#101517');
 for(let i=0;i<n;i++){const a=box[p.getX(i)>0?1:0],dx=(p.getX(i)-a.center.x)/Math.max(1e-6,a.radius.x),dy=(p.getY(i)-a.center.y)/Math.max(1e-6,a.radius.y),r=Math.hypot(dx,dy);let c=white.clone();if(p.getZ(i)>a.center.z){if(r<.20)c=pupil;else if(r<.25)c=pupil.clone().lerp(iris,(r-.20)/.05);else if(r<.45){const phase=Math.atan2(dy,dx),fiber=.90+.12*Math.sin(phase*19)+.06*Math.cos(phase*37);c=iris.clone().multiplyScalar(fiber*(1.15-.35*(r-.25)/.20));}else if(r<.51)c=iris.clone().lerp(rim,(r-.45)/.06);else if(r<.57)c=rim.clone().lerp(white,(r-.51)/.06);}d.set([c.r,c.g,c.b],i*3)}
 return d;
}
export function applyClay(av:HumanAvatar,_offlineEye?: (uv:THREE.BufferAttribute,n:number)=>Float32Array) {
 av.group.traverse(obj=>{const mesh=obj as THREE.SkinnedMesh;if(!mesh.isMesh||!mesh.visible||mesh.name.startsWith('hair-'))return;const g=mesh.geometry,n=g.getAttribute('position').count,mat=mesh.material as THREE.MeshStandardMaterial;
 const isEye=mesh.name.startsWith('eyes-');let d:Float32Array;
 if(isEye)d=eyeVertexColors(g,EYE_SWATCH[av.getConfig().eyes]);
 else {let c=mesh.name.startsWith('teeth-')?baseColors.teeth:mesh.name.startsWith('tongue-')?baseColors.tongue:baseColors.body;d=new Float32Array(n*3);for(let i=0;i<n;i++)d.set([c.r,c.g,c.b],i*3)}
 g.setAttribute('color',new THREE.BufferAttribute(d,3));mat.map=null;mat.normalMap=null;mat.roughnessMap=null;mat.metalnessMap=null;mat.envMapIntensity=0;mat.color.set('#ffffff');mat.vertexColors=true;mat.roughness=isEye?.32:.65;mat.metalness=0;mat.transparent=false;mat.depthWrite=true;mat.needsUpdate=true;
 });
}
// Vertex-tangent approximation for the software renderer. WebGL uses the
// actual PBR per-pixel normal texture. Cache tangents until the geometry changes.
const tangentCache=new WeakMap<THREE.BufferGeometry,{version:number,t:Float32Array,b:Float32Array}>();
function tangents(g:THREE.BufferGeometry){
 const p=g.getAttribute('position'),u=g.getAttribute('uv'),ix=g.index!,old=tangentCache.get(g);if(old&&old.version===p.version)return old;
 const T=new Float32Array(p.count*3),B=new Float32Array(p.count*3),P=p.array,U=u.array,I=ix.array;
 for(let k=0;k<I.length;k+=3){const a=I[k],b=I[k+1],c=I[k+2],a3=a*3,b3=b*3,c3=c*3,a2=a*2,b2=b*2,c2=c*2;
 const x1=P[b3]-P[a3],x2=P[c3]-P[a3],y1=P[b3+1]-P[a3+1],y2=P[c3+1]-P[a3+1],z1=P[b3+2]-P[a3+2],z2=P[c3+2]-P[a3+2];
 const u1=U[b2]-U[a2],u2=U[c2]-U[a2],v1=U[b2+1]-U[a2+1],v2=U[c2+1]-U[a2+1],det=u1*v2-u2*v1;if(Math.abs(det)<1e-10)continue;const r=1/det,tx=(x1*v2-x2*v1)*r,ty=(y1*v2-y2*v1)*r,tz=(z1*v2-z2*v1)*r,bx=(x2*u1-x1*u2)*r,by=(y2*u1-y1*u2)*r,bz=(z2*u1-z1*u2)*r;
 for(const i of [a3,b3,c3]){T[i]+=tx;T[i+1]+=ty;T[i+2]+=tz;B[i]+=bx;B[i+1]+=by;B[i+2]+=bz}}
 const out={version:p.version,t:T,b:B};tangentCache.set(g,out);return out;
}
export class ClaySoftware{
 lighting:LightingSettings={...DEFAULT_LIGHTING};
 domElement=document.createElement('canvas');private context=this.domElement.getContext('2d',{alpha:true})!;width=0;height=0;private depth!:Float32Array;private frame!:ImageData;pixelRatio=1;
 setPixelRatio(n:number){this.pixelRatio=Math.min(n,1.5)}
 setSize(w:number,h:number,_style=false){let scale=Math.min(this.pixelRatio,900/Math.max(w,h)),W=Math.max(1,Math.round(w*scale)),H=Math.max(1,Math.round(h*scale));if(W===this.width&&H===this.height)return;this.width=W;this.height=H;this.domElement.width=W;this.domElement.height=H;this.depth=new Float32Array(W*H);this.frame=this.context.createImageData(W,H)}
 dispose(){}
 render(scene:THREE.Scene,camera:THREE.PerspectiveCamera){
 if(!this.frame)return;camera.updateMatrixWorld();scene.updateMatrixWorld();const pmat=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
 const W=this.width,H=this.height,depth=this.depth,pix=this.frame.data;depth.fill(Infinity);pix.fill(0);
 const L=this.lighting,K=lightDirection(L),F=new THREE.Vector3(-.65,.40,.66).normalize(),R=new THREE.Vector3(-.3,.52,-.8).normalize(),V=camera.position.clone().sub(new THREE.Vector3(0,1.45,0)).normalize(),half=K.clone().add(V).normalize();const kc=new THREE.Color(L.keyColor),keyTint=[.65+.35*kc.r,.65+.35*kc.g,.65+.35*kc.b],whiteTint=[1,1,1];
 scene.traverse(obj=>{const o=obj as THREE.Mesh;if(!o.isMesh||!o.visible||o.userData.softPass)return;const geo=o.geometry,pos=geo.attributes.position.array,nor=geo.attributes.normal?.array,col=geo.attributes.color?.array,idx=geo.index?.array,n=pos.length/3;if(!idx)return;
 const sk=o as THREE.SkinnedMesh,pose=!!(scene.children.some(c=>c.userData.poseActive)&&sk.isSkinnedMesh&&geo.getAttribute('skinIndex')&&geo.getAttribute('skinWeight'));if(pose)sk.skeleton.update();const skinJ=pose?geo.getAttribute('skinIndex').array:null,skinW=pose?geo.getAttribute('skinWeight').array:null,bm=pose?sk.skeleton.boneMatrices:null;
 const m=new THREE.Matrix4().multiplyMatrices(pmat,o.matrixWorld).elements,sx=new Float32Array(n),sy=new Float32Array(n),sz=new Float32Array(n),sh=new Float32Array(n),spec=new Float32Array(n),morph=geo.morphAttributes.position||[],inf=o.morphTargetInfluences||[];
 const mat=o.material as THREE.MeshStandardMaterial,unlit=(mat as any).isMeshBasicMaterial===true,hasPBR=!!mat.roughnessMap,rough=Math.max(.15,mat.roughness||.65),metal=mat.metalness||0;
 const uv=geo.getAttribute('uv') as THREE.BufferAttribute,hair=o.name.startsWith('hair-'),hairPixels=hair||o.userData.irisTexture?pixelMap(mat.map):null,normalPixels=hasPBR&&mat.normalScale.x>0?sampleMap(mat.normalMap,uv,n,true):null,TB=normalPixels?tangents(geo):null;
 for(let i=0;i<n;i++){let a=i*3,x=pos[a],y=pos[a+1],z=pos[a+2];for(let j=0;j<inf.length;j++)if(inf[j]&&morph[j]){let d=morph[j].array;x+=d[a]*inf[j];y+=d[a+1]*inf[j];z+=d[a+2]*inf[j]}
 let nx=nor?nor[a]:0,ny=nor?nor[a+1]:1,nz=nor?nor[a+2]:0;
 if(bm&&skinJ&&skinW){let px=0,py=0,pz=0,nnx=0,nny=0,nnz=0;for(let k=0;k<4;k++){const w=skinW[i*4+k];if(w<=0)continue;const b=skinJ[i*4+k]*16;px+=(bm[b]*x+bm[b+4]*y+bm[b+8]*z+bm[b+12])*w;py+=(bm[b+1]*x+bm[b+5]*y+bm[b+9]*z+bm[b+13])*w;pz+=(bm[b+2]*x+bm[b+6]*y+bm[b+10]*z+bm[b+14])*w;nnx+=(bm[b]*nx+bm[b+4]*ny+bm[b+8]*nz)*w;nny+=(bm[b+1]*nx+bm[b+5]*ny+bm[b+9]*nz)*w;nnz+=(bm[b+2]*nx+bm[b+6]*ny+bm[b+10]*nz)*w}x=px;y=py;z=pz;const l=Math.hypot(nnx,nny,nnz)||1;nx=nnx/l;ny=nny/l;nz=nnz/l;}
 let w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<=0){sz[i]=Infinity;continue}
 sx[i]=((m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5)*W;sy[i]=(.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5)*H;sz[i]=(m[2]*x+m[6]*y+m[10]*z+m[14])/w;
 if(unlit){sh[i]=1;continue}
 if(normalPixels&&TB){let tx=TB.t[a],ty=TB.t[a+1],tz=TB.t[a+2],d=tx*nx+ty*ny+tz*nz;tx-=d*nx;ty-=d*ny;tz-=d*nz;const len=Math.hypot(tx,ty,tz);if(len>1e-8){tx/=len;ty/=len;tz/=len;
 let bx=ny*tz-nz*ty,by=nz*tx-nx*tz,bz=nx*ty-ny*tx;const sign=bx*TB.b[a]+by*TB.b[a+1]+bz*TB.b[a+2]<0?-1:1;bx*=sign;by*=sign;bz*=sign;
 const mx=(normalPixels[a]*2-1)*mat.normalScale.x*.14,my=(normalPixels[a+1]*2-1)*mat.normalScale.y*.14,mz=normalPixels[a+2]*2-1;
 const xx=tx*mx+bx*my+nx*mz,yy=ty*mx+by*my+ny*mz,zz=tz*mx+bz*my+nz*mz,nn=Math.hypot(xx,yy,zz)||1;nx=xx/nn;ny=yy/nn;nz=zz/nn;}}
 const kd=Math.max(0,nx*K.x+ny*K.y+nz*K.z),fd=Math.max(0,nx*F.x+ny*F.y+nz*F.z),rd=Math.max(0,nx*R.x+ny*R.y+nz*R.z);
 sh[i]=Math.max(.0,(.30*L.ambient+.38*L.key*kd+.22*L.fill*fd+.20*L.rim*rd+(hasPBR?.15*L.environment:.06))*L.exposure);
 if(hasPBR){const h=Math.max(0,nx*half.x+ny*half.y+nz*half.z);spec[i]=Math.pow(h,Math.max(2,4/(rough*rough)))*(.04+.22*(1-rough)**2+.2*metal)*L.key*.75;sh[i]*=1-.35*metal}
 }
 const c=(o.material as THREE.MeshStandardMaterial).color||{r:.5,g:.5,b:.5},rgb=hairPixels?null:sampleMap((o.material as THREE.MeshStandardMaterial).map,geo.getAttribute('uv') as THREE.BufferAttribute,n)||col||null,toSRGB=(x:number)=>{const a=Math.max(0,Math.min(1,x));return Math.round(255*(a<=.0031308?12.92*a:1.055*a**(1/2.4)-.055))};
 for(let f=0;f<idx.length;f+=3){let a=idx[f],b=idx[f+1],c0=idx[f+2];if(!Number.isFinite(sz[a]+sz[b]+sz[c0]))continue;
 let ax=sx[a],ay=sy[a],bx=sx[b],by=sy[b],cx=sx[c0],cy=sy[c0],den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(den)<.03)continue;
 let minx=Math.max(0,Math.floor(Math.min(ax,bx,cx))),maxx=Math.min(W-1,Math.ceil(Math.max(ax,bx,cx))),miny=Math.max(0,Math.floor(Math.min(ay,by,cy))),maxy=Math.min(H-1,Math.ceil(Math.max(ay,by,cy)));if(minx>maxx||miny>maxy)continue;
 let z0=sz[a],z1=sz[b],z2=sz[c0],s0=sh[a],s1=sh[b],s2=sh[c0];
 for(let yy=miny;yy<=maxy;yy++)for(let xx=minx;xx<=maxx;xx++){let u=((by-cy)*(xx+.5-cx)+(cx-bx)*(yy+.5-cy))/den,v=((cy-ay)*(xx+.5-cx)+(ax-cx)*(yy+.5-cy))/den,t=1-u-v;if(u<0||v<0||t<0)continue;let z=u*z0+v*z1+t*z2,id=yy*W+xx;if(z>=depth[id])continue;let hairRGB:number[]|null=null;if(hairPixels){const U=uv.getX(a)*u+uv.getX(b)*v+uv.getX(c0)*t,V=uv.getY(a)*u+uv.getY(b)*v+uv.getY(c0)*t,ix=Math.max(0,Math.min(hairPixels.w-1,Math.round(U*(hairPixels.w-1)))),iy=Math.max(0,Math.min(hairPixels.h-1,Math.round((hairPixels.flip?1-V:V)*(hairPixels.h-1)))),k=(iy*hairPixels.w+ix)*4;if(hairPixels.p[k+3]<65)continue;hairRGB=[lin(hairPixels.p[k]/255)*c.r,lin(hairPixels.p[k+1]/255)*c.g,lin(hairPixels.p[k+2]/255)*c.b]}depth[id]=z;const s=u*s0+v*s1+t*s2,o0=id*4;
 const r=hairRGB?hairRGB[0]:rgb?rgb[a*3]*u+rgb[b*3]*v+rgb[c0*3]*t:c.r,g=hairRGB?hairRGB[1]:rgb?rgb[a*3+1]*u+rgb[b*3+1]*v+rgb[c0*3+1]*t:c.g,bl=hairRGB?hairRGB[2]:rgb?rgb[a*3+2]*u+rgb[b*3+2]*v+rgb[c0*3+2]*t:c.b;const sp=u*spec[a]+v*spec[b]+t*spec[c0];
 const lightColor=unlit?whiteTint:keyTint;pix[o0]=toSRGB((r*s+sp)*lightColor[0]);pix[o0+1]=toSRGB((g*s+sp)*lightColor[1]);pix[o0+2]=toSRGB((bl*s+sp)*lightColor[2]);pix[o0+3]=255}
 }
 });
 this.context.putImageData(this.frame,0,0)
 }
}
export function cameraBounds(av:HumanAvatar,view:'body'|'face'|'side'|'hands'|'eyes',aspect:number){
 const b=av.group.children.find(x=>x.name==='body') as THREE.SkinnedMesh;const pos=b.geometry.getAttribute('position'),used=new Set<number>(b.geometry.index!.array as ArrayLike<number>);
 let lo=new THREE.Vector3(Infinity,Infinity,Infinity),hi=new THREE.Vector3(-Infinity,-Infinity,-Infinity);
 for(const i of used){const p=new THREE.Vector3(pos.getX(i),pos.getY(i),pos.getZ(i));lo.min(p);hi.max(p)}
 const all={min:lo.clone(),max:hi.clone()},h=all.max.y-all.min.y;
 if(view==='eyes'){
  const eye=av.group.children.find(x=>x.name.startsWith('eyes-')) as THREE.Mesh|undefined;
  if(eye){const p=eye.geometry.getAttribute('position');const box=new THREE.Box3().setFromBufferAttribute(p as THREE.BufferAttribute);const center=box.getCenter(new THREE.Vector3());center.z=box.max.z;const half=box.getSize(new THREE.Vector3()).multiplyScalar(.5);const tan=Math.tan(27*Math.PI/360);const dist=Math.max(.20,(half.x+.023)/(tan*Math.max(.25,aspect)*.82),(.044)/(tan*.82));return {center,position:center.clone().add(new THREE.Vector3(0,0,dist))};}
 }

 if(view==='face'||view==='hands'){
  lo.set(Infinity,Infinity,Infinity);hi.set(-Infinity,-Infinity,-Infinity);
  for(const i of used){let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
  if(view==='face'&&(y<all.max.y-h*.165||Math.abs(x)>h*.085))continue;
  if(view==='hands'&&x<all.max.x-h*.115)continue;
  lo.min(new THREE.Vector3(x,y,z));hi.max(new THREE.Vector3(x,y,z));}
 }
 const hairPoints:THREE.Vector3[]=[];if(view!=='hands')av.group.traverse(o=>{const m=o as THREE.Mesh;if(!m.isMesh||!m.visible||!m.name.startsWith('hair-')||m.userData.softPass)return;const p=m.geometry.getAttribute('position'),ix=new Set<number>(m.geometry.index!.array as ArrayLike<number>);for(const i of ix){const v=new THREE.Vector3(p.getX(i),p.getY(i),p.getZ(i));if(view==='face'&&(v.y<lo.y))continue;hairPoints.push(v);lo.min(v);hi.max(v)}});
 const center=lo.clone().add(hi).multiplyScalar(.5),dir=(view==='side'?new THREE.Vector3(1,0,0):view==='hands'?new THREE.Vector3(.6,.18,1):view==='face'?new THREE.Vector3(.07,.012,1):new THREE.Vector3(0,0,1)).normalize();
 const right=new THREE.Vector3(0,1,0).cross(dir).normalize(),up=dir.clone().cross(right).normalize(),tan=Math.tan(27*Math.PI/360),margin=view==='face'?.83:.86;let dist=.18;
 for(const i of used){let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);if(view==='face'&&(y<all.max.y-h*.165||Math.abs(x)>h*.085))continue;if(view==='hands'&&x<all.max.x-h*.115)continue;const p=new THREE.Vector3(x,y,z).sub(center);dist=Math.max(dist,p.dot(dir)+Math.max(Math.abs(p.dot(right))/(tan*Math.max(.25,aspect)*margin),Math.abs(p.dot(up))/(tan*margin))+.02)}
 for(const v of hairPoints){const p=v.clone().sub(center);dist=Math.max(dist,p.dot(dir)+Math.max(Math.abs(p.dot(right))/(tan*Math.max(.25,aspect)*margin),Math.abs(p.dot(up))/(tan*margin))+.02)}
 return {center,position:center.clone().addScaledVector(dir,dist)}
}
