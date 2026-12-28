import {compact72} from './perf72.js?v=77.3';
import * as T from 'three';
import {SoftwareRenderer} from './software-renderer.js?v=77.3';
import {character,disposeCharacter} from './character33.js?v=80.2f';
import {lights} from './lab-view.js?v=80.2f';
import {styles64,styleOf,preset64} from './looks64.js?v=64.0';
import {paint64} from './paint64.js?v=77.3';
import {autoRig} from './rig.js?v=80.2f';

export function aim65(group,camera,renderer,az,el){
 const yaw=az*Math.PI/180,pitch=el*Math.PI/180;
 group.quaternion.copy(camera.quaternion);
 group.children[1].position.setFromSphericalCoords(8,Math.PI/2-pitch,yaw);
 group.children[2].position.setFromSphericalCoords(6,Math.PI/2-pitch*.62,yaw+Math.PI);
 renderer.key65=group.children[1].position.clone().normalize();
 renderer.rim65=group.children[2].position.clone().normalize();
}
export function preview65(read,tiles){
 let timer,engine,canvas;const compact=compact72();
 const panel=document.getElementById('style61');
 function refresh(){
  if(document.hidden||!panel.open||!panel.getClientRects().length)return;
  const r=panel.getBoundingClientRect();if(compact&&(r.bottom<0||r.top>innerHeight))return;
  const {state,az,el}=read();
  if(!engine){
   canvas=document.createElement('canvas');canvas.width=compact?126:180;canvas.height=compact?143:204;
   const context=compact?null:canvas.getContext('webgl2',{alpha:true,antialias:true});
   engine=context?new T.WebGLRenderer({context,canvas,alpha:true}):new SoftwareRenderer(canvas);
  }
  const model=character({...state,previewLite:compact}),rig=autoRig(model),scene=new T.Scene(),group=lights();
  scene.add(group,model);
  const mixer=new T.AnimationMixer(model);
  mixer.clipAction(rig.clip('A-pose',{bakeFace:false})).play();mixer.update(0);
  scene.updateMatrixWorld(true);rig.skeleton.update();
  const bounds=new T.Box3().setFromObject(model,true),mid=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
  const h=Math.max(size.y*.55,size.x*.63),w=h*180/204;
  const cam=new T.OrthographicCamera(-w,w,h,-h,.01,40);
  cam.position.copy(mid);cam.position.z+=10;cam.lookAt(mid);
  aim65(group,cam,engine,az,el);
  const parts=[];
  model.traverse(m=>{if(m.isMesh)parts.push([m,m.material])});
  try{
   for(const id of Object.keys(styles64)){
    const mats=new Map();
    for(const [m,source] of parts){
     if(!mats.has(source))mats.set(source,source.clone());
     m.material=mats.get(source);
    }
    paint64(model,id===styleOf(state)?state:{...preset64(id,true),cut65:state.cut65});
    engine.render(scene,cam);
    tiles[id].querySelector('img').src=canvas.toDataURL('image/png');
    mats.forEach(m=>m.dispose());
   }
  }finally{
   for(const [m,source] of parts)m.material=source;
   mixer.stopAllAction();mixer.uncacheRoot(model);rig.skeleton.dispose();disposeCharacter(model);engine.renderLists?.dispose();
  }
 }
 function schedule(){clearTimeout(timer);if(panel.open)timer=setTimeout(refresh,compact?900:220)}
 panel.addEventListener('toggle',schedule);
 if(compact&&typeof IntersectionObserver==='function'){new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))schedule()}).observe(panel)}
 return schedule;
}
