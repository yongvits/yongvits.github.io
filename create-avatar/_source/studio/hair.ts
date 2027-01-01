// CC0 MakeHuman system and community mesh cards. These are open polygon
// strips/islands with strand-shaped alpha maps, not volumetric solid hair.
export const hairPresets=[
 {id:'short01',name:'Textured short',group:'Short'},
 {id:'culturalibre_hair_02',name:'Side part',group:'Short'},
 {id:'short04',name:'Slick back',group:'Short'},
 {id:'afro01',name:'Tight curls',group:'Short'},
 {id:'bob01',name:'Side-swept bob',group:'Long & bob'},
 {id:'bob02',name:'Layered bob',group:'Long & bob'},
 {id:'cortu_straight_bangs',name:'Straight bangs',group:'Long & bob'},
 {id:'culturalibre_hair_01',name:'Long sleek',group:'Long & bob'},
 {id:'long01',name:'Long side part',group:'Long & bob'},
 {id:'ponytail01',name:'Ponytail',group:'Long & bob'},
] as const;
export const hairColors=[{name:'Natural texture',hex:'#ffffff'},{name:'Black',hex:'#292321'},{name:'Dark brown',hex:'#624431'},{name:'Chocolate',hex:'#916247'},{name:'Chestnut',hex:'#c07c4d'},{name:'Blonde',hex:'#e7c795'},{name:'Copper',hex:'#c47c56'},{name:'Silver',hex:'#c5cfda'}];
export function cleanHair(id:unknown){return typeof id==='string'&&hairPresets.some(p=>p.id===id)?id:null}
export function cleanHairColor(color:unknown){return typeof color==='string'&&/^#[0-9a-f]{6}$/i.test(color)?color.toLowerCase():'#624431'}
