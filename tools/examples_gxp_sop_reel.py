import sys; sys.path.insert(0,'/home/claude/pharpro/tools')
from social_reel import frame, render
S=[
 dict(dark=True,dur=3.5,top=560,items=[dict(t=0.2,kind='kicker',text='Single SOP · SOP-VA-008'),dict(t=0.5,kind='title',text='Is this system GxP critical?'),dict(t=1.2,kind='rule'),dict(t=1.4,kind='text',text='GxP Determination SOP template')]),
 dict(dur=5.0,items=[dict(t=0.2,kind='kicker',text='Structured questions on'),dict(t=0.6,kind='bold',text='Product quality'),dict(t=1.1,kind='bold',text='Patient safety'),dict(t=1.6,kind='bold',text='Data integrity'),dict(t=2.4,kind='text',text='A documented, consistent decision for every computerized system')]),
 dict(dur=4.5,items=[dict(t=0.2,kind='kicker',text='One reference number'),dict(t=0.5,kind='title',text='Used through the whole life cycle'),dict(t=1.3,kind='text',text='CSRA reference numbering used by all later assessments')]),
 dict(dur=4.5,items=[dict(t=0.2,kind='kicker',text='What you get'),dict(t=0.6,kind='bold',text='The SOP'),dict(t=1.0,kind='bold',text='GxP Determination Form'),dict(t=1.4,kind='bold',text='GxP Determination List'),dict(t=2.2,kind='text',text='Editable Word files with [Company Name] and logo placeholders')]),
 dict(dark=True,dur=3.5,top=560,items=[dict(t=0.2,kind='kicker',text='Instant download'),dict(t=0.5,kind='title',text='pharpro.co/sops'),dict(t=1.1,kind='rule'),dict(t=1.3,kind='text',text='USD 250 one-time · company licence')]),
]
if sys.argv[1]=='check':
    from PIL import Image
    fr=[frame(S[0],3.0),frame(S[1],4.6),frame(S[2],4.2),frame(S[3],4.2),frame(S[4],3.0)]
    sheet=Image.new('RGB',(5*270+60,480+20),(200,200,200))
    for i,f in enumerate(fr): sheet.paste(f.resize((270,480)),(10+i*280,10))
    sheet.save(sys.argv[2])
else:
    render(S,'/home/claude/pharpro/images/social/gxp-determination-sop-reel.mp4')
