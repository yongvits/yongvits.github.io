import {dressState805,holidaySilhouette805,holidayBody805,holidayBeard806,holidayNose806,holidaySantaBeard806,isHolidayNose806} from './christmas805.js?v=80.6';
import {bottomConstruction802} from './garment-details802.js?v=80.2';
import {handStyles802} from './hand-style802.js?v=1.81';
import {softenHair795} from './cute-finish795.js?v=80.0';
import {hairAdjustDefaults791,adjustHair791} from './hair-adjust791.js?v=79.1';
import {earDefaults79,earProfiles79,earTransform79,sculptEar79,adjustEarMesh79} from './ears79.js?v=79.0';
import {makeTears772} from './tears772.js?v=77.2';
import {irisDefaults77} from './iris77.js?v=77.0';
import {prepareAO75,applyAO75} from './ao75.js?v=75.2';
import {hairLOD75} from './lod75.js?v=75.0';
import {softHair75} from './soft-hair75.js?v=1.84';
import {softSpecs75,isSoft75} from './hair-specs75.js?v=75.0';
import {scalpTexture75,legacyScalp75} from './scalp75.js?v=80.5';
import {featherCuts,featherHair74} from './hair74.js?v=1.84';
import {volumeMouths,volumeLipRig,volumeLipNormals} from './face70.js?v=77.2';
import {styled,wheels} from './street60.js?v=66.0';
import {shoeOverrides809} from './shoe-colors809.js';
import {originalFoot} from './foot58.js?v=1.80';
import {sleeveProfile,seat,thickness} from './limbs57.js?v=57.0';
import {refineArm} from './bend56.js?v=56.0';
import {lipStroke} from './lips55.js?v=55.0';
import {headwear,carry} from './accessories.js?v=80.6';
import {sculpt} from './sculpture.js?v=1.84';
import {makeFootwear,cuffY,shoeFit808} from './footwear.js?v=1.80';
import {addLashes} from './lashes.js?v=77.1';
import {controls,mouthRig,gazeInk,browRig} from './blend.js?v=1.82';
import {dressSpirit} from './yokai.js?v=80.6';
import {suit} from './kaiju.js?v=80.6';
import {inkMesh} from './ink.js?v=59.0';
import {beard} from './beard.js?v=80.6';
import {expressions,headSize,skinBlush} from './retro.js?v=clean-skin-1';
import {collection,sleeves,costumeWeave} from './fabric.js?v=80.5';
import {separates,catalog,tailoring,themes,skirts,trouserCuts,pantsAllowed} from './wardrobe.js?v=80.6';
import {faceScale,crossSection} from './faces.js?v=53.0';
import * as T from 'three';

import {drawEye,drawNose,drawSpot,drawBrow,noseRelief} from './features.js?v=1.83';
import {addHaircut,fringe} from './hairstyles.js?v=1.84';
import {fitHairMesh,closeHairline,thickenHairSheet} from './hair-fit.js?v=53.0';
import {chibiHair,addChibiHair} from './chibi-hair.js?v=55.0';
import {drawGlasses} from './glasses.js';
import {dimensions,vertical,bodyHeightScale} from './shaping.js?v=53.0';
  function mark(parent,start,key){
    for(const part of parent.children.slice(start))part.traverse(m=>{if(m.isMesh)m.userData.editKey=key|| (m.userData.bagPart?'bag':'chain')});
  }

export const defaults = {holidayParts806:true,handStyle:'round',handPoseL:'Auto',handPoseR:'Auto',gloveTint:'#f3e6d2',softDetails795:false,...hairAdjustDefaults791,...earDefaults79,...irisDefaults77,hairFinish77:'classic',hairGroove77:50,hairShadow807:30,shoeSize808:100,shoeColors809:{},fabricFinish77:'classic',fabricDetail77:0,stitch77:0,ao75:false,aoAmount75:55,armTop:50,armEnd:50,legTop:50,legEnd:50,pupilColor:'#2b232a',mouthInteriorColor:'#efa9ba',lipFullness:50,lipDepth:50,pupilSize:50,shineX:50,shineY:50,mood:'Base',moodPower:85,naturalEyes:true,hatSize:85,hatLift:50,hatShift:50,hatDepth:50,hatTilt:50,hat:'none',bag:'none',chain:'none',hatTint:'#365b50',bagTint:'#903d44',hairTip:'#e1a34f',ombre:0,blendStart:50,strandDetail:50,handSize:25,footSize:25,volume:25,earStyle:'none',earTint:'#e9ad45',hairVolume:50,crownHeight:50,hairLength:50,lashStyle:'auto',lashLength:50,lashWeight:50,browSize:50,browAngle:50,browX:50,browGap:50,...Object.fromEntries(Object.keys(controls).map(k=>[k,0])),yokaiBody:50,yokaiArms:50,yokaiLegs:50,armLength:50,monsterBody:50,monsterArms:50,monsterLegs:50,expression:'Custom',blush:'off',proportion:'Super Chibi',build:'classic',shoulders:50,waist:50,hips:50,depth:50,legs:50,torso:50,eyeAngle:50,browY:50,mouthY:50,noseY:50,noseDepth:100,noseType:'button',frames:'off',frameColor:'#312d39',facialHair:'off', face:'oval',eyeShape:'almond',pupil:'round',spacing:50,eyeY:50,brows:'soft',mouth:'smile',mouthWidth:50,mole:'off',moleSize:50,moleX:50,moleY:50,freckles:'off',height:50,width:50,headSize:50,footwear:'classic',outfit:'tee',shirt:'#5f78be',pants:'#525363',armReach:50,bodyMass:50,forehead:50,templeWidth:50,cheekWidth:50,chinWidth:50,jaw:50, nose:50, eyes:50, hair:'sweep', skin:'#df9d77', iris:'#382b28', hairColor:'#342a38' };
const tau = 2*Math.PI;
const clamp = (x,min,max)=>Math.max(min,Math.min(max,x));
const material = color => new T.MeshStandardMaterial({color,roughness:0.72,side:T.DoubleSide});
function sphere(parent,name,mat,x,y,z,sx,sy,sz) {
  const m = new T.Mesh(new T.SphereGeometry(1,32,24),mat);
  m.name=name; m.position.set(x,y,z); m.scale.set(sx,sy,sz); parent.add(m); return m;
}
function stroke(parent,name,mat,points,radius,polygon=false) {
  const vectors=points.map(p=>new T.Vector3(...p));
  const curve=polygon?new T.CurvePath():new T.CatmullRomCurve3(vectors);
  if(polygon)for(let i=1;i<vectors.length;i++)curve.add(new T.LineCurve3(vectors[i-1],vectors[i]));
  const mouth=name==='Mouth'||name.startsWith('Ink_');
  const mesh=new T.Mesh(mouth?lipStroke(curve,radius,Math.max(48,points.length-1)):
    new T.TubeGeometry(curve,Math.max(24,points.length-1),radius,8,false),mat);
  mesh.name=name; parent.add(mesh); return mesh;
}
function scalp(parent,mat,state) {
  // A partial sphere retains both triangles in each face at the open hem.
  const theta=Math.PI-.01;
  const g=new T.SphereGeometry(1,96,48,0,tau,0,theta),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const az=Math.atan2(x,z);
    const cropped=['thaiJuk','thaiKlae','thaiMahat'].includes(state.hair);
    const end=Object.hasOwn(fringe,state.hair)?1.57-(state.hair==="heartPart"||state.hair==="commaPair"||state.hair==="wingPart"?.933:.77)*Math.cos(az):cropped?.96-.22*Math.cos(az):1.72-0.64*Math.cos(az)+0.11*Math.sin(2*az);
    const a=Math.acos(clamp(y,-1,1))*end/theta;
    const height=1.46+1.02*Math.cos(a),faceY=clamp(height-1.43,-1,1);
    const faceRadius=.79*Math.sqrt(1-faceY*faceY)*crossSection(state.face,faceY,state.jaw,state);
    const radius=Math.max(.83*Math.sin(a),faceRadius+.019*Math.sin(a));
    p.setXYZ(i,radius*Math.sin(az),height,.73*Math.sin(a)*Math.cos(az)-.04);
  }
  g.computeVertexNormals();
  const m=new T.Mesh(g,mat); m.name='Hair cap'; parent.add(m);
}
export function character(state) {
  state=dressState805(styled(state));
  state={...state,blush:state.blushOverride??state.blush};
  state.expression='Custom';
  const mix=separates(state.outfit)&&state.bottom&&state.bottom!=='auto';
  if(!mix)delete state.bottomColor;
  state.skirtCut=mix?(['pleat','flare','midi'].includes(state.bottom)?state.bottom:null):skirts.includes(state.outfit)?'pleat':null;
  if(mix)state.trouserCut=state.bottom;
  if(!separates(state.outfit))state.outer='off';
  const root=new T.Group(); root.name='Mushroom Character';
  const skin=material(state.skin),hair=material(state.hairColor), iris=material(state.iris);
  const dark=material('#2b232a'),pupilInk=state.pupilColor&&state.pupilColor!=='#2b232a'?material(state.pupilColor):dark,white=material('#fff4e5'), jersey=material('#5f78be'), collar=material('#465c97');
  const body=new T.Group();root.add(body);body.name='Chibi body';
  const cloth=material(state.shirt),pants=material(state.bottomColor||state.pants),shoe=material('#423a48');
  const d=dimensions(state);
  const y=h=>vertical(h,d);
  body.scale.set(.85+state.width*.003,bodyHeightScale(state),.94+state.width*.0012);
  function turned(name,mat,profile,depth){
    // Keep enough rings for flexion even where a high cuff cuts the profile short.
    if(name==='Trouser leg'||name.startsWith('Shorts.')){
      const rings=[profile[0]];
      for(let i=1;i<profile.length;i++){
        const [r0,y0]=profile[i-1], [r1,y1]=profile[i];
        const steps=Math.max(1,Math.ceil((y1-y0)*body.scale.y/.021));
        for(let j=1;j<=steps;j++)rings.push([r0+(r1-r0)*j/steps,y0+(y1-y0)*j/steps]);
      }
      profile=rings;
    }
    const geometry=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),40);
    const mesh=new T.Mesh(geometry,mat);
    mesh.name=name;mesh.scale.z=depth;body.add(mesh);return mesh;
  }
  if(state.outfit in themes.Kaiju)suit(body,state,d,y,turned,sphere,material);else{
  const id=state.outfit, capsule=id in collection;
  const loose=state.outfit in themes['Street ’90s']||capsule;
  const special=id in themes.Yokai;
  const cropped=['fieldTee','marina','orchard','pe','relay','court','baseball','tee','dress','sailor','bakery','sushi','takoyaki','udon','overall'].includes(id);
  const tailored=!special&&!capsule;
  const coat=['commute','scarf','cargo'].includes(id);
  const rib=['club29','alpine','workshop'].includes(id)||tailored&&!cropped&&id!=='printTee';
  const sports=state.outfit in themes['PE & sports'];
  const shortLegs=!mix&&['pe','relay'].includes(state.outfit);
  const jacket=state.outer==='jacket';
  const sleeveMat=jacket?material(state.outerColor||'#28364d'):state.sleeveColor?material(state.sleeveColor):['varsity','vest','relay','club29'].includes(state.outfit)?material('#f5ead4'):cloth;
  const dress=state.outfit==='dress'||id==='orchard',hem=dress?.52:['commute','scarf'].includes(state.outfit)?.56:.71;
  const hip=(dress?.46:.374)*d.hip,waist=(loose?.395:.335)*d.waist,shoulder=(loose?.36:.315)*d.shoulder;
  const rings=[[0,hem],[hip*.96,hem],[hip,hem+.012],[hip,hem+.036],
    [hip*.6+waist*.4,.84],[waist,.99],[waist*.48+shoulder*.52,1.17],
    [shoulder,1.29],[shoulder*.95,1.335],[shoulder*.74,1.378],[.123,1.405],[0,1.405]];
  if(tailored){
    const boxy=loose||sports||id in themes.Custom||id==='tee';
    const bottom=(dress?.512:coat?.458:boxy?(rib?.358:.395):skirts.includes(id)?.36:.381)*d.hip;
    const middle=(dress?.316:boxy?.388:coat?.359:.326)*d.waist;
    rings.splice(0,7,[0,hem],[bottom*.965,hem],[bottom,hem+.013],[bottom,hem+.039],
      [bottom*(boxy&&rib?1.086:.984),hem+.057],[(bottom+middle)*.5,.832],[middle,.935],
      [middle*1.024,1.044],[shoulder*1.094,1.19]);
  }
  if(capsule){
    const bottom=dress?.52*d.hip:rib?.351*d.hip:.4*d.hip;
    rings.splice(0,7,[0,hem],[bottom*.97,hem],[bottom,hem+.012],[bottom,hem+.052],
      [rib?bottom*1.103:bottom*.966,hem+.073],[dress?.342*d.waist:waist,.907],
      [dress?.33*d.waist:waist*1.021,1.038],[shoulder*1.063,1.198]);
    if(dress)rings.splice(5,0,[.443*d.hip,.729]);
  }
  holidaySilhouette805(rings,id);
  turned('Torso',cloth,rings.map(([r,h])=>[r,y(h)]),.72*d.depth);
  const gearStart=body.children.length;
  if(!special)carry(body,state,rings,y,d.depth,material,sphere,stroke);
  mark(body,gearStart);
  tailoring(body,state,rings,y,d.depth,turned,material);
  holidayBody805(body,state,rings,y,d.depth,material);
  sphere(body,'Neck',skin,0,y(1.412),0,.126*Math.min(1,headSize(state)*2),.083*d.torso,.12*Math.min(1,headSize(state)*2));
  const sizing=state.labBody===true;
  const feet=75+state.footSize,width=state.width,shoeScale=clamp(Number.isFinite(state.shoeSize808)?state.shoeSize808/100:1,.85,1.45);
  const spread=(sizing?Math.max(0,(width-50)*.00086,(feet-100)*.0009):0)+Math.max(0,shoeScale-1)*.065;
  const baseHip=spread+.14*(.8+.2*d.hip),legRadius=(loose?.124:.085)*(.85+.15*d.hip);
  const {x:sx,y:sy,z:sz}=body.scale,baseFootScale=clamp(d.legs*sy/1.46,.86,1.14)*(sizing&&state.footwear!=='classic'?Math.min(1.36,feet/100):1);
  const simple=sizing&&!special;
  const bulk=(75+state.volume)/100;
  const legSize=legRadius*.93*bulk;
  // Share clearance between stance and radius for extreme width combinations.
  const limit=Math.max(baseHip,.48*hip*d.depth**.25);
  const fit=r=>r<=limit*.92?r:limit*(.92+.08*Math.tanh((r/limit-.92)/.08));
  const legTop=fit(legSize*thickness(state,'legTop')),legEnd=fit(legSize*thickness(state,'legEnd'));
  const actualAnkle=simple?legEnd:legRadius*.89;
  const fitted=shoeFit808(state.footwear,baseFootScale,shoeScale,actualAnkle,sx,sz);
  const maxCuffHeight=state.footwear==='tallboot'?Math.max(.72,y(.56)*sy/(.068+cuffY(state.footwear))):Infinity;
  const footScale=Math.min(fitted.scale,maxCuffHeight),sole=.068*footScale;
  const classicExtra=sizing&&state.footwear==='classic'?feet/100:1;
  const hipCentre=Math.max(simple?Math.max(baseHip,legTop+.004,legEnd+.004):baseHip,fitted.stance*classicExtra);
  const taper808=clamp(.97-Math.max(0,actualAnkle*sx-.081)*2,.72,.94);
  const legWidth=h=>T.MathUtils.lerp(legEnd,legTop,T.MathUtils.clamp((h-sole/sy)/(y(.67)-sole/sy),0,1));
  const cut=(mix||pantsAllowed(state.outfit))?trouserCuts[state.trouserCut]?.[1]:undefined;
  if(simple&&!state.skirtCut&&!dress){
    seat(body,pants,y,hipCentre,shortLegs?.139:cut?legTop*1.11:legTop);
  }
  for(const side of [-1,1]){
    let legProfile=[[0,.07],[.80,.07],[.84,.12],[.87,.29],[.88,.32],[.89,.35],[.90,.38],[.91,.41],[.94,.45],[1.1,.67],[1.08,.77],[0,.77]]
      .map(([r,h])=>[r*legRadius,h===.07?sole/sy:Math.max(y(h),sole/sy+.019)]);
    if(simple){
      const ankle=sole/sy;
      legProfile=[[0,ankle],[legEnd*.60,ankle],[legEnd*taper808,ankle+.015/sy],
        [legWidth(ankle+.043/sy)*.95,ankle+.043/sy],[legTop,y(.67)],[legTop*.96,y(.705)],
        [legTop*.76,y(.739)],[legTop*.39,y(.76)],[0,y(.77)]];
    }
    // End each hem just inside its actual cuff; no hidden full-length cylinder
    // runs through the boot. Taper the two concealed rings for gait clearance.
    const cuff=cuffY(state.footwear);
    if(cuff){
      const top=(sole+cuff*footScale)/sy;
      const legacyHidden=top-(state.footwear==='tallboot'?.045:.067)*footScale/sy;
      // Concealed calf overlaps the real ankle, not merely the top edge of
      // the high shoe. Keep the previous skate construction untouched.
      const hidden=!state.skates60&&cuff>=.10?Math.min(legacyHidden,(sole+.044*footScale)/sy):legacyHidden;
      const original=legProfile;
      const blendTop=Math.min(top+.070/sy,y(.66));
      const above=original.filter(([,h])=>h>blendTop);
      const expected=simple?legWidth(top):above[0]?.[0]??legRadius;
      const taper=state.footwear==='tallboot'?.70:.58;
      // Rounded narrow ankle at the collar and a two-stage calf transition.
      legProfile=[[0,hidden],[expected*taper,hidden],
        [expected*taper808*.78,top-.009/sy],[expected*taper808,top+.014/sy],
        [expected*.96,Math.max(top+.018/sy,blendTop)],...above];
    }
    // An inset hem and the exposed calf share the same rings and knee weights.
    const hemY=cut?y(.69)-cut*(y(.69)-sole/sy):0;
    const visibleCut=cut&&hemY>(sole+(cuff||0)*footScale+.018)/sy;
    if(visibleCut){
      const r=simple?legWidth(hemY)/.87:legRadius,wide=simple?legWidth(hemY)*1.11:Math.min(1.33*r,hipCentre*.93);
      legProfile=legProfile.filter(([,h])=>h<hemY-.012);
      legProfile.push([r*.87,hemY-.002],[r*.87,hemY],[wide*.94,hemY+.001],
        [wide,hemY+.006],[wide,hemY+.024],[wide*.96,hemY+.029],
        [simple?legTop*1.11:wide*.99,y(.68)],[simple?legTop*.87:wide,y(.77)],[0,y(.77)]);
    }
    const leg=turned('Trouser leg',!cut&&(shortLegs||state.skirtCut)?skin:pants,legProfile,1.06);
    if(!cut&&(shortLegs||state.skirtCut))leg.userData.editKey='legs';
    if(visibleCut){
      const pos=leg.geometry.attributes.position,colors=[];
      // Color the skinned calf itself so socks follow the knee through every pose.
      const sockLevel=({ankle:.145,crew:.24,high:.34})[state.socks]||0;
      // Socks should remain visible above a high-top on short body presets.
      const aboveCuff=cuff&&sockLevel?(sole+cuff*footScale+.023+sockLevel*.12)/sy:0;
      const sockTop=state.footwear==='groveHigh'?0:Math.min(hemY,Math.max(y(sockLevel),aboveCuff));
      leg.userData.split=Array.from({length:pos.count/41},(_,i)=>pos.getY(i)>=hemY?'bottom':pos.getY(i)<sockTop?'socks':'legs');
      const sock=new T.Color(state.sockColor||'#f7eddb');
      for(let i=0;i<pos.count;i++){
        const h=pos.getY(i);
        colors.push(...(h>=hemY+.0005?pants.color:h<sockTop?sock:skin.color).toArray());
      }
      leg.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      leg.material=material('#ffffff');leg.material.vertexColors=true;
    }
    leg.position.x=side*hipCentre;
    if(!cut&&(shortLegs||state.skirtCut)){
      if(!cuff&&(!mix||state.socks&&state.socks!=='off')){const sock=turned('Sock'+(side>0?'.L':'.R'),material(mix?state.sockColor||'#f7eddb':'#f7eddb'),[[.078,.065],[.088,.29],[.089,.30],[0,.30]].map(([r,h])=>[simple&&r?legWidth(y(h))*1.055:Math.max(r,r?legRadius*.98:0),h===.065?sole/sy:y(h*(mix?({ankle:.46,crew:.8,high:1.13}[state.socks]||1):1))]),1.12);
      sock.position.x=side*hipCentre;}
      if(shortLegs){
        const shorts=turned('Shorts'+(side>0?'.L':'.R'),pants,[[0,.43],[.132,.43],[.139,.72],[0,.74]].map(([r,h])=>[r,y(h)]),1.19);
        shorts.position.x=side*hipCentre;
      }
    }
    if(state.footwear==='groveHigh'&&state.socks&&state.socks!=='off'&&(visibleCut||shortLegs||state.skirtCut)){
      const cuffBase=sole+.172*footScale;
      const toeClearance=sole+.226*footScale;
      const topLimit=Math.min(visibleCut?hemY*sy:y(shortLegs?.43:.39)*sy,y(.41)*sy);
      const height={ankle:.036,crew:.114,high:.166}[state.socks]*footScale;
      const top=Math.min(toeClearance+height,topLimit-.008);
      if(top>toeClearance+.012){
        const bottom=cuffBase/sy,cuffTop=top/sy;
        const radiusAt=h=>{
          const i=legProfile.findIndex(([,level])=>level>=h);
          if(i<1)return h<=legProfile[0][1]?legProfile[0][0]:legProfile.at(-1)[0];
          const [r0,h0]=legProfile[i-1],[r1,h1]=legProfile[i];
          return T.MathUtils.lerp(r0,r1,(h-h0)/(h1-h0));
        };
        const stripeWidth=Math.min(.009/sy,(cuffTop-toeClearance/sy)*.23);
        const cuffRows=Array.from({length:28},(_,i)=>bottom+(cuffTop-bottom)*i/27);
        const sockMat=material('#ffffff');sockMat.vertexColors=true;sockMat.roughness=.94;
        const shell=turned('Sock'+(side>0?'.L':'.R'),sockMat,
          cuffRows.map(h=>{
            const blend=T.MathUtils.smoothstep(h,bottom,bottom+.045/sy);
            const tucked=Math.min(radiusAt(h),legRadius*.62);
            return [T.MathUtils.lerp(tucked,radiusAt(h)+.0045/sx,blend),h];
          }).concat([[Math.max(.001,radiusAt(cuffTop)-.002),cuffTop]]),1.06);
        shell.position.x=side*hipCentre;
        const pos=shell.geometry.attributes.position,colors=[];
        const yarn=new T.Color(state.sockColor||'#f2f4ff'),stripe=new T.Color(state.sockStripe||'#ce573b'),color=new T.Color();
        for(let i=0;i<pos.count;i++){
          const h=pos.getY(i),dy=cuffTop-h;
          const band=dy>stripeWidth*1.8&&dy<stripeWidth*4.0;
          const angle=Math.atan2(pos.getX(i),pos.getZ(i)/1.06);
          color.copy(band?stripe:yarn).multiplyScalar(.90+.10*(1+Math.cos(24*angle))*.5);
          colors.push(color.r,color.g,color.b);
        }
        shell.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      }
    }
    const shoeStart=body.children.length;
    if(!makeFootwear(body,state,side,hipCentre,footScale,sole,actualAnkle,fitted.width)){
      const shoeEdit809=shoeOverrides809(state,'classic');
      const mat=shoeEdit809.upper?material(shoeEdit809.upper):sports||loose?material('#f3e6d2'):shoe;
      originalFoot(body,mat,side*hipCentre,footScale*(sizing?feet/100:1),simple?legEnd:legRadius*.8,shoeEdit809.sole);
    }
    const start=new T.Vector3(side*shoulder*.86,y(1.316),0);
    if(state.skates60)wheels(body,side*hipCentre,shoeStart);
    mark(body,shoeStart,'footwear');
    const suffix=side>0?'.L':'.R';
    const angle=40*Math.PI/180;
    const baseLength=(y(1.316)-y(.68))*body.scale.y;
    const worldLength=baseLength*(state.outfit in themes.Yokai ? .6+state.armLength*.008 : .8+.004*(state.armReach??50));
    const end=start.clone().add(new T.Vector3(side*Math.sin(angle)*worldLength/body.scale.x,-Math.cos(angle)*worldLength/body.scale.y,.012));
    const axis=end.clone().sub(start),len=worldLength,f=clamp(baseLength/.929,.84,1.17),r=(loose?.114:tailored?.101:.082)*f;
    const arm=turned('Arm'+suffix,sleeveMat,[[0,0],[r*.71,.015*len],[r,.075*len],[r,.33*len],
      [r*.94,.46*len],[r*.93,.5*len],[r*.92,.54*len],[r*.85,.79*len],[r*.80,.98*len],[r*.74,len],[0,len]],1.04);
    if(!simple&&(jacket||state.outfit==='printLong'||rib)){
      // Slightly loose jersey with a tapered ribbed cuff, continuous across the elbow.
      const sleeve=[[0,0],[.89,.018],[1.18,.08],[1.2,.26],[1.15,.38],[1.13,.46],[1.13,.50],[1.11,.55],[1.12,.72],[1.08,.87],[.98,.91],[.82,.92],[.82,.99],[.72,1],[0,1]];
      arm.geometry.dispose();
      arm.geometry=new T.LatheGeometry(sleeve.map(([w,h])=>new T.Vector2(w*r,h*len)),40);
      const rgb=[],cuff=state.accentColor?new T.Color(state.accentColor):sleeveMat.color.clone().multiplyScalar(.81);
      for(let i=0;i<arm.geometry.attributes.position.count;i++)rgb.push(...(i%sleeve.length<11?sleeveMat.color:cuff).toArray());
      arm.geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      arm.material=material('#ffffff');arm.material.vertexColors=true;
    }
    if(!simple&&!jacket&&(state.outfit==='printTee'||cropped)){
      const sleeve=[[0,0],[.89,.018],[1.14,.075],[1.14,.31],[1.18,.355],[1.16,.37],[.79,.37],[.78,.51],[.74,.81],[.72,.98],[0,1]];
      arm.geometry.dispose();
      arm.geometry=new T.LatheGeometry(sleeve.map(([w,h])=>new T.Vector2(w*r,h*len)),40);
      const rgb=[];
      for(let i=0;i<arm.geometry.attributes.position.count;i++)rgb.push(...(i%sleeve.length<=5?sleeveMat:skin).color.toArray());
      arm.geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      arm.material=material('#ffffff');arm.material.vertexColors=true;
    }
    if(simple){
      arm.geometry.dispose();
      arm.geometry=sleeveProfile(state,len,r,!jacket&&(cropped||id==='printTee'),rib||jacket||id==='printLong');
    }
    if(!(id in themes.Yokai)){
      sleeves(arm,{...state,...(jacket?{fabric:'cotton'}:{}),accentColor:state.accentColor||catalog[id][3]},len,sleeveMat,!jacket&&(cropped||id==='printTee'),rib||jacket||id==='printLong');
    }
    refineArm(arm,len);
    if(!jacket&&(cropped||id==='printTee')){
      const p=arm.geometry.attributes.position;
      arm.userData.split=Array.from({length:p.count/41},(_,i)=>p.getY(i)>len*.371?'armReach':'outfit');
    }
    arm.position.copy(start);arm.scale.z=1;
    arm.geometry.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.clone().multiply(body.scale).normalize())).scale(1/sx,1/sy,1/sz);
    const palm=end.clone().addScaledVector(axis,.040);
    sphere(body,'Hand'+suffix,skin,palm.x,palm.y,palm.z,.078*f/sx,.08*f/sy,.074*f/sz);
  }
  }
  const neckHeight=y(1.45);
  const clearance=(state.outfit in themes.Kaiju?.119:state.outfit in themes.Yokai?.052:0);
  if(clearance)body.getObjectByName("Neck").scale.y+=clearance/body.scale.y;
  const skull=new T.Group();root.add(skull);skull.name='Head assembly';
  const size=headSize(state);
  const [faceX,faceY]=faceScale(state.face);
  // Keep the front silhouette and carry hair, glasses and ink with the profile.
  const depthRatio=1+.72*(faceY/.70-1);
  skull.scale.set(size*faceX,size*faceY,size*depthRatio);
  skull.position.y=clearance+neckHeight*body.scale.y-.49*skull.scale.y;
  // Keep feature geometry in the original round-chibi design space.
  const [refX,refY]=faceScale('dumpling');
  const fx=refX/faceX,fy=refY/faceY,fz=(1+.72*(refY/.70-1))/depthRatio;
  const relief=(x,y)=>fz*noseRelief(x/fx,1.43+(y-1.43)/fy,state);
  function fitFeatures(parts){
    if(fx===1&&fy===1)return;
    for(const m of parts){
      const g=m.geometry;
      m.updateMatrix();
      const inv=m.matrix.clone().invert(),v=new T.Vector3();
      for(const attr of [g.attributes.position,...(g.morphAttributes.position||[])]){
        for(let i=0;i<attr.count;i++){
          const {x,y,z}=v.fromBufferAttribute(attr,i).applyMatrix4(m.matrix);
          const X=x*fx,Y=1.43+(y-1.43)*fy;
          v.set(X,Y,faceDepth(X,Y)+(z-faceDepth(x,y))*fz).applyMatrix4(inv);
          attr.setXYZ(i,v.x,v.y,v.z);
        }
      }
      g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
    }
  }
  const head=sphere(skull,'Head',skin,0,1.43,0,.79,1,.70);
  head.geometry.dispose();head.geometry=new T.SphereGeometry(1,96,72);
  const p=head.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), y=p.getY(i);
    p.setX(i,x*crossSection(state.face,y,state.jaw,state));
    if(p.getZ(i)>0)p.setZ(i,p.getZ(i)+relief(p.getX(i)*.79,1.43+y)/.70);
  }
  const puff=p.clone();puff.name='Puff';
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const falloff=Math.exp(-((y+.30)**2)/.042)*T.MathUtils.smoothstep(Math.abs(x),.56,.87);
    puff.setX(i,x*(1+.125*falloff));
  }
  head.geometry.morphAttributes.position=[puff];head.updateMorphTargets();
  head.geometry.computeVertexNormals();
  // UVs require duplicate vertices along the sphere seam. Share their normals
  // so the seam remains invisible after deforming the silhouette.
  const normals=head.geometry.attributes.normal;
  const seamNormal=new T.Vector3();
  const columns=97,rows=73;
  for(let row=0;row<rows;row++){
    const first=row*columns,last=first+columns-1;
    if(row===0||row===rows-1){
      for(let i=first;i<=last;i++)normals.setXYZ(i,0,row===0?1:-1,0);
    }else{
      seamNormal.set(normals.getX(first)+normals.getX(last),
        normals.getY(first)+normals.getY(last),normals.getZ(first)+normals.getZ(last)).normalize();
      for(const end of [first,last])normals.setXYZ(end,seamNormal.x,seamNormal.y,seamNormal.z);
    }
  }

  if(state.blush==='flush'||state.blush==='oval'){
    const base=skin.color, tint=new T.Color(state.softDetails795?'#ef8f99':'#e57779'), blended=new T.Color();
    const colors=new Float32Array(p.count*3);
    const soft=state.blush==='flush';
    for(let i=0;i<p.count;i++){
      const x=Math.abs(p.getX(i)*.79)-.416,y=p.getY(i)+.228;
      const radius=(x/(soft?(state.softDetails795?.142:.127):.096))**2+(y/(soft?(state.softDetails795?.096:.086):.050))**2;
      const weight=soft?(state.softDetails795?.56:.44)*Math.exp(-2*radius):.55*(1-T.MathUtils.smoothstep(radius,.48,1.30));
      const front=T.MathUtils.smoothstep(p.getZ(i),.18,.5);
      blended.copy(base).lerp(tint,weight*front).toArray(colors,i*3);
    }
    head.geometry.setAttribute('color',new T.BufferAttribute(colors,3));
    head.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,side:T.DoubleSide});
  }
  const textureStart=skull.children.length;
  inkMesh(state,'texture',1,skull,faceDepth,stroke,material);
  mark(skull,textureStart,'texture');
  const eyeBounds=[];
  const freckleCount=state.freckles==='off'?0:state.freckles==='many'?8:3;
  const freckleInk=freckleCount?material(new T.Color(state.skin).lerp(new T.Color('#73452f'),.48)):null;
  for(const side of [-1,1]){
    const firstEyeMesh=skull.children.length;
    if(!inkMesh(state,'eyeShape',side,skull,faceDepth,stroke,material))drawEye(skull,{...state,catchlight77:state.softDetails795&&(!state.catchlight77||state.catchlight77==='Classic')?'Double':state.catchlight77,eyeShape:(side>0?state.eyeL:state.eyeR)||state.eyeShape},side,faceDepth,dark,white,iris,pupilInk);
    const lashStart=skull.children.length;
    addLashes(skull,skull.children.slice(firstEyeMesh),state,side,faceDepth,dark);
    const eyeBox=new T.Box3();
    for(const eye of skull.children.slice(firstEyeMesh)){
      eye.userData.liveEyeSide=side;
      if(eye.name.startsWith('Ink_'))gazeInk(eye,faceDepth);
      eye.geometry.computeBoundingBox();
      eyeBox.union(eye.geometry.boundingBox);
    }
    fitFeatures(skull.children.slice(firstEyeMesh));mark(skull,firstEyeMesh,'eyeShape');mark(skull,lashStart,'lashStyle');
    eyeBounds.push(new T.Box3().setFromPoints([eyeBox.min,eyeBox.max].map(v=>new T.Vector3(v.x*fx,1.43+(v.y-1.43)*fy,v.z))));
    const blush=state.blush;
    const cheekX=side*.416,cheekY=Math.min(1.202,eyeBox.min.y-.054);
    // Fold the overlays to a point at rest. They follow the curved face during a reaction.
    function overlay(key,color,x,y,w,h){
      drawSpot(skull,key+(side>0?'_L':'_R'),material(color),faceDepth,x,y,w,h);
      const mesh=skull.children.at(-1),g=mesh.geometry,a=g.attributes.position,b=a.clone();
      b.name=key;
      for(let i=0;i<a.count;i++){
        b.setZ(i,b.getZ(i)+.008);
        a.setXYZ(i,x,y,faceDepth(x,y)+.005);
      }
      g.morphAttributes.position=[b];mesh.updateMorphTargets();
      fitFeatures([mesh]);
    }
    overlay('Rosy','#ef8781',cheekX,cheekY,.106,.045);
    const tearParts=makeTears772(skull,faceDepth,side*(.29+(state.spacing-50)*.00155+.05),eyeBox.min.y-.045,side);
    fitFeatures(tearParts);tearParts.forEach(volumeLipNormals);
    if(blush==='marks'){
      const tint=material(new T.Color(state.skin).lerp(new T.Color('#bf625e'),.71));
      for(let i=-1;i<=1;i++){
        const x=cheekX+i*.042;
        const points=[[x-.014,cheekY-.023],[x+.013,cheekY+.024]]
          .map(([x,y])=>[x,y,faceDepth(x,y)+.007]);
        stroke(skull,'Blush hatching',tint,points,.008);
      }
    }
    if(state.expression==='Cry'){
      const x=side*.32;
      stroke(skull,'Tear',material('#90cef3'),[1.44,1.36,1.27,1.16].map(h=>[x,h,faceDepth(x,h)+.018]),.023);
    }
    const earStart=skull.children.length;
    const widthAt=(y,z)=>.79*Math.sqrt(Math.max(.19,1-(y-1.43)**2-(z/.70)**2))*crossSection(state.face,y-1.43,state.jaw,state);
    const earFit=earTransform79(state,side,widthAt);
    if(earFit.profile===earProfiles79.classic){
      const ear=sphere(skull,'Ear',skin,side*.775,1.37,-.03,.151,.205,.125);ear.rotation.z=-side*.19;
      sphere(skull,'Inner ear',material('#b97361'),side*.827,1.37,.066,.066,.108,.032);
    }else skull.add(sculptEar79(earFit.profile,side,state.skin));
    if(earFit.customized)for(const m of skull.children.slice(earStart))adjustEarMesh79(m,earFit.matrix);
    mark(skull,earStart,'earShape79');
    const jewelryStart=skull.children.length;
    if(state.earStyle && state.earStyle!=='none'){
      const {x,y,z}=earFit.anchor,metal=material(state.earTint),cream=material('#fff6de');
      const bead=(dx,dy,r,m=metal,dz=0)=>sphere(skull,'Earring',m,x+dx,y+dy,z+dz,r,r,r);
      bead(0,0,.033,state.earStyle==='pearl'?cream:metal);
      if(state.earStyle==='ring'){
        const hoop=new T.Mesh(new T.TorusGeometry(.079,.015,10,40),metal);
        hoop.name='Hoop';hoop.position.set(x,y-.079,z);skull.add(hoop);
      }
      if(state.earStyle==='flower')for(let i=0;i<6;i++)bead(.044*Math.cos(i*Math.PI/3),.044*Math.sin(i*Math.PI/3),.026,cream,-.01);
      if(['double','bar','sparkle'].includes(state.earStyle)){
        stroke(skull,'Chain',metal,[[x,y,z],[x,y-.07,z],[x,y-.14,z]],.008);
        if(state.earStyle==='double'){bead(0,-.065,.028);bead(0,-.15,.048,cream)}
        if(state.earStyle==='bar')sphere(skull,'Pendant',metal,x,y-.138,z,.024,.089,.024);
        if(state.earStyle==='sparkle'){
          const shape=new T.Shape();
          for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.034:.074;shape[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a))}
          shape.closePath();
          const star=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.016,bevelThickness:.004,bevelSize:.004,bevelSegments:2}),metal);
          star.geometry.setIndex(Array.from({length:star.geometry.attributes.position.count},(_,i)=>i));star.name='Star pendant';star.position.set(x,y-.164,z);skull.add(star);
        }
      }
    }
    mark(skull,jewelryStart,'earStyle');
    const firstBrow=skull.children.length;
    if(!inkMesh(state,'brows',side,skull,faceDepth,stroke,material,eyeBox.max.y))drawBrow(skull,state,side,faceDepth,state.browColor?material(state.browColor):hair,eyeBox);
    const patches=skull.children.slice(firstBrow);
    const bounds=new T.Box3();
    for(const part of patches){part.geometry.computeBoundingBox();bounds.union(part.geometry.boundingBox)}
    const pivot=bounds.getCenter(new T.Vector3()),factor=.4+.012*state.browSize;
    const rotation=side*(state.browAngle-50)*Math.PI/200;
    const shift=(state.browX-50)*.002+side*(state.browGap-50)*.002;
    const points=[];
    let low=Infinity,high=-Infinity,left=Infinity,right=-Infinity;
    for(const part of patches){
      const pos=part.geometry.attributes.position;
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),h=pos.getY(i),dx=(x-pivot.x)*factor,dy=(h-pivot.y)*factor;
        const X=pivot.x+shift+dx*Math.cos(rotation)-dy*Math.sin(rotation);
        const Y=pivot.y+dy*Math.cos(rotation)+dx*Math.sin(rotation);
        low=Math.min(low,Y);high=Math.max(high,Y);left=Math.min(left,side*X);right=Math.max(right,side*X);
        points.push([pos,i,X,Y,pos.getZ(i)-faceDepth(x,h)]);
      }
    }
    const lift=Math.max(0,eyeBox.max.y+.014-low);
    const move=side*(Math.max(0,.014-left)-Math.max(0,right-.644));
    for(const [p,i,x,h,z] of points)p.setXYZ(i,x+move,h+lift,faceDepth(x+move,h+lift)+z);
    for(const part of patches){part.geometry.computeVertexNormals();part.geometry.computeBoundingBox()}

    browRig(patches,side,faceDepth);
    fitFeatures(patches);mark(skull,firstBrow,'brows');
    for(let j=0;j<freckleCount;j++){
      const y=Math.min(1.247,eyeBox.min.y-.044)+.015*Math.sin(j*2)-.037*Math.floor(j/4);
      const width=.79*crossSection(state.face,y-1.43,state.jaw,state)*Math.sqrt(1-(y-1.43)**2);
      const x=side*Math.min(width*.78,.315+(j%4)*.044);
      drawSpot(skull,'Freckle',freckleInk,faceDepth,x,y,.013,.011);
    }
  }
  const noseStart=skull.children.length;
  if(isHolidayNose806(state.noseType))holidayNose806(skull,state,material,faceDepth);else if(inkMesh(state,'noseType',1,skull,faceDepth,stroke,material)){}else if(['bead','pebble','triangle','snub','bridge'].includes(state.noseType)){
    const width=state.noseType==='snub'?.079:state.noseType==='bridge'?.052:state.noseType==='pebble'?.081:.061;
    const height=state.noseType==='bridge'?.126:state.noseType==='snub'?.045:state.noseType==='pebble'?.034:state.noseType==='triangle'?.078:.049;
    const ny=1.312+(state.noseY-50)*.0018+(state.noseType==='bridge'?.043:0);
    const factor=.62+state.nose*.008;
    const tint=new T.Color(state.skin).lerp(new T.Color('#e18169'),['snub','bridge'].includes(state.noseType)?.20:.47);
    const nose=sphere(skull,'Sculpted nose',material(tint),0,ny,faceDepth(0,ny)+.012,
      width*factor,height*factor,(state.noseType==='bridge'?.069:state.noseType==='snub'?.088:.075)*factor);
    if(['triangle','bridge','snub'].includes(state.noseType)){
      const attr=nose.geometry.attributes.position;
      for(let i=0;i<attr.count;i++){
        const y=attr.getY(i);
        attr.setX(i,attr.getX(i)*(state.noseType==='triangle'?1.03-.62*y:state.noseType==='bridge'?.85-.30*y:1.04-.22*y));
        if(state.noseType==='bridge')attr.setZ(i,attr.getZ(i)*(.86-.25*y));
        if(state.noseType==='snub')attr.setZ(i,attr.getZ(i)*(.98+.16*y));
      }
      nose.geometry.computeVertexNormals();
    }
  }else drawNose(skull,state,faceDepth,material(new T.Color(state.skin).multiplyScalar(.32)));
  const noseParts=skull.children.slice(noseStart);
  fitFeatures(noseParts);
  const solidNose=isHolidayNose806(state.noseType)||['bead','pebble','triangle','snub','bridge'].includes(state.noseType);
  const noseDepth=clamp(Number.isFinite(state.noseDepth)?state.noseDepth:100,0,100)/100;
  if(solidNose&&!state.ink?.noseType?.length&&noseDepth<1){
    // Measure the tip against the fitted head surface, rather than shrinking the nose.
    // Both carrot and reindeer highlight travel with the rest of the nose.
    const v=new T.Vector3();let protrusion=0;
    for(const part of noseParts){
      part.updateMatrix();
      const pos=part.geometry.attributes.position;
      for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i).applyMatrix4(part.matrix);
        protrusion=Math.max(protrusion,v.z-faceDepth(v.x,v.y));
      }
    }
    const inset=Math.max(0,protrusion-.003)*(1-noseDepth);
    for(const part of noseParts){part.position.z-=inset;part.updateMatrix();}
  }
  mark(skull,noseStart,'noseType');
  function faceDepth(x,y){
    const sx=.79*crossSection(state.face,y-1.43,state.jaw,state);
    return .70*Math.sqrt(Math.max(.01,1-(x/sx)**2-(y-1.43)**2))+relief(x,y);
  }
  const firstLip=skull.children.length;
  const mouthShift=(state.mouthY-50)*.0018;
  const mw=.12+state.mouthWidth*.0018;
  const mouthY=1.06+mouthShift;
  const volumetric=Object.hasOwn(volumeMouths,state.mouth);
  const lip=material(state.lipColor||(volumetric?'#b86c69':'#8e514d')),insideMouth=material(state.mouthInteriorColor||'#efa9ba');
  let volume=false;
  if(inkMesh(state,'mouth',1,skull,faceDepth,stroke,material)){}else if(volumetric){volumeLipRig(skull,state,faceDepth,mw,mouthY,lip,insideMouth);volume=true;}else if(state.mouth==='open'||state.mouth==='gasp'||state.mouth==='grin'){
    const size=state.mouth==='gasp'?.056:state.mouth==='grin'?mw:mw*.72;
    const height=state.mouth==='grin'?.056:.074;
    const z=faceDepth(0,mouthY);
    const cavity=sphere(skull,'Mouth cavity',insideMouth,0,mouthY,z+.008,size,height,.026);
    if(state.mouth==='grin'){
      cavity.rotation.z=.08;
      sphere(skull,'Teeth',white,0,mouthY+.014,z+.028,size*.83,height*.44,.009).rotation.z=.08;
    }else if(state.mouth==='open'){
      sphere(skull,'Tongue',material(new T.Color(state.mouthInteriorColor||'#efa9ba').lerp(new T.Color('#fff0e7'),.24)),0,mouthY-.030,z+.027,size*.57,.026,.010);
    }
  }else{
    const curves={
      jetKick:[.003,-.014,-.011,.007,.076],jetDash:[.043,.008,0,-.004,-.004],jetTilt:[-.018,-.004,.009,.015,.048],
      hillDawn:[.036,.009,-.002,.007,.032],hillCalm:[.001,.003,.004,.003,.001],hillWish:[-.012,.006,.012,.005,-.012],
      smile:[.046,.01,0,.01,.046],pout:[-.044,-.01,0,-.01,-.044],
      neutral:[0,0,0,0,0],cat:[.042,-.014,.023,-.014,.042],
      wavy:[-.018,.017,-.013,.017,-.018]
    };
    const points=curves[state.mouth].map((offset,i)=>{
      const x=(i/2-1)*mw*(state.mouth.startsWith('hill')?.67:1),y=mouthY+offset;
      return [x,y,faceDepth(x,y)+.009];
    });
    const lipLine=stroke(skull,'Mouth',lip,points,state.mouth.startsWith('hill')?.010:.015);
    lipLine.userData.roundLip=true;
  }
  if(!volume)mouthRig(skull,firstLip,faceDepth,mw,mouthY,insideMouth);
  const lipParts=skull.children.slice(firstLip);fitFeatures(lipParts);
  if(volume)lipParts.forEach(volumeLipNormals);
  mark(skull,firstLip,'mouth');
  if(state.mole!=='off'){
    const [mx,my]={left:[.43,1.27],right:[-.43,1.27],lip:[.22,1.06],eye:[-.33,1.33]}[state.mole];
    const x=mx+(state.moleX-50)*.002,r=.016+state.moleSize*.00047;
    let y=my+(state.moleY-50)*.002;
    for(const box of eyeBounds){
      if(x+r>box.min.x&&x-r<box.max.x&&y+r>box.min.y-.009&&y-r<box.max.y+.009){
        y=box.min.y-r-.014;
      }
    }
    drawSpot(skull,'Beauty mark',dark,faceDepth,x,y,r,r);
  }
  if(state.frames!=='off'){
    const halfWidth=(y,z)=>.79*crossSection(state.face,y-1.43,state.jaw,state)*
      Math.sqrt(Math.max(0,1-(y-1.43)**2-(z/.70)**2));
    const start=skull.children.length;
    drawGlasses(skull,state,faceDepth,halfWidth,material(state.frameColor),stroke,eyeBounds);
    mark(skull,start,'frames');
  }
  if(state.facialHair!=='off'){
    const mat=state.beardColor?material(state.beardColor):hair;
    const start=skull.children.length;
    if(state.facialHair===holidaySantaBeard806)holidayBeard806(skull,state,material,faceDepth);else beard(skull,state,mat,faceDepth);
    mark(skull,start,'facialHair');
  }
  const firstHairMesh=skull.children.length;
  if(!state.hairMix&&isSoft75(state.hair)){
    const spec=softSpecs75[state.hair];if(spec.short||spec.tie)scalpTexture75(skull,state,spec,state.hairColor);
    if(!spec.buzz)softHair75(skull,state,hair);
  }else if(!state.hairMix&&Object.hasOwn(featherCuts,state.hair)){
    const spec=legacyScalp75(state);if(spec)scalpTexture75(skull,state,spec,state.hairColor);
    featherHair74(skull,state,hair);
  }else{
  const legacyScalp=legacyScalp75(state);if(legacyScalp)scalpTexture75(skull,state,legacyScalp,state.hairColor);
  if(state.hairMix||Object.hasOwn(chibiHair,state.hair)){
    addChibiHair(skull,state,hair,sphere);
  }else if(state.hair!=='bald'&&!legacyScalp?.buzz){
    scalp(skull,hair,state);
    addHaircut(skull,state.hair,hair,sphere);
    if(state.hair==='topknot')sphere(skull,'Top knot',hair,0,2.47,-.12,.34,.28,.29);
    if(state.hair==='afro')for(let i=0;i<18;i++){
      const a=tau*i/18;sphere(skull,'Coil',hair,.72*Math.sin(a),2.05+.15*Math.cos(a),.60*Math.cos(a),.34,.36,.30);
    }
    if(state.hair==='page')for(let i=-3;i<=3;i++)sphere(skull,'Straight fringe',hair,i*.174,2.04,.58-.034*i*i,.149,.235,.12);
    if(state.hair==='hawk')for(let i=-3;i<=3;i++)sphere(skull,'Crest',hair,0,2.48-.035*i*i,i*.17,.14,.24,.19);
    for(const side of [-1,1]){
      if(state.hair==='pigtails')sphere(skull,'Pigtail',hair,side*.83,1.72,-.22,.235,.47,.24).rotation.z=side*.25;
      if(state.hair==='braids'||state.hair==='waves')for(let i=0;i<6;i++){
        const braid=state.hair==='braids',r=braid?.15:.225;
        sphere(skull,braid?'Braid':'Wave',hair,side*(.7+.046*Math.sin(i*2)),1.83-i*.155,braid?.06:-.23,r-i*.01,.188,r);
      }
    }
    if(state.hair==='bob'){
      for(const side of [-1,1])sphere(skull,'Bob side',hair,side*.688,1.57,-.06,.205,.59,.38);
      sphere(skull,'Bob back',hair,0,1.58,-.44,.76,.64,.34);
    }else if(state.hair==='pony'){
      sphere(skull,'Ponytail',hair,0,1.65,-.80,.32,.67,.31);
      sphere(skull,'Hair tie',jersey,0,2.08,-.64,.23,.15,.22);
    }else if(state.hair==='buns'){
      for(const side of [-1,1]){
        sphere(skull,'Hair bun',hair,side*.64,2.18,-.19,.343,.354,.307);
        sphere(skull,'Side lock',hair,side*.71,1.70,.17,.105,.33,.133);
      }
    }
  }
  for(const part of skull.children.slice(firstHairMesh)){
    // The cap sits above the intentionally overlapping roots of the locks.
    if(part.userData.ornament)continue;
    const cap=part.name==='Hair cap'||part.name==='Sculpted hair cap';
    fitHairMesh(part,state,cap?.038:.014);
    if(cap)closeHairline(part,state);
    if(part.name==='Hair lengths')thickenHairSheet(part);
  }
  sculpt(skull,firstHairMesh,state.hairMix?{...state,hair:'custom55'}:state,hair);
  for(const m of skull.children.slice(firstHairMesh))if(m.isMesh&&m.name!=='Sculpted hair'&&m.geometry?.index)m.geometry=hairLOD75(m.geometry,state.previewLite?260:440);
  }
  softenHair795(skull,firstHairMesh,state);
  adjustHair791(skull,firstHairMesh,state);
  root.userData.hairSway=state.hairSway??50;
  mark(skull,firstHairMesh,'hair');
  const hatStart=skull.children.length;
  if(!(state.outfit in themes.Yokai||state.outfit in themes.Kaiju))headwear(skull,state,material,sphere,stroke);
  mark(skull,hatStart,'hat');
  // Holiday head pieces are handled independently by their own feature controls.
  const spiritStart=skull.children.length;
  if(state.outfit in themes.Yokai)dressSpirit(body,skull,state,d,y,turned,sphere,material,stroke);
  mark(skull,spiritStart,'outfit');
  if(state.outfit in themes.Yokai||state.outfit in themes.Kaiju){
    for(const part of body.children)if(['Torso','Arm.L','Arm.R'].includes(part.name))
      costumeWeave(part,state,catalog[state.outfit][3]);
  }
  if(!(state.outfit in themes.Kaiju||state.outfit in themes.Yokai)){
    bottomConstruction802(body,state,pants);
  }
  if(state.labBody&&!(state.outfit in themes.Kaiju))shapeLimbs(body,state);
  if(!(state.outfit in themes.Kaiju||state.outfit in themes.Yokai))handStyles802(root,body,state);
  body.userData.hem=[y(.44),y(.82)].map(h=>h*body.scale.y);
  root.userData.faceWeights=Object.fromEntries([...Object.keys(controls),'mood','moodPower','naturalEyes','live'].map(k=>[k,state[k]]));
  if(state.ao75){prepareAO75(root);applyAO75(root,state);}
  return root;
}
export function disposeCharacter(root){
  const geometries=new Set(),materials=new Set();
  root.traverse(m=>{if(m.isMesh){geometries.add(m.geometry);materials.add(m.material);}});
  geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());
}

function shapeLimbs(b,state){
 const hands=75+state.handSize
 for(const a of [...b.children]){
 const side=Math.sign(a.position.x)
 if(a.name.startsWith('Hand.')){
  a.scale.multiplyScalar(hands*.012)
  const thumb=new T.Mesh(new T.SphereGeometry(1,18,12),a.material)
  thumb.name='Thumb';thumb.userData.joint='Hand_'+(side>0?'L':'R')
  thumb.scale.copy(a.scale).multiplyScalar(.48);thumb.scale.y*=1.24
  thumb.position.copy(a.position);thumb.position.x-=side*.47*a.scale.x;thumb.position.z+=.71*a.scale.z;thumb.rotation.z=side*.46;b.add(thumb)
 }
 }
}
export const shapes={
 Mini:[19,26,23,33,95,98,105,105],
 Baby:[26,85,21,41,63,120,114,122],
 Chibi:[50,50,50,50,50,100,100,100],
 Cozy:[46,93,44,56,50,115,113,120],
 Toy:[50,58,49,48,44,135,130,110],
 Slim:[56,24,63,49,39,90,95,82],
 Tall:[73,43,72,60,27,105,112,96],
 Chunky:[61,99,44,62,22,138,138,126]
}

export function setBody(s,name){
 const [height,width,legs,torso,headSize,hands,feet,bulk]=shapes[name]
 Object.assign(s,{armTop:50,armEnd:50,legTop:50,legEnd:50,build:'classic',labBody:true,height,width,legs,torso,headSize,handSize:hands-75,footSize:feet-75,volume:bulk-75,depth:50+(width-50)*.55,waist:50+(width-50)*.63,hips:50+(width-50)*.42,shoulders:50+(width-50)*.25})
}

export {material,sphere,stroke};
