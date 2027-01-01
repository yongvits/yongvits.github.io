/* Mushroom Studio authored face profiles. These are shape values for the
 * actual GNM v4 mesh, not generated portrait images. Face choices change only
 * identity indices 24–33 and 42–49 (not expression, skeleton, hands or body). */
(function(root){
  const base=root.GNM_PRESETS;
  const indices=[24,25,26,27,28,29,30,31,32,33,42,43,44,45,46,47,48,49];
  // jaw, chin, cheek, brow, nose projection, nose width, eye spacing, lips
  const female=[
    ['classic','Classic','Balanced features',null,null],
    ['soft-round','Soft Round','Full cheeks · short chin',[-1.30,-1.35,1.45,-1.05,-.95,.35,.68,.85],[.6,-.4,.4,-.3,.3,-.2,-.5,.2,-.3,.2]],
    ['oval','Oval','Tapered jaw · longer face',[-1.42,.72,.3,-.9,-.32,-.9,.05,.2],[-1.0,.7,-.6,.3,-.2,.4,-.4,.6,-.6,-.3]],
    ['heart','Heart','Wide cheekbones · tapered chin',[-1.48,-.35,1.42,-.85,-.62,-.66,.57,.6],[.3,.75,-.65,.35,.4,-.3,-.65,.2,.35,-.5]],
    ['delicate','Delicate','Small nose · narrow chin',[-1.32,-.92,.02,-1.35,-1.30,-1.35,.35,-.38],[-.9,.8,-.4,.65,-.3,.3,.1,-.4,-.3,.4]],
    ['defined','Defined','Sculpted cheeks · strong bridge',[-.15,.38,-.50,.05,.88,-.3,-.25,.25],[-.5,-.5,.9,-.85,.8,.5,.25,-.4,.4,-.25]],
    ['wide-eyes','Wide Eyes','Wider eye spacing · gentle brow',[-.85,-.32,.8,-1.3,-.5,-.55,1.48,.6],[.6,-.7,-.35,.2,-.4,.55,-.2,.75,.2,-.25]],
    ['full-lips','Full Lips','Soft jaw · fuller lips',[-.6,-.23,.6,-.65,-.35,.1,.05,1.48],[.85,-.2,.25,.65,-.4,-.1,.25,-.5,.6,-.2]],
    ['square-soft','Soft Square','Broad jaw · rounded cheek', [.45,-.70,.95,-.5,-.45,.65,.2,.1],[1.2,-.8,.65,-.55,.5,-.25,.35,.55,-.3,.7]],
    ['long-profile','Long Profile','Longer chin · fine bridge',[-.78,1.35,-.78,-.15,1.05,-1.25,-.55,-.35],[-1.3,.7,-.5,.9,-.6,.75,-.2,-.55,.4,-.6]]
  ];
  const male=[
    ['classic','Classic','Balanced features',null,null],
    ['square','Square','Strong jaw · broad chin',[1.48,.28,-.15,1.15,.52,.8,-.1,-.18],[1.0,-.7,.8,-.5,.25,.5,-.4,.4,-.3,.7]],
    ['long','Long Face','Long chin · lean cheeks',[.35,1.48,-1.15,.72,1.03,-.4,-.5,-.52],[-1.2,.65,-.65,.3,-.4,.25,.5,-.5,.25,-.35]],
    ['soft','Soft Face','Round cheeks · softer ridge',[-.5,-.65,1.25,-.4,-.68,.1,.45,.45],[.45,-.35,.6,.35,-.2,.3,-.65,.25,.4,-.2]],
    ['broad','Broad','Wide jaw · full cheeks',[1.38,-.55,1.15,.70,.2,1.35,.65,.35],[1.2,-.5,.65,-.75,.4,-.2,.4,-.15,.6,.4]],
    ['chiseled','Chiseled','Defined brow · angular jaw',[1.22,.9,-.8,1.45,1.3,.05,-.4,-.4],[-.55,-.5,.9,.25,.5,.7,-.25,-.4,.4,-.4]],
    ['slender','Slender','Narrow jaw · fine nose',[-.8,.82,-1.0,.15,.58,-1.25,-.2,-.62],[-1.0,.9,-.6,.7,-.25,.3,.35,-.4,.25,.25]],
    ['wide-eyes','Wide Eyes','Open spacing · gentle chin',[.35,-.4,.4,-.35,-.35,.15,1.45,.12],[.4,-.7,.25,-.3,.1,.2,-.2,.7,-.35,.15]],
    ['full-lips','Full Lips','Balanced jaw · fuller lips',[.7,.2,.58,.5,.40,.68,.15,1.42],[.9,-.2,.5,-.25,.4,.1,.3,-.6,.75,-.15]],
    ['compact','Compact','Short chin · broad nose',[.95,-1.35,.45,.98,-1.2,1.48,-.65,-.1],[.8,-1.1,.35,-.55,.25,-.2,.5,.45,-.2,.6]]
  ];
  const profiles=[];
  for(const [gender,list] of [['female',female],['male',male]])for(const [slug,name,description,design,gnm] of list){
    const values=design?[...gnm,...design]:indices.map(i=>base[gender][i]);
    const identity=base[gender].slice();indices.forEach((i,j)=>identity[i]=values[j]);
    const id=gender+'-'+slug;
    profiles.push({id,gender,name,description,values,identity,preview:'assets/face-presets/'+id+'.webp'});
  }
  root.GNM_FACE_PRESETS={indices,profiles};
})(window);
