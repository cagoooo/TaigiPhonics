"""Generate Favicon, PWA Icons, and 1200x630 Traditional Chinese OG Preview Card for TaigiPhonics."""
from __future__ import annotations

import hashlib
import os
import re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
PUBLIC.mkdir(parents=True, exist_ok=True)

FONT_KAI = r"C:\Windows\Fonts\edukai-4.0.ttf"
FONT_BOLD = r"C:\Windows\Fonts\msjhbd.ttc"
FONT_REG = r"C:\Windows\Fonts\msjh.ttc"
FONT_TAILO = r"C:\Windows\Fonts\segoeuib.ttf"


def load_font(path: str, size: int) -> ImageFont.FreeTypeFont:
    if os.path.exists(path):
        return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def draw_icon(size: int, maskable: bool = False) -> Image.Image:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # 青花藍綠＋朱印紅＋米紙底
    bg_indigo = (14, 82, 99, 255)      # #0e5263
    bg_deep = (10, 58, 71, 255)        # #0a3a47
    paper = (251, 248, 241, 255)       # #fbf8f1
    vermilion = (200, 75, 49, 255)     # #c84b31
    bamboo = (45, 106, 79, 255)        # #2d6a4f
    gold = (234, 179, 8, 255)

    if maskable:
        draw.rectangle([0, 0, size, size], fill=bg_indigo)
    else:
        pad = int(size * 0.04)
        rad = int(size * 0.22)
        draw.rounded_rectangle([pad, pad, size - pad, size - pad], radius=rad, fill=bg_indigo)
        inner_pad = int(size * 0.095)
        draw.rounded_rectangle(
            [inner_pad, inner_pad, size - inner_pad, size - inner_pad],
            radius=int(size * 0.17),
            outline=(251, 248, 241, 80),
            width=max(2, size // 64),
        )

    tile_pad = int(size * (0.20 if maskable else 0.16))
    tx0, ty0, tx1, ty1 = tile_pad, tile_pad, size - tile_pad, size - tile_pad
    draw.rounded_rectangle(
        [tx0, ty0, tx1, ty1],
        radius=int(size * 0.12),
        fill=paper,
        outline=gold,
        width=max(2, size // 64),
    )

    cx, cy = size // 2, size // 2
    guide_color = (200, 75, 49, 55)
    draw.line([(cx, ty0 + 8), (cx, ty1 - 8)], fill=guide_color, width=max(1, size // 128))
    draw.line([(tx0 + 8, cy), (tx1 - 8, cy)], fill=guide_color, width=max(1, size // 128))

    # 主字「台」
    kai_size = int((tx1 - tx0) * 0.68)
    f_kai = load_font(FONT_KAI, kai_size)
    bbox = draw.textbbox((0, 0), "台", font=f_kai)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.text(
        (cx - tw // 2 - bbox[0] - int(size * 0.02), cy - th // 2 - bbox[1]),
        "台",
        font=f_kai,
        fill=bg_deep,
    )

    # Bottom-right vermilion seal badge 「音」 + small bamboo accent dot
    if size >= 48:
        badge_w = int(size * 0.25)
        badge_h = int(size * 0.25)
        bx1 = tx1 + int(size * 0.04)
        by1 = ty1 + int(size * 0.04)
        bx0 = bx1 - badge_w
        by0 = by1 - badge_h
        draw.rounded_rectangle(
            [bx0, by0, bx1, by1],
            radius=int(badge_w * 0.28),
            fill=vermilion,
            outline=paper,
            width=max(2, size // 80),
        )
        f_zy = load_font(FONT_BOLD, int(badge_h * 0.56))
        zb = draw.textbbox((0, 0), "音", font=f_zy)
        zw, zh = zb[2] - zb[0], zb[3] - zb[1]
        draw.text(
            ((bx0 + bx1) // 2 - zw // 2 - zb[0], (by0 + by1) // 2 - zh // 2 - zb[1]),
            "音",
            font=f_zy,
            fill=(255, 255, 255, 255),
        )

        # Top-left small bamboo leaf badge 「形」
        s_w = int(size * 0.20)
        sx0 = tx0 - int(size * 0.03)
        sy0 = ty0 - int(size * 0.03)
        draw.rounded_rectangle(
            [sx0, sy0, sx0 + s_w, sy0 + s_w],
            radius=int(s_w * 0.30),
            fill=bamboo,
            outline=paper,
            width=max(2, size // 96),
        )
        f_sm = load_font(FONT_BOLD, int(s_w * 0.54))
        sb = draw.textbbox((0, 0), "形", font=f_sm)
        draw.text(
            (sx0 + s_w // 2 - (sb[2] - sb[0]) // 2 - sb[0], sy0 + s_w // 2 - (sb[3] - sb[1]) // 2 - sb[1]),
            "形",
            font=f_sm,
            fill=(255, 255, 255, 255),
        )

    return img


def draw_og_preview() -> Image.Image:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), (251, 248, 241))
    draw = ImageDraw.Draw(img)

    # Top tricolor brand bar （青花藍綠／朱紅／竹綠）
    draw.rectangle([0, 0, 560, 14], fill=(14, 82, 99))
    draw.rectangle([560, 0, 920, 14], fill=(200, 75, 49))
    draw.rectangle([920, 0, W, 14], fill=(45, 106, 79))

    # Right-side indigo panel
    draw.rounded_rectangle([752, 44, 1152, 586], radius=34, fill=(14, 82, 99))

    # Big Calligraphy Grid Card ：大字「台」＋臺羅 tâi
    draw.rounded_rectangle([792, 82, 1112, 398], radius=28, fill=(251, 248, 241), outline=(234, 179, 8), width=4)
    gx, gy = 952, 224
    draw.line([(gx, 100), (gx, 344)], fill=(230, 195, 185), width=2)
    draw.line([(812, gy), (1092, gy)], fill=(230, 195, 185), width=2)

    f_big_kai = load_font(FONT_KAI, 188)
    bb = draw.textbbox((0, 0), "台", font=f_big_kai)
    cw, ch = bb[2] - bb[0], bb[3] - bb[1]
    draw.text((gx - cw // 2 - bb[0], gy - ch // 2 - bb[1] - 10), "台", font=f_big_kai, fill=(10, 58, 71))

    # 字卡下方的臺羅
    f_py = load_font(FONT_TAILO, 27)
    py_txt = "Tâi-gí jī-im jī-hîng"
    pb = draw.textbbox((0, 0), py_txt, font=f_py)
    pw = pb[2] - pb[0]
    ph = pb[3] - pb[1]
    px0 = gx - pw // 2 - 20
    py0 = 334
    draw.rounded_rectangle([px0, py0, px0 + pw + 40, py0 + 44], radius=22, fill=(253, 240, 236), outline=(200, 75, 49), width=2)
    draw.text((gx - pw // 2 - pb[0], py0 + (44 - ph) // 2 - pb[1]), py_txt, font=f_py, fill=(200, 75, 49))

    # Right panel bottom stats pills
    f_stat_num = load_font(FONT_BOLD, 30)
    f_stat_lbl = load_font(FONT_REG, 20)
    for box, num_txt, lbl_txt, bg_c, num_c, lbl_c in [
        ((792, 424, 944, 548), "200 題", "15 分鐘模擬", (27, 116, 134), (254, 240, 138), (226, 232, 240)),
        ((960, 424, 1112, 548), "800 題", "國小＋國中", (45, 106, 79), (255, 255, 255), (209, 250, 229)),
    ]:
        draw.rounded_rectangle(list(box), radius=20, fill=bg_c)
        mid_x = (box[0] + box[2]) // 2
        nb = draw.textbbox((0, 0), num_txt, font=f_stat_num)
        draw.text((mid_x - (nb[2] - nb[0]) // 2 - nb[0], box[1] + 24), num_txt, font=f_stat_num, fill=num_c)
        lb = draw.textbbox((0, 0), lbl_txt, font=f_stat_lbl)
        draw.text((mid_x - (lb[2] - lb[0]) // 2 - lb[0], box[1] + 76), lbl_txt, font=f_stat_lbl, fill=lbl_c)

    # Left content block
    f_badge = load_font(FONT_BOLD, 22)
    badge_txt = "全國語文競賽・臺灣台語・國小組・國中組"
    b_box = draw.textbbox((0, 0), badge_txt, font=f_badge)
    bw = b_box[2] - b_box[0]
    bh = b_box[3] - b_box[1]
    bx0, by0 = 64, 64
    draw.rounded_rectangle([bx0, by0, bx0 + bw + 48, by0 + 48], radius=24, fill=(253, 240, 236), outline=(200, 75, 49), width=2)
    draw.text((bx0 + 24 - b_box[0], by0 + (48 - bh) // 2 - b_box[1]), badge_txt, font=f_badge, fill=(200, 75, 49))

    f_title = load_font(FONT_BOLD, 62)
    draw.text((64, 138), "臺灣台語字音字形", font=f_title, fill=(10, 58, 71))
    draw.text((64, 218), "國小・國中訓練平台", font=f_title, fill=(14, 82, 99))

    f_sub = load_font(FONT_REG, 27)
    draw.text((64, 314), "取材自教育部辭典，每一題都能聽真人發音", font=f_sub, fill=(71, 85, 105))

    chips = [
        ("臺羅拼組鍵盤", (14, 82, 99)),
        ("九宮格盲寫自評", (200, 75, 49)),
        ("80 組字音字形對決", (45, 106, 79)),
        ("紙本模擬卷列印", (180, 83, 9)),
    ]
    f_chip = load_font(FONT_BOLD, 23)
    cx_pos, cy_pos = 64, 382
    for idx, (label, color) in enumerate(chips):
        col = idx % 2
        row = idx // 2
        x0 = cx_pos + col * 320
        y0 = cy_pos + row * 64
        draw.rounded_rectangle([x0, y0, x0 + 296, y0 + 48], radius=24, fill=(255, 255, 255), outline=color, width=2)
        draw.ellipse([x0 + 18, y0 + 17, x0 + 32, y0 + 31], fill=color)
        draw.text((x0 + 44, y0 + 10), label, font=f_chip, fill=color)

    draw.line([(64, 530), (708, 530)], fill=(225, 214, 193), width=2)
    f_foot = load_font(FONT_BOLD, 24)
    draw.text((64, 548), "桃園市龍潭區石門國民小學  ・  阿凱老師設計開發", font=f_foot, fill=(71, 85, 105))

    return img


def main() -> None:
    draw_icon(512, maskable=False).save(PUBLIC / "icon-512.png")
    draw_icon(192, maskable=False).save(PUBLIC / "icon-192.png")
    draw_icon(180, maskable=False).save(PUBLIC / "apple-touch-icon.png")
    draw_icon(32, maskable=False).save(PUBLIC / "favicon-32.png")
    draw_icon(16, maskable=False).save(PUBLIC / "favicon-16.png")
    draw_icon(512, maskable=True).save(PUBLIC / "icon-maskable-512.png")
    draw_icon(192, maskable=True).save(PUBLIC / "icon-maskable-192.png")

    ico_src = draw_icon(256, maskable=False)
    ico_src.save(PUBLIC / "favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])

    og_path = PUBLIC / "og-preview.png"
    draw_og_preview().save(og_path, format="PNG", optimize=True)

    og_hash = hashlib.sha256(og_path.read_bytes()).hexdigest()[:12]
    index_path = ROOT / "index.html"
    html = index_path.read_text(encoding="utf-8")
    html = re.sub(r"og-preview\.png\?v=[A-Za-z0-9_]+", f"og-preview.png?v={og_hash}", html)
    index_path.write_text(html, encoding="utf-8", newline="\n")

    print(f"Assets generated successfully! OG hash = {og_hash}, size = {og_path.stat().st_size} bytes")


if __name__ == "__main__":
    main()
