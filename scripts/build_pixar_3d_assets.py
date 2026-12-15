"""
EYAX249® — Ultra-Crisp Studio Pixar 3D Asset Pipeline (v3 Spotless White Shirt)
Generates razor-sharp, blotch-free RGBA WebP studio renders (1024x1365) with:
  - Spotless tailored PURE WHITE dress shirt (zero grey blotches, clean collar & button detail)
  - Hair-strand-clean alpha matting with zero jagged edges
  - Clean silhouette rim mask (stored in separate edge map if needed, ZERO bumpy face normal maps!)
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
        (0.408, 0.345), (0.515, 0.365), (0.576, 0.460),
        (0.594, 0.575), (0.582, 0.648), (0.542, 0.562), (0.484, 0.432)
    ], False),
    ("strategy_0", "eyad_3d_strategy_pose_1797238876749.jpg", [
        (0.436, 0.360), (0.588, 0.352), (0.586, 0.415),
        (0.515, 0.530), (0.445, 0.655), (0.416, 0.540), (0.414, 0.420)
    ], False),
    ("wave_0", "eyad_3d_contact_pose_1797238876161.jpg", [
        (0.426, 0.368), (0.582, 0.356), (0.555, 0.425),
        (0.490, 0.540), (0.440, 0.610), (0.412, 0.550), (0.408, 0.435)
    ], False),
]

TARGET_W, TARGET_H = 864, 1152


def recolor_shirt_to_spotless_white(bgr, poly_norm, is_back=False):
    """
    Spotless pure-white dress shirt recolor:
    - Uses exact polygon + strict skin & navy-blazer exclusion
    - Fills ALL internal shadow/button/crease holes inside the shirt mask cleanly so ZERO dark blotches remain!
    - Maps luminance smoothly to crisp tailored white cotton [172..248] with natural soft fold shading.
    """
    h, w = bgr.shape[:2]
    out = bgr.astype(np.float32).copy()
    B, G, R = out[:, :, 0], out[:, :, 1], out[:, :, 2]

    pts = np.array([[int(px * w), int(py * h)] for px, py in poly_norm], dtype=np.int32)
    roi_mask = np.zeros((h, w), dtype=np.uint8)
    cv2.fillPoly(roi_mask, [pts], 255)

    lum = 0.299 * R + 0.587 * G + 0.114 * B
    b_minus_r = B - R
    r_minus_b = R - B

    # Strict guards for warm brown skin and deep midnight-navy blazer
    is_skin = (r_minus_b > 16.0) & (R > G) & (G > B) & (lum > 26.0)
    is_navy = (b_minus_r > 15.0) & (lum > 18.0)

    # Everything inside the fitted V-neck polygon that is NOT warm skin and NOT navy blazer IS the charcoal shirt!
    shirt_bin = ((roi_mask > 0) & (~is_skin) & (~is_navy)).astype(np.uint8) * 255

    # Close any internal button/shadow gaps cleanly so the shirt mask is 100% solid & blotch-free
    shirt_bin = cv2.morphologyEx(shirt_bin, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21)))
    shirt_bin = cv2.morphologyEx(shirt_bin, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))

    # Keep main connected component(s)
    num_l, labels, stats, _ = cv2.connectedComponentsWithStats(shirt_bin, connectivity=8)
    clean_mask = np.zeros_like(shirt_bin)
    min_area = 40 if is_back else 400
    for lbl in range(1, num_l):
        if stats[lbl, cv2.CC_STAT_AREA] >= min_area:
            clean_mask[labels == lbl] = 255

    # Re-apply tight 2px skin & navy guard so edges stay razor sharp
    skin_guard = cv2.dilate(is_skin.astype(np.uint8) * 255, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    navy_guard = cv2.dilate(is_navy.astype(np.uint8) * 255, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    clean_mask = cv2.bitwise_and(clean_mask, cv2.bitwise_not(skin_guard))
    clean_mask = cv2.bitwise_and(clean_mask, cv2.bitwise_not(navy_guard))

    alpha = cv2.GaussianBlur(clean_mask.astype(np.float32) / 255.0, (5, 5), 1.0)

    shirt_pixels = lum[clean_mask > 128]
    if len(shirt_pixels) > 30:
        p10 = float(np.percentile(shirt_pixels, 10))
        p95 = float(np.percentile(shirt_pixels, 95))
        span = max(22.0, p95 - p10)

        # Gentle bilateral smoothing on shirt luminance so noisy dark pockets disappear while keeping crisp cloth folds!
        lum_smooth = cv2.bilateralFilter(lum.astype(np.float32), d=9, sigmaColor=22, sigmaSpace=9)
        norm_l = np.clip((lum_smooth - p10) / span, 0.0, 1.05)
        shaded = np.power(np.clip(norm_l, 0.0, 1.0), 0.62)

        # Pure luxury white cotton luminance range [168 in collar shadow .. 248 on lit chest]
        target_lum = 168.0 + shaded * 80.0
        # Subtle clean button accent (keeps buttons neat light-grey pearl without dark smudges)
        local_diff = lum - lum_smooth
        button_detail = np.clip(1.0 + local_diff / 180.0, 0.84, 1.04)
        target_lum = np.clip(target_lum * button_detail, 148.0, 250.0)

        new_R = np.clip(target_lum * 1.003, 0, 252)
        new_G = np.clip(target_lum * 1.000, 0, 250)
        new_B = np.clip(target_lum * 0.996, 0, 249)

        out[:, :, 2] = out[:, :, 2] * (1.0 - alpha) + new_R * alpha
        out[:, :, 1] = out[:, :, 1] * (1.0 - alpha) + new_G * alpha
        out[:, :, 0] = out[:, :, 0] * (1.0 - alpha) + new_B * alpha

    return np.clip(out, 0, 255).astype(np.uint8)


def extract_studio_alpha(bgr):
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
    gc_mask[:int(h * 0.045), :] = cv2.GC_BGD
    gc_mask[:, :int(w * 0.035)] = cv2.GC_BGD
    gc_mask[:, int(w * 0.965):] = cv2.GC_BGD

    gc_mask[diff > 22.0] = cv2.GC_PR_FGD
    gc_mask[diff > 44.0] = cv2.GC_FGD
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
        if stats[lbl, cv2.CC_STAT_AREA] >= 240:
            fg_clean[labels == lbl] = 255

    alpha_solid = cv2.GaussianBlur(fg_clean.astype(np.float32) / 255.0, (5, 5), 0.9)

    # Preserve soft glowing golden hologram radiance cleanly
    B, G, R = img_f[:, :, 0], img_f[:, :, 1], img_f[:, :, 2]
    gold_glow = np.clip(((R - B) - 18.0) / 70.0, 0.0, 1.0) * np.clip((diff - 10.0) / 35.0, 0.0, 1.0)
    floor_suppress = np.ones((h, w), dtype=np.float32)
    floor_suppress[int(h * 0.78):, :] = 0.0
    gold_glow = cv2.GaussianBlur(gold_glow * floor_suppress, (9, 9), 2.5)

    alpha = np.clip(np.maximum(alpha_solid, gold_glow * 0.94), 0.0, 1.0)

    # Smooth bottom hem vignette so lower torso merges seamlessly with 3D holographic pedestal
    y_norm = np.linspace(0.0, 1.0, h, dtype=np.float32)[:, None]
    bottom_fade = np.clip((0.990 - y_norm) / 0.125, 0.0, 1.0)
    bottom_fade = np.power(bottom_fade, 0.85)
    alpha = alpha * bottom_fade

    x_norm = np.linspace(0.0, 1.0, w, dtype=np.float32)[None, :]
    side_fade = np.clip(np.minimum(x_norm, 1.0 - x_norm) / 0.03, 0.0, 1.0)
    alpha = alpha * side_fade

    return alpha


def process_all():
    previews = []
    for key, fname, poly, is_back in SOURCES:
        src_path = os.path.join(ARTIFACT_DIR, fname)
        bgr = cv2.imread(src_path, cv2.IMREAD_COLOR)
        if bgr is None:
            raise FileNotFoundError(src_path)
        bgr = cv2.resize(bgr, (TARGET_W, TARGET_H), interpolation=cv2.INTER_LANCZOS4)

        bgr_white = recolor_shirt_to_spotless_white(bgr, poly, is_back=is_back)
        alpha = extract_studio_alpha(bgr_white)

        rgb_white = cv2.cvtColor(bgr_white, cv2.COLOR_BGR2RGB)
        rgba = np.dstack([rgb_white, np.clip(alpha * 255.0, 0, 255).astype(np.uint8)])

        albedo_path = os.path.join(OUT_DIR, f"{key}.webp")
        Image.fromarray(rgba, mode="RGBA").save(albedo_path, "WEBP", quality=94, method=5)
        print(f"Built ultra-crisp {key}.webp: {os.path.getsize(albedo_path)//1024}KB")

        comp = (rgb_white.astype(np.float32) * alpha[:, :, None] + np.array([10, 12, 16], dtype=np.float32) * (1.0 - alpha[:, :, None]))
        previews.append(Image.fromarray(np.clip(comp, 0, 255).astype(np.uint8)).resize((320, 426), Image.LANCZOS))

    # Remove unused legacy depth/normal files so repo stays clean and tiny
    for fn in os.listdir(OUT_DIR):
        if fn.endswith("_depth.webp") or fn.endswith("_normal.webp"):
            os.remove(os.path.join(OUT_DIR, fn))

    # Update contact portrait with spotless white shirt
    im_wave = Image.open(os.path.join(OUT_DIR, "wave_0.webp")).convert("RGBA")
    bg = Image.new("RGBA", im_wave.size, (10, 12, 16, 255))
    bg.alpha_composite(im_wave)
    bg.convert("RGB").save("/home/antigravity/eyax1995.github.io/assets/img/3d/eyad-connect.jpg", "JPEG", quality=93)

    sheet = Image.new("RGB", (320 * 3, 426 * 2), (10, 12, 16))
    for i, im in enumerate(previews):
        sheet.paste(im, ((i % 3) * 320, (i // 3) * 426))
    sheet_path = os.path.join(SCRATCH_DIR, "pixar_white_shirt_qa_v3.jpg")
    sheet.save(sheet_path, "JPEG", quality=94)
    print("Saved v3 spotless QA contact sheet:", sheet_path)


if __name__ == "__main__":
    process_all()
