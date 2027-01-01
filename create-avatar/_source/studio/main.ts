import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {HumanAvatar,loadHumanPackage,HumanConfig} from '../src/human/runtime';
import {createHumanEditor,EditorControl,SectionId} from '../src/human/editor';
import {DETAIL_SLIDERS} from '../src/human/sliders';
import {base,profiles,shapeProfiles,headDetail,withOutline,Gender} from './profiles';
import {ClaySoftware,cameraBounds} from './clay';
import {combinedGLB} from './export';
import {Appearance,DEFAULT_APPEARANCE,cleanAppearance,tones,applyAppearance} from './appearance';
import {RefinedPreview} from './refine';
import {importMotion} from './motion-import';
import {PoseRig,DEFAULT_POSE,cleanPose,poses,actions,handPoses,HandPose,PoseState,ExportPose} from './pose';
import {hairPresets,hairColors,cleanHair,cleanHairColor} from './hair';
import {renderBlinkNormals} from './blink-normals';
import {DEFAULT_PBR,pbrPresets,cleanPBR,PBRSettings} from './pbr';
import {DEFAULT_LIGHTING,lightingPresets,cleanLighting,lightRanges,lightDirection,renderSurface,LightingSettings,LightNumber} from './lighting';
import {agePresets,mixKeys,mixLabels,mixPresets,mixPercentages,normalizedMix,yearsOf,withAge,withMix,withMixShare,resetIdentity} from './identity';
import {PROJECT_FILENAME,serializeProject,parseProject,saveLocal,readLocal} from './project';
import './style.css';
const $=<T extends HTMLElement=HTMLElement>(s:string)=>document.querySelector<T>(s)!;
const all=(s:string)=>Array.from(document.querySelectorAll<HTMLElement>(s));
const clone=<T,>(x:T):T=>JSON.parse(JSON.stringify(x));
let pkg:Awaited<ReturnType<typeof loadHumanPackage>>,av:HumanAvatar,editor:ReturnType<typeof createHumanEditor>;
let gender:Gender='female',tabName='Face',view:'body'|'face'|'side'|'hands'='face',selected='female-classic',featurePreset='female-classic',presetMode:'shape'|'portrait'='shape',outlinePresetMode:'shape'|'portrait'='shape';
let identityMode:'age'|'mix'='age';
let appearance:Appearance={...DEFAULT_APPEARANCE};const refined=new RefinedPreview();let lighting:LightingSettings={...DEFAULT_LIGHTING};
let keyLight:THREE.DirectionalLight,fillLight:THREE.DirectionalLight,rimLight:THREE.DirectionalLight,ambientLight:THREE.HemisphereLight;
let config=base(gender),weights:Record<string,number>={},ready=false,updating=false,history:any[]=[],pointer=0,timeout:any,raf=0,dirty=true,fitNeeded=true,auto=true;
let handSide:'left'|'right'|'both'='both';
let poseRig:PoseRig,poseState:PoseState={...DEFAULT_POSE},playing=false,lastTick=0,lastRender=0,exporting=false;
let renderer:THREE.WebGLRenderer|ClaySoftware,scene:THREE.Scene,camera:THREE.PerspectiveCamera,controls:OrbitControls;
const panel=$('#pane'),wrap=$('#canvas-wrap');
function toast(t:string){const el=$('#toast');el.hidden=false;el.textContent=t;clearTimeout(timeout);timeout=setTimeout(()=>{el.hidden=true},2800)}
function label(text:string,cls=''){let e=document.createElement('div');e.className=cls;e.textContent=text;return e}
function button(text:string,action:()=>void,cls=''){const b=document.createElement('button');b.type='button';b.textContent=text;b.className=cls;b.onclick=action;return b}
const sections:SectionId[]=['body','face','eyes','nose','mouth','ears'];
const cats=['Identity','Body','Face','Hair','Appearance','PBR','Lighting','Eyes','Nose','Mouth','Ears','Expression','Pose & Action'];
function createModel(){editor=createHumanEditor(pkg,{gender,sections,detailRange:.78,featureSliders:false,exclude:['body.age'],optional:{hair:true,eyebrows:true,shoes:true},items:{hair:[],outfit:[],shoes:[],hat:[],headwear:[],eyebrows:[],eyelashes:[]},defaults:base(gender)});config=normalize(config)}
function normalize(c:HumanConfig){return {...editor.normalize(c),hair:cleanHair(c.hair),hairColor:cleanHairColor(c.hairColor),eyebrows:null,eyelashes:null,clothes:[]}}
function snapshot(){return {schema:'mushroom-makehuman-clay-v1',gender,selected,featurePreset,presetMode,outlinePresetMode,appearance:clone(appearance),lighting:{...lighting},pose:{...poseState},config:clone(config),weights:{...weights}}}
function record(){const s=snapshot();if(history[pointer]&&JSON.stringify(s)===JSON.stringify(history[pointer]))return;history.splice(pointer+1);history.push(s);if(history.length>60)history.shift();pointer=history.length-1;syncButtons()}
function syncButtons(){const u=$<HTMLButtonElement>('#undo'),r=$<HTMLButtonElement>('#redo');if(u)u.disabled=pointer<=0;if(r)r.disabled=pointer>=history.length-1;all('[data-gender]').forEach(b=>{b.classList.toggle('on',b.dataset.gender===gender);b.setAttribute('aria-pressed',String(b.dataset.gender===gender))})}
function setView(v:typeof view){view=v;auto=true;fitNeeded=true;all('[data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===view));if(ready)fit();dirty=true;}
function fit(){let f=cameraBounds(av,view,camera.aspect);if(view==='hands'&&av.group.userData.poseActive){const side=handSide==='left'?'Left':'Right',b=(n:string)=>av.bones.find(b=>b.name.endsWith(':'+side+n))!.getWorldPosition(new THREE.Vector3()),w=b('Hand'),mid=b('HandMiddle1'),tip=b('HandMiddle3'),center=w.clone().lerp(tip,.60),dir=new THREE.Vector3(side==='Left'?.7:-.7,.12,1).normalize();f={center,position:center.clone().addScaledVector(dir,Math.max(.30,w.distanceTo(tip)*2.9)/Math.min(1,camera.aspect))};}if(view==='body'&&(poseState.mode==='action'||poseState.preset!=='a')){const high=poseState.mode==='action'?['wave','jump'].includes(poseState.action):['wave','reach','celebrate','stretch','salute'].includes(poseState.preset);const shift=high?new THREE.Vector3(0,.085,0):new THREE.Vector3();f.position.sub(f.center).multiplyScalar(high?1.32:1.13).add(f.center).add(shift);f.center.add(shift);}camera.position.copy(f.position);controls.target.copy(f.center);controls.update();auto=true;fitNeeded=false;dirty=true}
function setExpressions(){for(const name of av.expressionNames)av.setExpression(name,weights[name]||0);dirty=true;}
function schedule(){dirty=true;ready=false;$('#loadstate').hidden=false;$('#loadstate').textContent='Updating model…';$('#export').setAttribute('disabled','');if(updating)return;updating=true;
 requestAnimationFrame(async()=>{try{let key='';do{key=JSON.stringify([config,appearance]);av.textureSize=appearance.mode==='skin'?'2k':'1k';await av.setConfig(config);poseRig.capture();await applyAppearance(av,appearance);if(appearance.resolution==='high')refined.refresh(av.group);else refined.dispose();setExpressions();poseRig.apply(poseState)}while(key!==JSON.stringify([config,appearance]));ready=true;$('#loadstate').hidden=true;$('#export').removeAttribute('disabled');if(auto||fitNeeded)fit();dirty=true;}catch(e){$('#loadstate').textContent='Unable to update model: '+(e as Error).message;}finally{updating=false}})}
function restore(x:any){gender=x.gender==='male'?'male':'female';selected=profiles.some(p=>p.id===x.selected)?x.selected:gender+'-classic';featurePreset=profiles.some(p=>p.id===x.featurePreset)?x.featurePreset:selected;presetMode=x.presetMode==='portrait'?'portrait':'shape';outlinePresetMode=x.outlinePresetMode==='portrait'||!x.config.faceShapeReference?'portrait':'shape';config={...x.config,faceShapeReference:headDetail(x.config.faceShapeReference??x.config.detail)};weights=x.weights||{};poseState=cleanPose(x.pose);playing=false;appearance=cleanAppearance(x.appearance);lighting=cleanLighting(x.lighting);updateLighting();createModel();renderPanel();syncButtons();schedule()}
function switchGender(g:Gender){gender=g;selected=g+'-classic';featurePreset=selected;presetMode='shape';outlinePresetMode='shape';config={...base(g),hair:config.hair,hairColor:config.hairColor};weights={};createModel();tabName=tabName==='Body'||tabName==='Hair'||tabName==='Identity'||tabName==='Appearance'||tabName==='PBR'||tabName==='Lighting'?tabName:'Face';renderTabs();renderPanel();setView(tabName==='Body'?'body':'face');schedule();record();}
function facePreset(id:string){const p=(presetMode==='shape'?shapeProfiles:profiles).find(p=>p.id===id);if(!p)return;
 if(p.gender!==gender)return;
 if(presetMode==='shape'){config=normalize(withOutline(config,p.detail));}
 else {const detail={...config.detail};for(const d of DETAIL_SLIDERS)if(d.group!=='body')detail[d.id]=p.detail[d.id]??0;config=normalize({...config,detail,faceShapeReference:headDetail(detail)});featurePreset=id;}
 selected=id;outlinePresetMode=presetMode;renderPanel();setView('face');schedule();record();}
function renderTabs(){const nav=$('#tabs');nav.replaceChildren();for(const name of cats){let b=button(name,()=>{tabName=name;renderTabs();renderPanel();panel.scrollTop=0;setView(name==='Body'||name==='Pose & Action'?'body':'face')},name===tabName?'on':'');nav.append(b);b.setAttribute('role','tab');b.setAttribute('aria-selected',String(name===tabName))}}
function slider(ctl:EditorControl){if(ctl.kind!=='slider')return null;const e=document.createElement('label');e.className='slider';const l=label(ctl.label,'slider-title');const num=document.createElement('span');num.textContent=Number(ctl.value(config)).toFixed(2);l.append(num);e.append(l);const s=document.createElement('input');s.type='range';s.min=String(ctl.min);s.max=String(ctl.max);s.step=String(ctl.step);s.value=String(ctl.value(config));s.setAttribute('aria-label',ctl.label);s.addEventListener('input',()=>{config=normalize(ctl.apply(config,+s.value));num.textContent=(+s.value).toFixed(2);schedule()});s.addEventListener('change',record);e.append(s);return e}
function expSlider(name:string,title:string,pair?:string[]){const e=document.createElement('label');e.className='slider';const l=label(title,'slider-title');const val=document.createElement('span'),init=pair?Math.min(...pair.map(p=>weights[p]||0)):weights[name]||0;val.textContent=init.toFixed(2);l.append(val);e.append(l);const s=document.createElement('input');s.type='range';s.min='0';s.max='1';s.step='.01';s.value=String(init);s.setAttribute('aria-label',title);s.dataset.exp=name;if(pair)s.dataset.pair=pair.join('|');s.oninput=()=>{if(pair)for(const p of pair)weights[p]=+s.value;else weights[name]=+s.value;for(const e of all('[data-exp]')){const el=e as HTMLInputElement,ps=el.dataset.pair?.split('|');const current=ps?Math.min(...ps.map(k=>weights[k]||0)):weights[el.dataset.exp!]||0;el.value=String(current);const display=el.closest('.slider')?.querySelector('.slider-title span');if(display)display.textContent=current.toFixed(2)}setExpressions()};s.onchange=record;e.append(s);return e}
function resetSection(){if(tabName==='Pose & Action'){poseState={...DEFAULT_POSE};playing=false;poseRig.apply(poseState);renderPanel();setView('body');record();return}if(tabName==='Hair'){config=normalize({...config,hair:null,hairColor:'#624431'});renderPanel();schedule();record();toast('Hair reset');return}if(tabName==='Lighting'){lighting={...DEFAULT_LIGHTING};updateLighting();renderPanel();record();toast('Lighting reset');return}if(tabName==='PBR'){appearance={...appearance,pbr:{...DEFAULT_PBR}};renderPanel();schedule();record();toast('PBR reset');return}if(tabName==='Appearance'){appearance={...DEFAULT_APPEARANCE};renderPanel();schedule();record();toast('Appearance reset');return}if(tabName==='Identity'){config=normalize(resetIdentity(config,base(gender)));renderPanel();schedule();record();toast('Identity reset');return}if(tabName==='Expression'){weights={};setExpressions();renderPanel();record();return}const sec=editor.sections.find(s=>s.id===tabName.toLowerCase());if(sec){const defaultConfig=base(gender);const p=(tabName==='Face'?(outlinePresetMode==='shape'?shapeProfiles:profiles):profiles).find(p=>p.id===(tabName==='Face'?selected:featurePreset));if(p)defaultConfig.detail={...p.detail};let next=config;for(const ctl of sec.controls)if(ctl.kind==='slider')next=ctl.apply(next,ctl.value(defaultConfig));config=normalize(next);renderPanel();schedule();record();toast(tabName+' reset')}}
function identityPanel(){
 const switcher=document.createElement('div');switcher.className='preset-mode';const aBtn=button('Age',()=>{identityMode='age';syncMode()}),mBtn=button('Feature mix',()=>{identityMode='mix';syncMode()});switcher.append(aBtn,mBtn);panel.append(switcher);
 panel.append(label('Identity changes the base anatomy. Individual face controls stay editable.','identity-note'));
 const ageWrap=document.createElement('section'),mixWrap=document.createElement('section');
 panel.append(ageWrap,mixWrap);const syncMode=()=>{ageWrap.hidden=identityMode!=='age';mixWrap.hidden=identityMode!=='mix';aBtn.classList.toggle('on',identityMode==='age');mBtn.classList.toggle('on',identityMode==='mix');aBtn.setAttribute('aria-pressed',String(identityMode==='age'));mBtn.setAttribute('aria-pressed',String(identityMode==='mix'));};syncMode();
 const ageHead=label('AGE','identity-head');const ageVal=document.createElement('span');ageVal.className='identity-value';ageHead.append(ageVal);ageWrap.append(ageHead);
 const ageGrid=document.createElement('div');ageGrid.className='grid identity-grid';
 for(const a of agePresets){const b=button('',()=>{config=normalize(withAge(config,a));syncIdentity();schedule();record()},'card');b.dataset.agePreset=String(a);const img=document.createElement('img');img.src='./portraits/identity-'+gender+'-age-'+a+'.webp';img.alt='';img.loading='lazy';img.width=280;img.height=320;b.append(img,label(a+' years','name'));ageGrid.append(b)}

 const ageSlider=document.createElement('label');ageSlider.className='slider identity-slider';const ageTitle=label('Age in years','slider-title');const agenum=document.createElement('span');agenum.id='age-number';ageTitle.append(agenum);const ar=document.createElement('input');ar.type='range';ar.min='18';ar.max='90';ar.step='1';ar.id='age-years';ar.setAttribute('aria-label','Age in years');ar.oninput=()=>{config=normalize(withAge(config,+ar.value));syncIdentity();schedule()};ar.onchange=record;ageSlider.append(ageTitle,ar);ageWrap.append(ageSlider,ageGrid);
 mixWrap.append(label('FEATURE MIX','identity-head'),label('Blend the three MakeHuman model families. Presets change only the mix, not the chosen age or individual sliders.','identity-note'));
 const mixGrid=document.createElement('div');mixGrid.className='grid identity-grid';
 for(const m of mixPresets){const b=button('',()=>{config=normalize(withMix(config,m.mix));syncIdentity();schedule();record()},'card');b.dataset.mixPreset=m.id;const img=document.createElement('img');img.src='./portraits/identity-'+gender+'-mix-'+m.id+'.webp';img.alt='';img.loading='lazy';img.width=280;img.height=320;b.append(img,label(m.name,'name'));mixGrid.append(b)}

 for(const k of mixKeys){const e=document.createElement('label');e.className='slider identity-slider';const l=label(mixLabels[k],'slider-title');const num=document.createElement('span');num.id='mix-num-'+k;l.append(num);const s=document.createElement('input');s.type='range';s.min='0';s.max='100';s.step='1';s.dataset.mixKey=k;s.setAttribute('aria-label',mixLabels[k]+' mix');s.oninput=()=>{config=normalize(withMixShare(config,k,+s.value/100));syncIdentity();schedule()};s.onchange=record;e.append(l,s);mixWrap.append(e)}
 mixWrap.append(mixGrid);ageWrap.append(label('For additional cheek and face softness, use Face > Face fullness. Age-specific skin textures are available in Appearance.','identity-note'));
 function syncIdentity(){
  const age=yearsOf(config),mix=normalizedMix(config),pct=mixPercentages(config);ageVal.textContent=age+' years';agenum.textContent=age+' years';ar.value=String(age);
  all('[data-age-preset]').forEach(b=>b.classList.toggle('on',Number(b.dataset.agePreset)===age));
  all('[data-mix-preset]').forEach(b=>{const m=mixPresets.find(p=>p.id===b.dataset.mixPreset)!;b.classList.toggle('on',mixKeys.every(k=>Math.abs(m.mix[k]-mix[k])<.005))});
  for(const k of mixKeys){const s=panel.querySelector<HTMLInputElement>('[data-mix-key="'+k+'"]')!;s.value=String(pct[k]);panel.querySelector('#mix-num-'+k)!.textContent=pct[k]+'%';}
 }
 syncIdentity();
}
function appearancePanel(){
 panel.append(label('MESH RESOLUTION','identity-head'),label('High refines each triangle into four with curved edges. Original facial shapes, rig and expressions are retained.','identity-note'));
 const resolution=document.createElement('div');resolution.className='preset-mode';
 for(const r of ['standard','high'] as const){const b=button(r==='standard'?'Standard · 36K':'High · 145K',()=>{appearance={...appearance,resolution:r};renderPanel();schedule();record()},appearance.resolution===r?'on':'');b.setAttribute('aria-pressed',String(appearance.resolution===r));resolution.append(b)}panel.append(resolution);
 panel.append(label('SURFACE','identity-head'));
 const surf=document.createElement('div');surf.className='preset-mode';for(const m of ['clay','skin'] as const){const b=button(m==='clay'?'Clay':'Skin texture',()=>{appearance={...appearance,mode:m};renderPanel();schedule();record()},appearance.mode===m?'on':'');b.setAttribute('aria-pressed',String(appearance.mode===m));surf.append(b)}panel.append(surf);
 panel.append(label('SKIN COLOR','identity-head'),label('Original MakeHuman skin texture, or choose a color. The texture detail is baked into the exported GLB.','identity-note'));
 const original=button('Original texture',()=>{appearance={...appearance,mode:'skin',tone:null};renderPanel();schedule();record()},appearance.mode==='skin'&&!appearance.tone?'on':'');original.classList.add('wide');panel.append(original);
 const grid=document.createElement('div');grid.className='skin-grid';
 for(const t of tones){const b=button('',()=>{appearance={...appearance,mode:'skin',tone:t.hex};renderPanel();schedule();record()},'skin-card '+(appearance.mode==='skin'&&appearance.tone===t.hex?'on':''));const c=document.createElement('span');c.className='skin-swatch';c.style.backgroundColor=t.hex;b.append(c,label(t.name,'skin-name'));b.setAttribute('aria-label',t.name);grid.append(b)}panel.append(grid);
 const custom=document.createElement('label');custom.className='custom-color';custom.append(label('Custom skin color'));const color=document.createElement('input');color.type='color';color.value=appearance.tone||'#d2a07f';color.setAttribute('aria-label','Custom skin color');color.onchange=()=>{appearance={...appearance,mode:'skin',tone:color.value};renderPanel();schedule();record()};custom.append(color);panel.append(custom);
 panel.append(button('PBR Studio',()=>{tabName='PBR';renderTabs();renderPanel()},'wide primary'),label('For older devices, Standard keeps editing light. Export uses the selected resolution and surface.','identity-note'));
}
function pbrPanel(){
 const set=(patch:Partial<PBRSettings>)=>{appearance={...appearance,mode:'skin',pbr:cleanPBR({...appearance.pbr,...patch})};schedule()};
 panel.append(label('PHYSICALLY BASED MATERIAL','identity-head'),label('On: physically lit surface. Off: flat Base Color (Unlit), independent of the lighting. Skin uses 2K maps; metalness is zero for natural skin.','identity-note'));
 const enable=document.createElement('div');enable.className='preset-mode';
 const on=button('PBR On',()=>{set({enabled:true});renderPanel();record()},appearance.mode==='skin'&&appearance.pbr.enabled?'on':'');
 const off=button('PBR Off · Unlit',()=>{appearance={...appearance,mode:'skin',pbr:{...appearance.pbr,enabled:false}};renderPanel();schedule();record()},!appearance.pbr.enabled?'on':'');enable.append(on,off);panel.append(enable);
 if(appearance.mode==='clay')panel.append(label('Clay is currently selected. Tap PBR On or a preset to switch to skin.','identity-note'));
 panel.append(label('MATERIAL PRESETS','identity-head'));const grid=document.createElement('div');grid.className='pbr-preset-grid';
 for(const p of pbrPresets){const b=button(p.name,()=>{appearance={...appearance,mode:'skin',pbr:{...p.settings}};renderPanel();schedule();record()},'pbr-card '+(appearance.mode==='skin'&&appearance.pbr.enabled&&appearance.pbr.roughness===p.settings.roughness&&appearance.pbr.metalness===p.settings.metalness&&appearance.pbr.normalStrength===p.settings.normalStrength?'on':''));grid.append(b)}panel.append(grid);
 function range(key:'roughness'|'metalness'|'normalStrength',title:string,min:number,max:number){
  const e=document.createElement('label');e.className='slider';const l=label(title,'slider-title');const num=document.createElement('span');num.textContent=appearance.pbr[key].toFixed(2);l.append(num);const s=document.createElement('input');s.type='range';s.min=String(min);s.max=String(max);s.step='.01';s.value=String(appearance.pbr[key]);s.setAttribute('aria-label',title);s.oninput=()=>{set({[key]:+s.value,enabled:true});num.textContent=(+s.value).toFixed(2);all('.pbr-card').forEach(b=>b.classList.remove('on'));on.classList.add('on');off.classList.remove('on')};s.onchange=record;e.append(l,s);return e
 }
 panel.append(range('roughness','Roughness',.15,1),range('normalStrength','Normal strength',0,1.5),range('metalness','Metalness',0,1));panel.append(label(appearance.pbr.enabled?'Texture maps included in PBR GLB':'Unlit GLB · Base Color only','identity-head'));
 const info=document.createElement('div');info.className='pbr-maps';
 for(const [name,desc,src] of [['Base Color','Original or tinted MakeHuman skin',''],...(appearance.pbr.enabled?[['Normal','2K procedural skin micro-relief','./pbr/skin-normal.webp'],['Metallic / Roughness','2K packed map · adjusts with sliders','./pbr/skin-roughness.webp']]:[])]){
  const item=document.createElement('div');item.className='pbr-map';const thumb=document.createElement('span');thumb.className='map-thumb';if(src)thumb.style.backgroundImage='url('+src+')';else thumb.style.backgroundColor=appearance.tone||'#d2a07f';const txt=document.createElement('div');txt.append(label(name,'map-name'),label(desc,'map-desc'));item.append(thumb,txt);info.append(item)
 }panel.append(info);
 panel.append(button('Adjust lighting',()=>{tabName='Lighting';renderTabs();renderPanel()},'wide primary'),label('Natural skin uses non-metallic material. Normal texture is procedural microdetail, not a scanned normal map. Export follows the selected lit or unlit surface.','identity-note'));
}
function updateLighting(){
 if(!scene||!renderer||!keyLight)return;
 const k=lightDirection(lighting);keyLight.position.copy(k).multiplyScalar(5);keyLight.color.set(lighting.keyColor);keyLight.intensity=lighting.key;fillLight.intensity=lighting.fill;rimLight.intensity=lighting.rim;ambientLight.intensity=lighting.ambient;scene.environmentIntensity=lighting.environment;
 if(renderer instanceof ClaySoftware)renderer.lighting={...lighting};else renderer.toneMappingExposure=lighting.exposure;
 dirty=true;
}
function lightingPanel(){
 panel.append(label('LIGHTING STUDIO','identity-head'),label('Change illumination independently from skin and mesh. Lighting is preview-only and is not baked into the GLB.','identity-note'));
 if(appearance.mode==='skin'&&!appearance.pbr.enabled){panel.append(label('Base Color (Unlit) ignores all light settings.','identity-note'),button('Enable PBR lighting',()=>{appearance={...appearance,pbr:{...appearance.pbr,enabled:true}};renderPanel();schedule();record()},'wide primary'))}
 const g=document.createElement('div');g.className='pbr-preset-grid';
 for(const p of lightingPresets){const b=button(p.name,()=>{lighting={...p.settings};updateLighting();renderPanel();record()},'pbr-card '+(JSON.stringify(lighting)===JSON.stringify(p.settings)?'on':''));g.append(b)}panel.append(g);
 function range(key:LightNumber,title:string,step:number,unit=''){
  const [lo,hi]=lightRanges[key],e=document.createElement('label');e.className='slider';const l=label(title,'slider-title'),num=document.createElement('span');const fmt=(v:number)=>unit==='°'?Math.round(v)+'°':v.toFixed(2);num.textContent=fmt(lighting[key]);l.append(num);const s=document.createElement('input');s.type='range';s.min=String(lo);s.max=String(hi);s.step=String(step);s.value=String(lighting[key]);s.setAttribute('aria-label',title);s.oninput=()=>{lighting=cleanLighting({...lighting,[key]:+s.value});num.textContent=fmt(lighting[key]);updateLighting();all('.pbr-card').forEach(b=>b.classList.remove('on'))};s.onchange=record;e.append(l,s);return e
 }
 panel.append(label('KEY LIGHT','identity-head'),range('azimuth','Light rotation',1,'°'),range('elevation','Light elevation',1,'°'),range('key','Key intensity',.05));
 const color=document.createElement('label');color.className='custom-color';color.append(label('Key light color'));const ci=document.createElement('input');ci.type='color';ci.value=lighting.keyColor;ci.setAttribute('aria-label','Key light color');ci.oninput=()=>{lighting={...lighting,keyColor:ci.value};updateLighting()};ci.onchange=record;color.append(ci);panel.append(color);
 panel.append(label('FILL & EXPOSURE','identity-head'),range('fill','Fill intensity',.05),range('rim','Rim intensity',.05),range('ambient','Ambient intensity',.05),range('environment','Environment intensity',.05),range('exposure','Exposure',.05));
}
function hairPanel(){
 panel.append(label('HAIR CARDS','identity-head'),label('Layered, open polygon strips with transparent strand textures. Hair follows the current head shape; export keeps its own alpha material.','identity-note'));
 const select=(id:string|null)=>{config=normalize({...config,hair:id});renderPanel();setView('face');schedule();record()};
 const bald=button('No hair',()=>select(null),'wide '+(!config.hair?'on':''));panel.append(bald);
 for(const group of ['Short','Long & bob']){
  panel.append(label(group.toUpperCase(),'identity-head'));const grid=document.createElement('div');grid.className='grid hair-grid';
  for(const h of hairPresets.filter(p=>p.group===group)){
   const card=button('',()=>select(h.id),'card '+(config.hair===h.id?'on':''));const img=document.createElement('img');img.src='./portraits/hair-'+gender+'-'+h.id+'.webp';img.alt='';img.loading='lazy';img.width=256;img.height=256;card.append(img,label(h.name,'name'));card.setAttribute('aria-label',h.name);grid.append(card)
  }panel.append(grid);
 }
 panel.append(label('HAIR COLOR','identity-head'));
 const setColor=(hex:string)=>{config=normalize({...config,hairColor:hex});renderPanel();schedule();record()};
 const grid=document.createElement('div');grid.className='skin-grid';
 for(const c of hairColors){const b=button('',()=>setColor(c.hex),'skin-card '+(config.hairColor===c.hex?'on':'')),sw=document.createElement('span');sw.className='skin-swatch';sw.style.backgroundColor=c.hex;b.append(sw,label(c.name,'skin-name'));b.setAttribute('aria-label',c.name);grid.append(b)}panel.append(grid);
 const custom=document.createElement('label');custom.className='custom-color';custom.append(label('Custom hair color'));const color=document.createElement('input');color.type='color';color.value=config.hairColor;color.setAttribute('aria-label','Custom hair color');color.onchange=()=>setColor(color.value);custom.append(color);panel.append(custom);
 panel.append(label('MakeHuman / MPFB hair cards · CC0. No hair is also available for a clean sculpting base.','identity-note'));
}
function posePanel(){
 panel.append(label('POSE PRESETS','identity-head'),label('Choose a static pose or play a motion on the existing rig. Hair and facial expressions stay attached.','identity-note'));
 const select=(id:string)=>{poseState={...poseState,mode:'pose',preset:id,phase:0};playing=false;poseRig.apply(poseState);renderPanel();setView('body');record()};
 const pg=document.createElement('div');pg.className='grid pose-grid';
 for(const a of poses){const b=button('',()=>select(a.id),'card '+(poseState.mode==='pose'&&poseState.preset===a.id?'on':''));const img=document.createElement('img');img.src='./portraits/pose-'+a.id+'.webp';img.alt='';img.loading='lazy';img.width=160;img.height=200;b.append(img,label(a.name,'name'));b.setAttribute('aria-label',a.name);pg.append(b)}panel.append(pg);
 panel.append(label('HAND POSES','identity-head'),label('Choose the left hand, right hand, or both. Overrides the selected action without changing the body pose.','identity-note'));
 const selection=document.createElement('div');selection.className='preset-mode';for(const [side,title] of [['left','Left'],['right','Right'],['both','Both']] as const){selection.append(button(title,()=>{handSide=side;renderPanel();if(view==='hands')setView('hands')},side===handSide?'on':''))}selection.append(button('Focus hand',()=>setView('hands')));panel.append(selection);
 const hg=document.createElement('div');hg.className='grid pose-grid';for(const h of handPoses){const on=handSide==='left'?poseState.leftHand===h.id:handSide==='right'?poseState.rightHand===h.id:poseState.leftHand===h.id&&poseState.rightHand===h.id;const b=button('',()=>{poseState={...poseState,leftHand:handSide==='right'?poseState.leftHand:h.id,rightHand:handSide==='left'?poseState.rightHand:h.id};poseRig.apply(poseState);dirty=true;if(view==='hands')setView('hands');renderPanel();record()},'card '+(on?'on':''));const img=document.createElement('img');img.src='./portraits/hand-'+h.id+'.webp';img.alt='';img.loading='lazy';img.width=160;img.height=200;b.append(img,label(h.name,'name'));b.setAttribute('aria-label','Hand: '+h.name);hg.append(b)}panel.append(hg);

 panel.append(label('ACTION LOOPS','identity-head'));const ag=document.createElement('div');ag.className='pbr-preset-grid';
 for(const a of actions){ag.append(button(a.name+(poseRig?.motion(a.id)?' · Imported':''),()=>{poseState={...poseState,mode:'action',action:a.id,phase:0};playing=true;lastTick=0;poseRig.apply(poseState);renderPanel();setView('body');record()},'pbr-card '+(poseState.mode==='action'&&poseState.action===a.id?'on':'')))}panel.append(ag);
 const imported=poseRig?.motion(poseState.action),motionFile=document.createElement('input');motionFile.type='file';motionFile.accept='.fbx,.glb';motionFile.hidden=true;motionFile.onchange=async()=>{const file=motionFile.files?.[0],slot=poseState.action;if(!file)return;playing=false;try{toast('Reading motion…');const m=await importMotion(file);poseRig.setMotion(slot,m);poseState={...poseState,mode:'action',action:slot,phase:0};poseRig.apply(poseState);playing=true;lastTick=0;setView('body');renderPanel();dirty=true;toast('Imported '+m.name)}catch(e){toast('Import failed: '+(e as Error).message)}};const imp=document.createElement('div');imp.className='preset-mode';imp.append(button('Import FBX / GLB',()=>motionFile.click(),'primary'));if(imported)imp.append(button('Restore built-in',()=>{poseRig.clearMotion(poseState.action);poseRig.apply(poseState);renderPanel();dirty=true}));panel.append(imp,motionFile,label('Mixamo import (beta) · Select an action slot, then import a humanoid FBX with Skin or animated GLB. Files stay in this browser session and are not bundled with the site. Re-import after reopening. Motion plays in place.','identity-note'));if(imported)panel.append(label(imported.name+' · '+imported.duration.toFixed(2)+' s','identity-note'));
 const row=document.createElement('div');row.className='preset-mode';const play=button(playing?'Pause':'Play',()=>{if(poseState.mode!=='action'){poseState={...poseState,mode:'action',phase:0};setView('body')}playing=!playing;lastTick=0;poseRig.apply(poseState);renderPanel();record();dirty=true});row.append(play,button('Restart',()=>{poseState={...poseState,mode:'action',phase:0};playing=true;lastTick=0;poseRig.apply(poseState);setView('body');renderPanel();record()}));panel.append(row);
 function poseSlider(key:'speed'|'phase',title:string,min:number,max:number,step:number){const e=document.createElement('label');e.className='slider';const l=label(title,'slider-title'),n=document.createElement('span');n.id='pose-'+key+'-value';n.textContent=key==='speed'?poseState.speed.toFixed(2)+'×':Math.round(poseState.phase*100)+'%';l.append(n);const si=document.createElement('input');si.id='pose-'+key;si.type='range';si.min=String(min);si.max=String(max);si.step=String(step);si.value=String(poseState[key]);si.setAttribute('aria-label',title);si.oninput=()=>{poseState={...poseState,[key]:+si.value};if(key==='phase'){poseState.mode='action';playing=false;poseRig.apply(poseState);play.textContent='Play';dirty=true}n.textContent=key==='speed'?poseState.speed.toFixed(2)+'×':Math.round(poseState.phase*100)+'%'};si.onchange=record;e.append(l,si);return e}
 panel.append(poseSlider('speed','Action speed',.25,2,.05),poseSlider('phase','Timeline',0,1,.01),label('Export GLB → Rigged current pose / Selected action. A-pose export remains available.','identity-note'));
}
function renderPanel(){const scroll=panel.scrollTop;panel.replaceChildren();let bar=document.createElement('div');bar.className='section-title';bar.append(label(tabName,'h2'),button('Undo',()=>{if(pointer>0){pointer--;restore(history[pointer])}}),button('Redo',()=>{if(pointer<history.length-1){pointer++;restore(history[pointer])}}),button('Reset',resetSection));const bs=bar.querySelectorAll('button');bs[0].id='undo';bs[1].id='redo';panel.append(bar);
 if(tabName==='Identity')identityPanel();
 if(tabName==='Hair')hairPanel();
 if(tabName==='Pose & Action')posePanel();
 if(tabName==='Appearance')appearancePanel();
 if(tabName==='PBR')pbrPanel();
 if(tabName==='Lighting')lightingPanel();
 if(tabName==='Face'){const mode=document.createElement('div');mode.className='preset-mode';mode.append(button('Face shape',()=>{presetMode='shape';renderPanel()},presetMode==='shape'?'on':''),button('Full portrait',()=>{presetMode='portrait';renderPanel()},presetMode==='portrait'?'on':''));panel.append(mode);
 const note=label(presetMode==='shape'?'Eyes, nose and mouth stay the same when you change the outline.':'Full portraits also replace the features. Outline sliders below always preserve them.','face-lock-note');panel.append(note);
 const details=document.createElement('details');details.open=true;details.className='profile-library';const sum=document.createElement('summary');sum.textContent=(presetMode==='shape'?'Choose an outline':'Choose a full portrait')+' · '+gender;details.append(sum);const g=document.createElement('div');g.className='grid';
 for(const p of (presetMode==='shape'?shapeProfiles:profiles).filter(p=>p.gender===gender)){let card=button('',()=>facePreset(p.id),'card '+((presetMode==='shape'?(outlinePresetMode==='shape'?selected:''):featurePreset)===p.id?'on':''));card.dataset.preset=p.id;const img=document.createElement('img');img.src='./portraits/'+(presetMode==='shape'?'shape-':'')+p.id+'.webp';img.alt='';img.loading='lazy';img.width=280;img.height=320;card.append(img,label(p.name,'name'));g.append(card)}details.append(g);details.append(button('Edit face shape',()=>{details.open=false},'editSliders'));panel.append(details);}
 if(tabName==='Expression'){panel.append(label('Both eyes','group-title'));panel.append(expSlider('blinkBoth','Blink both',['eyeBlinkLeft','eyeBlinkRight']),expSlider('wideBoth','Wide both',['eyeWideLeft','eyeWideRight']),expSlider('squintBoth','Squint both',['eyeSquintLeft','eyeSquintRight']));panel.append(label('Individual facial expressions','group-title'));for(const n of av.expressionNames.filter(n=>n!=='neckTense'))panel.append(expSlider(n,n.replace(/([A-Z])/g,' $1').replace(/^./,c=>c.toUpperCase())))}
 else {let sec=editor.sections.find(s=>s.id===tabName.toLowerCase());if(sec){
  const bustIds=['cupSize','firmness'];
  if(tabName==='Body'&&gender==='female'){
   const group=document.createElement('section');group.className='bust-settings';group.setAttribute('aria-label','Bust and chest');const head=document.createElement('div');head.className='bust-heading';head.append(label('BUST / CHEST','group-title'),button('Reset Bust',()=>{const d=base(gender);config=normalize({...config,cupSize:d.cupSize,firmness:d.firmness});renderPanel();schedule();record();toast('Bust reset')}));group.append(head);
   group.append(label('Adjust bust size and shape independently of the rib cage and waist.','identity-note'));
   for(const id of bustIds){const ctl=sec.controls.find(c=>c.id===id);if(ctl&&ctl.kind==='slider'){const sl=slider({...ctl,label:id==='cupSize'?'Bust size':'Bust firmness'});if(sl){const ends=document.createElement('div');ends.className='bust-range';ends.append(label(id==='cupSize'?'Smaller':'Softer'),label(id==='cupSize'?'Larger':'Firmer'));sl.append(ends);group.append(sl)}}}
   panel.append(group,label('BODY PROPORTIONS','group-title'));
  }
  for(const ctl of sec.controls){if(tabName==='Body'&&gender==='female'&&bustIds.includes(ctl.id))continue;const sl=slider(tabName==='Body'&&ctl.id==='chest'?{...ctl,label:'Chest circumference'}:ctl);if(sl)panel.append(sl)}
 }}
 panel.scrollTop=scroll;syncButtons();
}
function download(data:Blob,name:string){let url=URL.createObjectURL(data),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
async function exportGLB(rig:boolean,mode:'rest'|'pose'|'action'='rest'){$<HTMLDialogElement>('#exportDialog').close();if(!ready)return;toast('Preparing combined GLB…');exporting=true;const wasPlaying=playing;playing=false;try{const exportPose:ExportPose={rest:poseRig.rest};if(mode==='pose'){if(rig)exportPose.current=poseRig.current();else exportPose.bakeCurrent=true;}if(mode==='action'){exportPose.animation=poseRig.sample({...poseState,mode:'action'});exportPose.label=poseState.action}const b=await combinedGLB(av,rig,appearance.resolution==='high',exportPose);download(new Blob([b],{type:'model/gltf-binary'}),'Mushroom-MakeHuman-'+selected+(appearance.resolution==='high'?'-High':'-Standard')+(mode==='action'?'-'+poseState.action:mode==='pose'?'-Pose':rig?'-Rigged':'-Mesh')+'.glb');toast('Exported '+(b.byteLength/1048576).toFixed(1)+' MB')}catch(e){toast('Export failed: '+(e as Error).message)}finally{exporting=false;playing=wasPlaying;lastTick=0;dirty=true}}
function startRender(){scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(27,1,.01,40);try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;renderer.setPixelRatio(Math.min(2,devicePixelRatio));try{const pmrem=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();scene.environment=pmrem.fromScene(room,.04).texture;room.dispose();pmrem.dispose()}catch{}}catch{renderer=new ClaySoftware();renderer.setPixelRatio(Math.min(1.4,devicePixelRatio))}
 renderer.domElement.style.touchAction='none';wrap.prepend(renderer.domElement);scene.add(av.group);
 ambientLight=new THREE.HemisphereLight(0xf8fbff,0x8e9caa,.75);scene.add(ambientLight);keyLight=new THREE.DirectionalLight(0xfff5e9,1.65);scene.add(keyLight);fillLight=new THREE.DirectionalLight(0xdcecf8,.55);fillLight.position.set(-2,1.5,2);scene.add(fillLight);rimLight=new THREE.DirectionalLight(0xc5dbe9,.6);rimLight.position.set(-1,2,-3);scene.add(rimLight);updateLighting();
 controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;controls.minDistance=.15;controls.maxDistance=8;controls.addEventListener('change',()=>{dirty=true});controls.addEventListener('start',()=>{auto=false});
 const resize=()=>{let w=wrap.clientWidth||360,h=wrap.clientHeight||360;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);if(ready&&auto)fit();dirty=true};new ResizeObserver(resize).observe(wrap);resize();
 function draw(now=performance.now()){raf=requestAnimationFrame(draw);if(ready&&playing&&!exporting&&now-lastRender>(renderer instanceof ClaySoftware?45:12)){const dt=lastTick?Math.min(.10,(now-lastTick)/1000):0;lastTick=now;const duration=poseRig.duration(poseState.action);poseState.phase=(poseState.phase+dt*poseState.speed/duration)%1;poseRig.apply(poseState);const slider=$<HTMLInputElement>('#pose-phase'),v=$('#pose-phase-value');if(slider){slider.value=String(poseState.phase);v.textContent=Math.round(poseState.phase*100)+'%'}dirty=true;}if(ready&&dirty){lastRender=now;const drawSurface=()=>renderSurface(av.group,!!av.group.userData.unlitSkin,()=>av.group.userData.unlitSkin?renderer.render(scene,camera):renderBlinkNormals(av.group,()=>renderer.render(scene,camera)));if(appearance.resolution==='high'&&!(playing&&renderer instanceof ClaySoftware))refined.render(drawSurface);else drawSurface();dirty=false}}draw();
}
async function main(){
 try{
  const root=new URL('./human/',location.href).href.replace(/\/$/,'');pkg=await loadHumanPackage(root);av=new HumanAvatar(pkg);poseRig=new PoseRig(av);av.textureSize='1k';av.normalMaps=false;createModel();startRender();renderTabs();renderPanel();schedule();history=[snapshot()];pointer=0;syncButtons();
  all('[data-gender]').forEach(b=>b.onclick=()=>switchGender(b.dataset.gender as Gender));
  all('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view as typeof view));
  $('#fit').onclick=()=>{auto=true;fit()};$('#minus').onclick=()=>{auto=false;camera.position.sub(controls.target).multiplyScalar(1.15).add(controls.target);controls.update();dirty=true};$('#plus').onclick=()=>{auto=false;camera.position.sub(controls.target).multiplyScalar(.87).add(controls.target);controls.update();dirty=true};
  $('#expand').onclick=()=>{document.body.classList.toggle('expanded');$('#expand').textContent=document.body.classList.contains('expanded')?'Edit':'Expand'};
  const exp=$<HTMLDialogElement>('#exportDialog');$('#export').onclick=()=>exp.showModal();$('#rig').onclick=()=>exportGLB(true);$('#pose-export').onclick=()=>exportGLB(true,'pose');$('#action-export').onclick=()=>exportGLB(true,'action');$('#mesh').onclick=()=>exportGLB(false);$('#mesh-pose').onclick=()=>exportGLB(false,'pose');$('#close').onclick=()=>exp.close();
  const sd=$<HTMLDialogElement>('#saveDialog'),od=$<HTMLDialogElement>('#openDialog'),share=$<HTMLButtonElement>('#shareProject'),link=$<HTMLAnchorElement>('#downloadProject');let projectFile:File|null=null,projectURL='';
  $('#save').removeAttribute('disabled');$('#open').removeAttribute('disabled');
  $('#save').onclick=()=>{
   const raw=serializeProject(snapshot());projectFile=new File([raw],PROJECT_FILENAME,{type:'application/json'});
   if(projectURL)URL.revokeObjectURL(projectURL);projectURL=URL.createObjectURL(projectFile);link.href=projectURL;
   try{saveLocal(raw);$('#saveStatus').textContent='Saved on this device. Keep a separate JSON backup using Share / Save to Files or Download.'}catch{$('#saveStatus').textContent='Device storage is unavailable. Save a JSON backup using Share / Save to Files or Download.'}
   let canShare=false;try{canShare=typeof navigator.share==='function'&&(!navigator.canShare||navigator.canShare({files:[projectFile]}))}catch{}share.hidden=!canShare;sd.showModal();
  };
  share.onclick=async()=>{if(!projectFile)return;try{await navigator.share({files:[projectFile]});toast('Project shared')}catch(e){if((e as Error).name!=='AbortError')toast('Share unavailable. Use Download JSON.')}};
  $('#closeSave').onclick=()=>sd.close();$('#closeOpen').onclick=()=>od.close();
  function openSaved(data:any){restore(data);record();toast('Project opened')}
  $('#open').onclick=()=>{let exists=false;try{exists=!!readLocal()}catch{}$<HTMLButtonElement>('#resumeProject').disabled=!exists;od.showModal()};
  $('#resumeProject').onclick=()=>{try{const data=readLocal();if(!data)throw Error('No saved project');od.close();openSaved(data)}catch(e){toast((e as Error).message)}};
  $('#browseProject').onclick=()=>{od.close();$<HTMLInputElement>('#file').click()};
  $<HTMLInputElement>('#file').onchange=async(e)=>{try{let f=(e.target as HTMLInputElement).files?.[0];if(!f)return;openSaved(parseProject(await f.text()))}catch(e){toast((e as Error).message)}finally{$<HTMLInputElement>('#file').value=''}};

 }catch(e){$('#loadstate').textContent='Could not load MakeHuman assets: '+(e as Error).message;console.error(e)}
}
main();
