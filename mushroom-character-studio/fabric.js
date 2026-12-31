import {clothRelief85,paintCloth85,applyCloth85} from './cloth-detail85.js?v=1.85';
import * as T from 'three';
import {sleeveConstruction802} from './garment-details802.js?v=1.85';
export const collection={
 fieldTee:['Mushroom tee','#fff1ce','#426b56','#246757','cotton'],
 marina:['Harbor polo','#f9f2de','#b46045','#204865','stripe'],
 orchard:['Picnic dress','#c7494a','#5f433a','#fff4d6','gingham'],
 workshop:['Studio jacket','#3e6387','#aa7549','#f5c577','denim'],
 club29:['Varsity 29','#a82f40','#303650','#f8e8c7','cotton'],
 alpine:['Cable sweater','#518374','#4b3539','#fbe8bf','knit']
};
export const fabrics={auto:'Outfit default',plain:'Solid',cotton:'Cotton',denim:'Denim',knit:'Cable knit',stripe:'Stripes',gingham:'Gingham',tartan:'Tartan',twill:'Tailored twill',fleece:'Brushed fleece',satin:'Satin',corduroy:'Corduroy'};
export function roughness77(s){return ({matte:.88,soft:.59,satin:.31})[s.fabricFinish77]??null}
function weave(s){
 const id=s.outfit;
 const kind=s.fabric&&s.fabric!=='auto'?s.fabric:collection[id]?.[4]||({overall:'denim',cargo:'denim',campus:'knit',vest:'knit',denim:'denim',plaid:'tartan',pullover:'knit',knit:'knit',scarf:'knit'})[id]||'cotton';
 const size=2**(((s.fabricSize??50)-50)/50);
 const detail=(s.fabricDetail77??0)/100;
 const trim=new T.Color(s.accentColor||collection[id]?.[3]||'#f5e6cb').convertLinearToSRGB().toArray().map(x=>x*255);
 const mod=(v,n)=>(v%n+n)%n;
 const period=1024/Math.round(16/size);
 return function(raw,k,x,y){
  if(kind==='plain'&&!detail)return;
  const u=mod(x/period,1),v=mod(y/period,1);
  const noise=(((x*1597334677)^(y*3812015801))>>>24)/255-.5;
  let mix=0,l=1+noise*.087+((x+y)%4<2?.017:-.017);
  if(kind==='denim')l+=mod(x-2*y,9)<3?.115:-.056;
  if(kind==='twill')l+=.13*Math.cos((x-2*y)*.82/size)+.035*Math.cos(y*2.);
  if(kind==='fleece')l+=.055*Math.sin(x*1.93+y*.71)+.055*Math.cos(x*.47-y*1.67)+noise*.13;
  if(kind==='satin')l+=.07*Math.cos(x*.026/size+y*.009)+.025*Math.cos(x*.53/size);
  if(kind==='corduroy')l+=.125*Math.cos(x*.64/size)+.042*Math.cos(x*1.28/size);
  if(detail){const warp=Math.cos(x*1.55/size)*Math.cos(y*1.58/size),weft=Math.cos((x+y)*.86/size);l+=detail*(.08*warp+.055*weft+.05*noise);}
  if(kind==='stripe')mix=v<.31||v>.395&&v<.45?.98:0;
  if(kind==='gingham')mix=(u<.5?.43:0)+(v<.5?.43:0);
  if(kind==='tartan'){
   if(u<.28)l*=.62;if(v<.28)l*=.62;
   mix=u>.57&&u<.62||v>.57&&v<.62?.78:u<.035||v<.035?.45:0;
  }
  if(kind==='knit'){
   const rib=Math.abs(u-.5),loop=mod(v*4+rib*1.8,1);
   l+=.083*Math.cos(loop*6.283)+.068*Math.cos(u*12.566)-(rib>.44?.11:0);
  }
  for(let c=0;c<3;c++)raw[k+c]=Math.min(255,Math.max(0,(raw[k+c]*(1-mix)+trim[c]*mix)*l+.5));
 }
}
export function textile(raw,W,H,s,lo,hi){
 const paint=weave(s),hem=Math.round(12/(hi-lo)),stitch=(s.stitch77??0)/100;
 for(let y=0;y<H;y++){
  const seam=(y===hem||y===hem+4||y===H-30);
  for(let x=0;x<W;x++){
   const k=(y*W+x)*4;
   paint(raw,k,x,Math.round(y*(hi-lo)/.695));
   if(seam&&x%11<7)for(let c=0;c<3;c++)raw[k+c]*=.69;
   // Subtle two-pass topstitch and side seams baked in UV space.
   // The side seam sits on each side of the torso, away from chest art.
   if(stitch){
    const side=Math.min(Math.abs(x-Math.round(W*.25)),Math.abs(x-Math.round(W*.75)));
    const hemDist=Math.min(Math.abs(y-hem-8),Math.abs(y-H+34));
    const edge=side<2||hemDist<2,thread=(side>=4&&side<6&&y%12<8)||(hemDist<1&&x%12<8);
    if(edge||thread)for(let c=0;c<3;c++)raw[k+c]=Math.max(0,Math.min(255,raw[k+c]*(edge?1-.22*stitch:1)+ (thread?24*stitch:0)));
   }
  }
 }
}
export function sleeves(arm,s,len,mat,short,long){
 const W=256,H=384,raw=new Uint8Array(W*H*4),paint=weave(s);
 const base=mat.color.clone().convertLinearToSRGB().toArray().map(x=>Math.round(x*255));
 const trim=new T.Color(s.accentColor||collection[s.outfit]?.[3]||'#fbefdb').convertLinearToSRGB().toArray().map(x=>Math.round(x*255));
 const skin=new T.Color(s.skin).convertLinearToSRGB().toArray().map(x=>Math.round(x*255));
 const uv=arm.geometry.attributes.uv,p=arm.geometry.attributes.position;
 for(let i=0;i<p.count;i++)uv.setY(i,p.getY(i)/len);
 for(let y=0;y<H;y++){
  const v=(y+.5)/H,bare=short&&v>=.37,cuff=short?v>(s.outfit==='fieldTee'?.265:.321):long&&v>.916;
  const line=s.outfit==='club29'&&v>.948&&v<.966;
  const color=bare?skin:line?s.shirt===collection.club29[1]?[168,47,64]:[45,44,56]:cuff&&(s.outfit in collection||s.accentColor)?trim:base;
  for(let x=0;x<W;x++){
   const k=(y*W+x)*4;
   raw[k]=color[0];raw[k+1]=color[1];raw[k+2]=color[2];raw[k+3]=255;
   if(!bare&&!cuff)paint(raw,k,x,Math.round((.60-len*v/1.46)*737));
   const st=(s.stitch77??0)/100;
   if(st&&!bare&&Math.abs(v-(short?.31:.90))<.009&&x%11<7)for(let c=0;c<3;c++)raw[k+c]=Math.min(255,raw[k+c]*.92+24*st);
   if(!bare&&cuff&&!line&&!(s.outfit in collection))for(let c=0;c<3;c++)raw[k+c]*=.87;
  }
 }
 sleeveConstruction802(raw,W,H,s,short,long);
 const relief85=clothRelief85(W,H,s,'sleeve',{maxV:short?.37:1});paintCloth85(raw,relief85);
 const map=new T.DataTexture(raw,W,H);
 map.colorSpace=T.SRGBColorSpace;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
 const m=mat.clone();m.color.set(0xffffff);m.vertexColors=false;m.map=map;applyCloth85(m,relief85);const finish=roughness77(s);if(finish!==null&&!short)m.roughness=finish;m.addEventListener('dispose',()=>map.dispose());
 arm.material=m;
}

// Repeat motifs around the suit, keeping the original skin weights and attachment points.
export function costumeWeave(mesh,s,accent){
 const sleeve=mesh.name!=='Torso',w=sleeve?256:512,h=256;
 const raw=new Uint8Array(w*h*4),id=s.outfit;
 const tint=new T.Color(s.accentColor||accent).convertLinearToSRGB().toArray();
 const base=mesh.material.color.clone().convertLinearToSRGB().toArray();
 const repeat=sleeve?6:14;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const u=i/w*repeat,v=j/h*7;
   const x=(u+.5*(Math.floor(v)%2))%1-.5,y=v%1-.5;
   const r=Math.hypot(x,y),k=4*(j*w+i);
   let motif=false;
   switch(id){
     case 'snow':case 'frost':motif=Math.abs(x*y)<.009&&r<.34;break;
     case 'kitsune':case 'bakery':case 'crab':motif=Math.abs(Math.abs(x)+Math.abs(y)-.34)<.055;break;
     case 'neko':case 'tanuki':case 'lava':motif=r<.15||r>.24&&r<.29;break;
     case 'oni':case 'bat':motif=Math.abs(y-.58*Math.abs(x))<.069;break;
     case 'chochin':case 'kasa':motif=j>25&&j<42&&Math.abs(x)+Math.abs(y)<.4;break;
     default:motif=Math.abs(y-.24+.99*x*x)<.05;
   }
   const trim=sleeve?j>216&&j<230||j>205&&j<209:j>14&&j<20||j>24&&j<27;
   const t=trim?.91:motif?.33:0;
   const light=1+.036*Math.sin(i*53+j*173)+.021*Math.cos(i*2-j);
   for(let c=0;c<3;c++)raw[k+c]=Math.min(255,255*light*(base[c]*(1-t)+tint[c]*t));
   raw[k+3]=255;
 }
 const map=new T.DataTexture(raw,w,h);
 map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
 const mat=mesh.material.clone();mat.map=map;mat.color.set(0xffffff);
 mat.addEventListener('dispose',()=>map.dispose());mesh.material=mat;
}

// A neutral grayscale weave and topstitch on fully-clothed bottoms only.
export function bottomFabric77(mat,s){
 const detail=(s.fabricDetail77??0)/100,stitch=(s.stitch77??0)/100,finish=roughness77(s);
 if(finish!==null)mat.roughness=finish;
 if(!detail&&!stitch)return;
 const W=128,H=128,raw=new Uint8Array(W*H*4);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const noise=(((x*1597334677)^(y*3812015801))>>>24)/255-.5;
   const fiber=Math.cos((x-2*y)*1.40)*.038+Math.cos((x+y)*1.68)*.023+noise*.035;
   const side=Math.min(Math.abs(x-W*.25),Math.abs(x-W*.75));
   const seam=side<1.2||y<5&&y>2;
   const thread=side>=1.5&&side<=2.5&&y%6<4;
   const q=Math.max(0,Math.min(255,Math.round(246+255*(fiber*detail-(seam?.14*stitch:0)+(thread?.045*stitch:0)))));
   const k=4*(y*W+x);raw[k]=raw[k+1]=raw[k+2]=q;raw[k+3]=255;
 }
 const map=new T.DataTexture(raw,W,H);map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
 mat.map=map;mat.userData.fabric77=true;mat.addEventListener('dispose',()=>map.dispose());
}
