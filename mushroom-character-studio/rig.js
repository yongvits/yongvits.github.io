import {handClips802,bindFinger802,poseFinger802,animateFingers802} from './hand-style802.js?v=1.81';
import {glide} from './street60.js?v=60.0';
import {makeBend} from './bend56.js?v=56.0';
import {routines,mixName,sequence,perform,follow,cleanMix} from './choreo.js?v=53.2';
import {danceName,danceFrame} from './dance.js';
import {faceWeights,setFace,meshWeight} from './blend.js?v=1.82';
import {ground} from './ground.js?v=66.0';
import {gaits,gaitFrame} from './gait.js?v=52.15';
import {sportMotions,sportFrame} from './sport.js?v=53.2';
export {sportMotions};
import * as T from 'three';
import {extraPoses,gestureTimes,armGesture,bodyGesture} from './gestures.js?v=53.2';
export const poses=['A-pose','Custom IK','Relaxed','T-pose','Victory','Reach','Bow',...extraPoses];
export const motions={"Skate glide":2.16,Idle:3,Wave:2,...Object.fromEntries(Object.entries(gaits).map(([id,g])=>[id,g.time])),Dance:2.4,[mixName]:32,...Object.fromEntries(Object.keys(routines).map(k=>[k,4])),[danceName]:64,...gestureTimes,...sportMotions,...handClips802};

// Normalized targets in shoulder / hip space keep poses portable across builds.
function solveIK(base,mid,end,target,side,leg){
  if(!target)return;
  const a=mid.position.length(),b=end.position.length(),span=a+b;
  const axis=new T.Vector3().fromArray(target);
  if(leg)axis.y=Math.max(-1,axis.y);
  const d=T.MathUtils.clamp(axis.length(),leg?.42:.22,1)*span;
  if(axis.lengthSq()<1e-8)axis.set(0,-1,0);
  axis.normalize();
  const pole=leg?new T.Vector3(side*.1,0,1):new T.Vector3(side*.48,-.4,-1);
  pole.addScaledVector(axis,-pole.dot(axis));
  if(pole.lengthSq()<1e-6)pole.set(0,1,0).addScaledVector(axis,-axis.y);
  const u=(a*a+d*d-b*b)/(2*d);
  const first=axis.clone().multiplyScalar(u).addScaledVector(pole.normalize(),Math.sqrt(Math.max(0,a*a-u*u)));
  const second=axis.multiplyScalar(d).sub(first);
  base.quaternion.setFromUnitVectors(mid.position.clone().normalize(),first.normalize());
  const lower=new T.Quaternion().setFromUnitVectors(end.position.clone().normalize(),second.normalize());
  mid.quaternion.copy(base.quaternion).invert().multiply(lower);
  if(leg)end.quaternion.copy(lower).invert();
}
export function autoRig(root){
  root.updateMatrixWorld(true);
  const body=root.getObjectByName('Chibi body'),head=root.getObjectByName('Head assembly');
  const parts=[...body.children],bones=[],positions=[],bindings=new Map(),arms=[],legs=[],cuffLinks=new Map(),fingers802=[],fingerBindings802=new Map();
  const torso=new T.Box3().setFromObject(body.getObjectByName('Torso'));
  function joint(name,parent,pos){
    const bone=new T.Bone();
    bone.name=name;bone.position.copy(pos);
    if(parent)bone.position.sub(positions[bones.indexOf(parent)]);
    (parent||root).add(bone);bones.push(bone);positions.push(pos.clone());return bone;
  }
  const center=m=>m.getWorldPosition(new T.Vector3());
  const neck=center(body.getObjectByName('Neck'));
  const hipPos=neck.clone().multiplyScalar(.48);
  const hips=joint('Hips',null,hipPos),spine=joint('Spine',hips,hipPos.clone().lerp(neck,.3));
  const skull=joint('HeadBone',spine,neck);
  root.updateMatrixWorld(true);skull.attach(head);
  for(const side of ['L','R']){
    const sign=side==='L'?1:-1;
    const arm=body.getObjectByName('Arm.'+side),hand=body.getObjectByName('Hand.'+side);
    const leg=parts.find(m=>m.name==='Trouser leg'&&m.position.x*sign>0);
    const shoe=parts.find(m=>m.name==='Shoe'&&m.position.x*sign>0);
    const shoulder=center(arm),wrist=hand.userData.handWrist805?new T.Vector3().fromArray(hand.userData.handWrist805).applyMatrix4(body.matrixWorld):center(hand),ankle=center(shoe),thigh=ankle.clone();
    thigh.z=0;thigh.y=hipPos.y;ankle.z=0;
    // Rotate a skate from its ankle, not the center of the wheel/sole.
    const skate=Number.isFinite(shoe.userData.skateAnkle);
    const soleOriginY=ankle.y;
    if(skate)ankle.y+=shoe.userData.skateAnkle;
    else if(Number.isFinite(shoe.userData.footAnkle))ankle.y+=shoe.userData.footAnkle;
    const upper=joint('UpperArm_'+side,spine,shoulder);
    const lower=joint('Forearm_'+side,upper,shoulder.clone().lerp(wrist,.48));
    const palm=joint('Hand_'+side,lower,wrist);
    const femur=joint('Thigh_'+side,hips,thigh);
    const shin=joint('Shin_'+side,femur,thigh.clone().lerp(ankle,.5));
    const foot=joint('Foot_'+side,shin,ankle);
    arms.push({side:sign,arm:upper,elbow:lower,palm,handAlong805:hand.userData.handAlong805?new T.Vector3().fromArray(hand.userData.handAlong805):null,handNeutralRoll181:hand.userData.handNeutralRoll181||0});
    for(const mesh of parts){
      const f=mesh.userData.finger802;if(!f||f.side!==side)continue;
      let parent=palm;const chain=[];
      for(let k=0;k<3;k++){
        parent=joint('Finger_'+f.digit+'_'+side+'_'+(k+1),parent,new T.Vector3().fromArray(f.chain[k]).applyMatrix4(body.matrixWorld));
        chain.push(parent);
      }
      fingerBindings802.set(mesh,[bones.indexOf(palm),...chain.map(b=>bones.indexOf(b))]);
      fingers802.push({...f,bones:chain,axis:new T.Vector3().fromArray(f.axis),spread:new T.Vector3().fromArray(f.spread)});
    }
    // Support envelope in ankle space, including the toes and claws.
    const sole=new Map(),contact=new Map(),v=new T.Vector3();
    for(const piece of parts){
      if(piece!==shoe&&piece.userData.joint!==foot.name)continue;
      const pos=piece.geometry.attributes.position;
      for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i).applyMatrix4(piece.matrixWorld).sub(ankle);
        const key=Math.round(v.z*1000);
        if(!sole.has(key)||sole.get(key).y>v.y)sole.set(key,{y:v.y,z:v.z});
        if(skate&&piece.userData.skateSupport){
          const bin=Math.round(v.x*500)+','+Math.round(v.z*500);
          if(!contact.has(bin)||contact.get(bin).y>v.y)contact.set(bin,v.clone());
        }
      }
    }
    const cuffProfile=!skate&&shoe.userData.cuff73?{...shoe.userData.cuff73,baseY:soleOriginY,foot,shin}:null;
    // Use a continuous common skinning field for shoe collar and hidden calf.
    if(cuffProfile){
      cuffLinks.set(leg,cuffProfile);
      for(const item of parts){
        if(item.name==='Sock.'+side)cuffLinks.set(item,cuffProfile);
        if(item.userData.cuff73?.foot===foot.name)cuffLinks.set(item,cuffProfile);
      }
    }
    legs.push({side:sign,thigh:femur,shin,foot,sole:[...sole.values()],skate,contact:[...contact.values()],cuffProfile});
    bindings.set(arm,[upper,lower]);bindings.set(hand,[palm,palm]);
    for(const item of parts){
      const suffix=side==='L'?'.L':'.R';
      if(item.name==='Sock'+suffix)bindings.set(item,[shin,shin]);
      if(item.name==='Shorts'+suffix)bindings.set(item,[femur,shin]);
    }
    bindings.set(leg,[femur,shin]);bindings.set(shoe,[foot,foot]);
  }
  root.updateMatrixWorld(true);
  // Split each fan into a hinge and a flexible outer panel.
  const wings=[];
  for(const side of ['L','R']){
    const sign=side==='L'?1:-1;
    const feathers=parts.filter(m=>m.userData.joint==='Wing_'+side);
    if(!feathers.length)continue;
    const depth=Math.max(.46,torso.max.z+.105);
    const pivot=new T.Vector3(sign*.09,hipPos.y+(neck.y-hipPos.y)*.65,-depth);
    const hinge=joint('Wing_'+side,spine,pivot);
    const tip=joint('WingTip_'+side,hinge,pivot.clone().add(new T.Vector3(sign*.56,0,0)));
    for(const feather of feathers){
      feather.position.z=-depth/body.scale.z;
      feather.position.x+=sign*.045/body.scale.x;
      bindings.set(feather,[hinge,tip]);
    }
    // A padded base keeps the hinge connected even on slim torsos.
    const rootPad=new T.Mesh(new T.SphereGeometry(1,16,10),feathers[1].material);
    rootPad.name='Wing base '+side;
    rootPad.position.set(sign*.10/body.scale.x,pivot.y/body.scale.y,-depth*.68/body.scale.z);
    rootPad.scale.set(.144/body.scale.x,.195/body.scale.y,.42*depth/body.scale.z);
    body.add(rootPad);parts.push(rootPad);bindings.set(rootPad,[spine,spine]);
    wings.push({sign,hinge,tip,depth});
  }
  root.updateMatrixWorld(true);
  // Chain pivots follow each tail's actual centerline after costume scaling.
  const secondary=[];
  const tails=new Map();
  for(const m of parts){
    const id=m.userData.joint;
    if(!id?.startsWith('Tail_')||m.name==='Horn')continue;
    const [,key,index]=id.split('_');
    if(!tails.has(key))tails.set(key,[]);
    tails.get(key)[+index]=center(m);
  }
  for(const [key,points] of tails){
    let parent=hips;
    points.forEach((point,i)=>{
      parent=joint('Tail_'+key+'_'+i,parent,point);
      secondary.push({bone:parent,type:'tail',delay:i/points.length*1.9+key*.32,scale:1/points.length});
    });
  }
  const tongue=parts.find(m=>m.userData.joint==='Tongue');
  const mouthY=tongue&&center(tongue).y;
  if(tongue)secondary.push({bone:joint('Tongue',hips,center(tongue)),type:'tongue'});
  const hairBindings=new Map();
  const atHead=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(head.matrixWorld);
  const headLocal=head.matrixWorld.clone().invert();
  for(const side of [-1,1]){
    const id=side>0?'Ear_L':'Ear_R';
    const ears=head.children.filter(m=>m.userData.joint===id);
    if(!ears.length)continue;
    const ear=joint(id,skull,atHead(side*.60,2.1,.08));
    secondary.push({bone:ear,type:'ear',side});
    for(const m of ears){parts.push(m);bindings.set(m,[ear,ear]);}
  }
  // Hair skinning uses the actual head-local mesh, not a single bounding-box
  // center for the entire hairstyle. Independent L/R chains and a central back
  // chain keep two braids from swinging as one rigid piece.
  const hairGain=(root.userData.hairSway??50)/50, hairChains=new Map();
  function chain(key,x,y,z,span,side,short=false){
    if(hairChains.has(key))return hairChains.get(key);
    const bone=joint('Hair_'+key,skull,atHead(x,y,z));
    const tip=short?null:joint('HairTip_'+key,bone,atHead(x,y-span,z));
    const entry={bone,tip,top:y,span};
    secondary.push({bone,type:'hair',side,delay:.32,short});
    if(tip)secondary.push({bone:tip,type:'hair',side,delay:1.12,short});
    hairChains.set(key,entry);return entry;
  }
  for(const m of [...head.children]){
    if(!m.userData.hairPart&&!m.userData.hairRig752)continue;
    const pos=m.geometry.attributes.position,box=new T.Box3(),v=new T.Vector3(),local=new T.Matrix4().multiplyMatrices(headLocal,m.matrixWorld);
    for(let i=0;i<pos.count;i++)box.expandByPoint(v.fromBufferAttribute(pos,i).applyMatrix4(local));
    const braided=/braid/i.test(m.name)||m.userData.braid;
    const tied=/ponytail|pigtail|tail section|bubble pony/i.test(m.name)||['twin','high','low'].includes(m.userData.hairTie752);
    const long=m.userData.hairPart||m.userData.hairRig752==='length';
    if(!long){
      const crown=chain('Crown',0,2.17,0,.45,0,true);
      hairBindings.set(m,{crown,box});parts.push(m);continue;
    }
    const top=braided?Math.min(1.85,box.max.y-.07):tied?2.16:1.70;
    const span=Math.max(.31,Math.min(.85,(top-box.min.y)*.48));
    const sideX=braided?.72:.68;
    const sideZ=braided?.24:tied?-.42:-.05;
    const prefix=braided?'Braid':tied?'Tie':'Loose';
    const left=chain(prefix+'L',sideX,top,sideZ,span,1);
    const right=chain(prefix+'R',-sideX,top,sideZ,span,-1);
    const back=chain(prefix+'Back',0,top,-.66,span,0);
    hairBindings.set(m,{left,right,back,box,braided,tied});parts.push(m);
  }
  // Bind only after all accessory joints have their world-space rest transforms.
  root.updateMatrixWorld(true);
  const tubes=new Map();
  for(const [key,points] of tails){
    const nodes=parts.filter(m=>m.userData.joint?.startsWith('Tail_'+key+'_')&&m.name==='Cat tail');
    if(!nodes.length)continue;
    const curve=new T.CatmullRomCurve3(points);
    const radius=new T.Box3().setFromObject(nodes[0]).getSize(new T.Vector3()).x*.50;
    const tube=new T.TubeGeometry(curve,64,radius,14,false);
    const chain=nodes.map(m=>bones.findIndex(b=>b.name===m.userData.joint));
    const split=Math.round(curve.getLengths(64)[54]/curve.getLength()*64)*14*6;
    for(const [start,end,mat] of [[0,split,nodes[0].material],[split,tube.index.count,nodes.at(-1).material]]){
      const g=tube.clone();g.setIndex(Array.from(tube.index.array.slice(start,end)));
      const mesh=new T.Mesh(g,mat);mesh.name='Nekomata tail '+key;
      parts.push(mesh);tubes.set(mesh,{chain,curve});
    }
    tube.dispose();
    for(const m of nodes.slice(1,-1)){parts.splice(parts.indexOf(m),1);m.geometry.dispose();}
  }
  const bends=[
    ...arms.map(({arm,elbow})=>makeBend(arm,elbow,.43,joint,bones,positions)),
    ...legs.map(({thigh,shin})=>makeBend(thigh,shin,.54,joint,bones,positions))
  ];
  const helpers=bends.flatMap(b=>b.helpers);
  function roundJoints(){for(const bend of bends)bend.update()}
  const bagBone=parts.some(m=>m.userData.bagPart)?joint('BagSwing',spine,neck.clone().lerp(hipPos,.19)):spine;
  const hemBone=joint('HemFront',hips,hipPos);
  root.updateMatrixWorld(true);
  const skeleton=new T.Skeleton(bones);
  for(const mesh of parts){
    if(mesh.parent===head)head.remove(mesh);
    const lock=hairBindings.get(mesh),tube=tubes.get(mesh);
    const g=mesh.geometry;g.applyMatrix4(mesh.matrixWorld);
    const finger802=fingerBindings802.get(mesh);
    const linked=!bindings.has(mesh)&&mesh.userData.joint&&bones.find(b=>b.name===mesh.userData.joint);
    const boot=mesh.userData.ankleBlend,cuffLink=cuffLinks.get(mesh);
    const strapArm=arms.find(arm=>arm.side===mesh.userData.bagShoulder)?.arm;
    const [a,b]=boot?[bones.find(x=>x.name===boot.foot),bones.find(x=>x.name===boot.shin)]:linked?[linked,linked]:bindings.get(mesh)||(mesh.userData.bagPart?[bagBone,strapArm||bagBone]:[hips,spine]);
    const ia=bones.indexOf(a),ib=bones.indexOf(b),p=g.attributes.position;
    const bend=bends.find(h=>h.upper===a&&h.lower===b);
    // Pin the concealed waist to the pelvis and fade into the upper leg.
    const limb=legs.find(l=>l.thigh===a&&l.shin===b);
    const pelvis=bones.indexOf(hips);
    const ankle=limb?bones.indexOf(limb.foot):-1;
    const indices=new Uint16Array(p.count*4),weights=new Float32Array(p.count*4);
    const vector=positions[ib].clone().sub(positions[ia]),point=new T.Vector3();
    for(let i=0;i<p.count;i++){
      if(finger802){bindFinger802(g.attributes.uv.getY(i),finger802,indices,weights,i);continue;}
      if(tube){
        const {chain,curve}=tube;
        const f=curve.getUtoTmapping(g.attributes.uv.getX(i))*(chain.length-1);
        const j=Math.min(chain.length-2,Math.floor(f));
        indices[i*4]=chain[j];indices[i*4+1]=chain[j+1];
        weights[i*4]=1-(f-j);weights[i*4+1]=f-j;
        continue;
      }
      if(lock){
        const q=point.fromBufferAttribute(p,i).applyMatrix4(headLocal);
        const assign=(slot,bone,w)=>{indices[i*4+slot]=bones.indexOf(bone);weights[i*4+slot]=w;};
        if(lock.crown){
          // Scalp and hairline remain fixed; the raised crown moves only a little.
          const weight=.65*T.MathUtils.smoothstep(q.y,2.12,2.55);
          assign(0,skull,1-weight);assign(1,lock.crown.bone,weight);
        }else{
          const chain=q.x>=0?lock.left:lock.right,back=lock.back;
          const side=lock.braided?T.MathUtils.smoothstep(Math.abs(q.x),.07,.30):T.MathUtils.smoothstep(Math.abs(q.x),.12,.60);
          let distance=chain.top-q.y;
          if(lock.tied&&!lock.braided){
            // Upper tie releases at the rear only; front fringe stays anchored.
            distance*=T.MathUtils.smoothstep(-q.z,.21,.70)*.85+.15;
          }
          const base=T.MathUtils.smoothstep(distance,.02,chain.span*.83);
          const end=T.MathUtils.smoothstep(distance,chain.span*.86,chain.span*1.8);
          // Blend both sides continuously through the back. Root attachment is
          // never influenced by a tip; each separate braid has its own chain.
          if(base>.999){
            assign(0,chain.bone,side*(1-end));assign(1,chain.tip,side*end);
            assign(2,back.bone,(1-side)*(1-end));assign(3,back.tip,(1-side)*end);
          }else{
            assign(0,skull,1-base);assign(1,chain.bone,base*side);
            assign(2,back.bone,base*(1-side));
          }
        }
        continue;
      }
      if(mesh.userData.bagPart&&!strapArm){
        indices[i*4]=ia;
        weights[i*4]=1;
        continue;
      }
      if(strapArm){
        // Keep the strap ends on the bag and let only the shoulder contact follow the sleeve.
        const shoulder=positions[ib];
        const contact=point.fromBufferAttribute(p,i);
        const distance=Math.hypot(contact.x-shoulder.x,contact.y-shoulder.y,contact.z*.85);
        const along=g.attributes.uv.getX(i);
        const anchorFalloff=T.MathUtils.smoothstep(Math.min(along,1-along),.05,.21);
        const weight=.46*anchorFalloff*(1-T.MathUtils.smoothstep(distance,.085,.255));
        indices[i*4]=ia;indices[i*4+1]=ib;
        weights[i*4]=1-weight;weights[i*4+1]=weight;
        continue;
      }
      const t=ia===ib?0:point.fromBufferAttribute(p,i).sub(positions[ia]).dot(vector)/vector.lengthSq();
      if(cuffLink&&(!limb||t>=1.54)){
        const y=p.getY(i)-cuffLink.baseY;
        const v=T.MathUtils.smoothstep(y,cuffLink.start,cuffLink.end);
        // Toe and sole stay rigid. The front of the tongue may flex where
        // it rises toward the cuff, and the top rim locks onto the shin.
        const front=T.MathUtils.smoothstep(p.getZ(i),cuffLink.zStart,cuffLink.zEnd);
        const w=v*(1-front);
        indices[i*4]=bones.indexOf(cuffLink.foot);
        indices[i*4+1]=bones.indexOf(cuffLink.shin);
        weights[i*4]=1-w;weights[i*4+1]=w;
        continue;
      }
      if(limb&&t<.43){
        const follow=T.MathUtils.smoothstep(t,-.235,.43);
        indices[i*4]=pelvis;indices[i*4+1]=ia;
        weights[i*4]=1-follow;weights[i*4+1]=follow;
        continue;
      }
      if(limb&&t>1.68&&mesh.name==='Trouser leg'){
        const follow=T.MathUtils.smoothstep(t,1.68,2);
        indices[i*4]=ib;indices[i*4+1]=ankle;
        weights[i*4]=1-follow;weights[i*4+1]=follow;
        continue;
      }
      if(bend){bend.bind(t,i,indices,weights);continue}
      const w=boot?T.MathUtils.smoothstep(p.getY(i)-positions[ia].y,.079*boot.scale,.172*boot.scale):tongue&&a===hips&&b===spine?T.MathUtils.smoothstep(p.getY(i),mouthY+.038,neck.y-.18):T.MathUtils.smoothstep(t,-.10,1.50);
      indices[i*4]=ia;indices[i*4+1]=ib;weights[i*4]=1-w;weights[i*4+1]=w;
      if(a===hips&&b===spine){
        const [bottom,waist]=body.userData.hem;
        const h=p.getY(i),x=p.getX(i);
        const hemFalloff=1-T.MathUtils.smoothstep(h,bottom,waist);
        const blend=T.MathUtils.smoothstep(x,-.48*torso.max.x,.48*torso.max.x);
        const front=T.MathUtils.smoothstep(p.getZ(i),0,.16);
        const outer=(2*blend-1)**2;
        const amount=hemFalloff*(.10+.12*outer)*(1-.82*front);
        const flare=hemFalloff*.72*front;
        const thigh=legs[x>=0?0:1].thigh;
        const sideFollow=amount*T.MathUtils.smoothstep(Math.abs(x),0,.32*torso.max.x);
        const remaining=1-sideFollow-flare;
        indices[i*4+2]=bones.indexOf(thigh);
        indices[i*4+3]=bones.indexOf(hemBone);
        weights[i*4]=(1-w)*remaining;
        weights[i*4+1]=w*remaining;
        weights[i*4+2]=sideFollow;
        weights[i*4+3]=flare;
      }
    }
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
    g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
    const skin=new T.SkinnedMesh(g,mesh.material);skin.name=mesh.name;
    for(const key of ['editKey','split','hairRig752','hairPart','softHair75'])if(mesh.userData[key])skin.userData[key]=mesh.userData[key];
    skin.frustumCulled=false;
    root.add(skin);skin.bind(skeleton,new T.Matrix4());
  }
  root.remove(body);
  const zAxis=new T.Vector3(0,0,1),turn=new T.Quaternion(),initial=new T.Quaternion();
  const wrist=new T.Vector3(),jointPoint=new T.Vector3();
  function keepArmsClear({side,arm,elbow,palm},armClearance){
    if(!armClearance)return 0;
    initial.copy(arm.quaternion);
    if(body.userData.sleeveRadius)armClearance=Math.max(armClearance,30);
    const padding=(body.userData.sleeveRadius||.035)+armClearance*.0018;
    const width=torso.max.x+padding,depth=torso.max.z+padding;
    const steps=Math.ceil(armClearance/2);
    const blocked=point=>point.y+positions[1].y>torso.min.y-.05&&point.y+positions[1].y<torso.max.y
      &&Math.hypot(point.x/width,point.z/depth)<1;
    let correction=0;
    for(let i=0;i<=steps;i++){
      correction=Math.min(armClearance,i*2);
      arm.quaternion.copy(initial).premultiply(turn.setFromAxisAngle(zAxis,side*Math.min(armClearance,i*2)*Math.PI/180));
      jointPoint.copy(elbow.position).applyQuaternion(arm.quaternion).add(arm.position);
      wrist.copy(palm.position).applyQuaternion(elbow.quaternion).applyQuaternion(arm.quaternion).add(jointPoint);
      if(!blocked(jointPoint)&&!blocked(wrist)&&!blocked(wrist.lerp(jointPoint,.5))&&!blocked(jointPoint.lerp(arm.position,.25)))break;
    }
    arm.quaternion.copy(initial);return correction;
  }
  // Limit rearward joint travel in spine space, preserving bone lengths.
  function clearWings({arm,elbow,palm},depth){
    const upper=elbow.position.clone().applyQuaternion(arm.quaternion);
    const lower=palm.position.clone().applyQuaternion(elbow.quaternion).applyQuaternion(arm.quaternion);
    function redirect(v,room){
      if(v.z>=-room*.54)return v;
      const z=-room*(.54+.46*Math.tanh((-v.z/room-.54)/.46));
      const radius=Math.sqrt(Math.max(0,v.lengthSq()-z*z));
      const scale=radius/Math.max(.00001,Math.hypot(v.x,v.y));
      return new T.Vector3(v.x*scale,v.y*scale,z);
    }
    const room=depth-.29;
    const up=redirect(upper,room*.77);
    const low=redirect(lower,Math.max(.025,room+up.z));
    const global=arm.quaternion.clone().multiply(elbow.quaternion);
    const delta=(a,b)=>new T.Quaternion().setFromUnitVectors(a.clone().normalize(),b.clone().normalize());
    arm.quaternion.premultiply(delta(upper,up));
    elbow.quaternion.copy(arm.quaternion).invert().multiply(delta(lower,low)).multiply(global);
  }
  const faceMeshes=head.children.filter(m=>m.morphTargetInfluences?.length);
  const updateFace=(s,time,duration)=>setFace(faceMeshes,faceWeights(s,time,duration));
  function clip(name,{mix,tempo=100,stride=100,targets={},armClearance=12,armSpread=0,leftArm=0,rightArm=0,bakeFace=true,handPoseL=root.userData.handPose802?.L,handPoseR=root.userData.handPose802?.R}={}){
    const gait=gaits[name]&&{...gaits[name],reach:gaits[name].reach*stride/100};
    const sport=Object.hasOwn(sportMotions,name);
    const legLength=legs[0].shin.position.length()+legs[0].foot.position.length();
    const settings53=cleanMix(mix),list=sequence(name,settings53),drives=[];
    const longDance=name===danceName;
    const duration=list?list.length*480/settings53.bpm:longDance?6400/tempo:gait?gait.time*100/tempo:motions[name]||1,steps=list?list.length*144:longDance?2048:motions[name]?Math.max(120,Math.ceil(duration*90/4)*4):1;
    const shifts=helpers.map(()=>[]);
    const corrections=new Map(arms.map(({arm})=>[arm,[]]));
    const times=[],rotations=bones.map(()=>[]),offsets=[];
    let correction=0;
    for(let i=0;i<=steps;i++){
      const phase=2*Math.PI*i/steps,s=Math.sin(phase),c=Math.cos(phase);
      times.push(i*duration/steps);
      for(const bone of bones)bone.rotation.set(0,0,0);
      hips.position.copy(hipPos);
      for(const {side:k,arm,elbow} of arms){
        let angle=10;
        if(name==='A-pose'||name==='Custom IK')angle=40;
        if(name==='T-pose')angle=90;
        if(name==='Victory')angle=142;
        if(name==='Reach'&&k===1)angle=108;
        if(name==='Wave'&&k===1){angle=103;elbow.rotation.z=1.0+.39*Math.sin(phase*2);}
        if(Object.hasOwn(handClips802,name)&&k===1){angle=97;arm.rotation.x=-.10;elbow.rotation.z=.64+.035*Math.sin(phase);}
        if(name==='Dance'){angle=87+k*44*s;elbow.rotation.z=k*(.45+.32*c);}
        const adjustment=armGesture(name,k,phase);
        if(adjustment){
          const [spread,swing,elbowSpread,elbowBend]=adjustment;
          angle=spread;
          arm.rotation.x=swing;
          elbow.rotation.z=elbowSpread;
          elbow.rotation.x=elbowBend;
        }
        arm.rotation.z=k*(angle-40)*Math.PI/180;
      }
      if(gait)gaitFrame(root,gait,phase,hips,spine,skull);
      if(name==='Bow')spine.rotation.x=.54;
      if(name==='Idle'){spine.rotation.z=.028*s;skull.rotation.y=.12*s;hips.position.y+=.012*s;}
      if(name==='Wave')skull.rotation.z=-.08+.035*s;
      if(name==='Dance'){spine.rotation.z=.18*s;hips.position.x=.11*s;hips.position.y+=.055*s*s;skull.rotation.y=.25*c;}
      bodyGesture(name,phase,hips,spine,skull,legs);
      const move=list?perform(list,phase,arms,hips,spine,skull,legLength,stride):null;
      const sportFeet=name==='Skate glide'?glide(phase,arms,hips,spine,skull,legLength):move?move.feet:longDance?danceFrame(phase,arms,hips,spine,skull,legLength,stride):sport?sportFrame(name,phase,arms,hips,spine,skull,legLength):null;
      ground(legs,hips,hipPos,gait,name,phase,sportFeet);
      if(move?.yaw)hips.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),move.yaw));
      if(move||longDance)drives.push((hips.position.x-hipPos.x)/legLength+.52*spine.rotation.z+.27*spine.rotation.y+.06*(move?.yaw||0));
      if(name==='Custom IK'){
        for(const {side,arm,elbow,palm} of arms)solveIK(arm,elbow,palm,targets[palm.name],side,false);
        for(const {side,thigh,shin,foot} of legs)solveIK(thigh,shin,foot,targets[foot.name],side,true);
      }

      const forward=Math.hypot(...legs.map(({thigh})=>Math.max(0,-thigh.rotation.x)));
      // Softly limit the bend so it slows down as the knee reaches its peak.
      const response=gaits[name]?.flight?1.24:.78;
      hemBone.rotation.x=-1.48*Math.tanh(response*forward/1.48);
      if(name==='Zombie walk'){
        skull.rotation.z=.19+.085*s;
        for(const {arm,elbow,side} of arms){
          arm.rotation.set(-1.46+.11*side*s+.14*side,0,-side*.36);
          elbow.rotation.set(.16+.09*c,0,0);
        }
      }
      if(motions[name]){
        const power=name==='Idle'?.24:/run|hop|dance/i.test(name)?1:gaits[name]?.72:.52;
        for(const {bone,type,delay=0,side=0,scale,short} of secondary){
          const sway=Math.sin((longDance?phase*32:phase)-delay)*power;
          const bounce=Math.sin(phase*(longDance?128:gaits[name]?2:1)-delay-.5)*power;
          if(type==='tail')bone.rotation.set(.19*bounce*scale,.36*sway*scale,.14*sway*scale);
          if(type==='hair'){
            // Baked secondary motion: phase lag increases down each chain.
            // Small crown response, softer longer tails, separate side phases.
            const strength=short?.20:delay>.5?.64:.82;
            const offset=side*.42+delay;
            const swing=Math.sin(phase*(longDance?64:gaits[name]?2:1)-offset);
            const roll=Math.sin(phase*(longDance?32:1)-offset-.62);
            const headPitch=skull.rotation.x+spine.rotation.x*.45;
            const headRoll=skull.rotation.z+spine.rotation.z*.65;
            bone.rotation.set((.14*swing*power-.25*headPitch)*hairGain*strength,
              .036*roll*power*hairGain*strength,
              (.105*roll*power+side*.044*swing*power-.27*headRoll)*hairGain*strength);
          }
          if(type==='ear')bone.rotation.set(.058*bounce,0,side*.095*bounce);
          if(type==='tongue')bone.rotation.set(-.045+.061*bounce,0,.135*sway);
        }
      }
      for(const {sign,hinge,tip} of wings){
        const moving=!!motions[name],beat=phase*(longDance?64:gaits[name]?2:1);
        const amp=gaits[name]?.145:name==='Hop'?.24:name==='Idle'?.045:.095;
        hinge.rotation.y=sign*(.40+(moving?amp*Math.sin(beat):0));
        hinge.rotation.z=sign*(moving?.085*Math.cos(beat):.04);
        tip.rotation.y=sign*(.16+(moving?amp*.7*Math.sin(beat-.65):0));
        tip.rotation.z=sign*(moving?.07*Math.cos(beat-.65):0);
      }
      if(name!=='Custom IK'&&name!=='A-pose'&&name!=='T-pose'){
        for(const limb of arms){
          const spread=armSpread+(limb.side>0?leftArm:rightArm);if(spread){
            turn.setFromAxisAngle(zAxis,limb.side*spread*Math.PI/180);
            limb.arm.quaternion.premultiply(turn);
          }
          if(wings.length)clearWings(limb,wings[0].depth);
          corrections.get(limb.arm).push(keepArmsClear(limb,armClearance));
        }
      }
      // Neutral wrist is anatomical; rotate only gesture hands to present the
      // palm to the camera on a wave or held-up finger pose.
      for(const limb of arms){
        if(!limb.handAlong805)continue;
        const show=name==='Victory'||limb.side===1&&(name==='Wave'||Object.hasOwn(handClips802,name)||name==='Reach');
        if(show)limb.palm.quaternion.multiply(new T.Quaternion().setFromAxisAngle(limb.handAlong805,-limb.side*(Math.PI*.5+limb.handNeutralRoll181)));
      }
      animateFingers802(fingers802,name,phase,{L:handPoseL,R:handPoseR});
      roundJoints();
      helpers.forEach((b,j)=>shifts[j].push(...b.position.toArray()));
      bones.forEach((b,j)=>rotations[j].push(...b.quaternion.toArray()));
      offsets.push(...hips.position.toArray());
    }
    // Ease clearance over adjacent frames on both sides of the loop.
    // A raised-cosine envelope never reduces the required separation.
    for(const {arm,side} of arms){
      const samples=corrections.get(arm);
      if(!samples.length||!armClearance)continue;
      const keys=rotations[bones.indexOf(arm)],q=new T.Quaternion();
      const radius=steps===1?1:Math.ceil(.115*steps/duration);
      const envelope=samples.slice(0,steps).map((_,i)=>{
        let peak=0;
        for(let j=-radius;j<=radius;j++)peak=Math.max(peak,samples[(i+j+steps)%steps]);
        return peak;
      });
      for(let i=0;i<=steps;i++){
        let angle=0;
        for(let j=-radius;j<=radius;j++)
          angle+=envelope[(i+j+steps)%steps]*(.5+.5*Math.cos(Math.PI*j/radius))/radius;
        turn.setFromAxisAngle(zAxis,side*angle*Math.PI/180);
        q.fromArray(keys,4*i).premultiply(turn).toArray(keys,4*i);
      }
    }
    if(drives.length&&settings53.spring){
      const gain=settings53.spring/100;
      const lag=(bone,rate,angle)=>{
        const response=follow(drives,duration/steps,rate),values=rotations[bones.indexOf(bone)];
        const rot=new T.Quaternion(),delta=new T.Quaternion();
        for(let i=0;i<=steps;i++){
          delta.setFromAxisAngle(zAxis,response[i]*gain*angle);
          rot.fromArray(values,4*i).multiply(delta).toArray(values,4*i);
        }
      };
      lag(hemBone,19,.55);
      if(bagBone!==spine)lag(bagBone,15,.58);
      for(const part of secondary)if(part.type==='hair')lag(part.bone,part.delay>.5?11:17,hairGain*(part.short?.09:part.delay>.5?.48:.30));
    }
    const tracks=bones.map((b,i)=>new T.QuaternionKeyframeTrack(b.name+'.quaternion',times,rotations[i]));
    helpers.forEach((b,i)=>tracks.push(new T.VectorKeyframeTrack(b.name+'.position',times,shifts[i])));
    tracks.push(new T.VectorKeyframeTrack('Hips.position',times,offsets));
    bones.forEach(b=>b.rotation.set(0,0,0));hips.position.copy(hipPos);roundJoints();
    // Repeat whole strides to avoid blinking once per foot cycle.
    const cycles=Math.max(1,Math.round(3.6/duration)),length=cycles*duration;
    for(const track of tracks){
      const size=track.getValueSize(),keys=[],values=[];
      for(let i=0;i<cycles;i++){
        for(let j=i?1:0;j<track.times.length;j++){
          keys.push(i*duration+track.times[j]);
          values.push(...track.values.subarray(j*size,(j+1)*size));
        }
      }
      track.times=new Float32Array(keys);track.values=new Float32Array(values);
    }
    if(bakeFace){
      const settings=root.userData.faceWeights;
      const frames=Math.ceil(length*45);
      const samples=Array.from({length:frames+1},(_,i)=>length*i/frames);
      const weights=samples.map(t=>faceWeights(settings,t,length));
      updateFace(settings,0,length);
      for(const mesh of faceMeshes){
        const keys=Object.keys(mesh.morphTargetDictionary);
        const values=weights.flatMap(w=>keys.map(k=>meshWeight(mesh,k,w)));
        tracks.push(new T.NumberKeyframeTrack(mesh.name+'.morphTargetInfluences',samples,values));
      }
    }
    const result=new T.AnimationClip(name,length,tracks);result.strideTime=duration;return result;
  }
  return {clip,skeleton,updateFace,roundJoints,fingers802,
    liveFingerPose802(side,pose,amount=1){
      for(const f of fingers802)if(f.side===side)poseFinger802(f,pose,amount);
    }
  };
}

