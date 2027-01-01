import bpy,pathlib
for fn in sorted(pathlib.Path(__file__).parent.glob('lighting-*.glb')):
 bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(fn))
 meshes=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.data.shape_keys];assert len(meshes)==1
 o=meshes[0];assert len(o.data.polygons)==145456 and len(o.data.shape_keys.key_blocks)==37
 assert not any(o.type=='LIGHT' for o in bpy.context.scene.objects)
 images=[n for n in o.data.materials[0].node_tree.nodes if n.type=='TEX_IMAGE'];assert len(images)==(1 if 'unlit' in fn.name else 3)
 print('BLENDER PASS',fn.name,len(o.data.vertices),len(o.data.polygons),len(images),flush=True)
