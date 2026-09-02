import bpy
import math
import os

models_dir = "/Users/michaeljohnilagan/.gemini/antigravity/scratch/UBLiVE/assets/models"
out_cyber_glb = os.path.join(models_dir, "cyber_station_v2.glb")
out_round_glb = os.path.join(models_dir, "round_table_set.glb")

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

def create_cyl(name, r, h, loc, mat, rot=(0,0,0), vertices=24):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=vertices, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if mat:
        obj.data.materials.append(mat)
    return obj

def add_monobloc_chair(parts, prefix, loc, rot_z, mat_monobloc):
    """Generates an authentic Philippine monobloc chair at loc (x,y,z) with rotation rot_z"""
    ch_x, ch_y, ch_z = loc
    cos_r = math.cos(rot_z)
    sin_r = math.sin(rot_z)

    def rot_pt(lx, ly, lz):
        rx = ch_x + lx * cos_r - ly * sin_r
        ry = ch_y + lx * sin_r + ly * cos_r
        rz = ch_z + lz
        return (rx, ry, rz)

    # 1. Seat (Contoured curved front)
    seat = create_box(f"{prefix}_Seat", (0.42, 0.40, 0.035), rot_pt(0, 0, 0.44), mat_monobloc, rot=(0, 0, rot_z))
    # 2. Ergonomic Curved Backrest
    back = create_box(f"{prefix}_Back", (0.40, 0.035, 0.38), rot_pt(0, -0.18, 0.64), mat_monobloc, rot=(-0.10 * cos_r, -0.10 * sin_r, rot_z))
    # 3. Ventilation slots (decorative detail)
    slot1 = create_box(f"{prefix}_Slot1", (0.05, 0.045, 0.18), rot_pt(-0.10, -0.18, 0.64), mat_monobloc, rot=(0, 0, rot_z))
    slot2 = create_box(f"{prefix}_Slot2", (0.05, 0.045, 0.18), rot_pt( 0.10, -0.18, 0.64), mat_monobloc, rot=(0, 0, rot_z))
    # 4. Integrated Armrests
    arm_l = create_box(f"{prefix}_ArmL", (0.035, 0.30, 0.035), rot_pt(-0.20, -0.05, 0.57), mat_monobloc, rot=(0, 0, rot_z))
    arm_r = create_box(f"{prefix}_ArmR", (0.035, 0.30, 0.035), rot_pt( 0.20, -0.05, 0.57), mat_monobloc, rot=(0, 0, rot_z))
    # 5. Four Tapered Angled Legs
    leg1 = create_cyl(f"{prefix}_Leg1", 0.018, 0.44, rot_pt(-0.17, -0.16, 0.22), mat_monobloc, rot=(-0.08,  0.08, rot_z))
    leg2 = create_cyl(f"{prefix}_Leg2", 0.018, 0.44, rot_pt( 0.17, -0.16, 0.22), mat_monobloc, rot=(-0.08, -0.08, rot_z))
    leg3 = create_cyl(f"{prefix}_Leg3", 0.018, 0.44, rot_pt(-0.17,  0.16, 0.22), mat_monobloc, rot=( 0.08,  0.08, rot_z))
    leg4 = create_cyl(f"{prefix}_Leg4", 0.018, 0.44, rot_pt( 0.17,  0.16, 0.22), mat_monobloc, rot=( 0.08, -0.08, rot_z))

    parts.extend([seat, back, slot1, slot2, arm_l, arm_r, leg1, leg2, leg3, leg4])

# ─── BUILD 1: COMPUTER STATIONS WITH MONOBLOC CHAIRS ───────────────────────────
def build_cyber_station():
    bpy.ops.wm.read_factory_settings(use_empty=True)

    mat_wood       = make_mat("Desk_Formica",    (0.40, 0.25, 0.16), roughness=0.35)
    mat_divider    = make_mat("Divider_Wood",    (0.52, 0.32, 0.20), roughness=0.45)
    mat_metal      = make_mat("Metal_Steel",     (0.08, 0.08, 0.09), roughness=0.25, metallic=0.9)
    mat_pc_case    = make_mat("PC_Case_Black",   (0.08, 0.08, 0.10), roughness=0.2, metallic=0.7)
    
    mat_screen_ub   = make_mat("Screen_UBPortal", (0.50, 0.06, 0.12), roughness=0.1, emission=(1.8, 0.3, 0.4))
    mat_screen_opac = make_mat("Screen_OPAC",     (0.08, 0.40, 0.85), roughness=0.1, emission=(0.3, 1.2, 2.4))
    mat_screen_gale = make_mat("Screen_GaleDB",   (0.10, 0.70, 0.50), roughness=0.1, emission=(0.3, 2.0, 1.4))
    mat_screen_res  = make_mat("Screen_Research", (0.20, 0.30, 0.60), roughness=0.1, emission=(0.5, 0.9, 1.8))

    mat_keyboard   = make_mat("KB_Keys",         (0.14, 0.14, 0.16), roughness=0.5)
    mat_mousepad   = make_mat("UB_Desk_Mat",     (0.45, 0.06, 0.10), roughness=0.7)
    mat_mouse      = make_mat("Mouse_Opt",       (0.12, 0.12, 0.14), roughness=0.3)
    mat_id_scanner = make_mat("UB_ID_Scanner",   (0.12, 0.14, 0.18), roughness=0.3, metallic=0.5)
    mat_scanner_led= make_mat("Scanner_LED_Green",(0.10, 1.00, 0.20), roughness=0.0, emission=(0.2, 3.0, 0.4))
    mat_gold_trim  = make_mat("UB_Gold_Trim",    (0.92, 0.72, 0.15), roughness=0.2, metallic=0.85)

    # Authentic Philippine Red Monobloc Chair
    mat_monobloc   = make_mat("Monobloc_Red",    (0.78, 0.10, 0.12), roughness=0.35)
    mat_headset    = make_mat("Audio_Headset",   (0.20, 0.20, 0.22), roughness=0.4)
    mat_head_pad   = make_mat("Headset_Foam",    (0.05, 0.05, 0.05), roughness=0.9)

    parts = []
    STATION_COUNT = 4
    STATION_WIDTH = 0.90
    TOTAL_WIDTH   = STATION_COUNT * STATION_WIDTH

    # Main Counter Top
    table_top = create_box("Desk_Top", (TOTAL_WIDTH, 0.75, 0.04), (0, 0.0, 0.74), mat_wood)
    parts.append(table_top)

    # Sturdy Metal Frame
    for leg_x in [-TOTAL_WIDTH/2 + 0.04, -TOTAL_WIDTH/6, TOTAL_WIDTH/6, TOTAL_WIDTH/2 - 0.04]:
        leg_f = create_box(f"Leg_F_{leg_x}", (0.04, 0.04, 0.72), (leg_x, -0.32, 0.36), mat_metal)
        leg_b = create_box(f"Leg_B_{leg_x}", (0.04, 0.04, 0.72), (leg_x,  0.32, 0.36), mat_metal)
        cross = create_box(f"Cross_{leg_x}", (0.04, 0.60, 0.04), (leg_x,  0.00, 0.08), mat_metal)
        parts.extend([leg_f, leg_b, cross])

    foot_beam = create_box("Foot_Beam", (TOTAL_WIDTH, 0.04, 0.04), (0, 0.15, 0.08), mat_metal)
    parts.append(foot_beam)

    # Privacy Dividers
    for i in range(STATION_COUNT + 1):
        div_x = -TOTAL_WIDTH/2 + (i * STATION_WIDTH)
        div = create_box(f"Divider_{i}", (0.03, 0.75, 0.48), (div_x, 0.0, 0.96), mat_divider)
        parts.append(div)
        if 0 < i < STATION_COUNT:
            hook = create_box(f"Hook_{i}", (0.02, 0.06, 0.02), (div_x + 0.02, -0.05, 1.06), mat_metal)
            hs_band = create_cyl(f"HS_Band_{i}", 0.065, 0.02, (div_x + 0.035, -0.05, 0.98), mat_headset, rot=(0, math.pi/2, 0))
            hs_c1   = create_cyl(f"HS_C1_{i}", 0.035, 0.025, (div_x + 0.025, -0.05, 0.92), mat_head_pad, rot=(0, math.pi/2, 0))
            hs_c2   = create_cyl(f"HS_C2_{i}", 0.035, 0.025, (div_x + 0.045, -0.05, 0.92), mat_head_pad, rot=(0, math.pi/2, 0))
            parts.extend([hook, hs_band, hs_c1, hs_c2])

    screens = [mat_screen_ub, mat_screen_opac, mat_screen_gale, mat_screen_res]

    for i in range(STATION_COUNT):
        st_x = -TOTAL_WIDTH/2 + (i * STATION_WIDTH) + (STATION_WIDTH / 2)
        screen_mat = screens[i % len(screens)]

        mon_base = create_box(f"Mon_Base_{i}",  (0.22, 0.16, 0.015), (st_x - 0.05, 0.15, 0.77), mat_metal)
        mon_neck = create_box(f"Mon_Neck_{i}",  (0.04, 0.03, 0.18),  (st_x - 0.05, 0.18, 0.86), mat_metal)
        mon_back = create_box(f"Mon_Back_{i}",  (0.56, 0.025, 0.35), (st_x - 0.05, 0.18, 0.98), mat_pc_case)
        mon_disp = create_box(f"Mon_Screen_{i}",(0.52, 0.005, 0.31), (st_x - 0.05, 0.165, 0.98), screen_mat)
        parts.extend([mon_base, mon_neck, mon_back, mon_disp])

        cpu_x = st_x + 0.30
        cpu_case = create_box(f"CPU_Case_{i}", (0.14, 0.36, 0.36), (cpu_x, 0.08, 0.94), mat_pc_case)
        badge    = create_box(f"UB_Badge_{i}", (0.01, 0.06, 0.06), (cpu_x - 0.072, 0.08, 0.98), mat_gold_trim)
        scanner_b = create_box(f"Scanner_B_{i}", (0.12, 0.10, 0.06), (cpu_x, -0.16, 0.79), mat_id_scanner)
        slot      = create_box(f"ID_Slot_{i}",   (0.08, 0.01, 0.01), (cpu_x, -0.16, 0.825), mat_gold_trim)
        ready_led = create_box(f"Ready_LED_{i}", (0.015, 0.015, 0.01), (cpu_x - 0.04, -0.16, 0.825), mat_scanner_led)
        parts.extend([cpu_case, badge, scanner_b, slot, ready_led])

        pad_y = -0.14
        pad   = create_box(f"Pad_{i}",  (0.56, 0.26, 0.005), (st_x - 0.05, pad_y, 0.765), mat_mousepad)
        kb_b  = create_box(f"KB_B_{i}", (0.34, 0.11, 0.015), (st_x - 0.12, pad_y, 0.775), mat_keyboard)
        mouse = create_box(f"Mse_{i}",  (0.06, 0.10, 0.025), (st_x + 0.14, pad_y, 0.780), mat_mouse)
        parts.extend([pad, kb_b, mouse])

        # Add Authentic Philippine Red Monobloc Chair
        add_monobloc_chair(parts, f"DeskCh_{i}", (st_x - 0.05, -0.52, 0), 0, mat_monobloc)

    bpy.ops.object.select_all(action='DESELECT')
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    final_mesh = bpy.context.active_object
    final_mesh.name = "UB_ELibrary_Workstations"

    bpy.ops.export_scene.gltf(filepath=out_cyber_glb, export_format='GLB')
    print(f"🏛️ Exported UB Workstations with Monobloc Chairs -> {out_cyber_glb}")

# ─── BUILD 2: ROUND DISCUSSION TABLE WITH 4 MONOBLOC CHAIRS ────────────────────
def build_round_table_set():
    bpy.ops.wm.read_factory_settings(use_empty=True)

    mat_table_top  = make_mat("Round_Wood_Top",  (0.85, 0.82, 0.76), roughness=0.35) # Light Maple/Oak Laminate
    mat_table_edge = make_mat("Round_Wood_Edge", (0.50, 0.06, 0.12), roughness=0.40) # UB Maroon Edge Trim
    mat_pedestal   = make_mat("Steel_Pedestal",   (0.10, 0.10, 0.12), roughness=0.25, metallic=0.9)
    mat_monobloc   = make_mat("Monobloc_Red",     (0.78, 0.10, 0.12), roughness=0.35) # Red Monobloc
    mat_book_c     = make_mat("Book_Cover_Navy",  (0.08, 0.18, 0.45), roughness=0.4)
    mat_book_p     = make_mat("Book_Paper_White", (0.95, 0.94, 0.92), roughness=0.8)

    parts = []

    # 1. Round Table Top (Diameter = 1.30m, Radius = 0.65m, Height = 0.74m)
    table_top  = create_cyl("Round_Top", 0.65, 0.04, (0, 0, 0.74), mat_table_top, vertices=32)
    table_edge = create_cyl("Round_Edge", 0.655, 0.015, (0, 0, 0.74), mat_table_edge, vertices=32)
    parts.extend([table_top, table_edge])

    # 2. Sturdy Pedestal Base
    base_plate = create_cyl("Pedestal_Base", 0.32, 0.025, (0, 0, 0.0125), mat_pedestal, vertices=24)
    column     = create_cyl("Pedestal_Col",  0.05, 0.70,  (0, 0, 0.37),   mat_pedestal, vertices=16)
    top_spider = create_box("Pedestal_Top",  (0.40, 0.40, 0.02), (0, 0, 0.71), mat_pedestal)
    parts.extend([base_plate, column, top_spider])

    # 3. Center Study Props (Open Book + Research Notebook)
    book = create_box("Center_Book", (0.24, 0.32, 0.025), (0.05, 0.02, 0.77), mat_book_c)
    pages= create_box("Center_Pages",(0.22, 0.30, 0.022), (0.05, 0.02, 0.772), mat_book_p)
    parts.extend([book, pages])

    # 4. Four Monobloc Chairs arranged symmetrically facing the center table
    # Angles: 0 (South), Math.PI/2 (East), Math.PI (North), 3*Math.PI/2 (West)
    RADIUS = 0.60
    chair_positions = [
        ("Ch_S", ( 0,        -RADIUS, 0), 0),               # South chair facing North
        ("Ch_N", ( 0,         RADIUS, 0), math.pi),         # North chair facing South
        ("Ch_E", ( RADIUS,   0,       0), math.pi / 2),     # East chair facing West
        ("Ch_W", (-RADIUS,   0,       0), -math.pi / 2),    # West chair facing East
    ]

    for name, loc, rot_z in chair_positions:
        add_monobloc_chair(parts, name, loc, rot_z, mat_monobloc)

    bpy.ops.object.select_all(action='DESELECT')
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    final_table = bpy.context.active_object
    final_table.name = "UB_Round_Table_Monobloc_Set"

    bpy.ops.export_scene.gltf(filepath=out_round_glb, export_format='GLB')
    print(f"🪑 Exported UB Round Table Set with 4 Monobloc Chairs -> {out_round_glb}")

build_cyber_station()
build_round_table_set()
