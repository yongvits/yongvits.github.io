import {setArmSwing} from './gait.js?v=52.15';

export const sportMotions={
  'Fitness · Jumping jacks':1.56,
  'Fitness · High knees':1.24,
  'Fitness · Side bend':3.6,
  'Boxing · Jabs':1.28,
  'Fitness · Jump rope':.76,
  'Fitness · Squat':1.88,
  'Football · Alternating kicks':2.10,
};

function pulse(time,start,end){
  if(time<=start||time>=end)return 0;
  return Math.sin(Math.PI*(time-start)/(end-start))**2;
}

export function sportFrame(name,phase,arms,hips,spine,head,legLength){
  const time=phase/(2*Math.PI)%1;
  const sway=Math.sin(phase);

  if(name==='Fitness · Jumping jacks'){
    const open=.5-.5*Math.cos(phase),air=sway*sway;
    hips.position.y+=legLength*(.215*air-.105);
    for(const {side,arm,elbow} of arms)setArmSwing(arm,elbow,side,.24+2.14*open,-.12,.22);
    return (side,end)=>{
      end.x+=side*legLength*.32*open;
      end.y+=legLength*.19*air;
      return .24*air;
    };
  }
  if(name==='Fitness · High knees'){
    hips.position.y-=legLength*(.065+.04*Math.cos(phase)**2);
    hips.position.x-=legLength*.096*sway;
    spine.rotation.y=.21*sway;
    for(const {side,arm,elbow} of arms)setArmSwing(arm,elbow,side,.29,-.32+side*.93*sway,1.28);
    return (side,end)=>{
      const lift=Math.max(0,side*sway)**2;
      end.z+=legLength*.34*lift;
      end.y+=legLength*.42*lift;
      return .36*lift;
    };
  }
  if(name==='Fitness · Side bend'){
    hips.position.y-=legLength*.055;
    hips.position.x+=legLength*.12*sway;
    spine.rotation.z=.42*sway;head.rotation.z=-.12*sway;
    for(const {side,arm,elbow} of arms){
      const reach=Math.max(0,side*sway);
      setArmSwing(arm,elbow,side,.31+2.02*reach,-.13,.24+.32*reach);
    }
    return (side,end)=>{end.x+=side*.19*legLength;return 0};
  }
  if(name==='Boxing · Jabs'){
    const jab=side=>pulse((time+(side===1?0:.5))%1,.04,.42);
    const twist=jab(1)-jab(-1);
    hips.position.y-=legLength*(.08+.022*Math.sin(phase)**2);
    hips.position.x+=legLength*.044*sway;
    hips.rotation.y=.20*twist;
    spine.rotation.set(.10,.37*twist,.055*twist);
    head.rotation.y=-.44*twist;
    for(const {side,arm,elbow} of arms){
      const punch=jab(side);
      setArmSwing(arm,elbow,side,.46-.16*punch,-.56-.91*punch,1.50-1.26*punch);
    }
    return (side,end)=>{
      end.x+=side*.095*legLength;
      end.z+=side*.13*legLength;
      return 0;
    };
  }

  if(name==='Fitness · Jump rope'){
    const lift=pulse(time,.26,.82);
    const load=pulse(time,.07,.26)+pulse(time,.82,1);
    hips.position.y+=legLength*(.14*lift-.105*load-.016);
    spine.rotation.x=.045+.09*load;
    for(const {side,arm,elbow,palm} of arms){
      setArmSwing(arm,elbow,side,.61,-.16+.13*Math.cos(phase),.94+.20*sway);
      palm.rotation.set(.61*Math.cos(phase),0,side*.47*sway);
    }
    return (_side,end)=>{
      end.y+=legLength*.17*lift;
      return .22*lift;
    };
  }

  if(name==='Fitness · Squat'){
    const depth=pulse(time,.08,.91);
    hips.position.y-=legLength*(.055+.29*depth);
    hips.position.z-=legLength*.19*depth;
    spine.rotation.x=.04+.32*depth;
    head.rotation.x=-.17*depth;
    for(const {side,arm,elbow} of arms){
      setArmSwing(arm,elbow,side,.39,-.11-1.14*depth,.18+.10*depth);
    }
    return (side,end)=>{
      end.x+=side*.115*legLength;
      return 0;
    };
  }

  const kickTime=side=>(time+(side===1?0:.5))%1;
  const kick=side=>pulse(kickTime(side),.13,.42);
  const chamber=side=>pulse(kickTime(side),.035,.20);
  const effort=kick(1)-kick(-1);
  const balance=pulse(time,0,.50)-pulse(time,.50,1);
  hips.position.x-=legLength*.085*balance;
  hips.position.y-=legLength*(.088+.033*Math.abs(effort));
  hips.position.z+=legLength*.065*(kick(1)+kick(-1));
  hips.rotation.y=.22*effort;
  spine.rotation.set(.08-.20*Math.abs(effort),-.42*effort,.16*balance);
  head.rotation.x=.12*Math.abs(effort);
  for(const {side,arm,elbow} of arms){
    setArmSwing(arm,elbow,side,.58+.14*Math.abs(balance),.63*side*effort,.62+.16*side*balance);
  }
  return (side,end)=>{
    const strike=kick(side),windup=chamber(side);
    end.y+=legLength*(.295*strike+.165*windup);
    end.z+=legLength*(.56*strike-.21*windup);
    return -.23*strike+.29*windup;
  };
}
