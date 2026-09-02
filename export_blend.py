import bpy
import os

# Clean factory settings
bpy.ops.wm.read_factory_settings(use_empty=True)

# Import the librarian GLB
glb_path = "/Users/michaeljohnilagan/.gemini/antigravity/scratch/UBLiVE/assets/models/librarian.glb"
if os.path.exists(glb_path):
    bpy.ops.import_scene.gltf(filepath=glb_path)
    print("Imported librarian.glb successfully!")

# Save as a .blend file
blend_out = "/Users/michaeljohnilagan/.gemini/antigravity/scratch/UBLiVE/assets/models/librarian.blend"
bpy.ops.wm.save_as_mainfile(filepath=blend_out)
print(f"Saved Blender file to: {blend_out}")
