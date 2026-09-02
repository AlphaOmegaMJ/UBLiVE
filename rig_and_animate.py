import bpy
import math
import os

def rig_and_animate_librarian(glb_in, blend_out, glb_out):
    # Reset scene
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=glb_in)
    
    # Create Armature
    bpy.ops.object.armature_add(enter_editmode=True, align='WORLD', location=(0, 0, 0))
    arm_obj = bpy.context.active_object
    arm_obj.name = "Armature_Librarian"
    arm_data = arm_obj.data
    arm_data.name = "ArmatureData"
    
    # Remove default bone
    edit_bones = arm_data.edit_bones
    for b in list(edit_bones):
        edit_bones.remove(b)
        
    # Create Humanoid Bones in Edit Mode
    # Hips / Root
    b_root = edit_bones.new('Root')
    b_root.head = (0, 0, 0)
    b_root.tail = (0, 0, 0.2)
    
    b_hips = edit_bones.new('Hips')
    b_hips.parent = b_root
    b_hips.head = (0, 0, 0.94)
    b_hips.tail = (0, 0, 1.15)
    
    b_spine = edit_bones.new('Spine')
    b_spine.parent = b_hips
    b_spine.head = (0, 0, 1.15)
    b_spine.tail = (0, 0, 1.35)
    
    b_chest = edit_bones.new('Chest')
    b_chest.parent = b_spine
    b_chest.head = (0, 0, 1.35)
    b_chest.tail = (0, 0, 1.50)
    
    b_neck = edit_bones.new('Neck')
    b_neck.parent = b_chest
    b_neck.head = (0, 0, 1.50)
    b_neck.tail = (0, 0, 1.58)
    
    b_head = edit_bones.new('Head')
    b_head.parent = b_neck
    b_head.head = (0, 0, 1.58)
    b_head.tail = (0, 0, 1.85)
    
    # Left Arm
    b_sho_l = edit_bones.new('Shoulder_L')
    b_sho_l.parent = b_chest
    b_sho_l.head = (-0.08, 0, 1.45)
    b_sho_l.tail = (-0.29, 0, 1.38)
    
    b_arm_l = edit_bones.new('UpperArm_L')
    b_arm_l.parent = b_sho_l
    b_arm_l.head = (-0.29, 0, 1.38)
    b_arm_l.tail = (-0.29, 0, 1.06)
    
    b_fore_l = edit_bones.new('Forearm_L')
    b_fore_l.parent = b_arm_l
    b_fore_l.head = (-0.29, 0, 1.06)
    b_fore_l.tail = (-0.29, 0, 0.88)
    
    # Right Arm
    b_sho_r = edit_bones.new('Shoulder_R')
    b_sho_r.parent = b_chest
    b_sho_r.head = (0.08, 0, 1.45)
    b_sho_r.tail = (0.29, 0, 1.38)
    
    b_arm_r = edit_bones.new('UpperArm_R')
    b_arm_r.parent = b_sho_r
    b_arm_r.head = (0.29, 0, 1.38)
    b_arm_r.tail = (0.29, 0, 1.06)
    
    b_fore_r = edit_bones.new('Forearm_R')
    b_fore_r.parent = b_arm_r
    b_fore_r.head = (0.29, 0, 1.06)
    b_fore_r.tail = (0.29, 0, 0.88)
    
    # Left Leg
    b_leg_l = edit_bones.new('Thigh_L')
    b_leg_l.parent = b_hips
    b_leg_l.head = (-0.094, 0, 0.94)
    b_leg_l.tail = (-0.094, 0, 0.47)
    
    b_shin_l = edit_bones.new('Shin_L')
    b_shin_l.parent = b_leg_l
    b_shin_l.head = (-0.094, 0, 0.47)
    b_shin_l.tail = (-0.094, 0, 0.08)
    
    # Right Leg
    b_leg_r = edit_bones.new('Thigh_R')
    b_leg_r.parent = b_hips
    b_leg_r.head = (0.094, 0, 0.94)
    b_leg_r.tail = (0.094, 0, 0.47)
    
    b_shin_r = edit_bones.new('Shin_R')
    b_shin_r.parent = b_leg_r
    b_shin_r.head = (0.094, 0, 0.47)
    b_shin_r.tail = (0.094, 0, 0.08)
    
    # Switch to Object mode for parenting
    bpy.ops.object.mode_set(mode='OBJECT')
    
    # Parent meshes to bones via Bone Constraints or Vertex Groups
    mesh_bone_map = {
        'Head': 'Head', 'CheekL': 'Head', 'CheekR': 'Head', 'BlushL': 'Head', 'BlushR': 'Head',
        'EyeL': 'Head', 'EyeR': 'Head', 'EyebrowL': 'Head', 'EyebrowR': 'Head', 'Glasses': 'Head', 'Hair': 'Head',
        'UAL': 'UpperArm_L', 'FAL': 'Forearm_L', 'HndL': 'Forearm_L',
        'UAR': 'UpperArm_R', 'FAR': 'Forearm_R', 'HndR': 'Forearm_R',
        'LegL': 'Thigh_L', 'ShnL': 'Shin_L', 'ShoL': 'Shin_L',
        'LegR': 'Thigh_R', 'ShnR': 'Shin_R', 'ShoR': 'Shin_R',
    }
    
    for obj in bpy.data.objects:
        if obj.type == 'MESH':
            bone_name = None
            for key, b_target in mesh_bone_map.items():
                if key in obj.name:
                    bone_name = b_target
                    break
            if not bone_name:
                bone_name = 'Chest' if 'Torso' in obj.name or 'Coat' in obj.name or 'Shirt' in obj.name else 'Hips'
            
            # Parent mesh to specific bone
            obj.parent = arm_obj
            obj.parent_type = 'BONE'
            obj.parent_bone = bone_name
            # Preserve object world transform
            obj.matrix_parent_inverse = arm_obj.matrix_world.inverted()
            
    # Switch to Pose Mode to Create Actions
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode='POSE')
    pose_bones = arm_obj.pose.bones
    
    # ── 1. Create IDLE Animation Action (60 frames) ──────────────────────────
    act_idle = bpy.data.actions.new(name="Idle")
    arm_obj.animation_data_create()
    arm_obj.animation_data.action = act_idle
    
    for frame, hip_y, chest_rx in [(1, 0, 0), (30, -0.015, math.radians(2)), (60, 0, 0)]:
        pose_bones['Hips'].location = (0, 0, hip_y)
        pose_bones['Hips'].keyframe_insert(data_path="location", frame=frame)
        pose_bones['Chest'].rotation_euler = (chest_rx, 0, 0)
        pose_bones['Chest'].keyframe_insert(data_path="rotation_euler", frame=frame)
        
    # ── 2. Create WALK Animation Action (30 frames looped) ───────────────────
    act_walk = bpy.data.actions.new(name="Walk")
    arm_obj.animation_data.action = act_walk
    
    # Left leg swings forward at f=8, right leg swings forward at f=23
    walk_frames = [
        (1,  0.0,  0.0,  0.0,  0.0),
        (8,  0.52, -0.52, -0.42, 0.42),
        (15, 0.0,  0.0,  0.0,  0.0),
        (23, -0.52, 0.52, 0.42, -0.42),
        (30, 0.0,  0.0,  0.0,  0.0),
    ]
    for frame, leg_l_rx, leg_r_rx, arm_l_rx, arm_r_rx in walk_frames:
        pose_bones['Thigh_L'].rotation_euler = (leg_l_rx, 0, 0)
        pose_bones['Thigh_L'].keyframe_insert(data_path="rotation_euler", frame=frame)
        pose_bones['Thigh_R'].rotation_euler = (leg_r_rx, 0, 0)
        pose_bones['Thigh_R'].keyframe_insert(data_path="rotation_euler", frame=frame)
        pose_bones['UpperArm_L'].rotation_euler = (arm_l_rx, 0, 0)
        pose_bones['UpperArm_L'].keyframe_insert(data_path="rotation_euler", frame=frame)
        pose_bones['UpperArm_R'].rotation_euler = (arm_r_rx, 0, 0)
        pose_bones['UpperArm_R'].keyframe_insert(data_path="rotation_euler", frame=frame)
        
        # Subtle hip bob
        bob_z = -0.02 if frame in (8, 23) else 0.0
        pose_bones['Hips'].location = (0, 0, bob_z)
        pose_bones['Hips'].keyframe_insert(data_path="location", frame=frame)
        
    # ── 3. Create WAVE Animation Action (45 frames) ──────────────────────────
    act_wave = bpy.data.actions.new(name="Wave")
    arm_obj.animation_data.action = act_wave
    
    # Raise right arm up and wave forearm
    wave_frames = [
        (1,  0.0, 0.0, 0.0),
        (10, math.radians(-130), math.radians(45), math.radians(20)),
        (18, math.radians(-130), math.radians(20), math.radians(-20)),
        (26, math.radians(-130), math.radians(45), math.radians(20)),
        (34, math.radians(-130), math.radians(20), math.radians(-20)),
        (45, 0.0, 0.0, 0.0),
    ]
    for frame, arm_rx, fore_ry, fore_rz in wave_frames:
        pose_bones['UpperArm_R'].rotation_euler = (arm_rx, 0, math.radians(35) if frame > 1 and frame < 45 else 0)
        pose_bones['UpperArm_R'].keyframe_insert(data_path="rotation_euler", frame=frame)
        pose_bones['Forearm_R'].rotation_euler = (0, fore_ry, fore_rz)
        pose_bones['Forearm_R'].keyframe_insert(data_path="rotation_euler", frame=frame)
        
    # Set default action to Idle
    arm_obj.animation_data.action = act_idle
    bpy.ops.object.mode_set(mode='OBJECT')
    
    # Save .blend file
    bpy.ops.wm.save_as_mainfile(filepath=blend_out)
    print(f"[Blender] Saved rigged & animated project to: {blend_out}")
    
    # Export GLB with all animations included
    bpy.ops.export_scene.gltf(
        filepath=glb_out,
        export_format='GLB',
        export_animations=True,
        export_animation_mode='ACTIONS',
        export_anim_single_armature=True,
        export_optimize_animation_size=False
    )
    print(f"[Blender] Exported animated GLB to: {glb_out}")

models_dir = "/Users/michaeljohnilagan/.gemini/antigravity/scratch/UBLiVE/assets/models"
for name in ['librarian', 'librarian_female2', 'librarian_male']:
    glb_in = os.path.join(models_dir, f"{name}.glb")
    blend_out = os.path.join(models_dir, f"{name}.blend")
    glb_out = os.path.join(models_dir, f"{name}.glb")
    if os.path.exists(glb_in):
        rig_and_animate_librarian(glb_in, blend_out, glb_out)
