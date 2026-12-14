"""
EYAX249® — Photoreal Pixar 3D VFX Asset Pipeline (v2 Precision Polygon Masks)
Processes high-resolution Pixar 3D character renders into:
  1. Tailored pure-white executive dress shirt recoloring (exact per-pose polygon + color-guarded seams)
  2. Hair-strand-clean alpha-matted RGBA textures (preserving golden hologram glow & zero box edges)
  3. Volumetric 3D displacement depth maps + tangent-space RGB normal maps for real-time Three.js WebGL2 lighting
"""

import os
import cv2
import numpy as np
from PIL import Image

ARTIFACT_DIR = "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/b4f65cbf-75e0-47bf-badd-8c63d7ac2880"
OUT_DIR = "/home/antigravity/eyax1995.github.io/assets/pixar3d"
SCRATCH_DIR = os.path.join(ARTIFACT_DIR, "scratch")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(SCRATCH_DIR, exist_ok=True)

# Exact normalized V-neck / collar polygons per pose so blazer lapels & leather notebook are NEVER touched
SOURCES = [
    ("growth_0", "eyad_3d_hero_character_1797238830662.jpg", [
        (0.425, 0.352), (0.585, 0.340), (0.562, 0.420),
        (0.495, 0.545), (0.442, 0.655), (0.415, 0.565), (0.408, 0.435)
    ], False),
    ("growth_r90", "eyad_turn_r90_1797245304946.jpg", [
        (0.452, 0.362), (0.565, 0.342), (0.525, 0.415),
        (0.458, 0.515), (0.412, 0.585), (0.410, 0.470), (0.435, 0.400)
    ], False),
    ("growth_back", "eyad_turn_back_1797245310395.jpg", [
        (0.425, 0.332), (0.575, 0.332), (0.575, 0.356), (0.425, 0.356)
    ], True),
    ("growth_l90", "eyad_turn_l90_1797245308880.jpg", [
        (0.410, 0.345), (0.520, 0.365), (0.580, 0.460),
        (0.600, 0.580), (0.585, 0.650), (0.545, 0.560), (0.485, 0.430)
    ], False),
    ("strategy_0", "eyad_3d_strategy_pose_1797238876749.jpg", [
        (0.432, 0.338), (0.595, 0.326), (0.590, 0.410),
        (0.515, 0.530), (0.445, 0.655), (0.416, 0.540), (0.414, 0.415)
    ], False),
    ("wave_0", "eyad_3d_contact_pose_1797238876161.jpg", [
        (0.425, 0.350), (0.585, 0.340), (0.555, 0.425),
        (0.490, 0.540), (0.440, 0.610), (0.412, 0.550), (0.408, 0.435)
    ], False),
]

TARGET_W, TARGET_H = 768, 1024


def recolor_shirt_to_white(bgr, poly_norm, is_back=False):
    """
    Precision luminance-preserving recolor of neutral charcoal shirt -> crisp white executive dress shirt
    strictly within the hand-fitted V-neck/collar polygon, keeping blazer lapels & warm skin 100% untouched.
    """
    h, w = bgr.shape[:2]
    out = bgr.astype(np.float32).copy()
    B, G, R = out[:, :, 0], out[:, :, 1], out[:, :, 2]

    pts = np.array([[int(px * w), int(py * h)] for px, py in poly_norm], dtype=np.int32)
    roi_mask = np.zeros((h, w), dtype=np.uint8)
    cv2.fillPoly(roi_mask, [pts], 255)

    lum = 0.299 * R + 0.587 * G + 0.114 * B
    b_minus_r = B - R   # Navy blazer is cool blue (B - R >= 9..28); charcoal shirt is neutral (~-4..+6)
    r_minus_b = R - B   # Warm brown skin has strong R - B (>= 20..90)
    sat = np.maximum(np.maximum(R, G), B) - np.minimum(np.minimum(R, G), B)

    # Inside the exact shirt polygon, select all neutral charcoal fabric including deep collar folds
    shirt_cand = (
        (roi_mask > 0)
        & (b_minus_r < 8.0)
        & (r_minus_b < 16.0)
        & (sat < 22.0)
        & (lum > 10.0)
        & (lum < 135.0)
    )

    mask = (shirt_cand.astype(np.uint8)) * 255
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))

    # Keep only main shirt region(s)
    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(mask, connectivity=8)
    clean_mask = np.zeros_like(mask)
    min_area = 40 if is_back else 250
    for lbl in range(1, num_labels):
        if stats[lbl, cv2.CC_STAT_AREA] >= min_area:
            clean_mask[labels == lbl] = 255

    # Strict guards protecting skin & navy blazer edges
    skin_guard = ((r_minus_b > 16.5) & (R > G) & (G > B) & (lum > 30.0)).astype(np.uint8) * 255
    skin_guard = cv2.dilate(skin_guard, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    clean_mask = cv2.bitwise_and(clean_mask, cv2.bitwise_not(skin_guard))

    navy_guard = ((b_minus_r > 9.5) & (lum > 18.0)).astype(np.uint8) * 255
    clean_mask = cv2.bitwise_and(clean_mask, cv2.bitwise_not(navy_guard))

    alpha = cv2.GaussianBlur(clean_mask.astype(np.float32) / 255.0, (5, 5), 1.0)

    shirt_pixels = lum[clean_mask > 128]
    if len(shirt_pixels) > 30:
        p05 = float(np.percentile(shirt_pixels, 5))
        p96 = float(np.percentile(shirt_pixels, 96))
        span = max(22.0, p96 - p05)

        norm_l = np.clip((lum - p05) / span, 0.0, 1.1)
        shaded = np.power(np.clip(norm_l, 0.0, 1.0), 0.68)

        # Crisp tailored white cotton: soft cool-grey in deepest collar crease -> pure bright white on chest
        target_lum = 138.0 + shaded * 108.0  # [138 .. 246]
        # Preserve button contrast cleanly
        btn_dip = np.clip((lum - (p05 + 4.0)) / 14.0, 0.72, 1.0)
        target_lum = target_lum * btn_dip

        new_R = np.clip(target_lum * 1.004, 0, 252)
        new_G = np.clip(target_lum * 1.000, 0, 250)
        new_B = np.clip(target_lum * 0.994, 0, 248)

        out[:, :, 2] = out[:, :, 2] * (1.0 - alpha) + new_R * alpha
        out[:, :, 1] = out[:, :, 1] * (1.0 - alpha) + new_G * alpha
        out[:, :, 0] = out[:, :, 0] * (1.0 - alpha) + new_B * alpha

    return np.clip(out, 0, 255).astype(np.uint8)


def extract_studio_alpha(bgr):
    """
    Extract hair-strand-clean foreground alpha from dark studio backdrop while preserving
    soft glowing golden hologram aura & zero rectangular edge artifacts.
    """
    h, w = bgr.shape[:2]
    img_f = bgr.astype(np.float32)

    left_strip = np.median(img_f[:, :18, :], axis=1)
    right_strip = np.median(img_f[:, -18:, :], axis=1)
    for c in range(3):
        left_strip[:, c] = cv2.GaussianBlur(left_strip[:, c].reshape(-1, 1), (1, 51), 0).ravel()
        right_strip[:, c] = cv2.GaussianBlur(right_strip[:, c].reshape(-1, 1), (1, 51), 0).ravel()
    xs = np.linspace(0.0, 1.0, w, dtype=np.float32)[None, :, None]
    bg_est = left_strip[:, None, :] * (1.0 - xs) + right_strip[:, None, :] * xs

    diff = np.linalg.norm(img_f - bg_est, axis=2)

    gc_mask = np.full((h, w), cv2.GC_PR_BGD, dtype=np.uint8)
    gc_mask[:int(h * 0.05), :] = cv2.GC_BGD
    gc_mask[:, :int(w * 0.04)] = cv2.GC_BGD
    gc_mask[:, int(w * 0.96):] = cv2.GC_BGD

    gc_mask[diff > 24.0] = cv2.GC_PR_FGD
    gc_mask[diff > 45.0] = cv2.GC_FGD
    gc_mask[int(h * 0.16):int(h * 0.92), int(w * 0.36):int(w * 0.64)] = np.where(
        diff[int(h * 0.16):int(h * 0.92), int(w * 0.36):int(w * 0.64)] > 14.0,
        cv2.GC_FGD,
        gc_mask[int(h * 0.16):int(h * 0.92), int(w * 0.36):int(w * 0.64)]
    )

    bgd_model = np.zeros((1, 65), np.float64)
    fgd_model = np.zeros((1, 65), np.float64)
    cv2.grabCut(bgr, gc_mask, None, bgd_model, fgd_model, 4, cv2.GC_INIT_WITH_MASK)

    fg_bin = np.where((gc_mask == cv2.GC_FGD) | (gc_mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)

    num_l, labels, stats, _ = cv2.connectedComponentsWithStats(fg_bin, connectivity=8)
    fg_clean = np.zeros_like(fg_bin)
    for lbl in range(1, num_l):
        if stats[lbl, cv2.CC_STAT_AREA] >= 220:
            fg_clean[labels == lbl] = 255

    alpha_solid = cv2.GaussianBlur(fg_clean.astype(np.float32) / 255.0, (5, 5), 1.0)

    B, G, R = img_f[:, :, 0], img_f[:, :, 1], img_f[:, :, 2]
    gold_glow = np.clip(((R - B) - 18.0) / 70.0, 0.0, 1.0) * np.clip((diff - 10.0) / 35.0, 0.0, 1.0)
    floor_suppress = np.ones((h, w), dtype=np.float32)
    floor_suppress[int(h * 0.78):, :] = 0.0
    gold_glow = cv2.GaussianBlur(gold_glow * floor_suppress, (9, 9), 2.5)

    alpha = np.clip(np.maximum(alpha_solid, gold_glow * 0.92), 0.0, 1.0)

    # Smooth bottom hem vignette (y: 86%..99%) so lower torso dissolves cleanly onto the 3D pedestal
    y_norm = np.linspace(0.0, 1.0, h, dtype=np.float32)[:, None]
    bottom_fade = np.clip((0.988 - y_norm) / 0.125, 0.0, 1.0)
    bottom_fade = np.power(bottom_fade, 0.85)
    alpha = alpha * bottom_fade

    x_norm = np.linspace(0.0, 1.0, w, dtype=np.float32)[None, :]
    side_fade = np.clip(np.minimum(x_norm, 1.0 - x_norm) / 0.035, 0.0, 1.0)
    alpha = alpha * side_fade

    return alpha, fg_clean


def build_depth_and_normal_maps(bgr, alpha, fg_clean):
    h, w = bgr.shape[:2]

    dist = cv2.distanceTransform((fg_clean > 128).astype(np.uint8), cv2.DIST_L2, 5)
    max_d = max(1.0, float(dist.max()))
    vol = np.power(np.clip(dist / max_d, 0.0, 1.0), 0.58)
    vol = cv2.GaussianBlur(vol, (31, 31), 9.0)

    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    yn = yy / h
    xn = xx / w

    head_dome = np.exp(-(((xn - 0.50) / 0.17) ** 2 + ((yn - 0.24) / 0.14) ** 2)) * 0.30
    chest_dome = np.exp(-(((xn - 0.50) / 0.24) ** 2 + ((yn - 0.58) / 0.22) ** 2)) * 0.22
    hand_dome = np.exp(-(((xn - 0.42) / 0.20) ** 2 + ((yn - 0.70) / 0.14) ** 2)) * 0.24

    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255.0
    low_gray = cv2.GaussianBlur(gray, (41, 41), 12.0)
    detail = np.clip(0.5 + (gray - low_gray) * 1.4, 0.0, 1.0)
    detail = cv2.GaussianBlur(detail, (5, 5), 1.2)

    depth = (vol * 0.62 + head_dome + chest_dome + hand_dome + detail * 0.16)
    depth = depth * np.clip(alpha * 1.6, 0.0, 1.0)
    d_min, d_max = float(depth.min()), float(depth.max())
    if d_max > d_min:
        depth = (depth - d_min) / (d_max - d_min)
    depth_smooth = cv2.GaussianBlur(depth, (9, 9), 2.5)

    height_for_norm = depth_smooth * 0.78 + detail * 0.22 * alpha
    gx = cv2.Sobel(height_for_norm, cv2.CV_32F, 1, 0, ksize=5)
    gy = cv2.Sobel(height_for_norm, cv2.CV_32F, 0, 1, ksize=5)
    strength = 2.6
    nx = -gx * strength
    ny = gy * strength
    nz = np.ones_like(nx)
    norm_len = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6
    nx, ny, nz = nx / norm_len, ny / norm_len, nz / norm_len

    normal_rgb = np.stack([
        np.clip((nx * 0.5 + 0.5) * 255.0, 0, 255),
        np.clip((ny * 0.5 + 0.5) * 255.0, 0, 255),
        np.clip((nz * 0.5 + 0.5) * 255.0, 0, 255),
    ], axis=2).astype(np.uint8)

    depth_u8 = np.clip(depth_smooth * 255.0, 0, 255).astype(np.uint8)
    return depth_u8, normal_rgb


def process_all():
    previews = []
    for key, fname, poly, is_back in SOURCES:
        src_path = os.path.join(ARTIFACT_DIR, fname)
        bgr = cv2.imread(src_path, cv2.IMREAD_COLOR)
        if bgr is None:
            raise FileNotFoundError(src_path)
        bgr = cv2.resize(bgr, (TARGET_W, TARGET_H), interpolation=cv2.INTER_AREA)

        bgr_white = recolor_shirt_to_white(bgr, poly, is_back=is_back)
        alpha, fg_clean = extract_studio_alpha(bgr_white)
        depth_u8, normal_rgb = build_depth_and_normal_maps(bgr_white, alpha, fg_clean)

        rgb_white = cv2.cvtColor(bgr_white, cv2.COLOR_BGR2RGB)
        rgba = np.dstack([rgb_white, np.clip(alpha * 255.0, 0, 255).astype(np.uint8)])

        albedo_path = os.path.join(OUT_DIR, f"{key}.webp")
        depth_path  = os.path.join(OUT_DIR, f"{key}_depth.webp")
        normal_path = os.path.join(OUT_DIR, f"{key}_normal.webp")

        Image.fromarray(rgba, mode="RGBA").save(albedo_path, "WEBP", quality=92, method=5)
        Image.fromarray(depth_u8, mode="L").resize((384, 512), Image.LANCZOS).save(depth_path, "WEBP", quality=85, method=4)
        Image.fromarray(normal_rgb, mode="RGB").resize((512, 682), Image.LANCZOS).save(normal_path, "WEBP", quality=85, method=4)

        print(f"Built {key}: albedo={os.path.getsize(albedo_path)//1024}KB")
        comp = (rgb_white.astype(np.float32) * alpha[:, :, None] + np.array([10, 12, 16], dtype=np.float32) * (1.0 - alpha[:, :, None]))
        previews.append(Image.fromarray(np.clip(comp, 0, 255).astype(np.uint8)).resize((320, 426), Image.LANCZOS))

    sheet = Image.new("RGB", (320 * 3, 426 * 2), (10, 12, 16))
    for i, im in enumerate(previews):
        sheet.paste(im, ((i % 3) * 320, (i // 3) * 426))
    sheet_path = os.path.join(SCRATCH_DIR, "pixar_white_shirt_qa_v2.jpg")
    sheet.save(sheet_path, "JPEG", quality=92)
    print("Saved v2 QA contact sheet:", sheet_path)


if __name__ == "__main__":
    process_all()
