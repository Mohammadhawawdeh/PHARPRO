import sys; sys.path.insert(0,'/home/claude/pharpro/tools')
from social_reel import frame, render
S=[
 dict(dark=True,dur=3.5,top=560,items=[dict(t=0.2,kind='kicker',text='Pharma 30 Seconds Training'),dict(t=0.5,kind='title',text='How to calculate MACO'),dict(t=1.2,kind='rule'),dict(t=1.4,kind='text',text='Cleaning validation limits in 20 seconds')]),
 dict(dur=4.5,items=[dict(t=0.2,kind='kicker',text='The health-based formula'),dict(t=0.5,kind='title',text='Start with the PDE'),dict(t=1.3,kind='mono',size=56,lines=['MACO = PDE × MBS','       ÷ MDD'])]),
 dict(dur=5.5,items=[dict(t=0.2,kind='kicker',text='What each term means'),dict(t=0.6,kind='bold',text='PDE'),dict(t=0.7,kind='text',text='Permitted daily exposure of the previous product'),dict(t=1.9,kind='bold',text='MBS'),dict(t=2.0,kind='text',text='Minimum batch size of the next product'),dict(t=3.2,kind='bold',text='MDD'),dict(t=3.3,kind='text',text='Maximum daily dose of the next product')]),
 dict(dur=4.5,items=[dict(t=0.2,kind='kicker',text='Then'),dict(t=0.5,kind='title',text='Turn it into sampling limits'),dict(t=1.3,kind='text',text='Divide by the shared surface area, then scale to swab area or rinse volume'),dict(t=2.4,kind='bold',text='Using 1/1000 dose or 10 ppm too? Take the lowest result.')]),
 dict(dark=True,dur=3.0,top=560,items=[dict(t=0.2,kind='kicker',text='Free guide + Excel calculator'),dict(t=0.5,kind='title',text='pharpro.co/maco'),dict(t=1.1,kind='rule'),dict(t=1.3,kind='text',text='Excel MACO Calculator: USD 79')]),
]
if sys.argv[1]=='check':
    from PIL import Image
    fr=[frame(S[0],3.0),frame(S[1],4.0),frame(S[2],5.0),frame(S[3],4.0),frame(S[4],2.6)]
    sheet=Image.new('RGB',(5*270+60,480+20),(200,200,200))
    for i,f in enumerate(fr): sheet.paste(f.resize((270,480)),(10+i*280,10))
    sheet.save('/tmp/reel_check.png')
else:
    render(S,'/home/claude/pharpro/images/social/maco-reel.mp4')
