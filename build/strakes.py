"""Close detail around the boarding gate. Exactly 128 samples per metre.
Blend it into the developed hull coordinates beyond the pilot station.
"""
from lib.texture import *
from lib.marking import *
import json
N=1536
m=N/12
rng=np.random.default_rng(38128)
xx,yy=grid(N)
x=117+xx*12
y=10.83-yy*12
def X(x):return int(round((x-117)*m))
def Y(y):return int(round((10.83-y)*m))
def bell(x,r):return np.exp(-np.minimum((x/r)**2,36))
def Nf(nx,ny=None):
 a=rng.standard_normal((ny or nx,nx),dtype=np.float32)
 return cv2.resize(a,(N,N),interpolation=cv2.INTER_CUBIC)
def metal(name,size):
 a=grey(read(name,1024))
 return cv2.remap((a-a.mean())/a.std(),x*(1024/size),-y*(1024/size),interpolation=cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
coat=metal('green_metal_rust',4.224)
old=metal('rusty_metal_03',3.786)
field=metal('rusty_painted_metal',9.793)
grain=Nf(N)
salt=Nf(406,63)
run=Nf(989,8)
scab=Nf(232,81)
course=y+.42
panel=np.floor(course/1.88)
v=edges(course,1.88)
u=edges(x+np.mod(panel,3)*3.03,9.66)
warp=grain*.00126+Nf(117)*.00167
joint=bell(u+warp,.0113)+bell(v+warp,.0119)
slag=clamp(joint)*(.83+.162*grain+.081*old)
edge=bell(u,.071)+bell(v,.048)
plate=rng.standard_normal((16,29),dtype=np.float32)[np.int32(panel+3),np.int32(np.floor((x+np.mod(panel,3)*3.03)/9.66))]
cut=125.463365
down=10.4-y
scuff=np.zeros_like(xx)
drips=np.zeros_like(xx)
def mark(a,p,h,rx,ry,gain,drip=False):
 i,j=max(0,X(p-2.5*rx)),min(N,X(p+2.5*rx))
 k,l=max(0,Y(h+(.186 if drip else 2.51*ry))),min(N,Y(h-2.5*ry))
 f=x[k:l,i:j]-p;g=h-y[k:l,i:j]
 if drip:
  d=bell(f*(1+.51*clamp(g/ry)),rx)*clamp(1-g/ry)*clamp((g+.051)*18)
 else:
  d=bell(f,rx)*bell(g,ry)
 a[k:l,i:j]+=d*gain
for i in range(121):
 mark(drips,rng.uniform(117,129),10.73,rng.uniform(.007,.112),rng.uniform(.636,9.49),rng.uniform(.107,.86),True)
for i in range(107):
 a=rng.integers(1,6)
 mark(drips,rng.uniform(117,129),1.88*a-.42,rng.uniform(.006,.079),rng.uniform(.171,1.571),rng.uniform(.087,.478),True)
for i in range(145):
 mark(scuff,cut+rng.uniform(-.773,.761),rng.uniform(1.45,10.4),rng.uniform(.015,.453),rng.uniform(.004,.041),rng.uniform(.137,1.17))
for i in range(51):
 mark(scuff,rng.uniform(117,129),rng.uniform(.8,5.9),rng.uniform(.207,1.632),rng.uniform(.007,.075),rng.uniform(.33,1.092))
for i in range(4,28):
 for s in [-1,1]:
  mark(scuff,cut+s*.221,1.436+i*.326,.118,.046,.362)
# Imperial draft stencil, deck-line, Plimsoll disc and the white marks
# bracketing the boarding ladder. Use the same stations as the outer view.
im=Image.new('L',(N,N),0)
d=ImageDraw.Draw(im)
def text(p,h,w,a,t):
 stencil(im,X(p),Y(h),w*m,a*m,t,serial,.044)
def line(p,h,q,i,w):
 d.line((X(p),Y(h),X(q),Y(i)),fill=255,width=max(1,round(w*m)))
p=119.462
for ft in range(26,49):
 digits=str(ft) if ft%2==0 else str(ft%10)
 text(p,.3048*ft-9.45+.0762,len(digits)*.115,.1524,digits)
line(p-.29,5.42,p+.29,5.42,.036)
p=123.66
line(p-.78,0,p+.78,0,.048)
d.ellipse((X(p-.49),Y(.49),X(p+.49),Y(-.49)),outline=255,width=round(.042*m))
text(p-.76,.29,.22,.21,'A');text(p+.76,.29,.22,.21,'B')
line(p+.98,-.52,p+.98,.69,.054)
for n,code in enumerate(['W','S','T','F']):
 line(p+.98,n*.25-.25,p+1.39,n*.25-.25,.052)
 text(p+1.56,n*.25-.25,.155,.15,code)
for s in [-1,1]:
 line(cut+s*1.08,9.54,cut+s*1.08,6.05,.087)
 line(cut+s*1.08,9.54,cut+s*1.43,9.54,.087)
oldPaint=clamp(np.float32(im)/255)*clamp(1.24-.106*field-.129*grain-.126*scab-.436*scuff)
base=clamp((2.264-y)*86+.5)
red=clamp((1.344-y+.009*field+.004*grain)*126+.5)
body=np.float32([29,44,59])+mono(clamp((y-.5)/11))*np.float32([8,9,10])
body+=mono(base-red)*np.float32([-11,-20,-31])+mono(red)*np.float32([133,17,-15])
body+=mono(bell(y-.25,.42))*np.float32([-35,17,10])
gold=clamp((.065-abs(down-.3))*118)
body=body*mono(1-gold)+mono(gold)*np.float32([212,176,100])
body=body*mono(1-oldPaint)+mono(oldPaint)*np.float32([218,210,168])
weather=clamp(.55*drips+.304*slag+.315*scuff+.105*old+.143*field+.15*scab+.117*grain-.295)
scabs=clamp((.683*scuff+.255*coat+.147*old+.12*scab+.096*grain-.544)*2.1)
streaks=.035*salt+.056*plate+.063*field+.061*old+.046*grain+.058*coat+.034*run
streaks+=.128*bell(y,1.42)-.128*edge-.189*slag-.292*bell(down,.174)-.169*clamp(drips)+.37*scabs
body*=mono(1+streaks*(1-.542*oldPaint))
rust=weather*clamp(1-.762*oldPaint)
body=body*mono(1-rust)+mono(rust)*(np.float32([119,62,36])+mono(14*old))
body+=mono(scabs)*np.float32([23,19,15])
texture('strakes',np.uint8(np.clip(body,5,255)))
# Bead height, rolled plate, pebbled enamel and pitting in the fresh scuffs.
h=.297*slag-.048*edge+.026*grain-.047*weather+.031*salt+.043*old+.029*coat+.04*scabs+.063*oldPaint
h+=.086*Nf(38)+.184*Nf(7)+.12*plate*clamp(v*2.3)*clamp(u*1.19)
r=clamp(.511+.054*coat+.037*field+.045*plate+.035*run+.164*weather-.133*scabs-.23*clamp(1.33-y*.63))
texture('strakes-relief',np.dstack((normal(h,1.21)[:,:,:2],r)),linear=True)
