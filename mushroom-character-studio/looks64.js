export const styles64={
 classic:['Classic','dumpling','oval','bead','smile','sweep',50,50,50,50,30,25,25,25,'fieldTee','#fff4d9','#325447'],
 street:['Street Toon','diamond','jetFlash','jetSlash','jetKick','spikes',88,42,89,15,48,24,55,60,'hoodie','#ed813b','#252538'],
 story:['Storybook','peach','hillFern','hillSeed','hillDawn','bluntBob',67,46,60,34,47,22,23,25,'campus','#58866b','#c39c69'],
 anime:['Anime','inverted','hillStar','hillBreeze','hillWish','spikes',80,29,78,24,89,15,17,21,'varsity','#96334b','#30344d'],
 vinyl:['Vinyl Toy','mochi','cocoa','pebble','cat','sweep',31,76,31,76,28,48,49,50,'tee','#53b9bf','#363160']
};
export const paints={
 classic:[0,'#362b32','#765052',3,40,'#fff2cb',0,0],
 street:[43,'#19162c','#67508c',3,95,'#61ffe6',96,0],
 story:[17,'#57382e','#bc8380',2,56,'#ffdf9b',19,24],
 anime:[29,'#251932','#a7658b',3,91,'#ffcec3',50,5],
 vinyl:[7,'#503244','#968292',3,12,'#fff8ed',38,0]
};
export const controls64=['edge60','outline64','shadow60','bands64','sharp64','rim60','power64','grain64'];
export function styleOf(s){return s.toon?'street':s.storybook?'story':['anime','vinyl'].includes(s.mode64)?s.mode64:'classic'}
export function preset64(id,only=false){
 const [,face,eyeShape,noseType,mouth,hair,height,width,legs,headSize,eyes,volume,handSize,footSize,outfit,shirt,pants]=styles64[id];
 const s={mode64:id,toon:id==='street',storybook:id==='story',look60:'current',tall60:false};
 controls64.forEach((k,i)=>s[k]=paints[id][i]);
 if(!only)Object.assign(s,{face,eyeShape,noseType,mouth,hair,height,width,legs,headSize,eyes,volume,handSize,footSize,outfit,shirt,pants,labBody:true,build:'classic',armReach:id==='street'?75:50,torso:id==='vinyl'?38:50,eyeY:id==='classic'?13:42,noseY:35,mouthY:38,mouthWidth:id==='street'?53:28,spacing:52,eyeAngle:50,jaw:id==='anime'?18:55,bottom:'auto',outer:'off',hairColor:({classic:'#b54e2d',street:'#c9432b',story:'#563827',anime:'#282844',vinyl:'#432945'})[id]});
 return s;
}
