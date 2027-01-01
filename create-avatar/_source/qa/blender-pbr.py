import bpy,pathlib
for fn in sorted(pathlib.Path(__file__).parent.glob('*pbr*.glb')):
 bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(fn))
 meshes=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.shape_keys];arm=[o for o in bpy.context.scene.objects if o.type=='ARMATURE'];assert len(meshes)==1
 o=meshes[0];assert len(o.data.polygons)==(145456 if 'high' in fn.name else 36364) and len(o.data.shape_keys.key_blocks)==37
 assert (len(arm)==1 and len(arm[0].data.bones)==52) if 'high' in fn.name else not arm
 mat=o.data.materials[0];nodes=mat.node_tree.nodes;imgs=[n for n in nodes if n.type=='TEX_IMAGE']
 assert len(imgs)==(1 if 'off' in fn.name else 3)
 assert all(tuple(n.image.size)==(2048,2048) for n in imgs)
 if 'off' not in fn.name:
  norm=next(n for n in nodes if n.type=='NORMAL_MAP');assert abs(norm.inputs['Strength'].default_value-(1.5 if 'female' in fn.name else .18))<1e-5
 print('BLENDER PASS',fn.name,len(o.data.vertices),len(o.data.polygons),len(o.data.shape_keys.key_blocks)-1,len(imgs),flush=True)
