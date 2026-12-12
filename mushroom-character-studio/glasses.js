// Label, width, height, corner roundness, outer lift, taper, and rim thickness.
const styles={
  circle:['Round',.192,.150,1,0,0,.014],
  box:['Square',.202,.138,.48,0,0,.018],
  oval:['Oval',.200,.107,1,0,0,.012],
  cat:['Cat-eye',.208,.127,.75,.050,-.14,.017],
  aviator:['Aviator',.204,.154,.78,.014,.24,.011],
  browline:['Browline',.207,.124,.62,.010,.12,.012],
  wayfarer:['Wayfarer',.210,.130,.57,.009,.20,.019],
  hex:['Hexagon',.203,.123,1,0,0,.012],
  octagon:['Octagon',.194,.134,1,0,0,.012],
  narrow:['Slim rectangle',.210,.092,.48,0,0,.011],
  oversized:['Oversized',.220,.178,.79,.006,0,.017],
  halfRim:['Half rim',.207,.116,.65,.013,.06,.014],
  club:['Round wire',.193,.156,1,.008,0,.008],
  retro:['Thick retro',.209,.142,.60,.022,.12,.025]
};
export const glassesNames={off:'No glasses',...Object.fromEntries(Object.entries(styles).map(([id,[name]])=>[id,name]))};

export function drawGlasses(head,state,depth,headHalfWidth,mat,stroke,eyeBounds){
  const [,halfWidth,halfHeight,corner,lift,taper,thickness]=styles[state.frames];
  const bridge=[],segments=state.frames==='hex'?6:state.frames==='octagon'?8:48;
  for(let i=0;i<2;i++){
    const side=i===0?-1:1;
    const box=eyeBounds[i];
    const y=1.48+(state.eyeY-50)*.0022;
    const x=Math.max(.245,.29+(state.spacing-50)*.00155);
    const w=Math.min(x-.047,Math.max(halfWidth,(box.max.x-box.min.x)*.51));
    const h=Math.max(halfHeight,(box.max.y-box.min.y)*.52);
    const point=(offset,height)=>[side*(x+offset),y+height,depth(side*(x+offset),y+height)+.033+thickness];
    const path=[];
    for(let j=0;j<=segments;j++){
      const a=j*Math.PI*2/segments,s=Math.sin(a),c=Math.cos(a);
      const v=Math.sign(s)*Math.abs(s)**corner;
      const u=Math.sign(c)*Math.abs(c)**corner*(1+taper*v*.25);
      path.push(point(u*w,v*h+lift*c));
    }
    if(state.frames==='halfRim')stroke(head,'Glasses top',mat,path.slice(0,25),thickness);
    else stroke(head,'Glasses rim',mat,path,thickness,segments<10);
    if(state.frames==='browline')stroke(head,'Browline',mat,path.slice(0,25),thickness*1.65);
    bridge.push(path[segments/2]);
    const hinge=path[0];
    const temple=[hinge];
    temple.push([side*Math.max(x+w+.024,headHalfWidth(y,hinge[2]*.76)+.025),y+lift,hinge[2]*.76]);
    temple.push([side*(headHalfWidth(y,.25)+.023),y+lift*.48,.25]);
    temple.push([side*(headHalfWidth(1.43,-.035)+.027),1.43,-.035]);
    temple.push([side*.813,1.395,-.070]);
    stroke(head,'Glasses temple',mat,temple,thickness*.78);
  }
  const y=(bridge[0][1]+bridge[1][1])*.5+.036;
  stroke(head,'Glasses bridge',mat,[bridge[0],[0,y,depth(0,y)+.032+thickness],bridge[1]],thickness*.83);
}
