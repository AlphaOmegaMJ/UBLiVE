import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='/Users/michaeljohnilagan/.gemini/antigravity/scratch/UBLiVE/assets/models/table_3x3_chairs.glb')
for obj in bpy.data.objects:
    if obj.type == 'MESH':
        dims = obj.dimensions
        bbox = [list(c) for c in obj.bound_box]
        min_z = min(b[2] for b in bbox)
        max_z = max(b[2] for b in bbox)
        print(f'{obj.name}: dims=({dims.x:.3f}, {dims.y:.3f}, {dims.z:.3f}), z_range=({min_z:.3f}, {max_z:.3f})')
