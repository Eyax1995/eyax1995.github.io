"""
Blender 4.0 Python (bpy) Script — Eyad Al-Mughira 3D Stylized Executive Character
Generates:
  - assets/models/eyad.glb   (glTF 2.0 binary with PBR materials & articulated hierarchy for Three.js)
  - assets/models/eyad.blend (native Blender 4.0 source file)

Run headless:
  blender --background --python scripts/build_eyad_blender.py
"""

import math
import os
import random
import bpy
import bmesh
from mathutils import Vector, Euler

OUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "assets", "models"))
os.makedirs(OUT_DIR, exist_ok=True)
GLB_PATH = os.path.join(OUT_DIR, "eyad.glb")
BLEND_PATH = os.path.join(OUT_DIR, "eyad.blend")


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def set_smooth(obj):
    if obj.type != "MESH" or not obj.data:
        return
    for poly in obj.data.polygons:
        poly.use_smooth = True


def add_subsurf(obj, levels=2):
    mod = obj.modifiers.new(name="Subsurf", type="SUBSURF")
    mod.levels = levels
    mod.render_levels = levels
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)
    set_smooth(obj)


def make_pbr_mat(name, base_color, roughness=0.5, metallic=0.0, coat=0.0, emission=None, emission_strength=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if emission is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        mat.blend_method = "BLEND"
    return mat


def create_empty(name, location=(0, 0, 0), parent=None):
    empty = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(empty)
    empty.location = Vector(location)
    if parent:
        empty.parent = parent
    return empty


def create_mesh_obj(name, bm, mat, location=(0, 0, 0), rotation=(0, 0, 0), scale=(1, 1, 1), parent=None, subsurf=0):
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = Vector(location)
    obj.rotation_euler = Euler(rotation, "XYZ")
    obj.scale = Vector(scale)
    if mat:
        obj.data.materials.append(mat)
    if parent:
        obj.parent = parent
    set_smooth(obj)
    if subsurf > 0:
        add_subsurf(obj, subsurf)
    return obj


def make_lathe_bm(profile_rz, segments=32):
    """Build closed smooth lathe mesh around Blender Z-up axis from [(r, z), ...]."""
    bm = bmesh.new()
    rings = []
    for r, z in profile_rz:
        if r <= 0.0005:
            v = bm.verts.new((0.0, 0.0, z))
            rings.append([v])
        else:
            ring = []
            for i in range(segments):
                a = (i / segments) * math.tau
                ring.append(bm.verts.new((math.cos(a) * r, math.sin(a) * r, z)))
            rings.append(ring)

    for ri in range(len(rings) - 1):
        r0, r1 = rings[ri], rings[ri + 1]
        if len(r0) == 1 and len(r1) > 1:
            for i in range(segments):
                bm.faces.new((r0[0], r1[(i + 1) % segments], r1[i]))
        elif len(r0) > 1 and len(r1) == 1:
            for i in range(segments):
                bm.faces.new((r0[i], r0[(i + 1) % segments], r1[0]))
        elif len(r0) > 1 and len(r1) > 1:
            for i in range(segments):
                ni = (i + 1) % segments
                bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm


def make_capsule_bm(radius, length, segments=24, rings=8):
    """Smooth Z-aligned capsule centered at origin."""
    half = length * 0.5
    profile = [(0.0, -half - radius)]
    for i in range(1, rings):
        a = -math.pi * 0.5 + (i / rings) * (math.pi * 0.5)
        profile.append((math.cos(a) * radius, -half + math.sin(a) * radius))
    profile.append((radius, -half))
    profile.append((radius, half))
    for i in range(1, rings):
        a = (i / rings) * (math.pi * 0.5)
        profile.append((math.cos(a) * radius, half + math.sin(a) * radius))
    profile.append((0.0, half + radius))
    return make_lathe_bm(profile, segments=segments)


def make_tube_curve(name, points, radius, mat, parent=None, resolution=10):
    curve_data = bpy.data.curves.new(name=name + "_Curve", type="CURVE")
    curve_data.dimensions = "3D"
    curve_data.bevel_depth = radius
    curve_data.bevel_resolution = 3
    curve_data.use_fill_caps = True
    spline = curve_data.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for i, pt in enumerate(points):
        spline.points[i].co = (pt[0], pt[1], pt[2], 1.0)
    spline.type = "NURBS"
    spline.use_endpoint_u = True
    spline.resolution_u = resolution

    obj = bpy.data.objects.new(name, curve_data)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    if parent:
        obj.parent = parent

    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    obj.select_set(False)
    set_smooth(obj)
    return obj


def make_iris_image():
    """Generate a high-res procedural iris texture image packed inside Blender."""
    size = 256
    img = bpy.data.images.new("Eyad_Iris_Tex", width=size, height=size, alpha=False)
    pixels = [0.0] * (size * size * 4)
    cx = cy = size * 0.5

    for y in range(size):
        for x in range(size):
            dx = (x - cx) / (size * 0.5)
            dy = (y - cy) / (size * 0.5)
            dist = math.hypot(dx, dy)
            ang = math.atan2(dy, dx)

            if dist < 0.20:
                # Deep glossy pupil
                r, g, b = 0.02, 0.015, 0.015
            elif dist < 0.44:
                # Warm dark-brown iris with subtle radial fibers
                t = (dist - 0.20) / 0.24
                fiber = 0.5 + 0.5 * math.sin(ang * 28.0 + dist * 14.0)
                r = 0.27 * (1.0 - t * 0.45) + fiber * 0.07
                g = 0.13 * (1.0 - t * 0.50) + fiber * 0.03
                b = 0.060 * (1.0 - t * 0.50) + fiber * 0.015
            elif dist < 0.48:
                # Dark limbal ring
                r, g, b = 0.055, 0.032, 0.018
            else:
                # Warm natural sclera with edge shadow
                t = min(1.0, (dist - 0.48) / 0.52)
                r = 0.96 - t * 0.14
                g = 0.94 - t * 0.15
                b = 0.91 - t * 0.16

            # Pixar specular catchlights
            if math.hypot(dx + 0.13, dy - 0.14) < 0.078:
                r = g = b = 1.0
            elif math.hypot(dx - 0.11, dy + 0.10) < 0.035:
                r = min(1.0, r + 0.45)
                g = min(1.0, g + 0.45)
                b = min(1.0, b + 0.45)

            idx = (y * size + x) * 4
            pixels[idx] = r
            pixels[idx + 1] = g
            pixels[idx + 2] = b
            pixels[idx + 3] = 1.0

    img.pixels = pixels
    img.pack()
    return img


def make_eye_material():
    mat = bpy.data.materials.new("Eyad_Eye_Mat")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Roughness"].default_value = 0.04
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 1.0
        bsdf.inputs["Coat Roughness"].default_value = 0.02

    tex_node = nt.nodes.new("ShaderNodeTexImage")
    tex_node.image = make_iris_image()
    nt.links.new(tex_node.outputs["Color"], bsdf.inputs["Base Color"])
    return mat


def build_eyad():
    clear_scene()

    # Materials (Linear sRGB calibrated for Blender 4.0 -> glTF 2.0 ACESFilmic)
    mat_skin   = make_pbr_mat("Skin",   (0.32, 0.145, 0.072), roughness=0.46, coat=0.05)
    mat_lip    = make_pbr_mat("Lips",   (0.18, 0.065, 0.042), roughness=0.40, coat=0.10)
    mat_teeth  = make_pbr_mat("Teeth",  (0.92, 0.90, 0.86),   roughness=0.18, coat=0.60)
    mat_hair   = make_pbr_mat("Hair",   (0.015, 0.011, 0.009), roughness=0.68)
    mat_blazer = make_pbr_mat("Blazer", (0.024, 0.044, 0.098), roughness=0.68)
    mat_lapel  = make_pbr_mat("Lapel",  (0.016, 0.032, 0.075), roughness=0.58)
    mat_shirt  = make_pbr_mat("Shirt",  (0.052, 0.058, 0.072), roughness=0.76)
    mat_pants  = make_pbr_mat("Pants",  (0.016, 0.028, 0.062), roughness=0.74)
    mat_shoe   = make_pbr_mat("Shoe",   (0.025, 0.028, 0.035), roughness=0.24, metallic=0.15, coat=0.5)
    mat_frame  = make_pbr_mat("GlassesFrame", (0.022, 0.024, 0.028), roughness=0.22, metallic=0.78)
    mat_lens   = make_pbr_mat("GlassesLens",  (0.85, 0.94, 1.0), roughness=0.03, metallic=0.05, coat=1.0, alpha=0.09)
    mat_silver = make_pbr_mat("Silver", (0.76, 0.79, 0.84), roughness=0.16, metallic=0.95)
    mat_gold   = make_pbr_mat("Gold",   (0.82, 0.58, 0.22), roughness=0.20, metallic=0.92)
    mat_eye    = make_eye_material()

    # NOTE on coordinate convention:
    # Blender is Z-up, -Y forward. glTF exporter automatically maps Blender (X, Y, Z) -> Three.js (X, Z, -Y)!
    # So facing forward in Three.js (+Z) means facing -Y in Blender!
    root = create_empty("Eyad_Root", (0, 0, 0))

    # --- HIPS & SEAMLESS LEGS (Z-up in Blender, feet at Z = 0) ---
    hips = create_empty("Eyad_Hips", (0, 0, 0.96), parent=root)

    # Sculpted pelvis block (no gap between jacket & legs)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=18, v_segments=12, radius=0.255)
    create_mesh_obj("Pelvis", bm, mat_pants, location=(0, 0, -0.02), scale=(1.08, 0.72, 0.68), parent=hips, subsurf=0)

    for side in (-1, 1):
        lx = side * 0.12
        # Smooth tapered trouser leg via lathe
        leg_prof = [
            (0.01, -0.90),
            (0.072, -0.88),
            (0.082, -0.60),
            (0.098, -0.30),
            (0.112, -0.05),
            (0.095, 0.04),
            (0.01, 0.05),
        ]
        create_mesh_obj(f"Leg_{side}", make_lathe_bm(leg_prof, 18), mat_pants, location=(lx, 0, 0), parent=hips, subsurf=0)

        # Sculpted leather derby dress shoe (toe pointing -Y = forward in glTF +Z)
        shoe_bm = make_capsule_bm(0.076, 0.16, segments=16, rings=5)
        create_mesh_obj(
            f"Shoe_{side}", shoe_bm, mat_shoe,
            location=(lx, -0.065, -0.905),
            rotation=(math.pi * 0.5, 0, 0),
            scale=(1.02, 0.62, 1.05),
            parent=hips, subsurf=0
        )

    # --- TAILORED EXECUTIVE TORSO (Blazer overlapping hips seamlessly) ---
    torso = create_empty("Eyad_Torso", (0, 0, -0.06), parent=hips)

    jacket_prof = [
        (0.01, 0.00),
        (0.285, 0.02),
        (0.282, 0.16),
        (0.262, 0.36),
        (0.288, 0.50),
        (0.318, 0.64),
        (0.352, 0.78),
        (0.360, 0.87),
        (0.342, 0.97),
        (0.195, 1.05),
        (0.130, 1.08),
        (0.01, 1.09),
    ]
    create_mesh_obj("Blazer_Body", make_lathe_bm(jacket_prof, 28), mat_blazer, scale=(1.06, 0.65, 1.0), parent=torso, subsurf=0)

    # Smooth natural tailored shoulders fused seamlessly into blazer
    for side in (-1, 1):
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=12, radius=0.098)
        create_mesh_obj(f"ShoulderCap_{side}", bm, mat_blazer, location=(side * 0.315, 0.0, 0.895), scale=(1.12, 0.98, 1.02), parent=torso, subsurf=0)

    # Crisp charcoal dress shirt collar + visible V-neck chest panel on front (-Y)
    collar_prof = [
        (0.01, 0.96),
        (0.148, 1.02),
        (0.136, 1.11),
        (0.01, 1.12),
    ]
    create_mesh_obj("Shirt_Collar", make_lathe_bm(collar_prof, 20), mat_shirt, location=(0, 0.0, 0.0), scale=(1.02, 0.88, 1.0), parent=torso, subsurf=0)

    # Contoured V-neck shirt front sitting cleanly flush over upper chest all the way to collar
    vbm = bmesh.new()
    v_col_l = vbm.verts.new((-0.112, -0.135, 1.065))
    v_col_r = vbm.verts.new(( 0.112, -0.135, 1.065))
    v_shd_l = vbm.verts.new((-0.115, -0.228, 0.965))
    v_shd_r = vbm.verts.new(( 0.115, -0.228, 0.965))
    v_mid_l = vbm.verts.new((-0.092, -0.242, 0.82))
    v_mid_r = vbm.verts.new(( 0.092, -0.242, 0.82))
    v_low_l = vbm.verts.new((-0.048, -0.232, 0.62))
    v_low_r = vbm.verts.new(( 0.048, -0.232, 0.62))
    v_bot   = vbm.verts.new(( 0.000, -0.208, 0.48))
    vbm.faces.new((v_col_l, v_shd_l, v_shd_r, v_col_r))
    vbm.faces.new((v_shd_l, v_mid_l, v_mid_r, v_shd_r))
    vbm.faces.new((v_mid_l, v_low_l, v_low_r, v_mid_r))
    vbm.faces.new((v_low_l, v_bot, v_low_r))
    bmesh.ops.solidify(vbm, geom=vbm.faces[:], thickness=0.022)
    bmesh.ops.recalc_face_normals(vbm, faces=vbm.faces)
    create_mesh_obj("Shirt_VFront", vbm, mat_shirt, parent=torso, subsurf=0)

    # Crisp flat tailored notched blazer lapels framing the charcoal V-neck continuously to collar
    for side in (-1, 1):
        lbm = bmesh.new()
        p0 = lbm.verts.new((side * 0.108, -0.142, 1.07))
        p1 = lbm.verts.new((side * 0.165, -0.155, 1.045))
        p2 = lbm.verts.new((side * 0.190, -0.236, 0.955))
        p3 = lbm.verts.new((side * 0.175, -0.248, 0.80))
        p4 = lbm.verts.new((side * 0.105, -0.242, 0.60))
        p5 = lbm.verts.new((side * 0.018, -0.218, 0.45))
        p6 = lbm.verts.new((side * 0.004, -0.220, 0.48))
        p7 = lbm.verts.new((side * 0.056, -0.244, 0.64))
        p8 = lbm.verts.new((side * 0.100, -0.250, 0.84))
        p9 = lbm.verts.new((side * 0.118, -0.236, 0.97))
        if side == 1:
            lbm.faces.new((p0, p9, p2, p1))
            lbm.faces.new((p9, p8, p3, p2))
            lbm.faces.new((p8, p7, p4, p3))
            lbm.faces.new((p7, p6, p5, p4))
        else:
            lbm.faces.new((p1, p2, p9, p0))
            lbm.faces.new((p2, p3, p8, p9))
            lbm.faces.new((p3, p4, p7, p8))
            lbm.faces.new((p4, p5, p6, p7))
        bmesh.ops.solidify(lbm, geom=lbm.faces[:], thickness=0.016)
        bmesh.ops.recalc_face_normals(lbm, faces=lbm.faces)
        create_mesh_obj(f"Lapel_{side}", lbm, mat_lapel, parent=torso, subsurf=0)

    # Jacket buttons + brushed gold pocket square
    for bz in (0.42, 0.28):
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=14, radius1=0.018, radius2=0.018, depth=0.014)
        create_mesh_obj(f"Button_{bz}", bm, mat_frame, location=(0.012, -0.205, bz), rotation=(math.pi * 0.5, 0, 0), parent=torso)

    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    create_mesh_obj("PocketSquare", bm, mat_gold, location=(0.21, -0.205, 0.76), rotation=(0.0, 0.1, -0.28), scale=(0.075, 0.016, 0.022), parent=torso, subsurf=0)

    # --- NECK & SCULPTED PIXAR-STYLE HEAD ---
    neck = create_empty("Eyad_Neck", (0, 0, 1.06), parent=torso)
    neck_prof = [
        (0.01, -0.02),
        (0.118, 0.0),
        (0.100, 0.18),
        (0.095, 0.28),
        (0.01, 0.30),
    ]
    create_mesh_obj("Neck_Mesh", make_lathe_bm(neck_prof, 20), mat_skin, parent=neck, subsurf=0)

    head = create_empty("Eyad_Head", (0, -0.015, 0.37), parent=neck)

    # Sculpted organic executive head via bmesh vertex deformation + Catmull-Clark Subsurf(1)
    hbm = bmesh.new()
    bmesh.ops.create_uvsphere(hbm, u_segments=26, v_segments=18, radius=0.35)
    for v in hbm.verts:
        x, y, z = v.co.x, v.co.y, v.co.z
        # Vertical cranial & jaw proportion (Z is up, -Y is face front)
        z *= 1.14
        if z < 0:
            t = min(1.0, -z / 0.40)
            x *= 1.0 - t * 0.29
            y *= 1.0 - t * 0.14
            if y < 0 and t > 0.42:
                y -= (t - 0.42) * 0.042  # sculpted chin forward (-Y)
        # Subtle eye-socket concavity for realistic depth
        if y < -0.18 and 0.01 < z < 0.11:
            for side in (-1, 1):
                ed = math.hypot(x - side * 0.118, z - 0.052)
                if ed < 0.095:
                    y += (1.0 - ed / 0.095) * 0.022
        # Soft cheekbones
        if y < -0.12 and -0.08 < z < 0.04:
            x *= 1.038
        # Gentle brow arch
        if y < -0.22 and 0.09 < z < 0.16:
            y -= 0.012
        v.co = Vector((x, y, z))
    bmesh.ops.recalc_face_normals(hbm, faces=hbm.faces)
    create_mesh_obj("Head_Mesh", hbm, mat_skin, parent=head, subsurf=1)

    # Sculpted Ears
    for side in (-1, 1):
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=14, v_segments=10, radius=0.064)
        create_mesh_obj(
            f"Ear_{side}", bm, mat_skin,
            location=(side * 0.336, 0.02, 0.005),
            rotation=(0, 0, -side * 0.22),
            scale=(0.46, 0.72, 1.14),
            parent=head, subsurf=0
        )

    # Sculpted Nose (bridge + rounded tip on -Y front)
    nbm = make_capsule_bm(0.025, 0.072, segments=14, rings=4)
    create_mesh_obj("Nose_Bridge", nbm, mat_skin, location=(0, -0.332, -0.005), rotation=(0.24, 0, 0), parent=head, subsurf=0)
    tbm = bmesh.new()
    bmesh.ops.create_uvsphere(tbm, u_segments=16, v_segments=12, radius=0.038)
    create_mesh_obj("Nose_Tip", tbm, mat_skin, location=(0, -0.352, -0.048), scale=(1.18, 0.88, 0.80), parent=head, subsurf=0)

    # Expressive Pixar Eyes + UV Planar Front Mapping + Blinking Lids + Brows
    for side, tag in ((-1, "R"), (1, "L")):
        eye_pivot = create_empty(f"Eyad_Eye_{tag}", (side * 0.116, -0.285, 0.052), parent=head)
        ebm = bmesh.new()
        bmesh.ops.create_uvsphere(ebm, u_segments=20, v_segments=14, radius=0.054)
        uv_layer = ebm.loops.layers.uv.new("UVMap")
        for face in ebm.faces:
            for loop in face.loops:
                co = loop.vert.co
                # Map front hemisphere (-Y) directly onto iris texture
                u = 0.5 + (co.x / 0.054) * 0.5
                v = 0.5 + (co.z / 0.054) * 0.5
                loop[uv_layer].uv = (max(0.0, min(1.0, u)), max(0.0, min(1.0, v)))
        create_mesh_obj(f"EyeBall_{tag}", ebm, mat_eye, parent=eye_pivot)

        # Contoured blinking upper eyelid
        lid_pivot = create_empty(f"Eyad_Lid_{tag}", (side * 0.116, -0.285, 0.052), parent=head)
        lbm = bmesh.new()
        bmesh.ops.create_uvsphere(lbm, u_segments=16, v_segments=12, radius=0.0585)
        for v in list(lbm.verts):
            if v.co.z < -0.004:
                lbm.verts.remove(v)
        bmesh.ops.recalc_face_normals(lbm, faces=lbm.faces)
        create_mesh_obj(f"EyeLid_{tag}", lbm, mat_skin, parent=lid_pivot)

        # Expressive curved dark eyebrow
        brow_pivot = create_empty(f"Eyad_Brow_{tag}", (side * 0.118, -0.322, 0.140), parent=head)
        b_pts = [
            (-side * 0.052, 0.005, -0.006),
            (0.0, -0.006, 0.010),
            (side * 0.054, 0.012, -0.008),
        ]
        make_tube_curve(f"BrowMesh_{tag}", b_pts, 0.014, mat_hair, parent=brow_pivot, resolution=8)

    # Flush Sculpted Warm Smile, Teeth, Neat Mustache & Contoured Chin Beard
    make_tube_curve("Smile_Lip", [
        (-0.082, -0.308, -0.124),
        (-0.038, -0.332, -0.146),
        (0.0,    -0.338, -0.151),
        (0.038,  -0.332, -0.146),
        (0.082,  -0.308, -0.124),
    ], 0.012, mat_lip, parent=head, resolution=8)

    make_tube_curve("Smile_Teeth", [
        (-0.060, -0.318, -0.127),
        (0.0,    -0.336, -0.140),
        (0.060,  -0.318, -0.127),
    ], 0.010, mat_teeth, parent=head, resolution=8)

    make_tube_curve("Mustache", [
        (-0.086, -0.314, -0.114),
        (-0.034, -0.340, -0.098),
        (0.0,    -0.344, -0.096),
        (0.034,  -0.340, -0.098),
        (0.086,  -0.314, -0.114),
    ], 0.0105, mat_hair, parent=head, resolution=8)

    # Neatly trimmed chin beard hugging the lower jawline smoothly
    make_tube_curve("Goatee", [
        (-0.062, -0.258, -0.246),
        (-0.030, -0.278, -0.268),
        (0.0,    -0.285, -0.274),
        (0.030,  -0.278, -0.268),
        (0.062,  -0.258, -0.246),
    ], 0.022, mat_hair, parent=head, resolution=8)

    # Precision Round Dark-Rimmed Eyeglasses + Ultra-Clear Reflective Lenses
    glasses = create_empty("Eyad_Glasses", (0, -0.355, 0.052), parent=head)
    for side in (-1, 1):
        rim_pts = []
        r_glass = 0.098
        for k in range(22):
            a = (k / 22) * math.tau
            rim_pts.append((side * 0.120 + math.cos(a) * r_glass, 0.0, math.sin(a) * r_glass))
        rim_pts.append(rim_pts[0])
        make_tube_curve(f"GlassRim_{side}", rim_pts, 0.0085, mat_frame, parent=glasses, resolution=6)

        lbm = bmesh.new()
        bmesh.ops.create_circle(lbm, cap_ends=True, radius=0.092, segments=24)
        create_mesh_obj(f"GlassLens_{side}", lbm, mat_lens, location=(side * 0.120, -0.002, 0.0), rotation=(math.pi * 0.5, 0, 0), parent=glasses)

        make_tube_curve(f"GlassArm_{side}", [
            (side * 0.218, 0.0, 0.012),
            (side * 0.318, 0.18, 0.018),
            (side * 0.345, 0.36, 0.010),
            (side * 0.338, 0.42, -0.040),
        ], 0.006, mat_frame, parent=glasses, resolution=6)

    make_tube_curve("GlassBridge", [
        (-0.024, 0.0, 0.012),
        (0.0, -0.008, 0.022),
        (0.024, 0.0, 0.012),
    ], 0.007, mat_frame, parent=glasses, resolution=6)

    # Signature Dense Sculpted 3D Curly Hair Crown (clean open forehead + tapered executive fade!)
    hair_bm = bmesh.new()
    cap_bm = bmesh.new()
    bmesh.ops.create_uvsphere(cap_bm, u_segments=22, v_segments=14, radius=0.352)
    for v in list(cap_bm.verts):
        # High clean hairline in front (-Y), tapered fade lower in back (+Y)
        min_z = 0.175 if v.co.y < -0.05 else (0.04 if v.co.y < 0.12 else -0.05)
        if v.co.z < min_z:
            cap_bm.verts.remove(v)
        else:
            v.co = Vector((v.co.x * 0.97, v.co.y * 0.99 + 0.028, v.co.z * 1.07 + 0.062))
    bmesh.ops.recalc_face_normals(cap_bm, faces=cap_bm.faces)
    tmp_cap = bpy.data.meshes.new("tmp_cap")
    cap_bm.to_mesh(tmp_cap)
    cap_bm.free()
    hair_bm.from_mesh(tmp_cap)
    bpy.data.meshes.remove(tmp_cap)

    rng = random.Random(2491995)
    for i in range(142):
        u = rng.random()
        v = rng.random()
        theta = u * math.tau
        phi = math.acos(1.0 - v * 0.56)
        r = 0.348 + rng.random() * 0.046
        cx = r * math.sin(phi) * math.cos(theta) * 0.92
        cy = r * math.sin(phi) * math.sin(theta) * 0.93 + 0.025
        cz = r * math.cos(phi) * 0.92 + 0.165
        # Keep front curls cleanly above forehead (never dropping over eyebrows)
        if cy < -0.14 and cz < 0.255:
            cz = 0.255 + rng.random() * 0.04

        curl_rad = 0.033 + rng.random() * 0.016
        cbm = bmesh.new()
        bmesh.ops.create_icosphere(cbm, subdivisions=1, radius=curl_rad)
        rot = Euler((rng.random() * math.tau, rng.random() * math.tau, rng.random() * math.tau)).to_matrix()
        sx = 0.85 + rng.random() * 0.35
        sy = 0.85 + rng.random() * 0.35
        sz = 0.72 + rng.random() * 0.35
        for vert in cbm.verts:
            p = Vector((vert.co.x * sx, vert.co.y * sy, vert.co.z * sz))
            vert.co = (rot @ p) + Vector((cx, cy, cz))
        tmp = bpy.data.meshes.new("tmp_curl")
        cbm.to_mesh(tmp)
        cbm.free()
        hair_bm.from_mesh(tmp)
        bpy.data.meshes.remove(tmp)

    bmesh.ops.recalc_face_normals(hair_bm, faces=hair_bm.faces)
    create_mesh_obj("Eyad_Hair", hair_bm, mat_hair, parent=head)

    # --- ARTICULATED ARMS, SILVER WATCH & 5-FINGER STYLIZED HANDS ---
    def build_arm(side, tag):
        shoulder = create_empty(f"Eyad_Shoulder_{tag}", (side * 0.335, 0.0, 0.895), parent=torso)
        create_mesh_obj(f"UpperArm_{tag}", make_capsule_bm(0.082, 0.30, 16, 5), mat_blazer, location=(0, 0, -0.165), parent=shoulder, subsurf=0)

        elbow = create_empty(f"Eyad_Elbow_{tag}", (0, 0, -0.33), parent=shoulder)
        # Smooth spherical sleeve joint bridge for zero elbow crease when bending
        ebm = bmesh.new()
        bmesh.ops.create_uvsphere(ebm, u_segments=14, v_segments=10, radius=0.078)
        create_mesh_obj(f"ElbowCap_{tag}", ebm, mat_blazer, location=(0, 0, 0.0), parent=elbow, subsurf=0)
        create_mesh_obj(f"Forearm_{tag}", make_capsule_bm(0.072, 0.27, 16, 5), mat_blazer, location=(0, 0, -0.15), parent=elbow, subsurf=0)

        cuff_bm = make_lathe_bm([(0.01, -0.02), (0.060, -0.02), (0.062, 0.024), (0.01, 0.024)], 16)
        create_mesh_obj(f"Cuff_{tag}", cuff_bm, mat_shirt, location=(0, 0, -0.305), parent=elbow)

        hand = create_empty(f"Eyad_Hand_{tag}", (0, 0, -0.345), parent=elbow)

        if side == 1:
            band_pts = [(math.cos((k / 18) * math.tau) * 0.063, math.sin((k / 18) * math.tau) * 0.063, 0.030) for k in range(19)]
            make_tube_curve("WatchBand", band_pts, 0.011, mat_silver, parent=hand, resolution=4)
            dbm = bmesh.new()
            bmesh.ops.create_cone(dbm, cap_ends=True, segments=16, radius1=0.032, radius2=0.032, depth=0.015)
            create_mesh_obj("WatchCase", dbm, mat_silver, location=(0.063, -0.010, 0.030), rotation=(0, math.pi * 0.5, 0), parent=hand)

        pbm = bmesh.new()
        bmesh.ops.create_uvsphere(pbm, u_segments=14, v_segments=10, radius=0.062)
        create_mesh_obj(f"Palm_{tag}", pbm, mat_skin, location=(0, 0, -0.044), scale=(0.88, 0.62, 1.12), parent=hand, subsurf=0)

        for f in range(4):
            fx = (f - 1.5) * 0.023
            create_mesh_obj(
                f"Finger_{tag}_{f}", make_capsule_bm(0.012, 0.046, 8, 3), mat_skin,
                location=(fx, -0.008, -0.112), rotation=(-0.14, 0, 0), parent=hand
            )
        create_mesh_obj(
            f"Thumb_{tag}", make_capsule_bm(0.014, 0.040, 8, 3), mat_skin,
            location=(-side * 0.056, -0.020, -0.052), rotation=(0, -side * 0.62, 0), parent=hand
        )

    build_arm(-1, "R")
    build_arm(1, "L")

    # Save native .blend file AND export glTF 2.0 binary (.glb)
    bpy.ops.wm.save_as_mainfile(filepath=BLEND_PATH)
    bpy.ops.export_scene.gltf(
        filepath=GLB_PATH,
        export_format="GLB",
        export_yup=True,
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
    )
    print("Exported Blender native file:", BLEND_PATH)
    print("Exported glTF 2.0 binary:", GLB_PATH, os.path.getsize(GLB_PATH), "bytes")


if __name__ == "__main__":
    build_eyad()
