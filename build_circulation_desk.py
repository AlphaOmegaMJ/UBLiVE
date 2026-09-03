import bpy
import mathutils
import math
import os

out_dir = "/Users/michaeljohnilagan/.gemini/antigravity/scratch/UBLiVE/assets/models"
out_blend = os.path.join(out_dir, "chief_circulation_desk.blend")
out_glb   = os.path.join(out_dir, "chief_circulation_desk.glb")

bpy.ops.wm.read_factory_settings(use_empty=True)

# ── Materials ────────────────────────────────────────────────────────────────
def make_mat(name, color, roughness=0.4, metallic=0.0, emission=(0,0,0)):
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

mat_mahogany   = make_mat("Desk_Mahogany",  (0.24, 0.10, 0.06), roughness=0.35)
mat_maroon     = make_mat("Desk_UBMaroon",  (0.48, 0.05, 0.11), roughness=0.30)
mat_marble     = make_mat("Desk_MarbleTop", (0.95, 0.94, 0.91), roughness=0.18)
mat_gold       = make_mat("Desk_BrassGold", (0.92, 0.72, 0.15), roughness=0.15, metallic=0.90)
mat_chrome     = make_mat("Desk_Chrome",    (0.90, 0.90, 0.92), roughness=0.10, metallic=0.95)
mat_matte_blk  = make_mat("Desk_MatteBlack",(0.08, 0.08, 0.09), roughness=0.60)
mat_mesh_chair = make_mat("Desk_MeshChair", (0.12, 0.13, 0.15), roughness=0.80)
mat_screen     = make_mat("Desk_ScreenILS", (0.10, 0.35, 0.65), roughness=0.10, emission=(0.3, 0.6, 1.0))
mat_green_led  = make_mat("Desk_GreenLED",  (0.10, 0.95, 0.20), roughness=0.20, emission=(0.2, 1.0, 0.3))
mat_paper      = make_mat("Desk_Paper",     (0.96, 0.95, 0.92), roughness=0.85)
mat_book_red   = make_mat("Desk_BookRed",   (0.55, 0.08, 0.12), roughness=0.40)
mat_book_blue  = make_mat("Desk_BookBlue",  (0.08, 0.18, 0.45), roughness=0.40)
mat_acrylic    = make_mat("Desk_Acrylic",   (0.85, 0.90, 0.95), roughness=0.10, metallic=0.1)

# Helpers
def box(name, size, loc, mat, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if mat: obj.data.materials.append(mat)
    return obj

def cyl(name, r, h, loc, mat, rot=(0,0,0), vertices=24):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, vertices=vertices, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    if mat: obj.data.materials.append(mat)
    return obj

# ── 1. GRAND L-SHAPED COUNTER STRUCTURE (Right-Hand Return Wing) ───────────
# Main Front Counter: 3.40m wide, 1.08m high, 0.85m deep
# Center of Front Counter: (0, 0, 0)
# Return Wing: on the RIGHT (X = +1.26), extending backward along +Y (0 to 1.80)

# Base Toe-Kick (Recessed black base)
box("ToeKick_Main", (3.20, 0.70, 0.10), (0.0, 0.0, 0.05), mat_matte_blk)
box("ToeKick_Wing", (0.70, 1.50, 0.10), (1.25, 0.90, 0.05), mat_matte_blk)

# Gold Kickplate Trim
box("KickTrim_Main", (3.24, 0.02, 0.03), (0.0, -0.36, 0.11), mat_gold)
box("KickTrim_Side", (0.02, 1.54, 0.03), (1.62, 0.90, 0.11), mat_gold)

# Main Body (Rich Mahogany & Maroon Inset Panels)
box("Body_Main", (3.30, 0.78, 0.88), (0.0, 0.0, 0.54), mat_mahogany)
box("Body_Wing", (0.78, 1.70, 0.88), (1.26, 0.85, 0.54), mat_mahogany)

# Front Raised Transaction Baffle / Privacy Screen (Facing Visitors at -Y)
box("Baffle_Front", (3.34, 0.06, 0.32), (0.0, -0.40, 1.08), mat_maroon)
box("Baffle_GoldTrim_T", (3.36, 0.02, 0.02), (0.0, -0.435, 1.23), mat_gold)
box("Baffle_GoldTrim_B", (3.36, 0.02, 0.02), (0.0, -0.435, 0.93), mat_gold)

# Side Baffle on Return Wing outer face (+X)
box("Baffle_Side", (0.06, 1.74, 0.32), (1.64, 0.85, 1.08), mat_maroon)
box("Baffle_Side_GoldT", (0.02, 1.76, 0.02), (1.675, 0.85, 1.23), mat_gold)
box("Baffle_Side_GoldB", (0.02, 1.76, 0.02), (1.675, 0.85, 0.93), mat_gold)

# Vertical Architectural Fluting Grooves on Front
for i in range(-5, 6):
    fx = i * 0.28
    box(f"Flute_{i}", (0.04, 0.025, 0.70), (fx, -0.40, 0.54), mat_maroon)
    box(f"FluteGold_{i}", (0.015, 0.028, 0.66), (fx, -0.40, 0.54), mat_gold)

# Heavy Beveled Polished Marble Countertops
# 1. Main Staff Work Surface (Y = 0.98m high)
box("Marble_StaffMain", (3.42, 0.84, 0.05), (0.0, 0.02, 0.98), mat_marble)
box("Marble_StaffWing", (0.84, 1.76, 0.05), (1.26, 0.88, 0.98), mat_marble)

# 2. Upper Customer Transaction Ledge (Y = 1.24m high)
box("Marble_UpperLedge", (3.46, 0.30, 0.05), (0.0, -0.30, 1.25), mat_marble)
box("Marble_UpperSide",  (0.30, 1.76, 0.05), (1.54, 0.88, 1.25), mat_marble)

# ── 2. CIRCULATION TERMINAL (UB OPAC ILS WORKSTATION) ────────────────────────
# Positioned at X = -0.55, Y = 0.05, Z = 1.01
cyl("PC_Base", 0.12, 0.015, (-0.55, 0.05, 1.015), mat_matte_blk)
cyl("PC_Pillar", 0.025, 0.28, (-0.55, 0.08, 1.15), mat_chrome)
box("PC_VesaMount", (0.08, 0.03, 0.08), (-0.55, 0.07, 1.26), mat_matte_blk)

# 27" Widescreen Monitor
box("PC_Frame", (0.62, 0.03, 0.38), (-0.55, 0.03, 1.28), mat_matte_blk, rot=(math.radians(-8), 0, 0))
box("PC_Screen", (0.58, 0.005, 0.34), (-0.55, 0.012, 1.28), mat_screen, rot=(math.radians(-8), 0, 0))

# Keyboard & Optical Mouse on UB Maroon Leather Desk Blotter
box("Desk_Blotter", (0.85, 0.45, 0.008), (-0.55, 0.28, 1.01), mat_maroon)
box("Desk_Blotter_Trim", (0.87, 0.47, 0.004), (-0.55, 0.28, 1.006), mat_gold)
box("Keyboard", (0.44, 0.14, 0.015), (-0.55, 0.24, 1.02), mat_matte_blk)
box("Mouse", (0.065, 0.11, 0.025), (-0.25, 0.24, 1.02), mat_matte_blk)

# Barcode / Book Card Scanner on Flexible Gooseneck Stand
cyl("Scanner_Base", 0.05, 0.015, (-0.95, 0.10, 1.015), mat_matte_blk)
cyl("Scanner_Neck", 0.010, 0.18, (-0.95, 0.08, 1.10), mat_chrome, rot=(math.radians(15), 0, 0))
box("Scanner_Head", (0.05, 0.10, 0.05), (-0.95, 0.04, 1.20), mat_matte_blk, rot=(math.radians(-25), 0, 0))
box("Scanner_Laser", (0.04, 0.01, 0.03), (-0.95, -0.01, 1.19), mat_green_led, rot=(math.radians(-25), 0, 0))

# ── 3. STUDENT ID / RFID TAP SCANNER ─────────────────────────────────────────
box("ID_Reader_Base", (0.16, 0.12, 0.025), (-0.25, -0.28, 1.285), mat_matte_blk)
box("ID_Reader_Pad",  (0.12, 0.09, 0.008), (-0.25, -0.28, 1.30), mat_maroon)
cyl("ID_Reader_LED",  0.008, 0.01, (-0.25, -0.32, 1.30), mat_green_led)

# ── 4. CHIEF LIBRARIAN ACRYLIC EXECUTIVE NAMEPLATE ───────────────────────────
box("Nameplate_Base", (0.42, 0.08, 0.02), (0.45, -0.28, 1.285), mat_gold)
box("Nameplate_Glass",(0.40, 0.01, 0.08), (0.45, -0.28, 1.33), mat_acrylic, rot=(math.radians(10), 0, 0))

# ── 5. SERVICE DESK CALL BELL ────────────────────────────────────────────────
cyl("Bell_Base",   0.052, 0.012, (0.05, -0.28, 1.282), mat_matte_blk)
cyl("Bell_Dome",   0.045, 0.032, (0.05, -0.28, 1.30), mat_gold)
cyl("Bell_Plunger",0.008, 0.020, (0.05, -0.28, 1.325), mat_chrome)

# ── 6. IN/OUT DOCUMENT TRAYS, BOOK STACK & STAMP ACCESSORIES (On Right Wing) ─
# 2-Tier Document Trays on Right Wing
box("Tray_Base", (0.26, 0.36, 0.04), (1.25, 0.55, 1.025), mat_matte_blk)
box("Tray_Top",  (0.26, 0.36, 0.04), (1.25, 0.55, 1.14), mat_matte_blk)
box("Tray_Papers_1", (0.22, 0.30, 0.02), (1.25, 0.55, 1.04), mat_paper)
box("Tray_Papers_2", (0.22, 0.30, 0.015),(1.25, 0.55, 1.155), mat_paper)

# Stacks of Hardcover Reference Books
box("Book_1", (0.20, 0.28, 0.045), (1.25, 1.10, 1.03), mat_book_red)
box("Book_1_Pages", (0.18, 0.26, 0.040), (1.24, 1.10, 1.03), mat_paper)
box("Book_2", (0.19, 0.26, 0.040), (1.25, 1.10, 1.07), mat_book_blue, rot=(0, 0, math.radians(6)))
box("Book_2_Pages", (0.17, 0.24, 0.035), (1.24, 1.10, 1.07), mat_paper, rot=(0, 0, math.radians(6)))
box("Book_3", (0.18, 0.24, 0.035), (1.25, 1.10, 1.105), mat_gold, rot=(0, 0, math.radians(-4)))

# Date-Due Stamp & Ink Pad
box("InkPad", (0.10, 0.07, 0.018), (0.15, 0.15, 1.015), mat_book_blue)
cyl("Stamp_Handle", 0.015, 0.065, (0.05, 0.15, 1.045), mat_mahogany)
box("Stamp_Head", (0.045, 0.035, 0.015), (0.05, 0.15, 1.015), mat_matte_blk)

# Pen Cup with Ballpens
cyl("PenCup", 0.035, 0.09, (-0.08, 0.15, 1.05), mat_gold)
cyl("Pen_1", 0.005, 0.14, (-0.075, 0.145, 1.09), mat_book_blue, rot=(math.radians(10), math.radians(8), 0))
cyl("Pen_2", 0.005, 0.14, (-0.085, 0.155, 1.09), mat_book_red,  rot=(math.radians(-8), math.radians(12), 0))

# ── 7. EXECUTIVE ERGONOMIC MESH CHAIR (Tucked Behind Counter) ───────────────
cyl("Chair_Base_Hub", 0.05, 0.06, (-0.55, 0.70, 0.10), mat_chrome)
for a in range(5):
    ang = a * (2 * math.pi / 5)
    cx = -0.55 + math.cos(ang) * 0.28
    cy = 0.70 + math.sin(ang) * 0.28
    box(f"Chair_Leg_{a}", (0.04, 0.28, 0.03), ((-0.55 + cx)/2, (0.70 + cy)/2, 0.09), mat_chrome, rot=(0, 0, ang))
    cyl(f"Chair_Wheel_{a}", 0.025, 0.03, (cx, cy, 0.03), mat_matte_blk, rot=(0, math.radians(90), 0))

cyl("Chair_Piston", 0.025, 0.35, (-0.55, 0.70, 0.28), mat_chrome)
box("Chair_Seat", (0.50, 0.48, 0.08), (-0.55, 0.70, 0.48), mat_mesh_chair)
box("Chair_Lumbar",   (0.44, 0.06, 0.12), (-0.55, 0.92, 0.62), mat_matte_blk)
box("Chair_Backrest", (0.46, 0.04, 0.48), (-0.55, 0.94, 0.78), mat_mesh_chair, rot=(math.radians(-5), 0, 0))
box("Chair_Headrest", (0.28, 0.05, 0.12), (-0.55, 0.97, 1.08), mat_mesh_chair, rot=(math.radians(-10), 0, 0))
box("Chair_Arm_L", (0.08, 0.26, 0.03), (-0.82, 0.72, 0.68), mat_matte_blk)
box("Chair_Arm_R", (0.08, 0.26, 0.03), (-0.28, 0.72, 0.68), mat_matte_blk)
cyl("Chair_Arm_Stem_L", 0.018, 0.18, (-0.82, 0.72, 0.58), mat_chrome)
cyl("Chair_Arm_Stem_R", 0.018, 0.18, (-0.28, 0.72, 0.58), mat_chrome)

# ── 8. JOIN INTO SINGLE HIGH-PERFORMANCE MESH ────────────────────────────────
bpy.ops.object.select_all(action='SELECT')
bpy.context.view_layer.objects.active = bpy.data.objects["Body_Main"]
bpy.ops.object.join()
final_obj = bpy.context.active_object
final_obj.name = "ChiefCirculationDesk"

bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
final_obj.location = (0, 0, 0)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

bpy.ops.wm.save_as_mainfile(filepath=out_blend)
bpy.ops.export_scene.gltf(
    filepath=out_glb,
    export_format='GLB'
)

print(f"✨ Successfully exported Correct L-Shaped Grand Circulation Desk: {out_glb}")
