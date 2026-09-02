import bpy
import math
import os

models_dir = "/Users/michaeljohnilagan/.gemini/antigravity/scratch/UBLiVE/assets/models"
out_glb = os.path.join(models_dir, "cyber_station_v2.glb")
out_blend = os.path.join(models_dir, "cyber_station.blend")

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

def build_academic_terminals():
    bpy.ops.wm.read_factory_settings(use_empty=True)

    # 1. Official UB Library Materials
    mat_wood       = make_mat("Desk_Formica",    (0.40, 0.25, 0.16), roughness=0.35)
    mat_divider    = make_mat("Divider_Wood",    (0.52, 0.32, 0.20), roughness=0.45)
    mat_metal      = make_mat("Metal_Steel",     (0.08, 0.08, 0.09), roughness=0.25, metallic=0.9)
    mat_pc_case    = make_mat("PC_Case_Black",   (0.08, 0.08, 0.10), roughness=0.2, metallic=0.7)
    
    # Academic Library Screen Displays (UB Colors & Research)
    mat_screen_ub   = make_mat("Screen_UBPortal", (0.50, 0.06, 0.12), roughness=0.1, emission=(1.8, 0.3, 0.4))
    mat_screen_opac = make_mat("Screen_OPAC",     (0.08, 0.40, 0.85), roughness=0.1, emission=(0.3, 1.2, 2.4))
    mat_screen_gale = make_mat("Screen_GaleDB",   (0.10, 0.70, 0.50), roughness=0.1, emission=(0.3, 2.0, 1.4))
    mat_screen_res  = make_mat("Screen_Research", (0.20, 0.30, 0.60), roughness=0.1, emission=(0.5, 0.9, 1.8))

    mat_keyboard   = make_mat("KB_Keys",         (0.14, 0.14, 0.16), roughness=0.5)
    mat_mousepad   = make_mat("UB_Desk_Mat",     (0.45, 0.06, 0.10), roughness=0.7) # UB Maroon Desk Mat
    mat_mouse      = make_mat("Mouse_Opt",       (0.12, 0.12, 0.14), roughness=0.3)

    # Official UB Student ID Scanner / Terminal Login Box
    mat_id_scanner = make_mat("UB_ID_Scanner",   (0.12, 0.14, 0.18), roughness=0.3, metallic=0.5)
    mat_scanner_led= make_mat("Scanner_LED_Green",(0.10, 1.00, 0.20), roughness=0.0, emission=(0.2, 3.0, 0.4))
    mat_gold_trim  = make_mat("UB_Gold_Trim",    (0.92, 0.72, 0.15), roughness=0.2, metallic=0.85)

    # Comfortable Student Chairs (UB Charcoal / Maroon Trim)
    mat_chair_seat = make_mat("Chair_UB_Cushion",(0.15, 0.15, 0.18), roughness=0.6)
    mat_chair_frame= make_mat("Chair_Frame",     (0.08, 0.08, 0.09), roughness=0.3, metallic=0.8)
    mat_headset    = make_mat("Audio_Headset",   (0.20, 0.20, 0.22), roughness=0.4)
    mat_head_pad   = make_mat("Headset_Foam",    (0.05, 0.05, 0.05), roughness=0.9)

    parts = []

    STATION_COUNT = 4
    STATION_WIDTH = 0.90 # 90cm cubicle width
    TOTAL_WIDTH   = STATION_COUNT * STATION_WIDTH

    # Main Counter Top
    table_top = create_box("Desk_Top", (TOTAL_WIDTH, 0.75, 0.04), (0, 0.0, 0.74), mat_wood)
    parts.append(table_top)

    # Sturdy Clean Metal Frame
    for leg_x in [-TOTAL_WIDTH/2 + 0.04, -TOTAL_WIDTH/6, TOTAL_WIDTH/6, TOTAL_WIDTH/2 - 0.04]:
        leg_f = create_box(f"Leg_F_{leg_x}", (0.04, 0.04, 0.72), (leg_x, -0.32, 0.36), mat_metal)
        leg_b = create_box(f"Leg_B_{leg_x}", (0.04, 0.04, 0.72), (leg_x,  0.32, 0.36), mat_metal)
        cross = create_box(f"Cross_{leg_x}", (0.04, 0.60, 0.04), (leg_x,  0.00, 0.08), mat_metal)
        parts.extend([leg_f, leg_b, cross])

    # Lower footrest & cable beam
    foot_beam = create_box("Foot_Beam", (TOTAL_WIDTH, 0.04, 0.04), (0, 0.15, 0.08), mat_metal)
    parts.append(foot_beam)

    # Privacy Partition Dividers (5 dividers for 4 cubicle stations)
    for i in range(STATION_COUNT + 1):
        div_x = -TOTAL_WIDTH/2 + (i * STATION_WIDTH)
        div = create_box(f"Divider_{i}", (0.03, 0.75, 0.48), (div_x, 0.0, 0.96), mat_divider)
        parts.append(div)

        # Headset Hook & Educational Audio Headset on interior dividers
        if 0 < i < STATION_COUNT:
            hook = create_box(f"Hook_{i}", (0.02, 0.06, 0.02), (div_x + 0.02, -0.05, 1.06), mat_metal)
            hs_band = create_cyl(f"HS_Band_{i}", 0.065, 0.02, (div_x + 0.035, -0.05, 0.98), mat_headset, rot=(0, math.pi/2, 0))
            hs_c1   = create_cyl(f"HS_C1_{i}", 0.035, 0.025, (div_x + 0.025, -0.05, 0.92), mat_head_pad, rot=(0, math.pi/2, 0))
            hs_c2   = create_cyl(f"HS_C2_{i}", 0.035, 0.025, (div_x + 0.045, -0.05, 0.92), mat_head_pad, rot=(0, math.pi/2, 0))
            parts.extend([hook, hs_band, hs_c1, hs_c2])

    screens = [mat_screen_ub, mat_screen_opac, mat_screen_gale, mat_screen_res]

    # Build Each Official UB Research Workstation
    for i in range(STATION_COUNT):
        st_x = -TOTAL_WIDTH/2 + (i * STATION_WIDTH) + (STATION_WIDTH / 2)
        screen_mat = screens[i % len(screens)]

        # 1. ACADEMIC WIDESCREEN RESEARCH MONITOR (Facing North towards player)
        mon_base = create_box(f"Mon_Base_{i}",  (0.22, 0.16, 0.015), (st_x - 0.05, 0.15, 0.77), mat_metal)
        mon_neck = create_box(f"Mon_Neck_{i}",  (0.04, 0.03, 0.18),  (st_x - 0.05, 0.18, 0.86), mat_metal)
        mon_back = create_box(f"Mon_Back_{i}",  (0.56, 0.025, 0.35), (st_x - 0.05, 0.18, 0.98), mat_pc_case)
        # Screen facing player
        mon_disp = create_box(f"Mon_Screen_{i}",(0.52, 0.005, 0.31), (st_x - 0.05, 0.165, 0.98), screen_mat)
        parts.extend([mon_base, mon_neck, mon_back, mon_disp])

        # 2. SLIM DESKTOP WORKSTATION TOWER
        cpu_x = st_x + 0.30
        cpu_case = create_box(f"CPU_Case_{i}", (0.14, 0.36, 0.36), (cpu_x, 0.08, 0.94), mat_pc_case)
        badge    = create_box(f"UB_Badge_{i}", (0.01, 0.06, 0.06), (cpu_x - 0.072, 0.08, 0.98), mat_gold_trim)
        parts.extend([cpu_case, badge])

        # 3. UB STUDENT ID CARD SCANNER / LOGIN TERMINAL (Replaces commercial coin box!)
        scanner_b = create_box(f"Scanner_B_{i}", (0.12, 0.10, 0.06), (cpu_x, -0.16, 0.79), mat_id_scanner)
        slot      = create_box(f"ID_Slot_{i}",   (0.08, 0.01, 0.01), (cpu_x, -0.16, 0.825), mat_gold_trim)
        ready_led = create_box(f"Ready_LED_{i}", (0.015, 0.015, 0.01), (cpu_x - 0.04, -0.16, 0.825), mat_scanner_led)
        parts.extend([scanner_b, slot, ready_led])

        # 4. UB MAROON DESK MAT, KEYBOARD & OPTICAL MOUSE
        pad_y = -0.14
        pad   = create_box(f"Pad_{i}",  (0.56, 0.26, 0.005), (st_x - 0.05, pad_y, 0.765), mat_mousepad)
        kb_b  = create_box(f"KB_B_{i}", (0.34, 0.11, 0.015), (st_x - 0.12, pad_y, 0.775), mat_keyboard)
        mouse = create_box(f"Mse_{i}",  (0.06, 0.10, 0.025), (st_x + 0.14, pad_y, 0.780), mat_mouse)
        parts.extend([pad, kb_b, mouse])

        # 5. ERGONOMIC STUDENT LIBRARY STUDY CHAIR (UB Institutional Standard)
        ch_x = st_x - 0.05
        ch_y = -0.52

        # Padded Cushion Seat
        ch_seat = create_box(f"Seat_{i}", (0.42, 0.40, 0.045), (ch_x, ch_y, 0.44), mat_chair_seat)
        # Ergonomic Curved Backrest
        ch_back = create_box(f"Back_{i}", (0.40, 0.040, 0.38), (ch_x, ch_y - 0.18, 0.64), mat_chair_seat, rot=(-0.1, 0, 0))
        # Sturdy Tubular Metal Legs & Cross Bracing
        leg1 = create_cyl(f"Leg1_{i}", 0.016, 0.44, (ch_x - 0.18, ch_y - 0.16, 0.22), mat_chair_frame)
        leg2 = create_cyl(f"Leg2_{i}", 0.016, 0.44, (ch_x + 0.18, ch_y - 0.16, 0.22), mat_chair_frame)
        leg3 = create_cyl(f"Leg3_{i}", 0.016, 0.44, (ch_x - 0.18, ch_y + 0.16, 0.22), mat_chair_frame)
        leg4 = create_cyl(f"Leg4_{i}", 0.016, 0.44, (ch_x + 0.18, ch_y + 0.16, 0.22), mat_chair_frame)
        parts.extend([ch_seat, ch_back, leg1, leg2, leg3, leg4])

    # Join All Components into Single Mesh
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    final_mesh = bpy.context.active_object
    final_mesh.name = "UB_ELibrary_Workstations"

    # Save and Export
    bpy.ops.wm.save_as_mainfile(filepath=out_blend)
    bpy.ops.export_scene.gltf(
        filepath=out_glb,
        export_format='GLB'
    )
    print(f"🏛️ Exported official UB E-Library Workstations -> {out_glb}")

build_academic_terminals()
