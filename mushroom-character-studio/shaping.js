import {ratios} from './retro.js';
export const bodyHeightScale=s=>1.46*(.78+s.height*.0044)*Math.pow((ratios[s.proportion]||2)-1,.28);

// Cross-section multipliers at hip, waist and shoulder, followed by depth.
export const profiles={
  classic:[1,1,1,1], slim:[.77,.70,.82,.75], round:[1.23,1.46,1.09,1.42],
  pear:[1.44,1.16,.81,1.10], athletic:[.86,.85,1.42,1.13],
  hourglass:[1.29,.77,1.19,.95], square:[1.20,1.25,1.21,1.16], tiny:[.88,1.13,.85,1.19]
};
export function dimensions(s){
  const base=profiles[s.build];
  const mass=((s.bodyMass??50)-50)/50;
  return {
    hip:(1+.13*mass)*base[0]*(.78+s.hips*.0044),waist:(1+.24*mass)*base[1]*(.74+s.waist*.0052),
    shoulder:base[2]*(.78+s.shoulders*.0044),depth:(1+.14*mass)*base[3]*(.70+s.depth*.006),
    legs:(.67+s.legs*.0066)*(s.build==='tiny'?.72:1),
    torso:(.82+s.torso*.0036)*(s.build==='tiny'?.81:1)
  };
}
export function vertical(y,d){
  return Math.min(y,.56)*d.legs+Math.max(0,y-.56)*d.torso;
}
