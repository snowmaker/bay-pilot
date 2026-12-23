"""San Francisco office bays, double-hung sashes, walk-ups and brickwork.
Sixteen 16x16 sheets, prefiltered from 2x, for the drawn city front.
RGB is daylight color. A records the lit area of occupied windows."""
from lib.texture import *
n = 1024
x,y=grid(n)
u,v=(x*16)%1,(y*16)%1
r,s=np.abs(u-.5),np.abs(v-.5)
edge=.5-s
def stochastic(columns=16,rows=16):
 return rng.random((rows,columns),dtype='f')[np.int32(y*rows),np.int32(x*columns)]
def material(k):
 R=stochastic()
 # Window shades, blinds and the light of a few night shifts.
 openblind=stochastic(6,16)
 drop=np.where(openblind>.69,stochastic()*.37+.07,.032)
 occupied=(stochastic()*.63+stochastic(6,16)*.37)>.818
 c=np.ones((n,n,3),'f')
 b=clamp(.914+noise(n,74,18)*.019+noise(n,113,4)*.022+noise(n,512)*.029+R*.047)
 if k in [0,1,2,3]:
  # Terracotta trim, deep masonry reveals, or Venetian window pairs.
  t=[.206,.297,.368,.338][k]
  a=[.256,.267,.295,.363][k]
  head=.045*np.maximum(0,np.sin(np.pi*u)) if k==2 else 0
  opening=(r<t)&(v>.219-head)&(v<.5+a)
  mask=(r<t+.043)&(v>.177-head)&(v<.525+a)
  b*=np.where(mask&~opening,np.where(v<.318,1.035,.757),1)
  lintel=(r<t+.059)&(np.abs(v-.544-a)<.024)
  b*=np.where(lintel,1.18,np.where((v>.561+a)&(v<.625+a),.78,1))
  if k==3:b*=np.where((r<t)&(v>.875),.79,1)
  inside=((r<.018) if k!=0 else (r>1))|(abs(v-.542)<.017)
  if k==2:inside|=(abs(r-.246)<.02)
  if k==3:inside|=(abs(v-.378)<.014)
 elif k in [4,5,6,7]:
  # Modern curtain wall. Concrete bands alternate with ribbon glazing.
  t=[.465,.446,.36,.412][k-4]
  opening=(r<t)&(s<[.332,.29,.33,.404][k-4])
  inside=(r<.016)|((abs(r-.25)<.011) if k==4 else False)
  b*=np.where((s>.371)&(v<.5),.81,1)
  if k in (4,6):b*=np.where(r>.476,.63,1)
  if k==7:b*=np.where(s>.451,.47,1.04)
 elif k in [8,9,10,11]:
  # 555's granite and dark bronze glazing, the Pyramid, and two Deco grids.
  opening=(r<[.412,.235,.295,.397][k-8])&(s<[.316,.292,.349,.383][k-8])
  inside=(r<.013)|(abs(v-.46)<.013)
  if k==9:
   b*=np.where((r<.256)&(v<.239),.735,1)
   inside=r<.014
  if k==8:
   inside=(r<.016)|(abs(r-.2746)<.013)
   b*=np.where(r>.421,.83,1)
  if k>=10:
   b*=np.where(r>.34,1.1,.76)
   b*=np.where((r>.34)&(r<.379),.82,1)
 else:
  # Painted timber, narrow three-light bays, industrial sashes, warehouse.
  t=[.244,.388,.447,.339][k-12]
  opening=(r<t)&(s<[.262,.317,.359,.343][k-12])
  inside=(abs(v-.487)<.019)
  if k in (12,15):inside|=r<.021
  if k==13:inside|=abs(r-.143)<.022
  if k==14:inside|=(edges(u,.21)<.011)|(edges(v,.171)<.015)
  if k<=13:
   b*=np.where(edges(v,.087)<.012,.832,1)
   b*=np.where((r<t+.036)&(s<.354),1.155,1)
  if k==15:b*=np.where((v>.864)&(v<.923),.78,1)
 glass=opening&~inside
 # Light leaks, subtle reflections, transom shadow and frequent dark floors.
 h=.301+.165*R+.048*noise(n,39,18)+.087*stochastic(4,16)
 if k==8:h*=.72
 h*=.63+.37*clamp((v-.178)*9)
 h+=np.where(v<drop,.287,0)
 tint=np.array([.848,.951,1.041],'f')
 if k in (4,7,8):tint*=np.float32([.917,1.,1.13])
 if k in (12,13):h+=.057
 c=np.where(mono(glass),mono(h)*tint,mono(b)*c)
 if k in (4,5,7,8,9,14):c*=mono(np.where(inside&opening,.64,1))
 lamps=glass*occupied*np.where(v<drop,.237,.55+.45*R)
 if k==9:lamps*=0
 p=np.dstack((c,lamps))
 return scale(np.uint8(clamp(p)*255+.49),n//2)
atlas=np.zeros((2048,2048,4),'uint8')
for k in range(16):
 a,b=(k%4)*512,(k//4)*512
 atlas[b:b+512,a:a+512]=material(k)
texture('sashes',atlas)
