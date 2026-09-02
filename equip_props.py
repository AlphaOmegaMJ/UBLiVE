import bpy
import math
import os

models_dir = "/Users/michaeljohnilagan/.gemini/antigravity/scratch/UBLiVE/assets/models"

def get_or_create_mat(name, color, roughness=0.5, metallic=0.0, emission=(0,0,0)):
    mat = bpy.data.materials.get(name)
    if not mat:
        mat = bpy.data.materials.new(name=name)
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        if bsdf:
            bsdf.inputs['Base Color'].default_value = (*color, 1.0)
            bsdf.inputs['Roughness'].default_value = roughness
            bsdf.inputs['Metallic'].default_value = metallic
            if any(e > 0 for e in emission) and 'Emission Color' in bsdf.inputs:
                bsdf.inputs['Emission Color'].default_value = (*emission, 1.0)
    return mat

# ── 1. Ms. Honey Grace (Digital Tablet) ──────────────────────────────────────
female_blend = os.path.join(models_dir, "librarian_female2.blend")
female_glb   = os.path.join(models_dir, "librarian_female2.glb")

if os.path.exists(female_blend):
    bpy.ops.wm.open_mainfile(filepath=female_blend)
    arm = bpy.data.objects.get("Armature_Librarian") or bpy.data.objects.get("Armature")
    
    mat_case   = get_or_create_mat("Tablet_Case", (0.15, 0.15, 0.18), roughness=0.3, metallic=0.5)
    mat_screen = get_or_create_mat("Tablet_Screen", (0.05, 0.10, 0.20), roughness=0.1, emission=(0.1, 0.3, 0.6))
    
    # Build Tablet Body
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0))
    tablet = bpy.context.active_object
    tablet.name = "Prop_Tablet"
    tablet.scale = (0.24, 0.015, 0.16)
    tablet.data.materials.append(mat_case)
    
    # Screen
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, -0.01, 0))
    screen = bpy.context.active_object
    screen.name = "Prop_Screen"
    screen.scale = (0.21, 0.005, 0.13)
    screen.data.materials.append(mat_screen)
    screen.parent = tablet
    
    if arm:
        tablet.parent = arm
        tablet.parent_type = 'BONE'
        tablet.parent_bone = 'Forearm_L'
        tablet.location = (0.08, -0.12, -0.05)
        tablet.rotation_euler = (0.3, 0.1, 0.4)
        
    bpy.ops.wm.save_as_mainfile(filepath=female_blend)
    bpy.ops.export_scene.gltf(
        filepath=female_glb,
        export_format='GLB',
        export_animations=True,
        export_animation_mode='ACTIONS',
        export_anim_single_armature=True
    )
    print(f"[Blender] Updated Ms. Honey Grace with Digital Tablet -> {female_glb}")

# ── 2. Mr. Aguido (Stack of 3 Books) ─────────────────────────────────────────
male_blend = os.path.join(models_dir, "librarian_male.blend")
male_glb   = os.path.join(models_dir, "librarian_male.glb")

if os.path.exists(male_blend):
    bpy.ops.wm.open_mainfile(filepath=male_blend)
    arm = bpy.data.objects.get("Armature_Librarian") or bpy.data.objects.get("Armature")
    
    mat_book1  = get_or_create_mat("Book_Maroon", (0.55, 0.10, 0.12), roughness=0.6)
    mat_book2  = get_or_create_mat("Book_Navy",   (0.10, 0.20, 0.45), roughness=0.6)
    mat_book3  = get_or_create_mat("Book_Gold",   (0.75, 0.55, 0.15), roughness=0.6)
    mat_pages  = get_or_create_mat("Book_Pages",  (0.92, 0.90, 0.85), roughness=0.9)
    
    def create_book(name, z_off, mat_cover):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, z_off))
        cover = bpy.context.active_object
        cover.name = name
        cover.scale = (0.20, 0.26, 0.045)
        cover.data.materials.append(mat_cover)
        
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.01, 0.01, z_off))
        pg = bpy.context.active_object
        pg.name = name + "_Pages"
        pg.scale = (0.18, 0.24, 0.038)
        pg.data.materials.append(mat_pages)
        pg.parent = cover
        return cover
        
    b1 = create_book("Prop_Book1", 0.0, mat_book1)
    b2 = create_book("Prop_Book2", 0.05, mat_book2)
    b3 = create_book("Prop_Book3", 0.10, mat_book3)
    b2.parent = b1
    b3.parent = b1
    
    if arm:
        b1.parent = arm
        b1.parent_type = 'BONE'
        b1.parent_bone = 'Forearm_L'
        b1.location = (0.10, -0.15, -0.05)
        b1.rotation_euler = (0.2, 0.1, 0.3)
        
    bpy.ops.wm.save_as_mainfile(filepath=male_blend)
    bpy.ops.export_scene.gltf(
        filepath=male_glb,
        export_format='GLB',
        export_animations=True,
        export_animation_mode='ACTIONS',
        export_anim_single_armature=True
    )
    print(f"[Blender] Updated Mr. Aguido with Book Stack -> {male_glb}")
