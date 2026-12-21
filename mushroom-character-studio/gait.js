import * as T from 'three';

// Times are seconds per stride. Reach, lift and flight are fractions of leg length.
export const gaits={
  'Zombie walk':{time:1.84,reach:.215,lift:.057,flight:0,swing:.17,bend:.24,lean:.22,roll:.087},
  Walk:{time:1.12,reach:.36,lift:.14,flight:0,swing:.39,bend:.30,lean:.04,roll:.030},
  'Walk · Stroll':{time:1.55,reach:.26,lift:.095,flight:0,swing:.26,bend:.19,lean:.015,roll:.058},
  'Walk · Brisk':{time:.91,reach:.44,lift:.19,flight:0,swing:.54,bend:.62,lean:.09,roll:.026},
  'Walk · March':{time:1.04,reach:.34,lift:.39,flight:0,swing:.71,bend:.12,lean:0,roll:.014},
  Run:{time:.72,reach:.51,lift:.53,flight:.09,swing:.76,bend:1.19,lean:.16,roll:.034},
  'Run · Jog':{time:.88,reach:.38,lift:.36,flight:.055,swing:.53,bend:1.08,lean:.105,roll:.042},
  'Run · Sprint':{time:.57,reach:.61,lift:.66,flight:.13,swing:.98,bend:1.37,lean:.26,roll:.024},
  'Run · Skip':{time:.84,reach:.44,lift:.56,flight:.19,swing:.83,bend:.75,lean:.075,roll:.076}
};
const zAxis=new T.Vector3(0,0,1),xAxis=new T.Vector3(1,0,0);
// Rotate the diagonal bind axis into the sagittal plane before bending.
export function setArmSwing(arm,elbow,side,spread,pump,bend){
  const rest=Math.atan2(Math.abs(elbow.position.x),-elbow.position.y);
  const undoRest=new T.Quaternion().setFromAxisAngle(zAxis,-side*rest);
  arm.quaternion.setFromAxisAngle(xAxis,pump)
    .multiply(new T.Quaternion().setFromAxisAngle(zAxis,side*spread)).multiply(undoRest);
  elbow.quaternion.setFromAxisAngle(zAxis,side*rest)
    .multiply(new T.Quaternion().setFromAxisAngle(xAxis,-bend)).multiply(undoRest);
}
export function gaitFrame(root,g,phase,hips,spine,head){
  const sin=Math.sin(phase),cos=Math.cos(phase);
  const legLength=root.getObjectByName('Shin_L').position.length()+root.getObjectByName('Foot_L').position.length();

  // Keep the pelvis within reach for the entire stride, including toe-off.
  const height=g.flight
    ? .946+.72*g.flight-(.069+.62*g.flight)*cos*cos
    : Math.sqrt(1-(g.reach*sin)**2)-.004-.003*cos*cos;
  hips.position.y+=legLength*(height-1);
  // Shift over the planted foot and counter-rotate shoulders and pelvis.
  hips.position.x=-legLength*(.021+g.roll*.68)*cos;
  const yaw=-.19*g.reach*sin;
  hips.rotation.y=yaw;
  const hike=(.031+.055*g.lift)*cos;
  hips.rotation.z=hike;
  const pitch=g.lean+(.012+.028*g.lift)*Math.cos(2*phase-.45);
  const twist=-g.swing*.13*Math.sin(phase-.19);
  // Let shoulder and forearm follow the pelvis with a slight phase lag.
  const shoulderRoll=g.roll*.58*Math.cos(phase-.32);
  spine.rotation.set(pitch,twist-yaw,shoulderRoll-hike);
  head.rotation.set(-pitch*.82,-twist*.76,-shoulderRoll*.8);
  for(const side of ['L','R']){
    const k=side==='L'?1:-1;
    const arm=root.getObjectByName('UpperArm_'+side),elbow=root.getObjectByName('Forearm_'+side);
    const spread=(g.flight ? .53 : .44)+.045*k*cos;
    const pump=g.swing*k*Math.sin(phase-.16)+g.bend*.36-g.lean;
    setArmSwing(arm,elbow,k,spread,pump,g.bend*(1-.15*k*Math.sin(phase-.42)));
  }
}

