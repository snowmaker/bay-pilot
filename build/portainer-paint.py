"""Ribbed aluminium house cladding and stencils on the four gantries."""
from lib.texture import *
from lib.marking import letters,bold,regular,serial
from PIL import ImageDraw
N=1024
x,y=grid(N)
rng=np.random.default_rng(3815)
def paint(label,u,v,w,h,col,face=bold,space=.046):
 sheet.paste(col,(u,v),letters(label,w,h,face,space))
sheet=Image.new('RGB',(N,N),(217,204,176));d=ImageDraw.Draw(sheet)
black=(25,42,47);red=(151,45,21);white=(234,223,202);yellow=(241,178,41)
d.rectangle((0,0,1023,433),fill=(226,215,191))
d.line((0,358,1024,358),red,16)
d.line((0,385,1024,385),red,7)
d.line((0,45,1024,45),black,13)
paint('OAKLAND',66,110,892,155,black,bold,.105)
paint('CALIFORNIA',307,293,409,27,red,regular,.175)
d.rectangle((0,442,1023,512),fill=red)
paint('35 TON     /     SAFE WORKING LOAD',110,459,804,34,white,bold,.076)
for i in range(18):
 a=round(i%9*1024/9)
 b=527+i//9*137
 d.rectangle((a,b,a+113,b+136),fill=black)
 d.rectangle((a+7,b+6,a+106,b+129),fill=white,outline=red,width=3)
 paint('Nº',a+45,b+12,24,17,red,regular)
 w=43 if i<9 else 84
 paint(str(i+1),a+(114-w)//2,b+40,w,73,black,bold,.04)
d.rectangle((0,817,1024,926),fill=yellow)
for i in range(-1,9):
 a=i*128
 d.polygon([(a,817),(a+64,817),(a+124,926),(a+60,926)],fill=black)
d.rectangle((0,936,1023,1023),fill=white)
paint('DANGER    •    KEEP CLEAR',85,951,837,48,red,bold,.068)
a=np.float32(sheet)/255
# The large name is painted directly over raised ribs, flanged corners
# and galvanised sheet. Dirt gathers below the gutter and fasteners.
facade=(y<.42)
phase=x*39
flute=np.sin(2*np.pi*phase)+.63*np.sin(4*np.pi*phase+.38)
stain=clamp(noise(N,89,5)*.49+noise(N,142,61)*.163-.29)
drain=clamp(.42-noise(N,161,3)*.3)*np.exp(-y*22)
weld=(abs(x*6-np.rint(x*6))<.011)*facade
stud=weld*(abs(y*22-np.rint(y*22))<.08)
oxide=drain*.47+clamp(stain*1.42)*(.226+np.exp(-abs(y-.39)*36)*.137)*facade
a*=mono(.996+noise(N,12)*.037+noise(N,N)*.024+facade*flute*.079-weld*.16-stud*.35)
a=a*(1-mono(oxide))+np.float32([.379,.216,.085])*mono(oxide)
texture('hoist',clamp(a),etc=True)
