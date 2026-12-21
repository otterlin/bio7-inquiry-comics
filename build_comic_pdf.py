"""
將 00_角色設定基準 與 01_彩頁漫畫PNG 中所有已完成之 A4 彩頁漫畫自動彙整為可列印 PDF。
日後補齊剩餘 10 頁 PNG 後，直接重新執行 `python build_comic_pdf.py` 即可自動更新完整合輯 PDF！
"""
import os
from PIL import Image, ImageDraw, ImageFont

BASE = os.path.dirname(os.path.abspath(__file__))
CHAR_SHEET = os.path.join(BASE, "00_角色設定基準", "皮倫特星球_四角色官方設定基準表.png")
PNG_DIR = os.path.join(BASE, "01_彩頁漫畫PNG")
OUT_PDF = os.path.join(BASE, "自然1上_前兩章_皮倫特星球探究式對話彩頁漫畫合輯.pdf")

EXPECTED_ORDER = [
    "Ch1-1_生命現象_P1.png",
    "Ch1-1_生命現象_P2.png",
    "Ch1-2_細胞_P1.png",
    "Ch1-2_細胞_P2.png",
    "Ch1-3_細胞所需的物質_P1.png",
    "Ch1-3_細胞所需的物質_P2.png",
    "Ch1-4_從細胞到個體_P1.png",
    "Ch1-4_從細胞到個體_P2.png",
    "Ch2-1_食物中的養分_P1.png",
    "Ch2-1_食物中的養分_P2.png",
    "Ch2-2_酵素_P1.png",
    "Ch2-2_酵素_P2.png",
    "Ch2-3_植物如何獲得養分_P1.png",
    "Ch2-3_植物如何獲得養分_P2.png",
    "Ch2-4_動物如何獲得養分_P1.png",
    "Ch2-4_動物如何獲得養分_P2.png",
]

# A4 at 200 DPI: 1654 x 2339
A4_W, A4_H = 1654, 2339


def make_a4_canvas(bg="#FFFDF8"):
    return Image.new("RGB", (A4_W, A4_H), bg)


def fit_to_a4(img: Image.Image, margin=42) -> Image.Image:
    page = make_a4_canvas("#FAF7F0")
    img_rgb = img.convert("RGB")
    max_w = A4_W - margin * 2
    max_h = A4_H - margin * 2
    ratio = min(max_w / img_rgb.width, max_h / img_rgb.height)
    nw, nh = int(img_rgb.width * ratio), int(img_rgb.height * ratio)
    resized = img_rgb.resize((nw, nh), Image.LANCZOS)
    page.paste(resized, ((A4_W - nw) // 2, (A4_H - nh) // 2))
    return page


def build_cover(ready_count: int) -> Image.Image:
    page = make_a4_canvas("#102A36")
    draw = ImageDraw.Draw(page)
    # Decorative gold frame
    draw.rectangle([60, 60, A4_W - 60, A4_H - 60], outline="#D4A024", width=6)
    draw.rectangle([82, 82, A4_W - 82, A4_H - 82], outline="#5C8A97", width=2)

    try:
        f_sub = ImageFont.truetype(r"C:\Windows\Fonts\msjhbd.ttc", 44)
        f_title = ImageFont.truetype(r"C:\Windows\Fonts\msjhbd.ttc", 84)
        f_mid = ImageFont.truetype(r"C:\Windows\Fonts\msjhbd.ttc", 52)
        f_body = ImageFont.truetype(r"C:\Windows\Fonts\msjh.ttc", 36)
    except Exception:
        f_sub = f_title = f_mid = f_body = ImageFont.load_default()

    draw.text((140, 170), "108 課綱 × 115 國中自然第一冊", fill="#FDE68A", font=f_sub)
    draw.text((140, 260), "皮倫特星球", fill="#FFFFFF", font=f_title)
    draw.text((140, 370), "探究式對話彩頁漫畫合輯", fill="#F5CF6B", font=f_title)
    draw.text((140, 495), "第 1 章 生命的特性  ・  第 2 章 養分", fill="#CBD5E1", font=f_mid)

    # Embed official 4-character reference sheet cleanly in center
    if os.path.exists(CHAR_SHEET):
        cs = Image.open(CHAR_SHEET).convert("RGB")
        target_w = A4_W - 240
        target_h = int(cs.height * target_w / cs.width)
        cs_r = cs.resize((target_w, target_h), Image.LANCZOS)
        y0 = 640
        draw.rectangle([112, y0 - 8, 128 + target_w, y0 + target_h + 8], fill="#D4A024")
        page.paste(cs_r, (120, y0))

    info_y = 1480
    lines = [
        "• 官方角色設定鎖定：楓公爵（引導者）、蓮、果果、蔓蔓（平等學習者）",
        "• 教學架構：階段一情境導入 → 階段二探究提問與原理圖解 → 階段三素養評量與歸納",
        f"• 本冊目前收錄完成彩頁：{ready_count} / {len(EXPECTED_ORDER)} 頁 A4 全彩漫畫",
        "• 搭配資源：互動網頁閱讀器 index.html、完整八單元探究式對話腳本、handoff.md",
    ]
    for idx, ln in enumerate(lines):
        draw.text((140, info_y + idx * 72), ln, fill="#E2E8F0", font=f_body)

    draw.text((140, A4_H - 180), "因材網探究式對話技能合作版 V3 ｜ 志銘 × 永祥", fill="#94A3B8", font=f_body)
    return page


def main():
    existing = [fn for fn in EXPECTED_ORDER if os.path.exists(os.path.join(PNG_DIR, fn))]
    pages = [build_cover(len(existing))]
    for fn in existing:
        im = Image.open(os.path.join(PNG_DIR, fn))
        pages.append(fit_to_a4(im))
        print("Added page:", fn, im.size)

    pages[0].save(
        OUT_PDF,
        "PDF",
        resolution=200.0,
        save_all=True,
        append_images=pages[1:],
    )
    print(f"PDF saved ({len(pages)} pages total): {OUT_PDF}")


if __name__ == "__main__":
    main()
