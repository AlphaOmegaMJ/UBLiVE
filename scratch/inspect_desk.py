import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='/Users/michaeljohnilagan/.gemini/antigravity/scratch/UBLiVE/assets/models/l_desk_complete.glb')
for obj in bpy.data.objects:
    if obj.type == 'MESH':
        dims = obj.dimensions
        bbox = [list(c) for c in obj.bound_box]
        min_c = [min(b[i] for b in bbox) for i in range(3)]
        max_c = [max(b[i] for b in bbox) for i in range(3)]
        print(f'{obj.name}: dims=({dims.x:.3f}, {dims.y:.3f}, {dims.z:.3f}), min={min_c}, max={max_c}')
