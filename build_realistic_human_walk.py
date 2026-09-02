import bpy
import math
import os

models_dir = "/Users/michaeljohnilagan/.gemini/antigravity/scratch/UBLiVE/assets/models"

def make_mat(name, color, roughness=0.5, metallic=0.0, emission=(0,0,0)):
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

def create_box(name, size, loc, mat, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if mat:
        obj.data.materials.append(mat)
    return obj

def create_cyl(name, r, h, loc, mat, rot=(0,0,0), vertices=16):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=vertices, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if mat:
        obj.data.materials.append(mat)
    return obj

def create_sphere(name, r, loc, mat, segs=12, rings=8):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=segs, ring_count=rings, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if mat:
        obj.data.materials.append(mat)
    return obj

def build_character(char_type, out_blend, out_glb):
    bpy.ops.wm.read_factory_settings(use_empty=True)

    # 1. Materials
    mat_skin        = make_mat("Skin_Smooth",   (0.94, 0.80, 0.72), roughness=0.6)
    mat_skin_shadow = make_mat("Skin_Shade",    (0.86, 0.70, 0.62), roughness=0.6)
    mat_hair_dark   = make_mat("Hair_Midnight", (0.08, 0.07, 0.08), roughness=0.4)
    mat_hair_brown  = make_mat("Hair_Chestnut", (0.32, 0.18, 0.12), roughness=0.4)
    mat_maroon      = make_mat("UB_Maroon",     (0.50, 0.06, 0.12), roughness=0.35)
    mat_maroon_dark = make_mat("UB_MaroonDark", (0.35, 0.04, 0.08), roughness=0.4)
    mat_gold        = make_mat("UB_Gold",       (0.92, 0.72, 0.15), roughness=0.2, metallic=0.85)
    mat_white       = make_mat("Shirt_Pure",    (0.96, 0.96, 0.97), roughness=0.5)
    mat_charcoal    = make_mat("Pants_Charcoal",(0.14, 0.15, 0.18), roughness=0.6)
    mat_belt        = make_mat("Leather_Belt",  (0.08, 0.06, 0.05), roughness=0.3)
    mat_shoes       = make_mat("Shoes_Leather", (0.05, 0.05, 0.06), roughness=0.25, metallic=0.3)
    mat_sole        = make_mat("Shoe_Sole",     (0.25, 0.22, 0.20), roughness=0.8)
    mat_glasses     = make_mat("Glasses_Gold",  (0.95, 0.75, 0.18), roughness=0.15, metallic=0.95)
    mat_eye_sclera  = make_mat("Eye_White",     (0.98, 0.98, 0.98), roughness=0.2)
    mat_eye_iris    = make_mat("Eye_Iris",      (0.15, 0.25, 0.35), roughness=0.2)
    mat_eye_pupil   = make_mat("Eye_Pupil",     (0.02, 0.02, 0.02), roughness=0.1)
    mat_eye_shine   = make_mat("Eye_Shine",     (1.00, 1.00, 1.00), roughness=0.0, emission=(1,1,1))
    mat_lips        = make_mat("Lips_Soft",     (0.85, 0.45, 0.45), roughness=0.5)
    mat_screen      = make_mat("Screen_Glow",   (0.08, 0.18, 0.35), roughness=0.1, emission=(0.2, 0.6, 1.0))
    mat_board       = make_mat("Clipboard_Wood",(0.42, 0.26, 0.14), roughness=0.5)
    mat_pages       = make_mat("Book_Pages",    (0.95, 0.94, 0.90), roughness=0.85)
    mat_book_navy   = make_mat("Book_Navy",     (0.08, 0.18, 0.40), roughness=0.5)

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
    b_spine.tail = (0, 0, 1.36)

    b_chest = edit_bones.new('Chest')
    b_chest.parent = b_spine
    b_chest.head = (0, 0, 1.36)
    b_chest.tail = (0, 0, 1.54)

    b_head = edit_bones.new('Head')
    b_head.parent = b_chest
    b_head.head = (0, 0, 1.54)
    b_head.tail = (0, 0, 1.82)

    # Arms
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

    # Legs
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

    parts = []

    # 3. Geometry
    # HEAD & FACE
    head_m = create_box("HeadBase", (0.23, 0.22, 0.23), (0, 0, 1.66), mat_skin)
    jaw    = create_box("Jaw",      (0.18, 0.18, 0.08), (0, -0.02, 1.57), mat_skin_shadow)
    neck   = create_cyl("Neck", 0.065, 0.12, (0, 0, 1.50), mat_skin)
    parts.extend([(head_m, 'Head'), (jaw, 'Head'), (neck, 'Head')])

    for side, sign in [('L', -1), ('R', 1)]:
        eye_w = create_box(f"EyeW_{side}", (0.052, 0.012, 0.045), (sign * 0.065, -0.115, 1.665), mat_eye_sclera)
        eye_i = create_box(f"EyeI_{side}", (0.034, 0.014, 0.034), (sign * 0.065, -0.116, 1.665), mat_eye_iris)
        eye_p = create_box(f"EyeP_{side}", (0.020, 0.016, 0.020), (sign * 0.065, -0.117, 1.665), mat_eye_pupil)
        eye_s = create_box(f"EyeS_{side}", (0.010, 0.018, 0.010), (sign * 0.060, -0.118, 1.675), mat_eye_shine)
        brow  = create_box(f"Brow_{side}", (0.065, 0.015, 0.016), (sign * 0.065, -0.118, 1.715), mat_hair_dark)
        parts.extend([(eye_w, 'Head'), (eye_i, 'Head'), (eye_p, 'Head'), (eye_s, 'Head'), (brow, 'Head')])

    nose = create_box("Nose", (0.025, 0.035, 0.035), (0, -0.122, 1.635), mat_skin_shadow)
    lips = create_box("Lips", (0.060, 0.012, 0.018), (0, -0.115, 1.585), mat_lips)
    parts.extend([(nose, 'Head'), (lips, 'Head')])

    if char_type == 'paulita':
        h_top  = create_box("HairTop",  (0.26, 0.25, 0.12), (0, 0.02, 1.78), mat_hair_dark)
        h_fng  = create_box("HairBangs",(0.24, 0.08, 0.08), (0, -0.09, 1.75), mat_hair_dark)
        h_bun  = create_sphere("HairBun", 0.09, (0, 0.14, 1.75), mat_hair_dark)
        gl_l   = create_box("Glasses_L", (0.072, 0.015, 0.055), (-0.065, -0.125, 1.665), mat_glasses)
        gl_r   = create_box("Glasses_R", (0.072, 0.015, 0.055), (0.065, -0.125, 1.665), mat_glasses)
        gl_b   = create_box("Glasses_B", (0.040, 0.012, 0.012), (0, -0.125, 1.665), mat_glasses)
        parts.extend([(h_top, 'Head'), (h_fng, 'Head'), (h_bun, 'Head'), (gl_l, 'Head'), (gl_r, 'Head'), (gl_b, 'Head')])
    elif char_type == 'honey':
        h_top = create_box("HairTop",   (0.27, 0.26, 0.12), (0, 0.02, 1.78), mat_hair_brown)
        h_fng = create_box("HairBangs", (0.24, 0.09, 0.07), (-0.02, -0.09, 1.75), mat_hair_brown)
        h_sl  = create_box("HairSideL", (0.045, 0.24, 0.24), (-0.14, 0.02, 1.64), mat_hair_brown)
        h_sr  = create_box("HairSideR", (0.045, 0.24, 0.24), (0.14, 0.02, 1.64), mat_hair_brown)
        h_bk  = create_box("HairBack",  (0.27, 0.05, 0.24), (0, 0.12, 1.64), mat_hair_brown)
        parts.extend([(h_top, 'Head'), (h_fng, 'Head'), (h_sl, 'Head'), (h_sr, 'Head'), (h_bk, 'Head')])
    else:
        h_top = create_box("HairTop",  (0.26, 0.24, 0.08), (0, 0.01, 1.80), mat_hair_dark)
        h_sd  = create_box("HairSide", (0.27, 0.23, 0.09), (0, 0.02, 1.74), mat_hair_dark)
        h_fng = create_box("HairFringe",(0.22, 0.06, 0.05), (0.02, -0.10, 1.76), mat_hair_dark)
        parts.extend([(h_top, 'Head'), (h_sd, 'Head'), (h_fng, 'Head')])

    # TORSO
    if char_type == 'paulita':
        blazer  = create_box("Blazer",     (0.36, 0.22, 0.36), (0, 0, 1.34), mat_maroon)
        lapel_l = create_box("LapelL",     (0.06, 0.025, 0.22), (-0.09, -0.115, 1.38), mat_maroon_dark, rot=(0,0,0.15))
        lapel_r = create_box("LapelR",     (0.06, 0.025, 0.22), (0.09, -0.115, 1.38), mat_maroon_dark, rot=(0,0,-0.15))
        blouse  = create_box("BlouseV",    (0.12, 0.020, 0.20), (0, -0.108, 1.38), mat_white)
        btn1    = create_box("Button1",    (0.025, 0.025, 0.025), (0, -0.116, 1.28), mat_gold)
        btn2    = create_box("Button2",    (0.025, 0.025, 0.025), (0, -0.116, 1.22), mat_gold)
        gold_pin= create_box("UBPin",      (0.045, 0.020, 0.065), (-0.11, -0.118, 1.42), mat_gold)
        parts.extend([(blazer, 'Chest'), (lapel_l, 'Chest'), (lapel_r, 'Chest'), (blouse, 'Chest'), (btn1, 'Chest'), (btn2, 'Chest'), (gold_pin, 'Chest')])
    elif char_type == 'honey':
        vest    = create_box("Vest",       (0.34, 0.21, 0.36), (0, 0, 1.34), mat_maroon)
        shirt_c = create_box("ShirtC",     (0.14, 0.020, 0.26), (0, -0.105, 1.37), mat_white)
        collar  = create_box("Collar",     (0.14, 0.070, 0.04), (0, -0.085, 1.48), mat_white)
        ribbon  = create_box("GoldRibbon", (0.065, 0.025, 0.08), (0, -0.115, 1.44), mat_gold)
        parts.extend([(vest, 'Chest'), (shirt_c, 'Chest'), (collar, 'Chest'), (ribbon, 'Chest')])
    else:
        shirt   = create_box("Shirt",      (0.38, 0.22, 0.36), (0, 0, 1.34), mat_white)
        collar  = create_box("Collar",     (0.15, 0.080, 0.05), (0, -0.085, 1.48), mat_white)
        tie     = create_box("Tie",        (0.065, 0.022, 0.26), (0, -0.116, 1.33), mat_maroon)
        tie_clip= create_box("TieClip",    (0.045, 0.024, 0.012), (0, -0.118, 1.34), mat_gold)
        parts.extend([(shirt, 'Chest'), (collar, 'Chest'), (tie, 'Chest'), (tie_clip, 'Chest')])

    # HIPS & BELT
    mat_hips = mat_maroon if char_type == 'paulita' else mat_charcoal
    hips_m = create_box("HipsMesh", (0.34, 0.21, 0.16), (0, 0, 1.05), mat_hips)
    belt   = create_box("Belt",     (0.35, 0.22, 0.045), (0, 0, 1.13), mat_belt)
    buckle = create_box("Buckle",   (0.065, 0.025, 0.048), (0, -0.112, 1.13), mat_gold)
    parts.extend([(hips_m, 'Hips'), (belt, 'Hips'), (buckle, 'Hips')])

    # ARMS
    mat_sleeve = mat_maroon if char_type in ('paulita', 'honey') else mat_white
    for side, sign, bone_arm, bone_fore in [('L', -1, 'UpperArm_L', 'Forearm_L'), ('R', 1, 'UpperArm_R', 'Forearm_R')]:
        u_arm = create_box(f"UA_{side}",   (0.10, 0.10, 0.28), (sign * 0.24, 0, 1.30), mat_sleeve)
        f_arm = create_box(f"FA_{side}",   (0.09, 0.09, 0.24), (sign * 0.24, 0, 1.02), mat_sleeve)
        cuff  = create_box(f"Cuff_{side}", (0.095, 0.095, 0.04), (sign * 0.24, 0, 0.90), mat_white if char_type != 'aguido' else mat_sleeve)
        hand  = create_box(f"Hand_{side}", (0.065, 0.065, 0.075), (sign * 0.24, 0, 0.85), mat_skin)
        thumb = create_box(f"Thmb_{side}", (0.025, 0.035, 0.035), (sign * (0.24 - 0.03), -0.02, 0.86), mat_skin)
        parts.extend([(u_arm, bone_arm), (f_arm, bone_fore), (cuff, bone_fore), (hand, bone_fore), (thumb, bone_fore)])

    # LEGS (Thigh, Shin, Shoe, Sole)
    mat_leg = mat_maroon if char_type == 'paulita' else mat_charcoal
    for side, sign, bone_thigh, bone_shin in [('L', -1, 'Thigh_L', 'Shin_L'), ('R', 1, 'Thigh_R', 'Shin_R')]:
        thigh = create_box(f"Thigh_{side}", (0.12, 0.13, 0.42), (sign * 0.11, 0, 0.74), mat_leg)
        shin  = create_box(f"Shin_{side}",  (0.11, 0.12, 0.38), (sign * 0.11, 0, 0.31), mat_leg)
        shoe  = create_box(f"Shoe_{side}",  (0.115, 0.18, 0.075), (sign * 0.11, -0.03, 0.055), mat_shoes)
        sole  = create_box(f"Sole_{side}",  (0.120, 0.19, 0.020), (sign * 0.11, -0.03, 0.010), mat_sole)
        parts.extend([(thigh, bone_thigh), (shin, bone_shin), (shoe, bone_shin), (sole, bone_shin)])

    # PROPS
    if char_type == 'paulita':
        cb    = create_box("Clipboard", (0.18, 0.015, 0.26), (-0.18, -0.12, 0.98), mat_board)
        cb_p  = create_box("Paper",     (0.15, 0.005, 0.22), (-0.18, -0.13, 0.98), mat_white)
        cb_c  = create_box("Clip",      (0.06, 0.020, 0.03), (-0.18, -0.135, 1.09), mat_gold)
        parts.extend([(cb, 'Forearm_L'), (cb_p, 'Forearm_L'), (cb_c, 'Forearm_L')])
    elif char_type == 'honey':
        tb    = create_box("Tablet",    (0.22, 0.015, 0.15), (-0.18, -0.10, 0.98), mat_charcoal)
        tb_s  = create_box("Screen",    (0.19, 0.005, 0.12), (-0.18, -0.11, 0.98), mat_screen)
        tb_c  = create_box("Cam",       (0.02, 0.006, 0.02), (-0.18, -0.11, 1.04), mat_gold)
        parts.extend([(tb, 'Forearm_L'), (tb_s, 'Forearm_L'), (tb_c, 'Forearm_L')])
    else:
        b1 = create_box("Book1",  (0.18, 0.24, 0.040), (-0.16, -0.12, 0.98), mat_maroon)
        p1 = create_box("Pages1", (0.16, 0.22, 0.035), (-0.15, -0.11, 0.98), mat_pages)
        b2 = create_box("Book2",  (0.18, 0.24, 0.040), (-0.16, -0.12, 1.025), mat_book_navy)
        p2 = create_box("Pages2", (0.16, 0.22, 0.035), (-0.15, -0.11, 1.025), mat_pages)
        b3 = create_box("Book3",  (0.18, 0.24, 0.040), (-0.16, -0.12, 1.070), mat_gold)
        p3 = create_box("Pages3", (0.16, 0.22, 0.035), (-0.15, -0.11, 1.070), mat_pages)
        parts.extend([(b1, 'Forearm_L'), (p1, 'Forearm_L'), (b2, 'Forearm_L'), (p2, 'Forearm_L'), (b3, 'Forearm_L'), (p3, 'Forearm_L')])

    # 4. Joint & Vertex Weighting
    bpy.ops.object.select_all(action='DESELECT')
    for obj, bone_name in parts:
        obj.select_set(True)
        vg = obj.vertex_groups.new(name=bone_name)
        vg.add(range(len(obj.data.vertices)), 1.0, 'REPLACE')

    bpy.context.view_layer.objects.active = parts[0][0]
    bpy.ops.object.join()
    char_mesh = bpy.context.active_object
    char_mesh.name = "CharacterMesh"

    mod = char_mesh.modifiers.new(name="Armature", type='ARMATURE')
    mod.object = arm_obj
    char_mesh.parent = arm_obj

    # 5. NATURAL HUMAN BIOMECHANICAL GAIT ANIMATIONS
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode='POSE')
    pose_bones = arm_obj.pose.bones
    arm_obj.animation_data_create()

    # IDLE (Subtle natural breathing)
    act_idle = bpy.data.actions.new(name="Idle")
    arm_obj.animation_data.action = act_idle
    for frame, hip_z, chest_rx in [(1, 0, 0), (30, -0.010, math.radians(1.2)), (60, 0, 0)]:
        pose_bones['Hips'].location = (0, 0, hip_z)
        pose_bones['Hips'].keyframe_insert(data_path="location", frame=frame)
        pose_bones['Chest'].rotation_euler = (chest_rx, 0, 0)
        pose_bones['Chest'].keyframe_insert(data_path="rotation_euler", frame=frame)

    # REALISTIC HUMAN WALK CYCLE (32 frames, smooth fluid human biomechanics)
    # (frame, th_l, sh_l, th_r, sh_r, arm_l, arm_r, fa_l, fa_r, hip_z, hip_rz, chest_rz)
    act_walk = bpy.data.actions.new(name="Walk")
    arm_obj.animation_data.action = act_walk

    walk_keyframes = [
        # Frame 1: Contact / Right Heel Strike (Right leg forward, Left trailing)
        (1,
         math.radians(-16), math.radians(-10),    # Left trailing leg
         math.radians( 24), math.radians( -4),    # Right leading leg (heel strike)
         math.radians( 18), math.radians(-14),    # Arm swing (Left forward, Right back)
         math.radians( 12), math.radians(  8),    # Forearm slight bend
         -0.015, math.radians(-2.5), math.radians(2.0)),

        # Frame 5: Loading / Weight Transfer (Right knee flexes to absorb impact)
        (5,
         math.radians( -8), math.radians(-38),    # Left foot lifts off
         math.radians( 14), math.radians(-14),    # Right knee bends to cushion weight
         math.radians( 10), math.radians( -8),
         math.radians( 14), math.radians(  6),
         -0.024, math.radians(-1.5), math.radians(1.2)),

        # Frame 9: Mid-Stance / Passing Pose (Left leg swings past, Right leg straightens)
        (9,
         math.radians( 12), math.radians(-52),    # Left knee bent deeply to clear floor!
         math.radians(  0), math.radians( -2),    # Right supporting straight leg
         math.radians(  0), math.radians(  0),
         math.radians(  8), math.radians(  8),
         0.012, math.radians(0.0), math.radians(0.0)),

        # Frame 13: Push-off / Forward Reach (Left leg reaches forward, Right pushes back)
        (13,
         math.radians( 22), math.radians(-18),    # Left reaches forward
         math.radians(-12), math.radians( -6),    # Right pushes off
         math.radians(-12), math.radians( 16),
         math.radians(  8), math.radians( 12),
         0.000, math.radians(1.5), math.radians(-1.2)),

        # Frame 17: Contact / Left Heel Strike (Left leg forward, Right trailing)
        (17,
         math.radians( 24), math.radians( -4),    # Left leading leg (heel strike)
         math.radians(-16), math.radians(-10),    # Right trailing leg
         math.radians(-14), math.radians( 18),    # Arm swing (Right forward, Left back)
         math.radians(  8), math.radians( 12),
         -0.015, math.radians(2.5), math.radians(-2.0)),

        # Frame 21: Loading / Weight Transfer (Left knee flexes to absorb impact)
        (21,
         math.radians( 14), math.radians(-14),    # Left knee cushions weight
         math.radians( -8), math.radians(-38),    # Right foot lifts off
         math.radians( -8), math.radians( 10),
         math.radians(  6), math.radians( 14),
         -0.024, math.radians(1.5), math.radians(-1.2)),

        # Frame 25: Mid-Stance / Passing Pose (Right leg swings past, Left leg straightens)
        (25,
         math.radians(  0), math.radians( -2),    # Left supporting straight leg
         math.radians( 12), math.radians(-52),    # Right knee bent deeply to clear floor!
         math.radians(  0), math.radians(  0),
         math.radians(  8), math.radians(  8),
         0.012, math.radians(0.0), math.radians(0.0)),

        # Frame 29: Push-off / Forward Reach (Right leg reaches forward, Left pushes back)
        (29,
         math.radians(-12), math.radians( -6),    # Left pushes off
         math.radians( 22), math.radians(-18),    # Right reaches forward
         math.radians( 16), math.radians(-12),
         math.radians( 12), math.radians(  8),
         0.000, math.radians(-1.5), math.radians(1.2)),

        # Frame 33: Loop Return (Identical to Frame 1 for seamless cycle)
        (33,
         math.radians(-16), math.radians(-10),
         math.radians( 24), math.radians( -4),
         math.radians( 18), math.radians(-14),
         math.radians( 12), math.radians(  8),
         -0.015, math.radians(-2.5), math.radians(2.0)),
    ]

    for frame, th_l, sh_l, th_r, sh_r, arm_l, arm_r, fa_l, fa_r, hip_z, hip_rz, chest_rz in walk_keyframes:
        pose_bones['Thigh_L'].rotation_euler = (th_l, 0, 0)
        pose_bones['Thigh_L'].keyframe_insert(data_path="rotation_euler", frame=frame)
        pose_bones['Shin_L'].rotation_euler = (sh_l, 0, 0)
        pose_bones['Shin_L'].keyframe_insert(data_path="rotation_euler", frame=frame)

        pose_bones['Thigh_R'].rotation_euler = (th_r, 0, 0)
        pose_bones['Thigh_R'].keyframe_insert(data_path="rotation_euler", frame=frame)
        pose_bones['Shin_R'].rotation_euler = (sh_r, 0, 0)
        pose_bones['Shin_R'].keyframe_insert(data_path="rotation_euler", frame=frame)

        pose_bones['UpperArm_L'].rotation_euler = (arm_l, 0, 0)
        pose_bones['UpperArm_L'].keyframe_insert(data_path="rotation_euler", frame=frame)
        pose_bones['Forearm_L'].rotation_euler = (0, 0, fa_l)
        pose_bones['Forearm_L'].keyframe_insert(data_path="rotation_euler", frame=frame)

        pose_bones['UpperArm_R'].rotation_euler = (arm_r, 0, 0)
        pose_bones['UpperArm_R'].keyframe_insert(data_path="rotation_euler", frame=frame)
        pose_bones['Forearm_R'].rotation_euler = (0, 0, fa_r)
        pose_bones['Forearm_R'].keyframe_insert(data_path="rotation_euler", frame=frame)

        pose_bones['Hips'].location = (0, 0, hip_z)
        pose_bones['Hips'].keyframe_insert(data_path="location", frame=frame)
        pose_bones['Hips'].rotation_euler = (0, 0, hip_rz)
        pose_bones['Hips'].keyframe_insert(data_path="rotation_euler", frame=frame)

        pose_bones['Chest'].rotation_euler = (0, 0, chest_rz)
        pose_bones['Chest'].keyframe_insert(data_path="rotation_euler", frame=frame)

    # Set Bezier interpolation for natural smooth transitions
    try:
        fcurves = act_walk.fcurves if hasattr(act_walk, 'fcurves') else arm_obj.animation_data.action.fcurves
        for fcurve in fcurves:
            for kp in fcurve.keyframe_points:
                kp.interpolation = 'BEZIER'
    except Exception:
        pass

    # WAVE ACTION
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

    bpy.ops.wm.save_as_mainfile(filepath=out_blend)
    bpy.ops.export_scene.gltf(
        filepath=out_glb,
        export_format='GLB',
        export_animations=True,
        export_animation_mode='ACTIONS',
        export_anim_single_armature=True
    )
    print(f"✨ Exported Realistic Human Walk character: {char_type} -> {out_glb}")

build_character('paulita', os.path.join(models_dir, "librarian.blend"), os.path.join(models_dir, "librarian_v2.glb"))
build_character('honey', os.path.join(models_dir, "librarian_female2.blend"), os.path.join(models_dir, "librarian_female2_v2.glb"))
build_character('aguido', os.path.join(models_dir, "librarian_male.blend"), os.path.join(models_dir, "librarian_male_v2.glb"))
