"""Sailcloth and panel seams on the bias. Hull registration and sail numbers."""
from lib.texture import *
from lib.marking import bold,serial,letters,italic
from PIL import ImageDraw
n=1024
x,y=grid(n)
fine=noise(n,819)*.027
course=noise(n,26,14)*.034+noise(n,3,6)*.023
a=noise(n,117,8)*.015
fold=x+.25*y+.039*np.cos(4*y-2*x)+.0014*noise(n,4,14)
seam=edges(y-.013*x-.013*np.sin(x*2),.08333)
batten=edges(y+fold*.035,.25)
wrap=(clamp(1-seam*261)**.416)*.165+.082*clamp(1-batten*348)*clamp((x-.53)*7.32)
wrinkle=.029*np.sin(534*fold+.16*np.cos(29*x-19*y)+4*noise(n,6,6))*(.397+.74*x)
weave=clamp(.948+(fine+course+a+wrinkle-wrap))
tex=np.float32([.994,.983,.94])*mono(weave)
luff=clamp(1-edges(x,.25)*183)
tex-=mono(luff)*.057
# Double stitched tape on the bolt rope and a worn panel at the tack.
scuff=clamp(1.52-8.36*np.hypot(x,(1-y)*2))
tex-=mono(scuff)*[.112,.14,.193]
texture('sailcloth',clamp(tex),etc=True)
# All text is on one atlas. Top pairs serve the patrol cutter.
a=Image.new('RGB',(1024,1024),(237,232,213))
d=ImageDraw.Draw(a)
def stamp(w,h,x,y,t,ink=(24,32,44),f=bold,s=.034):
 a.paste(ink,(x,y),letters(t,w,h,f,s))
stamp(920,94,52,17,'COAST GUARD',s=.089)
stamp(820,103,102,138,'CG – 40431',s=.096)
for i,t in enumerate(['4829','632','417','8541','905','1172','143','5096']):
 x,y=(i%4)*256,256+(i//4)*222
 stamp(228 if len(t)==4 else 184,98,x+(14 if len(t)==4 else 36),y+94,t,s=.006)
 stamp(87,48,x+84,y+14,'40',f=italic)
for i,col in enumerate([(204,71,29),(219,134,28),(26,103,152),(26,121,124)]):
 x=i*256
 d.rectangle((x,746,x+255,1011),fill=(240,231,213))
 for j in range(4):
  d.arc((x+23+j*11,776+j*8,x+222-j*11,962-j*8),202,338,fill=col,width=8)
 stamp(185,59,x+32,895,['TARA','TOTO','EVE','FAY'][i],ink=col,f=italic)
surface=np.array(a,dtype=np.float32)/255
surface*=mono(1+.026*fine+.76*course+.027*noise(n,144))
texture('race-numbers',clamp(surface),etc=True)
