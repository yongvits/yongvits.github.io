import * as T from 'three';
export const collection={
 fieldTee:['Mushroom tee','#fff1ce','#426b56','#246757','cotton'],
 marina:['Harbor polo','#f9f2de','#b46045','#204865','stripe'],
 orchard:['Picnic dress','#c7494a','#5f433a','#fff4d6','gingham'],
 workshop:['Studio jacket','#3e6387','#aa7549','#f5c577','denim'],
 club29:['Varsity 29','#a82f40','#303650','#f8e8c7','cotton'],
 alpine:['Cable sweater','#518374','#4b3539','#fbe8bf','knit']
};
export const fabrics={auto:'Outfit default',plain:'Solid',cotton:'Cotton',denim:'Denim',knit:'Cable knit',stripe:'Stripes',gingham:'Gingham',tartan:'Tartan'};
function weave(s){
 const id=s.outfit;
 const kind=s.fabric&&s.fabric!=='auto'?s.fabric:collection[id]?.[4]||({denim:'denim',plaid:'tartan',pullover:'knit',knit:'knit',scarf:'knit'})[id]||'cotton';
 const size=2**(((s.fabricSize??50)-50)/50);
 const trim=new T.Color(s.accentColor||collection[id]?.[3]||'#f5e6cb').convertLinearToSRGB().toArray().map(x=>x*255);
 const mod=(v,n)=>(v%n+n)%n;
 const period=1024/Math.round(16/size);
 return function(raw,k,x,y){
  if(kind==='plain')return;
  const u=mod(x/period,1),v=mod(y/period,1);
  const noise=(((x*1597334677)^(y*3812015801))>>>24)/255-.5;
  let mix=0,l=1+noise*.087+((x+y)%4<2?.017:-.017);
  if(kind==='denim')l+=mod(x-2*y,9)<3?.115:-.056;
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
 const paint=weave(s),hem=Math.round(12/(hi-lo));
 for(let y=0;y<H;y++){
  const seam=(y===hem||y===hem+4||y===H-30);
  for(let x=0;x<W;x++){
   const k=(y*W+x)*4;
   paint(raw,k,x,Math.round(y*(hi-lo)/.695));
   if(seam&&x%11<7)for(let c=0;c<3;c++)raw[k+c]*=.69;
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
  const v=(y+.5)/H,bare=short&&v>=.37,cuff=short?v>.321:long&&v>.916;
  const line=s.outfit==='club29'&&v>.948&&v<.966;
  const color=bare?skin:line?s.shirt===collection.club29[1]?[168,47,64]:[45,44,56]:cuff&&(s.outfit in collection||long&&s.accentColor)?trim:base;
  for(let x=0;x<W;x++){
   const k=(y*W+x)*4;
   raw[k]=color[0];raw[k+1]=color[1];raw[k+2]=color[2];raw[k+3]=255;
   if(!bare&&!cuff)paint(raw,k,x,Math.round((.60-len*v/1.46)*737));
   if(!bare&&cuff&&!line&&!(s.outfit in collection))for(let c=0;c<3;c++)raw[k+c]*=.87;
  }
 }
 const map=new T.DataTexture(raw,W,H);
 map.colorSpace=T.SRGBColorSpace;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
 const m=mat.clone();m.color.set(0xffffff);m.vertexColors=false;m.map=map;m.addEventListener('dispose',()=>map.dispose());
 arm.material=m;
}
