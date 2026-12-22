import {profile,build55} from './hair-studio.js?v=55.0';
import * as T from 'three';
import {capLock} from './hair-fit.js?v=53.0';
import {crossSection} from './faces.js?v=53.0';

export const chibiHair = {
  clayBob:'Sculpted bob', pixieTufts:'Tousled pixie', clayTwins:'High twin tails',
  clayPony:'High ponytail', clayBraids:'Twisted braids', clayBuns:'Double buns',
  coilCloud:'Coil cloud', clayWaves:'Soft center waves', clayQuiff:'Swept quiff',
  clayLocs:'Crown locs', clayShag:'Layered shag', clayLob:'Long blunt bangs'
};

export function addChibiHair(head, state, material, sphere) {
  const key=state.hair;
  // A tailored cap follows the head at the crown and extends past it for longer cuts.
  const profiles={
    clayBob:[1.75,1.04,.88,.64], pixieTufts:[1.97,1.52,.85,.28],
    clayTwins:[2.01,1.35,.86,.37], clayPony:[1.98,1.21,.86,.27],
    clayBraids:[2.04,1.39,.86,.44], clayBuns:[2.02,1.39,.86,.28],
    coilCloud:[1.90,1.21,.91,.58], clayWaves:[2.16,.75,.90,.52],
    clayQuiff:[2.10,1.47,.86,.14], clayLocs:[1.96,1.24,.86,.47],
    clayShag:[1.93,.97,.88,.43], clayLob:[1.78,.66,.87,.66]
  };
  const [fringe,hem,width,frontWidth]=state.hairMix?profile(state.hairMix):profiles[key];
  const theta=Math.PI-.01;
  const geometry=new T.SphereGeometry(1,96,42,0,Math.PI*2,0,theta);
  const p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const azimuth=Math.atan2(p.getX(i),p.getZ(i));
    const front=Math.cos(azimuth),side=Math.sin(azimuth);
    const taper=T.MathUtils.smoothstep(front,frontWidth-.21,frontWidth+.18);
    const fringeWave=.027*Math.cos(azimuth*9)+.016*Math.cos(azimuth*17);
    const edge=T.MathUtils.lerp(hem+.10*Math.abs(side),fringe+fringeWave,taper);
    const t=Math.acos(T.MathUtils.clamp(p.getY(i),-1,1))/theta;
    const a=t*Math.acos(T.MathUtils.clamp((edge-1.43)/1.1,-.98,.98));
    const y=1.43+1.105*Math.cos(a);
    const flare=(1-taper)*T.MathUtils.smoothstep(1.85-y,0,.73);
    const texture=.014*Math.cos(azimuth*15)+.007*Math.sin(azimuth*27);
    const radial=Math.sin(a)*(1+texture)+flare*(state.hairMix?({crop:.015,pony:.025,twins:.025,bob:.15,silk:.29,wave:.18}[state.hairMix.back]):.30);
    const shape=crossSection(state.face,Math.min(1,y-1.43),state.jaw,state);
    p.setXYZ(i,side*radial*Math.max(width,.79*shape+.045),y,front*radial*.766-.027);
  }
  geometry.computeVertexNormals();
  const cap=new T.Mesh(geometry,material);
  cap.name='Sculpted hair cap';
  head.add(cap);

  // Tapered curved sections create volume and end in closed tips.
  function lock(name,points,radius,end=.04){
    const curve=new T.CatmullRomCurve3(points.map(point=>new T.Vector3(...point)));
    const steps=22,sides=12;
    const g=new T.TubeGeometry(curve,steps,radius,sides,false);
    const attr=g.attributes.position,v=new T.Vector3();
    for(let row=0;row<=steps;row++){
      const t=row/steps,center=curve.getPointAt(t);
      const section=.02+Math.pow(Math.sin(Math.PI*t),.70)*(1-.37*t)+end*t;
      for(let col=0;col<=sides;col++){
        const i=row*(sides+1)+col;
        v.fromBufferAttribute(attr,i).sub(center).multiplyScalar(section).add(center);
        attr.setXYZ(i,v.x,v.y,v.z);
      }
    }
    capLock(g);
    const mesh=new T.Mesh(g,material);
    mesh.name=name;head.add(mesh);
  }
  const blob=(name,x,y,z,sx,sy,sz)=>sphere(head,name,material,x,y,z,sx,sy,sz);
  function bangs(sweep, drop) {
    for(let i=-2;i<=2;i++){
      const x=i*.22;
      lock('Sculpted fringe',[[x*.68,2.48,.13],[x*.88,2.34,.46],
        [x+sweep*.4,2.09,.73-.18*Math.abs(x)],[x+sweep,drop+.12*Math.abs(i),.72-.23*Math.abs(x)]],.25);
    }
  }
  function waves(length) {
    for(const side of [-1,1])for(let i=0;i<4;i++){
      const x=side*(.73+i*.040),z=.23-i*.145;
      lock('Wave',[[side*.08,2.51,-.10],[side*(.54+i*.056),2.32,z],
        [x,1.87,z+.12],[x*1.14,1.53,z+.06],[x*1.02,1.18,z+.11],
        [x*1.22,length,z+.04]],.22);
    }
  }
  function tiedTail(side) {
    const twin=side!==0;
    const x=side*.77,z=twin?-.13:-.66;
    blob('Gathered hair',x*.93,2.24,z-.07,.28,.23,.30);
    for(let i=-1;i<=1;i++){
      const dx=i*.13;
      lock('Tail section',[[x*.88+dx,2.25,z],[x*1.27+dx,2.33,z-.21],
        [x*(twin?1.51:1)+dx,1.94,z-.33],
        [x*(twin?1.54:1)+dx,1.51,z-.30],[x*1.6+dx+.08,(state.hairMix?(twin?.71:.56):1.13)+Math.abs(i)*.12,z-.18]],.31);
    }
  }

  if(state.hairMix)return build55(state.hairMix,{lock,blob,waves,tiedTail});
  switch(key){
    case 'clayBob': case 'clayLob': bangs(0,1.71); break;
    case 'pixieTufts': case 'clayShag':
      bangs(.12,1.79);
      for(let i=-2;i<=2;i++)lock('Crown tuft',[[i*.16,2.42,-.22],[i*.17,2.64,-.11],
        [i*.22-.17,2.70+.08*Math.cos(i*1.8),.09]],.25);
      if(key==='clayShag')waves(.76);
      break;
    case 'clayTwins': bangs(-.16,1.91); tiedTail(-1); tiedTail(1); break;
    case 'clayPony':
      for(let i=-2;i<=2;i++){
        const x=i*.21;
        lock('Swept back section',[[x,1.97+.04*Math.abs(i),.55],[x*.91,2.30,.56],
          [x*.73,2.51,.12],[x*.28,2.39,-.53]],.155);
      }
      tiedTail(0);
      break;
    case 'clayWaves': waves(.57); break;
    case 'clayBraids':
      bangs(.17,1.95);
      for(const side of [-1,1]){
        blob('Gathered braid',side*.70,1.67,.01,.22,.27,.22);
        for(let i=0;i<7;i++){
          const size=.174-i*.014;
          blob('Braid loop',side*(.76+.045*Math.sin(i*2.4)),1.52-i*.136,.06+i*.024,size,.176-i*.009,size*.90).rotation.z=.39*Math.cos(i*2.4);
        }
        lock('Braid end',[[side*.75,.70,.16],[side*.79,.63,.21],[side*.87,.46,.25]],.16,.01);
      }
      break;
    case 'clayBuns':
      bangs(.06,1.94);
      for(const side of [-1,1]){
        blob('Bun',side*.74,2.41,-.13,.34,.34,.33);
        for(let i=0;i<7;i++){
          const a=i*2*Math.PI/7;
          blob('Bun coil',side*.74+.217*Math.cos(a),2.41+.215*Math.sin(a),.026,.153,.155,.177);
        }
      }
      break;
    case 'coilCloud':
      for(let row=0;row<6;row++){
        const count=20-row*2;
        for(let i=0;i<count;i++){
          const angle=i*2*Math.PI/count+row*.53;
          const r=.83*Math.sqrt(1-((row-1)/5)**2);
          const y=1.63+row*.173+.065*Math.cos(i*1.8+row);
          const z=Math.cos(angle)*r*.87-.08;
          if(row<2&&z>.39)continue;
          const size=.175+.040*Math.cos(i*1.97+row)**2;
          blob('Curl coil',Math.sin(angle)*r,y,z,size,size*.96,size);
        }
      }
      break;
    case 'clayQuiff':
      for(let i=0;i<5;i++){
        const x=-.51+i*.19;
        lock('Quiff',[[x,2.01,.47],[x,2.33,.59],[x+.11,2.58,.40],[x+.33,2.58,.09],[x+.35,2.44,-.30]],.31);
      }
      break;
    case 'clayLocs':
      for(let i=0;i<15;i++){
        const a=i*2*Math.PI/15,side=Math.sin(a),front=Math.cos(a);
        const tip=1.24+.59*Math.max(front,0)+.105*Math.cos(i*3);
        lock('Crown loc',[[side*.19,2.52,front*.19],[side*.65,2.38,front*.58],
          [side*.86,1.98,front*.70],[side*.94+.08*Math.sin(i*2),tip,front*.71]],.18,.25);
      }
      break;
  }
}
