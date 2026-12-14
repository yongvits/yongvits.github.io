import * as T from 'three'
import {character,defaults} from './character.js?v=32'
import {autoRig} from './rig.js?v=28'
import {collection} from './fabric.js?v=32'
export {collection}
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
export function make(values,outfit='fieldTee'){
 const [height,width,legs,torso,headSize,hands,feet,bulk]=values
 const [,shirt,pants]=collection[outfit]
 const m=character({...defaults,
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
,outfit,shirt,pants,height,width,legs,torso,headSize,depth:50+(width-50)*.55,waist:50+(width-50)*.63,hips:50+(width-50)*.42,shoulders:50+(width-50)*.25})
 const b=m.getObjectByName('Chibi body'),v=new T.Vector3()
 const spread=Math.max(0,(width-50)*.00086,(feet-100)*.0009)
 for(const p of b.children)if(["Shoe","Trouser leg"].includes(p.name))p.position.x+=Math.sign(p.position.x)*spread
 for(const a of [...b.children]){
 const side=Math.sign(a.position.x)
 if(a.name==='Shoe'){
  const ratio=feet/88
  a.scale.multiplyScalar(ratio);a.scale.x=Math.min(a.scale.x,.98*Math.abs(a.position.x));a.position.y=a.scale.y;a.position.z+=.022*ratio
 }
 if(a.name.startsWith('Hand.')){
  a.scale.multiplyScalar(hands*.012)
  const thumb=new T.Mesh(new T.SphereGeometry(1,18,12),a.material)
  thumb.name='Thumb';thumb.userData.joint='Hand_'+(side>0?'L':'R')
  thumb.scale.copy(a.scale).multiplyScalar(.48);thumb.scale.y*=1.24
  thumb.position.copy(a.position);thumb.position.x-=side*.47*a.scale.x;thumb.position.z+=.71*a.scale.z;thumb.rotation.z=side*.46;b.add(thumb)
 }
 const arm=a.name.startsWith('Arm.'),leg=a.name==='Trouser leg'
 if(!arm&&!leg)continue
 const p=a.geometry.attributes.position
 const axis=arm?b.getObjectByName(a.name.replace('Arm','Hand')).position.clone().sub(a.position):new T.Vector3(0,1,0)
 const origin=axis.clone().multiply(b.scale),len=origin.length();origin.normalize()
 let max=0
 for(let i=0;i<p.count;i++)max=Math.max(max,p.getY(i))
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i).multiply(b.scale)
  const d=v.dot(origin),t=arm?d/len:p.getY(i)/max
  const f=arm?bulk/100*(.96+.115*Math.sin(t*Math.PI)+.09*Math.exp(-(((t-.7)/.16)**2))):Math.min(1.07,bulk/100)*(.91+.19*Math.sin(Math.PI*t)+.08*Math.cos(4*Math.PI*(t-.3)))
  v.addScaledVector(origin,-d).multiplyScalar(f).addScaledVector(origin,d).divide(b.scale)
  p.setXYZ(i,v.x,v.y,v.z)
 }
 a.geometry.computeVertexNormals()
 }
 const rig=autoRig(m)
 return {m,rig}
}
