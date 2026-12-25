"""Merry Christmas 2026 reel (1080x1920, 30 fps, 16 s): falling snow, star, greeting, transparent logo.
python3 tools/examples_christmas_reel.py check  -> contact sheet in /tmp/xmas_reel_check.png
python3 tools/examples_christmas_reel.py        -> images/social/merry-christmas-2026-reel.mp4"""
import math, os, random, subprocess, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from social_brand import font, logo, NAVY, RED, WHITE

W, H, FPS, DUR = 1080, 1920, 30, 16.0
OUT = os.path.join(os.path.dirname(__file__), '..', 'images', 'social', 'merry-christmas-2026-reel.mp4')
GOLD = (240, 200, 120); PINK = (225, 190, 200); SOFT = (215, 225, 238)

# logo with navy parts turned white so it reads on the navy background
LG = logo.copy(); r = 300 / max(LG.size); LG = LG.resize((int(LG.width * r), int(LG.height * r)), Image.LANCZOS)
px = LG.load()
for y in range(LG.height):
    for x in range(LG.width):
        a, b, c, al = px[x, y]
        if al and c > a + 10: px[x, y] = (255, 255, 255, al)

random.seed(11)
FLAKES = [(random.uniform(0, W), random.uniform(0, H), random.choice([2, 3, 3, 4, 5, 6]),
           random.uniform(40, 110), random.uniform(0, 6.28), random.randint(90, 220)) for _ in range(170)]

def ease(x): x = max(0.0, min(1.0, x)); return 1 - (1 - x) ** 3
def fade(t, start, d=0.8): return ease((t - start) / d)

def star(d, cx, cy, R, fill):
    pts = []
    for i in range(10):
        a = math.pi / 2 + i * math.pi / 5; rr = R if i % 2 == 0 else R * 0.42
        pts.append((cx + rr * math.cos(a), cy - rr * math.sin(a)))
    d.polygon(pts, fill=fill)

def text_layer(t):
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    def ctext(s, y, f, col, k):
        if k <= 0: return
        tw = d.textlength(s, font=f); d.text(((W - tw) / 2, y + 40 * (1 - k)), s, font=f, fill=col + (int(255 * k),))
    # star: pops in, then gently twinkles
    k = fade(t, 0.4, 1.0)
    if k > 0:
        R = 95 * k * (1 + 0.06 * math.sin(t * 3))
        glow = int(60 * k)
        for g in range(4, 0, -1): star(d, W / 2, 470, R + g * 9, GOLD + (glow // g,))
        star(d, W / 2, 470, R, GOLD + (int(255 * k),))
    ctext('Merry Christmas', 640, font('ExtraBold', 112), WHITE, fade(t, 1.4))
    ctext('and a Happy New Year', 785, font('Bold', 58), PINK, fade(t, 2.3))
    k = fade(t, 3.0)
    if k > 0: d.rounded_rectangle([W / 2 - 70 * k, 900, W / 2 + 70 * k, 909], radius=4, fill=RED + (255,))
    lines = ['Thank you to our clients and partners', 'for your trust in 2026.', 'Wishing you peace, health and success', 'in the year ahead.']
    for i, l in enumerate(lines): ctext(l, 970 + i * 60, font('Medium', 40), SOFT, fade(t, 3.6 + i * 0.5))
    k = fade(t, 6.6, 1.0)
    if k > 0:
        lg = LG.copy(); lg.putalpha(lg.getchannel('A').point(lambda v: int(v * k)))
        lay.alpha_composite(lg, ((W - lg.width) // 2, int(1330 + 30 * (1 - k))))
    ctext('pharpro.co', 1690, font('SemiBold', 36), WHITE, fade(t, 7.4))
    return lay

def frame(t):
    im = Image.new('RGBA', (W, H), NAVY + (255,)); d = ImageDraw.Draw(im)
    for x0, y0, rr, sp, ph, al in FLAKES:
        y = (y0 + sp * t) % (H + 20) - 10; x = x0 + 18 * math.sin(t * 0.8 + ph)
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(255, 255, 255, al))
    im.alpha_composite(text_layer(t))
    k = min(1.0, t / 0.4, (DUR - t) / 0.6)  # fade from/to navy at the ends
    if k < 1: im = Image.blend(Image.new('RGBA', (W, H), NAVY + (255,)), im, max(0.0, k))
    return im.convert('RGB')

if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'check':
        ts = [1.0, 2.5, 4.5, 7.0, 12.0]
        sheet = Image.new('RGB', (len(ts) * 280 + 10, 500), (200, 200, 200))
        for i, t in enumerate(ts): sheet.paste(frame(t).resize((270, 480)), (10 + i * 280, 10))
        sheet.save('/tmp/claude-0/xmas_reel_check.png' if os.path.isdir('/tmp/claude-0') else '/tmp/xmas_reel_check.png')
    else:
        tmp = OUT + '.v.mp4'
        p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                              '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', tmp], stdin=subprocess.PIPE)
        for n in range(int(DUR * FPS)): p.stdin.write(frame(n / FPS).tobytes())
        p.stdin.close(); assert p.wait() == 0
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-f', 'lavfi', '-t', str(DUR), '-i', 'anullsrc=r=44100:cl=stereo',
                        '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-shortest', '-movflags', '+faststart', OUT + '.tmp.mp4'], check=True)
        os.replace(OUT + '.tmp.mp4', OUT); os.remove(tmp)
