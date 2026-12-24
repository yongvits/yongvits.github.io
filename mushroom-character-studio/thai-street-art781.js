import * as T from 'three';
import {globePoint78,globeFrame78} from './thai-globe78.js?v=78.0';
import {foodKind792,paintMenu792,paintPoster792} from './thai-food-art792.js?v=79.2';
// Sign canvas follows the actual physical sign ratio. Text is uniformly sized,
// not squeezed with canvas.fillText(maxWidth), and the panel stays planar.
export function streetGraphic781(city,signMeshes,label,w,h,b,x,y,z,rot,kind='sign'){
 const ratio=w/h,H=Math.max(64,Math.min(kind==='sign'?192:256,Math.round(640/Math.max(1,ratio)))),W=Math.max(36,Math.round(H*ratio));
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d'),ink='#283e44',cream='#fff1d3',tint=b.trim;
 ctx.fillStyle=tint;ctx.fillRect(0,0,W,H);
 const pad=Math.max(4,H*.07);ctx.lineWidth=Math.max(1,H*.028);ctx.strokeStyle=cream;ctx.strokeRect(pad,pad,W-pad*2,H-pad*2);
 function text(str,y,size,color=cream,width=W-pad*4){
  let fs=size;ctx.font='700 '+fs+'px "Noto Sans Thai","Thonburi",sans-serif';
  while(ctx.measureText(str).width>width&&fs>8){fs-=1;ctx.font='700 '+fs+'px "Noto Sans Thai","Thonburi",sans-serif'}
  ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,W/2,y);
 }
 const artKind=foodKind792(b.food||b.name||label);
 if(kind==='menu'){paintMenu792(ctx,W,H,tint,artKind);}
 else if(kind==='poster'){paintPoster792(ctx,W,H,tint,artKind,label);}
 else{text(label,H*.52,H*.49);}
 const im=ctx.getImageData(0,0,W,H),pixels=new Uint8Array(im.data.length);
 for(let k=0;k<H;k++)pixels.set(im.data.subarray(k*W*4,(k+1)*W*4),(H-1-k)*W*4);
 const tex=new T.DataTexture(pixels,W,H);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;
 const f=globeFrame78(x,z),basis=new T.Matrix4().makeBasis(f.east,f.up,f.north);
 const q=new T.Quaternion().setFromRotationMatrix(basis).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),rot));
 const geo=new T.PlaneGeometry(w,h);
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
 m.position.copy(globePoint78(x,y,z));m.quaternion.copy(q);m.name='Thai graphic: '+label;m.userData.signRatio781={panel:w/h,texture:W/H,kind};city.add(m);signMeshes.push(m);return m;
}
export function townToon781(){
 const map=new T.DataTexture(new Uint8Array([67,145,220,255]),4,1,T.RedFormat);
 map.minFilter=map.magFilter=T.NearestFilter;map.needsUpdate=true;return map;
}
