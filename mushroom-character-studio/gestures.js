export const extraPoses=['Hands on hips','Salute','Point left','Point right','Ready','Think','Stretch','Shrug'];

export const gestureTimes={
  'High five':1.9,'Welcome':2.8,'Fist pump':1.65,
  'Big wave':2.4,Cheer:1.45,Clap:1.12,Shrugging:2.4,Nod:1.38,
  'Head shake':1.48,'Look around':3.6,Hop:1.16,'Side step':2.36,
  'Gentle sway':2.7,'Quick bow':1.75,'Arm circles':2.1
};

// Angles are in radians except for the shoulder elevation, which is degrees
// from a relaxed vertical arm, mirrored independently on both sides.
export function armGesture(name,side,phase){
  const s=Math.sin(phase),c=Math.cos(phase);
  switch(name){
    case 'High five':{
      const up=(1-c)/2;
      return side>0?[18+100*up,-.24-.95*up,.13+.23*up,-.18-.74*s*s]:[16+12*up,.28*up,0,-.15];
    }
    case 'Welcome':return [17+35*(1-c),-.57+.33*c,side*.09,-.25-.78*s*s];
    case 'Fist pump':return side<0?[84-43*c,-.46,side*.29,-1.04-.65*c]:[27,-.17,-side*.36,-.51];
    case 'Hands on hips':return [34,0,-side*.85,-.20];
    case 'Salute':return side>0?[65,-.64,.55,-1.50]:[13,0,0,0];
    case 'Point left':return side>0?[86,-.16,0,-.09]:[15,0,0,0];
    case 'Point right':return side<0?[86,-.16,0,-.09]:[15,0,0,0];
    case 'Ready':return [33,-.37,side*.10,-.85];
    case 'Think':return side>0?[34,-.66,-side*.20,-1.69]:[25,-.31,0,-.38];
    case 'Stretch':return [155,-.29,side*.12,-.21];
    case 'Shrug':return [54,-.24,side*.46,-.41];
    case 'Big wave':return side>0?[113+18*s,-.28,side*(.51+.36*Math.sin(phase*2)),-.40]:[16,0,0,0];
    case 'Cheer':return [111+38*s,-.18,side*(.35+.27*c),-.43];
    case 'Clap':return [35+14*c,-.96,side*(-.52+.29*c),-.70];
    case 'Shrugging':return [25+29*s*s,-.28,side*(.32+.22*s*s),-.28];
    case 'Hop':return [38-17*c,.42*Math.sin(phase*2)-.25,side*.11,-.26];
    case 'Side step':return [29+side*19*s,-.21+side*.22*c,side*.18,-.34];
    case 'Gentle sway':return [20+side*12*s,side*.24*c,side*.13,-.17];
    case 'Arm circles':return [63+28*s,.70*c,side*.10,-.12];
    default:return null;
  }
}

export function bodyGesture(name,phase,hips,spine,head,legs){
  const s=Math.sin(phase),c=Math.cos(phase),bounce=.5-.5*c;
  switch(name){
    case 'High five':spine.rotation.y=-.27*bounce;head.rotation.y=.21*bounce;break;
    case 'Welcome':spine.rotation.x=.24*s*s;head.rotation.set(-.13*bounce,.16*s,.08*s);break;
    case 'Fist pump':hips.position.y-=.085*(1-bounce);spine.rotation.z=.12*c;head.rotation.x=-.15*bounce;break;
    case 'Nod':head.rotation.x=.26*s;break;
    case 'Head shake':head.rotation.y=.38*s;break;
    case 'Look around':head.rotation.set(.075*c,.52*s,.063*s);spine.rotation.y=.14*s;break;
    case 'Shrugging':hips.position.y+=.015*s*s;head.rotation.z=.115*s;spine.rotation.z=-.052*s;break;
    case 'Quick bow':spine.rotation.x=.63*bounce;head.rotation.x=.16*bounce;break;
    case 'Gentle sway':spine.rotation.z=.12*s;head.rotation.z=-.085*s;hips.position.x+=.055*s;break;
    case 'Cheer':hips.position.y+=.070*s*s;head.rotation.x=-.13*s;break;
    case 'Ready':spine.rotation.x=.09;break;
    case 'Think':head.rotation.set(.11,.20,-.10);break;
    case 'Stretch':head.rotation.x=-.16;break;
    case 'Hop':
      spine.rotation.x=.20*Math.sin(phase)**2;
      head.rotation.x=-spine.rotation.x*.6;
      break;
    case 'Side step':
      spine.rotation.z=.075*c;
      break;
  }
}
