import sys; sys.path.insert(0,'/home/claude/pharpro/tools')
from social_reel import frame, render
S=[
 dict(dark=True,dur=3.5,top=560,items=[dict(t=0.2,kind='kicker',text='CSV SOP Starter Kit'),dict(t=0.5,kind='title',text='From URS to traceability'),dict(t=1.2,kind='rule'),dict(t=1.4,kind='text',text='7 SOPs · 19 forms · editable Word files')]),
 dict(dur=5.0,items=[dict(t=0.2,kind='kicker',text='One connected sequence'),dict(t=0.5,kind='bold',text='1  User requirements (URS)'),dict(t=0.9,kind='bold',text='2  GxP determination'),dict(t=1.3,kind='bold',text='3  Impact assessment'),dict(t=1.7,kind='bold',text='4  GAMP 5 categorization'),dict(t=2.1,kind='bold',text='5  Functional risk assessment'),dict(t=2.5,kind='bold',text='6  Supplier assessment'),dict(t=2.9,kind='bold',text='7  Traceability matrix')]),
 dict(dur=4.5,items=[dict(t=0.2,kind='kicker',text='Inside every SOP'),dict(t=0.5,kind='title',text='Ready to review and approve'),dict(t=1.3,kind='text',text='Purpose, scope, responsibilities, step-by-step procedure, flowchart and change record'),dict(t=2.4,kind='bold',text='Forms share one numbering and CSRA reference')]),
 dict(dur=4.0,items=[dict(t=0.2,kind='kicker',text='Your branding'),dict(t=0.5,kind='title',text='Add your name and logo'),dict(t=1.3,kind='text',text='26 editable .docx files with [Company Name] and logo placeholders. Company licence.')]),
 dict(dark=True,dur=3.5,top=560,items=[dict(t=0.2,kind='kicker',text='Buy and download'),dict(t=0.5,kind='title',text='pharpro.co/sops'),dict(t=1.1,kind='rule'),dict(t=1.3,kind='text',text='Full kit USD 1,199 · single SOPs USD 250')]),
]
if sys.argv[1]=='check':
    from PIL import Image
    fr=[frame(S[0],3.0),frame(S[1],4.6),frame(S[2],4.2),frame(S[3],3.6),frame(S[4],3.0)]
    sheet=Image.new('RGB',(5*270+60,480+20),(200,200,200))
    for i,f in enumerate(fr): sheet.paste(f.resize((270,480)),(10+i*280,10))
    sheet.save(sys.argv[2])
else:
    render(S,'/home/claude/pharpro/images/social/csv-sop-kit-reel.mp4')
