import json,struct,pathlib
for p in sorted(pathlib.Path('qa').glob('lighting-*.glb')):
 b=p.read_bytes();n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);m=j['materials'][0];pr=j['meshes'][0]['primitives'][0]
 assert len(j['meshes'])==1 and len(pr['targets'])==36 and j['accessors'][pr['indices']]['count']//3==145456
 assert not any('KHR_lights_punctual' in node.get('extensions',{}) for node in j['nodes'])
 if 'unlit' in p.name:
  assert 'KHR_materials_unlit' in m['extensions'] and len(j['images'])==1
 else:
  assert 'KHR_materials_unlit' not in m.get('extensions',{}) and 'normalTexture' in m and len(j['images'])==3 and len(j['skins'][0]['joints'])==52
 print('PASS',p.name,round(len(b)/1048576,2),'MB',len(j['images']),'maps')
