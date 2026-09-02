import bpy
import os

# Reset to clean scene
bpy.ops.wm.read_factory_settings(use_empty=True)

# Import the Chief Librarian 3D model
model_path = "/Users/michaeljohnilagan/.gemini/antigravity/scratch/UBLiVE/assets/models/librarian.glb"
if os.path.exists(model_path):
    bpy.ops.import_scene.gltf(filepath=model_path)
    print(f"[Blender] Loaded: {model_path}")

# Add basic sun light so it's well-lit
bpy.ops.object.light_add(type='SUN', location=(5, -5, 10))
sun = bpy.context.active_object
if sun:
    sun.data.energy = 3.0

# Frame all objects in viewport
for area in bpy.context.screen.areas:
    if area.type == 'VIEW_3D':
        for space in area.spaces:
            if space.type == 'VIEW_3D':
                space.shading.type = 'MATERIAL'
