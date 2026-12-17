// Prefer a stable rest pose without adding the same lag to intentional movement.
export function motionBlend(error,dt,noiseFloor,moveFloor,quiet,fast){
  const v=Math.max(0,Math.min(1,(error-noiseFloor)/(moveFloor-noiseFloor)));
  return 1-Math.exp(-dt*(quiet+(fast-quiet)*v*v*(3-2*v)));
}

export function settleAxis(value,target,dt,kind){
  const delta=target-value,mag=Math.abs(delta);
  const [dead,move,noise,quiet,fast]=kind==='head'?[.007,.126,.024,4.8,18]:
    kind==='brow'?[.015,.23,.05,6,19]:[.008,.23,.04,9,30];
  const drive=Math.sign(delta)*Math.max(0,mag-dead);
  return value+drive*motionBlend(mag,dt,noise,move,quiet,fast);
}

// A single implausible jump is more often a landmark swap than an intentional turn.
// Accept a second consistent detection so fast deliberate motions still follow.
export function headGate(){
  let accepted=null,pending=null,seen=-Infinity;
  const gap=(a,b)=>Math.max(...a.map((v,i)=>Math.abs(v-b[i])));
  return {
    reset(){accepted=pending=null;seen=-Infinity},
    update(values,now){
      if(accepted&&now-seen<370&&gap(values,accepted)>.35){
        if(!pending||now-pending.now>270||gap(values,pending.values)>.19){
          pending={values,now};return accepted;
        }
      }
      pending=null;accepted=values;seen=now;return accepted;
    }
  };
}
