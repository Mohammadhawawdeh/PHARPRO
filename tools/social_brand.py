"""Facebook/Instagram profile picture and Facebook cover, matching the website and LinkedIn brand."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
F='/usr/share/fonts/opentype/inter/'
def font(w,s): return ImageFont.truetype(F+f'Inter-{w}.otf',s)
NAVY=(35,58,94); RED=(177,44,75); IVORY=(245,238,232); WHITE=(255,255,255)
logo=Image.open('images/pharpro_master_official_transparent.png').convert('RGBA')
bbox=logo.getbbox(); logo=logo.crop(bbox)

def profile(out,size=1080):
    im=Image.new('RGB',(size,size),WHITE)
    # fit logo inside ~62% of the circle diameter
    target=int(size*0.62); r=target/max(logo.size); lg=logo.resize((int(logo.width*r),int(logo.height*r)),Image.LANCZOS)
    im.paste(lg,((size-lg.width)//2,(size-lg.height)//2+int(size*0.01)),lg)
    im.save(out,quality=95)

def pill(draw_im, cx, cy, L):
    """website capsule: rotated -22deg, navy left half, red right half, white band"""
    w,h=int(L),int(L*0.457); s=4
    cap=Image.new('RGBA',(w*s,h*s),(0,0,0,0)); d=ImageDraw.Draw(cap)
    mask=Image.new('L',cap.size,0); ImageDraw.Draw(mask).rounded_rectangle([0,0,w*s-1,h*s-1],radius=h*s//2,fill=255)
    d.rectangle([0,0,w*s//2,h*s],fill=NAVY); d.rectangle([w*s//2,0,w*s,h*s],fill=RED)
    band=int(w*s*0.065); d.rectangle([w*s//2-band//2,0,w*s//2+band//2,h*s],fill=WHITE)
    cap.putalpha(mask); cap=cap.resize((w,h),Image.LANCZOS).rotate(22,expand=True,resample=Image.BICUBIC)
    draw_im.alpha_composite(cap,(int(cx-cap.width/2),int(cy-cap.height/2)))

def cover(out,W=1640,H=924):
    im=Image.new('RGBA',(W,H),NAVY+(255,))
    ph=Image.open('images/social/assets/trainer-photo.jpg').convert('RGB')
    # paint out the old badge row by row with the wall colour just left of it
    px_=ph.load()
    for y in range(22,160):
        c=px_[316,y]
        for x in range(316,466): px_[x,y]=c
    patch=ph.crop((296,10,466,175)).filter(ImageFilter.GaussianBlur(6)); ph.paste(patch,(296,10))
    ph=ph.crop((40,0,462,660))
    sc=H/ph.height; ph=ph.resize((int(ph.width*sc),H),Image.LANCZOS)
    px=W-ph.width; dy=80
    top=ph.crop((0,0,ph.width,6)).resize((ph.width,dy+6)).filter(ImageFilter.GaussianBlur(4))
    im.paste(top,(px,0)); im.paste(ph,(px,dy))
    fw=420; fade=Image.new('L',(fw,H))
    dd=ImageDraw.Draw(fade)
    for x in range(fw): dd.line([(x,0),(x,H)],fill=int(255*(1-x/fw)**1.4))
    grad=Image.new('RGBA',(fw,H),NAVY+(255,)); grad.putalpha(fade); im.alpha_composite(grad,(px,0))
    d=ImageDraw.Draw(im)
    x0=300; y0=190
    # white logo tile, same artwork as LinkedIn and the website
    T=210; tile=Image.new('RGBA',(T,T),(0,0,0,0)); ImageDraw.Draw(tile).rounded_rectangle([0,0,T-1,T-1],radius=26,fill=WHITE)
    r=(T*0.78)/max(logo.size); lg=logo.resize((int(logo.width*r),int(logo.height*r)),Image.LANCZOS)
    tile.alpha_composite(lg,((T-lg.width)//2,(T-lg.height)//2)); im.alpha_composite(tile,(x0,y0))
    d.text((x0+240,y0+52),'PHARPRO',font=font('ExtraBold',64),fill=WHITE)
    d.text((x0+243,y0+128),'CONSULTATION COMPANY',font=font('SemiBold',24),fill=(225,190,200))
    y1=y0+260
    d.text((x0,y1),'Pharmaceutical compliance,',font=font('Bold',46),fill=WHITE)
    d.text((x0,y1+57),'validation and training',font=font('Bold',46),fill=WHITE)
    d.text((x0,y1+138),'CSV  \u00b7  CQV  \u00b7  QA  \u00b7  Supplier audits  \u00b7  GMP training',font=font('Medium',26),fill=(210,220,235))
    t='pharpro.co   |   Amman, Jordan'
    f=font('SemiBold',26); tw=d.textlength(t,font=f)
    d.rounded_rectangle([x0,y1+196,x0+tw+48,y1+250],radius=27,fill=RED)
    d.text((x0+24,y1+207),t,font=f,fill=WHITE)
    im.convert('RGB').save(out,quality=93)

if __name__=='__main__':
    import os; os.makedirs('images/social/brand',exist_ok=True)
    profile('images/social/brand/pharpro-profile-1080.jpg')
    cover('images/social/brand/pharpro-facebook-cover-1640x924.jpg')
