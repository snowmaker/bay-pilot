"""Lay plates around both sides as one continuous strip running over the counter.
Source coordinates and deck heights come straight from the lofting stations.
Horizontal scale is deck arc. Vertical is height above the design waterline.
"""
from lib.texture import *
from lib.marking import *
import json
W,H=8192,512
sx,sy=W/480,H/24
rng=np.random.default_rng(706)
def X(v):return round(W/2+v*sx)
def Y(v):return round((14.4-v)*sy)
arc=np.float32(json.load(open('work/v2/offsets.json')))
R=arc[-1,0]
def depth(z):return R-np.interp(z,arc[:,1],arc[:,0])
y=np.float32(14.4-(np.arange(H)[:,None]+.5)/sy)
x=np.float32((np.arange(W)[None,:]+.5-W/2)/sx)
height=np.float32(np.interp(R-np.abs(x),arc[:,0],arc[:,3]))
deck=height-y
def N(a,b):
 return cv2.resize(rng.standard_normal((a,b),dtype=np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
def bell(x,r):return np.exp(-np.minimum((x/r)**2,45))
def tile(name,size):
 p=grey(read(name,1024))
 return cv2.remap((p-p.mean())/max(.04,p.std()),np.broadcast_to(x*(1024/size),(H,W)),np.broadcast_to(-y*(1024/size),(H,W)),interpolation=cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
# Butt seams staggered along adjacent strakes. Irregular denting under specular.
course=y+.42
sheet=np.floor(course/1.88)
column=x+np.mod(sheet,3)*3.03
u=edges(column,9.66)
v=edges(course,1.88)
joint=1-(1-bell(u,.045))*(1-bell(v,.041))
slope=1-(1-bell(u,.15))*(1-bell(v,.124))
plate=rng.standard_normal((18,60),dtype=np.float32)[np.int32(sheet+8),np.int32(np.floor(column/9.66)+29)]
ox=tile('rusty_metal_03',33)+.47*N(43,317)+.21*N(280,779)
grain=tile('green_metal_rust',16)
thin=N(8,3850)
stain=N(4,341)
patch=N(6,70)
salt=clamp(1-y*.24+.16*ox+.08*thin)
stripe=y-1.344-.035*N(3,266)-.015*ox
red=clamp(-stripe*9+.5)
black=clamp((2.26-y)*16+.5)-red
# Weathering at pipe mouths, hawse holes, scuppers, welding and the waterline.
drips=np.zeros_like(grain)
scours=np.zeros_like(drips)
def bleed(p,h,w,length,intensity):
 i,j=max(0,X(p-w*2)),min(W,X(p+w*2))
 yy=h-y
 xx=x[:,i:j]-p
 drips[:,i:j]+=bell(xx*(1+clamp(yy/length)*.62),w)*clamp(1-yy/length)*clamp((yy+.12)*6)*intensity
def scuff(p,h,w,length,k):
 i,j=max(0,X(p-w*2)),min(W,X(p+w*2))
 scours[:,i:j]+=bell(x[:,i:j]-p,w)*bell(y-h,length)*k
for side in [-1,1]:
 for z in [-93.5,-79,-61,-49,-36,-23,-10,3,16,29,42,55,68,81,93,101]:
  p=depth(z)*side
  h=np.interp(z,arc[:,1],arc[:,3])-.54
  for j in range(14):
   bleed(p+rng.normal(0,.24),h,rng.uniform(.024,.17),rng.uniform(1.1,5.7),rng.uniform(.3,.97))
  scuff(p,h,.41,.22,.74)
 for j in range(330):
  p=rng.uniform(10,232)*side
  h=np.interp(R-abs(p),arc[:,0],arc[:,3])+.05
  bleed(p,h,rng.uniform(.027,.25),rng.uniform(.6,5.2),rng.uniform(.2,1.12))
 for j in range(210):
  p=rng.uniform(17,225)*side
  h=rng.choice([.88,2.12,3.33,4.19,7.4])+rng.uniform(-.65,.93)
  scuff(p,h,rng.uniform(.23,3.81),rng.uniform(.023,.152),rng.uniform(.22,1.3))
 for p in [220.6,224.1]:
  scuff(p*side,9.25,1.35,.89,.98)
  for i in range(36):bleed((p+rng.normal(0,.55))*side,9.33,rng.uniform(.034,.17),rng.uniform(2.3,7.8),rng.uniform(.31,1.1))
 for p in [11.3,17.4]:
  for i in range(11):bleed((p+rng.normal(0,.3))*side,10.96,rng.uniform(.04,.1),rng.uniform(2,7),rng.uniform(.29,.85))
rust=clamp((drips*(.73+.28*thin+.12*stain)+scours+.13*grain+.17*ox+.35*joint+.095*thin+.09*stain-.44)*1.05)
rust=clamp(rust*.74+.21*clamp(drips*.64+ox*.22)*clamp(1-deck/9))
scrape=clamp((scours*.7+.32*grain+.25*ox+.18*thin-.63)*2.8)
# Flatter light highlights the chine at dawn. Keep the dark blue enamel.
haze=clamp((y-.5)/11)
body=np.float32([29,44,59])+mono(haze)*np.float32([8,9,10])
body=body+mono(black)*np.float32([-11,-20,-31])+mono(red)*np.float32([133,17,-15])
boot=bell(y-.25,.42)
body+=mono(boot)*np.float32([-35,17,10])
t=clamp((.065-abs(deck-.3))*24)
body=body*(1-mono(t))+mono(t)*np.float32([212,176,100])
# Design marks in imperial feet, block capitals to match a pre-1972 freighter.
face=Image.new('L',(W,H),0);draw=ImageDraw.Draw(face)
def mark(p,h,w,d,txt,f=bold,space=.09):
 stencil(face,X(p),Y(h),sx*w,sy*d,txt,f,space)
def line(p,h,q,i,w):
 draw.line((X(p),Y(h),X(q),Y(i)),255,max(1,round(sx*w)))
mark(0,8.02,17.38,1.64,'PACIFIC LARK',bold,.095)
mark(0,5.99,11.52,.716,'SAN FRANCISCO',regular,.147)
for side in (-1,1):
 mark(199.75*side,9.065,14.88,1.21,'PACIFIC LARK',bold,.077)
 for p in [18.67,119.462,227.89]:
  p*=side
  for feet in range(20,49):
   h=.3048*feet-9.45+.0762
   digits=str(feet) if feet%2==0 else str(feet%10)
   mark(p,h,len(digits)*.137,.1524,digits,serial,.06)
  line(p-.29,5.42,p+.29,5.42,.042)
 p=123.66*side
 line(p-.78,0,p+.78,0,.052)
 draw.ellipse((X(p-.49),Y(.49),X(p+.49),Y(-.49)),outline=255,width=1)
 mark(p-.76,.29,.23,.21,'A');mark(p+.76,.29,.23,.21,'B')
 line(p+.98,-.52,p+.98,.69,.054)
 for n,code in enumerate(['W','S','T','F']):
  line(p+.98,n*.25-.25,p+1.39,n*.25-.25,.052)
  mark(p+1.56,n*.25-.25,.155,.15,code)
 for z in [-74,-33,33,74]:
  p=depth(z)*side
  line(p-.64,6.7,p+.64,6.7,.063);line(p,6.7,p,5.86,.078)
  mark(p,5.49,1.21,.28,'TUG',regular)
 # Painted pilot station and arrow at the embarkation gate.
 p=depth(-6)*side
 for a in [-1,1]:
  line(p+a*1.08,9.54,p+a*1.08,6.05,.087)
  line(p+a*1.08,9.54,p+a*1.43,9.54,.087)
name=clamp(np.float32(face)/255*1.165)*clamp(1.42-.1*ox-.07*scours)
body=body*(1-mono(name))+mono(name)*np.float32([251,241,207])
val=.038*patch+.051*plate+.018*grain+.025*thin+.043*stain+.035*ox
val+=.092*salt-.148*joint-.052*slope-.34*bell(deck,.19)-.115*drips.clip(0,1)
body*=mono(1+val*(1-.56*name))
rust*=1-name*.8
body=body*(1-mono(rust))+mono(rust)*(np.float32([141,67,38])+mono(ox*13))
body+=mono(scrape)*np.float32([31,25,18])
a=np.uint8(body.clip(6,255))
texture('shell',a)
# Slight dish in the plates, pronounced weld bead, pits and paint fragments.
displace=.107*N(49,291)+.044*N(39,493)+.015*ox+.023*thin+.028*grain
dish=(.12*plate+.15)*clamp(v*3.23)*clamp(u*1.67)
n=normal(.176*joint-.051*slope+.019*N(H,W)+dish+displace-.144*rust+.041*name,1.1)
rough=clamp(.608+.166*rust+.04*ox+.017*thin+.065*plate+.034*grain-.29*clamp(1.14-y*.58)-.076*name)
texture('shell-relief',np.dstack((n[...,:2],rough)),linear=True)
# Small-scale rolled enamel for close shots, shared with the deckhouse.
scaleMap=grey(read('green_metal_rust',1024))
rusty=grey(read('rusty_painted_metal',1024))
scratches=clamp(1.6*(.423-scaleMap))+clamp(.82*(.38-rusty))
base=clamp(.964+.167*(scaleMap-.4)+.024*noise(1024,13)-scratches*.51)
texture('topcoat',np.dstack((base+.117*scratches,base+.022*scratches,base-.094*scratches)))
ripple=normal(scaleMap+.42*rusty+.035*noise(1024,1024),.71)
texture('topcoat-relief',ripple,linear=True)
