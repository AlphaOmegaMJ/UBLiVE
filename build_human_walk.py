import bpy
import mathutils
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

    def add_bone(name, head, tail, parent_name=None):
        b = edit_bones.new(name)
        b.head = head
        b.tail = tail
        if parent_name:
            b.parent = edit_bones[parent_name]
        return b

    # Humanoid Skeleton (Facing -Y)
    add_bone('Hips',        (0, 0, 0.98),  (0, 0, 1.15))
    add_bone('Spine',       (0, 0, 1.15),  (0, 0, 1.32), 'Hips')
    add_bone('Chest',       (0, 0, 1.32),  (0, 0, 1.50), 'Spine')
    add_bone('Neck',        (0, 0, 1.50),  (0, 0, 1.56), 'Chest')
    add_bone('Head',        (0, 0, 1.56),  (0, 0, 1.76), 'Neck')

    # Arms
    add_bone('UpperArm_L',  (-0.20, 0, 1.44), (-0.24, 0, 1.18), 'Chest')
    add_bone('Forearm_L',   (-0.24, 0, 1.18), (-0.24, 0, 0.90), 'UpperArm_L')

    add_bone('UpperArm_R',  ( 0.20, 0, 1.44), ( 0.24, 0, 1.18), 'Chest')
    add_bone('Forearm_R',   ( 0.24, 0, 1.18), ( 0.24, 0, 0.90), 'UpperArm_R')

    # Legs (Thigh + articulated Shin / Knee!)
    add_bone('Thigh_L',     (-0.11, 0, 0.98), (-0.11, 0, 0.52), 'Hips')
    add_bone('Shin_L',      (-0.11, 0, 0.52), (-0.11, 0, 0.10), 'Thigh_L')

    add_bone('Thigh_R',     ( 0.11, 0, 0.98), ( 0.11, 0, 0.52), 'Hips')
    add_bone('Shin_R',      ( 0.11, 0, 0.52), ( 0.11, 0, 0.10), 'Thigh_R')

    bpy.ops.object.mode_set(mode='OBJECT')

    # 3. Mesh Geometry
    parts = []

    # HEAD & FACE
    head_m = create_box("HeadMesh", (0.20, 0.21, 0.22), (0, 0, 1.66), mat_skin)
    chin   = create_box("Chin",     (0.12, 0.12, 0.06), (0, -0.06, 1.56), mat_skin)
    parts.extend([(head_m, 'Head'), (chin, 'Head')])

    ear_l = create_box("Ear_L", (0.025, 0.05, 0.07), (-0.108, 0.01, 1.66), mat_skin)
    ear_r = create_box("Ear_R", (0.025, 0.05, 0.07), ( 0.108, 0.01, 1.66), mat_skin)
    parts.extend([(ear_l, 'Head'), (ear_r, 'Head')])

    nose = create_box("Nose", (0.035, 0.040, 0.055), (0, -0.115, 1.64), mat_skin_shadow)
    lips = create_box("Lips", (0.065, 0.015, 0.022), (0, -0.108, 1.59), mat_lips)
    parts.extend([(nose, 'Head'), (lips, 'Head')])

    for s, x in [('L', -0.055), ('R', 0.055)]:
        scl = create_box(f"EyeW_{s}", (0.042, 0.010, 0.032), (x, -0.106, 1.68), mat_eye_sclera)
        iri = create_box(f"EyeI_{s}", (0.024, 0.012, 0.024), (x, -0.108, 1.68), mat_eye_iris)
        pup = create_box(f"EyeP_{s}", (0.014, 0.013, 0.014), (x, -0.109, 1.68), mat_eye_pupil)
        shn = create_box(f"EyeS_{s}", (0.006, 0.014, 0.006), (x + 0.006, -0.110, 1.685), mat_eye_shine)
        brow= create_box(f"Brow_{s}", (0.050, 0.018, 0.014), (x, -0.108, 1.715), mat_hair_dark)
        parts.extend([(scl, 'Head'), (iri, 'Head'), (pup, 'Head'), (shn, 'Head'), (brow, 'Head')])

    # HAIR & ACCESSORIES
    if char_type == 'paulita':
        hair_t = create_box("HairTop", (0.22, 0.23, 0.09), (0, 0.01, 1.78), mat_hair_dark)
        hair_b = create_box("HairBun", (0.12, 0.12, 0.12), (0, 0.12, 1.70), mat_hair_dark)
        gf_l   = create_box("GF_L", (0.065, 0.010, 0.045), (-0.055, -0.118, 1.68), mat_glasses)
        gf_r   = create_box("GF_R", (0.065, 0.010, 0.045), ( 0.055, -0.118, 1.68), mat_glasses)
        brg    = create_box("G_Brg",(0.030, 0.010, 0.012), (0, -0.118, 1.68), mat_glasses)
        parts.extend([(hair_t, 'Head'), (hair_b, 'Head'), (gf_l, 'Head'), (gf_r, 'Head'), (brg, 'Head')])
    elif char_type == 'honey':
        hair_t = create_box("HairTop",  (0.22, 0.23, 0.08), (0, 0.01, 1.78), mat_hair_brown)
        hair_s1= create_box("HairSideL",(0.03, 0.22, 0.28), (-0.11, 0.02, 1.62), mat_hair_brown)
        hair_s2= create_box("HairSideR",(0.03, 0.22, 0.28), ( 0.11, 0.02, 1.62), mat_hair_brown)
        parts.extend([(hair_t, 'Head'), (hair_s1, 'Head'), (hair_s2, 'Head')])
    else: # AGUIDO — EXACT MATCH WITH USER SCREENSHOT (Clean haircut, NO glasses)
        hair_t = create_box("HairTop",   (0.22, 0.23, 0.08), (0, 0.01, 1.78), mat_hair_dark)
        hair_s = create_box("HairSide",  (0.23, 0.22, 0.09), (0, 0.02, 1.74), mat_hair_dark)
        hair_f = create_box("HairPart",  (0.20, 0.06, 0.05), (0.02, -0.10, 1.76), mat_hair_dark)
        parts.extend([(hair_t, 'Head'), (hair_s, 'Head'), (hair_f, 'Head')])

    neck_m = create_cyl("NeckMesh", 0.05, 0.08, (0, 0, 1.53), mat_skin)
    parts.append((neck_m, 'Neck'))

    # TORSO & UNIFORM
    if char_type == 'paulita':
        blazer  = create_box("Blazer",     (0.36, 0.22, 0.38), (0, 0, 1.34), mat_maroon)
        lapel_l = create_box("Lapel_L",    (0.06, 0.025, 0.24), (-0.08, -0.112, 1.36), mat_maroon_dark)
        lapel_r = create_box("Lapel_R",    (0.06, 0.025, 0.24), ( 0.08, -0.112, 1.36), mat_maroon_dark)
        blouse  = create_box("Blouse",     (0.12, 0.020, 0.20), (0, -0.105, 1.40), mat_white)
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
    else: # AGUIDO (White dress shirt, red/maroon necktie with gold tie clip)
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

    # LEGS (Thigh attached to Thigh bone, Shin+Shoe attached to Shin bone!)
    mat_leg = mat_maroon if char_type == 'paulita' else mat_charcoal
    for side, sign, bone_thigh, bone_shin in [('L', -1, 'Thigh_L', 'Shin_L'), ('R', 1, 'Thigh_R', 'Shin_R')]:
        thigh = create_box(f"Thigh_{side}", (0.12, 0.13, 0.42), (sign * 0.11, 0, 0.74), mat_leg)
        shin  = create_box(f"Shin_{side}",  (0.11, 0.12, 0.38), (sign * 0.11, 0, 0.31), mat_leg)
        shoe  = create_box(f"Shoe_{side}",  (0.115, 0.18, 0.075), (sign * 0.11, -0.03, 0.055), mat_shoes)
        sole  = create_box(f"Sole_{side}",  (0.120, 0.19, 0.020), (sign * 0.11, -0.03, 0.010), mat_sole)
        parts.extend([(thigh, bone_thigh), (shin, bone_shin), (shoe, bone_shin), (sole, bone_shin)])

    # PROPS
    if char_type == 'paulita':
        cb    = create_box("Clipboard", (0.18, 0.015, 0.26), (-0.24, -0.15, 1.05), mat_board)
        cb_p  = create_box("Paper",     (0.15, 0.005, 0.22), (-0.24, -0.158, 1.05), mat_white)
        cb_c  = create_box("Clip",      (0.06, 0.020, 0.03), (-0.24, -0.165, 1.16), mat_gold)
        parts.extend([(cb, 'Forearm_L'), (cb_p, 'Forearm_L'), (cb_c, 'Forearm_L')])
    elif char_type == 'honey':
        tb    = create_box("Tablet",    (0.22, 0.015, 0.15), (-0.24, -0.14, 1.05), mat_charcoal)
        tb_s  = create_box("Screen",    (0.19, 0.005, 0.12), (-0.24, -0.148, 1.05), mat_screen)
        tb_c  = create_box("Cam",       (0.02, 0.006, 0.02), (-0.24, -0.148, 1.11), mat_gold)
        parts.extend([(tb, 'Forearm_L'), (tb_s, 'Forearm_L'), (tb_c, 'Forearm_L')])
    else: # AGUIDO (Stack of 3 library books held flat at his side)
        b1 = create_box("Book1",  (0.18, 0.24, 0.040), (-0.22, -0.14, 1.02), mat_maroon)
        p1 = create_box("Pages1", (0.16, 0.22, 0.035), (-0.21, -0.13, 1.02), mat_pages)
        b2 = create_box("Book2",  (0.18, 0.24, 0.040), (-0.22, -0.14, 1.065), mat_book_navy)
        p2 = create_box("Pages2", (0.16, 0.22, 0.035), (-0.21, -0.13, 1.065), mat_pages)
        b3 = create_box("Book3",  (0.18, 0.24, 0.040), (-0.22, -0.14, 1.110), mat_gold)
        p3 = create_box("Pages3", (0.16, 0.22, 0.035), (-0.21, -0.13, 1.110), mat_pages)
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

    # 5. NATURAL HUMAN BIOMECHANICAL ANIMATIONS
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode='POSE')
    pose_bones = arm_obj.pose.bones
    arm_obj.animation_data_create()

    for pb in pose_bones:
        pb.rotation_mode = 'XYZ'

    def set_rot(name, rx, ry=0, rz=0, frame=1):
        pb = pose_bones[name]
        pb.rotation_euler = (rx, ry, rz)
        pb.keyframe_insert(data_path="rotation_euler", frame=frame)

    def set_hip_loc(z, frame=1):
        pose_bones['Hips'].location = (0, 0, z)
        pose_bones['Hips'].keyframe_insert(data_path="location", frame=frame)

    # ─── ACTION 1: IDLE (60 Frames) ──────────────────────────────────────────────
    act_idle = bpy.data.actions.new(name="Idle")
    arm_obj.animation_data.action = act_idle
    for frame, hip_z, chest_rx in [(1, 0, 0), (30, -0.008, math.radians(-1.5)), (60, 0, 0)]:
        set_hip_loc(hip_z, frame)
        set_rot('Chest', chest_rx, 0, 0, frame)
        set_rot('Thigh_L', 0, 0, 0, frame)
        set_rot('Shin_L', 0, 0, 0, frame)
        set_rot('Thigh_R', 0, 0, 0, frame)
        set_rot('Shin_R', 0, 0, 0, frame)
        set_rot('UpperArm_L', math.radians(-15), 0, 0, frame)
        set_rot('Forearm_L',  math.radians(-55), 0, 0, frame)
        set_rot('UpperArm_R', math.radians(2), 0, 0, frame)
        set_rot('Forearm_R',  math.radians(-10), 0, 0, frame)
        set_rot('Spine', 0, 0, 0, frame)

    # ─── ACTION 2: REAL FLUID HUMAN WALK (24 Frames, True Knee Articulation) ────
    act_walk = bpy.data.actions.new(name="Walk")
    arm_obj.animation_data.action = act_walk

    # (frame, th_l, sh_l, th_r, sh_r, arm_r, spine_rz, hip_z)
    human_walk = [
        # Frame 1: Left Heel Strike (Left reaches forward, Right pushes off)
        (1,
         math.radians(-18), math.radians(  2),
         math.radians( 14), math.radians(  6),
         math.radians(-12),
         math.radians( 1.2), -0.010),

        # Frame 4: Left Weight Loading / Right Lift-Off (Right knee bends!)
        (4,
         math.radians(-10), math.radians( 10),
         math.radians(  6), math.radians( 38),   # Right knee bends lifting foot!
         math.radians( -6),
         math.radians( 0.6), -0.004),

        # Frame 7: Left Mid-Stance / Right Passing
        (7,
         math.radians(  0), math.radians(  3),
         math.radians( -6), math.radians( 32),   # Right knee bent passing under hip
         math.radians(  0),
         math.radians( 0.0),  0.008),

        # Frame 10: Left Push-Off / Right Terminal Extension
        (10,
         math.radians(  8), math.radians(  4),
         math.radians(-15), math.radians(  8),   # Right knee extends forward
         math.radians(  6),
         math.radians(-0.6), -0.004),

        # Frame 13: Right Heel Strike -> EXACT 100% SYMMETRICAL MIRROR OF F1
        (13,
         math.radians( 14), math.radians(  6),
         math.radians(-18), math.radians(  2),
         math.radians( 12),
         math.radians(-1.2), -0.010),

        # Frame 16: Right Weight Loading / Left Lift-Off -> EXACT MIRROR OF F4
        (16,
         math.radians(  6), math.radians( 38),   # Left knee bends lifting foot!
         math.radians(-10), math.radians( 10),
         math.radians(  6),
         math.radians(-0.6), -0.004),

        # Frame 19: Right Mid-Stance / Left Passing -> EXACT MIRROR OF F7
        (19,
         math.radians( -6), math.radians( 32),   # Left knee bent passing under hip
         math.radians(  0), math.radians(  3),
         math.radians(  0),
         math.radians( 0.0),  0.008),

        # Frame 22: Right Push-Off / Left Terminal Extension -> EXACT MIRROR OF F10
        (22,
         math.radians(-15), math.radians(  8),   # Left knee extends forward
         math.radians(  8), math.radians(  4),
         math.radians( -6),
         math.radians( 0.6), -0.004),

        # Frame 25: Loop Return -> Identical to Frame 1
        (25,
         math.radians(-18), math.radians(  2),
         math.radians( 14), math.radians(  6),
         math.radians(-12),
         math.radians( 1.2), -0.010),
    ]

    for frame, th_l, sh_l, th_r, sh_r, arm_r, sp_rz, hip_z in human_walk:
        set_hip_loc(hip_z, frame)
        set_rot('Thigh_L', th_l, 0, 0, frame)
        set_rot('Shin_L',  sh_l, 0, 0, frame)
        set_rot('Thigh_R', th_r, 0, 0, frame)
        set_rot('Shin_R',  sh_r, 0, 0, frame)

        # Left Arm steady carrying prop
        set_rot('UpperArm_L', math.radians(-15), 0, 0, frame)
        set_rot('Forearm_L',  math.radians(-55), 0, 0, frame)

        # Right Arm swinging smoothly in opposite phase
        set_rot('UpperArm_R', arm_r, 0, 0, frame)
        set_rot('Forearm_R',  math.radians(-10), 0, 0, frame)

        set_rot('Spine', 0, 0, sp_rz, frame)

    # ─── ACTION 3: FRIENDLY HIGH-HAND WAVE (45 Frames 👋) ────────────────────────
    act_wave = bpy.data.actions.new(name="Wave")
    arm_obj.animation_data.action = act_wave
    wave_keys = [
        # Frame 1: Rest
        (1,  math.radians(2),   0.0, math.radians(-10), 0.0),
        # Frame 10: Raise hand high beside ear/head
        (10, math.radians(-20), math.radians(-75), math.radians(-10), math.radians(-65)),
        # Frame 18: Wave outward
        (18, math.radians(-20), math.radians(-75), math.radians(-10), math.radians(-85)),
        # Frame 26: Wave inward
        (26, math.radians(-20), math.radians(-75), math.radians(-10), math.radians(-50)),
        # Frame 34: Wave outward
        (34, math.radians(-20), math.radians(-75), math.radians(-10), math.radians(-85)),
        # Frame 45: Return to rest
        (45, math.radians(2),   0.0, math.radians(-10), 0.0),
    ]
    for frame, u_rx, u_rz, f_rx, f_rz in wave_keys:
        set_hip_loc(0, frame)
        set_rot('Thigh_L', 0, 0, 0, frame)
        set_rot('Shin_L',  0, 0, 0, frame)
        set_rot('Thigh_R', 0, 0, 0, frame)
        set_rot('Shin_R',  0, 0, 0, frame)
        set_rot('UpperArm_L', math.radians(-15), 0, 0, frame)
        set_rot('Forearm_L',  math.radians(-55), 0, 0, frame)
        set_rot('UpperArm_R', u_rx, 0, u_rz, frame)
        set_rot('Forearm_R',  f_rx, 0, f_rz, frame)
        set_rot('Spine', 0, 0, 0, frame)

    # 6. Ensure All 3 Actions are Pushed to NLA Tracks for GLTF Export
    arm_obj.animation_data.use_nla = True
    for act in [act_idle, act_walk, act_wave]:
        track = arm_obj.animation_data.nla_tracks.new()
        track.name = act.name
        track.strips.new(act.name, 1, act)

    bpy.ops.object.mode_set(mode='OBJECT')

    bpy.ops.wm.save_as_mainfile(filepath=out_blend)
    bpy.ops.export_scene.gltf(
        filepath=out_glb,
        export_format='GLB',
        export_animations=True,
        export_animation_mode='ACTIONS',
        export_anim_single_armature=True
    )
    print(f"✨ Character successfully exported: {out_glb}")

# Generate all 3 models
build_character('paulita', os.path.join(models_dir, 'librarian_v2.blend'), os.path.join(models_dir, 'librarian_v2.glb'))
build_character('honey',   os.path.join(models_dir, 'librarian_female2_v2.blend'), os.path.join(models_dir, 'librarian_female2_v2.glb'))
build_character('aguido',  os.path.join(models_dir, 'librarian_male_v2.blend'), os.path.join(models_dir, 'librarian_male_v2.glb'))
print("🎉 All 3 characters successfully exported with true human walking!")
