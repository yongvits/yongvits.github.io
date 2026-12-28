import * as T from 'three';
import {baseShoePalette809,shoeOverrides809,tintShoe809} from './shoe-colors809.js';
import {texture808,micro808,microSurface808} from './shoe-material808.js';
import {shoeCatalog} from './footwear-catalog.js?v=49';
export {footwearGroup,footwearGroups} from './footwear-catalog.js?v=49';

export const footwear = {
 classic:'Original shoes',
 jordan:'Nike Air Jordan 1 High',
 samba:'Adidas Originals Samba OG',
 ...Object.fromEntries(Object.entries(shoeCatalog).map(([id,spec])=>[id,spec[0]])),
 tallboot:'Tall leather boots'
};
const colors={
 jordan:{leather:'#242124',accent:'#ad1930',sole:'#f2e9da',tread:'#ad1930',lace:'#18171b',logo:'#b51f36'},
 samba:{leather:'#252128',accent:'#49434b',sole:'#865840',tread:'#6d4333',lace:'#454045',logo:'#f3eee6'},
 tallboot:{leather:'#2f2528',accent:'#392b2b',sole:'#241e22',tread:'#17151a',lace:'#423236',logo:'#b58e61'}
};
export function footwearTile(id){
 if(shoeCatalog[id]){
  const [, ,heights,,len,sole,panels,base,accent,bottom]=shoeCatalog[id];
  const tall=sole==='air'||sole==='platform'?11:sole==='rib'||sole==='shark'?13:8;
  const ys=heights.map(h=>86-tall-h*230);
  const toe=110+Math.round((len-.216)*245),floor=90;
  const contour='M18 '+(floor-tall)+' Q16 '+(ys[0]+6)+' 25 '+ys[0]+' Q34 '+(ys[1]-4)+' 43 '+ys[1]+' L57 '+ys[2]+' Q70 '+ys[3]+' 82 '+ys[3]+' Q'+(toe-3)+' '+ys[4]+' '+toe+' '+(floor-tall)+'Z';
  const emblem=panels==='canvas'?'<circle cx="33" cy="59" r="6" fill="'+accent+'"/>'
   :panels==='checker'?'<path d="M49 71h10v9H49zm20 0h10v9H69zm-10-9h10v9H59z" fill="'+accent+'"/>'
   :panels==='shell'?'<path d="M85 70q16 0 24 12H83Z" fill="'+bottom+'"/><path d="M44 60l5 16m4-14 4 14m6-11 4 11" stroke="'+accent+'" stroke-width="4"/>'
   :'<path d="M25 71Q45 79 75 64L64 75Q44 86 24 79Z" fill="'+accent+'"/>';
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 104"><rect x="2" y="2" width="124" height="100" rx="13" fill="#e8ded3"/><path d="'+contour+'" stroke="#494147" stroke-width="1.6" fill="'+base+'"/>'+emblem+'<path d="M18 '+(floor-tall)+'H'+toe+'Q112 93 100 94H23Q17 93 18 '+(floor-tall)+'Z" fill="'+bottom+'" stroke="#62574e" stroke-width="1"/></svg>';
  return 'data:image/svg+xml,'+encodeURIComponent(svg);
 }

 const c=colors[id]??colors.tallboot;
 const upper=id==='tallboot'?'M28 75V17h30l-2 52 46 13 5 9H21Z':id==='jordan'?'M20 86l7-42h32l12 22 29 12 8 15H19Z':'M20 87l8-25 23 7 20-5 32 14 6 15H19Z';
 const trim=id==='jordan'?'<path d="M33 72q6 8 17 3l37-11-36 21q-18 9-18-13" fill="#bb1c35"/>':id==='samba'?'<path d="M43 71l8 16m2-17 8 17m2-17 8 17" stroke="#f3eee6" stroke-width="4"/>':id==='tallboot'?'<path d="M29 38h30m-30 17h29" fill="none" stroke="#b58e61" stroke-width="3"/>':'';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="144" height="104" viewBox="0 0 128 104"><rect x="2" y="2" width="124" height="100" rx="13" fill="#e8ded3"/><path d="'+upper+'" fill="'+c.leather+'" stroke="#4b4242" stroke-width="2"/>'+trim+'<path d="M18 91h90v6H18Z" fill="'+c.sole+'"/><path d="M18 97h90v3H18Z" fill="'+c.tread+'"/></svg>';
 return 'data:image/svg+xml,'+encodeURIComponent(svg);
}

// Shape and leather panels are sampled on one closed, smooth shoe shell.
// No decals or shell-on-shell triangles share the same depth.
const clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x));
const bootLip=.390;
export function cuffY(id){
 if(id==='tallboot')return bootLip;
 if(id==='jordan')return .191;
 if(id==='groveHigh')return .221;
 if(id==='samba')return .058;
 const spec=shoeCatalog[id]; return spec?spec[2][0]*.86:0;
}
const shoeProfiles={
 groveHigh:[
  [-.142,.001,.018,.004],[-.138,.043,.154,.003],[-.124,.076,.200,.002],[-.099,.087,.218,0],
  [-.069,.095,.225,0],[-.030,.097,.225,0],[.001,.102,.202,0],[.033,.105,.167,0],
  [.061,.112,.128,0],[.089,.119,.103,0],[.123,.123,.088,0],[.157,.116,.078,0],
  [.183,.096,.067,.005],[.199,.065,.050,.008],[.208,.033,.027,.009],[.212,.002,-.009,.010]
 ],

 jordan:[[-.147,.003,.053,.002],[-.140,.043,.094,.003],[-.124,.077,.186,.003],[-.095,.089,.190,0],[-.045,.096,.206,0],[-.010,.096,.219,0],[.015,.097,.190,0],[.043,.103,.121,0],[.075,.109,.074,0],[.100,.112,.059,.001],[.151,.107,.045,.005],[.190,.076,.028,.012],[.206,.035,.008,.020],[.213,.001,-.004,.024]],
 samba:[[-.152,.001,.032,.003],[-.140,.038,.057,.002],[-.111,.070,.071,0],[-.074,.082,.055,0],[-.035,.084,.053,0],[.015,.091,.067,0],[.071,.102,.048,.001],[.134,.104,.028,.004],[.178,.084,.015,.009],[.201,.048,.004,.014],[.213,.001,-.008,.020]],
 tallboot:[[-.143,.001,.015,.001],[-.132,.050,.070,0],[-.100,.079,.088,0],[-.060,.088,.087,0],[-.014,.091,.070,0],[.044,.096,.055,0],[.113,.103,.035,.001],[.160,.100,.027,.002],[.193,.067,.012,.005],[.208,.001,-.011,.012]]
};
function modelProfile(spec){
 const [,,[heel,ankle,instep,vamp,toe],[heelW,waistW,ballW,toeW],end,sole]=spec;
 const spring=['air','runner','rib','shark'].includes(sole)?.026:.019;
 return [[-.151,.002,Math.min(.018,heel*.3),.004],[-.144,heelW*.57,heel*.83,.003],[-.119,heelW*.94,heel,.001],
 [-.080,heelW,heel*.86,0],[-.050,waistW*.95,heel*.80,0],
 [-.012,waistW*.94,ankle*.96,0],[.005,waistW*.93,ankle,.0005],[.036,waistW,instep,0],[.071,ballW*.98,(instep+vamp)*.51,.001],
 [.117,ballW,vamp,.002],[.158,ballW*.96,toe*.68+vamp*.32,.006],[end*.88,toeW,toe*.73,spring*.45],[end*.966,toeW*.58,toe*.19,spring*.77],[end,.002,-.006,spring]];
}
// Preserve the ankle and the model-specific height landmarks, then roll the
// last into a round, full toe. The sole samples the same plan as the upper.
function roundToe(rows,strength){
 const end=rows.at(-1)[0],start=end-.091,at=interpolator(rows),[radius,top,baseSpring]=at(start);
 const lift=.012*strength,springEnd=rows.at(-1)[3],lo0=-.033+baseSpring;
 const leading=rows.filter(([z])=>z<start).map(([z,width,height,spring])=>[
  z,width,height+lift*T.MathUtils.smoothstep(z,start-.065,start),spring
 ]);
 for(const t of [0,.22,.44,.63,.78,.89,.956,.981,.994,1]){
  const z=T.MathUtils.lerp(start,end,t),[width,height,oldSpring]=at(z),ellipse=Math.sqrt(Math.max(0,1-t*t));
  const spring=T.MathUtils.lerp(oldSpring,T.MathUtils.lerp(baseSpring,springEnd,t*t),.6);
  const base=-.033+spring,capTop=base+(top-lo0)*ellipse+lift*ellipse;
  // A continuous rounded tip, no inverted/collapsed top over the toe spring.
  leading.push([z,Math.max(.00035,T.MathUtils.lerp(width,radius*ellipse,strength)),
   Math.max(base+.0007,T.MathUtils.lerp(height,capTop,strength)+lift*(1-strength)*ellipse),spring]);
 }
 return leading;
}
function interpolator(rows){
 // A monotonic Hermite curve avoids bulges between rows and pointy end caps.
 const slopes=rows.map((row,i)=>[1,2,3].map(j=>{
  const before=i>0?(row[j]-rows[i-1][j])/(row[0]-rows[i-1][0]):null;
  const after=i<rows.length-1?(rows[i+1][j]-row[j])/(rows[i+1][0]-row[0]):null;
  if(before===null)return after;
  if(after===null)return before;
  return before*after<=0?0:2*before*after/(before+after);
 }));
 return z=>{
  let i=rows.findIndex(p=>p[0]>=z);if(i===-1)i=rows.length-1;i=Math.max(i,1);
  const a=rows[i-1],b=rows[i];
  const length=b[0]-a[0],t=clamp((z-a[0])/length),t2=t*t,t3=t*t2;
  return [1,2,3].map((j,n)=>(2*t3-3*t2+1)*a[j]+(t3-2*t2+t)*length*slopes[i-1][n]+
   (-2*t3+3*t2)*b[j]+(t3-t2)*length*slopes[i][n]);
 };
}
function pathContains(shape,x,y){
 let hit=false;
 for(let i=0,j=shape.length-1;i<shape.length;j=i++){
  const a=shape[i],b=shape[j];
  if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit;
 }
 return hit;
}
// Coordinates authored from the recognizable Bred side profile, left=heel.
const sideMark=[[.075,.096],[.48,.032],[.54,.026],[.58,.027],[.61,.034],[.627,.047],[.625,.057],[.655,.041],[.669,.024],[.666,.011],[.65,.002],[.615,-.002],[.56,.001],[.49,.012]];
const swoosh=[[.09,.62],[.24,.62],[.39,.63],[.52,.65],[.59,.62],[.60,.54],[.57,.45],[.66,.52],[.69,.64],[.66,.73],[.60,.78],[.52,.79],[.43,.77],[.28,.70]];
const swooshShade='#151217',brightRed='#d6273d',redShade='#bc142a';
const upperMaps=new Map();
// Clothing uses this same fit calculation before constructing the ankle.
// Width tracks the actual distal leg, not the narrow preset last alone.
// Keep length growth gentle; retain the brand's height/length proportions.
export function shoeFit808(id,base,manual,ankleRadius,sx,sz){
 const world=ankleRadius*Math.max(sx,1.06*sz);
 const scale=base*manual*Math.max(1,Math.min(1.30,Math.sqrt(world/(.104*base))));
 if(id==='classic'){
   const radius=Math.max(.112*scale,ankleRadius*sx*1.145);
   return {scale,width:scale,stance:(radius+.009)/sx};
 }
 const spec=shoeCatalog[id],r=shoeProfiles[id]??modelProfile(spec);
 const widest=Math.max(...r.map(row=>row[1]));
 // Width of collar sidewall rather than toe width determines usable opening.
 const mid=Math.max(...r.filter(row=>row[0]<.025&&row[0]>-.115).map(row=>row[1]));
 const width=Math.max((id==='tallboot'?1.06:.95)*scale,world*.95/Math.max(.071,mid));
 return {scale,width,stance:(widest*width*1.065+.012)/sx};
}
export function makeFootwear(body,state,side,hipCentre,footScale,sole,legRadius,fitWidth){
 const id=state.footwear,c=colors[id],spec=shoeCatalog[id];if(!c&&!spec)return false;
 const firstPiece=body.children.length;
 const {x:sx,y:sy,z:sz}=body.scale, k=footScale;
 const widest=spec?Math.max(...spec[3],.112):.112;
 const w=fitWidth??Math.min((id==="tallboot"?1.06:.95)*k,Math.max(.07,hipCentre*sx-.016)/(widest*1.06));
 const joint=side>0?'Foot_L':'Foot_R',shin='Shin_'+joint.at(-1);
 const grove=id==='groveHigh';
 const isJ=id==='jordan',isS=id==='samba',isB=id==='tallboot';
 const landmarks=shoeProfiles[id]??modelProfile(spec);
 const rows=roundToe(landmarks,grove?.72:isB?.76:isS?.86:.93);
 const profile=interpolator(rows),start=rows[0][0],end=rows.at(-1)[0];
 const base809=baseShoePalette809(id,state),edit809=shoeOverrides809(state,id);
 // Keep the original pigment table for seam and material normal generation.
 // Tint only the resulting color, so same-color custom panels retain relief.
 const footColor=base809.upper,upperColor=edit809.upper||footColor;
 const accent809=(raw,ref=base809.accent)=>tintShoe809(raw,ref,edit809.accent);
 const sole809=(raw,ref=base809.sole)=>tintShoe809(raw,ref,edit809.sole);
 const lace809=raw=>tintShoe809(raw,base809.laces,edit809.laces);
 const upper809=(raw,ref=footColor)=>tintShoe809(raw,ref,edit809.upper);
 const lengthScale=isB?1:grove?1.13:1.23;
 // The ankle pivot remains at zero. All sewn parts use the same last.
 const ankleOffset=isB?0:grove?.062:isJ?.056:isS?.066:spec[2][1]>.13?.055:.064;
 const mats=new Map();
 const material=(color,roughness,vertexColors)=>{
  const key=[color,roughness,vertexColors].join();
  if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color,roughness,vertexColors,side:T.DoubleSide}));
  return mats.get(key);
 };
 function add(name,g,color,{rough=.72,bone=joint,vertexColors=false}={}){
  g.translate(0,0,ankleOffset);
  g.scale(w/sx,k/sy,k*lengthScale/sz);
  const o=new T.Mesh(g,material(color,rough,vertexColors));
  o.name=name;o.position.set(side*hipCentre,sole/sy,0);
  if(name!=='Shoe')o.userData.joint=bone;body.add(o);return o;
 }
 const signed=(v,p)=>Math.sign(v)*Math.abs(v)**p;
 const crossSection=grove?.81:.90;
 function modelColor(u,h,lateral,x,y,z){
  const [, , ,,, sole,pattern,,accent,mid]=spec;
  // Project the upper onto the toe plane and the quarters onto the side plane.
  const along=z*lengthScale;
  const across=x*w/k;
  const fabric=lateral>.68?y:across;
  const mesh=(gx,gy)=>Math.cos(along*gx*2.4)*Math.cos(fabric*gy*10)>.35;
  const circleCell=(px,py,spacing)=>Math.hypot((px/spacing+.5)%1-.5,(py/spacing+.5)%1-.5)<.18;
  const elephant=(px,py)=>{
   // Crooked, broken leather-cell outline running across the toe and heel.
   const a=Math.sin(px*570+Math.sin(py*190)*1.8), b=Math.sin(py*420+.7*Math.sin(px*220));
   return Math.abs(a*b)>.20?'#5c565a':'#262329';
  };
  const sideMark=lateral>.48;
  const guard=h>.67+.075*Math.sin(u*13);
  const brandMark=sideMark&&pathContains(swoosh,u,.78-(y+.009)*5.6);
  if(pattern==='grove'){
   const toeEdge=.918-.117*Math.pow(lateral,1.7);
   const toePanel=u>.70&&u<toeEdge&&y>.058;
   const toeBinding=u>.665&&u<toeEdge+.023&&y>.052;
   if(toePanel)return '#f6f2e9';
   if(toeBinding)return '#232534';
   if(u<.42&&y>.199-.018*u)return '#222533';
   const foreEdge=.646-.38*Math.max(0,y-.05);
   const rearEdge=.188+.66*Math.max(0,y-.055);
   const edgeDistance=Math.min(u-rearEdge,foreEdge-u,(y+.012)*3,(.130-y)*3);
   if(lateral>.49&&edgeDistance>0){
    if(edgeDistance<.008)return '#d8cdbe';
    return '#f3ece0';
   }
   if(lateral>.52&&Math.abs(y-.160-.035*Math.sin(u*4))<.0025&&u<.47)return '#ad532f';
   if(u>.44&&u<.70&&lateral<.51)return '#e9e3d8';
   return footColor;
  }else if(pattern==='j2'){
   if(u<.26&&y<.045-.24*u)return accent;
   if(u<.44&&Math.abs(y-.068-u*.15)<.004)return '#3f3541';
   if(u>.39&&u<.87&&Math.abs(y-.011-.055*Math.exp(-10*(u-.39)))<.003)return '#43383d';
   if(h>.48&&u>.30&&u<.88&&Math.abs(h-(.55-.13*Math.sin((u-.30)*5)))<.023)return '#47414a';
  }else if(pattern==='elephant'){
   if(u<.36&&h<.23)return '#cb1d32';
   if(u<.37&&y<.063-.205*Math.abs(u-.105))return elephant(along,fabric);
   if(u>.675&&y<.011+.06*(u-.70))return elephant(along,fabric);
   if(u>.33&&u<.64&&h<.32&&lateral>.31)return '#928d91';
  }else if(pattern==='cage'){
   if(u<.12&&y<.11)return '#272530';
   if(u<.44&&h<.14)return accent;
   if(u>.13&&u<.595&&y>.019&&y<.097&&sideMark){
    const top=.019+.307*(u-.13);
    if(u<.39&&y<top+.009&&(y>top-.01||u>.36-.35*y||y<.034))return '#201f29';
    if(y<.098-.23*(u-.40))return mesh(208,58)?'#373743':'#9f9da2';
   }
   if(h<.31&&u>.55&&u<.66)return accent;
  }else if(pattern==='shark'){
   if(sideMark&&u>.29&&u<.69&&h>.35&&h<.65)return mesh(155,49)?'#838a90':'#d2d6d4';
   if(u<.33&&h<.15)return accent;
   if(u>.29&&u<.47&&h<.35&&lateral>.42)return '#24222a';
   if(u<.34&&y<.014)return '#211f29';
   if(guard&&u>.35&&u<.67&&Math.sin(u*34)>.47)return accent;
  }else if(pattern==='panel6'){
   if(sideMark&&u>.18&&u<.69&&h>.33&&h<.69&&mesh(145,41))return '#9e9496';
   if((u<.11&&h<.55)||(h<.15&&u>.28&&u<.47))return '#1b1a21';
   if(y<-.002+.015*Math.sin(u*13))return accent;
  }else if(pattern==='patent'){
   if(h>.65-.10*Math.cos(u*7))return '#13121d';
   if(u<.18&&sideMark&&Math.abs(h-.36)<.039)return accent;
   if(h<.40&&u>.26&&u<.69&&Math.sin(u*116)>.66)return '#3b3543';
  }else if(pattern==='sunrise'){
   if(u>.24&&y<.043-.55*(u-.60)**2+.041*clamp((u-.62)*4))return accent;
   if(sideMark&&u>.13&&u<.67&&Math.sin(87*(u+.43*h))>.87)return '#cfc3bd';
  }else if(pattern==='canvas'){
   if(u>.74&&h<.92)return '#e9e2d1';
   if(sideMark&&((u-.21)/.076)**2+((h-.35)/.144)**2<1)return ((u-.21)/.040)**2+((h-.35)/.07)**2<1?'#334365':'#f0e8d8';
   if(u>.18&&u<.83&&Math.abs(h-.71)<.021)return '#a39c92';
  }else if(pattern==='shell'){
   if(u>.715&&h<.93)return Math.cos(u*179+(h-.4)*13)>.83?'#c2b9a9':'#e4ddd0';
   const m=u+.11-y*1.45;if(sideMark&&h>.29&&h<.82&&[.32,.407,.494].some(q=>m>q&&m<q+.037))return accent;
   if(u<.13&&h<.30)return accent;
  }else if(pattern==='tiger'){
   if(sideMark&&u>.13&&u<.72&&h>.26&&h<.84&&[.31,.47].some(q=>Math.abs(u-.23*(h-.50)-q)<.035))return accent;
   if(sideMark&&u>.12&&u<.68&&Math.abs(h-(.71-.36*Math.sin(u*4)))<.064)return accent;
   if(u<.22&&guard||u>.73&&h>.47)return '#936225';
  }else if(pattern==='swoosh'){
   if(brandMark)return accent;
   if((u<.21||u>.79)&&h>.55)return '#ccc4bd';
   if(u<.09&&h<.30)return accent;
  }else if(pattern==='jazz'){
   if(sideMark&&u>.13&&u<.77&&Math.abs(h-(.60-.14*Math.sin((u-.17)*8)))<.046)return accent;
   if((u<.2||u>.69)&&h>.29)return '#2c2830';
  }else if(pattern==='checker'){
   if((u>.38&&h<.68)||u<.18){
    const cell=.023;
    const row=Math.floor((along+.008)/cell);
    const column=Math.floor((across+cell*.5)/cell);
    return (row+column)%2===0?footColor:accent;
   }
   if(sideMark&&h>.37&&u>.25&&u<.44)return '#313237';
  }else if(pattern==='stan'){
   if(u<.18&&h<.35)return accent;
   if(sideMark&&u>.32&&u<.65&&[.46,.55,.64].some(y=>Math.abs(h-y)<.029)&&mesh(181,36))return '#7f7c6f';
  }else if(pattern==='tonal'){
   if(brandMark)return accent;
   if(u>.70&&u<.92&&h<.35&&lateral<.65&&circleCell(along,across,.015))return '#aaa49a';
   if(h>.65&&u>.67||u<.19&&h>.50)return '#ded7c9';
  }else if(pattern==='max90'){
   if(guard)return u<.34?'#413742':accent;
   if(brandMark||u<.12&&h<.28)return accent;
   if(sideMark&&u>.24&&u<.64&&h>.25&&h<.6)return mesh(172,50)?'#999199':'#e1dadd';
  }else if(pattern==='dunk'){
   if(brandMark||u<.25+.09*h&&h>.32||u>.74&&h>.40||h<.27&&u>.27&&u<.72&&lateral>.29)return accent;
   if(u>.69&&u<.91&&h<.32&&lateral<.61&&circleCell(along,across,.016))return '#aaaeb1';
  }else if(pattern==='knit'){
   if(sideMark&&u>.15&&u<.88&&Math.abs(h-(.58+.10*Math.sin(u*5)))<.091)return '#87786a';
   if(mesh(291,60))return '#9b8e7f';
  }
  return footColor;
 }
 const riseAt=a=>.5+.5*signed(a,.75);
 function shadeUpper(u,theta,lo,hi,rx){
  const a=Math.sin(theta), z=T.MathUtils.lerp(start,end,u);
  const lateral=Math.abs(Math.cos(theta));
  const y=lo+(hi-lo)*riseAt(a);
  const x=rx*signed(Math.cos(theta),crossSection);
  const h=1-riseAt(a);
  if(id==='checker'){
   // Measure the distance over each curved section from the vamp centerline.
   const arc=Math.acos(clamp(a*.5+.5)*2-1);
   const index=arc*64/Math.PI;
   const i=Math.min(63,Math.floor(index));
   const distance=T.MathUtils.lerp(sectionLengths[i],sectionLengths[i+1],index-i);
   return modelColor(u,h,lateral,Math.sign(x)*distance*k/w,y,z);
  }
  if(spec)return modelColor(u,h,lateral,x,y,z);
  if(isJ){
   if(lateral>.43&&pathContains(sideMark,u,y))return brightRed;
   if(u<.44 && y>.146+.14*u) return swooshShade;
   if(u<.41 && y>.096+.11*u){
    if(((u-.229)/.052)**2+((y-.154-.13*(u-.229))/.014)**2<1)return '#301b21';
    return redShade;
   }
   if(u<.33-.11*clamp((y+.01)/.09)&&y<.078)return redShade;
   if(u>.712 && ((u-.70)/.205)**2+(lateral/.69)**2<1 && a>0)return brightRed;
   if(u>.69)return '#201c20';
   if(u>.42&&lateral<.55&&a>0)return lateral<.36?'#15151a':'#352d31';
   return footColor;
  }
  if(isS){
   if(u>.69&&h<.77&&(u>.86||h<.31))return '#484349'; // suede T-toe overlay
   if(u<.18&&h<.32)return '#eee7dd'; // white heel tab
   if(lateral>.61&&h>.27&&h<.82){
    const slant=u+.115-y*1.65;
    if([.32,.405,.49].some(x=>slant>x&&slant<x+.043))return '#f3f0e8';
   }
   if(h<.36&&u>.31&&u<.63)return '#292429';
   return footColor;
  }
  if(u>.62&&h>.35&&h<.43)return '#302222'; // vamp seam
  return footColor;
 }
 const sectionLengths=new Float32Array(65);
 function measureSection(rx,lo,hi){
   if(id==='checker'){
    let lastX=0,lastY=hi;
    for(let n=1;n<=64;n++){
     const angle=n*Math.PI/64;
     const x=rx*Math.sin(angle)**crossSection*w/k;
     const y=lo+(hi-lo)*riseAt(Math.cos(angle));
     sectionLengths[n]=sectionLengths[n-1]+Math.hypot(x-lastX,y-lastY);
     lastX=x;lastY=y;
    }
   }
 }
 // Fixed original pigment roles: tonal body/texture shades follow Upper;
 // stitched overlays, logos and heel tabs follow Accent. Rubber toe caps
 // on Chuck/Superstar follow Sole. Preserve every original pigment if unset.
 const upperShades809={
  jordan:['#151217','#201c20','#15151a','#352d31'],samba:['#484349','#292429'],tallboot:['#302222'],
  j11:['#13121d','#3b3543'],corsair:['#936225'],cortez:['#ccc4bd'],oldskool:['#2c2830'],
  stansmith:['#7f7c6f'],airforce:['#aaa49a','#ded7c9'],dunk:['#aaaeb1'],yeezy:['#9b8e7f'],
 };
 const soleShades809={chuck:['#e9e2d1'],superstar:['#c2b9a9','#e4ddd0']};
 const primaryAccent809={jordan:['#d6273d','#bc142a','#301b21'],samba:['#eee7dd','#f3f0e8'],
  groveHigh:['#f6f2e9','#d8cdbe','#f3ece0','#e9e3d8'],j3:['#cb1d32'],yeezy:['#87786a']};
 const recolorCache809=new Map();
 function color808(raw){
  if(!edit809.upper&&!edit809.accent&&!edit809.sole)return raw;
  if(recolorCache809.has(raw))return recolorCache809.get(raw);
  const original='#'+raw.toString(16).padStart(6,'0');
  let result;
  if(original===footColor||upperShades809[id]?.includes(original))result=upper809(original);
  else if(soleShades809[id]?.includes(original))result=sole809(original,id==='chuck'?'#e9e2d1':'#e4ddd0');
  else {
   let ref=base809.accent;
   if(primaryAccent809[id]?.includes(original)&&id==='groveHigh')ref='#f3ece0';
   // White canvas patch, mesh, or black trimming keep their relief and
   // tonal contrast when the user chooses a single accent color.
   result=accent809(original,ref);
  }
  const value=parseInt(result.slice(1),16);recolorCache809.set(raw,value);return value;
 }
 function upperMaps808(){
  const lite=state.previewLite===true,width=lite?384:640,height=lite?192:320;
  const key=[id,footColor,edit809.upper||'',edit809.accent||'',edit809.sole||'',id==='checker'?(w/k).toFixed(3):'',width].join('/');
  if(!upperMaps.has(key)){
   const data=new Uint8Array(width*height*4),normal=new Uint8Array(data.length);
   const palette=new Uint32Array(width*height),heights=new Float32Array(width*height);
   const style=spec?.[6];
   // Original UV-space panel layout serves as the stitch pattern. Material
   // grain is model-dependent (woven canvas, brushed suede, knitted mesh,
   // grained leather or polished patent), not a generic photograph.
   const type=(u,j,c)=>{
    if(style==='knit')return 'knit';
    if(style==='patent')return u>.45&&j<height*.65?'patent':'canvas';
    if(style==='checker'||style==='canvas')return 'canvas';
    if(style==='jazz')return u<.22||u>.69?'suede':'canvas';
    if(isS)return u>.69?'suede':'leather';
    if(style==='tiger')return u>.70||u<.22?'suede':'canvas';
    if(style==='swoosh'||style==='max90')return u>.27&&u<.68?'canvas':'leather';
    if(style==='shell'&&u>.715)return 'rubber';
    return 'leather';
   };
   for(let i=0;i<width;i++){
    const u=(i+.5)/width,[rx,hi,spring]=profile(T.MathUtils.lerp(start,end,u)),lo=-.033+spring;
    measureSection(rx,lo,hi);
    for(let j=0;j<height;j++){
     const theta=Math.PI*((j+.5)/height-.5),n=j*width+i;
     palette[n]=parseInt(shadeUpper(u,theta,lo,hi,rx).slice(1),16);
    }
   }
   const at=(x,y)=>palette[Math.max(0,Math.min(height-1,y))*width+Math.max(0,Math.min(width-1,x))];
   const difference=(a,b)=>Math.abs((a>>16)-(b>>16))+Math.abs(((a>>8)&255)-((b>>8)&255))+Math.abs((a&255)-(b&255));
   for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const n=j*width+i,c=palette[n],u=i/width,kind=type(u,j,c);
    const noise=micro808(i,j,kind),contrast=kind==='patent'?.09:kind==='knit'?.23:kind==='suede'?.17:.12;
    let pigment=1+noise*contrast-contrast*.13,bump=noise*.65;
    // Stitching appears just inside larger sewn overlay boundaries; do not
    // trace checker/knit cells, perforations or moulded rubber ribs.
    if(style!=='checker'&&style!=='knit'&&kind!=='rubber'){
      const near=Math.max(difference(c,at(i-2,j)),difference(c,at(i+2,j)),difference(c,at(i,j-2)),difference(c,at(i,j+2)));
      const edge=Math.max(difference(c,at(i-4,j)),difference(c,at(i+4,j)),difference(c,at(i,j-4)),difference(c,at(i,j+4)));
      if(near>80){pigment*=.89;bump-=.18}
      else if(edge>110&&((i+j*1.2)%9)<3.5&&j>height*.16){pigment*=1.15;bump+=.16}
    }
    if(style!=='checker'&&style!=='knit'&&style!=='grove'&&kind!=='rubber'){
      const theta=Math.PI*((j+.5)/height-.5),side=Math.abs(Math.cos(theta)),h=1-riseAt(Math.sin(theta));
      // Tone-on-tone cap panel and heel quarter stitching remains visible
      // on white leather, not just where color blocks differ.
      const front=.715+.115*(1-side),rear=.19+.085*h;
      const seam= Math.min(h<.84&&h>.08?Math.abs(u-front):1,side>.42&&h<.86?Math.abs(u-rear):1,
        u>.27&&u<.68&&h>.18&&h<.85?Math.abs(h-(.69-.16*Math.sin((u-.27)*5.3)))*.72:1);
      if(seam<.0037){pigment*=.82;bump-=.105}
      else if(seam>.006&&seam<.010&&((i+j*.63)%8)<4.1){pigment*=.88;bump+=.12}
    }
    const n4=n*4,pigmentColor=color808(c);data[n4]=Math.min(255,(pigmentColor>>16)*pigment);data[n4+1]=Math.min(255,((pigmentColor>>8)&255)*pigment);data[n4+2]=Math.min(255,(pigmentColor&255)*pigment);data[n4+3]=255;heights[n]=bump;
   }
   const h=(x,y)=>heights[Math.max(0,Math.min(height-1,y))*width+Math.max(0,Math.min(width-1,x))];
   for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const x=(h(i+1,j)-h(i-1,j))*.45,y=(h(i,j+1)-h(i,j-1))*.45,p=4*(j*width+i),l=Math.hypot(x,y,1);
    normal[p]=128-x/l*127;normal[p+1]=128-y/l*127;normal[p+2]=128+127/l;normal[p+3]=255;
   }
   while(upperMaps.size>=(lite?3:5))upperMaps.delete(upperMaps.keys().next().value);
   upperMaps.set(key,{data,normal});
  }
  const {data,normal}=upperMaps.get(key);
  return {map:texture808(data,width,height),normalMap:texture808(normal,width,height,true)};
 }
 function upperShell(){
  const uv=[];
  const lite=state.previewLite===true,heavy=isJ||id==="checker";
  const A=lite?56:heavy?96:80,N=lite?88:heavy?160:128,pos=[],indices=[];
  for(let i=0;i<=N;i++){
   const t=i/N,u=.5-.5*Math.cos(t*Math.PI),z=T.MathUtils.lerp(start,end,u),[rx,hi,spring]=profile(z),lo=-.033+spring;
   measureSection(rx,lo,hi);
   for(let j=0;j<A;j++){
    const theta=j/A*Math.PI*2,a=Math.sin(theta),b=Math.cos(theta);
    const y=lo+(hi-lo)*riseAt(a);
    const x=rx*signed(b,crossSection)+(z>0?.012*(z/end)**1.5:0)*side;
    pos.push(x,y,z);
    uv.push(u,.5+Math.asin(a)/Math.PI);
   }
  }
  for(let i=0;i<N;i++)for(let j=0;j<A;j++){
   const a=i*A+j,b=i*A+(j+1)%A;
   indices.push(a,b,a+A,b,b+A,a+A);
  }
  for(let i=1;i<A-1;i++){indices.push(0,i+1,i,N*A,N*A+i,N*A+i+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(indices);
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;
 }
 // Sweep a bevelled unit sole; one ring stack prevents coplanar midsole/outsole faces.
 function soleGeometry(){
  const N=108,p=[],idx=[],rgb=[],uv=[],color=new T.Color(),tool=spec?.[5],accent=spec?.[8];const crepe=spec?.[9]??(isS?'#78513e':isB?'#231e22':'#eeede4');
  const outsole=spec?(['air','shark','wave','runner'].includes(tool)?accent:tool==='foxing'?'#654032':tool==='rib'?'#837465':'#5a514e'):(isJ?'#bc182b':isS?'#604031':'#181419');
  const levels=grove?[[-.068,.93],[-.066,1.017],[-.061,1.045],[-.056,1.052],[-.051,1.051],[-.034,1.043],[-.029,1.025],[-.026,.91]]:[[-.068,.90],[-.066,.975],[-.061,1.020],[-.052,1.042],[-.046,1.043],[-.033,1.023],[-.027,.989],[-.025,.91]];
  const plan=[];
  for(let i=0;i<=N;i++){
   const t=.5-.5*Math.cos(i/N*Math.PI),z=T.MathUtils.lerp(start,end,t),[rx,,spring]=profile(z);
   plan.push({x:Math.max(.001,rx),z,spring});
  }
  const ring=[...plan.map(q=>[q.x,q.z,q.spring]),...plan.slice().reverse().map(q=>[-q.x,q.z,q.spring])],n=ring.length;
  for(let li=0;li<levels.length;li++){
   const [y,width]=levels[li];
   for(let j=0;j<n;j++){
    const [x,z,spring]=ring[j];
    const u=(z-start)/(end-start);
    const lift=li===0?0:tool==='platform'?.011*(Math.min(li,6)/6):tool==='air'?.016*(1-u)**1.3*(Math.min(li,6)/6):
     tool==='shark'?.012*Math.sin(u*Math.PI)*(Math.min(li,6)/6):tool==='wave'?.007*Math.sin(u*12)*(Math.min(li,6)/6):
     tool==='runner'?.009*(1-u)*(Math.min(li,6)/6):tool==='rib'?.011*Math.sin(u*Math.PI)*(Math.min(li,6)/6):0;
    const rib=tool==='rib'&&li>0?1+.025*Math.cos(u*193):1;
    // Rubber projects a few mm beyond the upper at the rounded toe and heel.
    // Separate the cap planes so neither can z-fight at the forefoot.
    const overhang=.007*T.MathUtils.smoothstep(u,.63,1)-.0035*(1-T.MathUtils.smoothstep(u,0,.24));
    p.push(x*width*rib+(z>0?.012*(z/end)**1.5:0)*side,y+spring+lift,z+overhang);
    const slot=j%6<2,lower=li<(grove?2:3);
    let role=lower&&(isJ||['air','shark','wave','runner'].includes(tool))?'accent':'sole';
    let ref=lower?(grove?footColor:outsole):crepe;
    color.set(ref);
    if(id==='j3'&&li>=4&&u<.76){color.set('#bc2032');role='accent';ref='#bc2032'}
    if(id==='j4'&&li>=4&&u<.43){color.set('#1b1b25');role='accent';ref='#1b1b25'}
    if(id==='j4'&&u>.33&&u<.76&&li<=4){color.set('#bd2036');role='accent';ref='#bd2036'}
    if(id==='j5'&&li>=4&&u<.53){color.set('#201f26');role='accent';ref='#201f26'}
    if(id==='cortez'&&li===4&&u<.75){color.set('#303c67');role='accent';ref='#303c67'}
    if(li===2&&slot)color.multiplyScalar(.8);
    if(li===4&&!isS&&!grove)color.multiplyScalar(.88);
    if(tool==='air'&&li>=2&&li<=5&&u>.045&&u<.34){color.set(accent);role='accent';ref=accent}
    if(tool==='air'&&li===3&&u>.10&&u<.26){color.set('#a0b1b2');role='window'}
    if(tool==='shark'&&li>=2&&li<=4&&u>.39&&u<.67&&Math.cos(u*53)>.08){color.set(accent);role='accent';ref=accent}
    if(tool==='wave'&&li===3&&Math.sin(u*17)>.25){color.set(outsole);role='accent';ref=outsole}
    if(tool==='runner'&&li===3&&u<.47){color.set(accent);role='accent';ref=accent}
    if(tool==='foxing'&&li===5&&u>.06&&u<.91){color.set('#514746').lerp(new T.Color(crepe),.45);role='accent';ref=crepe}
    if(tool==='rib'&&li>0&&Math.cos(u*193)>.25)color.multiplyScalar(.79);
    // Preserve traction-slot shading and molded sidewall contrast. The
    // primary Sole is independent; branded colored inserts follow Accent.
    if(role!=='window'&&(edit809.sole||role==='accent'&&edit809.accent)){
     const raw='#'+color.getHexString();
     if(role==='accent'&&edit809.accent)color.set(accent809(raw,ref));
     else if(edit809.sole){
      color.set(sole809(raw,ref));
      if(lower)color.multiplyScalar(.72);
     }
    }
    rgb.push(color.r,color.g,color.b);uv.push(j/n,li/(levels.length-1));
   }
  }
  for(let l=0;l<levels.length-1;l++)for(let j=0;j<n;j++){
   const a=l*n+j,b=l*n+(j+1)%n;idx.push(a,a+n,b,b,a+n,b+n);
  }
  for(let j=1;j<n-1;j++){
   idx.push(0,j,j+1);
   const a=(levels.length-1)*n;idx.push(a,a+j+1,a+j);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
 }
 const soleMesh=add('Shoe',soleGeometry(),'#ffffff',{vertexColors:true,rough:.83});
 soleMesh.material=microSurface808(soleMesh.material,'rubber',5,1);
 // Shoe origin is at the sole; use a real ankle hinge above it. High-top
 // uppers and trim share one graduated foot-to-shin weight profile.
 const cuffHeight=cuffY(id),highTop=cuffHeight>=.10;
 if(highTop)soleMesh.userData.footAnkle=(cuffHeight<.13?.045:.060)*k;
 if(highTop)soleMesh.userData.cuff73={
  scale:k,start:(cuffHeight<.13?.055:.075)*k,end:Math.max(.096,Math.min(.185,cuffHeight-.010))*k,
  zStart:.065*k*lengthScale,zEnd:.145*k*lengthScale
 };
 const upper=add(spec?spec[0]+' upper':isJ?'Bred leather & Swoosh':isS?'Samba suede, leather & stripes':'Boot leather vamp',upperShell(),'#ffffff',{vertexColors:true,rough:isB?.50:spec?.[6]==='patent'?.36:.68});
 upper.material=upper.material.clone();
 upper.material.vertexColors=false;
 Object.assign(upper.material,upperMaps808());
 upper.material.normalScale.set(.52,.52);
 upper.material.addEventListener('dispose',()=>{upper.material.map.dispose();upper.material.normalMap.dispose()});
 function wire(name,pts,r,color){
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  return add(name,new T.TubeGeometry(path,Math.max(14,pts.length*2),r,8,false),color);
 }
 if(grove){
  const collarRows=[[.075,.175],[.086,.181],[.089,.194],[.090,.216],
                    [.085,.231],[.075,.234],[.064,.226],[.063,.175]];
  const collar=new T.LatheGeometry(collarRows.map(([r,y])=>new T.Vector2(r,y)),64);
  const collarPos=collar.attributes.position;
  for(let i=0;i<collarPos.count;i++){
   const z=collarPos.getZ(i),y=collarPos.getY(i);
   const dip=T.MathUtils.smoothstep(z,-.02,.07)*T.MathUtils.smoothstep(y,.178,.230)*.021;
   collarPos.setY(i,y-dip);
  }
  const cuffDepth=.90;
  collar.scale(1,1,cuffDepth);collar.translate(0,0,-ankleOffset);
  collar.computeVertexNormals();
  const cuff=add('Padded high-top collar',collar,accent809('#252735','#282b38'),{rough:.85});
  cuff.userData.ankleBlend={foot:joint,shin,scale:k,height:.206*k};

  // The padded tongue bends up and back toward the ankle above the top lace.
  const tongueShape=[
   [.135,.096,.043],[.111,.118,.055],[.079,.147,.060],[.050,.178,.062],
   [.021,.224,.060],[-.001,.270,.056],[-.011,.277,.046]
  ];
  const p=[],indices=[],sections=24;
  for(const [z,y,radius] of tongueShape){
   for(let j=0;j<=sections;j++){
    const theta=j/sections*Math.PI*2;
    p.push(radius*Math.cos(theta),y+.011*Math.sin(theta),z+.010*Math.sin(theta));
   }
  }
  for(let i=0;i<tongueShape.length-1;i++)for(let j=0;j<sections;j++){
   const a=i*(sections+1)+j,b=a+sections+1;
   indices.push(a,b,a+1,b,b+1,a+1);
  }
  for(let j=1;j<sections-1;j++){
   const end=(tongueShape.length-1)*(sections+1);
   indices.push(0,j,j+1,end,end+j+1,end+j);
  }
  const tongue=new T.BufferGeometry();
  tongue.setAttribute('position',new T.Float32BufferAttribute(p,3));tongue.setIndex(indices);
  tongue.computeVertexNormals();
  add('Padded tongue',tongue,accent809('#eae5db','#f3ece0'),{rough:.84});
  const patch=new T.SphereGeometry(1,24,14).scale(.034,.026,.006).rotateX(-.54);
  patch.translate(0,.255,.009);
  add('Tongue label',patch,upperColor);
  wire('Tongue embroidery',[[-.018,.250,.016],[0,.262,.019],[.018,.251,.016]],.0024,accent809('#fff7e9','#f3ece0'));

  for(const [z,y,radius] of tongueShape.slice(0,5)){
   const span=radius*.95;
   wire('Rounded lace',Array.from({length:17},(_,j)=>{
    const t=j/8-1;
    return [t*span,y+.009+.012*(1-t*t),z+.012+.007*(1-t*t)];
   }),.0080,lace809('#252735'));
  }
  // Raised curved emblem on each outside quarter, fitted to the shoe surface.
  const logoCurve=Array.from({length:21},(_,i)=>{
   const t=i/20,z=T.MathUtils.lerp(.067,-.068,t),y=.033+.069*t*t;
   const [r,hi,spring]=profile(z),lo=-.033+spring;
   const rise=T.MathUtils.clamp(2*(y-lo)/(hi-lo)-1,-1,1);
   const cos=Math.sqrt(1-signed(rise,1/.75)**2);
   return [side*(r*signed(cos,crossSection)+.003)+(z>0?.012*(z/end)**1.5*side:0),y,z];
  });
  wire('Raised quarter trim',logoCurve,.007,accent809('#252735','#282b38'));
 }
 if(isB){
  const rx=Math.max(.100,legRadius*sx/w+.017);
  const ringRows=[
   [.057,.79], [.073,.84], [.11,.88], [.20,.88], [.305,.96], [.357,.99],
   [.375,1.02],[.383,1.035],[bootLip,1.015],[bootLip,.882],[.380,.868],[.347,.855],[.312,.832]
  ];
  const shaft=new T.LatheGeometry(ringRows.map(([y,r])=>new T.Vector2(r*rx,y)),52);
  shaft.scale(1,1,.93);shaft.translate(0,0,-.010);
  const tube=add('Boot shaft',shaft,upperColor,{rough:.55,bone:shin});tube.userData.ankleBlend={foot:joint,shin,scale:k,height:bootLip*k};
  tube.material=microSurface808(tube.material,'leather',3,2);
  for(const [y,q] of [[.321,.978],[.361,1.012]]){
   const b=new T.LatheGeometry([[y-.009,q-.006],[y-.008,q+.015],[y+.008,q+.015],[y+.009,q-.006]].map(([y,r])=>new T.Vector2(r*rx,y)),44);
   b.scale(1,1,.93);b.translate(0,0,-.010);add('Boot band',b,accent809('#20191c'),{bone:shin});
  }
  const buckle=new T.BoxGeometry(.012,.037,.049,2,2,2);buckle.translate(side*rx*1.02,.337,-.007);add('Boot buckle',buckle,accent809('#a97648','#a97648'),{bone:shin,rough:.35});
  const tongue=new T.BoxGeometry(.002,.023,.034);tongue.translate(side*rx*1.089,.337,-.007);add('Buckle inset',tongue,accent809('#292023'),{bone:shin});
 }else if(!grove&&spec?.[10]!=='none'){
  const style=spec?.[10],count=style==='high'?8:style==='mid'||style==='cord'?6:style==='three'?5:style==='padded'?5:style==='fat'?5:isJ?6:5;
  const laceColor=spec?(spec[6]==='knit'?'#9b8e7f':spec[6]==='patent'?'#252333':spec[6]==='jazz'||spec[6]==='canvas'?'#eeeae5':(/^#(?:e|f){1}/i.test(spec[7])?'#dcd7d2':spec[7])):isJ?'#1b181d':'#434046';
  const eyelet=spec?(style==='high'?'#b3aaa0':spec[8]):isJ?'#33282b':'#625b5c';
  // Invert the upper cross-section to keep each lace on the leather.
  function surface(x,z,lift=0){
   const [radius,top,spring]=profile(z);
   const base=-.033+spring;
   const lateral=Math.min(1,Math.abs(x/radius)**(1/crossSection));
   const rise=riseAt(Math.sqrt(1-lateral*lateral));
   const offset=z>0?.012*(z/end)**1.5*side:0;
   return [x+offset,base+(top-base)*rise+lift,z];
  }
  const rowsCount=isJ?9:count;
  const radius=style==='fat'?.005:style==='cord'?.003:.0037;
  const startZ=isJ?.010:.006,finishZ=isJ?.111:end*.60;
  // Space rows by surface distance, including the steep high-top tongue.
  const distances=[0];
  for(let i=1;i<=100;i++){
   const z=T.MathUtils.lerp(startZ,finishZ,i/100);
   const step=(finishZ-startZ)/100;
   distances.push(distances[i-1]+Math.hypot(step,profile(z)[1]-profile(z-step)[1]));
  }
  const rows=Array.from({length:rowsCount},(_,i)=>{
   const t=i/(rowsCount-1);
   const j=distances.findIndex(d=>d>=t*distances.at(-1));
   const z=T.MathUtils.lerp(startZ,finishZ,j/100);
   return {z,x:profile(z)[0]*(.51-.115*t)};
  });
  for(const dir of [-1,1]){
   const seam=rows.map(({x,z})=>surface(dir*(x+.010),z,.001));
   wire('Eyestay piping',seam,.00155,accent809(isJ?'#534449':eyelet));
   for(const {x,z} of rows){
    if(style==='cord')continue;
    const g=new T.TorusGeometry(.0049,.00125,6,14).rotateX(Math.PI/2);
    const slope=(profile(z+.001)[1]-profile(z-.001)[1])/.002;
    g.rotateX(Math.atan(slope));
    g.translate(...surface(dir*x,z,.0014));
    add('Eyelet',g,accent809(eyelet),{rough:.46});
   }
   for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i];
    const points=Array.from({length:15},(_,j)=>{
     const t=j/14;
     const x=dir*T.MathUtils.lerp(a.x,-b.x,t);
     const z=T.MathUtils.lerp(a.z,b.z,t);
     const slope=(profile(z+.001)[1]-profile(z-.001)[1])/.002;
     const arch=radius*(dir>0?3.25:1.08)*Math.sin(Math.PI*t);
     return surface(x,z,.001+arch*Math.hypot(1,slope));
    });
    wire('Cross lace',points,radius,lace809(isJ?'#353035':laceColor));
   }
  }
  const toe=rows.at(-1);
  wire('Bottom lace',Array.from({length:17},(_,i)=>surface(toe.x*(i/8-1),toe.z,.003)),radius,lace809(laceColor));
  if(isJ){
   const perforations=[];
   for(let row=0;row<4;row++){
    for(let j=-3;j<=3;j++){
     const z=.121+row*.012-.001*j*j;
     if(z<.116)continue;
     perforations.push(surface(j*.014,z,.0001));
    }
   }
   const holes=new T.SphereGeometry(.00255,8,6);
   const positions=[],indices=[];
   for(const [x,y,z] of perforations){
    const offset=positions.length/3;
    const a=holes.attributes.position;
    for(let i=0;i<a.count;i++)positions.push(x+a.getX(i),y+a.getY(i)*.45,z+a.getZ(i));
    for(const index of holes.index.array)indices.push(offset+index);
   }
   holes.dispose();
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   g.setIndex(indices);g.computeVertexNormals();
   add('Toe perforation insets',g,accent809('#59121b','#d6273d'));
  }
 }
 if(highTop&&!state.skates60){
  for(const piece of body.children.slice(firstPiece)){
   if(piece===soleMesh||piece.userData.joint===shin&&!piece.userData.ankleBlend)continue;
   // Upper, tongue, lace, eyelet, logo and cuff must use the same field;
   // otherwise a shoe can peel away from its decorations during flexion.
   piece.userData.cuff73={foot:joint,shin,...soleMesh.userData.cuff73};
  }
 }
 return true;
}
