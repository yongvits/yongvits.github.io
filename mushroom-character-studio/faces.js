// Each profile has an overall width, height, widest point and side fullness.
// A negative widest point moves the volume toward the jaw.
const cuts = {
  mochi:['Mochi',1.16,.82,-.11,.25],
  peach:['Peach',1.08,.94,.32,.01],
  pod:['Seed',.94,1.06,-.20,.025],
  toast:['Toast',1.05,1.01,.08,.48],
  oval:      ['Oval',               1.00, 1.00,  .07, .04],
  round:     ['Round',              1.09,  .90,  .00, .04],
  heart:     ['Heart',              1.03, 1.02,  .22, .12],
  wide:      ['Wide',               1.15,  .96,  .04, .14],
  long:      ['Long',                .88, 1.12,  .07, .07],
  baby:      ['Baby cheeks',        1.13,  .84, -.06, .14],
  square:    ['Square',             1.04,  .93, -.05, .40],
  rectangle: ['Rectangular',        .96, 1.10, -.035,.40],
  diamond:   ['Diamond',           1.00, 1.04,  .10,-.16],
  pear:      ['Pear',               1.02,  .98, -.22, .15],
  inverted:  ['Inverted triangle', 1.04, 1.02,  .28, .09],
  softSquare:['Soft square',       1.02,  .96, -.03, .29],
  tapered:   ['Tapered oval',        .95, 1.06,  .19, .00],
  oblong:    ['Oblong',              .90, 1.16,  .00, .28],
  full:      ['Full cheeks',       1.06,  .93, -.12, .18],
  pointed:   ['Pointed chin',       .99, 1.08,  .25,-.09],
  dumpling:  ['Dumpling cheeks',   1.09,  .89, -.16, .15],
  bean:      ['Tall bean',          .88, 1.09, -.04, .18],
  cushion:   ['Rounded cushion',   1.09,  .87, -.04, .36],
  teardrop:  ['Soft teardrop',      .99, 1.01,  .18, .07],
  angular:   ['Angular jaw',       1.01, 1.02, -.10, .32],
  petite:    ['Petite',             .90,  .86,  .04, .05]
};

export const faceNames = Object.fromEntries(Object.entries(cuts).map(([id, cut]) => [id, cut[0]]));

export function faceScale(id) {
  return cuts[id].slice(1, 3);
}

export function crossSection(id, y, jaw, sculpt) {
  const [, , , widestPoint, fullness] = cuts[id];
  const peak = widestPoint + (50 - jaw) * .0017;
  const denominator = 1 - peak * y;
  const height = (y - peak) / denominator;
  // This is the ratio of the reshaped width to the sphere width, simplified
  // so it stays finite at the crown and chin. One curve spans the whole head.
  // Compact smooth bands in head-local coordinates. Keep the crown fixed.
  const band=(key,center,radius,strength)=>{
    const amount=((sculpt?.[key]??50)-50)/50;
    const t=Math.max(0,1-((y-center)/radius)**2);
    return amount*strength*t*t;
  };
  const width=1+band('forehead',.56,.43,.075)+band('templeWidth',.24,.56,.09)
               +band('cheekWidth',-.34,.46,.135)
               +band('chinWidth',-.87,.42,.19);
  return width*Math.sqrt(1 - peak * peak) / denominator * (1 + fullness * height * height);
}
