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

def build_cyber_station():
    bpy.ops.wm.read_factory_settings(use_empty=True)

    # 1. Authentic Materials
    mat_wood       = make_mat("Desk_Formica",    (0.40, 0.25, 0.16), roughness=0.35)
    mat_divider    = make_mat("Divider_Wood",    (0.52, 0.32, 0.20), roughness=0.45)
    mat_metal      = make_mat("Metal_Steel",     (0.08, 0.08, 0.09), roughness=0.25, metallic=0.9)
    mat_pc_case    = make_mat("PC_Case_Black",   (0.08, 0.08, 0.10), roughness=0.2, metallic=0.7)
    mat_pc_glass   = make_mat("PC_Glass_Tint",   (0.04, 0.06, 0.10), roughness=0.05, metallic=0.2)
    
    # Glowing RGB Lights & Wallpapers
    mat_rgb_blue   = make_mat("RGB_Cyan",        (0.05, 0.85, 1.00), roughness=0.1, emission=(0.3, 2.0, 3.0))
    mat_rgb_red    = make_mat("RGB_Magenta",     (1.00, 0.05, 0.50), roughness=0.1, emission=(3.0, 0.2, 1.0))
    mat_rgb_gold   = make_mat("RGB_Gold",        (1.00, 0.75, 0.05), roughness=0.1, emission=(2.5, 1.5, 0.2))
    mat_rgb_green  = make_mat("RGB_Lime",        (0.15, 1.00, 0.25), roughness=0.1, emission=(0.3, 3.0, 0.5))

    mat_screen_ub  = make_mat("Screen_UBPortal", (0.55, 0.06, 0.14), roughness=0.1, emission=(1.8, 0.3, 0.5))
    mat_screen_win = make_mat("Screen_Windows",  (0.12, 0.55, 1.00), roughness=0.1, emission=(0.5, 1.5, 2.8))
    mat_screen_gm  = make_mat("Screen_GameLAN",  (0.95, 0.18, 0.12), roughness=0.1, emission=(2.8, 0.4, 0.3))
    mat_screen_op  = make_mat("Screen_OPAC",     (0.12, 0.85, 0.60), roughness=0.1, emission=(0.3, 2.2, 1.5))

    mat_keyboard   = make_mat("KB_Keys",         (0.14, 0.14, 0.16), roughness=0.5)
    mat_kb_rgb     = make_mat("KB_Backlight",    (0.00, 0.90, 1.00), roughness=0.1, emission=(0.0, 1.5, 2.2))
    mat_mousepad   = make_mat("Desk_Mat",        (0.04, 0.04, 0.06), roughness=0.8)
    mat_mouse_rgb  = make_mat("Mouse_LED",       (1.00, 0.10, 0.35), roughness=0.1, emission=(2.2, 0.2, 0.6))

    # Authentic Philippine Red Monobloc Chair (Uratex style)
    mat_monobloc   = make_mat("Uratex_Red",      (0.78, 0.08, 0.10), roughness=0.35)
    mat_headset    = make_mat("Gaming_Headset",  (0.85, 0.12, 0.15), roughness=0.3)
    mat_head_pad   = make_mat("Headset_Foam",    (0.05, 0.05, 0.05), roughness=0.9)
    mat_pisonet    = make_mat("Pisonet_Yellow",  (0.90, 0.75, 0.15), roughness=0.3)
    mat_timer_led  = make_mat("Timer_Digit7",    (1.00, 0.05, 0.05), roughness=0.0, emission=(4.0, 0.1, 0.1))

    parts = []

    STATION_COUNT = 4
    STATION_WIDTH = 0.90 # 90cm cubicle width
    TOTAL_WIDTH   = STATION_COUNT * STATION_WIDTH

    # Main Counter Top (Positioned at height 0.74m)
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

        # Headset Hook & Hanging Headset on interior dividers
        if 0 < i < STATION_COUNT:
            hook = create_box(f"Hook_{i}", (0.02, 0.06, 0.02), (div_x + 0.02, -0.05, 1.06), mat_metal)
            hs_band = create_cyl(f"HS_Band_{i}", 0.065, 0.02, (div_x + 0.035, -0.05, 0.98), mat_headset, rot=(0, math.pi/2, 0))
            hs_c1   = create_cyl(f"HS_C1_{i}", 0.035, 0.025, (div_x + 0.025, -0.05, 0.92), mat_head_pad, rot=(0, math.pi/2, 0))
            hs_c2   = create_cyl(f"HS_C2_{i}", 0.035, 0.025, (div_x + 0.045, -0.05, 0.92), mat_head_pad, rot=(0, math.pi/2, 0))
            parts.extend([hook, hs_band, hs_c1, hs_c2])

    screens = [mat_screen_ub, mat_screen_win, mat_screen_gm, mat_screen_op]
    rgb_lights = [mat_rgb_blue, mat_rgb_red, mat_rgb_gold, mat_rgb_green]

    # Build Each PC Station
    for i in range(STATION_COUNT):
        st_x = -TOTAL_WIDTH/2 + (i * STATION_WIDTH) + (STATION_WIDTH / 2)
        screen_mat = screens[i % len(screens)]
        rgb_mat    = rgb_lights[i % len(rgb_lights)]

        # 1. WIDESCREEN GAMING MONITOR (Facing -Y towards the player!)
        mon_base = create_box(f"Mon_Base_{i}",  (0.22, 0.16, 0.015), (st_x - 0.05, 0.15, 0.77), mat_metal)
        mon_neck = create_box(f"Mon_Neck_{i}",  (0.04, 0.03, 0.18),  (st_x - 0.05, 0.18, 0.86), mat_metal)
        mon_back = create_box(f"Mon_Back_{i}",  (0.56, 0.025, 0.35), (st_x - 0.05, 0.18, 0.98), mat_pc_case)
        # Front screen facing player (-Y)
        mon_disp = create_box(f"Mon_Screen_{i}",(0.52, 0.005, 0.31), (st_x - 0.05, 0.165, 0.98), screen_mat)
        parts.extend([mon_base, mon_neck, mon_back, mon_disp])

        # 2. RGB DESKTOP TOWER (Tempered Glass Side Panel + Glowing Fans)
        cpu_x = st_x + 0.30
        cpu_case = create_box(f"CPU_Case_{i}", (0.16, 0.36, 0.38), (cpu_x, 0.08, 0.95), mat_pc_case)
        cpu_side = create_box(f"CPU_Side_{i}", (0.005, 0.32, 0.34), (cpu_x - 0.082, 0.08, 0.95), mat_pc_glass)
        cpu_rgb  = create_box(f"CPU_RGB_{i}",  (0.010, 0.28, 0.02),  (cpu_x - 0.078, 0.08, 0.98), rgb_mat)
        fan_f    = create_cyl(f"CPU_Fan_{i}", 0.045, 0.01, (cpu_x - 0.078, 0.16, 0.88), rgb_mat, rot=(0, math.pi/2, 0))
        parts.extend([cpu_case, cpu_side, cpu_rgb, fan_f])

        # 3. PISONET COIN TIMER BOX (Coin Slot & Red 7-Segment LED)
        timer_b = create_box(f"Timer_B_{i}", (0.12, 0.10, 0.15), (cpu_x, -0.16, 0.84), mat_pisonet)
        coin_s  = create_box(f"Coin_S_{i}", (0.01, 0.03, 0.01), (cpu_x - 0.061, -0.16, 0.88), mat_metal)
        timer_l = create_box(f"Timer_L_{i}",(0.01, 0.06, 0.025),(cpu_x - 0.061, -0.16, 0.82), mat_timer_led)
        parts.extend([timer_b, coin_s, timer_l])

        # 4. GAMING MOUSEPAD, RGB KEYBOARD & OPTICAL MOUSE
        pad_y = -0.14
        pad   = create_box(f"Pad_{i}",  (0.56, 0.26, 0.005), (st_x - 0.05, pad_y, 0.765), mat_mousepad)
        kb_b  = create_box(f"KB_B_{i}", (0.34, 0.11, 0.015), (st_x - 0.12, pad_y, 0.775), mat_keyboard)
        kb_l  = create_box(f"KB_L_{i}", (0.32, 0.09, 0.005), (st_x - 0.12, pad_y, 0.785), mat_kb_rgb)
        mouse = create_box(f"Mse_{i}",  (0.06, 0.10, 0.025), (st_x + 0.14, pad_y, 0.780), mat_pc_case)
        m_led = create_box(f"ML_{i}",   (0.02, 0.04, 0.010), (st_x + 0.14, pad_y, 0.795), mat_mouse_rgb)
        parts.extend([pad, kb_b, kb_l, mouse, m_led])

        # 5. AUTHENTIC PHILIPPINE RED URATEX MONOBLOC CHAIR
        ch_x = st_x - 0.05
        ch_y = -0.52

        # Seat (Contoured curved edge)
        ch_seat = create_box(f"Seat_{i}", (0.42, 0.40, 0.035), (ch_x, ch_y, 0.44), mat_monobloc)
        # Curved Backrest with ventilation slots
        ch_back = create_box(f"Back_{i}", (0.40, 0.035, 0.38), (ch_x, ch_y - 0.18, 0.64), mat_monobloc, rot=(-0.1, 0, 0))
        # Armrests
        arm_l   = create_box(f"ArmL_{i}", (0.035, 0.30, 0.03),  (ch_x - 0.20, ch_y - 0.05, 0.58), mat_monobloc)
        arm_r   = create_box(f"ArmR_{i}", (0.035, 0.30, 0.03),  (ch_x + 0.20, ch_y - 0.05, 0.58), mat_monobloc)
        # Tapered Angled Legs
        leg1 = create_cyl(f"Leg1_{i}", 0.018, 0.44, (ch_x - 0.18, ch_y - 0.16, 0.22), mat_monobloc, rot=(-0.08,  0.08, 0))
        leg2 = create_cyl(f"Leg2_{i}", 0.018, 0.44, (ch_x + 0.18, ch_y - 0.16, 0.22), mat_monobloc, rot=(-0.08, -0.08, 0))
        leg3 = create_cyl(f"Leg3_{i}", 0.018, 0.44, (ch_x - 0.18, ch_y + 0.16, 0.22), mat_monobloc, rot=( 0.08,  0.08, 0))
        leg4 = create_cyl(f"Leg4_{i}", 0.018, 0.44, (ch_x + 0.18, ch_y + 0.16, 0.22), mat_monobloc, rot=( 0.08, -0.08, 0))
        parts.extend([ch_seat, ch_back, arm_l, arm_r, leg1, leg2, leg3, leg4])

    # Join All Components into a Single Unified High-Performance Mesh
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    final_mesh = bpy.context.active_object
    final_mesh.name = "Philippine_Cyber_Station_Row"

    # Save and Export
    bpy.ops.wm.save_as_mainfile(filepath=out_blend)
    bpy.ops.export_scene.gltf(
        filepath=out_glb,
        export_format='GLB'
    )
    print(f"🇵🇭 Exported clean high-detail Philippine Cyber Station -> {out_glb}")

build_cyber_station()
