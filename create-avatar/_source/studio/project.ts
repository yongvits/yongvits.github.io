export const PROJECT_KEY='mushroom.makehuman.project.last.v1';
export const PROJECT_FILENAME='Mushroom-MakeHuman-Project.json';
export function serializeProject(snapshot:unknown){return JSON.stringify(snapshot,null,2)}
export function parseProject(raw:string){
 const data=JSON.parse(raw);
 if(data?.schema!=='mushroom-makehuman-clay-v1'||!data.config||!data.config.detail||Object.values(data.config.detail).some(v=>!Number.isFinite(v as number)))throw Error('Not a MakeHuman Clay project');
 return data;
}
export function saveLocal(raw:string,storage:Pick<Storage,'setItem'|'getItem'>=localStorage){
 parseProject(raw);storage.setItem(PROJECT_KEY,raw);
 if(storage.getItem(PROJECT_KEY)!==raw)throw Error('Saved project could not be verified');
}
export function readLocal(storage:Pick<Storage,'getItem'>=localStorage){const raw=storage.getItem(PROJECT_KEY);return raw?parseProject(raw):null}
