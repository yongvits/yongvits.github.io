// Shared color presets; both classic sculpted hair and feathered locks use these state keys.
export const gradients=[
 ['Dusk','#32263f','#b893ec','Fantasy'],['Apricot','#763529','#ffbf7d','Natural'],
 ['Ocean','#153457','#56e2ca','Fantasy'],['Rose','#57283b','#f298a9','Fantasy'],
 ['Chestnut','#432a26','#b77849','Natural'],['Honey Latte','#51322b','#e8bb76','Natural'],
 ['Sakura','#734b73','#ffc6df','Fantasy'],['Silver Ash','#33333c','#d0d6df','Natural'],
 ['Ash Mocha','#453a39','#b9a99e','Natural'],['Espresso','#211b21','#8b5947','Natural'],
 ['Copper','#713025','#eea05b','Natural'],['Sand Blonde','#806347','#f2dca5','Natural'],
 ['Cherry Cola','#3d182c','#ac5660','Natural'],['Aurora','#324969','#80d8a4','Fantasy'],
 ['Blue Hour','#202646','#83b7f4','Fantasy'],['Lilac Mist','#4a4266','#d4c7ef','Fantasy'],
 ['Mint Chip','#27433e','#b9ebca','Fantasy'],['Sunset','#8e3d52','#ffba72','Fantasy'],
 ['Berry Wine','#3e2143','#dc7ba4','Fantasy'],['Coral Reef','#762e55','#ffa18a','Fantasy']
];
export function dyeState(name){
 const pair=gradients.find(p=>p[0]===name);
 return pair?{hairColor:pair[1],hairTip:pair[2],ombre:95,blendStart:44}:null;
}
export function selectedDye(state){
 return gradients.find(([,root,tip])=>state.hairColor?.toLowerCase()===root&&state.hairTip?.toLowerCase()===tip&&state.ombre===95&&state.blendStart===44)?.[0]||'';
}
export function dyeList(filter){
 return filter==='Featured'?gradients.slice(0,8):filter==='All'?gradients:gradients.filter(p=>p[3]===filter);
}
