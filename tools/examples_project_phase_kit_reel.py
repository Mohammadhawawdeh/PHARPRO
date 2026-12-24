import sys; sys.path.insert(0,'/home/claude/pharpro/tools')
from social_reel import frame, render
S=[
 dict(dark=True,dur=3.5,top=560,items=[dict(t=0.2,kind='kicker',text='CSV Project Phase Kit'),dict(t=0.5,kind='title',text='After the concept phase'),dict(t=1.2,kind='rule'),dict(t=1.4,kind='text',text='4 SOPs · CSV Master Plan · 6 forms')]),
 dict(dur=5.0,items=[dict(t=0.2,kind='kicker',text='What you get'),dict(t=0.5,kind='bold',text='VMP SOP and form'),dict(t=0.9,kind='bold',text='CSV Master Plan (CSVMP)'),dict(t=1.3,kind='bold',text='GxP design review'),dict(t=1.7,kind='bold',text='Risk-based IQ, OQ, PQ testing'),dict(t=2.1,kind='bold',text='GxP data migration')]),
 dict(dur=4.5,items=[dict(t=0.2,kind='kicker',text='Aligned with'),dict(t=0.5,kind='title',text='GAMP 5 (2nd Ed.), Annex 11 and 15'),dict(t=1.3,kind='text',text='21 CFR Part 11, ICH Q9(R1), PIC/S PI 011-3 and PI 041-1'),dict(t=2.4,kind='bold',text='15 original diagrams in the CSVMP')]),
 dict(dur=4.0,items=[dict(t=0.2,kind='kicker',text='Your branding'),dict(t=0.5,kind='title',text='Add your name and logo'),dict(t=1.3,kind='text',text='11 editable .docx files with [Company Name] and logo placeholders. Company licence.')]),
 dict(dark=True,dur=3.5,top=560,items=[dict(t=0.2,kind='kicker',text='Buy and download'),dict(t=0.5,kind='title',text='pharpro.co'),dict(t=1.1,kind='rule'),dict(t=1.3,kind='text',text='Products › CSV Project Phase Kit · USD 1,199 one-time')]),
]
if sys.argv[1]=='check':
    from PIL import Image
    fr=[frame(S[0],3.0),frame(S[1],4.6),frame(S[2],4.2),frame(S[3],3.6),frame(S[4],3.0)]
    sheet=Image.new('RGB',(5*270+60,480+20),(200,200,200))
    for i,f in enumerate(fr): sheet.paste(f.resize((270,480)),(10+i*280,10))
    sheet.save(sys.argv[2])
else:
    render(S,'/home/claude/pharpro/images/social/csv-project-phase-kit-reel.mp4')
