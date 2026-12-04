"""PHARPRO vertical reel (1080x1920, 30 fps) from simple animated scenes.
scene = dict(dark=bool, dur=seconds, items=[dict(t=appear_time, kind='kicker'|'title'|'text'|'bold'|'mono'|'logo', text=..., lines=[...])])
render(scenes, out_mp4, frames_dir=None) ; frame(scene, t) -> PIL image (for checking)."""
import os, subprocess, shutil, tempfile
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
NAVY, RED, IVORY, INK, PINK = (35, 58, 94), (177, 44, 75), (245, 238, 232), (30, 30, 30), (245, 194, 206)
HERE = os.path.dirname(os.path.abspath(__file__))
LOGO = os.path.join(HERE, '..', 'images', 'Logo.png')
F = '/usr/share/fonts/opentype/inter/'
MONO = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
_logo = None


def font(w, s):
    return ImageFont.truetype(F + {'b': 'Inter-Bold.otf', 'x': 'Inter-ExtraBold.otf', 'm': 'Inter-Medium.otf'}[w], s)


def wrap(d, text, f, maxw):
    out, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= maxw:
            cur = t
        else:
            out.append(cur); cur = w
    return out + ([cur] if cur else [])


def ease(x):
    x = max(0.0, min(1.0, x)); return 1 - (1 - x) ** 3


def frame(sc, t):
    global _logo
    dark = sc.get('dark')
    bg, fg, acc = (NAVY, (255, 255, 255), PINK) if dark else (IVORY, NAVY, RED)
    base = Image.new('RGB', (W, H), bg)
    d0 = ImageDraw.Draw(base)
    d0.rectangle([0, 0, W, 16], fill=RED)
    if _logo is None:
        _logo = Image.open(LOGO).convert('RGBA'); _logo.thumbnail((420, 110))
    if dark:
        d0.rounded_rectangle([70, 90, 70 + _logo.width + 40, 90 + _logo.height + 30], 20, fill=(255, 255, 255))
        base.paste(_logo, (90, 105), _logo)
    else:
        base.paste(_logo, (80, 100), _logo)
    d0.text((W // 2, H - 110), 'pharpro.co', font=font('b', 40), fill=acc, anchor='mm')
    y = sc.get('top', 420)
    for it in sc['items']:
        p = ease((t - it['t']) / 0.45)
        layer = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
        k, y0 = it['kind'], y
        if k == 'kicker':
            f = font('b', 40); d.text((80, y), it['text'].upper(), font=f, fill=acc); y += 80
        elif k in ('title', 'text', 'bold'):
            f = {'title': font('x', 104), 'text': font('m', 56), 'bold': font('b', 58)}[k]
            col = fg if k != 'text' or dark else INK
            for ln in wrap(d, it['text'], f, W - 160):
                d.text((80, y), ln, font=f, fill=col); y += int(f.size * 1.22)
            y += 30 if k == 'title' else 26
        elif k == 'mono':
            f = ImageFont.truetype(MONO, it.get('size', 50)); h = 50 + int(f.size * 1.45) * len(it['lines'])
            d.rounded_rectangle([70, y, W - 70, y + h], 24, fill=RED if not dark else (255, 255, 255))
            yy = y + 28
            for ln in it['lines']:
                d.text((100, yy), ln, font=f, fill=(255, 255, 255) if not dark else NAVY); yy += int(f.size * 1.45)
            y += h + 40
        elif k == 'rule':
            d.rectangle([80, y, 240, y + 10], fill=RED); y += 60
        if p <= 0:
            continue
        a = layer.split()[3].point(lambda v: int(v * p))
        layer.putalpha(a)
        off = int((1 - p) * 50)
        base.paste(layer, (0, off), layer)
    # fade from/to background at scene edges
    dur = sc['dur']; e = min(1, t / 0.25, (dur - t) / 0.25)
    if e < 1:
        base = Image.blend(Image.new('RGB', (W, H), bg), base, max(0, e))
    return base


def render(scenes, out):
    tmp = tempfile.mkdtemp()
    parts = []
    for i, sc in enumerate(scenes):
        part = os.path.join(tmp, f'p{i}.mp4'); part_tmp = os.path.join(tmp, f'p{i}.tmp.mp4')
        n = int(round(sc['dur'] * FPS))
        pr = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                               '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', part_tmp], stdin=subprocess.PIPE)
        for fno in range(n):
            pr.stdin.write(frame(sc, fno / FPS).tobytes())
        pr.stdin.close()
        assert pr.wait() == 0
        os.rename(part_tmp, part); parts.append(part)
    lst = os.path.join(tmp, 'list.txt')
    open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
    joined = os.path.join(tmp, 'joined.mp4')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', joined], check=True)
    total = sum(s['dur'] for s in scenes)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', joined, '-f', 'lavfi', '-t', str(total), '-i', 'anullsrc=r=44100:cl=stereo',
                    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-shortest', '-movflags', '+faststart', out + '.tmp.mp4'], check=True)
    os.rename(out + '.tmp.mp4', out)
    shutil.rmtree(tmp)
    return out
