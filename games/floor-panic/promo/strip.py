# strip.py <out> <cols> <clip>[:step] ...: the frames of clips side by side, with their times
import sys,json,io,os
from PIL import Image,ImageDraw
D=os.path.dirname(os.path.abspath(__file__))+'/clip/'
out,cols,W=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);rows=[]
for a in sys.argv[4:]:
    n,_,st=a.partition(':');m=json.load(open(D+n+'.json'));f=open(D+n+'.jpgs','rb').read();o=0;P=m.get('pre') or 1;st=int(st or 1);T=[]
    for i,z in enumerate(m['sizes']):
        if i%st==0:T.append((i*P/m['fps'],Image.open(io.BytesIO(f[o:o+z])).convert('RGB')))
        o+=z
    rows.append((n,T))
H=0;cells=[]
for n,T in rows:
    h=round(W*T[0][1].height/T[0][1].width)
    for i,(t,im) in enumerate(T):cells.append((i%cols*W,H+i//cols*(h+12),im.resize((W,h),Image.LANCZOS),'%s %.2f'%(n,t)))
    H+=(len(T)+cols-1)//cols*(h+12)+6
S=Image.new('RGB',(W*cols,H),(44,44,50));d=ImageDraw.Draw(S)
for x,y,im,s in cells:S.paste(im,(x,y+12));d.text((x+3,y),s,fill=(255,225,90))
S.save(out,quality=90);print(S.size)
