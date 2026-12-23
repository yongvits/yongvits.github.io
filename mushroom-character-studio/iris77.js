import * as T from 'three';
// One shared 128 px map. The actual iris shape, pupil, gaze and blink geometry
// are unchanged. Colors are bound in the existing curved strip's UVs.
let pattern;
function irisPattern(){
 if(pattern)return pattern;
 const w=128,bytes=new Uint8Array(w*w*4);
 for(let y=0;y<w;y++)for(let x=0;x<w;x++){
  const u=(x+.5)/w*2-1,v=(y+.5)/w*2-1,r=Math.hypot(u,v),a=Math.atan2(v,u);
  const stripe=.50*Math.cos(29*a+.8*Math.sin(10*r))+.30*Math.cos(47*a+3*r)+.2*Math.cos(71*a-6*r);
  const fiber=Math.exp(-(((r-.68)/.32)**2))*stripe;
  const ring=T.MathUtils.smoothstep(r,.78,1.04);
  const q=Math.max(0,Math.min(255,Math.round(242+13*fiber-46*ring)));
  const i=(y*w+x)*4;bytes[i]=bytes[i+1]=bytes[i+2]=q;bytes[i+3]=255;
 }
 const t=new T.DataTexture(bytes,w,w);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return pattern=t;
}
export const irisFinishes77={classic:'Classic',glass:'Glass',jewel:'Jewel',soft:'Soft gradient'};
export const irisDefaults77={irisFinish77:'classic',irisDepth77:50,irisSize77:50,irisAccent77:'#83b9e5',irisAccentPower77:50,irisRing77:50,catchlight77:'Classic'};
export const catchlights77=['Classic','Studio','Double','Minimal'];
export function applyIris77(mesh,s,coord,rx,ry,cx,cy){
 if(!mesh||!Object.hasOwn(irisFinishes77,s.irisFinish77)||s.irisFinish77==='classic')return;
 const p=mesh.geometry.attributes.position,uv=new Float32Array(p.count*2),colors=new Float32Array(p.count*3);
 const base=mesh.material.color.clone(),accent=new T.Color(s.irisAccent77||'#83b9e5'),mix=(s.irisAccentPower77??50)/100,ring=(s.irisRing77??50)/100,depth=(s.irisDepth77??50)/100;
 const style=s.irisFinish77,weight=style==='jewel'?.98:style==='glass'?.73:.46;
 for(let i=0;i<p.count;i++){
  const [x,y]=coord(p.getX(i),p.getY(i)),u=T.MathUtils.clamp((x-cx)/Math.max(.001,rx),-1,1),v=T.MathUtils.clamp((y-cy)/Math.max(.001,ry),-1,1),r=Math.min(1,Math.hypot(u,v));
  uv[i*2]=.5+.5*u;uv[i*2+1]=.5+.5*v;
  const lower=T.MathUtils.smoothstep(-v,-.08,.95),edge=T.MathUtils.smoothstep(r,.72,1);
  const bright=.94+.49*weight*lower,top=1-.15*weight*T.MathUtils.smoothstep(v,.05,.95);
  const c=base.clone().lerp(accent,lower*mix*weight).multiplyScalar(bright*top*(1-edge*ring*.47));c.toArray(colors,i*3);
  // A shallow dome stays below the existing pupil layer; nothing protrudes
  // through blink or gaze morphs. No tessellation is added.
  p.setZ(i,p.getZ(i)+.0017*depth*(1-r*r));
 }
 mesh.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));mesh.geometry.setAttribute('color',new T.BufferAttribute(colors,3));
 mesh.geometry.computeVertexNormals();
 const m=mesh.material.clone();m.color.set(0xffffff);m.vertexColors=true;
 m.roughness=style==='glass'?.31:style==='jewel'?.37:.54;
 if(style!=='soft')m.map=irisPattern();
 m.userData.iris77=true;mesh.material=m;
}
