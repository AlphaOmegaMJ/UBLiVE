import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='/Users/michaeljohnilagan/.gemini/antigravity/scratch/UBLiVE/assets/models/metal_bookshelf.glb')
for obj in bpy.data.objects:
    if obj.type == 'MESH':
        dims = obj.dimensions
        bbox = [list(c) for c in obj.bound_box]
        min_c = [min(b[i] for b in bbox) for i in range(3)]
        max_c = [max(b[i] for b in bbox) for i in range(3)]
        print(f'{obj.name}: dims=({dims.x:.2f}, {dims.y:.2f}, {dims.z:.2f}), min={min_c}, max={max_c}')
