export const library={
 front:{open:'Open',air:'Air bangs',blunt:'Blunt',curtain:'Curtains',comma:'Comma',side:'Side sweep'},
 back:{crop:'Crop',bob:'Round bob',silk:'Long silk',wave:'Soft waves',pony:'High pony',twins:'Twin tails'},
 sides:{none:'Clean',wisp:'Wisps',hime:'Hime',curl:'C curls',long:'Face frame'}
};
export const looks55={
 'Seoul air':['air','wave','wisp'],'Kyoto hime':['blunt','silk','hime'],
 'Busan crop':['comma','crop','none'],'Harajuku twins':['side','twins','curl'],
 'Hongdae bob':['curtain','bob','wisp'],'Tokyo pony':['open','pony','long']
};
export function preset55(id){
 const [front,back,sides]=looks55[id];return {front,back,sides};
}
export function loose(m){
 return ['silk','wave','pony','twins'].includes(m.back)||m.sides==='long';
}
export function profile(m){
 const fringe={open:2.13,air:2.00,blunt:1.87,curtain:2.18,comma:2.05,side:2.08}[m.front];
 const hem={crop:1.36,bob:.91,silk:.64,wave:.83,pony:1.32,twins:1.36}[m.back];
 return [fringe,hem,m.back==='bob'?.91:.86,m.back==='crop'?.29:.44];
}
export function build55(m,{lock,blob,waves,tiedTail}){
 const strand=(pts,r,tip=.035)=>lock('Fringe',pts,r,tip);
 if(m.front==='air'||m.front==='blunt'){
   const blunt=m.front==='blunt';
   for(let i=-3;i<=3;i++){
     const x=i*.169,d=Math.abs(x);
     strand([[x*.46,2.49,.13],[x*.77,2.31,.51],[x,2.05,.71-.28*d*d],
       [x+(blunt?0:.044*Math.cos(i)),(blunt?1.79:1.72)+d*.19+(blunt?0:.055*Math.sin(4*i)),.684-.46*d*d]],blunt?.165:.088,blunt?.38:.04);
   }
 }
 if(m.front==='curtain')for(const k of [-1,1])for(let j=0;j<3;j++){
   const a=.08*j;
   strand([[k*.02,2.45,.26],[k*(.13+a),2.32,.59],[k*(.32+a),2.12,.71-a*.42],
     [k*(.53+a),1.94,.56-a],[k*(.61+a),1.77,.46-a]],.17);
 }
 if(m.front==='side'||m.front==='comma'){
   const curl=m.front==='comma';
   for(let j=0;j<4;j++){
     const a=.072*j;
     strand([[-.35,2.35,.21],[-.21,2.40+a*.23,.52],[.04+a,2.22,.72-a*.37],
       [.24+a,2.01,.71-a*.3],[curl?.085+a:.54+a*.45,1.82+a*.42,curl?.73-a*.24:.51-a*.20]],.165);
   }
   strand([[-.23,2.41,.23],[-.42,2.17,.59],[-.62,1.87,.45],[-.69,1.72,.32]],.195);
 }
 if(m.back==='twins'){tiedTail(-1);tiedTail(1)}
 if(m.back==='pony')tiedTail(0);
 if(m.back==='wave')waves(.51);
 if(m.back==='silk'||m.back==='bob'){
   const bob=m.back==='bob';
   for(let j=-6;j<=6;j++){
     const a=j*.256,x=Math.sin(a),z=-Math.cos(a);
     lock('Back panel',[[.51*x,2.28,.51*z],[.77*x,1.83,.67*z],[.82*x,1.42,.70*z],
       [(bob?.83:.81)*x,bob?1.12:.83,.71*z],[(bob?.75:.88)*x,(bob?.88:.37)+.13*x*x,.68*z-.055]],bob?.18:.166,.38);
   }
 }
 for(const k of [-1,1]){
   const add=(path,r,tip)=>lock('Side lock',path.map(([x,y,z])=>[k*x,y,z]),r,tip);
   if(m.sides==='wisp')add([[.45,2.12,.35],[.65,1.91,.43],[.708,1.65,.41],[.67,1.37,.44]],.105);
   if(m.sides==='curl')add([[.51,2.12,.23],[.72,1.86,.38],[.8,1.48,.39],[.76,1.23,.45],[.58,1.18,.48]],.14);
   if(m.sides==='long')add([[.49,2.1,.37],[.69,1.83,.44],[.75,1.38,.43],[.71,1.07,.44],[.8,.71,.35]],.133);
   if(m.sides==='hime')for(let j=0;j<3;j++){
     const z=.48-j*.091,x=.677+j*.043;
     add([[.49,2.15,z-.15],[x,1.86,z],[x,1.49,z],[x,1.18,z-.04]],.111,.69);
   }
 }
}
