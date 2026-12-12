import * as T from 'three';
export const colors={'#28364d':'Midnight','#454852':'Graphite','#e9dfc7':'Ivory','#903d44':'Wine','#365b50':'Pine','#c89138':'Mustard','#54759a':'Denim','#846546':'Chestnut','#839070':'Olive','#e4af9a':'Peach','#477e88':'Teal','#b2b9c0':'Silver','#5f78be':'Indigo','#55938b':'Mint','#d37670':'Coral','#c1a253':'Ochre','#89679e':'Purple','#525363':'Charcoal','#926d56':'Brown','#738472':'Green','#a77988':'Pink'};
const [navy,grey,cream,red,green,gold,blue,brown,olive,pink,teal,silver]=Object.keys(colors);
export const themes={
 'Cartoon Heroes':{
 comet:['Comet Courier',blue,navy,gold],bolt:['Volt Racer',red,grey,cream],moth:['Moon Moth',navy,teal,pink],gear:['Gear Pilot',gold,grey,navy],jade:['Jade Guardian',green,navy,gold],prism:['Prism Knight',silver,blue,teal]},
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
export function tailoring(body,s,rings,y,depth,turned,material){
 const id=s.outfit;
 if(id in themes.Basics)return;
 const accent=s.accentColor||catalog[id][3],white='#fff2d8',ink='#232d40';
 const buckets=new Map();
 function radius(h){
   for(let i=3;i<rings.length-1;i++){
     const [a,l]=rings[i],[b,u]=rings[i+1];
     if(h<=u)return T.MathUtils.lerp(a,b,T.MathUtils.clamp((h-l)/(u-l),0,1));
   }
   return .12;
 }
 // Each panel follows the shirt's cross sections so the details share its rig weights.
 function panel(color,bottom,top,left,right,layer=1){
   if(!buckets.has(color))buckets.set(color,{vertices:[],indices:[]});
   const {vertices,indices}=buckets.get(color),start=vertices.length/3;
   const rows=Math.max(2,Math.ceil((top-bottom)*42)),cols=16;
   for(let i=0;i<=rows;i++){
     const t=i/rows,h=bottom+t*(top-bottom),r=radius(h)+.006*layer;
     for(let j=0;j<=cols;j++){
       const a=T.MathUtils.lerp(typeof left==='function'?left(t):left,typeof right==='function'?right(t):right,j/cols);
       vertices.push(r*Math.sin(a),y(h),r*.72*depth*Math.cos(a)+layer*.003);
       if(i&&j){const k=start+i*(cols+1)+j;indices.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1);}
     }
   }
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
 if(skirts.includes(id)){
   const base=rings[2][0];
   turned('Pleated skirt',material(s.pants),[[0,.48],[base*1.19,.48],[base*1.19,.51],[base*1.02,.75],[0,.76]].map(([r,h])=>[r,y(h)]),.74*depth);
 }
 const hero=id in themes['Cartoon Heroes'],beast=id in themes.Kaiju;
 if(hero||beast){
   const detail=material(accent),base=material(s.shirt);
   function piece(name,geometry,mat,x,h,z,tilt=0){
     const part=new T.Mesh(geometry,mat);part.name=name;part.position.set(x,y(h),z*depth);part.rotation.z=tilt;body.add(part);return part;
   }
   const shoulder=rings[7][0];
   band(ink,.79,.072);panel(accent,.785,.87,-.21,.21,4);
   if(hero){
     vneck(accent,1.02,1.35);vneck(s.shirt,1.11,1.07,2);
     for(const k of [-1,1]){
       const pad=piece('Pauldron',new T.SphereGeometry(.135,16,10),id==='prism'?detail:base,k*shoulder,1.30,0,-k*.30);
       pad.scale.set(1.28,.63,1.28);
       if(id==='moth'||id==='jade'){
         const fin=piece('Wing',new T.SphereGeometry(.2,16,10),detail,k*.43,1.16,-.22,-k*.88);
         fin.scale.set(.64,1.84,.23);
       }
     }
     const marks={comet:5,bolt:3,moth:4,gear:8,jade:6,prism:4};
     const emblem=piece('Badge',new T.CylinderGeometry(.106,.106,.034,marks[id]),detail,0,1.17,radius(1.17)*.72+.04);
     emblem.rotation.x=Math.PI/2;emblem.scale.z=.73;
     if(id==='bolt'||id==='comet')panel(white,.88,1.28,t=>-.70+1.37*t,t=>-.55+1.37*t,3);
     if(id==='gear'||id==='prism')for(let i=0;i<3;i++)band(accent,.9+i*.05,.022);
   }else{
     panel(accent,.87,1.32,t=>-.75+.29*t,t=>.75-.29*t);
     for(let i=0;i<4;i++)panel(ink,.92+i*.09,.937+i*.09,-.52,.52,3);
     for(const k of [-1,1]){
       if(id==='bat'||id==='reef'){
         const wing=piece('Glider fin',new T.ConeGeometry(.21,.67,4),detail,k*.45,1.16,-.21,-k*.94);
         wing.scale.z=.29;
       }else{
         const pads=piece('Shell',new T.SphereGeometry(.17,20,12),id==='frost'?material(white):base,k*shoulder,1.28,0);
         pads.scale.y=.72;
         const n=id==='thorn'?3:id==='crab'?1:2;
         for(let j=0;j<n;j++)piece('Horn',new T.ConeGeometry(.07,.16+j*.023,8),detail,k*(shoulder+.035+j*.062),1.385-j*.036,0,-k*(.4+j*.32));
       }
     }
     if(id==='lava'||id==='thorn'||id==='reef')for(let i=0;i<4;i++){
       const h=.84+i*.14;
       const spine=piece('Back plate',new T.ConeGeometry(.095,.26,5),detail,0,h,-radius(h)*.72-.067);
       spine.rotation.x=-1.12;
     }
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
   if(id==='pe'||id==='relay'){panel(white,.96,1.22,-.53,.53,3);panel(ink,1.00,1.17,-.06,.06,4);panel(ink,1.14,1.17,-.18,.06,4);}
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
 }else{
   if(id==='plaid')for(let i=-4;i<=4;i++){panel(ink,.75,1.35,i*.30-.045,i*.30+.045);band(ink,1.03+i*.065,.019);}
   panel(white,.74,1.37,-.29,.29,3);
   if(id==='cargo'||id==='denim')pockets();
   if(id==='varsity'){band(cream,.76);band(cream,.81);panel(gold,1.08,1.21,.53,.84,4);}
 }
 for(const [color,{vertices,indices}] of buckets){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
   const m=new T.Mesh(g,material(color));m.name='Garment trim';body.add(m);
 }
}
