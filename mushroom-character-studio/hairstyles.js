import {softGroups75} from './hair-specs75.js?v=75.0';
import {featherCuts} from './hair74.js?v=77.0';
import * as T from 'three';
import {capLock} from './hair-fit.js?v=53.0';
import {chibiHair} from './chibi-hair.js?v=53.0';

export const fringe={
 fanKnot:'Fan topknot',commaPair:'Comma fringe',openCurtain:'Wide curtains',
 windWave:'Windswept wave',wingPart:'Feathered part',softSplit:'Soft split',
 ruffle:'Ripple fringe',puffCrop:'Puff crop',highSweep:'High sweep',
 splitBowl:'Split bowl',heartPart:'Heart part'
};
export const studio34={commaLuxe:'Silk curtains',petalBob:'Petal flip',orbitBuns:'Orbit buns',jetCrop:'Jet crop',cloudPerm:'Cloud perm',ribbonWave:'Ribbon waves'};
export const revival={cityQuiff:'City quiff',filmCut:'Film crop',shag53:'Studio shag',idol53:'Idol bob',twin53:'Twin ropes',hime53:'Hime wave'};
export const hairGroups={
  ...softGroups75,
  feather:featherCuts,
  revival,
  studio34,
  fringe,
  thai:{thaiJuk:'Chuk topknot',thaiKlae:'Klae twin tufts',thaiMahat:'Mahat Thai',thaiDok:'Dok Krathum',thaiBun:'Jasmine bun',thaiHigh:'High chignon',thaiBob:'School bob',thaiPlait:'School braids'},
  chibi:chibiHair,
  women:{straightLob:"Straight shoulder cut",bluntBob:"Blunt bob",lowPony:"Low ponytail",longSide:"Long side part",halfUp:"Half-up ponytail",bangsLong:"Long hair with bangs", tuckedBob:"Tucked bob",lowBraid:"Low single braid",bob:'Short bob',pony:'Ponytail',buns:'Twin buns',braids:'Twin braids',pigtails:'Pigtails',waves:'Long waves',page:'Straight bangs',
    lob:'Collarbone lob',hime:'Hime cut',sleek:'Long center part',sideBraid:'Side braid',chignon:'Low bun',highPony:'High ponytail',pixie:'Swept pixie',butterfly:'Butterfly layers',asym:'Asymmetric bob',bubble:'Bubble ponytail'},
  men:{shortTaper:"Short taper",business:"Classic side part",buzz:"Buzz cut",twoBlock:"Two-block cut",messyShort:"Tousled short cut",brushUp:"Brushed up",shortFringe:"Short fringe",crop:'Close crop',hawk:'Mohawk',crew:'Crew cut',french:'French crop',quiff:'Quiff',pomp:'Pompadour',slick:'Slicked back',ivy:'Ivy League',spikes:'Spiky',mullet:'Mullet',flat:'Flat top',sidePart:'Tapered side part'},
  unisex:{midPart:"Short middle part",naturalWave:"Natural waves", earLength:"Ear-length cut",lowTie:"Low tie-back",softLayers:"Soft shoulder layers",sweep:'Side sweep',curls:'Short curls',topknot:'Topknot',afro:'Afro',bald:'Bald',curtain:'Curtains',wolf:'Wolf cut',shag:'Shag',bowl:'Bowl cut',locs:'Shoulder-length locs',doubleKnot:'Double half knots'}
};
export const hairNames=Object.assign({},...Object.values(hairGroups));

export function addHaircut(head,key,mat,sphere){
  const blob=(name,x,y,z,a,b,c,tilt=0)=>{
    const m=sphere(head,name,mat,x,y,z,a,b,c);m.rotation.z=tilt;return m;
  };
  // Smooth locks grow from overlapping roots and taper independently at their ends.
  function lock(points,radius,tip=.12){
    const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
    const steps=18,sides=10,g=new T.TubeGeometry(curve,steps,radius,sides,false);
    const attr=g.attributes.position,v=new T.Vector3();
    for(let i=0;i<=steps;i++){
      const t=i/steps,center=curve.getPointAt(t);
      const size=(.7+.3*Math.sin(Math.min(t*4,1)*Math.PI/2))*(1-(1-tip)*t*t);
      for(let j=0;j<=sides;j++){
        const k=i*(sides+1)+j;v.fromBufferAttribute(attr,k).sub(center).multiplyScalar(size).add(center);
        attr.setXYZ(k,v.x,v.y,v.z);
      }
    }
    capLock(g);const m=new T.Mesh(g,mat);m.name='Hair lock';head.add(m);
  }
  if(Object.hasOwn(revival,key)){
    if(key==='cityQuiff'){
      swept(.12,.26,.50);
      for(const d of [-1,1])blob('Side taper',.70*d,1.92,.01,.15,.31,.31,-d*.16);
      lock([[-.51,2.24,.35],[-.32,2.44,.48],[.17,2.50,.43],[.56,2.34,.29]],.178,.45);
    }else if(key==='filmCut'){
      for(let j=-3;j<=3;j++){
        const x=j*.17;
        lock([[x*.6,2.29,.25],[x,2.20,.49],[x-.12,1.94+.12*Math.abs(x),.63-.43*x*x],[x-.11,1.85+.13*Math.sin(j),.69-.48*x*x]],.129,.18);
      }
    }else if(key==='shag53'){
      lengthCut(.86,.07,true);curtains(1.61);
      for(const d of [-1,1])for(let j=0;j<3;j++)lock([[d*.53,2.15,.13],[d*.78,1.86,.20-j*.16],[d*.83,1.54,.12-j*.17],[d*.99,1.36-j*.09,-.13-j*.18]],.16,.09);
    }else if(key==='idol53'){
      drape(.99,.2,.025,.03);bang(1.76,-.5);
      for(const d of [-1,1])blob('Rolled bob',d*.714,1.30,.02,.208,.35,.37,d*.20);
    }else if(key==='twin53'){
      curtains(1.79);
      for(const d of [-1,1]){
        blob('Twist base',d*.74,1.84,-.23,.24,.26,.24);
        for(let j=0;j<7;j++)blob('Tail section',d*(.85+.067*Math.sin(.98*j)),1.64-j*.166,-.27+.081*Math.cos(.98*j),.20-j*.012,.195,.173-j*.009,d*.2);
      }
    }else{
      drape(.46,0,.047,-.035);bang(1.83);
      for(const d of [-1,1])lock([[d*.45,2.14,.27],[d*.695,1.81,.37],[d*.73,1.38,.36],[d*.73,1.1,.35]],.122,.87);
    }
    return
  }
  if(Object.hasOwn(studio34,key)){
    const twin=key==='orbitBuns',bob=key==='petalBob',long=key==='ribbonWave',punk=key==='jetCrop',curl=key==='cloudPerm'
    for(const d of [-1,1]){
      blob('Crown',d*.33,2.125,.016,.455,.357,.466,-d*.22)
      if(twin){
        blob('Knot',d*.787,2.43,-.115,.302,.315,.31)
        blob('Wrap',d*.657,2.18,.011,.217,.165,.21,d*.5)
      }
      if(bob||long){
        blob('Back',d*.323,1.559,-.376,.54,.828,.433)
        blob('Frame',d*.712,1.587,.035,.216,.672,.338,d*.05)
        for(let i=0;i<3;i++){
          const z=.235-.253*i
          if(long)lock([[d*.59,2,z-.08],[d*.775,1.57,z],[d*.716,1.17,z+.06],[d*.82,.77,z],[d*.69,.43+i*.055,z-.09]],.17,.29)
          else lock([[d*.688,1.86,z],[d*.79,1.41,z],[d*.795,1.12,z],[d*.97,.99+i*.05,z-.045]],.147,.2)
        }
      }
      if(long||key==='commaLuxe'){
        for(let j=0;j<3;j++)lock([[d*.137,2.34,.15],[d*(.34+.07*j),2.31,.439],[d*(.48+.083*j),2.079,.515-.046*j],[d*(.265+.19*j),1.754+.041*j,.65-.109*j]],.158,.14)
      }
      if(punk)for(let i=0;i<3;i++)lock([[d*.43,2.16,.07],[d*.715,2.113-i*.11,.03],[d*(.955-.042*i),2.167-i*.162,-.065]],.124)
    }
    if(curl){
      for(let j=0;j<3;j++)for(let i=-3;i<=3;i++){
        const a=i*.412+.09*(j%2)
        blob('Curl',(.753-j*.145)*Math.sin(a),1.99+j*.207+.079*Math.cos(i*3+j),(.653-j*.16)*Math.cos(a),.209,.21,.224)
      }
    }else if(punk){
      for(let j=-2;j<=2;j++)lock([[j*.17-.17,2.15,.32],[j*.169,2.362,.362],[.39+j*.164,2.66-.055*Math.abs(j),.158]],.18,.12)
    }else if(!long&&key!=='commaLuxe'){
      for(let i=-3;i<=3;i++){
        const x=i*.174,z=.683-.69*x*x
        lock([[x*.6,2.36,.19],[x*.91,2.21,z*.78],[x,2.036,z],[x+(bob?-.07:.016),1.816+(bob?.18*(x+.33)**2:.071*Math.abs(i%2)),z+.024]],.135,bob?.52:.7)
      }
    }
    return
  }
  if(Object.hasOwn(fringe,key)){
    // One fitted undercut, with swept volumes and a separate fringe contour per cut.
    const part={fanKnot:0,commaPair:-.08,openCurtain:0,windWave:-.29,wingPart:-.24,softSplit:.1,ruffle:0,puffCrop:0,highSweep:-.24,splitBowl:0,heartPart:0}[key];
    const widths={fanKnot:.85,openCurtain:.91,puffCrop:.866,splitBowl:.888};
    const width=widths[key]||.83;
    const wings=['windWave','wingPart','highSweep'].includes(key);
    for(const s of [-1,1]){
      const span=width-s*part;
      const crown=key==='fanKnot'?2.412:2.52+(wings?s*.058:0);
      blob('Crown',part+s*.43*span,crown-.32,.025,span*.525,.348,.465,-s*.29);
      blob('Temple',s*(width-.213),1.99,-.037,.222,.348,.392,s*.12);
      if(wings){
        const n=key==='wingPart'?4:key==='windWave'?3:2;
        for(let i=0;i<n;i++){
          const h=2.42-i*.17;
          const x=width+(s===1?.224:key==='wingPart'?.165:.045)-.032*Math.abs(i-1);
          lock([[part+s*.18,h+.018,.254],[s*.48,h-.042,.312],[s*.735,h-.129,.192],[s*x,h-(key==='windWave'?.012:.224),.022]],.116,.065);
        }
      }
    }
    function fringeLock(x,y,endX,endY,bend,r,tip=.12){
      const depth=(u,h)=>.71*Math.sqrt(Math.max(.045,1-(u/.91)**2-((h-1.43)/1.08)**2));
      const points=[0,.32,.67,1].map(t=>{
        const u=x+(endX-x)*t+bend*Math.sin(t*Math.PI),h=y+(endY-y)*t;
        return [u,h,depth(u,h)+.045+.047*Math.sin(t*Math.PI)];
      });
      lock(points,r,tip);
    }
    if(['fanKnot','ruffle','puffCrop','splitBowl'].includes(key)){
      if(key==='splitBowl')blob('Center root',0,2.04,.554,.15,.164,.109);
      const split=key==='splitBowl',wave=key==='ruffle',puff=key==='puffCrop';
      for(let i=-4;i<=4;i++){
        if(!i&&split)continue;
        const x=i*.154,s=Math.sign(i),end=puff?1.88:wave?1.74+.053*Math.cos(i*2.6):1.785+.035*Math.sin(i*1.7);
        fringeLock(x*.71,2.367-.17*x*x,x+(split?-.122*s:wave?.023*Math.sin(i*1.65):-.028),end,
          wave?.061*Math.cos(2*i):split?.037*s:.032*s,puff?.16:.128,wave?.09:split?.52:.73);
      }
      if(key==='fanKnot'){
        blob('Gather',0,2.424,-.09,.45,.134,.367);
        blob('Knot',0,2.586,-.12,.071,.137,.092);
        for(let i=-2;i<=2;i++)lock([[0,2.665,-.12],[i*.049,2.72,-.118],[i*.153,2.89-.031*i*i,-.11]],.073,.49);
      }
      return;
    }
    for(const s of [-1,1]){
      const wide=key==='openCurtain',heart=key==='heartPart',slick=key==='highSweep';
      const ends={commaPair:.154,openCurtain:.38,windWave:.16,wingPart:.31,softSplit:.105,highSweep:.617,heartPart:.123};
      const first=ends[key]+(key==='softSplit'?s*.055:0);
      if(key==='windWave')fringeLock(part+s*.072,2.28,part+s*.086,1.845,s*.104,.094);
      const n=slick?2:wide?3:4;
      for(let i=0;i<n;i++){
        const t=i/(n-1),x=part+s*(.105+.316*t),tipX=(part+s*first)*(1-t)+s*.684*t;
        const end=slick?1.666+.13*t:heart?1.783+.137*t:key==='windWave'?1.845-.113*Math.sin(i*2):1.742+.056*Math.sin(i*2+s);
        const bend=heart?.264:wide?.113:slick?.177:key==='softSplit'?.018:key==='commaPair'?.156:.123;
        fringeLock(x,2.36-.071*t,tipX,end,s*bend*(1-.45*t),wide?.171:heart?.117:.142,wide?.46:.07);
      }
    }
    return;
  }
  if(['sweep','spikes','bluntBob','lob','sideBraid','curls'].includes(key)){
    const sweep=()=>{
      for(let i=0;i<3;i++) lock([[.22-i*.13,2.32,.29],[.04-i*.18,2.22,.48],[-.14-i*.2,2.03,.599-.055*i],[-.37-i*.16,1.76-.047*i,.64-.106*i]],.184);
      lock([[.17,2.31,.23],[.43,2.17,.41],[.6,1.94,.475],[.694,1.69,.42]],.163);
    };
    if(key==='sweep'||key==='lob')sweep();
    if(key==='spikes'){
      for(let i=-3;i<=3;i++){
        const x=i*.19;
        lock([[x*.73,2.15,.23],[x,2.2-.45*x*x,.42-.3*x*x],[x*1.39+.14,2.65+.16*Math.sin(4*i)-.84*x*x,.31-.24*x*x]],.193);
        lock([[x*.8,2.21,.3],[x,2.09-.35*x*x,.532-.38*x*x],[x*1.1-.084,1.87+.076*Math.sin(i*3.6),.66-.48*x*x]],.131);
      }
    }
    if(key==='bluntBob'||key==='lob'){
      const end=key==='bluntBob'?1.03:.53;
      for(let i=0;i<=24;i++){
        const a=.986+i*(2*Math.PI-1.972)/24,x=Math.sin(a),z=Math.cos(a);
        const b=end+.043*Math.cos(4*a);
        lock([[.54*x,2.17,.45*z],[.777*x,1.84,.66*z],[.84*x,1.41,.723*z],[.845*x,b+.165,.733*z],[.762*x,b,.67*z]],.152,.57);
      }
      if(key==='bluntBob')for(let i=-4;i<=4;i++){
        const x=i*.145;
        lock([[x*.67,2.31,.27],[x*.94,2.117-.34*x*x,.527-.33*x*x],[x,1.88,.653-.48*x*x],[x,1.785+.015*Math.cos(i*3),.68-.51*x*x]],.114,.84);
      }
    }
    if(key==='sideBraid'){
      curtains(1.57);
      // Gather at the nape, behind the ear. Cross forward only below the jaw.
      lock([[-.35,1.56,-.54],[-.625,1.32,-.42],[-.748,1.09,-.269],[-.756,.927,-.178]],.174,.65);
      for(let i=0;i<8;i++){
        const t=i/7,s=i%2?1:-1,r=.117-.039*t;
        blob('Plait',-.756+.163*t*t+s*r*.49,.95-.118*i,-.185+.47*t*t,r,.137-.028*t,r*.94,s*.78);
      }
      lock([[-.597,.149,.265],[-.557,.044,.326],[-.608,-.108,.385]],.079,.22);
    }
    if(key==='curls'){
      for(let i=0;i<9;i++){
        const a=i*Math.PI*2/9;
        blob('Roll',.689*Math.sin(a),1.967+.132*Math.cos(3*a),.581*Math.cos(a),.295,.322,.284,.31*Math.cos(a));
        blob('Roll',.393*Math.sin(a),2.302+.052*Math.cos(4*a),.339*Math.cos(a),.287,.257,.255);
      }
      blob('Roll',0,2.381,0,.375,.239,.376);
    }
    return;
  }
  function lengthCut(end,flare=0,layers=false){
    for(let i=0;i<=16;i++){
      const a=1.12+i*(2*Math.PI-2.24)/16,x=Math.sin(a),z=Math.cos(a);
      const bottom=end+(layers?.19*Math.cos(i*1.8):.06*Math.cos(i*.72));
      lock([[.57*x,2.17,.53*z],[.79*x,1.84,.68*z],[.82*x,1.38,.70*z],
        [( .81+flare)*x,bottom+.16,.69*z],[(.79+flare)*x,bottom,.70*z]],.17,layers?.13:.5);
    }
  }
  function curtains(bottom=1.65){
    for(const k of [-1,1])for(let i=0;i<3;i++){
      const u=i*.063;
      lock([[k*(.06+u),2.36,.25],[k*(.27+u),2.25,.47],[k*(.49+u),2.03,.55],[k*(.63+u),bottom+u,.43]],.15);
    }
  }
  function bang(low,slant=0){
    for(let i=-3;i<=3;i++){
      const x=i*.18;
      lock([[x*.68,2.38,.21],[x*.90,2.22,.48],[x+.065*slant,low+.10+slant*x*.25,.66-.49*x*x],
        [x+.13*slant,low+slant*x*.25,.65-.50*x*x]],.135,.46);
    }
  }
  function swept(lift,flow,back){
    for(let i=-3;i<=3;i++){
      const x=i*.163;
      lock([[x*.83,2.11,.53-.27*x*x],[x,2.30+lift,.47],[x+flow*.55,2.43+lift,.15],
        [x+flow,2.31,-back]],.146,.23);
    }
  }
  function plait(k){
    for(let i=0;i<8;i++)blob('Braid section',k*(.76+.05*Math.sin(i*2.6)),1.68-.138*i,.15+.032*Math.cos(i*2.6),.155-.009*i,.152-.005*i,.13-.006*i,k*.3*Math.cos(i*2.6));
  }
  // A connected sheet forms a clean, continuous fall of straight or wavy hair.
  function drape(end,part=0,wave=0,tuck=0){
    const verts=[],idx=[];const columns=36,rows=16;
    for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
      const a=1.01+(2*Math.PI-2.02)*i/columns,t=j/rows;
      const front=Math.max(0,Math.cos(a)),swing=wave*Math.sin(t*8+a*3)*t;
      const r=.53+.29*Math.sin(Math.min(1,t*2.8)*Math.PI/2)+swing-tuck*t*t;
      const y=2.23+(end+part*Math.sin(a)*.19+.08*front-2.23)*t;
      verts.push(r*Math.sin(a),y,(r*.88)*Math.cos(a)-.025);
      if(i&&j){const k=j*(columns+1)+i;idx.push(k-columns-2,k-1,k,k-columns-2,k,k-columns-1);}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();
    const mesh=new T.Mesh(g,mat);mesh.name='Hair lengths';head.add(mesh);
  }
  function ornament(x,y,z,w,h,d,color,tilt=0){
    const m=sphere(head,'Hair ornament',new T.MeshStandardMaterial({color,roughness:.56,side:T.DoubleSide}),x,y,z,w,h,d);
    m.rotation.z=tilt;m.userData.ornament=true;
  }
  function jasmine(x,y,z){
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3;
      ornament(x+.061*Math.cos(a),y+.061*Math.sin(a),z,.078,.048,.047,'#fff6da',a);
    }
    ornament(x,y,z+.043,.047,.047,.038,'#efad35');
  }
  switch(key){
    case 'thaiJuk':
      blob('Crown knot',0,2.55,.04,.228,.236,.225);
      ornament(0,2.463,.04,.247,.046,.237,'#d69a35');
      break;
    case 'thaiKlae':
      for(const k of [-1,1]){
        blob('Klae tuft',k*.58,2.31,.04,.167,.263,.172,-k*.68);
        ornament(k*.498,2.205,.04,.19,.043,.19,'#c94432',-k*.68);
      }break;
    case 'thaiMahat':
      blob('Oval crown',0,2.268,-.03,.722,.319,.60);
      for(const k of [-1,1])blob('Temple curl',k*.61,1.916,.326,.142,.215,.12,-k*.42);
      break;
    case 'thaiDok':
      for(let i=0;i<15;i++){
        const a=i*2*Math.PI/15;
        blob('Rounded petal',.636*Math.sin(a),2.103+.044*Math.cos(a),.523*Math.cos(a),.235,.276,.208);
      }
      blob('Soft crown',0,2.29,0,.68,.27,.57);
      break;
    case 'thaiBun':
      blob('Nape bun',0,1.32,-.774,.475,.35,.337);
      for(const k of [-1,1])blob('Swept temple',k*.485,2.067,.313,.43,.174,.25,-k*.72);
      jasmine(.724,1.83,.399);jasmine(.816,1.674,.336);jasmine(.85,1.498,.267);
      break;
    case 'thaiHigh':
      blob('Chignon',0,2.38,-.43,.41,.343,.359);
      blob('Roll',-.224,2.169,.422,.564,.212,.237,.35);
      ornament(0,2.43,-.43,.461,.054,.40,'#e4ae4b');
      jasmine(-.39,2.415,-.19);
      break;
    case 'thaiBob':
      drape(1.18,0,0,.055);bang(1.90);
      for(const k of [-1,1])blob('Curved bob end',k*.735,1.294,.039,.132,.16,.374);
      break;
    case 'thaiPlait':
      curtains(1.814);
      for(const k of [-1,1]){
        plait(k);
        for(const d of [-1,1])ornament(k*.77+d*.08,.817,.267,.115,.058,.048,'#314a85',d*.42);
        ornament(k*.77,.817,.301,.05,.052,.046,'#263f76');
      }break;
    case 'straightLob': drape(.90,0,0,.035);curtains(1.65);break;
    case 'bluntBob': drape(1.25,0,0,.035);bang(1.96);break;
    case 'lowPony': blob('Low ponytail',0,1.24,-.67,.24,.52,.24);curtains(1.76);break;
    case 'longSide': drape(.37,.8,.018);bang(1.99,-.85);break;
    case 'halfUp': drape(.89,0,.02);blob('Half ponytail',0,1.66,-.72,.22,.54,.23);break;
    case 'bangsLong': drape(.43,0,.008);bang(1.84);break;
    case 'tuckedBob': drape(1.27,.6,.014,.12);curtains(1.75);break;
    case 'lowBraid': blob('Gathered nape',0,1.67,-.61,.18,.27,.26);for(let i=0;i<8;i++)blob('Back braid',.05*Math.sin(i*2.65),1.71-i*.135,-.68,.16-i*.009,.155,.15-i*.009);break;
    case 'shortTaper': blob('Tapered top',0,2.20,-.10,.68,.30,.55);bang(2.18,.4);break;
    case 'business': bang(2.05,.68);blob('Side part',-.26,2.26,.26,.44,.17,.30,.24);break;
    case 'buzz': blob('Close crown',0,2.26,-.09,.58,.215,.47);break;
    case 'twoBlock': drape(1.76,0,.01,.075);curtains(1.83);break;
    case 'messyShort': for(let i=-3;i<=3;i++){const x=i*.15;lock([[x*.64,2.33,.13],[x,2.40,.37],[x+.09*Math.sin(i+1),2.12+.08*Math.cos(i),.57]],.15);}break;
    case 'brushUp': swept(.095,-.065,.39);break;
    case 'shortFringe': bang(2.11,-.1);break;
    case 'midPart': drape(1.83,0,0,.04);curtains(1.79);break;
    case 'naturalWave': drape(1.15,.24,.075);curtains(1.62);break;
    case 'earLength': drape(1.52,-.2,.012,.065);bang(2.03,.7);break;
    case 'lowTie': blob('Tied nape',0,1.51,-.69,.24,.28,.22);swept(-.04,0,.69);break;
    case 'softLayers': lengthCut(.97,.025,true);curtains(1.68);break;
    case 'lob': lengthCut(.98,.035);curtains(1.48);break;
    case 'hime': lengthCut(.38);bang(1.88);for(const s of [-1,1])blob('Hime sidelock',s*.70,1.58,.29,.15,.34,.14);break;
    case 'sleek': lengthCut(.19,-.035);curtains(1.25);break;
    case 'sideBraid': curtains(1.80);blob('Gathered braid',.70,1.77,.11,.23,.28,.22);plait(1);break;
    case 'chignon': blob('Low bun',0,1.28,-.65,.44,.34,.40);curtains(1.76);break;
    case 'highPony': blob('Pony base',.035,2.38,-.46,.25,.21,.34);lock([[0,2.40,-.36],[.12,2.52,-.70],[.23,2.09,-.95],[.28,1.32,-.92],[.42,1.10,-.78]],.30);break;
    case 'pixie': bang(1.92,-1.25);lock([[-.45,2.29,.23],[-.65,2.04,.37],[-.77,1.66,.21]],.15);break;
    case 'butterfly': lengthCut(.51,.14,true);curtains(1.42);for(const s of [-1,1])lock([[s*.56,2.12,.43],[s*.75,1.80,.46],[s*.90,1.42,.30],[s*1.01,1.53,.16]],.19);break;
    case 'asym': lengthCut(1.26,-.04);lock([[.46,2.24,.36],[.70,1.90,.43],[.76,1.40,.40],[.84,.86,.29]],.205);bang(1.97,.82);break;
    case 'bubble': blob('Pony base',.20,2.16,-.49,.19,.24,.27);for(let i=0;i<5;i++)blob('Bubble pony',.24+i*.067,2.12-i*.28,-.62-i*.036,.23-i*.018,.20-i*.008,.22-i*.016);break;
    case 'crew': blob('Crew crown',0,2.25,-.02,.63,.25,.52);break;
    case 'french': bang(1.98);break;
    case 'quiff': swept(.18,.24,.31);break;
    case 'pomp': blob('Forelock root',.13,2.37,.05,.49,.30,.44);blob('Rolled forelock',0,2.38,.32,.64,.35,.39,-.10);swept(.19,.04,.50);break;
    case 'slick': swept(-.04,0,.76);break;
    case 'ivy': swept(.025,-.32,.40);break;
    case 'spikes': for(let i=0;i<13;i++){const a=i*2.4,r=.17+.045*(i%6),x=r*Math.sin(a),z=r*Math.cos(a);lock([[x,2.27,z],[x*1.2,2.42,z*1.1],[x*1.65,2.68+.12*Math.cos(i),z*1.55]],.145,.018);}break;
    case 'mullet': lengthCut(.95,-.13,true);bang(2.08);break;
    case 'flat': {const g=new T.CylinderGeometry(.57,.65,.24,40);const m=new T.Mesh(g,mat);m.name='Flat crown';m.position.y=2.35;m.scale.z=.85;head.add(m);break;}
    case 'sidePart': bang(2.00,-.72);swept(.035,.28,.40);break;
    case 'curtain': curtains(1.53);break;
    case 'wolf': lengthCut(.96,.19,true);bang(1.96,.30);curtains(1.54);break;
    case 'shag': lengthCut(1.36,.13,true);bang(1.86,-.36);break;
    case 'bowl': blob('Rounded bowl',0,2.03,-.025,.875,.39,.71);bang(1.88);break;
    case 'locs': for(let i=0;i<19;i++){const a=1.02+i*(2*Math.PI-2.04)/18,x=Math.sin(a),z=Math.cos(a);
      lock([[.61*x,2.16,.54*z],[.82*x,1.82,.71*z],[.83*x,1.27,.73*z],[(.86+.06*Math.cos(i))*x,.78+.13*Math.cos(i*2),.72*z]],.095,.69);}break;
    case 'doubleKnot': lengthCut(1.06);for(const s of [-1,1])blob('Half-up knot',s*.50,2.42,-.19,.25,.25,.24);break;
  }
}
