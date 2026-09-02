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

def create_box(name, size, loc, mat):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if mat:
        obj.data.materials.append(mat)
    return obj

def build_skinned_character(char_type, out_blend, out_glb):
    bpy.ops.wm.read_factory_settings(use_empty=True)

    # 1. Materials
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

    # 2. Armature
    bpy.ops.object.armature_add(enter_editmode=True, align='WORLD', location=(0, 0, 0))
    arm_obj = bpy.context.active_object
    arm_obj.name = "Armature"
    edit_bones = arm_obj.data.edit_bones
    for b in list(edit_bones):
        edit_bones.remove(b)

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
    b_chest.tail = (0, 0, 1.55)

    b_head = edit_bones.new('Head')
    b_head.parent = b_chest
    b_head.head = (0, 0, 1.55)
    b_head.tail = (0, 0, 1.82)

    # Arms
    b_arm_l = edit_bones.new('UpperArm_L')
    b_arm_l.parent = b_chest
    b_arm_l.head = (-0.24, 0, 1.45)
    b_arm_l.tail = (-0.24, 0, 1.15)

    b_fore_l = edit_bones.new('Forearm_L')
    b_fore_l.parent = b_arm_l
    b_fore_l.head = (-0.24, 0, 1.15)
    b_fore_l.tail = (-0.24, 0, 0.88)

    b_arm_r = edit_bones.new('UpperArm_R')
    b_arm_r.parent = b_chest
    b_arm_r.head = (0.24, 0, 1.45)
    b_arm_r.tail = (0.24, 0, 1.15)

    b_fore_r = edit_bones.new('Forearm_R')
    b_fore_r.parent = b_arm_r
    b_fore_r.head = (0.24, 0, 1.15)
    b_fore_r.tail = (0.24, 0, 0.88)

    # Legs
    b_thigh_l = edit_bones.new('Thigh_L')
    b_thigh_l.parent = b_hips
    b_thigh_l.head = (-0.11, 0, 0.95)
    b_thigh_l.tail = (-0.11, 0, 0.50)

    b_shin_l = edit_bones.new('Shin_L')
    b_shin_l.parent = b_thigh_l
    b_shin_l.head = (-0.11, 0, 0.50)
    b_shin_l.tail = (-0.11, 0, 0.06)

    b_thigh_r = edit_bones.new('Thigh_R')
    b_thigh_r.parent = b_hips
    b_thigh_r.head = (0.11, 0, 0.95)
    b_thigh_r.tail = (0.11, 0, 0.50)

    b_shin_r = edit_bones.new('Shin_R')
    b_shin_r.parent = b_thigh_r
    b_shin_r.head = (0.11, 0, 0.50)
    b_shin_r.tail = (0.11, 0, 0.06)

    bpy.ops.object.mode_set(mode='OBJECT')

    parts_to_bone = []

    # 3. Create Meshes
    # HEAD
    h_head = create_box("HeadMesh", (0.24, 0.22, 0.24), (0, 0, 1.66), mat_skin)
    parts_to_bone.append((h_head, 'Head'))

    eye_l = create_box("Eye_L", (0.04, 0.015, 0.04), (-0.06, -0.115, 1.67), mat_eyes)
    parts_to_bone.append((eye_l, 'Head'))
    eye_r = create_box("Eye_R", (0.04, 0.015, 0.04), (0.06, -0.115, 1.67), mat_eyes)
    parts_to_bone.append((eye_r, 'Head'))
    brow_l = create_box("Brow_L", (0.06, 0.015, 0.015), (-0.06, -0.118, 1.71), mat_hair_dark)
    parts_to_bone.append((brow_l, 'Head'))
    brow_r = create_box("Brow_R", (0.06, 0.015, 0.015), (0.06, -0.118, 1.71), mat_hair_dark)
    parts_to_bone.append((brow_r, 'Head'))
    nose = create_box("Nose", (0.03, 0.03, 0.04), (0, -0.12, 1.64), mat_skin)
    parts_to_bone.append((nose, 'Head'))

    if char_type == 'paulita':
        h_top = create_box("HairTop", (0.26, 0.24, 0.12), (0, 0.02, 1.78), mat_hair_dark)
        parts_to_bone.append((h_top, 'Head'))
        h_bun = create_box("HairBun", (0.14, 0.14, 0.14), (0, 0.14, 1.76), mat_hair_dark)
        parts_to_bone.append((h_bun, 'Head'))
        gl_l = create_box("Glasses_L", (0.07, 0.015, 0.06), (-0.06, -0.125, 1.67), mat_glasses)
        parts_to_bone.append((gl_l, 'Head'))
        gl_r = create_box("Glasses_R", (0.07, 0.015, 0.06), (0.06, -0.125, 1.67), mat_glasses)
        parts_to_bone.append((gl_r, 'Head'))
        gl_b = create_box("Glasses_Bridge", (0.04, 0.012, 0.012), (0, -0.125, 1.67), mat_glasses)
        parts_to_bone.append((gl_b, 'Head'))
    elif char_type == 'honey':
        h_top = create_box("HairTop", (0.27, 0.25, 0.14), (0, 0.02, 1.78), mat_hair_brown)
        parts_to_bone.append((h_top, 'Head'))
        h_sl = create_box("HairSideL", (0.04, 0.22, 0.22), (-0.14, 0.02, 1.66), mat_hair_brown)
        parts_to_bone.append((h_sl, 'Head'))
        h_sr = create_box("HairSideR", (0.04, 0.22, 0.22), (0.14, 0.02, 1.66), mat_hair_brown)
        parts_to_bone.append((h_sr, 'Head'))
        h_bk = create_box("HairBack", (0.26, 0.04, 0.22), (0, 0.12, 1.66), mat_hair_brown)
        parts_to_bone.append((h_bk, 'Head'))
    else:
        h_top = create_box("HairTop", (0.26, 0.24, 0.08), (0, 0.01, 1.80), mat_hair_dark)
        parts_to_bone.append((h_top, 'Head'))
        h_sd = create_box("HairSide", (0.27, 0.23, 0.08), (0, 0.02, 1.74), mat_hair_dark)
        parts_to_bone.append((h_sd, 'Head'))

    # TORSO
    if char_type == 'paulita':
        torso = create_box("TorsoBlazer", (0.36, 0.22, 0.36), (0, 0, 1.34), mat_maroon)
        blouse = create_box("BlouseV", (0.12, 0.02, 0.24), (0, -0.11, 1.38), mat_white)
        gold_pin = create_box("GoldBadge", (0.05, 0.02, 0.07), (-0.10, -0.115, 1.40), mat_gold)
        parts_to_bone.extend([(torso, 'Chest'), (blouse, 'Chest'), (gold_pin, 'Chest')])
    elif char_type == 'honey':
        torso = create_box("TorsoVest", (0.34, 0.21, 0.36), (0, 0, 1.34), mat_maroon)
        shirt_c = create_box("ShirtC", (0.14, 0.02, 0.26), (0, -0.108, 1.37), mat_white)
        ribbon = create_box("RibbonTie", (0.06, 0.02, 0.08), (0, -0.115, 1.44), mat_gold)
        parts_to_bone.extend([(torso, 'Chest'), (shirt_c, 'Chest'), (ribbon, 'Chest')])
    else:
        torso = create_box("TorsoShirt", (0.38, 0.22, 0.36), (0, 0, 1.34), mat_white)
        tie = create_box("MaroonTie", (0.06, 0.02, 0.24), (0, -0.115, 1.34), mat_maroon)
        collar = create_box("ShirtCollar", (0.14, 0.08, 0.05), (0, -0.08, 1.48), mat_white)
        parts_to_bone.extend([(torso, 'Chest'), (tie, 'Chest'), (collar, 'Chest')])

    # HIPS
    mat_hips = mat_maroon if char_type == 'paulita' else mat_charcoal
    hips_box = create_box("HipsMesh", (0.34, 0.21, 0.16), (0, 0, 1.05), mat_hips)
    parts_to_bone.append((hips_box, 'Hips'))

    # ARMS
    mat_sleeve = mat_maroon if char_type in ('paulita', 'honey') else mat_white
    arm_l = create_box("ArmL", (0.10, 0.10, 0.28), (-0.24, 0, 1.30), mat_sleeve)
    parts_to_bone.append((arm_l, 'UpperArm_L'))
    fore_l = create_box("ForeArmL", (0.09, 0.09, 0.24), (-0.24, 0, 1.02), mat_sleeve)
    parts_to_bone.append((fore_l, 'Forearm_L'))
    hand_l = create_box("HandL", (0.07, 0.07, 0.08), (-0.24, 0, 0.86), mat_skin)
    parts_to_bone.append((hand_l, 'Forearm_L'))

    arm_r = create_box("ArmR", (0.10, 0.10, 0.28), (0.24, 0, 1.30), mat_sleeve)
    parts_to_bone.append((arm_r, 'UpperArm_R'))
    fore_r = create_box("ForeArmR", (0.09, 0.09, 0.24), (0.24, 0, 1.02), mat_sleeve)
    parts_to_bone.append((fore_r, 'Forearm_R'))
    hand_r = create_box("HandR", (0.07, 0.07, 0.08), (0.24, 0, 0.86), mat_skin)
    parts_to_bone.append((hand_r, 'Forearm_R'))

    # LEGS
    mat_leg = mat_maroon if char_type == 'paulita' else mat_charcoal
    thigh_l = create_box("ThighL", (0.12, 0.13, 0.42), (-0.11, 0, 0.74), mat_leg)
    parts_to_bone.append((thigh_l, 'Thigh_L'))
    shin_l = create_box("ShinL", (0.11, 0.12, 0.38), (-0.11, 0, 0.31), mat_leg)
    parts_to_bone.append((shin_l, 'Shin_L'))
    shoe_l = create_box("ShoeL", (0.12, 0.18, 0.09), (-0.11, -0.03, 0.05), mat_shoes)
    parts_to_bone.append((shoe_l, 'Shin_L'))

    thigh_r = create_box("ThighR", (0.12, 0.13, 0.42), (0.11, 0, 0.74), mat_leg)
    parts_to_bone.append((thigh_r, 'Thigh_R'))
    shin_r = create_box("ShinR", (0.11, 0.12, 0.38), (0.11, 0, 0.31), mat_leg)
    parts_to_bone.append((shin_r, 'Shin_R'))
    shoe_r = create_box("ShoeR", (0.12, 0.18, 0.09), (0.11, -0.03, 0.05), mat_shoes)
    parts_to_bone.append((shoe_r, 'Shin_R'))

    # PROPS
    if char_type == 'paulita':
        cb = create_box("Prop_Clipboard", (0.18, 0.015, 0.26), (-0.18, -0.12, 0.98), mat_board)
        cb_p = create_box("Prop_Paper", (0.15, 0.005, 0.22), (-0.18, -0.13, 0.98), mat_white)
        cb_c = create_box("Prop_Clip", (0.06, 0.02, 0.03), (-0.18, -0.135, 1.09), mat_gold)
        parts_to_bone.extend([(cb, 'Forearm_L'), (cb_p, 'Forearm_L'), (cb_c, 'Forearm_L')])
    elif char_type == 'honey':
        tb = create_box("Prop_Tablet", (0.22, 0.015, 0.15), (-0.18, -0.10, 0.98), mat_charcoal)
        tb_s = create_box("Prop_Screen", (0.19, 0.005, 0.12), (-0.18, -0.11, 0.98), mat_screen)
        parts_to_bone.extend([(tb, 'Forearm_L'), (tb_s, 'Forearm_L')])
    else:
        b1 = create_box("Prop_Book1", (0.18, 0.24, 0.04), (-0.16, -0.12, 0.98), mat_maroon)
        p1 = create_box("Pages1", (0.16, 0.22, 0.035), (-0.15, -0.11, 0.98), mat_pages)
        b2 = create_box("Prop_Book2", (0.18, 0.24, 0.04), (-0.16, -0.12, 1.025), mat_navy)
        p2 = create_box("Pages2", (0.16, 0.22, 0.035), (-0.15, -0.11, 1.025), mat_pages)
        b3 = create_box("Prop_Book3", (0.18, 0.24, 0.04), (-0.16, -0.12, 1.070), mat_gold)
        p3 = create_box("Pages3", (0.16, 0.22, 0.035), (-0.15, -0.11, 1.070), mat_pages)
        parts_to_bone.extend([(b1, 'Forearm_L'), (p1, 'Forearm_L'), (b2, 'Forearm_L'), (p2, 'Forearm_L'), (b3, 'Forearm_L'), (p3, 'Forearm_L')])

    # 4. JOIN INTO SINGLE UNIFIED MESH AND BIND TO SKELETON
    bpy.ops.object.select_all(action='DESELECT')
    for obj, bone_name in parts_to_bone:
        obj.select_set(True)
        # Assign 100% vertex weight to its target bone
        vg = obj.vertex_groups.new(name=bone_name)
        vg.add(range(len(obj.data.vertices)), 1.0, 'REPLACE')

    bpy.context.view_layer.objects.active = parts_to_bone[0][0]
    bpy.ops.object.join()
    char_mesh = bpy.context.active_object
    char_mesh.name = "CharacterMesh"

    # Add Armature Modifier
    mod = char_mesh.modifiers.new(name="Armature", type='ARMATURE')
    mod.object = arm_obj
    char_mesh.parent = arm_obj

    # 5. KEYFRAME ANIMATIONS
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode='POSE')
    pose_bones = arm_obj.pose.bones
    arm_obj.animation_data_create()

    # IDLE
    act_idle = bpy.data.actions.new(name="Idle")
    arm_obj.animation_data.action = act_idle
    for frame, hip_z, chest_rx in [(1, 0, 0), (30, -0.012, math.radians(1.5)), (60, 0, 0)]:
        pose_bones['Hips'].location = (0, 0, hip_z)
        pose_bones['Hips'].keyframe_insert(data_path="location", frame=frame)
        pose_bones['Chest'].rotation_euler = (chest_rx, 0, 0)
        pose_bones['Chest'].keyframe_insert(data_path="rotation_euler", frame=frame)

    # WALK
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

    # WAVE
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
    print(f"✨ Successfully exported skinned model: {char_type} -> {out_glb}")

build_skinned_character('paulita', os.path.join(models_dir, "librarian.blend"), os.path.join(models_dir, "librarian_v2.glb"))
build_skinned_character('honey', os.path.join(models_dir, "librarian_female2.blend"), os.path.join(models_dir, "librarian_female2_v2.glb"))
build_skinned_character('aguido', os.path.join(models_dir, "librarian_male.blend"), os.path.join(models_dir, "librarian_male_v2.glb"))
