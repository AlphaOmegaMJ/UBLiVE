import bpy
import math
import os

models_dir = "/Users/michaeljohnilagan/.gemini/antigravity/scratch/UBLiVE/assets/models"

def make_mat(name, color, roughness=0.6, metallic=0.0, emission=(0,0,0)):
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

def create_box(name, size, loc, mat, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    if mat:
        obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj

def create_cyl(name, r, h, loc, mat, parent=None, vertices=12):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=vertices, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    if mat:
        obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    return obj

def build_character(char_type, out_blend, out_glb):
    # 1. Reset scene
    bpy.ops.wm.read_factory_settings(use_empty=True)
    
    # 2. Materials
    mat_skin       = make_mat("Skin", (0.92, 0.78, 0.68), roughness=0.7)
    mat_hair_dark  = make_mat("HairDark", (0.12, 0.10, 0.10), roughness=0.8)
    mat_hair_brown = make_mat("HairBrown", (0.28, 0.18, 0.12), roughness=0.8)
    mat_maroon     = make_mat("UB_Maroon", (0.52, 0.08, 0.14), roughness=0.5)
    mat_gold       = make_mat("UB_Gold", (0.85, 0.68, 0.18), roughness=0.25, metallic=0.7)
    mat_white      = make_mat("ShirtWhite", (0.94, 0.94, 0.94), roughness=0.6)
    mat_charcoal   = make_mat("PantsCharcoal", (0.15, 0.16, 0.18), roughness=0.7)
    mat_shoes      = make_mat("ShoesBlack", (0.08, 0.08, 0.09), roughness=0.3, metallic=0.2)
    mat_glasses    = make_mat("GlassesGold", (0.85, 0.68, 0.18), roughness=0.2, metallic=0.9)
    mat_eyes       = make_mat("EyesDark", (0.05, 0.05, 0.05), roughness=0.2)
    mat_screen     = make_mat("ScreenGlow", (0.05, 0.12, 0.25), roughness=0.1, emission=(0.1, 0.4, 0.8))
    mat_board      = make_mat("BoardWood", (0.35, 0.22, 0.12), roughness=0.6)
    mat_pages      = make_mat("BookPages", (0.92, 0.90, 0.86), roughness=0.9)
    mat_navy       = make_mat("BookNavy", (0.10, 0.20, 0.45), roughness=0.6)

    # 3. Create Armature
    bpy.ops.object.armature_add(enter_editmode=True, align='WORLD', location=(0, 0, 0))
    arm_obj = bpy.context.active_object
    arm_obj.name = "Armature_" + char_type
    edit_bones = arm_obj.data.edit_bones
    for b in list(edit_bones):
        edit_bones.remove(b)

    # Define clean humanoid hierarchy
    b_root = edit_bones.new('Root')
    b_root.head = (0, 0, 0)
    b_root.tail = (0, 0, 0.2)

    b_hips = edit_bones.new('Hips')
    b_hips.parent = b_root
    b_hips.head = (0, 0, 0.95)
    b_hips.tail = (0, 0, 1.15)

    b_spine = edit_bones.new('Spine')
    b_spine.parent = b_hips
    b_spine.head = (0, 0, 1.15)
    b_spine.tail = (0, 0, 1.38)

    b_chest = edit_bones.new('Chest')
    b_chest.parent = b_spine
    b_chest.head = (0, 0, 1.38)
    b_chest.tail = (0, 0, 1.52)

    b_head = edit_bones.new('Head')
    b_head.parent = b_chest
    b_head.head = (0, 0, 1.52)
    b_head.tail = (0, 0, 1.82)

    # Left & Right Arms
    b_arm_l = edit_bones.new('UpperArm_L')
    b_arm_l.parent = b_chest
    b_arm_l.head = (-0.24, 0, 1.44)
    b_arm_l.tail = (-0.24, 0, 1.15)

    b_fore_l = edit_bones.new('Forearm_L')
    b_fore_l.parent = b_arm_l
    b_fore_l.head = (-0.24, 0, 1.15)
    b_fore_l.tail = (-0.24, 0, 0.88)

    b_arm_r = edit_bones.new('UpperArm_R')
    b_arm_r.parent = b_chest
    b_arm_r.head = (0.24, 0, 1.44)
    b_arm_r.tail = (0.24, 0, 1.15)

    b_fore_r = edit_bones.new('Forearm_R')
    b_fore_r.parent = b_arm_r
    b_fore_r.head = (0.24, 0, 1.15)
    b_fore_r.tail = (0.24, 0, 0.88)

    # Left & Right Legs
    b_thigh_l = edit_bones.new('Thigh_L')
    b_thigh_l.parent = b_hips
    b_thigh_l.head = (-0.11, 0, 0.95)
    b_thigh_l.tail = (-0.11, 0, 0.50)

    b_shin_l = edit_bones.new('Shin_L')
    b_shin_l.parent = b_thigh_l
    b_shin_l.head = (-0.11, 0, 0.50)
    b_shin_l.tail = (-0.11, 0, 0.08)

    b_thigh_r = edit_bones.new('Thigh_R')
    b_thigh_r.parent = b_hips
    b_thigh_r.head = (0.11, 0, 0.95)
    b_thigh_r.tail = (0.11, 0, 0.50)

    b_shin_r = edit_bones.new('Shin_R')
    b_shin_r.parent = b_thigh_r
    b_shin_r.head = (0.11, 0, 0.50)
    b_shin_r.tail = (0.11, 0, 0.08)

    bpy.ops.object.mode_set(mode='OBJECT')

    def attach_to_bone(obj, bone_name):
        obj.parent = arm_obj
        obj.parent_type = 'BONE'
        obj.parent_bone = bone_name
        obj.matrix_parent_inverse = arm_obj.matrix_world.inverted()

    # 4. Build Stylized Low-Poly Geometry
    # ── HEAD ─────────────────────────────────────────────────────────────
    head_box = create_box("HeadMesh", (0.24, 0.22, 0.24), (0, 0, 1.66), mat_skin)
    attach_to_bone(head_box, 'Head')

    # Eyes & Brows
    eye_l = create_box("Eye_L", (0.04, 0.015, 0.04), (-0.06, -0.115, 1.67), mat_eyes, head_box)
    eye_r = create_box("Eye_R", (0.04, 0.015, 0.04), (0.06, -0.115, 1.67), mat_eyes, head_box)
    brow_l = create_box("Brow_L", (0.06, 0.015, 0.015), (-0.06, -0.118, 1.71), mat_hair_dark, head_box)
    brow_r = create_box("Brow_R", (0.06, 0.015, 0.015), (0.06, -0.118, 1.71), mat_hair_dark, head_box)
    nose = create_box("Nose", (0.03, 0.03, 0.04), (0, -0.12, 1.64), mat_skin, head_box)

    # Specific Hair & Accessories
    if char_type == 'paulita':
        # Chief Librarian: Elegant Bun + Gold Glasses
        hair_main = create_box("HairTop", (0.26, 0.24, 0.12), (0, 0.02, 1.78), mat_hair_dark, head_box)
        hair_bun = create_box("HairBun", (0.14, 0.14, 0.14), (0, 0.14, 1.76), mat_hair_dark, head_box)
        # Gold Glasses
        glass_l = create_box("Glasses_L", (0.07, 0.015, 0.06), (-0.06, -0.125, 1.67), mat_glasses, head_box)
        glass_r = create_box("Glasses_R", (0.07, 0.015, 0.06), (0.06, -0.125, 1.67), mat_glasses, head_box)
        glass_brg = create_box("Glasses_Bridge", (0.04, 0.012, 0.012), (0, -0.125, 1.67), mat_glasses, head_box)
    elif char_type == 'honey':
        # Technical Services: Stylish Bob Hair + Glasses
        hair_top = create_box("HairTop", (0.27, 0.25, 0.14), (0, 0.02, 1.78), mat_hair_brown, head_box)
        hair_side_l = create_box("HairSideL", (0.04, 0.22, 0.22), (-0.14, 0.02, 1.66), mat_hair_brown, head_box)
        hair_side_r = create_box("HairSideR", (0.04, 0.22, 0.22), (0.14, 0.02, 1.66), mat_hair_brown, head_box)
        hair_back = create_box("HairBack", (0.26, 0.04, 0.22), (0, 0.12, 1.66), mat_hair_brown, head_box)
    else:
        # Mr. Aguido: Short Parted Hair
        hair_top = create_box("HairTop", (0.26, 0.24, 0.08), (0, 0.01, 1.80), mat_hair_dark, head_box)
        hair_side = create_box("HairSide", (0.27, 0.23, 0.08), (0, 0.02, 1.74), mat_hair_dark, head_box)

    # ── TORSO & OUTFIT ───────────────────────────────────────────────────
    if char_type == 'paulita':
        # Chief Maroon Blazer over White Blouse
        torso = create_box("TorsoBlazer", (0.36, 0.22, 0.36), (0, 0, 1.34), mat_maroon)
        blouse = create_box("BlouseV", (0.12, 0.02, 0.24), (0, -0.105, 1.38), mat_white, torso)
        gold_pin = create_box("GoldBadge", (0.05, 0.02, 0.07), (-0.10, -0.112, 1.40), mat_gold, torso)
    elif char_type == 'honey':
        # Technical Services: Maroon Vest over White Shirt
        torso = create_box("TorsoVest", (0.34, 0.21, 0.36), (0, 0, 1.34), mat_maroon)
        shirt_c = create_box("ShirtC", (0.14, 0.02, 0.26), (0, -0.102, 1.37), mat_white, torso)
        ribbon = create_box("RibbonTie", (0.06, 0.02, 0.08), (0, -0.11, 1.44), mat_gold, torso)
    else:
        # Male Library Assistant: White Shirt + Maroon Tie
        torso = create_box("TorsoShirt", (0.38, 0.22, 0.36), (0, 0, 1.34), mat_white)
        tie = create_box("MaroonTie", (0.06, 0.02, 0.24), (0, -0.112, 1.34), mat_maroon, torso)
        collar = create_box("ShirtCollar", (0.14, 0.08, 0.05), (0, -0.08, 1.48), mat_white, torso)

    attach_to_bone(torso, 'Chest')

    # Hips / Pelvis
    hips_box = create_box("HipsMesh", (0.34, 0.21, 0.16), (0, 0, 1.05), mat_maroon if char_type == 'paulita' else mat_charcoal)
    attach_to_bone(hips_box, 'Hips')

    # ── ARMS & HANDS ─────────────────────────────────────────────────────
    mat_sleeve = mat_maroon if char_type in ('paulita', 'honey') else mat_white
    
    # Left Arm
    arm_l = create_box("ArmL", (0.10, 0.10, 0.28), (-0.24, 0, 1.30), mat_sleeve)
    attach_to_bone(arm_l, 'UpperArm_L')
    fore_l = create_box("ForeArmL", (0.09, 0.09, 0.24), (-0.24, 0, 1.02), mat_sleeve)
    hand_l = create_box("HandL", (0.07, 0.07, 0.08), (-0.24, 0, 0.86), mat_skin, fore_l)
    attach_to_bone(fore_l, 'Forearm_L')

    # Right Arm
    arm_r = create_box("ArmR", (0.10, 0.10, 0.28), (0.24, 0, 1.30), mat_sleeve)
    attach_to_bone(arm_r, 'UpperArm_R')
    fore_r = create_box("ForeArmR", (0.09, 0.09, 0.24), (0.24, 0, 1.02), mat_sleeve)
    hand_r = create_box("HandR", (0.07, 0.07, 0.08), (0.24, 0, 0.86), mat_skin, fore_r)
    attach_to_bone(fore_r, 'Forearm_R')

    # ── LEGS & SHOES ─────────────────────────────────────────────────────
    mat_leg = mat_maroon if char_type == 'paulita' else mat_charcoal
    
    # Left Leg
    thigh_l = create_box("ThighL", (0.12, 0.13, 0.42), (-0.11, 0, 0.74), mat_leg)
    attach_to_bone(thigh_l, 'Thigh_L')
    shin_l = create_box("ShinL", (0.11, 0.12, 0.38), (-0.11, 0, 0.31), mat_leg)
    shoe_l = create_box("ShoeL", (0.12, 0.18, 0.09), (-0.11, -0.03, 0.05), mat_shoes, shin_l)
    attach_to_bone(shin_l, 'Shin_L')

    # Right Leg
    thigh_r = create_box("ThighR", (0.12, 0.13, 0.42), (0.11, 0, 0.74), mat_leg)
    attach_to_bone(thigh_r, 'Thigh_R')
    shin_r = create_box("ShinR", (0.11, 0.12, 0.38), (0.11, 0, 0.31), mat_leg)
    shoe_r = create_box("ShoeR", (0.12, 0.18, 0.09), (0.11, -0.03, 0.05), mat_shoes, shin_r)
    attach_to_bone(shin_r, 'Shin_R')

    # ── PROPS ────────────────────────────────────────────────────────────
    if char_type == 'paulita':
        # 3D Clipboard
        cb = create_box("Prop_Clipboard", (0.18, 0.015, 0.26), (0.06, -0.12, -0.05), mat_board, fore_l)
        cb_paper = create_box("Prop_Paper", (0.15, 0.005, 0.22), (0, -0.01, 0), mat_white, cb)
        cb_clip = create_box("Prop_Clip", (0.06, 0.02, 0.03), (0, -0.015, 0.11), mat_gold, cb)
        cb.rotation_euler = (0.3, 0.1, 0.4)
    elif char_type == 'honey':
        # 3D Digital Tablet
        tb = create_box("Prop_Tablet", (0.22, 0.015, 0.15), (0.06, -0.10, -0.05), mat_charcoal, fore_l)
        tb_screen = create_box("Prop_Screen", (0.19, 0.005, 0.12), (0, -0.01, 0), mat_screen, tb)
        tb.rotation_euler = (0.3, 0.1, 0.4)
    else:
        # Stack of 3 Books
        bk1 = create_box("Prop_Book1", (0.18, 0.24, 0.04), (0.08, -0.12, -0.05), mat_maroon, fore_l)
        create_box("Pages1", (0.16, 0.22, 0.035), (0.01, 0.01, 0), mat_pages, bk1)
        bk2 = create_box("Prop_Book2", (0.18, 0.24, 0.04), (0, 0, 0.045), mat_navy, bk1)
        create_box("Pages2", (0.16, 0.22, 0.035), (0.01, 0.01, 0), mat_pages, bk2)
        bk3 = create_box("Prop_Book3", (0.18, 0.24, 0.04), (0, 0, 0.090), mat_gold, bk1)
        create_box("Pages3", (0.16, 0.22, 0.035), (0.01, 0.01, 0), mat_pages, bk3)
        bk1.rotation_euler = (0.2, 0.1, 0.3)

    # ── ANIMATIONS ───────────────────────────────────────────────────────
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode='POSE')
    pose_bones = arm_obj.pose.bones
    arm_obj.animation_data_create()

    # 1. IDLE Action
    act_idle = bpy.data.actions.new(name="Idle")
    arm_obj.animation_data.action = act_idle
    for frame, hip_z, chest_rx in [(1, 0, 0), (30, -0.012, math.radians(1.5)), (60, 0, 0)]:
        pose_bones['Hips'].location = (0, 0, hip_z)
        pose_bones['Hips'].keyframe_insert(data_path="location", frame=frame)
        pose_bones['Chest'].rotation_euler = (chest_rx, 0, 0)
        pose_bones['Chest'].keyframe_insert(data_path="rotation_euler", frame=frame)

    # 2. WALK Action
    act_walk = bpy.data.actions.new(name="Walk")
    arm_obj.animation_data.action = act_walk
    walk_keys = [
        (1,  0.0,  0.0,  0.0,  0.0),
        (8,  0.48, -0.48, -0.38, 0.38),
        (15, 0.0,  0.0,  0.0,  0.0),
        (23, -0.48, 0.48, 0.38, -0.38),
        (30, 0.0,  0.0,  0.0,  0.0),
    ]
    for frame, leg_l_rx, leg_r_rx, arm_l_rx, arm_r_rx in walk_keys:
        pose_bones['Thigh_L'].rotation_euler = (leg_l_rx, 0, 0)
        pose_bones['Thigh_L'].keyframe_insert(data_path="rotation_euler", frame=frame)
        pose_bones['Thigh_R'].rotation_euler = (leg_r_rx, 0, 0)
        pose_bones['Thigh_R'].keyframe_insert(data_path="rotation_euler", frame=frame)
        pose_bones['UpperArm_L'].rotation_euler = (arm_l_rx, 0, 0)
        pose_bones['UpperArm_L'].keyframe_insert(data_path="rotation_euler", frame=frame)
        pose_bones['UpperArm_R'].rotation_euler = (arm_r_rx, 0, 0)
        pose_bones['UpperArm_R'].keyframe_insert(data_path="rotation_euler", frame=frame)
        bob = -0.018 if frame in (8, 23) else 0.0
        pose_bones['Hips'].location = (0, 0, bob)
        pose_bones['Hips'].keyframe_insert(data_path="location", frame=frame)

    # 3. WAVE Action
    act_wave = bpy.data.actions.new(name="Wave")
    arm_obj.animation_data.action = act_wave
    wave_keys = [
        (1,  0.0, 0.0, 0.0),
        (10, math.radians(-125), math.radians(40), math.radians(15)),
        (18, math.radians(-125), math.radians(15), math.radians(-15)),
        (26, math.radians(-125), math.radians(40), math.radians(15)),
        (34, math.radians(-125), math.radians(15), math.radians(-15)),
        (45, 0.0, 0.0, 0.0),
    ]
    for frame, arm_rx, fore_ry, fore_rz in wave_keys:
        pose_bones['UpperArm_R'].rotation_euler = (arm_rx, 0, math.radians(30) if 1 < frame < 45 else 0)
        pose_bones['UpperArm_R'].keyframe_insert(data_path="rotation_euler", frame=frame)
        pose_bones['Forearm_R'].rotation_euler = (0, fore_ry, fore_rz)
        pose_bones['Forearm_R'].keyframe_insert(data_path="rotation_euler", frame=frame)

    arm_obj.animation_data.action = act_idle
    bpy.ops.object.mode_set(mode='OBJECT')

    # Save and Export
    bpy.ops.wm.save_as_mainfile(filepath=out_blend)
    bpy.ops.export_scene.gltf(
        filepath=out_glb,
        export_format='GLB',
        export_animations=True,
        export_animation_mode='ACTIONS',
        export_anim_single_armature=True
    )
    print(f"✨ Successfully built and exported {char_type} -> {out_glb}")

# Build all 3 redesigned characters!
build_character('paulita', os.path.join(models_dir, "librarian.blend"), os.path.join(models_dir, "librarian.glb"))
build_character('honey', os.path.join(models_dir, "librarian_female2.blend"), os.path.join(models_dir, "librarian_female2.glb"))
build_character('aguido', os.path.join(models_dir, "librarian_male.blend"), os.path.join(models_dir, "librarian_male.glb"))
