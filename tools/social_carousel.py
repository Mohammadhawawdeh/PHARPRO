"""PHARPRO carousel slides (1080x1350) + PDF for LinkedIn document posts.
slides = [dict(kind='cover'|'body'|'cta', kicker=..., title=..., lines=[...], footer=...)]
make(slug, slides) -> (list of png paths, pdf path)."""
import os
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1350
NAVY, RED, IVORY, INK = (35, 58, 94), (177, 44, 75), (245, 238, 232), (30, 30, 30)
HERE = os.path.dirname(os.path.abspath(__file__))
LOGO = os.path.join(HERE, '..', 'images', 'Logo.png')
F = '/usr/share/fonts/opentype/inter/'
MONO = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'


def font(w, s):
    return ImageFont.truetype(F + {'b': 'Inter-Bold.otf', 'x': 'Inter-ExtraBold.otf', 'm': 'Inter-Medium.otf', 's': 'Inter-SemiBold.otf'}[w], s)


def wrap(d, text, f, maxw):
    out, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= maxw:
            cur = t
        else:
            out.append(cur); cur = w
    return out + ([cur] if cur else [])


def slide(s, i, n):
    dark = s.get('kind') in ('cover', 'cta')
    bg, fg, acc = (NAVY, (255, 255, 255), (245, 194, 206)) if dark else (IVORY, NAVY, RED)
    im = Image.new('RGB', (W, H), bg); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 14], fill=RED)
    if dark:
        d.rounded_rectangle([60, 56, 440, 160], 18, fill=(255, 255, 255))
        lg = Image.open(LOGO).convert('RGBA'); lg.thumbnail((340, 90)); im.paste(lg, (80, 66), lg)
    else:
        lg = Image.open(LOGO).convert('RGBA'); lg.thumbnail((300, 80)); im.paste(lg, (72, 60), lg)
    d.text((W - 72, 92), f'{i}/{n}', font=font('b', 34), fill=acc, anchor='ra')
    y = 300 if s.get('kind') == 'cover' else 230
    if s.get('kicker'):
        d.text((72, y), s['kicker'].upper(), font=font('b', 30), fill=acc); y += 64
    ft = font('x', 96 if s.get('kind') == 'cover' else 70)
    for ln in wrap(d, s['title'], ft, W - 144):
        d.text((72, y), ln, font=ft, fill=fg); y += int(ft.size * 1.18)
    y += 20; d.rectangle([72, y, 200, y + 8], fill=RED); y += 50
    fl, fb, fm = font('m', 48), font('b', 48), ImageFont.truetype(MONO, 40)
    for it in s.get('lines', []):
        if isinstance(it, tuple) and it[0] == 'mono':
            h = 38 + 58 * len(it[1])
            d.rounded_rectangle([72, y, W - 72, y + h], 18, fill=RED if not dark else (255, 255, 255))
            yy = y + 22
            for m in it[1]:
                d.text((100, yy), m, font=fm, fill=(255, 255, 255) if not dark else NAVY); yy += 58
            y += h + 34; continue
        bold = isinstance(it, tuple) and it[0] == 'b'
        t = it[1] if isinstance(it, tuple) else it
        f = fb if bold else fl
        d.ellipse([76, y + 21, 96, y + 41], fill=RED if not dark else acc)
        for ln in wrap(d, t, f, W - 190):
            d.text((118, y), ln, font=f, fill=fg if bold or dark else INK); y += 66
        y += 28
    if s.get('kind') != 'cta' and i < n:
        d.text((W - 72, H - 96), 'Swipe →', font=font('b', 34), fill=acc, anchor='ra')
    d.text((72, H - 96), s.get('footer', 'pharpro.co'), font=font('b', 34), fill=acc if dark else NAVY)
    return im


def make(slug, slides, outdir=None):
    outdir = outdir or os.path.join(HERE, '..', 'images', 'social', slug)
    os.makedirs(outdir, exist_ok=True)
    ims = [slide(s, i + 1, len(slides)) for i, s in enumerate(slides)]
    paths = []
    for i, im in enumerate(ims, 1):
        p = os.path.join(outdir, f'{i}.png'); im.save(p, optimize=True); paths.append(p)
    pdf = os.path.join(outdir, f'{slug}.pdf')
    ims[0].save(pdf, save_all=True, append_images=ims[1:], resolution=150)
    return paths, pdf
