(function(){
'use strict';
let studio,active='neutral',timeout,history=[],cursor=0,undoBtn,redoBtn,activeCategory=0;
let facePreset=null,faceGroup='female',faceLibrary=null;
const faceData=window.GNM_FACE_PRESETS,profiles=faceData.profiles,faceIndices=faceData.indices;
const lookupFace=id=>profiles.find(p=>p.id===id)||null;
const classicFor=k=>['female','male'].includes(k)?k+'-classic':null;
const $=(s,base=document)=>base.querySelector(s);
const $$=(s,base=document)=>Array.from(base.querySelectorAll(s));
const status=s=>{let t=$('#toast');t.textContent=s;t.style.display='block';clearTimeout(timeout);timeout=setTimeout(()=>t.style.display='none',3400)};
function button(label,cls,action,title){let b=document.createElement('button');b.type='button';b.textContent=label;if(cls)b.className=cls;if(title){b.title=title;b.setAttribute('aria-label',title)}b.addEventListener('click',action);return b}
function download(data,name,type){const blob=new Blob([data],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
function select(k){active=['female','male','neutral'].includes(k)?k:'custom';for(const b of $$('[data-preset]')){const on=b.dataset.preset===active;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on))}$('#base-type').textContent=active.charAt(0).toUpperCase()+active.slice(1)}
const snap=()=>({...studio.settings(),preset:active,facePreset});
function setFacePreset(id,group){facePreset=lookupFace(id)?.id||null;if(group)faceGroup=group;else if(facePreset)faceGroup=lookupFace(facePreset).gender;updateFaceState();}
function selectedFaceLabel(){const p=lookupFace(facePreset);return p?((p.gender==='female'?'Female':'Male')+' · '+p.name):'Original face'}
function updateFaceState(){
 if(!faceLibrary)return;const a=studio.settings().identity,p=lookupFace(facePreset);
 const d=p?.values??faceIndices.map(i=>window.GNM_PRESETS?.[active]?.[i]||0);
 const changed=d.some((v,j)=>Math.abs((a[faceIndices[j]]||0)-v)>.001);
 const note=faceLibrary.querySelector('.face-selection');if(note)note.textContent=(changed?'Customized · ':'Selected · ')+selectedFaceLabel();
 for(const b of $$('[data-face-group]',faceLibrary)){const on=b.dataset.faceGroup===faceGroup;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));}
 for(const b of $$('[data-face-id]',faceLibrary)){const v=lookupFace(b.dataset.faceId);const on=v.id===facePreset;b.hidden=v.gender!==faceGroup;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',String(on));}
}
function applyFacePreset(id){const p=lookupFace(id);if(!p)return;const x=studio.settings();for(let j=0;j<faceIndices.length;j++)x.identity[faceIndices[j]]=p.values[j];studio.loadSettings(x);setFacePreset(p.id,p.gender);studio.focusCamera('head',true);record();status(p.name+' face loaded');}
function createFaceLibrary(){
 const box=document.createElement('details');box.className='face-library';box.open=true;
 const sum=document.createElement('summary');sum.innerHTML='<span>Face presets</span><span class="preset-count">20 looks</span>';box.append(sum);
 const content=document.createElement('div');content.className='face-library-content';
 const text=document.createElement('p');text.className='face-caption';text.textContent='Choose a starting face. Body, hands, expression and pose stay unchanged.';content.append(text);
 const filters=document.createElement('div');filters.className='face-filters';
 for(const g of ['female','male']){const b=button((g==='female'?'Female':'Male')+' · 10','',()=>{faceGroup=g;updateFaceState()});b.dataset.faceGroup=g;b.setAttribute('aria-pressed',String(g===faceGroup));filters.append(b)}content.append(filters);
 const note=document.createElement('p');note.className='face-selection';content.append(note);
 const grid=document.createElement('div');grid.className='face-grid';
 for(const p of profiles){const b=button('','face-card',()=>applyFacePreset(p.id),p.gender+' '+p.name+': '+p.description);b.dataset.faceId=p.id;b.hidden=p.gender!==faceGroup;b.setAttribute('aria-pressed','false');const img=document.createElement('img');img.src=p.preview;img.alt='';img.width=280;img.height=320;img.loading='lazy';img.decoding='async';const label=document.createElement('span');label.className='face-card-name';label.textContent=p.name;const detail=document.createElement('small');detail.textContent=p.description;b.append(img,label,detail);grid.append(b)}
 content.append(grid);const edit=button('Edit face sliders','face-edit-sliders',()=>{box.open=false;const el=$('#pane-2 .gb4-group');el?.scrollIntoView({block:'nearest',behavior:'smooth'})});content.append(edit);box.append(content);faceLibrary=box;return box;
}

function syncHistory(){undoBtn.disabled=cursor===0;redoBtn.disabled=cursor>=history.length-1}
function record(){updateFaceState();const current=snap();if(history[cursor]&&JSON.stringify(current)===JSON.stringify(history[cursor]))return;history.splice(cursor+1);history.push(current);if(history.length>60)history.shift();cursor=history.length-1;syncHistory()}
const categoryNames=['Body','Build','Face','Hands','Expression','Pose'];
function resetCategory(){
 const x=snap(),base=window.GNM_PRESETS?.[active]||new Array(studio.solver.numIdentity).fill(0);
 // Reset only the active category. Preserve the selected base and all other edits.
 if(activeCategory<=3){const ranges=[[0,16],[16,24],[24,34],[34,42]],range=ranges[activeCategory];for(let j=range[0];j<range[1];j++)x.identity[j]=base[j]||0;if(activeCategory===2){for(let j=42;j<x.identity.length;j++)x.identity[j]=base[j]||0;const p=lookupFace(facePreset);if(p)for(let j=0;j<faceIndices.length;j++)x.identity[faceIndices[j]]=p.values[j]}}
 else if(activeCategory===4)x.expression.fill(0);
 else{x.pose={};$$('.pose-presets .is-active').forEach(b=>b.classList.remove('is-active'))}
 studio.loadSettings(x);record();status(categoryNames[activeCategory]+' reset');
}
function resetEverything(){
 studio.resetAll();select('neutral');setFacePreset(null,'female');$$('.pose-presets .is-active').forEach(b=>b.classList.remove('is-active'));record();status('Reset all to neutral');
}
function restore(offset){let at=cursor+offset;if(at<0||at>=history.length)return;cursor=at;const s=history[cursor];studio.loadSettings(s);select(s.preset);setFacePreset(s.facePreset??classicFor(s.preset));$$('.pose-presets .is-active').forEach(b=>b.classList.remove('is-active'));syncHistory();status(offset<0?'Undone':'Redone')}
function renamedRow(key,label,tip){let inp=$('[data-key="'+key+'"]');if(!inp)return;const l=inp.closest('.gb4-row').querySelector('.gb4-lbl');l.textContent=label;inp.setAttribute('aria-label',label);if(tip)l.title=tip}
function organize(){
  const root=$('.gb4-root'),vp=$('.gb4-vp'),panel=$('.gb4-panel'),tabBar=$('.gb4-tabs'),body=$('.gb4-body');
  const panes=$$('.gb4-pane'),tabs=$$('.gb4-tab');
  const cameraBtns=$$('.gb4-hud-top .gb4-hud-group:first-child button');
  ['Front','Side','Back','Face','Hand'].forEach((t,i)=>cameraBtns[i].textContent=t);
  const label=document.createElement('span');label.className='view-label';label.textContent='Drag to rotate · pinch to zoom';
  const tools=document.createElement('div');tools.className='viewport-tools';tools.append(label);
  const viewBtns=document.createElement('div');viewBtns.className='view-buttons';
  viewBtns.append(button('−','zoom',()=>studio.zoomCamera(1.15),'Zoom out'),button('+','zoom',()=>studio.zoomCamera(1/1.15),'Zoom in'),button('Fit','',()=>{const selected=cameraBtns.findIndex(b=>b.classList.contains('is-active'));studio.focusCamera(['full','side','back','head','hand'][Math.max(0,selected)],false)},'Fit view'));
  const expand=button('Expand','',()=>{const expanded=root.classList.toggle('preview-expanded');expand.textContent=expanded?'Edit':'Expand';expand.setAttribute('aria-pressed',String(expanded));expand.setAttribute('aria-label',expanded?'Return to editor':'Expand preview');},'Expand preview');expand.setAttribute('aria-pressed','false');viewBtns.append(expand);tools.append(viewBtns);vp.append(tools);
  const top=document.createElement('div');top.className='inspector-top';top.append($('.preset'));panel.insertBefore(top,tabBar);
  const actions=document.createElement('div');actions.className='edit-actions';top.append(actions);
  undoBtn=button('Undo','',()=>restore(-1),'Undo');redoBtn=button('Redo','',()=>restore(1),'Redo');
  const oldActions=$$('.gb4-hud-bottom .gb4-hud-group')[0],oldButtons=$$('button',oldActions);
  const random=oldButtons[1];random.textContent='Random';random.title='Randomize current category';
  const reset=button('Reset body','reset-category',resetCategory,'Reset Body');
  random.addEventListener('click',()=>{record();status('Category randomized')});
  actions.append(undoBtn,redoBtn,random,reset);
  const categoryLabels=['Body','Build','Face','Hands','Expression','Pose'];
  const descriptions=['Change height and proportions. More detailed controls are below.','Adjust body volume and individual shape modes.','Adjust facial proportions directly, with advanced GNM shape modes below.','Fine-tune hand shape with eight GNM modes.','Adjust eyes, mouth and facial expressions.','Choose a starting pose, then adjust individual joints.'];
  const views=['full','full','head','hand','head','full'];
  const groups=panes.map(p=>$$('.gb4-group',p));
  $('#browse-faces').addEventListener('click',()=>{tabs[2].click();if(faceLibrary)faceLibrary.open=true;updateFaceState()});
  tabBar.setAttribute('role','tablist');
  tabs.forEach((b,i)=>{
    b.textContent=categoryLabels[i];b.setAttribute('aria-label',categoryLabels[i]);if(i===4){b.textContent='';const long=document.createElement('span');long.className='tab-long';long.textContent='Expression';const short=document.createElement('span');short.className='tab-short';short.textContent='Expr.';short.setAttribute('aria-hidden','true');b.append(long,short)}b.setAttribute('role','tab');b.id='tab-'+i;b.setAttribute('aria-controls','pane-'+i);panes[i].id='pane-'+i;panes[i].setAttribute('role','tabpanel');panes[i].setAttribute('aria-labelledby',b.id);
    b.addEventListener('click',()=>{activeCategory=i;reset.textContent='Reset '+(i===4?'expr.':categoryNames[i].toLowerCase());reset.title='Reset '+categoryNames[i];reset.setAttribute('aria-label',reset.title);tabs.forEach((x,j)=>x.setAttribute('aria-selected',String(i===j)));body.scrollTop=0;studio.focusCamera(views[i],false)});
    b.setAttribute('aria-selected',String(i===0));
    const desc=$('.gb4-pane-desc',panes[i]);if(desc)desc.textContent=descriptions[i];
    const f=$('.gb4-mini-btn',panes[i]);if(f)f.textContent=i===2||i===4?'Face view':i===3?'Hand view':'Full view';
  });
  function heading(g,name,badge){if(!g)return;$('.gb4-group-title',g).textContent=name;const b=$('.gb4-badge',g);if(b){b.textContent=badge||'';if(!badge)b.hidden=true}}
  heading(groups[0][0],'Proportions','9 controls');
  heading(groups[0][1],'Skeletal modes','7 controls');
  const height=$('[data-key="id_0"]').closest('.gb4-row');groups[0][0].insertBefore(height,groups[0][0].querySelector('.gb4-row'));
  renamedRow('id_0','Overall stature','Correlated GNM skeletal mode; primarily changes height and overall proportions');
  // Advanced GNM modes remain accessible in the same tab.
  const advanced=document.createElement('details');advanced.className='advanced-section';
  const summary=document.createElement('summary');summary.textContent='Advanced skeleton';advanced.append(summary);groups[0][1].before(advanced);advanced.append(groups[0][1]);
  for(let i=1;i<8;i++)renamedRow('id_'+i,'Skeleton mode '+(i+1),'GNM correlated skeletal mode '+(i+1));
  heading(groups[1][0],'Body shape','8 controls');renamedRow('id_16','Body volume','GNM body shape mode 1');
  for(let i=17;i<24;i++)renamedRow('id_'+i,'Build mode '+(i-15),'GNM body shape mode '+(i-15));
  groups[2][0].before(createFaceLibrary());
  heading(groups[2][0],'Face design','8 controls');heading(groups[2][1],'GNM face modes','10 controls');const advFace=document.createElement('details');advFace.className='advanced-section';const sumFace=document.createElement('summary');sumFace.textContent='Advanced face modes';advFace.append(sumFace);groups[2][1].before(advFace);advFace.append(groups[2][1]);for(let i=24;i<34;i++)renamedRow('id_'+i,'Face shape '+(i-23),'GNM face identity mode '+(i-23));
  heading(groups[3][0],'Hand shape','8 controls');for(let i=34;i<42;i++)renamedRow('id_'+i,'Hand shape '+(i-33),'GNM bilateral hand identity mode '+(i-33));
  heading(groups[4][0],'Eye expressions','8 controls');heading(groups[4][1],'Mouth & details','8 controls');
  const poseGroup=$$('.gb4-hud-bottom .gb4-hud-group')[1];poseGroup.classList.add('pose-presets');
  const poseHead=$('.gb4-pane-head',panes[5]);poseHead.after(poseGroup);
  $$('button',poseGroup).forEach(b=>b.addEventListener('click',()=>{record();$$('button',poseGroup).forEach(x=>x.classList.toggle('is-active',x===b))}));
  heading(groups[5][0],'Head & spine','');heading(groups[5][1],'Arms','');heading(groups[5][2],'Hands & legs','');
  $('#editor').addEventListener('change',e=>{if(e.target.matches('input[type=range],input[type=checkbox]')){if(e.target.closest('#pane-5'))$$('.pose-presets .is-active').forEach(b=>b.classList.remove('is-active'));record()}});
  // Enlarge slider touch hit areas; tap numeric value to set an exact number using a small native prompt-free control.
  for(const row of $$('.gb4-row')){
    const input=$('input[type=range]',row),value=$('.gb4-val',row);if(!input||!value)continue;
    const edit=button(value.textContent,'value-edit',()=>{
      const n=document.createElement('input');n.type='number';n.inputMode='decimal';n.min=input.min;n.max=input.max;n.step=input.step;n.value=input.value;n.className='value-number';n.setAttribute('aria-label','Exact '+input.getAttribute('aria-label'));
      edit.hidden=true;row.append(n);n.focus();n.select();let done=false;
      const finish=(apply)=>{if(done)return;done=true;if(apply&&n.value!==''&&Number.isFinite(+n.value)){input.value=String(Math.max(+input.min,Math.min(+input.max,+n.value)));input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}))}n.remove();edit.hidden=false};
      n.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();finish(true)}else if(e.key==='Escape'){e.preventDefault();finish(false)}});n.addEventListener('blur',()=>finish(true));
    },'Edit exact value');
    value.hidden=true;row.append(edit);
    const obs=new MutationObserver(()=>{edit.textContent=value.textContent});obs.observe(value,{childList:true,characterData:true,subtree:true});
  }
}
try{
studio=window.GNMBodyDemo.mount($('#editor'),{});if(!studio)throw Error('3D renderer unavailable');window.mushroomStudio=studio;organize();
history=[snap()];cursor=0;syncHistory();updateFaceState();
for(const b of $$('[data-preset]'))b.addEventListener('click',()=>{const k=b.dataset.preset;studio.applyIdentityPreset(k);select(k);setFacePreset(classicFor(k),k==='neutral'?'female':k);$$('.pose-presets .is-active').forEach(x=>x.classList.remove('is-active'));if(k!=='neutral'){$('#tab-2').click();if(faceLibrary)faceLibrary.open=true;}record();status(k.charAt(0).toUpperCase()+k.slice(1)+' base loaded')});
const menu=$('#file-menu'),items=$('#file-items');
const closeMenu=()=>{items.hidden=true;menu.setAttribute('aria-expanded','false')};
menu.addEventListener('click',()=>{items.hidden=!items.hidden;menu.setAttribute('aria-expanded',String(!items.hidden))});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.file-menu'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
$('#save').onclick=()=>{closeMenu();download(JSON.stringify(snap(),null,2),'Mushroom-GNM-Project.json','application/json');status('Project saved')};
$('#open').onclick=()=>{closeMenu();$('#file').click()};
$('#reset-all').onclick=()=>{closeMenu();resetEverything()};
$('#about-open').onclick=()=>{closeMenu();$('#about-dialog').showModal()};
$('#file').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>1e6)throw Error('Project file too large');const x=JSON.parse(await f.text());studio.loadSettings(x);select(x.preset||'custom');setFacePreset(x.facePreset??classicFor(x.preset));record();status('Project opened')}catch(e){status(e.message)}finally{e.target.value=''}};
const dialog=$('#export-dialog');$('#export').onclick=()=>{closeMenu();dialog.showModal()};
function exp(rig){dialog.close();status('Preparing GLB…');setTimeout(()=>{try{let b=studio.exportGLB(rig);download(b,'Mushroom-GNM-'+active+'-'+(rig?'Rigged':'Pose')+'.glb','model/gltf-binary');status('GLB exported · '+(b.length/1048576).toFixed(1)+' MB')}catch(e){status('Export failed: '+e.message)}},30)}
$('#rigged').onclick=()=>exp(true);$('#posed').onclick=()=>exp(false);
}catch(e){$('#editor').innerHTML='<div class="loading">Unable to open 3D viewer.<br><small>Reload the page and try again.</small></div>';console.error(e)}
})();
