// Presets remain layered combinations, not extra outfit IDs.
export const TOKYO_THEME='Tokyo 1980–99';
export const tokyoPresets=[
        ['Ginza · 1982','salary','#26384a','full','#344358','plain','off','#26384a'],
        ['Kobe · 1985','secretary','#f0b7a9','midi','#563b51','cotton','off','#563b51'],
        ['City Jazz · 1988','pullover','#fae2be','full','#603040','knit','vest','#285256'],
        ['Shibuya · 1992','varsity','#812e44','pleat','#28364d','cotton','off','#28364d'],
        ['Koenji · 1995','denim','#487194','seven','#e4c795','denim','off','#487194'],
        ['Harajuku · 1998','tee','#e9efc9','flare','#64456d','stripe','jacket','#dd7053']
      ].map(([name,outfit,shirt,bottom,pants,fabric,outer,coat])=>({name,outfit,shirt,bottom,pants,bottomColor:pants,fabric,outer,outerColor:coat,trouserCut:'auto'}));
const fields=['outfit','shirt','bottom','pants','bottomColor','fabric','outer','outerColor'];
export const selectedTokyo=state=>tokyoPresets.find(p=>fields.every(k=>p[k]===state[k]))||null;
export function applyTokyo(state,preset){
 const {name,...data}=preset;
 Object.assign(state,data);delete state.sleeveColor;delete state.accentColor;
 return state;
}
export function themeFits(theme,state,themes){
 return theme==='All'||(theme===TOKYO_THEME?Boolean(selectedTokyo(state)):Object.hasOwn(themes[theme]||{},state.outfit));
}

