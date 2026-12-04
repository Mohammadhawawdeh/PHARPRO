"""Branded 1080x1350 social cards for PHARPRO. Usage: from social_card import card; card(path, kicker, title, lines, footer)."""
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1350
NAVY, RED, IVORY, INK, MUTED = (35, 58, 94), (177, 44, 75), (245, 238, 232), (30, 30, 30), (90, 104, 124)
F = '/usr/share/fonts/opentype/inter/'
ARF = '/usr/share/fonts/truetype/noto/NotoSansArabic-Bold.ttf'
import os
LOGO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'images', 'Logo.png')


def font(w, size):
    return ImageFont.truetype(F + {'b': 'Inter-Bold.otf', 'x': 'Inter-ExtraBold.otf', 's': 'Inter-SemiBold.otf', 'r': 'Inter-Regular.otf', 'm': 'Inter-Medium.otf'}[w], size)


def wrap(d, text, f, maxw):
    out, cur = [], ''
    for word in text.split():
        t = (cur + ' ' + word).strip()
        if d.textlength(t, font=f) <= maxw:
            cur = t
        else:
            out.append(cur); cur = word
    if cur:
        out.append(cur)
    return out


def card(path, kicker, title, lines, footer, mono=None):
    im = Image.new('RGB', (W, H), IVORY)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 14], fill=RED)
    lg = Image.open(LOGO).convert('RGBA'); lg.thumbnail((360, 100))
    im.paste(lg, (72, 64), lg)
    y = 220
    fk = font('b', 30)
    d.text((72, y), kicker.upper(), font=fk, fill=RED); y += 62
    ft = font('x', 76)
    for ln in wrap(d, title, ft, W - 144):
        d.text((72, y), ln, font=ft, fill=NAVY); y += 90
    y += 24
    d.rectangle([72, y, 200, y + 8], fill=RED); y += 50
    fl, fb = font('m', 38), font('b', 38)
    fm = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', 34)
    for item in lines:
        if isinstance(item, tuple) and item[0] == 'mono':
            box = [72, y, W - 72, y + 30 + 48 * len(item[1])]
            d.rounded_rectangle(box, 18, fill=NAVY)
            yy = y + 20
            for m in item[1]:
                d.text((100, yy), m, font=fm, fill=(255, 255, 255)); yy += 48
            y = box[3] + 30
            continue
        bold = isinstance(item, tuple) and item[0] == 'b'
        text = item[1] if isinstance(item, tuple) else item
        f = fb if bold else fl
        d.ellipse([76, y + 16, 92, y + 32], fill=RED)
        for i, ln in enumerate(wrap(d, text, f, W - 144 - 44)):
            d.text((116, y), ln, font=f, fill=NAVY if bold else INK); y += 52
        y += 18
    d.rectangle([0, H - 150, W, H], fill=NAVY)
    d.text((72, H - 108), footer, font=font('b', 40), fill=(255, 255, 255))
    im.save(path, optimize=True)
    return path
