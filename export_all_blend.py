import bpy
import os

models_dir = "/Users/michaeljohnilagan/.gemini/antigravity/scratch/UBLiVE/assets/models"

for name in ['librarian', 'librarian_female2', 'librarian_male']:
    glb_file = os.path.join(models_dir, f"{name}.glb")
    blend_file = os.path.join(models_dir, f"{name}.blend")
    
    if os.path.exists(glb_file):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=glb_file)
        bpy.ops.wm.save_as_mainfile(filepath=blend_file)
        print(f"Created {blend_file}")
