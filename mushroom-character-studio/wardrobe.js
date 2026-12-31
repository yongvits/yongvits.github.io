import {clothRelief85,paintCloth85,applyCloth85} from './cloth-detail85.js?v=1.85';
import {christmasCatalog805,holidayPanels805,isChristmas805} from './christmas805.js?v=80.6';
import {badge} from './studio-logo.js?v=56.1';
import * as T from 'three';
export const colors={'#28364d':'Midnight','#454852':'Graphite','#e9dfc7':'Ivory','#903d44':'Wine','#365b50':'Pine','#c89138':'Mustard','#54759a':'Denim','#846546':'Chestnut','#839070':'Olive','#e4af9a':'Peach','#477e88':'Teal','#b2b9c0':'Silver','#5f78be':'Indigo','#55938b':'Mint','#d37670':'Coral','#c1a253':'Ochre','#89679e':'Purple','#525363':'Charcoal','#926d56':'Brown','#738472':'Green','#a77988':'Pink'};
const [navy,grey,cream,red,green,gold,blue,brown,olive,pink,teal,silver]=Object.keys(colors);
import {collection,textile,roughness77} from './fabric.js?v=1.85';
import {topConstruction802} from './garment-details802.js?v=1.85';
// Editable lettering on existing lettered garments, kept per garment.
export const shirtLetterDefaults805={club29:'M',pe:'01',relay:'01',varsity:'',fieldTee:'',printTee:'',printLong:''};
export const isRaceBib805=id=>id==='pe'||id==='relay';
export function cleanShirtLetter805(value,id){const text=String(value??'');return isRaceBib805(id)?text.replace(/[^0-9]/g,'').slice(0,2):text.replace(/[^A-Za-z0-9 .&!?'-]/g,'').slice(0,16);}
function shirtLetter805(raw,W,H,lo,hi,rings,state,id,accent,text){
 const race=isRaceBib805(id);if(race)text=(cleanShirtLetter805(text,id)||'0').padStart(2,'0');
 if(!text||!text.trim())return;
 const chest=id==='club29',badge=id==='varsity';
 const middle=chest?.49:badge?.685:0;const at=chest?1.13:badge?1.145:1.105;
 const width=chest?.49:badge?.28:race?1.13:1.48;
 const height=chest?.178:badge?.115:race?.248:.205;
 const x0=Math.round(W*(.5+(middle-width/2)/(Math.PI*2))),x1=Math.round(W*(.5+(middle+width/2)/(Math.PI*2)));
 const y0=Math.round((at-height/2-lo)/(hi-lo)*H),y1=Math.round((at+height/2-lo)/(hi-lo)*H);
 const rw=x1-x0,rh=y1-y0;if(rw<1||rh<1)return;
 const c=document.createElement('canvas');c.width=384;c.height=Math.max(64,Math.round(384*(hi-lo)*rh/H/(Math.max(.1,rings[6][0])*width)));const g=c.getContext('2d',{willReadFrequently:true});
 g.clearRect(0,0,c.width,c.height);g.textAlign='center';g.textBaseline='middle';let size=Math.round(c.height*.86);g.font='900 '+size+'px Arial, sans-serif';
 while(g.measureText(text).width>c.width*.94&&size>8){size-=2;g.font='900 '+size+'px Arial, sans-serif';}
 if(race){
  // Rectangular paper bib, navy print, muted title stripe and four fasteners.
  const cw=c.width,ch=c.height,edge=Math.round(cw*.018);
  g.fillStyle='#243649';g.fillRect(0,0,cw,ch);
  g.fillStyle='#fffaf0';g.fillRect(edge,edge,cw-2*edge,ch-2*edge);
  g.fillStyle='#314a68';g.fillRect(edge,edge,cw-2*edge,ch*.19);
  g.fillStyle='#fffaf0';g.font='700 '+Math.round(ch*.112)+'px Arial, sans-serif';g.fillText('MARATHON',cw*.5,ch*.115);
  size=Math.round(ch*.70);g.font='900 '+size+'px Arial, sans-serif';while(g.measureText(text).width>cw*.82){size-=2;g.font='900 '+size+'px Arial, sans-serif';}
  g.fillStyle='#17283a';g.fillText(text,cw*.5,ch*.615);
  for(const x of [cw*.055,cw*.945])for(const y of [ch*.064,ch*.928]){g.fillStyle='#b8b2a8';g.beginPath();g.arc(x,y,edge*.48,0,Math.PI*2);g.fill();}
 }else{g.fillStyle=badge?'#232d40':accent;g.fillText(text,c.width*.5,c.height*.51);}
 const a=g.getImageData(0,0,c.width,c.height).data;
 for(let y=Math.max(0,y0);y<Math.min(H,y1);y++)for(let x=Math.max(0,x0);x<Math.min(W,x1);x++){
  const i=(Math.min(c.height-1,Math.floor((1-(y-y0+.5)/rh)*c.height))*c.width+Math.min(c.width-1,Math.floor((x-x0+.5)/rw*c.width)))*4,o=(y*W+x)*4,alpha=a[i+3]/255;
  if(alpha)for(let k=0;k<3;k++)raw[o+k]=Math.round(raw[o+k]*(1-alpha)+a[i+k]*alpha);
 }
}
export const themes={
 'Christmas':christmasCatalog805,
 'Studio 29':collection,
 Custom:{printTee:['Custom T-shirt','#f5efe2',navy,'#dfd5c3'],printLong:['Long sleeve','#f5efe2',navy,'#dfd5c3']},
 Yokai:{
  kitsune:['Kitsune','#ac3426',navy,'#e99538'],neko:['Nekomata','#bc5345',navy,'#ffc956'],
  kappa:['Kappa','#518865','#264d40','#aeddc5'],kasa:['Kasa-obake','#a72b25','#3d2931',gold],
  chochin:['Chochin-obake','#df552f','#882626',gold],oni:['Oni','#a4382b','#e6ad41',cream],
  tengu:['Tengu','#873428','#414154',gold],snow:['Yuki-onna','#88b7d2','#355080','#fca8ad'],tanuki:['Tanuki','#a56c45','#483433','#f4dcac']
 },
 Kaiju:{
 lava:['Lava Beetle',grey,red,'#ff7835'],reef:['Reef Dragon',teal,blue,cream],thorn:['Thornback',green,olive,gold],crab:['Crimson Crab',red,brown,cream],frost:['Frost Yeti',silver,navy,blue],bat:['Cave Glider',navy,grey,'#bb8cd4']},
 'Office ’80s':{
 salary:['Shinjuku suit',navy,grey,red],bank:['Bank clerk',grey,navy,blue],secretary:['Office bow',pink,navy,red],
 vest:['Accounts vest',brown,grey,gold],commute:['Commuter trench',cream,brown,navy],manager:['Double breasted',navy,navy,gold]},
 'Food stalls':{
 ramen:['Ramen master',navy,grey,cream],udon:['Udon apron',cream,navy,navy],sushi:['Sushi chef',cream,grey,blue],
 takoyaki:['Takoyaki stall',red,navy,gold],kissaten:['Kissaten barista',cream,brown,red],bakery:['Bakery smock',pink,brown,cream]},
 'High school':{
 sailor:['Sailor uniform',cream,navy,red],winter:['Winter sailor',navy,navy,cream],gakuran:['Gakuran',grey,grey,gold],
 blazer:['School blazer',navy,grey,red],knit:['School cardigan',cream,blue,navy],prefect:['Class prefect',green,grey,gold]},
 'PE & sports':{
 pe:['PE uniform',cream,navy,navy],track:['Track jacket',red,red,cream],relay:['Relay team',blue,navy,cream],
 baseball:['Baseball club',cream,grey,navy],court:['Tennis club',cream,green,green],gym:['Gym sweats',silver,navy,red]},
 'Street ’90s':{
 hoodie:['Mustard hoodie',gold,olive,cream],campus:['Campus sweatshirt',green,cream,cream],denim:['Denim jacket',blue,grey,cream],
 plaid:['Plaid overshirt',red,blue,navy],cargo:['Field jacket',olive,cream,brown],varsity:['Varsity jacket',navy,grey,cream],
 scarf:['Scarf and coat',brown,navy,red],pullover:['V-neck knit',cream,brown,green]},
 Basics:{tee:['Plain shirt','#5f78be','#525363',cream],overall:['Overalls',blue,navy,cream],dress:['Dress',pink,grey,cream]}
};
export const catalog=Object.assign({},...Object.values(themes));
export const labels=Object.fromEntries(Object.entries(catalog).map(([id,item])=>[id,item[0]]));
export const skirts=['sailor','winter','secretary','knit','court'];
export const trouserCuts={auto:['Outfit default',0],short:['Shorts',.20],three:['3/10 · Mid-thigh',.32],five:['5/10 · Knee',.51],seven:['7/10 · Cropped',.72],full:['Full length',1]};
export const pantsAllowed=id=>!(id in themes.Kaiju||id in themes.Yokai||skirts.includes(id)||id==='dress');
export const separates=id=>!(id in themes.Kaiju||id in themes.Yokai||['dress','orchard','overall'].includes(id));
export const bottoms={auto:'Outfit default',short:'Shorts',three:'Mid-thigh',five:'Knee shorts',seven:'Cropped',full:'Trousers',pleat:'Pleated skirt',flare:'A-line skirt',midi:'Midi skirt'};
export function tailoring(body,s,rings,y,depth,turned,material){
 const id=s.outfit;
 if(id in themes.Yokai)return;
 const accent=s.accentColor||catalog[id][3],white='#fff2d8',ink='#232d40';
 // Rasterize flat cut patterns in garment coordinates. The back seam is at u=0.
 const panels=[];
 function panel(color,bottom,top,left,right,layer=1){
   panels.push({color,bottom,top,left,right,layer});
 }
 const band=(color,h,width=.025,level=2)=>panel(color,h,h+width,-1.65,1.65,level);
 function buttons(x,n,color){
   for(let i=0;i<n;i++)panel(color,.80+i*.105,.826+i*.105,x-.044,x+.044,5);
 }
 function vneck(color,low,span,level=1){
   panel(color,low,1.374,t=>-span*t-.022,t=>span*t+.022,level);
 }
 function tie(){
   panel(accent,1.04,1.34,t=>-.12+.066*t,t=>.12-.066*t,4);
   panel(accent,1.29,1.36,-.13,.13,5);
 }
 function bow(){
   for(const side of [-1,1])panel(accent,1.18,1.29,t=>side*.19-.07-.12*Math.abs(2*t-1),t=>side*.19+.07+.12*Math.abs(2*t-1),4);
   panel(accent,1.20,1.27,-.11,.11,5);
 }
 function pockets(){
   for(const x of [-.65,.65]){
     panel(ink,.88,1.05,x-.24,x+.24,2);
     panel(s.shirt,.89,1.03,x-.216,x+.216,3);
     panel(accent,1.01,1.035,x-.23,x+.23,4);
   }
 }
 if(s.skirtCut){
   const pleat=s.skirtCut==='pleat',midi=s.skirtCut==='midi';
   const base=rings[2][0],low=midi?.295:pleat?.48:.415;
   const hem=Math.max(base*(midi?1.37:1.22),.423);
   const skirt=turned('Pleated skirt',material(s.bottomColor||s.pants),[[hem*.98,low],[hem,low+.008],[hem,low+.026],[hem*.975,low+.044],[(hem+base)*.51,(low+.715)/2],[base*.985,.712],[base*.91,.747],[0,.756]].map(([r,h])=>[r,y(h)]),.78*depth);
   const g=skirt.geometry,p=g.attributes.position,colors=[];
   for(let i=0;i<p.count;i++){
     const j=i%8,fold=pleat&&Math.floor(i/8)%2,scale=fold&&j<5?.932:1;
     p.setX(i,p.getX(i)*scale);p.setZ(i,p.getZ(i)*scale);
     const shade=(fold?.79:1)*(j===1||j===2?.73:1);
     colors.push(shade,shade,shade)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));skirt.material.vertexColors=true;g.computeVertexNormals();
 }
 if(isChristmas805(id)){holidayPanels805(s,panel,rings[0][1],accent);}
 else if(id in collection){
   const full=(c,h,w)=>panel(c,h,h+w,-Math.PI,Math.PI,4);
   const dot=(c,x,h,w,r,z)=>panel(c,h-r,h+r,t=>x-w*Math.sqrt(4*t*(1-t)),t=>x+w*Math.sqrt(4*t*(1-t)),z);
   const stitch=(x,h,w)=>{for(let i=0;i<8;i++)panel(accent,h,h+.004,x+w*i/8,x+w*(i+.62)/8,8)};
   const trim=material(accent);
   const collar=turned('Rib collar',trim,[[.115,1.38],[.203,1.376],[.193,1.402],[.151,1.422],[.117,1.422]].map(([r,h])=>[r,y(h)]),.85*depth);
   if(id==='fieldTee'){
     // Plain hem: keep only the sewn fabric edge, no colored band.
   }else if(id==='marina'){
     panel(white,1.107,1.398,-.125,.125,3);
     for(const k of [-1,1])panel(accent,1.203,1.381,t=>k*(.36+.23*t)-.38*t,t=>k*(.36+.23*t)+.38*t,5);
     for(let i=0;i<3;i++)dot(accent,0,1.14+.071*i,.032,.011,6);
   }else if(id==='orchard'){
     full(accent,.875,.044);full(accent,.546,.025);
     vneck(accent,1.185,1.08,4);
     for(const k of [-1,1])dot(white,k*.37,1.308,.33,.065,5);
     for(const k of [-1,1])dot(s.shirt,k*.168,1.232,.159,.045,7);
     dot(ink,0,1.232,.071,.022,8);
     for(let i=0;i<3;i++)dot(ink,0,1.165-.083*i,.04,.013,6);
   }else if(id==='workshop'){
     panel(ink,.71,1.37,-.075,.075,2);
     for(let i=0;i<5;i++)dot(accent,0,.787+.121*i,.042,.014,6);
     for(const k of [-1,1]){
       const x=k*.582;
       panel(ink,1.01,1.204,x-.274,x+.274,2);
       panel(s.shirt,1.019,1.199,x-.254,x+.254,3);
       panel(ink,1.14,1.152,x-.254,x+.254,5);
       stitch(x-.25,1.174,.5);stitch(x-.25,1.035,.5);
       dot(accent,x,1.17,.04,.012,7);
       panel(ink,1.237,1.386,t=>k*.49-t*.43,t=>k*.49+t*.43,5);
     }
   }else if(id==='club29'){
     full(accent,.735,.026);full(accent,.789,.013);
     panel(ink,.803,1.37,-.069,.069,2);
     for(let i=0;i<5;i++)dot(accent,0,.86+i*.108,.043,.013,6);
     const letterStart=panels.length;
     for(const x of [.29,.69])panel(accent,1.042,1.219,x-.057,x+.057,4);
     for(const k of [-1,1])panel(accent,1.105,1.219,t=>.49+k*.195*t-.058,t=>.49+k*.195*t+.058,4);
     for(const p of panels.slice(letterStart))p.letter805=true;
     for(const k of [-1,1])panel(accent,.85,.978,t=>k*(.47+.35*t)-.043,t=>k*(.47+.35*t)+.043,4);
   }else{
     full(accent,.733,.041);full(accent,.796,.012);
     for(let i=-8;i<=8;i++){
       const x=i*Math.PI/8;
       panel(accent,1.084,1.226,t=>x-.177*(1-Math.abs(2*t-1)),t=>x+.177*(1-Math.abs(2*t-1)),4);
     }
     full(accent,1.05,.012);full(accent,1.248,.012);
   }
 }else if(id==='tee'||id==='dress'){
   panel(accent,1.366,1.403,-Math.PI,Math.PI);
 }else if(id in themes.Custom){

   panel(accent,1.363,1.404,-Math.PI,Math.PI);
 }else if(id==='overall'){
   panel(s.pants,.716,1.085,-.83,.83);
   for(const k of [-1,1]){
     panel(s.pants,1.07,1.365,k*.68-.14,k*.68+.14);
     panel(gold,1.046,1.078,k*.68-.051,k*.68+.051,3);
   }
 }else if(['salary','bank','blazer','manager','prefect','commute'].includes(id)){
   vneck(ink,1.0,.97);vneck(white,1.04,.72,2);tie();
   buttons(.14,2,gold);
   if(['manager','bank','commute'].includes(id))buttons(-.23,2,gold);
   if(id==='blazer'||id==='prefect')panel(gold,1.115,1.205,.45,.72,4);
   if(id==='commute')band(brown,.89,.044,6);
   if(id==='bank')panel(white,1.135,1.18,-.92,-.53,5);
 }else if(['sailor','winter','secretary'].includes(id)){
   vneck(id==='sailor'?navy:white,1.03,1.36);vneck(s.shirt,1.10,1.13,2);vneck(id==='winter'?white:navy,1.155,.95,3);bow();
 }else if(['vest','pullover','knit'].includes(id)){
   vneck(accent,1.055,.91);vneck(white,1.12,.74,2);band(accent,.76);
   if(id==='vest')tie();if(id==='knit')buttons(0,3,brown);
 }else if(id==='gakuran'){
   panel(ink,.75,1.36,-.04,.04);buttons(0,6,gold);band(ink,1.33,.035);
 }else if(id in themes['Food stalls']){
   if(['ramen','sushi','takoyaki'].includes(id)){
     panel(accent,.94,1.37,t=>-.98+1.64*t,t=>-.82+1.64*t);
     panel(accent,1.10,1.37,t=>-.08-.80*t,t=>.08-.80*t);
     band(id==='ramen'?red:ink,.87,.075,3);
     if(id==='takoyaki')band(gold,.78);
     if(id==='ramen')panel(white,1.06,1.19,.58,.86,3);
   }else{
     panel(s.pants,.75,1.17,-.88,.88);
     for(const k of [-1,1])panel(s.pants,1.14,1.37,k*.62-.10,k*.62+.10);
     panel(accent,.84,.95,-.38,.38,3);
     if(id==='kissaten')bow();
     if(id==='bakery')band(white,.79);
   }
 }else if(id in themes['PE & sports']){
   band(accent,1.31,.044);band(accent,.76);
   if(id==='track'||id==='baseball'){panel(accent,.735,1.35,-.044,.044);buttons(0,5,white);}
   if(id==='baseball')for(let i=-5;i<=5;i++)panel(navy,.75,1.32,i*.25-.012,i*.25+.012);
   if(id==='pe'||id==='relay'){const first=panels.length;panel(white,.96,1.22,-.53,.53,3);panel(ink,1.00,1.17,-.06,.06,4);panel(ink,1.14,1.17,-.18,.06,4);for(const p of panels.slice(first))p.letter805=true;}
   if(id==='relay')band(white,.85,.05);
   if(id==='gym')band(red,1.12,.07);
   if(id==='court')vneck(green,1.16,.78);
 }else if(id==='hoodie'||id==='campus'){
   band(accent,.76);
   if(id==='hoodie'){
     panel(brown,.82,1.005,t=>-.66+.30*t,t=>.66-.30*t);
     for(const x of [-.18,.18])panel(cream,1.12,1.34,x-.025,x+.025,3);
     turned('Hood',material(gold),[[.1,y(1.28)],[.35,y(1.32)],[.29,y(1.43)],[.11,y(1.43)]],depth*.82);
   }else{band(cream,1.07,.086);band(cream,1.19,.022);}
 }else if(id==='scarf'){
   band(red,1.24,.11);panel(red,.88,1.30,-.55,-.18,3);band(gold,1.30,.018,4);
 }else if(!['tee','dress'].includes(id)){

   panel(white,.74,1.37,-.29,.29,3);
   if(id==='cargo'||id==='denim')pockets();
   if(id==='varsity'){band(cream,.76);band(cream,.81);panel(gold,1.08,1.21,.53,.84,4);}
 }
 if(!(id in collection)&&!isChristmas805(id)){
   const hem=rings[0][1],food=id in themes['Food stalls'],sport=id in themes['PE & sports'];
   const tailored=['salary','bank','blazer','manager','prefect','commute'].includes(id);
   const trim=tailored?ink:accent;
   const seam=(c,h,x,w,n=12)=>{for(let j=0;j<n;j++)panel(c,h,h+.005,x+w*j/n,x+w*(j+.65)/n,10)};
   const dot=(c,x,h,w,r,z=9)=>panel(c,h-r,h+r,t=>x-w*Math.sqrt(4*t*(1-t)),t=>x+w*Math.sqrt(4*t*(1-t)),z);
   const welt=(x,h,w,c)=>{
     panel(ink,h-.012,h+.02,x-w,x+w,6);
     panel(c,h,h+.019,x-w,x+w,7);
     seam(white,h+.007,x-w,w*2,7);
   };
   if(id!=='hoodie'){
     const high=id==='gakuran'||id==='track'||id==='scarf';
     turned('Rib collar',material(id==='scarf'?red:trim),[[.114,1.382],[.212,1.375],[.199,1.398],[.165,high?1.45:1.415],[.118,high?1.45:1.415]].map(([r,h])=>[r,y(h)]),.84*depth);
   }
   if(!tailored&&!food&&!skirts.includes(id)&&!(id in themes.Custom)){
     panel(trim,hem+.006,hem+.032,-Math.PI,Math.PI,6);
     panel(trim,hem+.044,hem+.05,-Math.PI,Math.PI,6);
   }
   seam(white,hem+.019,-Math.PI,2*Math.PI,112);
   if(tailored){
     for(const sign of [-1,1]){
       welt(sign*.77,.886,.216,s.shirt);
       const edge=t=>sign*(.08+.84*t-.16*(t>.7?1:0));
       panel(s.shirt,1.01,1.35,t=>edge(t)-.089,t=>edge(t)+.089,3);
       panel(ink,1.01,1.35,t=>edge(t)-.015,t=>edge(t)+.015,4);
     }
     welt(.674,1.113,.19,id==='prefect'?gold:white);
     if(id==='manager'||id==='commute')for(const x of [-.23,.14])for(const h of [.81,.915])dot(gold,x,h,.052,.019);
     if(id==='salary')panel(white,1.124,1.182,t=>.54+.12*t,t=>.79-.12*t,8);
   }else if(food){
     if(['bakery','udon','kissaten'].includes(id)){
       welt(0,.951,.42,accent);seam(white,.846,-.36,.72);
       for(const x of [-.62,.62])dot(gold,x,1.135,.05,.018);
     }else{
       for(let j=0;j<16;j++)panel(white,.891,.918,j*.19-1.52,j*.19-1.448,7);
       if(id==='sushi')dot(red,.61,1.148,.118,.044);
       if(id==='takoyaki')for(const x of [.49,.65,.81])dot(cream,x,1.14,.066,.026);
     }
   }else if(skirts.includes(id)){
     panel(id==='winter'?gold:accent,.757,.787,-Math.PI,Math.PI,6);
     if(id!=='court')dot(gold,0,1.236,.062,.023);
   }else if(sport){
     if(id==='track'||id==='gym')for(const x of [-.67,.67])welt(x,.915,.22,accent);
     if(id==='baseball'||id==='track')for(const x of [-.097,.097])panel(accent,.77,1.324,x-.012,x+.012,7);
     if(id==='relay')for(const x of [-1.16,1.16])panel(white,.765,1.29,x-.08,x+.08,7);
   }else if(id==='tee'||id==='overall'||id==='dress'){
     if(id==='dress'){
       panel(white,.871,.914,-Math.PI,Math.PI,4);bow();
       for(let i=-6;i<=6;i++)dot(cream,i*.26,.615,.092,.029);
     }else{
       const x=id==='tee'?.56:0,w=id==='tee'?.23:.39;
       panel(id==='tee'?trim:ink,.904,1.063,x-w,x+w,6);
       panel(id==='tee'?s.shirt:s.pants,.915,1.04,x-w+.024,x+w-.024,7);
       seam(white,1.018,x-w,w*2);seam(white,.929,x-w,w*2);
     }
   }else if(['denim','plaid','cargo','varsity'].includes(id)){
     for(const sign of [-1,1])panel(ink,.76,1.367,sign*.32-.026,sign*.32+.026,6);
     for(let j=0;j<5;j++)dot(gold,.41,.81+j*.112,.031,.012);
     if(id==='denim'||id==='cargo')for(const x of [-.65,.65]){seam(cream,.905,x-.19,.38);dot(gold,x,.991,.032,.014)}
     if(id==='varsity')for(const x of [-.73,.73])welt(x,.911,.21,cream);
   }else if(id==='campus'){
     dot(ink,0,1.12,.32,.117);dot(gold,0,1.12,.264,.098);dot(green,0,1.12,.219,.078);
   }else if(id==='hoodie')seam(cream,.84,-.55,1.1,18);
   else if(id==='scarf')for(let i=0;i<5;i++)panel(red,.837,.89,-.55+.076*i,-.505+.076*i,8);
   else if(id==='gakuran')welt(.67,1.123,.24,grey);
 }
 const torso=body.getObjectByName('Torso'),g=torso.geometry;
 g.rotateY(Math.PI);
 const W=1024,H=512,lo=rings[0][1],hi=rings.at(-1)[1],tau=2*Math.PI;
 const raw=new Uint8Array(W*H*4),pixels=new Uint32Array(raw.buffer);
 const relief85=clothRelief85(W,H,s,'top',{hem:.028/(hi-lo)});
 const pack=c=>{const n=parseInt(c.slice(1),16);return 0xff000000|((n&255)<<16)|(n&65280)|(n>>>16)};
 function paint(prints=s){
 pixels.fill(pack(s.shirt));
 textile(raw,W,H,{...s,accentColor:accent},lo,hi);
 const row=h=>Math.round((h-lo)/(hi-lo)*H);
 const col=a=>Math.round(W*(.5+a/tau));
 const customLetter=prints.shirtText805?.[id]??(isRaceBib805(id)?shirtLetterDefaults805[id]:undefined);
 for(const {color,bottom,top,left,right,letter805} of panels.sort((a,b)=>a.layer-b.layer)){
   if(letter805&&customLetter!==undefined)continue;
   const first=row(bottom),last=row(top),ink=pack(color);
   for(let j=Math.max(0,first);j<Math.min(H,last);j++){
     const t=(j+.5-first)/(last-first);
     const a=col(typeof left==='function'?left(t):left),b=col(typeof right==='function'?right(t):right);
     pixels.fill(ink,j*W+a,j*W+b);
   }
 }
 if(id in themes.Custom||id==='fieldTee')for(const side of id==='fieldTee'?['teeArt']:['print','backPrint']){
   if(customLetter!==undefined&&side!=='backPrint')continue;
   const artwork=prints[side]??(side==='teeArt'?badge:null);
   if(!artwork)continue;
   const {w,h,data,size,x,y:offset}=artwork;
   const src=atob(data);
   // Same viewer-relative coordinates on each side. Wrap across the back seam.
   const half=body.scale.x*rings[5][0],height=body.scale.y*(y(hi)-y(lo));
   const angle=(artwork.angle||0)*Math.PI/180,c=Math.cos(angle),sn=Math.sin(angle);
   const bw=Math.abs(c)*w+Math.abs(sn)*h,bh=Math.abs(sn)*w+Math.abs(c)*h;
   const scale=Math.min(Math.min(half*1.72/w,height*.74/h)*size/100,half*1.72/bw,height*.74/bh);
   const pw=bw*scale,ph=bh*scale;
   const cx=(x-50)/50*(half*.89-pw/2),cy=height*.496+(50-offset)/50*(height*.38-ph/2);
   for(let j=0;j<H;j++){
     const dy=cy-(j+.5)/H*height;
     if(Math.abs(dy)>ph/2)continue;
     const level=lo+(j+.5)/H*(hi-lo);
     const k=rings.findIndex(r=>r[1]>=level);
     if(k<1)continue;
     const [r0,l]=rings[k-1],[r1,u]=rings[k];
     const radius=body.scale.x*T.MathUtils.lerp(r0,r1,(level-l)/(u-l));
     for(let i=W/4;i<3*W/4;i++){
       const px=radius*Math.sin(((i+.5)/W-.5)*tau);
       const dx=px-cx;
       const a=Math.floor(w/2+(c*dx+sn*dy)/scale);
       const v=Math.floor(h/2+(c*dy-sn*dx)/scale);
       if(a<0||a>=w||v<0||v>=h)continue;
       const from=(v*w+a)*4,to=(j*W+(side!=='backPrint'?i:(i+W/2)%W))*4,alpha=src.charCodeAt(from+3)/255;
       for(let c=0;c<3;c++)raw[to+c]=Math.round(raw[to+c]*(1-alpha)+src.charCodeAt(from+c)*alpha);
     }
   }
 }
 if(customLetter!==undefined&&Object.hasOwn(shirtLetterDefaults805,id))shirtLetter805(raw,W,H,lo,hi,rings,s,id,accent,customLetter);
 // Open front with a ribbed edge. Retain the underlying print when removed.
 if(separates(id)&&['vest','jacket'].includes(s.outer)){
   const shell=pack(s.outerColor||navy),trim=pack(s.accentColor||cream);
   for(let j=0;j<H;j++){
     const t=j/H,edge=col(.47+.30*Math.max(0,(t-.67)/.33)),left=W-edge;
     const base=j*W,c=t>.038&&t<.055?trim:shell;
     pixels.fill(c,base,base+left);
     pixels.fill(c,base+edge,base+W);
     pixels.fill(trim,base+left-6,base+left);
     pixels.fill(trim,base+edge,base+edge+6);
     if(t>.24&&t<.265)for(const x of [left-102,edge+36])pixels.fill(trim,base+x,base+x+66);
   }
 }
 topConstruction802(raw,W,H,s,lo,hi);
 paintCloth85(raw,relief85);
 }
 paint();
 const uv=g.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setY(i,(rings[i%rings.length][1]-lo)/(hi-lo));
 const map=new T.DataTexture(raw,W,H);
 map.colorSpace=T.SRGBColorSpace;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
 map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
 torso.material=material('#ffffff');torso.material.map=map;applyCloth85(torso.material,relief85);const finish=roughness77(s);if(finish!==null)torso.material.roughness=finish;
 if(Object.hasOwn(shirtLetterDefaults805,id)||id in themes.Custom||id==='fieldTee')map.repaint=prints=>{paint(prints);map.needsUpdate=true};
 torso.material.addEventListener('dispose',()=>map.dispose());
}
