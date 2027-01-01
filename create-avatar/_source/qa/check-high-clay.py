import bpy,pathlib
for fn in sorted(pathlib.Path(__file__).parent.glob('*-high-clay-*.glb')):
 bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(fn))
 meshes=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.shape_keys];arm=[o for o in bpy.context.scene.objects if o.type=='ARMATURE'];assert len(meshes)==1
 o=meshes[0];assert len(o.data.polygons)==145456 and len(o.data.shape_keys.key_blocks)==37
 assert (len(arm)==1 and len(arm[0].data.bones)==52) if 'true' in fn.name else not arm
 print('BLENDER PASS',fn.name,len(o.data.vertices),len(o.data.polygons),len(o.data.shape_keys.key_blocks)-1,len(arm),flush=True)
