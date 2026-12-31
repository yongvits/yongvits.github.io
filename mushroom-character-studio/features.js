import {roundedLash77,roundRibbon77} from './lashes.js?v=77.1';
import {applyIris77} from './iris77.js?v=77.0';
import * as T from 'three';
import {holidayNoses806,isHolidayNose806} from './christmas805.js?v=80.6';
import {browProfile} from './brows.js';

// Label, half width, upper and lower radii, contour power, tilt and curvature.
export const gardenEyes={
  inkOval:['Retro ink oval',.079,.145,.145,.49,0,0],
  inkDroop:['Retro sleepy ink',.145,.054,.102,.53,-.12,.01],
  inkRound:['Retro ink round',.125,.125,.125,.50,0,0],
  truffle:['Truffle',.099,.099,.099,.50,0,0],
  soda:['Soda pop',.153,.148,.135,.46,0,0],
  melon:['Melon slice',.154,.04,.138,.44,0,.047],
  candle:['Candle',.078,.163,.104,.67,-.04,0],
  pansy:['Pansy',.133,.152,.125,.42,.12,.018],
  peachy:['Peach',.138,.124,.065,.46,-.23,.042],
  mist:['Misty',.164,.049,.078,.55,-.13,-.028],
  scout:['Scout',.166,.102,.112,.55,.20,0],
  butter:['Buttercup',.106,.137,.138,.31,0,0],
  plum:['Plum',.128,.125,.123,.50,0,0],
  rice:['Rice grain',.051,.101,.100,.37,.07,0],
  velvet:['Velvet',.132,.153,.113,.59,-.15,.015],
  sunrise:['Sunrise',.158,.126,.024,.48,0,0],
  dew:['Dewdrop',.110,.165,.105,.74,.10,-.022],
  taffy:['Taffy',.159,.075,.078,.35,-.04,.011],
  twinkle:['Twinkle',.112,.140,.129,.49,0,0],
  minty:['Mint',.155,.085,.048,.62,.20,.025],
  dream:['Dreaming',.145,.027,.029,.38,-.20,-.035],
  merry:['Merry',.104,.032,.033,.42,.18,.095],
  hush:['Hush',.089,.021,.021,.26,0,0],
  sunny:['Sunny',.163,.018,.017,.46,0,.116]
};
export const cinemaEyes={
 jetFlash:['Flash',.193,.071,.059,.82,.27,-.029],
 jetRush:['Rush',.177,.036,.092,.68,.18,.008],
 jetRazor:['Razor',.201,.042,.037,.92,.19,-.018],
 hillFern:['Fern',.143,.116,.094,.59,.045,.02],
 hillRain:['Rain',.128,.093,.085,.5,-.13,.01],
 hillStar:['Starlight',.144,.142,.108,.53,.09,.04]
};
export const meadowEyes={
 ...cinemaEyes,
  ...gardenEyes,
  cocoa:['Cocoa bead',.088,.125,.125,.46,0,0],
  puddle:['Puddle',.139,.139,.134,.50,0,0],
  sprout:['Sprout',.079,.147,.134,.40,.14,.020],
  acorn:['Acorn',.125,.151,.096,.52,0,0],
  jelly:['Jelly bean',.147,.110,.099,.48,-.10,.043],
  honey:['Honey drop',.117,.155,.133,.46,-.12,0],
  daisy:['Daisy',.144,.138,.122,.50,.11,0],
  nap:['Lazy Sunday',.149,.021,.120,.36,0,0],
  pebble:['Pebble',.080,.077,.077,.50,0,0],
  moonlet:['Moonbeam',.137,.068,.115,.46,.12,-.023],
  giggle:['Giggle',.125,.025,.025,.39,0,.079],
  bliss:['Bliss',.131,.021,.021,.46,0,-.057]
};
export const eyeNames={...Object.fromEntries(Object.entries(meadowEyes).map(([k,v])=>[k,v[0]])),pieTall:'Pie cut',pieWide:'Toon wide',pieSleep:'Drowsy',pieBean:'Ink bean',pieLash:'Dolly',pieSide:'Peek',almond:'Almond',round:'Round',sleepy:'Sleepy',up:'Upswept',down:'Downturned',closed:'Smiling',dot:'Dot',lashes:'Outer lashes',heavy:'Bold liner',doe:'Doe',narrow:'Narrow',half:'Half moon',gentle:'Gentle',lined:'Creased',lower:'Lower liner',calm:'Calm',spark:'Sparkle',oval:'Tall oval',smileLash:'Smiling lashes',flat:'Flat lid',star:'Star sparkle',heart:'Heart sparkle',glance:'Side glance',kitten:'Kitten liner',spiral:'Spirals'};
export const noseNames={...holidayNoses806,jetBolt:'Bolt',jetSlash:'Slash',jetTip:'Point',hillSeed:'Seed',hillBreeze:'Breeze',hillPetal:'Petal',button:'Button',flat:'Wide',long:'Long bridge',up:'Upturned',petite:'Petite curve',dots:'Twin dots',angle:'Angled bridge',round:'Rounded U',arch:'Upper arch',softV:'Soft V',short:'Short bridge',wing:'Winged',bead:'Round bead',pebble:'Oval pebble',triangle:'Soft triangle',snub:'Soft snub 3D',bridge:'Sculpted bridge 3D'};
const ellipse=t=>Math.sqrt(Math.max(0,1-t*t));

// Build narrow strips directly on the curved head. Texture-free surfaces also export as GLB.
function strip(parent,name,mat,project,section,layer,n=32){
  const pos=[],idx=[];
  for(let i=0;i<=n;i++){
    const [a,b]=section(i/n);
    for(let j=0;j<5;j++){
      const k=j/4;pos.push(...project(a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,layer));
      if(i&&j){const end=i*5+j;idx.push(end-6,end-1,end,end-6,end,end-5);}
    }
  }
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  // Keep outward-facing winding for mirrored eyes and strokes of either direction.
  for(let i=0;i<idx.length;i+=3){
    const [a,b,c]=idx.slice(i,i+3).map(k=>k*3);
    if((pos[b]-pos[a])*(pos[c+1]-pos[a+1])<(pos[b+1]-pos[a+1])*(pos[c]-pos[a]))[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];
  }
  geom.setIndex(idx);geom.computeVertexNormals();const mesh=new T.Mesh(geom,mat);mesh.name=name;parent.add(mesh);return mesh;
}
function pen(parent,name,mat,project,path,r,layer){
  strip(parent,name,mat,project,t=>{
    const [x,y]=path(t),a=path(Math.max(t-.005,0)),b=path(Math.min(t+.005,1));
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
    const width=r*(.15+.85*Math.sin(Math.PI*t)**.45),nx=-dy/len*width,ny=dx/len*width;
    return [[x-nx,y-ny],[x+nx,y+ny]];
  },layer);
}
export function drawBrow(head,state,side,depth,mat,eyeBox){
  const [,width,heights,root,tip,thickness]=browProfile(state.brows);
  const centerX=.29+(state.spacing-50)*.00155;
  const centerY=Math.max(1.72+(state.eyeY-50)*.0022+(state.browY-50)*.0022,eyeBox.max.y+.052);
  const curve=new T.SplineCurve(heights.map((y,i)=>new T.Vector2((i/2-1)*width,y)));
  const project=(x,y,z)=>[x,y,depth(x,y)+z];
  const sections=state.brows==='split'?[[0,.62],[.67,.79],[.84,1]]:[[0,1]];
  for(const [start,end] of sections){
    strip(head,'Brow',mat,project,t=>{
      const u=T.MathUtils.lerp(start,end,t);
      const point=curve.getPoint(u);
      const taper=T.MathUtils.lerp(root,tip,u);
      const rounded=Math.sqrt(Math.min(1,t*14,(1-t)*14));
      const texture=state.brows==='feather'?.84+.16*Math.cos(u*29):1;
      const weight=thickness*(.40+taper)*rounded;
      const x=side*(centerX+point.x),y=centerY+point.y;
      return [[x,y-weight],[x,y+weight*texture]];
    },.008,38);
  }
}

export function drawSpot(head,name,material,depth,x,y,width,height){
  const project=(px,py,z)=>[px,py,depth(px,py)+z];
  strip(head,name,material,project,t=>{
    const u=2*t-1,px=x+width*u,halfHeight=height*ellipse(u);
    return [[px,y-halfHeight],[px,y+halfHeight]];
  },.003,14);
}

export function drawEye(head,s,side,depth,ink,white,iris,pupilInk=ink){
  const type=s.wink&&side>0?'closed':s.eyeShape,cy=1.48+(s.eyeY-50)*.0022,cx=.29+(s.spacing-50)*.00155;
  const cute=meadowEyes[type];
  const scale=.83+s.eyes*.0034,angle=(s.eyeAngle-50)*.006+(cute?.[5]||0)+((type==='up'||type==='kitten')?.23:type==='down'?-.22:0);
  const project=(x,y,z)=>{
    const X=side*(cx+scale*(x*Math.cos(angle)-y*Math.sin(angle))),Y=cy+scale*(x*Math.sin(angle)+y*Math.cos(angle));
    return [X,Y,depth(X,Y)+z];
  };
  const local=(X,Y)=>{const dx=(side*X-cx)/scale,dy=(Y-cy)/scale;return [dx*Math.cos(angle)+dy*Math.sin(angle),dy*Math.cos(angle)-dx*Math.sin(angle)]};
  const newCatch=s.catchlight77||'Classic';
  const irisScale=1+((s.irisSize77??50)-50)*.006;
  const [w,top,bottom,power]=cute?.slice(1,5)||({
    pieTall:[.092,.15,.14,.48],pieWide:[.17,.137,.125,.50],pieSleep:[.163,.025,.119,.48],
    pieBean:[.078,.125,.113,.61],pieLash:[.122,.14,.121,.48],pieSide:[.149,.122,.112,.56],
    round:[.17,.126,.112,.50],oval:[.118,.136,.126,.49],sleepy:[.19,.034,.078,.72],
    narrow:[.205,.062,.045,.79],half:[.17,.128,.016,.52],doe:[.178,.143,.079,.61],
    calm:[.189,.052,.073,.64],flat:[.18,.023,.11,.46],gentle:[.19,.084,.054,.72],
    star:[.154,.143,.134,.52],heart:[.154,.140,.128,.52],glance:[.161,.125,.106,.52],kitten:[.18,.112,.077,.67],
    heavy:[.195,.099,.059,.78],dot:[.060,.072,.072,.5],spark:[.17,.124,.097,.5]
  })[type]||[.184,.098,.070,.82];
  const arcAt=x=>Math.max(0,1-(x/w)**2);
  const curve=x=>(cute?.[6]||0)*(arcAt(x)-.5);
  const contour=x=>arcAt(x)**power,hi=x=>curve(x)+top*contour(x),lo=x=>curve(x)-bottom*contour(x);
  const line=(name,path,r,mat=ink)=>pen(head,name,mat,project,path,r,.013);
  const lash=(x,y)=>{
    if(s.lashStyle!=='auto')return;
    const len=(.5+(s.lashLength??50)*.01),radius=.008*(.45+(s.lashWeight??50)*.011);
    const mesh=roundedLash77(head,ink,project,t=>[x+.039*len*t,y+.034*len*t],radius);
    mesh.userData.autoLash77={x,y,len,radius};
  };
  if(type==='closed'||type==='smileLash'){
    line('Smile lid',t=>[(2*t-1)*w,.054*Math.sin(t*Math.PI)-.011],.017,pupilInk);
    if(type==='smileLash')lash(.15,.012);return;
  }
  const first=head.children.length;
  const smiling=['giggle','bliss','dream','merry','hush','sunny'].includes(type);
  const pupilScale=.45+.011*(s.pupilSize??50);
  const shineX=((s.shineX??50)-50)*.005,shineY=((s.shineY??50)-50)*.005;
  const solid=cute&&!cinemaEyes[type]&&!['puddle','daisy','nap','moonlet','soda','melon','pansy','mist','scout','velvet','sunrise','taffy','minty'].includes(type);
  if(cute){
    const band=(name,mat,width,lower,upper,z)=>strip(head,name,mat,project,t=>{
      const x=width*(2*t-1);
      return [[x,lower(x)],[x,upper(x)]];
    },z,44);
    const customSolid=solid&&s.pupilColor&&s.pupilColor!=='#2b232a';
    band('Upper contour',customSolid?pupilInk:ink,w,lo,hi,.005);
    if(cinemaEyes[type])line('Upper lid',t=>{const x=w*(t*1.98-.98);return [x,hi(x)]},type.startsWith('jet')?.012:.008);
    if(!smiling){
      const inset=(name,mat,f,g,z)=>band(name,mat,w*f,
        x=>curve(x)-bottom*g*contour(x/f),x=>curve(x)+top*g*contour(x/f),z);
      if(!solid)inset('Eye white',white,.925,.89,.007);
      const rx=solid?.90:Math.min(.95,irisScale*({jetFlash:.37,jetRush:.43,jetRazor:.32,hillFern:.56,hillRain:.51,hillStar:.66,moonlet:.52,scout:.48,soda:.79,melon:.56,minty:.47,taffy:.44}[type]??.72)),ry=solid?.94:Math.min(.98,.89*irisScale);
      const irisMesh=inset('Iris',customSolid?pupilInk:iris,rx,ry,.009);
      if(!solid)applyIris77(irisMesh,s,local,w*rx,Math.max(top,bottom)*ry,0,curve(0));
      const size={slit:.39,round:.74,wide:.88}[s.pupil]??.74;
      inset('Pupil',pupilInk,rx*Math.min(.99,size*pupilScale),ry*Math.min(.98,(type==='honey'?.68:.83)*Math.sqrt(pupilScale)),.011);
      function gleam(name,ox,oy,r){
        strip(head,name,white,project,t=>{
          const u=2*t-1,x=ox+r*u,y=curve(x)+oy;
          const h=['twinkle','soda','velvet'].includes(type)?r*1.24*(1-Math.sqrt(Math.abs(u)))**1.35:r*ellipse(u);
          return [[x,T.MathUtils.clamp(y-h,lo(x),hi(x))],[x,T.MathUtils.clamp(y+h,lo(x),hi(x))]];
        },.014,20);
      }
      if(!['nap','melon','mist','rice'].includes(type)){
        const r=Math.min(w,top)*(type==='pebble'?.18:type==='puddle'?.25:.21);
        gleam('Glint',side*w*(shineX-.23),top*(.37+shineY),r*(newCatch==='Minimal'?.65:newCatch==='Studio'?1.25:type==='twinkle'?1.56:1));
        if(!solid&&['Double','Studio'].includes(newCatch))gleam('Second glint',side*w*.28,-bottom*.28,r*.56);
        if(newCatch==='Classic'&&['hillStar','puddle','daisy','honey','cocoa','plum','soda','pansy','velvet','dew','butter'].includes(type))gleam('Second glint',side*w*.21,-bottom*.23,r*.47);
      }
    }
    if(['daisy','bliss','pansy','velvet','dream','sunny'].includes(type))for(const f of [.62,.87])lash(w*f,hi(w*f)-.004);
  }else if(type==='spiral'){
    line('Spiral',t=>{const r=.122*t,a=t*4.5*Math.PI;return [Math.cos(a)*r,Math.sin(a)*r];},.017,pupilInk);
  }else{
    strip(head,'Eye white',type==='dot'?(s.pupilColor&&s.pupilColor!=='#2b232a'?pupilInk:iris):white,project,t=>{const x=w*(2*t-1);return [[x,lo(x)],[x,hi(x)]];},.004);
    const ry=type==='dot'?.061:Math.min(.102,(top+bottom)*.60)*irisScale,rx=type==='dot'?.048:Math.min(.086,w*.56)*irisScale;
    const center=(top-bottom)*.42;
    function disc(name,mat,ox,oy,dx,dy,z){
      return strip(head,name,mat,project,t=>{const k=2*t-1,x=ox+dx*k,span=dy*ellipse(k);
        return [[x,T.MathUtils.clamp(oy-span,lo(x),hi(x))],[x,T.MathUtils.clamp(oy+span,lo(x),hi(x))]];},z);
    }
    const gaze=type==='glance'?-side*.046:0;
    if(type.startsWith('pie')){
      const ox=type==='pieSide'?-side*.06:type==='pieWide'?-.031:0;
      const radius=w*({pieWide:.66,pieSide:.55,pieSleep:.54,pieLash:.78}[type]||1);
      disc('Pupil',pupilInk,ox,center,radius,(top+bottom)*.50,.009);
      strip(head,'Glint',white,project,t=>{
        const x=ox+radius*(.11+.88*t),y=center+.012;
        return [[x,Math.min(hi(x),y-.03*t)],[x,Math.min(hi(x),y+.03*t)]];
      },.012);
      if(type==='pieLash')for(const f of [.5,.75,.93])lash(w*f,hi(w*f));
    }else{
    const irisMesh=disc('Iris',iris,gaze,center,rx,ry,.0065);
    if(type!=='dot')applyIris77(irisMesh,s,local,rx,ry,gaze,center);
    disc('Pupil',pupilInk,gaze,center,rx*Math.min(.99,pupilScale*({slit:.40,wide:.85,round:.65}[s.pupil])),ry*Math.min(.98,.77*Math.sqrt(pupilScale)),.009);
    if(type!=='dot'){
      const glow=newCatch==='Minimal'?.65:newCatch==='Studio'?1.35:1;
      disc('Glint',white,gaze+side*rx*(shineX-.25),center+ry*(.42+shineY),.014*glow,.012*glow,.012);
      if(['Studio','Double'].includes(newCatch))disc('Second glint',white,gaze-side*rx*.32,center-ry*.28,.009,.010,.012);
    }
    if(type==='star'){
      const gold=new T.MeshStandardMaterial({color:'#ffc867',roughness:.70,side:T.DoubleSide});
      for(const [w,h] of [[.039,.010],[.011,.048]]){
        strip(head,'Star glint',gold,project,t=>{
          const x=w*(2*t-1),y=h*(1-Math.abs(2*t-1));
          return [[x,center-y],[x,center+y]];
        },.013);
      }
    }
    if(type==='heart'){
      const pink=new T.MeshStandardMaterial({color:'#ff9aab',roughness:.70,side:T.DoubleSide});
      strip(head,'Heart glint',pink,project,t=>{
        const x=.038*(2*t-1),edge=Math.abs(2*t-1),top=.029+.017*Math.sin(edge*Math.PI);
        return [[x,center-.033+.063*edge],[x,center+top]];
      },.013);
    }
    if(type==='spark'&&newCatch==='Classic')disc('Second glint',white,side*.028,center-.029,.018,.018,.011);
    }
    if(type!=='dot')line('Upper contour',t=>{const x=w*(2*t-1);return [x,hi(x)];},type==='heavy'?.024:.015);
    if(type.startsWith('pie')||['round','almond','heavy','oval','lower','flat','half','star','heart','glance','kitten'].includes(type))
      line('Lower contour',t=>{const x=w*(2*t-1);return [x,lo(x)];},type==='lower'?.015:.007);
    if(type==='lined'||type==='calm')line('Lid crease',t=>{const x=w*(t*1.38-.67);return [x,hi(x)+.038];},.0065);
    if(type==='lashes'||type==='doe'||type==='kitten'){lash(w*.84,hi(w*.84));lash(w*.96,hi(w*.96));}
  }
  for(const [index,mesh] of head.children.slice(first).entries()){
    const g=mesh.geometry,base=g.attributes.position,target=base.clone();
    const lid=(mesh.name==='Upper contour'||mesh.name==='Spiral')||(type==='dot'&&mesh.name==='Eye white');
    for(let i=0;i<base.count;i++){
      const dx=(side*base.getX(i)-cx)/scale,dy=(base.getY(i)-cy)/scale;
      const x=dx*Math.cos(angle)+dy*Math.sin(angle);
      const arc=Math.max(0,1-(x/w)**2);
      const thickness=lid?(i%5/4-.5)*.034*Math.sqrt(arc):0;
      target.setXYZ(i,...project(x,(['giggle','merry','sunny'].includes(type)?.044:-.026)*arc+thickness,lid?.015:.005));
    }
    if(mesh.userData.autoLash77){
      const {x,len,radius}=mesh.userData.autoLash77,arc=Math.max(0,1-(x/w)**2),y=([ 'giggle','merry','sunny'].includes(type)?.044:-.026)*arc;
      const closed=roundRibbon77(t=>[x+.039*len*t,y+.034*len*t*.32],radius);
      closed.points.forEach(([x,y],i)=>target.setXYZ(i,...project(x,y,.015)));
    }
    target.name='Blink';g.morphAttributes.position=[target];
    if(mesh.name!=='Lash'&&((solid&&!smiling)||['Iris','Pupil','Glint','Second glint','Star glint','Heart glint','Spiral'].includes(mesh.name)||type==='dot')){
      for(const sign of [1,-1]){
        const dest=base.clone();
        for(let i=0;i<base.count;i++){
          const X=base.getX(i),Y=base.getY(i),Z=base.getZ(i);
          const dx=side*(X-side*cx)/scale,dy=(Y-cy)/scale;
          const u=dx*Math.cos(angle)+dy*Math.sin(angle),v=dy*Math.cos(angle)-dx*Math.sin(angle);
          const free=solid||type==='dot'||type==='spiral';
          const x=free?u+sign*side*.04:T.MathUtils.clamp(u+sign*side*w*(cute?.17:.32),-w,w);
          dest.setXYZ(i,...project(x,free?v:T.MathUtils.clamp(v,lo(x),hi(x)),Z-depth(X,Y)));
        }
        dest.name=sign===1?'LookLeft':'LookRight';g.morphAttributes.position.push(dest);
      }
    }
    mesh.updateMorphTargets();
    mesh.userData.eyeFeature77=mesh.name;mesh.name='Eye_'+(side>0?'L':'R')+'_'+index;
  }

}
const noses={
 jetBolt:[[.017,.09],[-.044,.006],[.008,.002],[-.019,-.052]],
 jetSlash:[[-.053,-.029],[.008,-.001],[.044,.065]],
 jetTip:[[.009,.083],[-.068,-.016],[.027,-.031]],
 hillSeed:[[-.021,-.012],[0,-.018],[.015,-.01]],
 hillBreeze:[[.014,.041],[-.018,-.005],[-.002,-.027]],
 hillPetal:[[-.044,-.009],[-.006,.01],[.028,-.006]],

 button:[[-.082,.014],[-.075,-.010],[-.042,-.033],[0,-.041],[.045,-.033],[.079,-.010],[.082,.014]],
 flat:[[-.124,.004],[-.107,-.027],[-.063,-.038],[0,-.026],[.063,-.038],[.107,-.027],[.124,.004]],
 long:[[.006,.145],[.003,.084],[-.018,.022],[-.054,-.033],[-.031,-.053],[.052,-.048]],
 up:[[-.089,-.019],[-.069,.010],[-.019,.030],[.025,.024],[.065,.005],[.084,-.025]],
 petite:[[-.056,.008],[-.032,-.018],[0,-.025],[.039,-.016],[.058,.003]],
 angle:[[.018,.10],[-.005,.048],[-.048,-.019],[-.033,-.040],[.054,-.035]],
 round:[[-.073,.061],[-.077,.012],[-.059,-.040],[0,-.061],[.059,-.040],[.077,.012],[.073,.061]],
 arch:[[-.079,-.018],[-.049,.022],[0,.040],[.050,.022],[.079,-.018]],
 softV:[[-.080,.028],[-.045,-.013],[0,-.047],[.045,-.013],[.080,.028]],
 short:[[-.006,.075],[-.017,.026],[-.023,-.020],[.002,-.032],[.040,-.029]]
};
export function drawNose(head,s,depth,ink){
  if(isHolidayNose806(s.noseType)||['bead','pebble','triangle','snub','bridge'].includes(s.noseType))return;
  const scale=.76+s.nose*.005,cy=1.312+(s.noseY-50)*.0018;
  const project=(x,y,z)=>{const X=x*scale,Y=cy+y*scale;return [X,Y,depth(X,Y)+z];};
  function curve(points,r){
    const spline=new T.SplineCurve(points.map(([x,y])=>new T.Vector2(x,y)));
    pen(head,'Nose contour',ink,project,t=>spline.getPoint(t).toArray(),r,.007);
  }
  if(s.noseType==='dots'||s.noseType==='wing'){
    for(const side of [-1,1]){
      if(s.noseType==='wing')curve([[side*.060,-.025],[side*.096,-.018],[side*.101,.002],[side*.085,.024]],.012);
      else strip(head,'Nostril',ink,project,t=>{const k=t*2-1,x=side*.046+.017*k;
        return [[x,-.015-.014*ellipse(k)],[x,-.015+.014*ellipse(k)]];},.007);
    }
  }else curve(noses[s.noseType],s.noseType.startsWith('hill')?.009:.012);
}
// A low continuous relief provides a natural profile without overlapping nose meshes.
export function noseRelief(x,y,s){
  if(s.ink?.noseType?.length)return 0;
  if(isHolidayNose806(s.noseType)||['bead','pebble','triangle','snub','bridge'].includes(s.noseType))return 0;
  const scale=.76+s.nose*.005,dx=x/scale,dy=(y-1.312-(s.noseY-50)*.0018)/scale;
  const w=s.noseType==='flat'?.13:.095,h=s.noseType==='long'?.155:.105;
  const depth=T.MathUtils.clamp(Number.isFinite(s.noseDepth)?s.noseDepth:100,0,100)/100;
  return depth*scale*(s.noseType.startsWith('hill')||s.noseType==='dots'||s.noseType==='petite'?.041:.077)*Math.exp(-((dx/w)**2)-((dy/h)**2));
}
