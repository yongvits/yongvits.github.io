import json,struct,pathlib,io
from PIL import Image
for p in pathlib.Path('qa').glob('*pbr*.glb'):
 data=p.read_bytes();n=struct.unpack_from('<I',data,12)[0];j=json.loads(data[20:20+n]);bin=data[28+n:];mat=j['materials'][0];pr=j['meshes'][0]['primitives'][0];acc=j['accessors'];pbr=mat['pbrMetallicRoughness'];off='off' in p.stem
 assert len(j['meshes'])==1 and len(pr['targets'])==36 and 'baseColorTexture' in pbr
 assert acc[pr['indices']]['count']//3==(145456 if 'high' in p.stem else 36364)
 if off:assert len(j['images'])==1 and 'normalTexture' not in mat and 'metallicRoughnessTexture' not in pbr
 else:
  assert len(j['images'])==3 and 'normalTexture' in mat and 'metallicRoughnessTexture' in pbr
  assert abs(mat['normalTexture'].get('scale',1)-(1.5 if 'female' in p.name else .18))<1e-6
  def img(ref):
   tex=j['textures'][ref['index']];im=j['images'][tex['source']];v=j['bufferViews'][im['bufferView']];o=v.get('byteOffset',0);return Image.open(io.BytesIO(bin[o:o+v['byteLength']])).convert('RGB')
  orm=img(pbr['metallicRoughnessTexture']);normal=img(mat['normalTexture']);assert orm.size==normal.size==(2048,2048)
  assert all(abs(a-b)<=1 for a,b in zip(normal.getpixel((300,2016)),(128,128,255)))
  assert orm.getpixel((300,2016))==(255,77,0);assert orm.getpixel((1000,2016))[2]==0
  skin=orm.getpixel((500,500));assert skin[2]==(0 if 'female' in p.name else 255)
  assert (54<=skin[1]<=72 if 'female' in p.name else 175<=skin[1]<=220)
  print('Atlas samples',skin,orm.getpixel((300,2016)),normal.getpixel((300,2016)))
 print('PASS',p.name,'size MB',round(len(data)/1048576,2),'verts',acc[pr['attributes']['POSITION']]['count'],'maps',len(j['images']),'normal scale',mat.get('normalTexture',{}).get('scale'))
