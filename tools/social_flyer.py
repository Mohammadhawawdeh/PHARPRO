"""PHARPRO flyer-style post (1080x1350), modelled on the Dec 2026 CSV training flyer.
flyer(path, tag, title, accent, subtitle, facts, band, cards, chips, cta, footer, photo=None)
- facts: [(label, value)] up to 3 boxes under the subtitle
- band: dict(left_small, big, strike, right_bold, right_text)   (red band; strike/right_* optional)
- cards: [(title, subtitle, [bullets])] one or two cards
- chips: [str] (optional)
- cta: (title, subtitle, button)
- footer: [left, middle, right]
- photo: path to an image placed on the right of the hero, faded into the navy (optional)."""
import os
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1350
NAVY, RED, IVORY, INK, PINK, MUTED = (21, 41, 75), (167, 34, 62), (247, 242, 236), (30, 34, 45), (244, 182, 196), (110, 118, 132)
F = '/usr/share/fonts/opentype/inter/'
HERE = os.path.dirname(os.path.abspath(__file__))


def font(w, s):
    return ImageFont.truetype(F + {'b': 'Inter-Bold.otf', 'x': 'Inter-ExtraBold.otf', 'm': 'Inter-Medium.otf', 's': 'Inter-SemiBold.otf', 'r': 'Inter-Regular.otf'}[w], s)


def wrap(d, text, f, maxw):
    out, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= maxw:
            cur = t
        else:
            out.append(cur); cur = w
    return out + ([cur] if cur else [])


def spaced(d, xy, text, f, fill, sp=4):
    x, y = xy
    for ch in text:
        d.text((x, y), ch, font=f, fill=fill); x += d.textlength(ch, font=f) + sp


def flyer(path, tag, title, accent, subtitle, facts, band, cards, chips, cta, footer, photo=None):
    im = Image.new('RGB', (W, H), IVORY); d = ImageDraw.Draw(im)
    HERO = 560
    d.rectangle([0, 0, W, HERO], fill=NAVY)
    if photo:
        ph = Image.open(photo).convert('RGB')
        pw = 430; ph = ph.resize((pw, int(ph.height * pw / ph.width)))
        if ph.height < HERO:
            ph = ph.resize((int(ph.width * HERO / ph.height), HERO))
        ph = ph.crop((ph.width - pw, 0, ph.width, HERO))
        mask = Image.linear_gradient('L').rotate(90).resize((pw, HERO))  # left dark -> right light
        mask = mask.point(lambda v: min(255, int(v * 1.6)))
        im.paste(ph, (W - pw, 0), mask)
    # tag
    ft = font('b', 22); tw = d.textlength(tag.upper(), font=ft) + 4 * len(tag)
    d.rounded_rectangle([56, 48, 56 + tw + 36, 92], 4, fill=RED)
    spaced(d, (74, 58), tag.upper(), ft, (255, 255, 255), 3)
    # title
    y = 118; fT = font('x', 64)
    tw_max = 600 if photo else W - 112
    for ln in wrap(d, title, fT, tw_max):
        d.text((56, y), ln, font=fT, fill=(255, 255, 255)); y += 70
    if accent:
        d.text((56, y), accent, font=fT, fill=PINK); y += 70
    y += 22; fs = font('r', 26)
    for ln in wrap(d, subtitle, fs, tw_max):
        d.text((56, y), ln, font=fs, fill=(225, 230, 238)); y += 36
    y += 18; x = 56
    for lab, val in facts[:3]:
        fl, fv = font('m', 17), font('b', 23)
        lw = sum(d.textlength(ch, font=fl) + 1 for ch in lab.upper())  # matches spaced(..., sp=1)
        bw = max(d.textlength(val, font=fv), lw) + 30
        d.rounded_rectangle([x, y, x + bw, y + 72], 10, outline=(80, 98, 130), width=2, fill=(30, 52, 90))
        spaced(d, (x + 15, y + 12), lab.upper(), fl, (190, 200, 215), 1)
        d.text((x + 15, y + 36), val, font=fv, fill=(255, 255, 255)); x += bw + 12
    # band
    by = HERO; d.rectangle([0, by, W, by + 100], fill=RED)
    x = 56; fsm = font('m', 24); d.text((x, by + 38), band.get('left_small', ''), font=fsm, fill=(255, 255, 255))
    x += d.textlength(band.get('left_small', ''), font=fsm) + 14
    fb = font('x', 50); d.text((x, by + 20), band['big'], font=fb, fill=(255, 255, 255)); x += d.textlength(band['big'], font=fb) + 14
    if band.get('strike'):
        fsk = font('m', 26); d.text((x, by + 36), band['strike'], font=fsk, fill=(240, 190, 200))
        sw = d.textlength(band['strike'], font=fsk); d.line([x, by + 52, x + sw, by + 52], fill=(240, 190, 200), width=2)
    if band.get('right_bold'):
        d.text((W - 56, by + 26), band['right_bold'], font=font('b', 22), fill=(255, 255, 255), anchor='ra')
    if band.get('right_text'):
        d.text((W - 56, by + 56), band['right_text'], font=font('r', 21), fill=(255, 255, 255), anchor='ra')
    # cards
    y = by + 130; n = len(cards); gap = 22; cw = (W - 112 - gap * (n - 1)) // n
    fct, fcs, fcb = font('b', 27), font('r', 17), font('r', 20)
    heights = []
    for i, (ct, cs, bl) in enumerate(cards):
        x = 56 + i * (cw + gap); yy = y + 26
        lines = [wrap(d, b, fcb, cw - 70) for b in bl]
        h = 26 + 34 + (26 if cs else 0) + 14 + sum(len(l) * 27 + 16 for l in lines) + 12
        heights.append(h)
    ch = max(heights)
    for i, (ct, cs, bl) in enumerate(cards):
        x = 56 + i * (cw + gap)
        d.rounded_rectangle([x, y, x + cw, y + ch], 14, fill=(255, 255, 255))
        d.rounded_rectangle([x, y, x + cw, y + 8], 4, fill=NAVY if i == 0 else RED)
        yy = y + 26; d.text((x + 26, yy), ct, font=fct, fill=NAVY); yy += 36
        if cs:
            d.text((x + 26, yy), cs, font=fcs, fill=MUTED); yy += 28
        yy += 10
        for b in bl:
            d.ellipse([x + 28, yy + 8, x + 38, yy + 18], fill=RED if i == 0 else NAVY)
            for ln in wrap(d, b, fcb, cw - 70):
                d.text((x + 50, yy), ln, font=fcb, fill=INK); yy += 27
            yy += 16
    y += ch + 30
    if chips:
        x = 56; fcp = font('s', 19)
        for c in chips:
            cwid = d.textlength(c, font=fcp) + 32
            if x + cwid > W - 56:
                x = 56; y += 52
            d.rounded_rectangle([x, y, x + cwid, y + 42], 21, fill=NAVY); d.text((x + 16, y + 10), c, font=fcp, fill=(255, 255, 255)); x += cwid + 10
        y += 66
    # CTA box pinned above footer
    cy = H - 74 - 128; d.rounded_rectangle([56, cy, W - 56, cy + 112], 16, fill=NAVY)
    d.text((88, cy + 22), cta[0], font=font('b', 32), fill=(255, 255, 255))
    d.text((88, cy + 66), cta[1], font=font('r', 19), fill=(200, 208, 220))
    fbt = font('b', 26); bw = d.textlength(cta[2], font=fbt) + 48
    d.rounded_rectangle([W - 88 - bw, cy + 28, W - 88, cy + 84], 10, fill=RED)
    d.text((W - 88 - bw / 2, cy + 56), cta[2], font=fbt, fill=(255, 255, 255), anchor='mm')
    fy = H - 52; ff = font('b', 19)
    d.text((56, fy), footer[0], font=ff, fill=NAVY, anchor='lm')
    if len(footer) > 1:
        d.text((W // 2, fy), footer[1], font=font('m', 19), fill=MUTED, anchor='mm')
    if len(footer) > 2:
        d.text((W - 56, fy), footer[2], font=ff, fill=NAVY, anchor='rm')
    im.save(path, optimize=True)
    return path
