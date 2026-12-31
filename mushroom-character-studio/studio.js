import {hairAdjustKeys791,hairAdjustDisplay791} from './hair-adjust791.js?v=79.1';
import handCards802 from './hand-cards802.js?v=1.81';
import {handPoses802,handClips802} from './hand-style802.js?v=1.81';
import {earKeys79,earView79,earDisplay79} from './ears79.js?v=79.0';
import earCards79 from './ear-cards79.js?v=79.0';
import {hairPartAngle782,hairPartTitle782,hairPartLabels783} from './hair-part-views782.js?v=78.3';
import hairPartCards782 from './hair-part-cards782.js?v=78.3';
import {mouthCards772} from './mouth-cards772.js?v=77.2';
import {irisFinishes77,irisDefaults77,catchlights77} from './iris77.js?v=77.0';
import {hairFinishes77,applyHairDetail752} from './hair-detail752.js?v=1.84';
import {expressionPanel76} from './expressions76.js?v=77.2';
import {applyAO75} from './ao75.js?v=75.2';
let hairCards75={},hairCardsLoad75;
function loadHairCards75(){
 if(!hairCardsLoad75)hairCardsLoad75=import('./hair-cards75.js?v=75.0').then(m=>{hairCards75=m.default;for(const img of document.querySelectorAll('[data-card75]')){const src=hairCards75[img.dataset.card75];if(src&&!img.dataset.part782)img.src=src;}}).catch(()=>{hairCardsLoad75=null;});
}
import {isSoft75,softSpecs75} from './hair-specs75.js?v=75.0';
import {dyeState,selectedDye,dyeList} from './hair-colors.js?v=1';
import {compact72,buffer72} from './perf72.js?v=77.3';
import {faceCards70} from './face-cards72.js?v=72.0';
import {volumeMouths} from './face70.js?v=77.2';
import {TOKYO_THEME,tokyoPresets,selectedTokyo,applyTokyo,themeFits} from './wardrobe69.js?v=69.0';
import {shelf64} from './shelf64.js?v=77.3';
import {styles64,preset64,styleOf,controls64,paints} from './looks64.js?v=64.0';
import {aim65,preview65} from './light65.js?v=1.84';
import {paint64} from './paint64.js?v=77.3';
import {styled} from './street60.js?v=66.0';
import {historyTaps} from './gestures591.js?v=59.1';
import {ends,percent} from './limbs57.js?v=57.0';
import wardrobeCards from './outfits58.js?v=80.8';
import christmasCards805 from './christmas-cards805.js?v=80.8';
import {isChristmas805,holidayHats806,isHolidayHat806,holidayHatScale806,equipChristmas806,holidaySantaBeard806} from './christmas805.js?v=80.6';
import holidayPartsCards806 from './holiday-parts-cards806.js?v=80.6';
import {listen} from './pick56.js?v=56.2';
import {library as library55,looks55,preset55,loose} from './hair-studio.js?v=56.0';
import hairCards from './hair-cards55.js?v=55.0';
import cards63 from './cards63.js?v=63.0';
import {portraits} from './faces63.js?v=63.0';
import {eyeNames,gardenEyes,meadowEyes,cinemaEyes} from './features.js?v=1.83';
import {reactions} from './blend.js?v=1.82';
import eyeCards from './meadow-cards.js?v=54.0';
import skate62 from './skate62.js?v=62.0';
import previews53 from './preview53.js?v=53.2';
import {musicPanel} from './music.js?v=53.2';
import {mixName} from './choreo.js?v=53.2';
import {danceName,sections} from './dance.js';
import {recordMotion} from './motion-recorder.js?v=52.3motion';
import {avatarRecorder} from './video-recorder.js?v=52.3motion';
import {activeShoe809,migrateShoeColors809,updateShoeColor809} from './shoe-colors809.js';
import {footwearPanel} from './footwear-panel.js?v=1.80';
import {gearTile,clearGearTiles} from './gear50.js?v=1.84';
import {retroHats802,retroBags802,retroPack802} from './retro-accessories802.js?v=80.2';
import {personality} from './personality.js?v=80.3';
import gearTiles from './gear-tiles.js?v=44';
import bodyCards from './cards33.js?v=80.8';
import {hasLengths} from './sculpture.js?v=1.84';
import {gallery,lights,cuts,shades} from './lab-view.js?v=1.84';
import {fabrics,collection} from './fabric.js?v=80.5';
import baseLooks from './looks.js?v=31';

const looks=baseLooks;
import previews from './previews-v23.js';
import {printEditor} from './print-editor.js?v=56.2';
import {footwearGroup,footwearGroups} from './footwear.js?v=1.80';
import {lashIcon} from './lashes.js?v=77.1';
import {presets,controls as channels,applyPreset} from './blend.js?v=1.82';
import tiles from './tiles.js?v=wing11';
import {readProject} from './project.js?v=1.84';
import {editor} from './ink.js?v=59.1';
import {bottoms,separates,themes,catalog,trouserCuts,pantsAllowed,shirtLetterDefaults805,cleanShirtLetter805,isRaceBib805} from './wardrobe.js?v=80.6';
import {gaits} from './gait.js?v=52.15';
import {autoRig,poses,motions,sportMotions} from './rig.js?v=1.82';
import * as T from 'three';
import {SoftwareRenderer} from './software-renderer.js?v=77.3';
import {OrbitControls} from './vendor/OrbitControls.js';
import {GLTFExporter} from './vendor/GLTFExporter.js';
import {defaults,character,disposeCharacter,shapes,setBody} from './character33.js?v=1.84';
const byId=id=>document.getElementById(id);
import {dimensions,vertical,bodyHeightScale} from './shaping.js?v=53.0';
import {hairGroups} from './hairstyles.js?v=1.84';
import {panels} from './options.js?v=1.84';

const roundChibi = {labBody:true,softDetails795:true,
  outfit:'fieldTee',shirt:collection.fieldTee[1],pants:collection.fieldTee[2],
  hairColor:'#b54e2d',browColor:'#533332',face: 'dumpling',
  jaw: 86,
  eyeShape: 'oval',
  eyeY: 13,
  eyes: 30,
  spacing: 64,
  eyeAngle: 50,
  pupil: 'wide',
  browY: 34,
  noseType: 'bead',
  nose: 22,
  noseY: 24,
  mouthWidth: 17,
  blush: 'flush',
  mouthY: 25
};
import {expressions,skinBlush,headSize} from './retro.js?v=clean-skin-1';
const roundChibiDefaults={...defaults,...roundChibi};
let state={...defaults,...roundChibi};
const query77=new URLSearchParams(location.search);
if(['lipBalanced','lipWideBalanced'].includes(query77.get('lip772'))){state.mouth=query77.get('lip772');state.mouthWidth=35;}
if(query77.get('lashes77')==='lower'){state.lashStyle='lower';state.lashLength=65;state.lashWeight=70;state.eyes=60;}
if(Object.hasOwn(irisFinishes77,query77.get('iris77'))){state.irisFinish77=query77.get('iris77');state.catchlight77='Double';state.iris='#456c9c';state.irisAccent77='#9bd8ee';state.irisAccentPower77=85;state.irisSize77=80;state.pupilSize=36;}
if(Object.hasOwn(hairFinishes77,query77.get('finish77'))){state.hairFinish77=query77.get('finish77');state.hairGroove77=85;}
if(query77.get('soft795')==='0')state.softDetails795=false;
if(query77.has('fabric77')){state.fabric='twill';state.fabricFinish77='soft';state.fabricDetail77=75;state.stitch77=80;}
if(new URLSearchParams(location.search).get('hair74')==='1')state.hair='feather74';
const hair75Param=new URLSearchParams(location.search).get('hair75');if(isSoft75(hair75Param)){state.hair=hair75Param;}
const canvas=document.querySelector('canvas');
function start(){
  const layer=canvas,live=personality(canvas);
  const angle=byId('light');

  const compact=compact72();
  const context=layer.getContext('webgl2',{antialias:!compact,alpha:true,powerPreference:compact?'low-power':'default'});
  const renderer=context ? new T.WebGLRenderer({canvas:layer,context,alpha:true}) : new SoftwareRenderer(layer);
  let capturing=false,photoHigh=false,lost=false,lastRatio=null,lastBufferW=0,lastBufferH=0,renderCount72=0,rebuildCount72=0;
  function fitRenderBuffer(width,height){
    const scale=buffer72(width,height,window.devicePixelRatio||1,{compact,video:capturing,photo:photoHigh,gpu:!!context});
    const w=Math.round(width*scale),h=Math.round(height*scale);
    if(w===lastBufferW&&h===lastBufferH&&scale===lastRatio)return;
    lastBufferW=w;lastBufferH=h;
    if(context){
      if(lastRatio!==scale)renderer.setPixelRatio(scale);
      renderer.setSize(width,height,false);
    }else renderer.setSize(w,h,false);
    lastRatio=scale;
  }
  layer.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;live.stopCamera();live.stopMic();byId('status').textContent='Graphics memory paused. Waiting to restore the preview…'});
  layer.addEventListener('webglcontextrestored',()=>{lost=false;lastBufferW=lastBufferH=0;lastRatio=null;const b=layer.getBoundingClientRect();fitRenderBuffer(b.width,b.height);byId('status').textContent='';draw()});
  // Optional local diagnostic, never sends camera, avatar or usage data anywhere.
  if(new URLSearchParams(location.search).has('perf'))window.studioPerf72=()=>({compact,buffer:[canvas.width,canvas.height],renders:renderCount72,rebuilds:rebuildCount72,geometry:renderer.info?.memory?.geometries??null,textures:renderer.info?.memory?.textures??null,triangles:renderer.info?.render?.triangles??null,lost});

  function captureResolution(on){
    if(capturing===on)return;
    capturing=on;
    const {width,height}=canvas.getBoundingClientRect();
    if(width&&height)fitRenderBuffer(width,height);
    if(!on)draw();
  }
  const videoRecorder=avatarRecorder(canvas,()=>draw(),captureResolution,()=>!motionRecorder.busy());
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(32,1,.1,100);
  const lab=gallery({...roundChibi,outfit:defaults.outfit},roundChibiDefaults),portraitLights=lights();
  scene.add(portraitLights);
  const orbit=new OrbitControls(camera,canvas);
  orbit.enablePan=true;
  orbit.screenSpacePanning=true;
  orbit.touches={ONE:T.TOUCH.ROTATE,TWO:T.TOUCH.DOLLY_PAN};
  orbit.minPolarAngle=.22;orbit.maxPolarAngle=Math.PI*.78;
  let printClose=false,closeUp=false,shoeClose=false,workspace='studioCustomize';
  const hairView=()=>closeUp&&panels[active][0]==='Hair';
  const portrait=new T.OrthographicCamera(-1,1,1,-1,.01,100);
  let framing=1;
  function setView(angle){
    printClose=false;
    const narrow=Math.max(1, .72/camera.aspect);
    const look=styled(state),bodyHeight=bodyHeightScale(look),headScale=headSize(look);
    const top=vertical(1.45,dimensions(look))*bodyHeight+2.13*headScale;
    camera.fov=shoeClose?(state.footwear==='groveHigh'?10:9):32;camera.updateProjectionMatrix();
    orbit.target.set(0,shoeClose?(state.footwear==='groveHigh'?.29:.22):closeUp?top-.96*headScale:top/2,0);
    const hatFocus=closeUp&&panels[active][0]==='Accessories'&&state.hat!=='none';
    if(hatFocus)orbit.target.y+=.13*headScale;
    const r=(hatFocus?5.75*headScale:shoeClose?4.25:closeUp?4.25*headScale:top*2.10)*narrow;
    if(hairView()){
      framing=r*headSize(roundChibiDefaults)/headScale;
      orbit.target.y=2.92+(top-(vertical(1.45,dimensions(roundChibiDefaults))*bodyHeightScale(roundChibiDefaults)+2.13*headSize(roundChibiDefaults)));
    }
    camera.position.set(Math.sin(angle)*r,orbit.target.y+(hairView()?0:shoeClose?.10:.14),Math.cos(angle)*r);orbit.update();draw();
    byId('frame').textContent=(closeUp||shoeClose)?'Full body':panels[active][0]==='Footwear'&&workspace==='studioCustomize'?'Shoe view':'Face view';
  }
  orbit.minDistance=.4;orbit.maxDistance=17;
  let model,rig,mixer,clip,playing=false,frame,lastTime,playTestOpen=false;
  const pose=byId('pose'),motion=byId('motion'),play=byId('play');
  const motionRecorder=recordMotion({
    current:()=>rig,ready:live.motionReady,videoBusy:videoRecorder.busy,snapshot:()=>structuredClone(state),
    async exportTake(take,snapshot){
      let copy,exportRig;
      try{
        copy=character(snapshot);exportRig=autoRig(copy);
        const animation=take.clip(exportRig);
        copy.updateMatrixWorld(true);
        const data=await new GLTFExporter().parseAsync(copy,{binary:true,animations:[animation],trs:true});
        const h=new DataView(data);
        if(h.getUint32(0,true)!==0x46546c67||h.getUint32(8,true)!==data.byteLength)throw Error('Incomplete GLB');
        return data;
      }finally{exportRig?.skeleton.dispose();if(copy)disposeCharacter(copy)}
    }
  });
  const playTest=byId('playTest'),playTestStatus=byId('playTestStatus'),playDialog=byId('planetDialog');
  playTest.onclick=async()=>{
    if(playTestOpen)return;
    if(videoRecorder.busy()||motionRecorder.busy()){playTestStatus.textContent='Stop recording before opening Play Test.';return}
    const city=true;
    playTestOpen=true;playTest.disabled=true;playTestStatus.textContent='Opening Mushroom Thai Town…';
    const title=byId('planetTitle'),skate=playDialog.querySelector('[data-play-skate]'),zoom=playDialog.querySelector('[data-play-zoom]'),run=playDialog.querySelector('[data-play-run]');
    title.textContent='Mushroom Thai Town';
    playDialog.classList.toggle('city67',city);
    skate.hidden=!city;playDialog.querySelector('[data-play-tricks]').hidden=!city;zoom.textContent='World view';run.textContent=city?'Boost':'Run';
    playDialog.querySelector('[data-play-status]').textContent=city?'Explore · Tokens 0/6':'Ready to explore';
    playDialog.querySelector('.planet-keys').textContent=city?'WASD / Arrows · Move  Shift · Boost  Space · Jump  E · Skate  Q · Trick  Drag / pinch · Camera':'WASD / Arrows · Walk  Shift · Run  Space · Jump  Drag · Orbit  Scroll · Zoom';
    playDialog.querySelector('canvas').setAttribute('aria-label','Mushroom Thai Town. Explore the curved planet, skate, jump and grind. Drag or pinch to orbit and zoom.');
    try{
      const {openCity:open}=await import('./city-play68.js?v=1.84');
      live.stopCamera();live.stopMic();
      open(playDialog,{
        SoftwareRenderer,initialSkate:false,
        makeAvatar(options){
          const snapshot=structuredClone(state);
          if(city&&options)snapshot.skates60=options.skate;
          const copy=character({...snapshot,previewLite:compact}),pr=autoRig(copy);
          if(city)paint64(copy,snapshot);
          return {model:copy,rig:pr};
        },
        disposeAvatar(copy,pr){pr.skeleton.dispose();disposeCharacter(copy)},
        onClose(){
          playTestOpen=false;playTest.disabled=false;playTestStatus.textContent='';
          playTest.focus({preventScroll:true});draw();
        }
      });
      playTestStatus.textContent='';
    }catch(error){
      if(playDialog.open)playDialog.close();
      playTestOpen=false;playTest.disabled=false;playTestStatus.textContent='Could not open Play Test. Please try again.';
      console.error(error);
    }
  };
  const armClearance=byId('armClearance'),armValue=byId('armClearanceValue');
  const armSpread=byId('armSpread'),spreadValue=byId('armSpreadValue');
  const left=byId('leftArm'),right=byId('rightArm');
  const rigSettings=()=>({handPoseL:state.handPoseL||'Auto',handPoseR:state.handPoseR||'Auto',tempo:state.tempo??100,stride:state.stride??100,leftArm:+left.value,rightArm:+right.value,armClearance:Number(armClearance.value),armSpread:Number(armSpread.value)});
  left.oninput=right.oninput=armClearance.oninput=armSpread.oninput=()=>{
    for(const el of [left,right])byId(el.id+'Value').textContent=el.value+'°';
    armValue.textContent=armClearance.value+'°';
    spreadValue.textContent=armSpread.value+'°';
    animate(playing,mixer.existingAction(clip)?.time??0);
  };
  const handSelectors802=['L','R'].map(side=>byId('handPose'+side+'802'));
  for(const [i,el] of handSelectors802.entries()){
    for(const [k,label] of Object.entries(handPoses802))el.add(new Option(label,k));
    el.onchange=()=>{state[i===0?'handPoseL':'handPoseR']=el.value;animate(playing,mixer.existingAction(clip)?.time??0);record()};
  }
  function bothHands802(value){state.handPoseL=state.handPoseR=value;animate(playing,mixer.existingAction(clip)?.time??0);record()}
  byId('handOpen802').onclick=()=>bothHands802('Open');
  byId('handAuto802').onclick=()=>bothHands802('Auto');
  function syncHands802(){
    const active=!!rig?.fingers802?.length;
    byId('fingerControls802').hidden=!active;byId('fingerHint802').hidden=active;
    // CSS display override: hidden must never expose unavailable controls.
    byId('fingerControls802').style.display=active?'grid':'none';
    handSelectors802.forEach((el,i)=>el.value=state[i===0?'handPoseL':'handPoseR']||'Auto');
  }
  poses.forEach(name=>pose.add(new Option(name,name)));
  motion.add(new Option('None',''));
  const sportOptions=document.createElement('optgroup');
  sportOptions.label='Sports';
  for(const name of Object.keys(motions)){
    const option=new Option(name,name);
    if(Object.hasOwn(sportMotions,name))sportOptions.append(option);
    else motion.add(option);
  }
  motion.append(sportOptions);
  const seek=byId('danceSeek'),jump=byId('danceJump');
  sections.forEach((s,i)=>jump.add(new Option((i+1)+' · '+s,i)));
  const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  function syncDance(){
    if(motion.value!==danceName||!clip)return;
    const t=mixer.existingAction(clip)?.time||0;
    const beat=t*128/clip.duration,i=Math.min(7,Math.floor(beat/16));
    seek.value=beat;jump.value=i;
    const label='Part '+(i+1)+' / 8 · '+Math.round(7680*mixer.timeScale/clip.duration)+' BPM';
    const stamp=clock(t/mixer.timeScale)+' / '+clock(clip.duration/mixer.timeScale);
    if(byId('dancePart').textContent!==label)byId('dancePart').textContent=label;
    if(byId('danceTime').textContent!==stamp)byId('danceTime').textContent=stamp;
  }
  function jumpDance(beat){
    if(motion.value!==danceName)return;
    mixer.existingAction(clip).time=beat*clip.duration/128;
    mixer.update(0);syncDance();draw();
  }
  seek.oninput=()=>{if(playing)playback(false);jumpDance(+seek.value)};
  jump.onchange=()=>jumpDance(+jump.value*16);
  byId('neonPlay').onclick=()=>{motion.value=danceName;motion.onchange();record()};
  const choose53=name=>{motion.value=name;motion.onchange();record()};
  const names53=Object.keys(motions);
  const groups53={
    Dance:[danceName,...names53.filter(n=>n.startsWith('Dance')&&n!==mixName&&n!==danceName)],
    Move:names53.filter(n=>/^(Skate glide|Idle|Walk|Run|Zombie|Hop|Side step)/.test(n)),
    Sports:Object.keys(sportMotions),
    Hands:Object.keys(handClips802),
    Poses:poses,
    Mix:[mixName]
  };
  groups53.Acts=names53.filter(n=>!Object.values(groups53).flat().includes(n));
  let group53='Dance',selected53='';
  const grid53=byId('clips53'),tabs53=byId('genres53');
  function browse53(group){
    group53=group;
    for(const tab of tabs53.children)tab.setAttribute('aria-pressed',tab.textContent===group);
    byId('mix53').hidden=group!=='Mix';
    grid53.hidden=group==='Mix';grid53.replaceChildren();
    if(grid53.hidden)return;
    for(const name of groups53[group]){
      const tile=button(name==='Dance'?'Freestyle':name.split(' · ').pop(),grid53,()=>{
        if(group==='Poses'){
          pose.value=name;pose.onchange();record();
          if(name==='Custom IK')byId('editPose').closest('details').open=true;
        }else choose53(name);
        requestAnimationFrame(alignStudioDock);
      });
      const img=new Image(180,130);img.alt='';img.onerror=()=>{img.onerror=null;img.src=name==='Skate glide'?skate62:previews53.Idle};
      img.src=Object.hasOwn(handClips802,name)?handCards802[name.includes('close')?'fist':name.includes('Peace')?'peace':name.includes('Point')?'point':'thumb']:name==='Skate glide'?skate62:(previews53[name]||previews53.Idle);tile.prepend(img);
      tile.dataset.clip=name;tile.setAttribute('aria-pressed',name===selected53);
    }
  }
  for(const group of ['Dance','Move','Acts','Sports','Poses','Hands','Mix'])
    button(group,tabs53,()=>browse53(group));
  function sync53(){
    const name=motion.value||pose.value;
    const category=Object.keys(groups53).find(k=>groups53[k].includes(name));
    byId('current53').textContent=name==='Dance'?'Freestyle':name.split(' · ').pop();
    byId('kind53').textContent=motion.value?'Motion · '+category:'Still pose';
    byId('restart53').disabled=!motion.value;
    byId('adjust53').hidden=!motion.value;
    if(selected53&&selected53!==name&&category&&group53!==category)browse53(category);
    selected53=name;
    for(const tile of grid53.children)tile.setAttribute('aria-pressed',tile.dataset.clip===name);
  }
  byId('restart53').onclick=()=>{if(motion.value)choose53(motion.value)};
  browse53(group53);
  const music=musicPanel(byId,()=>state,()=>{
    const was=playing&&motion.value===mixName;
    motion.value=mixName;closeUp=shoeClose=false;setView(0);animate(was);record();
  },choose53,()=>playback(false),p=>{
    if(motion.value!==mixName){motion.value=mixName;animate(false)}
    const a=mixer.existingAction(clip);a.time=p*clip.duration;
    music.locate(a.time);music.mark(a.time,clip.duration);mixer.update(0);draw()
  });
  byId('pause53').onclick=()=>{if(motion.value===mixName)playback(!playing);else choose53(mixName)};
  let expressionTween76=null;
  let lastGaze54=0;
  let lastDanceTime=performance.now();
  function tick(now){
    if(playTestOpen){lastDanceTime=lastTime=now;frame=requestAnimationFrame(tick);return}
    if(motionRecorder.active()&&!live.motionReady())void motionRecorder.stop();
    if(document.hidden||lost){lastTime=lastDanceTime=now;frame=requestAnimationFrame(tick);return}
    const elapsed=Math.max(0,Math.min(.15,(now-lastTime)/1000));lastTime=now;
    const songTime=music.clock();
    if(playing&&songTime!==null&&motion.value===mixName){
      mixer.existingAction(clip).time=songTime%clip.duration;mixer.update(0)
    }else if(playing||!motion.value)mixer.update((motion.value===danceName||motion.value===mixName)?Math.min(.15,Math.max(0,(now-lastDanceTime)/1000)):elapsed);
    lastDanceTime=now;
    if(playing&&motion.value===mixName)music.mark(mixer.existingAction(clip).time,clip.duration);
    if(playing&&motion.value===danceName)syncDance();
    const dueVideo=videoRecorder.due(now),dueMotion=motionRecorder.active();
    const activeLive=live.active(now,state.live);
    const moving=playing||state.Talk||state.Tears||state.mood==='Teary'||activeLive||dueMotion||!!expressionTween76;
    const interval=compact?(moving?32:78):moving?0:50;
    if(dueVideo||now-lastGaze54>=interval&&(moving||(!motion.value&&state.naturalEyes)))draw(true,now);
    frame=requestAnimationFrame(tick);
  }
  function playback(on){
    cancelAnimationFrame(frame);playing=on;play.disabled=!motion.value;
    music.play(on);
    byId('pause53').textContent=on&&motion.value===mixName?'Pause':'Resume';
    byId('pause53').disabled=motion.value!==mixName;
    play.textContent=on?'Pause':'Play';
    {lastDanceTime=lastTime=performance.now();frame=requestAnimationFrame(tick);}
  }
  function retime(){
    const fraction=((mixer.existingAction(clip)?.time||0)/clip.duration)%1;
    animate(playing,0,fraction);record()
  }
  const speed62=byId('tempo'),song62=byId('song53');
  function setSpeed62(){
    const rate=motion.value?Number(speed62.value)/100:1;
    mixer.timeScale=rate;
    song62.defaultPlaybackRate=song62.playbackRate=motion.value===mixName?rate:1;
    byId('tempoOut').textContent=speed62.value+'%';
    syncDance();
  }
  speed62.oninput=()=>{state.tempo=+speed62.value;setSpeed62();syncUSDZ801();syncGLB802()};
  speed62.onchange=()=>{speed62.oninput();record()};
  byId('speedReset62').onclick=()=>{speed62.value=100;speed62.onchange()};
  byId('stride').oninput=()=>byId('strideOut').textContent=byId('stride').value+'%';
  byId('stride').onchange=()=>{state.stride=+byId('stride').value;retime()};
  byId('gaitReset').onclick=()=>{state.stride=100;retime()};
  function animate(on, time=0,fraction=0){
    syncUSDZ801();syncGLB802();
    syncReactions();sync53();syncHands802();music.render(motion.value);
    const dancing=motion.value===danceName;
    byId('dancePanel').hidden=!dancing;
    byId('neonPlay').textContent=dancing?'↻ Restart Neon Steps':'▶ Neon Steps · 80s pop';
    byId('gaitTools').hidden=!dancing&&!gaits[motion.value];
    for(const key of ['tempo','stride']){
      const el=byId(key);el.value=state[key]??100;if(key==='stride')el.oninput()
    }
    mixer.stopAllAction();mixer.uncacheRoot(model);
    const name=motion.value||pose.value;
    left.disabled=right.disabled=armClearance.disabled=armSpread.disabled=name==='A-pose'||name==='T-pose'||name==='Custom IK';
    clip=rig.clip(name,{...rigSettings(),tempo:100,mix:state.mix,targets:state.targets,bakeFace:false});
    const action=mixer.clipAction(clip);
    action.play();setSpeed62();
    action.time=fraction?fraction*clip.duration:time;
    if(!time||music.clock()===null)music.locate(action.time);music.mark(action.time,clip.duration);mixer.update(0);playback(on);syncDance();draw();
  }
  pose.onchange=()=>{motion.value='';closeUp=shoeClose=false;if(custom()){toggleIK(true);return}setView(0);animate(false);};
  motion.onchange=()=>{closeUp=false;setView(orbit.getAzimuthalAngle());animate(Boolean(motion.value));};
  play.onclick=()=>playback(!playing);
  const streetDefaults={look60:'current',tall60:false};
  const tiles64={};
  const schedule65=preview65(()=>({state,az:+angle.value,el:state.pitch65??47}),tiles64);

  function syncStreet(){
    state.pitch65??=47;
    const mode=styleOf(state);
    for(const [key,b] of Object.entries(tiles64))b.setAttribute('aria-pressed',mode===key);
    byId('shadowRow65').hidden=mode==='classic';syncLight65();syncAO75();schedule65();
    byId('clothes64').hidden=mode!=='street';
    controls64.forEach((key,i)=>{
      const el=byId(key);el.value=state[key]??paints[mode][i];
      if(el.type==='range')el.nextElementSibling.textContent=el.value;
    });
    portraits.forEach(([,eye,nose,mouth],i)=>byId('faces63').querySelectorAll('button')[i].setAttribute('aria-pressed',state.eyeShape===eye&&!state.eyeL&&!state.eyeR&&state.noseType===nose&&state.mouth===mouth));
    byId('tune60').hidden=mode==='classic';
    byId('streetTitle').textContent=styles64[mode][0];
    shoePanel?.sync(activeShoe809(styled(state)),!!state.skates60,state.shoeSize808);
    for(const key in streetDefaults){
      const el=byId(key);
      el[el.type==='checkbox'?'checked':'value']=state[key]??streetDefaults[key];
    }
  }
  function syncAO75(){byId('aoToggle75').checked=!!state.ao75;const r=byId('aoAmount75');r.value=state.aoAmount75??55;r.disabled=!state.ao75;byId('aoValue75').textContent=r.value+'%';}
  byId('aoToggle75').onchange=()=>{state.ao75=byId('aoToggle75').checked;syncAO75();updateModel();record();};
  byId('aoAmount75').oninput=()=>{state.aoAmount75=+byId('aoAmount75').value;syncAO75();if(state.ao75){applyAO75(model,state);draw();}schedule65();};
  byId('aoAmount75').onchange=()=>{record();};
  function streetChange(patch,playGlide=false){
    Object.assign(state,patch);
    if(playGlide){motion.value='Skate glide';playing=true}
    if(patch.toon===false&&motion.value==='Skate glide'){motion.value='';playing=false}
    closeUp=shoeClose=false;setView(playGlide?.57:orbit.getAzimuthalAngle());
    rebuild();record();
  }
  function apply64(id){
    if(id===styleOf(state))return;
    // Materialize old Street overrides once so changing the shader preserves the visible outfit.
    if(state.toon&&(state.tall60||state.look60&&state.look60!=='current'))Object.assign(state,styled(state));
    Object.assign(state,preset64(id,true));
    updateModel();record();
  }
  for(const [id,[label]] of Object.entries(styles64)){
    const b=tiles64[id]=button(label,byId('styles63'),()=>apply64(id));
    const img=new Image(180,204);img.alt='';b.prepend(img);
  }
  for(const key of controls64){
    const el=byId(key);
    el.oninput=()=>{
      state[key]=el.type==='color'?el.value:Number(el.value);
      if(el.type==='range')el.nextElementSibling.textContent=el.value;
      paint64(model,state,true);draw();schedule65();
    };
    el.onchange=()=>{el.oninput();record()};
  }
  byId('reset64').onclick=()=>{
    controls64.forEach(k=>delete state[k]);syncStreet();paint64(model,state,true);draw();schedule65();record();
  };
  function expand64(on){
    document.body.classList.toggle('focus64',on);
    byId('expand64').textContent=on?'↙ Back':'⛶ Expand';
    byId('expand64').setAttribute('aria-pressed',on);
  }
  byId('expand64').onclick=()=>expand64(!document.body.classList.contains('focus64'));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')expand64(false)});
  function portrait63(i){
    const [,eye,nose,mouth,iris]=portraits[i];
    eyeSide='Both';eyeGroup='Cinema';
    for(const [key,value] of Object.entries({eyeShape:eye,noseType:nose,mouth,iris}))editFeature(key,value);
    state.storybook=i>=3;state.toon=!state.storybook;state.mode64=i>=3?'story':'street';
    controls64.forEach(k=>delete state[k]);
    if(state.toon){state.look60??='current';state.tall60??=false}
    closeUp=true;shoeClose=false;setView(0);controls();updateModel();record();
  }
  portraits.forEach(([label],i)=>{
    const box=byId('faces63');
    if(i%3===0){const section=document.createElement('strong');section.textContent=i?'Storybook · Faces':'Street Toon · Faces';box.append(section)}
    const tile=button(label,box,()=>portrait63(i)),img=new Image(180,130);
    img.alt='';img.src=cards63[label];tile.prepend(img);
  });
  byId('openShoes61').onclick=()=>{byId('style61').open=false;selectPanel(panels.findIndex(p=>p[0]==='Footwear'))};
  const pad65=byId('pad65');
  function syncLight65(){
    const az=+angle.value,el=state.pitch65??47,cut=state.cut65??0;
    byId('sun61').value=az;byId('up65').value=byId('pitch65').value=el;
    byId('cut65').value=cut;byId('deg61').textContent=az+'°';
    byId('alt65').textContent=el+'°';byId('offset65').textContent=cut;
    byId('dot65').style.left=(50+az/3.6)+'%';byId('dot65').style.top=(50-el/1.8)+'%';
  }
  function aimLight(az,el,cut=state.cut65??0){
    angle.value=az;state.pitch65=el;
    if(cut!==(state.cut65??0)){state.cut65=cut;paint64(model,state,true)}
    syncLight65();draw();schedule65();
  }
  angle.oninput=byId('sun61').oninput=e=>aimLight(+e.target.value,state.pitch65??47);
  byId('pitch65').oninput=byId('up65').oninput=e=>aimLight(+angle.value,+e.target.value);
  byId('cut65').oninput=e=>aimLight(+angle.value,state.pitch65??47,+e.target.value);
  byId('front65').onclick=()=>aimLight(0,0,0);
  byId('reset65').onclick=()=>aimLight(-45,47,0);
  let pointer65=null;
  function move65(e){
    if(pointer65!==e.pointerId||touching())return;
    const r=pad65.getBoundingClientRect(),unit=x=>Math.max(0,Math.min(1,x));
    aimLight(Math.round(360*unit((e.clientX-r.left)/r.width)-180),Math.round(90-180*unit((e.clientY-r.top)/r.height)));
  }
  pad65.onpointerdown=e=>{if(pointer65!==null||touching())return;pointer65=e.pointerId;pad65.setPointerCapture(pointer65);move65(e)};
  pad65.onpointermove=move65;
  pad65.onlostpointercapture=e=>{if(e.pointerId===pointer65){pointer65=null;record()}};


  byId('glide60').onclick=()=>streetChange({skates60:true},true);
  for(const key in streetDefaults){
    const el=byId(key);
    el.onchange=()=>streetChange({[key]:el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value});
  }
  function rebuild(time=0,shapeState=state){
    expressionTween76=null;
    clearTimeout(rebuildTimer72);rebuildTimer72=0;
    syncStreet();
    if(motionRecorder.active())void motionRecorder.stop();
    // Release the previous GPU resources before constructing a replacement.
    // Preview meshes alone use the lightweight footwear tessellation.
    if(model){mixer.stopAllAction();mixer.uncacheRoot(model);rig.skeleton.dispose();scene.remove(model);disposeCharacter(model);renderer.renderLists?.dispose();model=null;rig=null;}
    const next=character({...shapeState,previewLite:compact}),nextRig=autoRig(next);
    paint64(next,shapeState);model=next;rig=nextRig;scene.add(model);mixer=new T.AnimationMixer(model);rebuildCount72++;
    animate(playing,time);
  }
  function draw(showGround=true,captureTime=performance.now()){
    if(!model||lost||document.hidden||playTestOpen)return;
    renderCount72++;lastGaze54=performance.now();
    const labMode=hairView();
    if(labMode){
      const half=camera.position.distanceTo(orbit.target)/framing/Math.min(.55,camera.aspect*.818);
      portrait.left=-half*camera.aspect;portrait.right=-portrait.left;
      portrait.top=half;portrait.bottom=-half;
      portrait.position.copy(camera.position);portrait.quaternion.copy(camera.quaternion);
      portrait.updateProjectionMatrix();
    }
    // Hair Lab rotates the model under fixed lights. Match that in the orbit view.

    aim65(portraitLights,camera,renderer,+angle.value,state.pitch65??47);
    live.render(expressionState76(captureTime),rig,!motion.value&&!editing,(f,tracked)=>{
      rig.roundJoints();
      if(clip){f.tearClock77=captureTime/1000;f.talkClock182=captureTime/1000;rig.updateFace(f,mixer.existingAction(clip)?.time||0,clip.duration);}
      motionRecorder.frame(rig,tracked);
      renderer.render(scene,labMode?portrait:camera);videoRecorder.frame(captureTime);syncHandles();
    });
    // Keep the preview shadow outside the GPU buffer and the transparent PNG.
    const floor=new T.Vector3(0,0,0).project(camera);
    const radius=100*.85/(2*camera.position.distanceTo(orbit.target)*Math.tan(camera.fov*Math.PI/360)*camera.aspect);
    const shadow=showGround&&!closeUp&&floor.y>-1.2?
      'radial-gradient(ellipse '+radius+'% 2% at 50% '+(50-50*floor.y)+'%, rgba(42,37,54,.18), transparent)':'none';
    if(canvas.dataset.shadow!==shadow){canvas.style.backgroundImage=shadow;canvas.dataset.shadow=shadow}
  }

  let orbitDraw72=0;
  orbit.addEventListener('change',()=>{
    if(!compact){draw();return}
    if(!orbitDraw72)orbitDraw72=requestAnimationFrame(()=>{orbitDraw72=0;if(performance.now()-lastGaze54>12)draw()});
  });
  new ResizeObserver(()=>{
    const {width,height}=canvas.getBoundingClientRect();
    if(!width||!height)return;fitRenderBuffer(width,height);camera.aspect=width/Math.max(height,1);
    camera.updateProjectionMatrix();setView(orbit.getAzimuthalAngle());draw();
  }).observe(canvas);
  let active=panels.findIndex(panel=>panel[2].some(f=>f.key==='outfit'));
  function button(text,parent,onClick){
    const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=onClick;
    parent.append(b);return b;
  }
  function focusPrint(side){
    const a=side==='backPrint'?Math.PI:0;
    closeUp=shoeClose=false;setView(a);
    orbit.target.y=vertical(1.065,dimensions(state))*bodyHeightScale(state);
    const radius=3.1*Math.max(1,.99/camera.aspect);
    camera.position.set(0,orbit.target.y,radius*Math.cos(a));orbit.update();draw();
    printClose=true;byId('frame').textContent='Full body';
  }
  function selectPanel(i,side='print'){
    if(panels[i][0]!=='Expressions'){void motionRecorder.stop();live.stopMic();live.stopCamera()}
    scrollByPanel.set(active,scroller().scrollTop);printSide=side;active=i;shoeClose=panels[i][0]==='Footwear';closeUp=!panels[i][2].some(f=>['build','outfit','footwear','hat'].includes(f.key));setView(shoeClose?.95:panels[i][0]==='Hair'?(hairPartAngle782[hairTab]??0):panels[i][0]==='Ears'?earView79:0);controls();if(phoneLayout.matches)alignStudioDock();else scrollToPanel(scrollByPanel.get(i)??0);
  }
  const phoneLayout=matchMedia('(max-width:760px)');
  const tabletLayout=matchMedia('(min-width:761px) and (orientation:landscape) and (any-pointer:coarse)');
  const editDock=document.querySelector('.customize-dock');
  const workspaceDock=document.querySelector('.studio-dock');
  new ResizeObserver(()=>editDock.style.setProperty('--studio-dock-height',workspaceDock.getBoundingClientRect().height+'px')).observe(workspaceDock);
  const groups=[['Face',['Face','Eyes','Nose','Mouth','Ears','Brows','Skin details','Expressions','Face Draw']],
    ['Hair',['Hair']],['Body',['Body']],['Outfit',['Clothing','Footwear','Accessories']]];
  const sub=document.createElement('div');sub.id='subcategories';sub.setAttribute('aria-label','Options');
  const facePicker=document.createElement('label');facePicker.className='phone-picker face-picker';
  const faceSelect=document.createElement('select');faceSelect.setAttribute('aria-label','Face tools');
  facePicker.append('Face tools',faceSelect);
  for(const [i,[title]] of panels.entries())if(groups[0][1].includes(title))faceSelect.add(new Option(title==='Face'?'Face shape':title,String(i)));
  faceSelect.onchange=()=>selectPanel(Number(faceSelect.value));
  editDock.append(sub,facePicker);byId('categories').setAttribute('aria-label','Customize character');
  const lastPanel=new Map();
  const groupOf=i=>groups.findIndex(([,names])=>names.includes(panels[i][0]));
  const topTabs=groups.map(([name,names],g)=>button(name,byId('categories'),()=>{
    if(groupOf(active)!==g)selectPanel(lastPanel.get(g)??panels.findIndex(([title])=>title===names[0]));
    else if(phoneLayout.matches)alignStudioDock();
  }));
  const tabs=panels.map(([title],i)=>button(title,sub,()=>{if(active!==i)selectPanel(i)}));
  for(const [,names] of groups)for(const title of names){
    const i=panels.findIndex(([id])=>id===title);if(i>=0)sub.append(tabs[i]);
  }
  const scrollByPanel=new Map();
  const scroller=()=>phoneLayout.matches?document.scrollingElement:document.querySelector('aside');
  function scrollToPanel(y){scroller().scrollTop=y;}
  function syncNav(){
    const g=groupOf(active);lastPanel.set(g,active);
    topTabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===g));
    editDock.dataset.group=groups[g][0].toLowerCase();
    sub.hidden=groups[g][1].length===1;
    facePicker.hidden=g!==0;
    if(g===0)faceSelect.value=String(active);
    tabs.forEach((b,i)=>{b.hidden=groupOf(i)!==g;b.setAttribute('aria-pressed',i===active);});
  }
  let dyeFilter='Featured';
  const selectedHairCollection795=()=>state.hairMix?'all':Object.keys(hairGroups).find(k=>Object.hasOwn(hairGroups[k],state.hair))||'all';
  let printSide='print',hairFilter=selectedHairCollection795(),theme='All',fitOpen=false,hairTuningOpen=false,mouthBlendOpen=false;
  let hairPane795=query77.has('hairAdjust')||query77.has('finish77')?'shape':'styles',faceAdvanced795=false;
  function syncDyes(){
    const selected=selectedDye(state);
    for(const b of byId('panel').querySelectorAll('[data-dye]')){const on=b.dataset.dye===selected;b.setAttribute('aria-pressed',String(on));b.style.outline=on?'2px solid #385540':'';b.style.outlineOffset=on?'1px':'';}
  }
  let accessoryCollection802='Retro';
  function editFeature(key,value){
    if(state[key]!==value){
      if(key==='hat'&&(holidayHats806[value]||retroHats802[value]))state.hatTint=(holidayHats806[value]||retroHats802[value])[1];
      if(key==='facialHair'&&value===holidaySantaBeard806)state.beardColor='#fff2dd';
      if(key==='bag'&&retroBags802[value])state.bagTint=retroBags802[value][1];
    }
    if(key==='hair')delete state.hairMix;
    if(key==='hairTip'&&!state.ombre)state.ombre=85;
    if(key==='eyeShape'){
      if(eyeSide==='Both'){delete state.eyeL;delete state.eyeR}
      else {
        const own=eyeSide==='Left'?'eyeL':'eyeR';
        state[own]=value;
        if(state.ink){
          if(own==='eyeR')state.ink.eyeOther=[];
          else {
            if(state.ink.eyeOther===undefined&&state.ink.eyeShape)state.ink.eyeOther=structuredClone(state.ink.eyeShape);
            delete state.ink.eyeShape;
          }
        }
        return;
      }
    }
    if(state.ink)delete state.ink[key];
    if(key==='eyeShape'&&state.ink)delete state.ink.eyeOther;
    if(key==='outfit'&&!(value in themes.Custom && state.outfit in themes.Custom)){migrateShoeColors809(state);for(const k of ['accentColor','sleeveColor','shoeColor'])delete state[k];}
    if(key==='blush'){
      state.blushOverride=value;
      return;
    }
    state[key]=value;
    if(['hairColor','hairTip','ombre','blendStart'].includes(key))syncDyes();
  }
  function section(parent,title){
    const box=document.createElement('fieldset'),label=document.createElement('legend'),row=document.createElement('div');
    label.textContent=title;row.className='hair-filters';box.append(label,row);parent.append(box);return row;
  }
  let rebuildTimer72=0;
  function updateModel(){clearTimeout(rebuildTimer72);rebuildTimer72=0;rebuild(mixer.existingAction(clip)?.time??0)}
  function liveRebuild72(){
    if(!compact){rebuild();return;}
    if(!rebuildTimer72)rebuildTimer72=setTimeout(()=>{rebuildTimer72=0;updateModel()},90);
  }
  function finishRebuild72(){if(rebuildTimer72)updateModel();record()}
  function layerChoice(parent,title,key,values,tint,base){
    const row=section(parent,title);
    for(const [id,label] of Object.entries(values)){
      const b=button(label,row,()=>{state[key]=id;controls();updateModel();record()});
      b.setAttribute('aria-pressed',(state[key]||'off')===id);
    }
    if(state[key]&&state[key]!=='off'){
      const color=document.createElement('input');color.type='color';color.value=state[tint]||base;
      color.setAttribute('aria-label',title+' color');color.style.cssText='width:52px;height:40px';
      color.onchange=()=>{state[tint]=color.value;updateModel();record()};row.append(color);
    }
  }
  const dragModes={
    Eyes:['spacing','eyeY','Spacing'],Brows:['browX','browY','Horizontal'],
    Nose:['nose','noseY','Size'],Mouth:['mouthWidth','mouthY','Width']
  };
  let mode='',drag=null,undo=null,pending=0;
  const editPose=byId('editPose'),toolsIK=byId('toolsIK'),handles=new Map();
  let editing=false,pick=null,previous=null;
  const custom=()=>pose.value==='Custom IK'&&!motion.value;
  function toggleIK(on){
    editing=on;pick=null;toolsIK.hidden=!on;
    editPose.textContent=on?'Done posing':'Edit pose · IK';
    editPose.setAttribute('aria-pressed',on);
    if(on){
      pose.value='Custom IK';motion.value='';mode='';undo=null;closeUp=shoeClose=false;
      controls();setView(0);animate(false);
    }
    draw();
  }
  editPose.onclick=()=>toggleIK(!editing);
  byId('resetIK').onclick=()=>{previous=state.targets||{};state.targets={};animate(false)};
  byId('undoIK').onclick=()=>{if(previous){state.targets=previous;previous=null;animate(false)}};
  function syncHandles(){
    if(editing&&!custom()){editing=false;pick=null;toolsIK.hidden=true;editPose.textContent='Edit pose · IK';editPose.setAttribute('aria-pressed','false')}
    const spots=[];
    for(const [key,h] of handles){
      h.hidden=!editing||closeUp||shoeClose;
      if(h.hidden)continue;
      const pt=rig.skeleton.getBoneByName(key).getWorldPosition(new T.Vector3()).project(camera);
      let x=canvas.offsetLeft+(pt.x+1)*canvas.clientWidth/2;
      const y=canvas.offsetTop+(1-pt.y)*canvas.clientHeight/2;
      // Keep both sides reachable when projected onto the same screen point.
      for(const spot of spots){
        if(Math.hypot(spot.x-x,spot.y-y)<35){
          const center=(spot.x+x)/2,offset=spot.x<=x?19:-19;
          spot.x=center-offset;spot.h.style.left=spot.x+'px';x=center+offset;
        }
      }
      spots.push({h,x,y});h.style.left=x+'px';h.style.top=y+'px';
    }
    byId('undoIK').disabled=!previous;
  }
  for(const key of ['Hand_L','Hand_R','Foot_L','Foot_R']){
    const h=document.createElement('button'),side=key.endsWith('L')?'L':'R';
    h.className='ik-point';h.hidden=true;h.textContent=side;
    h.setAttribute('aria-label','Drag '+(side==='L'?'left ':'right ')+(key.startsWith('Hand')?'hand':'foot'));
    canvas.parentElement.append(h);handles.set(key,h);
    h.onpointerdown=e=>{
      if(pick||!editing)return;
      e.preventDefault();h.setPointerCapture(e.pointerId);
      const end=rig.skeleton.getBoneByName(key),mid=end.parent,base=mid.parent;
      const origin=base.getWorldPosition(new T.Vector3()),pt=end.getWorldPosition(new T.Vector3()).project(camera);
      pick={id:e.pointerId,x:e.clientX,y:e.clientY,origin,pt,span:end.position.length()+mid.position.length()};
      previous=state.targets||{};
    };
    h.onpointermove=e=>{
      if(!pick||pick.id!==e.pointerId)return;
      const pt=pick.pt.clone();
      pt.x+=2*(e.clientX-pick.x)/canvas.clientWidth;
      pt.y-=2*(e.clientY-pick.y)/canvas.clientHeight;
      pt.unproject(camera).sub(pick.origin).divideScalar(pick.span).clampLength(0,1);
      state.targets={...state.targets,[key]:pt.toArray()};
      animate(false);
    };
    h.onlostpointercapture=()=>{pick=null;record()};
  }
  function faceTools(area){
    const row=section(area,'Advanced Face Edit');
    for(const id of ['Rotate',...Object.keys(dragModes)]){
      const b=button(id,row,()=>{
        mode=id==='Rotate'?'':id;
        if(mode){if(editing)toggleIK(false);playback(false);closeUp=true;shoeClose=false;setView(0);draw()}
        controls();
      });
      b.setAttribute('aria-pressed',(mode||'Rotate')===id);
    }
    if(!mode)return;
    const [x,y,label]=dragModes[mode];
    const readout=document.createElement('small');readout.id='faceReadout';
    readout.style.cssText='display:block;width:100%;line-height:1.6';
    row.append(readout);showDrag();
    const reset=button('Undo drag',row,()=>{Object.assign(state,undo);undo=null;updateModel();controls()});
    reset.disabled=!undo;
  }
  function showDrag(){
    const el=byId('faceReadout');if(!el||!mode)return;
    const [x,y,label]=dragModes[mode];
    el.textContent='Drag on the face · ↔ '+label+' '+state[x]+' · ↕ Height '+state[y];
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!mode||drag||!e.isPrimary||e.button!==0)return;
    e.stopImmediatePropagation();canvas.setPointerCapture(e.pointerId);
    const [x,y]=dragModes[mode];
    drag={id:e.pointerId,x,y,a:state[x],b:state[y],px:e.clientX,py:e.clientY,
      sign:mode==='Eyes'&&e.clientX<canvas.getBoundingClientRect().left+canvas.clientWidth/2?-1:1};
  },true);
  canvas.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const {x,y,a,b,px,py,sign}=drag;
    const clamp=n=>Math.max(0,Math.min(100,Math.round(n)));
    const rate=100/Math.max(100,canvas.clientHeight*.22);
    state[x]=clamp(a+(e.clientX-px)*rate*sign);state[y]=clamp(b+(py-e.clientY)*rate);
    showDrag();
    if(compact)liveRebuild72();else if(!pending)pending=requestAnimationFrame(()=>{pending=0;updateModel()});
  },true);
  function finishDrag(e){
    if(!drag||drag.id!==e.pointerId)return;
    const {x,y,a,b}=drag;drag=null;
    if(a!==state[x]||b!==state[y])undo={[x]:a,[y]:b};
    if(pending){cancelAnimationFrame(pending);pending=0;updateModel()}
    if(rebuildTimer72)updateModel();
    controls();
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,finishDrag,true);
  function updateGrove(area){
    const container=area.querySelector('#grove-options');if(!container)return;
    container.replaceChildren();
    if(state.footwear==='groveHigh'){
      const pairing=section(container,'Style Grove High');
      button('Try with shorts and crew socks',pairing,()=>{
        if(!separates(state.outfit))state.outfit='tee';
        state.bottom='short';state.socks='crew';
        updateModel();controls();record();
      });
      layerChoice(container,'Striped socks','socks',{off:'Bare',ankle:'Ankle',crew:'Crew',high:'High'},'sockColor','#f2f4ff');
      if(state.socks&&state.socks!=='off'){
        const colors=section(container,'Stripe color'),picker=document.createElement('input');
        picker.type='color';picker.value=state.sockStripe||'#ce573b';picker.setAttribute('aria-label','Stripe color');
        picker.onchange=()=>{state.sockStripe=picker.value;updateModel();record()};
        colors.append(picker);
      }
    }
  }
  let hairTab='classic';
  const hairPartsOpen783={front:true,back:false,sides:false};
  const isHairPartFilter783=()=>hairFilter.startsWith('part-');
  function focusHairPart782(){closeUp=true;shoeClose=false;setView(0);}
  function mixNote783(mix){return mix?Object.keys(library55).map(k=>library55[k][mix[k]]).join(' · '):'Choose a front, back and side to create your own hairstyle.'}
  function syncPartChoices783(area){
    for(const note of area.querySelectorAll('[data-mix-note783]'))note.textContent=mixNote783(state.hairMix);
    for(const b of area.querySelectorAll('button[data-part783]')){
      const part=b.dataset.part783;
      b.setAttribute('aria-pressed',String(!!state.hairMix&&(part==='looks'?Object.keys(library55).every(k=>preset55(b.dataset.value)[k]===state.hairMix[k]):state.hairMix[part]===b.dataset.value)));
    }
    for(const b of area.querySelectorAll('[data-restore783]'))b.hidden=!state.hairMix;
  }
  function partGrid783(parent,part){
    const grid=document.createElement('div');grid.className='choices tile-grid';grid.dataset.hairPartsGrid=part;parent.append(grid);
    if(part==='looks')grid.id='hairGrid55';
    const looks=part==='looks';
    for(const [id,label] of Object.entries(looks?looks55:library55[part])){
      const b=button(looks?id:label,grid,()=>{
        const mix=state.hairMix;
        const choice=looks?preset55(id):{...(mix||{front:'open',back:'crop',sides:'none'}),[part]:id};
        if(mix&&Object.keys(library55).every(k=>choice[k]===mix[k])){focusHairPart782();return;}
        const pos=b.getBoundingClientRect().top;
        state.hairMix=choice;
        // Component cards share one catalog; only the avatar is rebuilt.
        syncPartChoices783(byId('panel'));
        for(const style of byId('panel').querySelectorAll('button[data-key="hair"]'))style.setAttribute('aria-pressed','false');
        syncHairOptions(byId('panel'));
        updateModel();focusHairPart782();record();
        const shift=b.getBoundingClientRect().top-pos;if(shift)scroller().scrollTop+=shift;
      });
      const img=new Image(192,192);img.dataset.card75='mix-'+(looks?id:part+id);img.dataset.part782='true';
      img.src=hairPartCards782[img.dataset.card75]||hairCards75[img.dataset.card75]||hairCards[looks?id:part+id];
      img.alt='';img.loading='lazy';img.decoding='async';img.width=img.height=192;
      img.style.cssText='aspect-ratio:1;background:#efeade;height:auto;border-radius:12px;object-fit:contain';b.prepend(img);
      b.dataset.key='part55';b.dataset.part783=part;b.dataset.value=id;b.setAttribute('aria-pressed','false');
    }
    return grid;
  }
  function mixNoteAndRestore783(parent){
    const note=document.createElement('small');note.className='note55';note.dataset.mixNote783='1';parent.append(note);
    const restore=button('Restore complete hairstyle',parent,()=>{
      if(!state.hairMix)return;
      delete state.hairMix;syncPartChoices783(byId('panel'));
      for(const style of byId('panel').querySelectorAll('button[data-key="hair"]'))style.setAttribute('aria-pressed',String(style.dataset.value===state.hair));
      syncHairOptions(byId('panel'));updateModel();focusHairPart782();record();
    });restore.className='restore55';restore.dataset.restore783='1';restore.hidden=!state.hairMix;
  }
  function classicParts783(group,row){
    const root=document.createElement('section');root.id='hairParts783';group.insertBefore(root,row);
    mixNoteAndRestore783(root);
    if(isHairPartFilter783()){
      const part=hairFilter.slice(5),heading=document.createElement('h3');heading.textContent=hairPartLabels783[part];heading.style.cssText='font-size:1rem;margin:10px 0 7px';root.append(heading);partGrid783(root,part);
    }else{
      for(const [part,title] of Object.entries(hairPartLabels783)){
        const details=document.createElement('details');details.className='wardrobe-fit';details.dataset.partGroup783=part;details.style.margin='7px 0';details.open=hairPartsOpen783[part];
        details.ontoggle=()=>{if(details.isConnected)hairPartsOpen783[part]=details.open};
        const summary=document.createElement('summary');summary.textContent=title+' · '+Object.keys(library55[part]).length;details.append(summary);partGrid783(details,part);root.append(details);
      }
      const label=document.createElement('h3');label.textContent='Complete hairstyles';label.style.cssText='font-size:1rem;margin:12px 0 7px';root.append(label);
    }
    syncPartChoices783(root);
  }
  function hairStudio(area){
    loadHairCards75();
    const tabs=document.createElement('div');tabs.className='chips54 hair55 hair-workspace795';tabs.setAttribute('aria-label','Hair tools');area.append(tabs);
    for(const [key,title] of [['styles','Style'],['color','Color'],['shape','Shape & finish']]){
      const b=button(title,tabs,()=>{if(hairPane795===key)return;hairPane795=key;controls();if(phoneLayout.matches)alignStudioDock();});b.dataset.hairPane795=key;b.setAttribute('aria-pressed',String(hairPane795===key));
    }
    if(hairPane795!=='styles')return;
    const label=document.createElement('label');label.className='library-picker795';
    const select=document.createElement('select');select.setAttribute('aria-label','Hair library');
    const group=(name,items)=>{const g=document.createElement('optgroup');g.label=name;for(const [id,text] of items)g.append(new Option(text,id));select.append(g)};
    select.add(new Option('All hairstyles','all'));
    group('Soft 40',[['softWS','Women · Short'],['softWL','Women · Long'],['softMS','Men · Short'],['softML','Men · Long']]);
    group('Classic · mix and match',[['looks','Ready-made looks'],['part-front','Front Hair'],['part-back','Back Hair'],['part-sides','Side Hair']]);
    group('Complete styles',[['feather','Feathered'],['revival','Tokyo 53'],['studio34','New cuts'],['fringe','Fringes'],['lab','Hair Lab'],['thai','Thai'],['chibi','Chibi'],['women','Women'],['men','Men'],['unisex','Unisex']]);
    select.value=hairTab==='looks'?'looks':hairFilter;label.append('Hair library',select);area.append(label);
    select.onchange=()=>{hairTab=select.value==='looks'?'looks':'classic';if(hairTab==='classic')hairFilter=select.value;controls();focusHairPart782();};
    if(hairTab==='looks'){mixNoteAndRestore783(area);partGrid783(area,'looks');syncPartChoices783(area);}
  }
  function syncHairOptions(area){
    if(hairPane795!=='shape')return;
    const mix=state.hairMix,bald=!mix&&state.hair==='bald';
    const canLength=(mix?loose(mix):hasLengths(state.hair))||mix?.back==='bob';
    const canSway=!bald&&!/buzz/i.test(state.hair)&&!softSpecs75[state.hair]?.buzz;
    const settings=[...area.querySelectorAll('[data-hair-setting]')];
    for(const row of settings){const key=row.dataset.hairSetting;row.hidden=bald||(key==='hairLength'&&!canLength);}
    if(bald){const note=document.createElement('p');note.className='note55';note.textContent='Choose a hairstyle to adjust its shape.';area.append(note);return;}
    const finish=section(area,'Surface finish');for(const [id,name] of Object.entries(hairFinishes77)){
      const b=button(name,finish,()=>{state.hairFinish77=id;for(const btn of finish.querySelectorAll('button'))btn.setAttribute('aria-pressed',String(btn.dataset.finish795===id));refreshHair77();record()});b.dataset.finish795=id;b.setAttribute('aria-pressed',String(state.hairFinish77===id));
    }
    slider77(area,'Groove depth','hairGroove77',50,'hair');
    const shadow=slider77(area,'Groove shadow','hairShadow807',30,'hair');shadow.querySelector('input').step=5;shadow.title='Adjusts dark pigment only; Groove depth and normal map stay unchanged.';
    if(canSway){const row=document.createElement('label'),r=document.createElement('input'),o=document.createElement('output');row.className='range';r.type='range';r.value=state.hairSway??50;r.setAttribute('aria-label','Hair sway');o.textContent=r.value+'%';row.append('Hair sway',o,r);r.oninput=()=>{state.hairSway=+r.value;o.textContent=r.value+'%'};r.onchange=()=>{updateModel();record()};area.append(row);}
    const tool=area.querySelector('[data-hair-setting=tools]');if(tool)area.append(tool);
  }
  let shoePanel;
  function showFootwear(area){
    if(state.outfit in themes.Kaiju){
      clearGearTiles(area);area.replaceChildren();
      const hint=document.createElement('p');
      hint.className='hint';
      hint.textContent='Kaiju outfits keep their sculpted feet. Switch to a human outfit to preview shoes.';
      area.append(hint);
      return;
    }
    if(!shoePanel){
      clearGearTiles(area);area.replaceChildren();
      const fields=panels[active][2];
      shoePanel=footwearPanel(area,{
        names:fields.find(field=>field.key==='footwear').values,
        colors:fields.find(field=>field.key==='shoeColor').values,
        groups:footwearGroups,groupFor:footwearGroup,button,
        onSize(size){if(size===state.shoeSize808)return;editFeature('shoeSize808',size);updateModel();record();},
        onMode(enabled){
          if(!!state.skates60===enabled)return;
          migrateShoeColors809(state);state.skates60=enabled;updateModel();record();
        },
        onColor(id,part,color,commit=true){
          if(!id)return;
          updateShoeColor809(state,id,part,color);
          shoePanel.sync(activeShoe809(styled(state)),!!state.skates60,state.shoeSize808);
          if(commit){updateModel();record();}else liveRebuild72();
        },
        onSelect(value){
          if(state.footwear===value)return;
          migrateShoeColors809(state);
          if(value==='groveHigh'&&separates(state.outfit)){
            if(!state.bottom||state.bottom==='auto'||state.bottom==='full')state.bottom='short';
            if(!state.socks||state.socks==='off')state.socks='crew';
          }
          editFeature('footwear',value);
          shoePanel.sync(activeShoe809(styled(state)),!!state.skates60,state.shoeSize808);
          updateGrove(area);
          updateModel();record();
        }
      });
    }else if(shoePanel.root.parentNode!==area){
      clearGearTiles(area);area.replaceChildren(shoePanel.root);
    }
    shoePanel.sync(activeShoe809(styled(state)),!!state.skates60,state.shoeSize808);
    updateGrove(area);
  }
  const sculptKeys=['forehead','templeWidth','cheekWidth','chinWidth'];
  function sculptTools(area){
    const row=section(area,'Face Sculpt');
    const box=row.parentElement;
    box.id='sculptBox';
    const neutral={forehead:50,templeWidth:50,cheekWidth:50,chinWidth:50};
    const profiles={'Soft':[60,46,83,64],'V-line':[67,63,35,9],'Boxy':[58,72,66,94],'Reset':[50,50,50,50]};
    for(const [name,values] of Object.entries(profiles)){
      const b=button(name,row,()=>{
        sculptKeys.forEach((key,i)=>state[key]=values[i]);
        controls();updateModel();record();
      });
      b.setAttribute('aria-pressed',sculptKeys.every((key,i)=>state[key]===values[i]));
    }
    const compare=button('Hold to compare',box,null);
    compare.className='sculpt-compare';
    let showing=false;
    function preview(){
      if(showing)return;
      showing=true;compare.textContent='Original shape';
      rebuild(mixer.existingAction(clip)?.time??0,{...state,...neutral});
      window.addEventListener('blur',restore);
    }
    function restore(){
      if(!showing)return;
      showing=false;compare.textContent='Hold to compare';
      window.removeEventListener('blur',restore);updateModel();
    }
    compare.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      compare.setPointerCapture(e.pointerId);preview();
    };
    compare.onpointerup=compare.onlostpointercapture=compare.onpointercancel=compare.onblur=restore;
    compare.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();preview()}};
    compare.onkeyup=restore;
    compare.oncontextmenu=e=>e.preventDefault();
  }
  let eyeSide='Both',eyeGroup='Garden',fineEyes=false;
  const selectedEye=()=>eyeSide==='Both'?((state.eyeL||state.eyeShape)===(state.eyeR||state.eyeShape)?state.eyeL||state.eyeShape:null):state['eye'+eyeSide[0]]||state.eyeShape;
  function expressionState76(now=performance.now()){
    const t=expressionTween76;
    if(!t||t.state!==state){expressionTween76=null;return state}
    const p=Math.max(0,Math.min(1,(now-t.start)/300));
    if(p>=1){expressionTween76=null;return state}
    const ease=p*p*(3-2*p),f={...state};
    for(const k of Object.keys(channels))f[k]=t.from[k]+((state[k]||0)-t.from[k])*ease;
    return f;
  }
  function commitExpression76(values,meta,smooth){
    const from=expressionState76();
    const original=Object.fromEntries(Object.keys(channels).map(k=>[k,from[k]||0]));
    Object.assign(state,values,{expr76:meta,mood:'Base',expression:'Mix'});
    expressionTween76=smooth?{state,from:original,start:performance.now()}:null;
    syncReactions();draw();
  }
  function reactionControls(box){
    box.replaceChildren();
    const grid=document.createElement('div');grid.className='chips54';box.append(grid);
    for(const key of Object.keys(reactions)){
      const b=button(key,grid,()=>{state.mood=key;state.expr76=null;expressionTween76=null;syncReactions();draw();record()});
      b.dataset.mood=key;
    }
    const label=document.createElement('label'),range=document.createElement('input'),out=document.createElement('output');
    label.className='range';range.type='range';range.min=0;range.max=100;range.dataset.power='true';
    range.setAttribute('aria-label','Expression intensity');
    range.oninput=()=>{state.moodPower=+range.value;syncReactions();draw()};
    range.onchange=()=>record();
    label.append('Intensity',out,range);box.append(label);
    syncReactions();
  }
  function syncReactions(){
    const key=state.mood||'Base';
    byId('reactions54').querySelector('summary').textContent='Expression · '+key;
    for(const b of document.querySelectorAll('[data-mood]'))b.setAttribute('aria-pressed',b.dataset.mood===key);
    for(const r of document.querySelectorAll('[data-power]')){
      r.value=state.moodPower??85;r.previousElementSibling.textContent=r.value+'%';
    }
  }
  reactionControls(byId('moodBox54'));
  function choice77(parent,label,options,key,onChange=()=>{updateModel();record()}){
    const row=section(parent,label);
    for(const [id,name] of Object.entries(options)){
      const b=button(name,row,()=>{state[key]=id;for(const btn of row.querySelectorAll('button'))btn.setAttribute('aria-pressed',String(btn.dataset.value77===id));onChange()});
      b.dataset.value77=id;b.setAttribute('aria-pressed',String(state[key]===id));
    }
    return row;
  }
  function slider77(parent,label,key,d=50,mode='live'){
    const row=document.createElement('label'),r=document.createElement('input'),o=document.createElement('output');
    row.className='range';r.type='range';r.min=0;r.max=100;r.value=state[key]??d;r.setAttribute('aria-label',label);o.textContent=r.value+'%';
    r.oninput=()=>{state[key]=+r.value;o.textContent=r.value+'%';if(mode==='hair')refreshHair77();else if(mode==='live')liveRebuild72()};r.onchange=mode==='hair'?record:mode==='commit'?()=>{updateModel();record()}:finishRebuild72;
    row.append(label,o,r);parent.append(row);return row;
  }
  function refreshHair77(){
    const detail=(state.strandDetail??50)/50,materials=new Set();
    model?.traverse(m=>{
      if(!m.isMesh||!m.material?.userData?.hair74||materials.has(m.material))return;
      materials.add(m.material);applyHairDetail752(m.material,detail,state);

    });
    draw();
  }
  function eyeMenu(area){
    const box=document.createElement('div');box.className='eye54';
    const bar=(items,current,change)=>{
      const row=document.createElement('div');row.className='chips54';box.append(row);
      for(const item of items){
        const b=button(item,row,()=>{change(item);controls()});
        b.setAttribute('aria-pressed',item===current);
      }
    };
    bar(['Both','Left','Right'],eyeSide,v=>eyeSide=v);
    const hint=document.createElement('small');
    hint.textContent='Character left · '+eyeNames[state.eyeL||state.eyeShape]+'   /   Right · '+eyeNames[state.eyeR||state.eyeShape];
    box.append(hint);
    const fine=document.createElement('details');fine.open=fineEyes;fine.ontoggle=()=>fineEyes=fine.open;
    const sum=document.createElement('summary');sum.textContent='Eye details · iris, pupil & gaze';fine.append(sum);
    for(const [key,label] of [['pupilSize','Pupil size'],['shineX','Catchlight X'],['shineY','Catchlight Y']]){
      const row=document.createElement('label'),r=document.createElement('input'),o=document.createElement('output');
      row.className='range';r.type='range';r.value=state[key]??50;r.setAttribute('aria-label',label);o.textContent=r.value;
      r.oninput=()=>{
        state[key]=+r.value;o.textContent=r.value;
        if(compact)liveRebuild72();else if(!pending)pending=requestAnimationFrame(()=>{pending=0;updateModel()});
      };
      r.onchange=finishRebuild72;row.append(label,o,r);fine.append(row);
    }
    const line=document.createElement('label'),auto=document.createElement('input');
    auto.type='checkbox';auto.checked=state.naturalEyes!==false;
    auto.onchange=()=>{state.naturalEyes=auto.checked;draw();record()};
    line.append(auto,' Natural gaze');fine.append(line);
    const note=document.createElement('small');note.textContent='Details apply to both eyes where visible. Soft details adds a second glint to Classic.';fine.append(note);
    bar(['Garden','Meadow','Cinema','Classic','All'],eyeGroup,v=>eyeGroup=v);
    area.append(box);
    const bottom=document.createElement('div');bottom.className='eye54 eye-fine71';
    const studio=document.createElement('div');studio.className='eye-studio77';fine.open=fineEyes||query77.has('iris77');fine.append(studio);bottom.append(fine);
    choice77(studio,'Iris finish',irisFinishes77,'irisFinish77');
    choice77(studio,'Catchlights',Object.fromEntries(catchlights77.map(x=>[x,x])),'catchlight77');
    const colors=section(studio,'Iris gradient accent');
    const picker=document.createElement('input');picker.type='color';picker.value=state.irisAccent77||'#83b9e5';picker.setAttribute('aria-label','Iris gradient accent');picker.oninput=()=>{state.irisAccent77=picker.value;liveRebuild72()};picker.onchange=finishRebuild72;colors.append(picker);
    for(const [id,label] of Object.entries({'#83b9e5':'Sky','#a889d8':'Lilac','#eead68':'Honey','#78c9ab':'Mint','#f1a6ba':'Rose'})){
      const b=button(label,colors,()=>{state.irisAccent77=id;picker.value=id;updateModel();record()});b.style.borderBottom='4px solid '+id;
    }
    slider77(studio,'Iris size','irisSize77');slider77(studio,'Iris gradient strength','irisAccentPower77');slider77(studio,'Iris depth','irisDepth77');slider77(studio,'Iris edge ring','irisRing77');
    const info=document.createElement('small');info.textContent='Designed for visible irises; vintage ink, closed and dot eyes retain their original shapes. Settings are shared across both eyes.';studio.append(info);
    button('Reset eye details',studio,()=>{Object.assign(state,irisDefaults77,{pupilSize:50,shineX:50,shineY:50,naturalEyes:true});controls();updateModel();record()});
    return bottom;
  }
  function controls(){
    syncNav();
    lab.clear();
    const area=byId('panel');
    if(panels[active][0]==='Footwear'){
      mode='';undo=null;
      return showFootwear(area);
    }
    clearGearTiles(area);area.replaceChildren();
    if(panels[active][0]==='Clothing'&&(state.outfit==='fieldTee'||state.outfit in themes.Custom)){
      printEditor(area,state,button,()=>{record();controls();updateModel()},()=>{
        model.getObjectByName('Torso').material.map.repaint(state);draw();
      },state.outfit==='fieldTee'?'teeArt':printSide,side=>{
        printSide=side;controls();focusPrint(side);
      },record);
    }
    if(panels[active][0]==='Accessories'){
      if(isChristmas805(state.outfit)){const note=document.createElement('p');note.className='note55';note.textContent='Christmas hat, beard and nose are independent. Select None to remove headwear or facial hair.';area.append(note);}
      const filters=section(area,'Accessory collection');
      for(const label of ['Retro','Christmas','Classic','All']){const b=button(label,filters,()=>{accessoryCollection802=label;controls()});b.dataset.accessoryCollection=label;b.setAttribute('aria-pressed',String(label===accessoryCollection802))}
      if(state.outfit in themes.Kaiju||state.outfit in themes.Yokai){const p=document.createElement('p');p.textContent='Hats, bags and necklaces are stored while wearing Kaiju or Yokai.';area.append(p)}
    }
    const eyeFine=panels[active][0]==='Eyes'?eyeMenu(area):null;
    let advanced795=null;
    if(panels[active][0]==='Face'){
      const row=section(area,'Character details');
      for(const [flag,label] of [[false,'Original'],[true,'Soft details']]){
        const b=button(label,row,()=>{if(!!state.softDetails795===flag)return;state.softDetails795=flag;controls();updateModel();record()});
        b.dataset.cute795=String(flag);b.setAttribute('aria-pressed',String(!!state.softDetails795===flag));
      }
      advanced795=document.createElement('details');advanced795.className='wardrobe-fit face-advanced795';advanced795.open=faceAdvanced795||!!mode;
      const title=document.createElement('summary');title.textContent='Fine tune face · sculpt & drag';advanced795.append(title);advanced795.ontoggle=()=>{if(advanced795.isConnected)faceAdvanced795=advanced795.open};
      area.append(advanced795);sculptTools(advanced795);faceTools(advanced795);
    }
    else {mode='';undo=null}
    if(panels[active][0]==='Expressions'){
      expressionPanel76(area,{get:()=>state,keys:Object.keys(channels),labels:channels,button,commit:commitExpression76,
        paint:()=>{expressionTween76=null;syncReactions();draw()},record});
      const liveBox=document.createElement('details');liveBox.className='expr-fine76';
      const liveSum=document.createElement('summary');liveSum.textContent='Live performance · Camera & mic';liveBox.append(liveSum);area.append(liveBox);
      live.panel(liveBox,state,(save=true)=>{draw();if(save)record()},()=>{if(closeUp||shoeClose){closeUp=shoeClose=false;setView(orbit.getAzimuthalAngle());draw()}},motionRecorder.view);
      return;
    }
    if(panels[active][0]==='Face Draw')return editor(area,state,()=>{rebuild(mixer.time);record()},{step:stepHistory,can:d=>!!timeline[cursor+d]});
    if(panels[active][0]==='Skin details'){
      const clear=button('Clear skin details',area,()=>{
        state.freckles='off';
        state.mole='off';
        state.blushOverride='off';
        controls();
        rebuild(mixer.existingAction(clip)?.time??0);
        area.querySelector('[data-key="freckles"][data-value="off"]')?.focus({preventScroll:true});
      });
      clear.disabled=state.freckles==='off'&&state.mole==='off'&&skinBlush(state)==='off';
    }
    const hairKeys=['ombre','blendStart','strandDetail','hairVolume','crownHeight','hairLength',...hairAdjustKeys791];
    const hairPanel=panels[active][0]==='Hair';
    if(hairPanel){
      hairStudio(area);
      if(hairPane795==='color'){
      const dye=section(area,'Gradient pairs');
      const shelf=dye.parentElement,filters=document.createElement('div');
      filters.className='hair-filters';filters.style.marginBottom='7px';
      shelf.insertBefore(filters,dye);
      dye.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(74px,1fr));gap:5px;max-width:100%;';
      function renderDyes(){
        filters.replaceChildren();dye.replaceChildren();
        for(const name of ['Featured','Natural','Fantasy','All']){
          const b=button(name,filters,()=>{dyeFilter=name;renderDyes()});b.dataset.dyeFilter=name;b.setAttribute('aria-pressed',String(dyeFilter===name));
        }
        const selected=selectedDye(state);
        for(const [name,root,tip] of dyeList(dyeFilter)){
          const b=button(name,dye,()=>{
            Object.assign(state,dyeState(name));controls();updateModel();record();
          });
          b.dataset.dye=name;b.title=name+' · '+root+' → '+tip;
          b.setAttribute('aria-pressed',String(selected===name));
          b.style.cssText='position:relative;min-height:42px;padding:5px 3px;font-size:.81rem;line-height:1.12;border:2px solid transparent;'
            +'background:linear-gradient(125deg,'+root+','+tip+');color:white;text-shadow:0 1px 4px #000;box-shadow:inset 0 -21px 24px -20px #18121b;'
            +(selected===name?'outline:2px solid #385540;outline-offset:1px;':'');
          b.textContent='';
          const label=document.createElement('span');label.textContent=name;
          label.style.cssText='display:inline-block;border-radius:5px;padding:1px 3px;background:rgba(20,15,25,.32);';b.append(label);
        }
      }
      renderDyes();
      const tools=section(area,'Color tools');
      button('Solid color',tools,()=>{state.ombre=0;controls();updateModel();record()});
      }else if(hairPane795==='shape'){
        const tools=section(area,'Shape tools');
        tools.parentElement.dataset.hairSetting='tools';
        button('Reset shape',tools,()=>{
          for(const key of ['hairVolume','crownHeight','hairLength','hairSway',...hairAdjustKeys791])state[key]=50;
          controls();updateModel();record();
        });
      }
    }
    const monster=state.outfit in themes.Kaiju;
    if(panels[active][0]==='Body'){
      const box=section(area,'Body proportions')
      box.className='choices tile-grid'
      for(const name of Object.keys(shapes)){
        const b=button(name,box,()=>{
          setBody(state,name);closeUp=shoeClose=false;
          controls();updateModel();setView(orbit.getAzimuthalAngle());record()
        })
        const img=new Image();img.src=bodyCards[name];img.alt='';img.style.cssText='width:100%;height:108px;object-fit:contain;background:#e6efeb'
        b.prepend(img)
        const sample={};setBody(sample,name)
        b.setAttribute('aria-pressed',Object.keys(sample).every(k=>state[k]===sample[k]))
      }
      const bar=section(area,'Body settings')
      const toggle=button(state.labBody?'Use original v32 limbs':'Use Body Lab limbs',bar,()=>{
        state.labBody=!state.labBody;controls();updateModel();record()
      })
      if(monster){toggle.hidden=true;bar.textContent='Kaiju uses its own limb controls in Clothing.'}
      const link=document.createElement('a');link.href='./body-lab.html?v=80.0';link.textContent='Compare all 8 in Body Lab';link.target='_blank';bar.append(link)
    }
    for(const {kind,key,label,values} of panels[active][2]){
      if(['handStyle','gloveTint'].includes(key)&&(state.outfit in themes.Kaiju||state.outfit in themes.Yokai))continue;
      if(key==='gloveTint'&&state.handStyle!=='glove')continue;
      if(hairPanel){
        const colorKeys=['hairColor','hairTip','ombre','blendStart'];
        const shapeKeys=['strandDetail','hairVolume','crownHeight','hairLength',...hairAdjustKeys791];
        if(hairPane795==='styles'?(key!=='hair'||hairTab!=='classic'):hairPane795==='color'?!colorKeys.includes(key):!shapeKeys.includes(key))continue;
      }
      if(key==='hatSize'&&state.hat!=='none'){
        const fitRow=section(area,'Hat fit');
        const hood=['pilot','trailHood','retroAviator'].includes(state.hat);
        for(const [name,size,shift,tilt] of (hood?[['Fitted',85,50,50]]:[['Mini',14,83,62],['Small',49,50,50],['Classic',85,50,50]])){
          const btn=button(name,fitRow,()=>{Object.assign(state,{hatSize:size,hatLift:50,hatShift:shift,hatDepth:50,hatTilt:tilt});closeUp=true;shoeClose=false;controls();updateModel();setView(0);record()});
          btn.dataset.fit=name;btn.setAttribute('aria-pressed',state.hatLift===50&&state.hatSize===size&&state.hatShift===shift&&state.hatDepth===50&&state.hatTilt===tilt);
        }
      }
      if((key.startsWith('hat')&&key!=='hat'&&state.hat==='none')||(key==='bagTint'&&state.bag==='none'))continue;
      if(key==='pants'&&separates(state.outfit)&&state.bottom&&state.bottom!=='auto'&&!(state.outfit in themes['Food stalls']))continue;
      if(['handSize','footSize','volume'].includes(key)&&(!state.labBody||monster))continue;
      if(Object.hasOwn(ends,key)&&(!state.labBody||monster||state.outfit in themes.Yokai))continue;
      if(key==='armTop'){
        const header=section(area,'Limb widths');
        button('Straight · Reset widths',header,()=>{
          for(const k of Object.keys(ends))state[k]=50;
          controls();updateModel();record()
        });
      }
      if(['pupilSize','shineX','shineY'].includes(key))continue;
      if(['lipFullness','lipDepth'].includes(key)&&!Object.hasOwn(volumeMouths,state.mouth))continue;
      if(key==='armLength'&&!(state.outfit in themes.Kaiju||state.outfit in themes.Yokai))continue;
      if(key.startsWith('yokai')&&!(state.outfit in themes.Yokai))continue;
      if(key.startsWith('monster')&&!(state.outfit in themes.Kaiju))continue;
      if(kind==='range'){
        const row=document.createElement('label'),val=document.createElement('output'),input=document.createElement('input');
        row.className='range';input.type='range';input.min=0;input.max=100;input.value=state[key];if(['handSize','footSize','volume'].includes(key))input.max=70;
        const display=v=>hairAdjustKeys791.includes(key)?hairAdjustDisplay791(key,+v):earKeys79.includes(key)?earDisplay79(key,+v):Object.hasOwn(ends,key)?+percent(+v).toFixed(1)+'%':key==='hatSize'?Math.round((['pilot','trailHood','retroAviator'].includes(state.hat)?87+.17*v:isHolidayHat806(state.hat)?100*holidayHatScale806(+v):25+.8*v))+'%':key==='noseDepth'?(+v===100?'Original':+v===0?'Flush':(100-Number(v))+'% in'):key==='hatDepth'?(+v===50?'Center':(+v<50?'Back ':'Front ')+Math.abs(+v-50)*2+'%'):key==='hatLift'||key==='hatShift'||key==='hatTilt'?v-50:['handSize','footSize','volume'].includes(key)?(75+Number(v))+'%':key==='browAngle'?((v-50)*.9).toFixed(1)+'°':key==='browSize'?Math.round(40+v*1.2)+'%':v;
        row.dataset.field=key;input.setAttribute('aria-label',label);val.textContent=display(state[key]);row.append(label,val,input);area.append(row);
        input.oninput=()=>{editFeature(key,Number(input.value));val.textContent=display(+input.value);
          if(key.startsWith('hat')){
            area.querySelectorAll('[data-fit]').forEach(b=>b.setAttribute('aria-pressed','false'));
            if(compact)liveRebuild72();else if(!pending)pending=requestAnimationFrame(()=>{pending=0;updateModel()})
          }else if(panels[active][0]==='Body'){
            area.querySelectorAll('button:not([data-key])').forEach(b=>b.setAttribute('aria-pressed','false'))
            if(compact)liveRebuild72();else if(!pending)pending=requestAnimationFrame(()=>{pending=0;updateModel()})
          }else liveRebuild72();};
        input.onchange=finishRebuild72;
        if(sculptKeys.includes(key)){
          const box=area.querySelector('#sculptBox');
          box.insertBefore(row,box.lastElementChild);
          const show=()=>val.textContent=(+input.value>50?'+':'')+(+input.value-50);
          show();
          input.oninput=()=>{
            state[key]=+input.value;show();
            box.querySelectorAll('[aria-pressed]').forEach(b=>b.setAttribute('aria-pressed','false'));
            if(compact)liveRebuild72();else if(!pending)pending=requestAnimationFrame(()=>{pending=0;updateModel()});
          };
          input.onchange=finishRebuild72;
        }
        if(hairKeys.includes(key)){
          row.dataset.hairSetting=key;
          input.oninput=()=>{
            state[key]=+input.value;val.textContent=display(+input.value);syncDyes();
            if(compact)liveRebuild72();else if(!pending)pending=requestAnimationFrame(()=>{pending=0;updateModel()});
          };
        }
        if(Object.hasOwn(channels,key))input.oninput=()=>{
          state[key]=+input.value;val.textContent=input.value;state.expression='Mix';
          area.querySelectorAll('button:not([data-mood])').forEach(b=>b.setAttribute('aria-pressed','false'));draw();
        };
        if(key.startsWith('mole')&&state.mole==='off')input.disabled=true;
        if(key==='noseDepth'&&state.ink?.noseType?.length){input.disabled=true;row.title='Drawn ink follows the face surface; choose a nose preset to adjust depth.';}
      }else{
        const group=document.createElement('fieldset'),legend=document.createElement('legend'),row=document.createElement('div');
        group.dataset.field=key;legend.textContent=label;group.append(legend,row);area.append(group);row.className=kind==='pick'?'choices tile-grid':'choices';
        if(key==='hairTip')group.dataset.hairSetting=key;
        if(['eyeShape','noseType','mouth','earShape79'].includes(key))group.classList.add('face-catalog70');
        if(key==='hair'){
          if(hairFilter==='all'||isHairPartFilter783())classicParts783(group,row);
          if(isHairPartFilter783())row.hidden=true;
        }
        if(key==='outfit'){
          legend.textContent='Wardrobe';
          const filters=document.createElement('div');filters.className='hair-filters wardrobe-themes';group.insertBefore(filters,row);
          if(Object.hasOwn(shirtLetterDefaults805,state.outfit)){
            const kind=state.outfit,letters=document.createElement('fieldset'),caption=document.createElement('legend'),r=document.createElement('input'),bar=document.createElement('div');
            const race=isRaceBib805(kind);caption.textContent=race?'Race bib number':'Shirt lettering';letters.append(caption);letters.style.cssText='padding:10px;margin:7px 0;border:1px solid #d7cbb6;border-radius:12px;min-width:0';
            bar.style.cssText='display:flex;gap:8px;align-items:center';letters.append(bar);r.type='text';r.maxLength=race?2:16;if(race){r.inputMode='numeric';r.pattern='[0-9]{2}'}r.autocomplete='off';r.spellcheck=false;r.setAttribute('aria-label',race?'Race bib number':'Shirt lettering');r.placeholder=race?'01':kind==='fieldTee'?'Original logo':kind.startsWith('print')?'Custom front text':'Type letters or numbers';r.value=state.shirtText805?.[kind]??shirtLetterDefaults805[kind];r.style.cssText='min-width:0;width:100%;font-size:16px;padding:8px;border-radius:8px';bar.append(r);
            const refresh=()=>{const map=model?.getObjectByName('Torso')?.material?.map;if(map?.repaint){map.repaint(state);draw()}else updateModel();};
            r.oninput=()=>{r.value=cleanShirtLetter805(r.value,kind);state.shirtText805={...state.shirtText805,[kind]:r.value};refresh();syncUSDZ801();syncGLB802()};
            r.onchange=()=>{if(race){r.value=(cleanShirtLetter805(r.value,kind)||'0').padStart(2,'0');state.shirtText805={...state.shirtText805,[kind]:r.value};refresh()}record()};
            button('Reset',bar,()=>{const next={...state.shirtText805};delete next[kind];state.shirtText805=next;r.value=shirtLetterDefaults805[kind];refresh();record()});
            const tip=document.createElement('small');tip.textContent=race?'Type two digits, 00–99.':kind==='fieldTee'||kind.startsWith('print')?'A–Z, 0–9 · up to 16 characters. Text replaces front art; Reset restores it.':'A–Z, 0–9 · up to 16 characters. Blank hides the lettering.';letters.append(tip);
            group.insertBefore(letters,row);
          }
          const fit=document.createElement('details');fit.className='wardrobe-fit';fit.open=fitOpen||query77.has('fabric77');fit.ontoggle=()=>{fitOpen=fit.open};
          const fitTitle=document.createElement('summary');fitTitle.textContent='Fit & fabric';fit.append(fitTitle);
          if(separates(state.outfit)||!(state.outfit in themes.Yokai||state.outfit in themes.Kaiju))group.insertBefore(fit,row);
          if(!(state.outfit in themes.Yokai||state.outfit in themes.Kaiju)){
            const tools=section(fit,'Fabric texture');
            const select=document.createElement('select');select.setAttribute('aria-label','Fabric texture');
            for(const [id,label] of Object.entries(fabrics))select.add(new Option(label,id));
            select.value=state.fabric||'auto';
            select.onchange=()=>{state.fabric=select.value;controls();updateModel();record()};
            tools.append(select);
            const focus=a=>{
              closeUp=shoeClose=false;setView(a);
              orbit.target.y=vertical(1.04,dimensions(state))*bodyHeightScale(state);
              const radius=3.4*Math.max(1,.99/camera.aspect);
              camera.position.set(radius*Math.sin(a),orbit.target.y,radius*Math.cos(a));orbit.update();draw()
            };
            button('Zoom on front',tools,()=>focus(0));
            button('Zoom on back',tools,()=>focus(Math.PI));
            const type=select.value==='auto'?collection[state.outfit]?.[4]||({campus:'knit',vest:'knit',plaid:'tartan',pullover:'knit',knit:'knit',scarf:'knit'})[state.outfit]:select.value;
            choice77(fit,'Outfit Studio · Fabric finish',{classic:'Classic',matte:'Matte',soft:'Soft finish',satin:'Satin'},'fabricFinish77');
            slider77(fit,'Fabric weave detail','fabricDetail77',0,'commit');
            slider77(fit,'Stitch contrast','stitch77',0,'commit');
            if(['stripe','knit','gingham','tartan','twill','fleece','satin','corduroy'].includes(type)){
              const size=document.createElement('label');size.className='range';size.textContent='Pattern size';
              const slider=document.createElement('input'),value=document.createElement('output');
              slider.type='range';slider.min=0;slider.max=100;slider.value=state.fabricSize??50;
              value.value=slider.value;slider.oninput=()=>value.value=slider.value;
              slider.onchange=()=>{state.fabricSize=+slider.value;updateModel();record()};
              size.append(value,slider);tools.parentElement.append(size);
            }
          }
          if(separates(state.outfit)){
            const mix=section(fit,'Mix & Match')
            mix.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:10px'
            const choose=(title,key,items,tint,base)=>{
              const box=document.createElement('div'),label=document.createElement('label'),sel=document.createElement('select')
              box.dataset.field=key;label.textContent=title;label.style.cssText='display:block;font-weight:600'
              for(const [id,title] of Object.entries(items))sel.add(new Option(title,id))
              sel.value=state[key]||Object.keys(items)[0];sel.style.cssText='display:block;width:100%;min-width:0;margin:6px 0'
              sel.onchange=()=>{
                state.bottom??='auto'
                if(key==='bottom'&&sel.value!=='auto')state.bottomColor??=state.pants
                state[key]=sel.value
                if(key==='bottom')delete state.trouserCut
                controls();updateModel();record()
              }
              label.append(sel);box.append(label);box.style.minWidth='0';mix.append(box)
              if(tint&&sel.value!=='off'&&sel.value!=='auto'){
                const picker=document.createElement('input');picker.type='color';picker.value=state[tint]||base
                picker.setAttribute('aria-label',title+' color');picker.style.cssText='height:34px;width:100%;padding:2px'
                picker.onchange=()=>{state[tint]=picker.value;updateModel();record()};box.append(picker)
              }
            }
            choose('Bottom','bottom',bottoms,'bottomColor',state.pants)
            choose('Outerwear','outer',{off:'None',vest:'Open vest',jacket:'Open jacket'},'outerColor','#28364d')
            const note=document.createElement('small');note.style.gridColumn='1/-1'
            note.textContent=state.outer&&state.outer!=='off'?'Outerwear covers the back print. Choose None to reveal it.':'Choose a bottom to keep it when you change tops.'
            mix.append(note)
            button('Reset layers',mix,()=>{
              for(const key of ['bottom','bottomColor','outer','outerColor','trouserCut','socks','sockColor'])delete state[key]
              state.pants=catalog[state.outfit][2];controls();updateModel();record()
            })
            if(state.bottom&&state.bottom!=='auto'&&state.bottom!=='full'){
              const socks=document.createElement('div');socks.dataset.field='socks';socks.style.gridColumn='1/-1';mix.append(socks)
              layerChoice(socks,'Socks','socks',{off:'Bare',ankle:'Ankle',crew:'Crew',high:'High'},'sockColor','#f7eddb')
            }
          }else{
            const hint=document.createElement('p');hint.textContent='One-piece outfit · Your layers return when you select a separate top.'
            if(fit.parentNode)fit.append(hint)
          }
          for(const title of ['All',TOKYO_THEME,...Object.keys(themes)]){
            const filter=button(title,filters,()=>{theme=title;controls();});
            filter.dataset.wardrobeTheme=title;
            filter.setAttribute('aria-pressed',theme===title);
            if(theme===title)requestAnimationFrame(()=>{
              if(!filter.isConnected)return;
              const a=filter.getBoundingClientRect(),b=filters.getBoundingClientRect();
              if(a.right>b.right)filters.scrollLeft+=a.right-b.right+4;
              if(a.left<b.left)filters.scrollLeft-=b.left-a.left+4;
            });
          }
          if(theme==='All'||theme===TOKYO_THEME){
            const selected=selectedTokyo(state);
            for(const preset of tokyoPresets){
              const b=button(preset.name,row,()=>{
                applyTokyo(state,preset);const angle=orbit.getAzimuthalAngle();
                closeUp=shoeClose=false;printSide='print';
                controls();updateModel();setView(angle);record();
                area.querySelector('[data-key="tokyo"][data-value="'+preset.outfit+'"]')?.focus({preventScroll:true});
              });
              const img=new Image(144,104);img.alt='';img.loading='lazy';img.decoding='async';img.src=wardrobeCards['tokyo-'+preset.outfit];b.prepend(img);
              b.dataset.key='tokyo';b.dataset.value=preset.outfit;
              b.setAttribute('aria-pressed',String(selected===preset));
            }
          }
        }
        if(kind==='color'){
          const picker=document.createElement('input');picker.type='color';
          picker.value=state[key]||({browColor:state.hairColor,beardColor:state.hairColor,lipColor:Object.hasOwn(volumeMouths,state.mouth)?'#b86c69':'#8e514d',pupilColor:'#2b232a',mouthInteriorColor:'#efa9ba',shoeColor:'#423a48',sleeveColor:state.shirt,accentColor:catalog[state.outfit][3]})[key]||'#333333';
          picker.setAttribute('aria-label','Custom '+label);picker.title='Custom '+label;
          // Safari emits changes while its native color sheet is still open.
          // Keep this exact input mounted; updating the entire panel here
          // dismisses the sheet on iOS.
          let colorTimer72=0;
          const updateColor72=()=>{
            const value=picker.value.toLowerCase();
            if(state[key]!==value){editFeature(key,value);liveRebuild72();if(key==='hatTint'||key==='bagTint'){const type=key==='hatTint'?'hat':'bag',image=Array.from(area.querySelectorAll('button[data-key="'+type+'"]')).find(b=>b.dataset.value===state[type])?.querySelector('img');if(image)gearTile(image,type,state[type],state)}}
            for(const swatch of row.querySelectorAll('button[data-key]'))swatch.setAttribute('aria-pressed',String(swatch.dataset.value.toLowerCase()===value));
            clearTimeout(colorTimer72);colorTimer72=setTimeout(()=>{if(rebuildTimer72)updateModel();record()},260);
          };
          picker.oninput=updateColor72;picker.onchange=updateColor72;
          picker.onblur=()=>{clearTimeout(colorTimer72);if(rebuildTimer72)updateModel();record()};
          row.append(picker);
        }
        const visible=key==='hair'?(isHairPartFilter783()?{}:hairFilter==='lab'?cuts:hairFilter==='all'?{...hairGroups.softWS,...hairGroups.softWL,...hairGroups.softMS,...hairGroups.softML,...hairGroups.feather,...hairGroups.revival,...hairGroups.studio34,...hairGroups.fringe,...values,...cuts}:hairGroups[hairFilter]):key==='hairColor'?{...shades,...values}:values;
        for(const [value,name] of Object.entries(visible)){
          if(['hat','bag'].includes(key)&&value!=='none'&&value!==state[key]&&accessoryCollection802!=='All'){const retro=Object.hasOwn(key==='hat'?retroHats802:retroBags802,value),holiday=key==='hat'&&isHolidayHat806(value);if(key==='hat'&&holiday){if(accessoryCollection802==='Classic')continue;}else if(accessoryCollection802==='Christmas'){if(key==='hat')continue;}else if(retro!==(accessoryCollection802==='Retro'))continue}
          if(key==='eyeShape'&&eyeGroup!=='All'&&eyeGroup!==(cinemaEyes[value]?'Cinema':gardenEyes[value]?'Garden':meadowEyes[value]?'Meadow':'Classic'))continue;
          if(key==='outfit'&&theme!=='All'&&(theme===TOKYO_THEME||!Object.hasOwn(themes[theme]||{},value)))continue;
          const b=button(kind==='color'?'':key==='hair'?cuts[value]||name:name,row,()=>{
            if(key==='outfit'){
              if(!(value in themes.Custom && state.outfit in themes.Custom)){
                state.shirt=catalog[value][1];if(value!==state.outfit&&!(state.outfit in themes.Custom&&value in themes.Custom)){delete state.fabric;delete state.fabricSize; if(isChristmas805(value)){delete state.accentColor;delete state.sleeveColor;}}
                if(state.bottom&&state.bottom!=='auto'||value in collection||isChristmas805(value)||!pantsAllowed(value)||!pantsAllowed(state.outfit)||!trouserCuts[state.trouserCut]?.[1])state.pants=catalog[value][2];printSide='print';
              }
              if(isChristmas805(value))equipChristmas806(state,value);
              closeUp=shoeClose=false;
              if(value in themes.Custom)setView(printSide==='print'?0:Math.PI);
            }
            const time=['hair','bag','hat'].includes(key)?(mixer.existingAction(clip)?.time??0):0;
            const keepChoices=['hair','hat','bag'].includes(key);
            if(keepChoices&&state[key]===value&&!(key==='hair'&&state.hairMix)){if(key==='hair')focusHairPart782();return;}
            const movedLayout=key==='hair';
            const before=movedLayout?b.getBoundingClientRect().top:0;
            editFeature(key,value);
            if(keepChoices){
              for(const choice of area.querySelectorAll('button[data-key="'+key+'"]'))
                choice.setAttribute('aria-pressed',choice.dataset.value===value);
              if(key==='hair'){syncPartChoices783(area);syncHairOptions(area);}
              if(movedLayout){
                const shift=b.getBoundingClientRect().top-before;
                if(shift)scroller().scrollTop+=shift;
              }
            }else controls();
            if(['hat','bag'].includes(key)){const y=scroller().scrollTop;controls();scroller().scrollTop=y;}
            if(keepChoices&&pending){cancelAnimationFrame(pending);pending=0;}
            rebuild(time);
            if(key==='outfit')setView(orbit.getAzimuthalAngle());
            if(key==='hair'){focusHairPart782();record();}
            if(key==='earShape79'){closeUp=true;shoeClose=false;setView(earView79);record();}
            if(key==='hat'){closeUp=true;shoeClose=false;setView(value==='none'?0:.52)}
            if(key==='bag'){
              // Reset a previous hat close-up before turning to a bag.
              if(closeUp||shoeClose){closeUp=shoeClose=false;setView(0);}
              const target=orbit.target;
              const delta=camera.position.clone().sub(target);
              target.y=vertical(1.1,dimensions(state))*bodyHeightScale(state);
              const heading=['pack','boxPack','cub',...retroPack802].includes(value)?Math.PI-.28:.28;
              const horizontal=Math.hypot(delta.x,delta.z);
              camera.position.copy(target).add(new T.Vector3(Math.sin(heading)*horizontal,delta.y,Math.cos(heading)*horizontal));
              orbit.update();draw();
            }
            if(key==='chain'){closeUp=shoeClose=false;setView(0)}
            const buttons=area.querySelectorAll('button');
            Array.from(buttons).find(item=>item.dataset.key===key&&item.dataset.value===value)?.focus({preventScroll:true});
          });
          if(kind==='pick'){
            const img=document.createElement('img');img.alt='';img.loading='lazy';img.decoding='async';img.width=144;img.height=104;if(['hat','bag'].includes(key)&&value!=='none'){
              img.style.background='radial-gradient(ellipse,#fffdf6,#eee8dc)';
              gearTile(img,key,value,state);
            }else if(key==='handStyle'){img.src=handCards802[value];img.style.cssText='aspect-ratio:10/9;height:auto;object-fit:contain;border-radius:12px;background:#f1eadc';}else if(key==='earShape79'){img.src=earCards79[value];img.width=img.height=224;img.style.cssText='aspect-ratio:1;height:auto;object-fit:contain;border-radius:12px;background:#efeade';}
            else if(holidayPartsCards806[value])img.src=holidayPartsCards806[value];
            else if(key==='mouth'&&mouthCards772[value])img.src=mouthCards772[value];
            else if(faceCards70[key]?.[value])img.src=faceCards70[key][value];
            else if(['mouth','noseType','eyeShape'].includes(key)&&cards63[value])img.src=cards63[value];
            else if(key==='eyeShape'&&eyeCards[value])img.src=eyeCards[value];
            else if(key==='face')lab.faceTile(img,value);
            else if(key==='build'){
              img.width=180;img.height=130;
              img.style.cssText='aspect-ratio:18/13;object-fit:contain;background:#f1eadc;height:auto;border-radius:12px';
              img.src=bodyCards['build-'+value];
            }
            else if(key==='outfit')img.src=christmasCards805[value]||wardrobeCards[value];
            else if(key==='hair'){img.dataset.card75='cut-'+value;if(hairCards75[img.dataset.card75])img.src=hairCards75[img.dataset.card75];img.width=img.height=192;img.style.cssText='aspect-ratio:1;background:#efeade;height:auto;border-radius:12px;object-fit:contain';} else img.src=gearTiles[key+'-'+value]||looks[key+'-'+value]|| (key==='outfit'&&value in looks?looks[value]:value in themes.Custom?previews[value]:key==='lashStyle'?lashIcon(value):tiles[key+'-'+value]);
            
            b.prepend(img);
          }
          b.dataset.key=key;b.dataset.value=value;b.setAttribute('aria-pressed',(key==='outfit'&&theme==='All'&&selectedTokyo(state)?null:key==='hair'&&state.hairMix?null:key==='eyeShape'?selectedEye():key==='blush'?skinBlush(state):state[key])===value);
          if(kind==='color'){b.className='swatch';b.style.background=value;b.setAttribute('aria-label',label+' '+name);b.title=name;}
        }
      }
    }
    if(panels[active][0]==='Ears'){
      const reset=button('Reset ear adjustments',area,()=>{for(const k of earKeys79)state[k]=50;controls();updateModel();record();});reset.className='restore55';
      const note=document.createElement('small');note.className='note55';note.textContent='Both ears are linked. Use Front, Side or Back to inspect the shape; earrings follow the lobe.';area.append(note);
    }
    if(advanced795)area.append(advanced795);
    if(eyeFine)area.append(eyeFine);
    if(panels[active][0]==='Mouth'){
      const detail=document.createElement('details');detail.className='wardrobe-fit mouth-blend70';detail.open=mouthBlendOpen;detail.ontoggle=()=>mouthBlendOpen=detail.open;
      const summary=document.createElement('summary');summary.textContent='Mouth blend shapes · Live preview';detail.append(summary);
      const row=document.createElement('div');row.className='hair-filters';detail.append(row);
      const keys=['Smile','JawOpen','Talk','A','E','I','O','U'];
      function test(name){
        for(const k of keys)state[k]=name===k?100:0;
        state.mood='Base';state.expression='Mix';state.expr76=null;expressionTween76=null;syncReactions();draw();record();refreshControls();
      }
      for(const [name,label] of [['Reset','Neutral'],['Smile','Smile'],['JawOpen','Open'],['A','A'],['E','E'],['I','I'],['O','O'],['U','U'],['Talk','Talk']]){
        const b=button(label,row,()=>test(name));b.dataset.mouthPose70=name;
      }
      const sliders=new Map();
      for(const key of ['Smile','JawOpen','A','E','I','O','U']){
        const label=document.createElement('label'),input=document.createElement('input'),out=document.createElement('output');
        label.className='range';label.textContent=key==='JawOpen'?'Jaw open':key;input.type='range';input.min='0';input.max='100';input.value=state[key]||0;input.setAttribute('aria-label','Mouth '+key);out.textContent=input.value;
        input.oninput=()=>{state[key]=Number(input.value);state.mood='Base';state.expression='Mix';state.expr76=null;expressionTween76=null;syncReactions();out.textContent=input.value;draw();refreshControls()};input.onchange=record;
        label.append(out,input);detail.append(label);sliders.set(key,[input,out]);
      }
      function refreshControls(){
        for(const [key,[input,out]] of sliders){input.value=state[key]||0;out.textContent=input.value}
        for(const b of row.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.mouthPose70==='Reset'?keys.every(k=>!state[k]):state[b.dataset.mouthPose70]===100&&keys.every(k=>k===b.dataset.mouthPose70||!state[k])));
      }
      refreshControls();
      const note=document.createElement('p');note.textContent='3D lip styles use sculpted upper and lower lip meshes. These shapes also respond to camera, mic and GLB animation.';detail.append(note);
      const mouthGrid=area.querySelector('[data-field="mouth"]');mouthGrid?.after(detail);
    }
    if(hairPanel)syncHairOptions(area);
  }
  function refresh(){previous=null;editing=false;toolsIK.hidden=true;editPose.textContent='Edit pose · IK';editPose.setAttribute('aria-pressed','false');mode="";undo=null;controls();rebuild();}
  byId('frame').onclick=()=>{
    if(printClose){setView(orbit.getAzimuthalAngle());return}
    if(panels[active][0]==='Footwear'&&workspace==='studioCustomize'){
      shoeClose=!shoeClose;closeUp=false;setView(shoeClose?.95:orbit.getAzimuthalAngle());return;
    }
    if(shoeClose)closeUp=shoeClose=false;else closeUp=!closeUp;
    setView(orbit.getAzimuthalAngle());
  };
  byId('shuffle').onclick=()=>{
    
    delete state.hairMix;delete state.blushOverride;delete state.ink;delete state.eyeL;delete state.eyeR;state.mood='Base';
    for(const [,,fields] of panels)for(const field of fields){
      if(field.key==='noseDepth'){state.noseDepth=100;continue}
      if(Object.hasOwn(channels,field.key)){state[field.key]=0;continue}
      const keys=Object.keys(field.values||{});
      state[field.key]=field.kind==='range'?Math.round(Math.random()*(['handSize','footSize','volume'].includes(field.key)?70:100)):keys[Math.floor(Math.random()*keys.length)];
    }
    state.expression='Custom';closeUp=false;setView(.12);refresh();byId('status').textContent='Character randomized.';
  };
  byId('front').onclick=()=>setView(0);byId('side').onclick=()=>setView(Math.PI/2);byId('back').onclick=()=>setView(Math.PI);
  function zoom(factor){
    const v=camera.position.clone().sub(orbit.target);
    v.setLength(T.MathUtils.clamp(v.length()*factor,orbit.minDistance,orbit.maxDistance));
    camera.position.copy(orbit.target).add(v);orbit.update();
  }
  byId('zoomIn').onclick=()=>zoom(.85);byId('zoomOut').onclick=()=>zoom(1.18);
  byId('reset').onclick=()=>{live.clear();angle.value=-45;left.value=right.value=0;byId('leftArmValue').textContent=byId('rightArmValue').textContent='0°';armClearance.value=12;armValue.textContent='12°';armSpread.value=0;spreadValue.textContent='0°';theme='All';state={...defaults,...roundChibi};pose.value='A-pose';motion.value='';playback(false);closeUp=false;setView(.13);refresh();byId('status').textContent='Defaults restored.';};
  function download(blob,name){
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  }
  const file=byId('projectFile'),notice=byId('fileStatus');
  const backup=byId('downloadCharacter'),send=byId('shareCharacter');
  const prefix='mushroom:character:';
  let backupFile;
  const titleField=byId('titleField'),cards=byId('cards'),shelf=byId('shelf');
  const query=byId('gallerySearch'),favorites=byId('galleryFavorites'),browse=byId('browse');
  function newSaveKey(){
    let stamp=Date.now();
    while(localStorage.getItem(prefix+stamp)!==null)stamp++;
    return prefix+stamp;
  }
  function openGallery(show){
    shelf.hidden=!show;
    browse.setAttribute('aria-expanded',String(show));
    if(show)listSaves();
  }
  browse.onclick=()=>openGallery(shelf.hidden);
  query.oninput=favorites.onchange=listSaves;
  function listSaves(focusKey,focusAction){
    const entries=[];
    try{
      for(const key of Object.keys(localStorage)){
        if(!key.startsWith(prefix))continue;
        try{
          const data=JSON.parse(localStorage.getItem(key));
          if(data?.version!=='Mushroom-1')continue;
          entries.push({key,data,title:typeof data.title==='string'&&data.title.trim()||'Character'});
        }catch{}
      }
    }catch{
      cards.textContent='Browser storage is unavailable.';
      return;
    }
    entries.sort((a,b)=>Number(b.data.favorite===true)-Number(a.data.favorite===true)||
      Number(b.key.slice(prefix.length))-Number(a.key.slice(prefix.length)));
    cards.replaceChildren();
    const term=query.value.trim().toLocaleLowerCase();
    for(const {key,data,title} of entries){
      if(favorites.checked&&data.favorite!==true||!title.toLocaleLowerCase().includes(term))continue;
      const card=document.createElement('article');
      const main=document.createElement('button');
      main.type='button';main.className='gallery-open';
      if(typeof data.thumb==='string'&&data.thumb.startsWith('data:image/png;base64,')){
        const image=document.createElement('img');
        image.src=data.thumb;image.alt='';image.loading='lazy';image.width=96;image.height=96;
        main.append(image);
      }else{
        const placeholder=document.createElement('span');placeholder.className='gallery-placeholder';
        placeholder.textContent='No preview';main.append(placeholder);
      }
      const name=document.createElement('strong');name.textContent=title;
      main.append(name);main.setAttribute('aria-label','Open '+title);
      main.onclick=()=>{
        try{loadText(localStorage.getItem(key),title)}
        catch{notice.textContent='Could not open that browser save.'}
      };
      const actions=document.createElement('div');actions.className='gallery-actions';
      function action(label,id,fn){
        const control=document.createElement('button');control.type='button';control.textContent=label;
        control.onclick=fn;actions.append(control);
        if(key===focusKey&&id===focusAction)requestAnimationFrame(()=>control.focus({preventScroll:true}));
        return control;
      }
      function update(change,actionId,copy=false){
        try{
          const current=JSON.parse(localStorage.getItem(key));
          if(current?.version!=='Mushroom-1')throw Error('Missing save');
          const destination=copy?newSaveKey():key;
          localStorage.setItem(destination,JSON.stringify({...current,...change}));
          if(copy||actionId==='rename')query.value='';
          if(copy)favorites.checked=false;
          listSaves(destination,actionId);
          notice.textContent=copy?'Character duplicated.':'Character updated.';
        }catch{notice.textContent='Could not update the gallery. Browser storage may be full.'}
      }
      const star=action(data.favorite===true?'★':'☆','star',()=>update({favorite:data.favorite!==true},'star'));
      star.setAttribute('aria-label','Favorite '+title);
      star.setAttribute('aria-pressed',String(data.favorite===true));
      action('Rename','rename',()=>{
        const next=prompt('Character name',title)?.trim().slice(0,40);
        if(next&&next!==title)update({title:next},'rename');
      });
      action('Duplicate','duplicate',()=>update({title:title.slice(0,33)+' (copy)',favorite:false},'duplicate',true));
      card.append(main,actions);cards.append(card);
    }
    if(!cards.children.length)cards.textContent=entries.length?'No characters match your filters.':'No characters saved in this browser yet.';
  }
  window.addEventListener('storage',event=>{
    if(!shelf.hidden&&(event.key===null||event.key.startsWith(prefix)))listSaves();
  });
  byId('saveCharacter').onclick=()=>{
    const title=titleField.value.trim()||'Character '+new Date().toLocaleTimeString();
    titleField.value=title;draw();const mini=document.createElement('canvas');mini.width=mini.height=96;
    const side=Math.min(canvas.width,canvas.height);
    mini.getContext('2d').drawImage(canvas,(canvas.width-side)/2,(canvas.height-side)/2,side,side,0,0,96,96);
    const text=JSON.stringify({title,thumb:mini.toDataURL(),version:'Mushroom-1',state,rig:rigSettings(),pose:pose.value,motion:motion.value,light:+angle.value,playing});
    const stamp=Date.now();
    try{
      const key=newSaveKey();
      localStorage.setItem(key,text);
      if(localStorage.getItem(key)!==text)throw Error();
      query.value='';favorites.checked=false;openGallery(true);
      notice.textContent='Saved in this browser. Use Load Character to reopen or download a backup.';
    }catch{
      notice.textContent='Browser storage unavailable or full. Save the JSON below to keep this character.';
    }
    backupFile=new File([text],'Mushroom-'+stamp+'.json',{type:'application/json'});
    if(backup.href)URL.revokeObjectURL(backup.href);
    backup.href=URL.createObjectURL(backupFile);backup.download=backupFile.name;
    byId('backupActions').hidden=false;
    send.hidden=!navigator.share;
  };
  send.onclick=async()=>{
    try{await navigator.share({files:[backupFile]})}
    catch(e){if(e.name!=='AbortError')notice.textContent='File sharing unavailable. Use Download JSON.'}
  };
  byId('loadCharacter').onclick=()=>file.click();
  file.onchange=async()=>{
    const source=file.files[0];if(!source)return;
    file.value='';
    try{loadText(await source.text(),source.name)}
    catch{notice.textContent='Choose a valid Mushroom character JSON.'}
  };
  function loadText(text,name){
      const data=readProject(text);
      titleField.value=String(JSON.parse(text).title||'').slice(0,40);openGallery(false);live.clear();state=data.state;angle.value=data.light;
      pose.value=data.pose;motion.value=data.motion;
      for(const el of [armClearance,armSpread,left,right]){
        el.value=data.rig[el.id];byId(el.id+'Value').textContent=el.value+'°';
      }
      printSide='print';hairTab='classic';hairPane795='styles';hairFilter=selectedHairCollection795();theme=state.outfit in themes.Custom?'Custom':'All';playing=data.playing;
      closeUp=false;setView(0);refresh();result.hidden=true;
      byId('backupActions').hidden=true;byId('usdzMotion').value='animated';syncUSDZ801();notice.textContent='Loaded '+name;record();
  };
  const photo=byId('photoStudio'),guide=byId('photoGuide');
  const workspaceTabs=[...document.querySelectorAll('[data-studio-mode]')];
  function alignStudioDock(){
    if(tabletLayout.matches){scrollToPanel(0);return}
    const anchor=byId('studioDockAnchor'),stage=document.querySelector('main .stage');
    const inset=matchMedia('(max-width:760px)').matches?stage.getBoundingClientRect().height:0;
    const y=anchor.getBoundingClientRect().top;
    if(y<inset-1)window.scrollBy(0,y-inset);
  }
  for(const tab of workspaceTabs)tab.onclick=()=>{
    const next=tab.dataset.studioMode;
    if(next===workspace){alignStudioDock();return}
    if(workspace==='studioCustomize'){void motionRecorder.stop();live.stopMic();live.stopCamera()}
    if(workspace==='studioMotion'&&editing)toggleIK(false);
    if(next!=='studioProject'&&photo.open){photo.open=false;updatePhoto()}
    workspace=next;
    if(next==='studioCustomize')schedule65();
    for(const button of workspaceTabs){
      const selected=button.dataset.studioMode===workspace;
      button.setAttribute('aria-pressed',selected);
      byId(button.dataset.studioMode).hidden=!selected;
    }
    if(next==='studioMotion'){closeUp=shoeClose=false;setView(orbit.getAzimuthalAngle())}
    else byId('frame').textContent=(closeUp||shoeClose)?'Full body':next==='studioCustomize'&&panels[active][0]==='Footwear'?'Shoe view':'Face view';
    alignStudioDock();
  };

  const ratio=byId('photoRatio'),background=byId('photoBg');
  function photoCrop(width,height){
    const w=Math.min(width,height*Number(ratio.value));
    const h=w/Number(ratio.value);
    return [(width-w)/2,(height-h)/2,w,h];
  }
  function updatePhoto(){
    guide.hidden=!photo.open;
    canvas.style.backgroundColor=photo.open?background.value:'';
    if(!photo.open)return;
    const bounds=canvas.getBoundingClientRect(),parent=guide.offsetParent.getBoundingClientRect();
    const [,,width,height]=photoCrop(bounds.width,bounds.height);
    Object.assign(guide.style,{
      left:(bounds.left-parent.left+bounds.width/2)+'px',
      top:(bounds.top-parent.top+bounds.height/2)+'px',
      width:width+'px',height:height+'px'
    });
  }
  photo.ontoggle=ratio.onchange=background.onchange=updatePhoto;
  new ResizeObserver(updatePhoto).observe(canvas);
  byId('png').onclick=()=>{
    const status=byId('status');
    try{
      photoHigh=true;const bounds=canvas.getBoundingClientRect();fitRenderBuffer(bounds.width,bounds.height);draw(false);
      const [x,y,w,h]=photo.open?photoCrop(canvas.width,canvas.height):[0,0,canvas.width,canvas.height];
      const output=document.createElement('canvas');output.width=Math.round(w);output.height=Math.round(h);
      const context=output.getContext('2d');
      if(photo.open&&background.value){
        context.fillStyle=background.value;context.fillRect(0,0,output.width,output.height);
      }
      context.drawImage(canvas,x,y,w,h,0,0,output.width,output.height);
      output.toBlob(blob=>{
        if(blob){download(blob,'mushroom-portrait.png');status.textContent='PNG created.'}
        else status.textContent='Could not create the image. Please try again.';
      },'image/png');
    }catch{status.textContent='Could not create the image. Please try again.'}
    finally{photoHigh=false;const bounds=canvas.getBoundingClientRect();fitRenderBuffer(bounds.width,bounds.height);draw()}
  };
  const exportButton=byId('glb'),result=byId('exportResult');
  const exportClips=new Map();
  for(const name of Object.keys(motions)){
    const label=document.createElement('label');
    label.style.cssText='display:flex;align-items:center;gap:5px;min-height:36px';
    const checkbox=document.createElement('input');
    checkbox.type='checkbox';checkbox.style.width='18px';checkbox.style.height='18px';
    label.append(checkbox,name);
    byId('exportClips').append(label);
    exportClips.set(name,checkbox);
  }
  const save=byId('saveGlb'),share=byId('shareGlb'),status=byId('status');
  let preparedFile,glbUrl,glbKey;
  const safeExportName802=v=>String(v).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const selectedClips802=()=>[...new Set([motion.value||pose.value,...[...exportClips].filter(([,box])=>box.checked).map(([name])=>name)])];
  const keyGLB802=()=>JSON.stringify({state,clips:selectedClips802(),rig:rigSettings(),title:titleField.value});
  function invalidateGLB802(){
    if(glbUrl){const old=glbUrl;setTimeout(()=>URL.revokeObjectURL(old),60000)}
    preparedFile=glbUrl=glbKey=null;result.hidden=true;save.removeAttribute('href');
  }
  function syncGLB802(){if(glbKey&&glbKey!==keyGLB802())invalidateGLB802()}
  for(const box of exportClips.values())box.addEventListener('change',syncGLB802);
  titleField.addEventListener('input',syncGLB802);
  save.addEventListener('click',e=>{syncGLB802();if(!preparedFile)e.preventDefault()});
  function clipForExport802(rig,name,opts){
    const result=rig.clip(name,{...opts,tempo:100});
    const scale=Object.hasOwn(motions,name)?100/Math.max(1,opts.tempo||100):1;
    if(scale!==1){for(const track of result.tracks)track.scale(scale);result.duration*=scale;result.strideTime*=scale}
    return {clip:result,scale};
  }
  share.onclick=async()=>{
    syncGLB802();if(!preparedFile)return;
    try{
      await navigator.share({files:[preparedFile]});
    }catch(error){
      if(error.name!=='AbortError')byId('saveInfo').textContent='Sharing unavailable. Tap Download GLB or open this page in Safari.';
    }
  };
  exportButton.onclick=async()=>{
    if(exportButton.disabled)return;
    exportButton.disabled=true;
    exportButton.textContent='Preparing…';
    status.textContent='Building the rig and animation…';
    invalidateGLB802();
    const exportKey=keyGLB802(),snapshot=structuredClone(state),names=selectedClips802(),selected=names[0],title=titleField.value.trim();
    const options={...rigSettings(),mix:snapshot.mix,targets:snapshot.targets};
    let copy,exportRig;
    try{
      copy=character(snapshot);exportRig=autoRig(copy);
      const animations=names.map(name=>clipForExport802(exportRig,name,options).clip);
      const data=await new GLTFExporter().parseAsync(copy,{binary:true,animations,trs:true});
      const header=new DataView(data);
      if(header.getUint32(0,true)!==0x46546c67 || header.getUint32(8,true)!==data.byteLength){
        throw new Error('Incomplete GLB file');
      }
      if(exportKey!==keyGLB802())throw Error('Character or motion changed. Export again.');
      const filename=(safeExportName802(title)||'mushroom-character')+'-'+safeExportName802(snapshot.outfit)+'-'+safeExportName802(selected)+'-'+Date.now().toString(36)+'.glb';
      const file=new File([data],filename,{type:'application/octet-stream'});
      const url=URL.createObjectURL(file);
      preparedFile=file;glbKey=exportKey;glbUrl=url;
      save.href=url;
      save.download=filename;
      share.hidden=true;
      try{
        share.hidden=!(navigator.share && navigator.canShare?.({files:[file]}));
      }catch{ /* File sharing can be restricted in embedded browsers. */ }
      byId('fileInfo').textContent=filename+' · '+(file.size/1048576).toFixed(2)+' MB · '+animations.length+' '+(animations.length===1?'clip':'clips');
      byId('saveInfo').textContent=share.hidden?'If the download did not start, tap Download GLB.':'Tap Share, then Save to Files, or download directly.';
      result.hidden=false;
      status.textContent='';
      result.scrollIntoView({block:'nearest'});
      save.click();
    }catch(error){
      console.error('GLB export failed',error);
      status.textContent=result.hidden?'GLB export failed. '+error.message:'Tap Download GLB to save the prepared file.';
    }finally{
      exportRig?.skeleton.dispose();
      if(copy)disposeCharacter(copy);
      exportButton.disabled=false;
      exportButton.textContent='Export GLB';
    }
  };
  const usdzButton=byId('usdz'),usdzResult=byId('usdzResult'),usdzSave=byId('saveUsdz'),usdzAR=byId('openUsdz'),usdzShare=byId('shareUsdz');
  let usdzFile,usdzUrl,usdzKey;
  const selectedUSDZ801=()=>motion.value||'Idle';
  function keyUSDZ801(){
    return JSON.stringify({state,pose:pose.value,motion:selectedUSDZ801(),rig:rigSettings(),
      title:titleField.value,height:byId('usdzHeight').value,mode:byId('usdzMotion').value});
  }
  function invalidateUSDZ801(){
    if(usdzUrl){const old=usdzUrl;setTimeout(()=>URL.revokeObjectURL(old),60000)}
    usdzUrl=usdzFile=usdzKey=null;usdzResult.hidden=true;
    usdzSave.removeAttribute('href');usdzAR.removeAttribute('href');
  }
  function syncUSDZ801(){
    byId('usdzMotion').querySelector('[value="animated"]').textContent='Animate · '+selectedUSDZ801()+' + face';
    if(usdzKey&&usdzKey!==keyUSDZ801())invalidateUSDZ801();
  }
  byId('usdzMotion').addEventListener('change',syncUSDZ801);
  byId('usdzHeight').addEventListener('change',syncUSDZ801);
  titleField.addEventListener('input',syncUSDZ801);
  for(const link of [usdzSave,usdzAR])link.addEventListener('click',e=>{
    syncUSDZ801();if(!usdzFile)e.preventDefault();
  });

  usdzShare.onclick=async()=>{syncUSDZ801();try{if(usdzFile)await navigator.share({files:[usdzFile]});}catch(e){if(e.name!=='AbortError')byId('usdzHint').textContent='Use Download USDZ and open it in Files.'}};
  usdzButton.onclick=async()=>{
    if(usdzButton.disabled||!model)return;usdzButton.disabled=true;usdzButton.textContent='Preparing…';
    invalidateUSDZ801();
    const animated=byId('usdzMotion').value==='animated',selected=selectedUSDZ801(),exportKey=keyUSDZ801();
    const snapshot=structuredClone(state),opts={...rigSettings(),mix:snapshot.mix,targets:snapshot.targets,bakeFace:false};
    const height=Number(byId('usdzHeight').value),title=titleField.value.trim();
    const staticName=motion.value||pose.value,staticTime=mixer.existingAction(clip)?.time||0;

    status.textContent=animated?'Preparing body motion, facial blend shapes and textures for USDZ…':'Baking the current pose and textures for USDZ…';usdzResult.hidden=true;
    let copy,exportRig;
    try{
      const {makeUSDZ791}=await import('./usdz791.js?v=80.1');
      const options={maxTextureSize:compact?768:1024};
      copy=character({...snapshot,previewLite:compact});exportRig=autoRig(copy);
      if(animated){
        const {clip,scale}=clipForExport802(exportRig,selected,opts);
        exportRig.updateFace(snapshot,0,clip.duration/scale);
        options.animation={skeleton:exportRig.skeleton,clip,face:(t,d)=>exportRig.updateFace(snapshot,t/scale,d/scale)};
      }else{
        const still=exportRig.clip(staticName,{...opts,tempo:100}),stillMixer=new T.AnimationMixer(copy);
        const action=stillMixer.clipAction(still).play();action.time=staticTime%still.duration;stillMixer.update(0);
        exportRig.updateFace(snapshot,action.time,still.duration);exportRig.roundJoints();copy.updateMatrixWorld(true);
      }
      if(exportKey!==keyUSDZ801())throw Error('Character changed. Export again.');
      const bytes=await makeUSDZ791(copy,height,options);
      if(exportKey!==keyUSDZ801())throw Error('Character changed. Export again.');
      const safeName=v=>v.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
      const filename=(safeName(title)||'mushroom-character')+'-'+safeName(snapshot.outfit)+'-'+(animated?safeName(selected):'static')+'-'+Date.now().toString(36)+'.usdz';

      const file=new File([bytes],filename,{type:'model/vnd.usdz+zip'});
      if(usdzUrl){const old=usdzUrl;setTimeout(()=>URL.revokeObjectURL(old),60000)}
      usdzFile=file;usdzKey=exportKey;usdzUrl=URL.createObjectURL(file);usdzSave.href=usdzUrl;usdzSave.download=filename;usdzAR.href=usdzUrl;
      let supportsAR=false;try{supportsAR=usdzAR.relList.supports('ar')}catch{}
      usdzAR.hidden=!supportsAR;usdzAR.style.display=supportsAR?'inline-flex':'none';
      usdzShare.hidden=true;try{usdzShare.hidden=!(navigator.share&&navigator.canShare?.({files:[file]}))}catch{}
      byId('usdzInfo').textContent=filename+' · '+(file.size/1048576).toFixed(2)+' MB · '+(animated?selected+' · '+options.animation.clip.duration.toFixed(1)+'s body + face motion':'Static pose');
      usdzResult.hidden=false;status.textContent='USDZ ready.';usdzResult.scrollIntoView({block:'nearest'});
    }catch(error){console.error('USDZ export failed',error);status.textContent='USDZ export failed. '+error.message}
    finally{exportRig?.skeleton.dispose();if(copy)disposeCharacter(copy);usdzButton.disabled=false;usdzButton.textContent='Export USDZ'}
  };
  // Snapshot completed edits only. Keep the immutable print payloads
  // separate so each slider change doesn't duplicate large images.
  const timeline=[],back=byId('undoAll'),next=byId('redoAll');
  let cursor=-1;
  function snapshot(){
    const {print,backPrint,teeArt,ink,...rest}=state;
    const lines=Object.fromEntries(Object.entries(ink||{}).filter(([k,v])=>k==='eyeOther'||v?.length));
    const meta=p=>p?{...p,data:undefined}:undefined;
    const json=JSON.stringify({state:{...rest,teeArt:meta(teeArt),ink:lines,print:meta(print),backPrint:meta(backPrint)},
      pose:pose.value,motion:motion.value,rig:rigSettings(),light:+angle.value});
    return {json,art:teeArt?.data,front:print?.data,rear:backPrint?.data,playing,title:titleField.value};
  }
  const touching=historyTaps((delta,restore)=>{
    if(playTestOpen||videoRecorder.busy()||motionRecorder.busy())return;
    if(timeline[cursor+delta])stepHistory(delta);
    else if(restore)stepHistory(0);
  });
  function historyUI(){
    back.disabled=cursor<1;next.disabled=cursor>=timeline.length-1;
    for(const b of byId('panel').querySelectorAll('[data-history]'))b.disabled=b.dataset.history==='undo'?back.disabled:next.disabled;
  }
  const remember64=shelf64(()=>{
    if(!model||playTestOpen||videoRecorder.busy())return;
    draw();const thumb=document.createElement('canvas');thumb.width=thumb.height=128;
    const size=Math.min(canvas.width,canvas.height);
    if(!size)return;
    thumb.getContext('2d').drawImage(canvas,(canvas.width-size)/2,(canvas.height-size)/2,size,size,0,0,128,128);
    return {label:styles64[styleOf(state)][0],thumb:thumb.toDataURL('image/webp',.82),data:JSON.stringify({title:titleField.value,version:'Mushroom-1',state,pose:pose.value,motion:motion.value,light:+angle.value,rig:rigSettings(),playing})};
  },data=>{shoeClose=false;loadText(data,'look')});
  function record(){
    syncUSDZ801();syncGLB802();
    if(touching()&&cursor>=0)return;
    const item=snapshot(),old=timeline[cursor];
    if(old&&old.json===item.json&&old.art===item.art&&old.front===item.front&&old.rear===item.rear){
      old.playing=playing;old.title=titleField.value;return;
    }
    timeline.splice(cursor+1);timeline.push(item);
    if(timeline.length>41)timeline.shift();
    cursor=timeline.length-1;historyUI();if(old)remember64();
  }
  function applyRig(settings){
    for(const el of [armClearance,armSpread,left,right]){
      el.value=settings[el.id];byId(el.id+'Value').textContent=el.value+'°';
    }
  }
  function stepHistory(delta){
    if(drag||pick)return;
    const item=timeline[cursor+delta];if(!item)return;
    if(pending){cancelAnimationFrame(pending);pending=0}
    clearTimeout(rebuildTimer72);rebuildTimer72=0;
    const tools=byId('panel').querySelector('canvas')?.readTools?.();
    const data=JSON.parse(item.json);
    const feature=byId('panel').querySelector('select[aria-label="Feature"]')?.value;
    const eyeSide=byId('panel').querySelector('select[aria-label="Edit eye"]')?.value;
    const oldOutfit=state.outfit;
    state=data.state;
    if(state.print)state.print.data=item.front;
    if(state.teeArt)state.teeArt.data=item.art;
    if(state.backPrint)state.backPrint.data=item.rear;
    if(oldOutfit!==state.outfit&&!themeFits(theme,state,themes))theme='All';
    pose.value=data.pose;motion.value=data.motion;playing=item.playing;angle.value=data.light;
    titleField.value=item.title;applyRig(data.rig);
    undo=previous=null;cursor+=delta;
    controls();rebuild();historyUI();
    if(feature){
      const select=byId('panel').querySelector('select[aria-label="Feature"]');
      if(select){
        select.value=feature;select.onchange();
        const eye=byId('panel').querySelector('select[aria-label="Edit eye"]');
        if(eye&&eyeSide&&!eye.hidden){eye.value=eyeSide;eye.onchange()}
        if(tools)byId('panel').querySelector('canvas')?.restoreTools?.(tools);
      }
    }
  }
  back.onclick=()=>stepHistory(-1);next.onclick=()=>stepHistory(1);
  document.addEventListener('keydown',e=>{
    if(!(e.ctrlKey||e.metaKey)||e.altKey||e.target.matches('input:not([type=range]),textarea,[contenteditable]'))return;
    const key=e.key.toLowerCase();
    if(key==='z'||key==='y'){e.preventDefault();stepHistory(key==='y'||e.shiftKey?1:-1)}
  });
  for(const type of ['click','change','lostpointercapture']){
    document.addEventListener(type,e=>{
      if(e.target===back||e.target===next||drag||pick)return;
      if(type==='lostpointercapture'&&(e.target.cancelInk||!e.target.matches('canvas,.ik-point')))return;
      if(e.target.closest('[data-history]'))return;
      record();
    });
  }
  const poseName=byId('poseName'),poseList=byId('poseList'),poseMsg=byId('poseMsg');
  const poseKey='mushroom:poses:v1';
  let library=[];
  function renderPoses(){
    poseList.replaceChildren();
    for(const [i,p] of library.entries()){
      const row=document.createElement('div');row.className='pose-row';
      const apply=button(p.name,row,()=>{
        if(editing)toggleIK(false);
        motion.value='';pose.value=p.pose;
        if(p.pose==='Custom IK')state.targets=structuredClone(p.targets);
        applyRig(p.rig);previous=null;shoeClose=closeUp=false;
        if(mode){mode='';undo=null;controls()}
        setView(0);animate(false);poseMsg.textContent='Applied '+p.name;
      });
      apply.title=p.pose;
      const remove=button('Delete',row,()=>{
        if(confirm('Delete pose “'+p.name+'”?')&&storePoses(library.filter((_,j)=>j!==i)))poseMsg.textContent='Pose deleted.';
      });
      remove.setAttribute('aria-label','Delete '+p.name);
      poseList.append(row);
    }
    if(!library.length)poseList.textContent='No poses saved on this device yet.';
  }
  function storePoses(items){
    try{localStorage.setItem(poseKey,JSON.stringify(items))}
    catch{poseMsg.textContent='Storage unavailable or full. Pose library unchanged.';return false}
    library=items;renderPoses();return true;
  }
  try{
    const saved=JSON.parse(localStorage.getItem(poseKey)||'[]');
    for(const p of saved){
      if(typeof p?.name!=='string')continue;
      try{
        const valid=readProject(JSON.stringify({version:'Mushroom-1',state:{targets:p.targets},pose:p.pose,motion:'',light:0,rig:p.rig}));
        library.push({name:p.name,pose:valid.pose,rig:valid.rig,targets:valid.state.targets||{}});
      }catch{}
    }
  }catch{poseMsg.textContent='Could not read saved poses.'}
  renderPoses();
  byId('savePose').onclick=()=>{
    if(motion.value){poseMsg.textContent='Choose a pose under Poses or use Edit pose · IK to save a still pose.';return}
    const name=poseName.value.trim()||pose.value+' '+(library.length+1);
    const p={name,pose:pose.value,rig:rigSettings(),targets:custom()?structuredClone(state.targets||{}):{}};
    const remaining=library.filter(entry=>entry.name!==name);
    if(remaining.length!==library.length&&!confirm('Replace pose “'+name+'”?'))return;
    if(storePoses([p,...remaining])){poseName.value='';poseMsg.textContent='Saved '+name}
  };
  listen(canvas,()=>!touching()&&!mode&&!drag&&!pick&&!playTestOpen&&!photo.open&&!videoRecorder.busy()&&!motionRecorder.busy()&&model&&
    {model,camera:hairView()?portrait:camera,state},key=>{
    let name=panels.find(([, ,fields])=>fields.some(f=>f.key===key))?.[0]||'Clothing';
    if(key==='texture')name='Face Draw';
    if(state.labBody&&key==='armReach')key='armTop';
    if(state.labBody&&key==='legs')key='legTop';
    if(key==='bottom'||key==='socks'){
      fitOpen=true;
      if(!separates(state.outfit))key='pants';
    }
    if(name==='Hair'){hairTab='classic';hairPane795='styles';hairFilter=selectedHairCollection795();key=''}
    if(name==='Eyes'&&key==='eyeShape'){
      eyeGroup=cinemaEyes[selectedEye()]?'Cinema':gardenEyes[selectedEye()]?'Garden':meadowEyes[selectedEye()]?'Meadow':'Classic';
      key='';
    }
    if(name==='Footwear'||name==='Face')key='';
    if(name==='Clothing')theme='All';
    if(workspace!=='studioCustomize')workspaceTabs.find(b=>b.dataset.studioMode==='studioCustomize').click();
    const artwork=['teeArt','print','backPrint'].includes(key);
    selectPanel(panels.findIndex(([label])=>label===name),key==='backPrint'?'backPrint':'print');
    if(artwork)focusPrint(key);
    const area=byId('panel'),target=area.querySelector('[data-field="'+key+'"]')||area;
    for(let p=target.parentElement;p&&p!==document.body;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
    const align=()=>{
      if(!target.isConnected)return;
      const sc=scroller(),top=phoneLayout.matches?document.querySelector('main .stage').offsetHeight:sc.getBoundingClientRect().top;
      sc.scrollTop+=target.getBoundingClientRect().top-top-workspaceDock.offsetHeight-editDock.offsetHeight-8;
    };
    align();requestAnimationFrame(align);

  });
  setView(.13);refresh();record();
  if(new URLSearchParams(location.search).has('perf'))window.studioExpression76=()=>{
    const weights=[];model.traverse(m=>{if(m.morphTargetDictionary)weights.push({name:m.name,side:m.userData.liveEyeSide,values:Object.fromEntries(Object.entries(m.morphTargetDictionary).map(([k,i])=>[k,m.morphTargetInfluences[i]]))})});
    return {state:Object.fromEntries(Object.keys(channels).map(k=>[k,state[k]])),mood:state.mood,meta:state.expr76,weights};
  };

  if(new URLSearchParams(location.search).has('city')||new URLSearchParams(location.search).has('planet')||new URLSearchParams(location.search).has('market'))requestAnimationFrame(()=>playTest.click());
  const styleParam=new URLSearchParams(location.search).get('style');
  if(Object.hasOwn(styles64,styleParam)){byId('style61').open=true;apply64(styleParam)}
  const portraitIndex=portraits.findIndex(([name])=>name===new URLSearchParams(location.search).get('face'));
  if(portraitIndex>=0){byId('style61').open=true;portrait63(portraitIndex)}
  if(new URLSearchParams(location.search).has('street')){byId('style61').open=true;apply64('street');streetChange({skates60:true},true)}
  if(new URLSearchParams(location.search).has('skates')){
    state.skates60=true;rebuild();record();byId('openShoes61').click()
  }
  if(new URLSearchParams(location.search).has('glide')){
    document.querySelector('[data-studio-mode="studioMotion"]').click();
    state.skates60=true;rebuild();choose53('Skate glide');browse53('Move');
  }else if(new URLSearchParams(location.search).has('draw')){
    selectPanel(panels.findIndex(([label])=>label==='Face Draw'));
    const feature=byId('panel').querySelector('select[aria-label="Feature"]');
    feature.value='texture';feature.onchange();
  }else if(new URLSearchParams(location.search).has('ik')){workspaceTabs.find(b=>b.dataset.studioMode==='studioMotion').click();toggleIK(true)}else if(new URLSearchParams(location.search).has('mouth')){
    selectPanel(panels.findIndex(([label])=>label==='Mouth'));setView(0);
  }else if(new URLSearchParams(location.search).has('ears')){
    selectPanel(panels.findIndex(([label])=>label==='Ears'));
  }else if(new URLSearchParams(location.search).has('nose')){
    selectPanel(panels.findIndex(([label])=>label==='Nose'));
  }else if(isSoft75(hair75Param)){
    hairTab='classic';hairPane795='styles';hairFilter='soft'+hair75Param.slice(0,2).toUpperCase();selectPanel(panels.findIndex(([label])=>label==='Hair'));setView(0);
  }else if(new URLSearchParams(location.search).has('hair74')){
    hairTab='classic';hairPane795='styles';hairFilter='feather';selectPanel(panels.findIndex(([label])=>label==='Hair'));setView(0);
  }else if(new URLSearchParams(location.search).has('hair')){
    selectPanel(panels.findIndex(([label])=>label==='Hair'));
  }else if(new URLSearchParams(location.search).has('expressions')){
    selectPanel(panels.findIndex(([label])=>label==='Expressions'));
  }else if(new URLSearchParams(location.search).has('eyes')){
    selectPanel(panels.findIndex(([label])=>label==='Eyes'));
  }else if(new URLSearchParams(location.search).has('mix')){
    document.querySelector('[data-studio-mode="studioMotion"]').click();choose53(mixName);
  }else if(new URLSearchParams(location.search).get('dance')==='1'){
    document.querySelector('[data-studio-mode="studioMotion"]').click();
    byId('neonPlay').click();
  }else if(new URLSearchParams(location.search).has('motion')){
    document.querySelector('[data-studio-mode="studioMotion"]').click();
  }
}
try{start();}catch(error){
  byId('status').textContent='Unable to open the 3D view. Please try a browser with WebGL 2 support.';
  document.querySelectorAll('button').forEach(b=>b.disabled=true);console.error(error);
}





