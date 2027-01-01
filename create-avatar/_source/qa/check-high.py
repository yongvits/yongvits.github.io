import bpy,pathlib
for fn in sorted(pathlib.Path(__file__).parent.glob('*skin.glb')):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(fn))
 meshes=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.shape_keys];arm=[o for o in bpy.context.scene.objects if o.type=='ARMATURE']
 assert len(meshes)==1 and len(meshes[0].data.shape_keys.key_blocks)==37
 o=meshes[0];assert len(o.data.polygons)==(145456 if 'high' in fn.name else 36364)
 assert (len(arm)==1 and len(arm[0].data.bones)==52) if 'high' in fn.name else not arm
 assert any(n.type=='TEX_IMAGE' and n.image and n.image.size[0]==2048 for n in o.data.materials[0].node_tree.nodes)
 print('BLENDER PASS',fn.name,len(o.data.vertices),len(o.data.polygons),len(o.data.shape_keys.key_blocks)-1,len(arm),flush=True)
