#!/usr/bin/env python3
"""Build the Projects card thumbnails.

Reads the raw screenshots in public/*.webp and writes polished 1600x1200 (4:3)
thumbnails to public/thumbs/: a browser window on a dark backdrop tinted with
each project's accent colour and the site's periwinkle accent.

It also writes right-sized (1100px wide) copies of the /design web screenshots to
public/design/ for the card grid; the lightbox still opens the full-size originals.

Run from the repo root:  python3 scripts/make-thumbs.py   (or pass names to limit it)
Needs Pillow. The original screenshots are never modified.
"""
import colorsys
import os
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "public")
OUT = os.path.join(SRC, "thumbs")

W, H = 1600, 1200
WIN_W = 1360
BAR_H = 48
RADIUS = 22
BASE = (10, 10, 11)  # site background #0a0a0b
SITE_ACCENT = (111, 124, 255)  # site accent #6f7cff

# name: (source file, url shown in the address pill, crop box in source pixels,
#        brand accent, sample_accent_from_screenshot?)
# Crop boxes avoid scrollbars, tab bars and blank strips; each window takes the
# aspect ratio of its crop (no stretching), all inside the same 1600x1200 card.
PROJECTS = {
    "m18": ("m18.webp", "m18foods.co.uk", (0, 0, 1975, 1105), (63, 182, 139), False),
    "saleshop": ("saleshop.webp", "saleshopnepal.com", (100, 0, 2748, 1495), (99, 102, 241), True),
    "eld": ("eld.webp", "trip-log-fe.vercel.app", (150, 0, 2700, 1594), (59, 108, 246), True),
    "ozauto": ("ozauto.webp", "ozautobook.com", (100, 0, 2748, 1500), (37, 99, 235), True),
    "snooozle": ("snooozle.webp", "snooozle.com", (150, 0, 2700, 1560), (42, 74, 143), True),
    "kitchen": ("kitchen.webp", "smart-kitchen-s087.netlify.app", (0, 0, 1975, 1130), (62, 169, 129), True),
    "finance": ("finance.webp", "financetracker000.netlify.app", (0, 0, 1975, 1137), (91, 91, 214), True),
    "chatbot": ("chatbot.webp", "localhost:5173", (72, 90, 1362, 896), (59, 130, 246), True),
    "esports": ("esports.webp", "esportscardnepal.com", (0, 0, 1975, 1100), (139, 63, 217), True),
}


# /design card images: name -> source screenshot (resized to 1200px wide, WebP)
DESIGN_VARIANTS = {
    "m18": "m18.webp",
    "esports": "esports.webp",
    "chatbot": "chatbot.webp",
    "finance": "finance.webp",
    "kitchen": "kitchen.webp",
}
DESIGN_OUT = os.path.join(SRC, "design")
DESIGN_WIDTH = 1100


def make_design_variant(name, src):
    img = Image.open(os.path.join(SRC, src)).convert("RGB")
    if img.width > DESIGN_WIDTH:
        img = img.resize((DESIGN_WIDTH, round(img.height * DESIGN_WIDTH / img.width)), Image.LANCZOS)
    path = os.path.join(DESIGN_OUT, f"{name}.webp")
    img.save(path, "WEBP", quality=76, method=6)
    return path, img.size


def load_font(size):
    for path in (
        "/System/Library/Fonts/SFNS.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
        "/Library/Fonts/Arial.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ):
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except OSError:
                pass
    return ImageFont.load_default()


def sample_accent(img, fallback):
    """Average of the most saturated, reasonably bright pixels in the screenshot."""
    small = img.convert("RGB").resize((160, 100))
    picked = []
    for r, g, b in small.getdata():
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if s > 0.45 and 0.3 < v < 0.95:
            picked.append((r, g, b))
    if len(picked) < 40:
        return fallback
    n = len(picked)
    avg = tuple(sum(c[i] for c in picked) // n for i in range(3))
    # keep it rich but not neon
    h, s, v = colorsys.rgb_to_hsv(*(x / 255 for x in avg))
    r, g, b = colorsys.hsv_to_rgb(h, min(1.0, max(s, 0.55)), min(0.95, max(v, 0.6)))
    return (int(r * 255), int(g * 255), int(b * 255))


def glow(color, size, strength):
    """A soft radial glow layer (RGBA) of the given colour."""
    mask = Image.radial_gradient("L").resize((size, size), Image.LANCZOS)
    # PIL's radial gradient reaches 255 only at the corners; stretch it so alpha is 0 at the edge midpoints
    mask = mask.point(lambda p: int(max(0.0, 255 - min(255.0, p * 1.4143)) * strength))
    layer = Image.new("RGBA", (size, size), color + (255,))
    layer.putalpha(mask)
    return layer


def backdrop(accent):
    bg = Image.new("RGBA", (W, H), BASE + (255,))
    # project-coloured glow bottom-left, site-accent glow top-right
    g1 = glow(accent, 1900, 0.62)
    bg.alpha_composite(g1, (-700, H - 1150))
    g2 = glow(SITE_ACCENT, 1500, 0.42)
    bg.alpha_composite(g2, (W - 950, -600))
    # fine film grain so gradients never band
    noise = Image.effect_noise((W, H), 28).convert("RGB")
    noise_rgba = Image.blend(Image.new("RGB", (W, H), (128, 128, 128)), noise, 1.0)
    grain = ImageChops.add(
        bg.convert("RGB"),
        ImageChops.subtract(noise_rgba, Image.new("RGB", (W, H), (128, 128, 128))).point(lambda p: p // 6),
    )
    return grain.convert("RGBA")


def rounded_mask(size, radius):
    """Anti-aliased rounded-rectangle mask (drawn at 4x and downsampled)."""
    k = 4
    m = Image.new("L", (size[0] * k, size[1] * k), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size[0] * k - 1, size[1] * k - 1), radius * k, fill=255)
    return m.resize(size, Image.LANCZOS)


def build_window(shot, url):
    content_h = max(680, min(880, round(WIN_W * shot.height / shot.width)))
    win_h = BAR_H + content_h
    win = Image.new("RGBA", (WIN_W, win_h), (22, 22, 26, 255))
    d = ImageDraw.Draw(win)
    for i, cx in enumerate((30, 54, 78)):
        d.ellipse((cx - 7, BAR_H // 2 - 7, cx + 7, BAR_H // 2 + 7), fill=(64, 64, 72))
    font = load_font(15)
    pill_w, pill_h = 440, 28
    px = (WIN_W - pill_w) // 2
    py = (BAR_H - pill_h) // 2
    d.rounded_rectangle((px, py, px + pill_w, py + pill_h), 14, fill=(11, 11, 13))
    tw = d.textlength(url, font=font)
    d.text((px + (pill_w - tw) / 2, py + 5), url, font=font, fill=(150, 150, 160))
    content = shot.resize((WIN_W, content_h), Image.LANCZOS).convert("RGBA")
    win.paste(content, (0, BAR_H))
    win.putalpha(rounded_mask((WIN_W, win_h), RADIUS))
    return win


def make(name, src, url, box, brand, sample):
    img = Image.open(os.path.join(SRC, src)).convert("RGB")
    accent = sample_accent(img, brand) if sample else brand
    shot = img.crop(box)
    canvas = backdrop(accent)

    win = build_window(shot, url)
    win_h = win.height
    x = (W - WIN_W) // 2
    y = (H - win_h) // 2 - 6

    # soft shadow
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sh = Image.new("L", (W, H), 0)
    sh.paste(rounded_mask((WIN_W, win_h), RADIUS).point(lambda p: int(p * 0.62)), (x, y + 34))
    sh = sh.filter(ImageFilter.GaussianBlur(38))
    shadow.putalpha(sh)
    canvas.alpha_composite(shadow)

    canvas.alpha_composite(win, (x, y))

    # 1px hairline around the window
    k = 4
    line = Image.new("RGBA", (WIN_W * k, win_h * k), (0, 0, 0, 0))
    ImageDraw.Draw(line).rounded_rectangle(
        (1, 1, WIN_W * k - 2, win_h * k - 2), RADIUS * k, outline=(255, 255, 255, 34), width=k * 2
    )
    canvas.alpha_composite(line.resize((WIN_W, win_h), Image.LANCZOS), (x, y))

    out = canvas.convert("RGB")
    path = os.path.join(OUT, f"{name}.webp")
    quality = 84
    while True:
        out.save(path, "WEBP", quality=quality, method=6)
        if os.path.getsize(path) <= 210 * 1024 or quality <= 60:
            break
        quality -= 4
    return path, accent, quality


def main():
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(DESIGN_OUT, exist_ok=True)
    only = set(sys.argv[1:])
    for name, src in DESIGN_VARIANTS.items():
        if only and f"design-{name}" not in only and "design" not in only:
            continue
        path, size = make_design_variant(name, src)
        print(f"design-{name:8s} {size[0]}x{size[1]} {os.path.getsize(path) // 1024}KB -> {os.path.relpath(path, ROOT)}")
    for name, (src, url, box, brand, sample) in PROJECTS.items():
        if only and name not in only:
            continue
        path, accent, q = make(name, src, url, box, brand, sample)
        print(f"{name:9s} accent={accent} q={q} {os.path.getsize(path) // 1024}KB -> {os.path.relpath(path, ROOT)}")


if __name__ == "__main__":
    main()
