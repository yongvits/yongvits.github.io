import {character,defaults,shapes} from './character33.js?v=1.83'
import {autoRig} from './rig.js?v=1.82'
import {collection} from './fabric.js?v=80.5'
export {collection,shapes}
export function make(values,outfit='fieldTee'){
 const [height,width,legs,torso,headSize,hands,feet,bulk,armTop=50,armEnd=50,legTop=50,legEnd=50]=values
 const [,shirt,pants]=collection[outfit]
 const m=character({...defaults,
  labBody:true,handSize:hands-75,footSize:feet-75,volume:bulk-75,armTop,armEnd,legTop,legEnd,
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
 return {m,rig:autoRig(m)}
}
