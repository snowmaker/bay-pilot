from .sew import *
from scipy.spatial import cKDTree
face=np.load(root/'face-smooth.npz')
P=face['co']
mask=P[:,2]>.06
sample=cKDTree(P[mask,:2])
def surface(x,y):
 d,i=sample.query(vec(x,y),k=30)
 z=P[mask][i][:,:,2]
 return (z-(d*d)*62).max(1)
def complexion():
 p=P.copy()
 x,y,z=p.T
 neck=ease((1.545-y)/.043)
 p[:,0]*=1-.71*neck
 p[:,2]=mix(p[:,2],p[:,2]*.58+.01,neck)
 pixel=face['uv']*2048
 outside=(pixel[:,0]<1280)|(pixel[:,1]<352)|(pixel[:,1]>1760)
 throat=outside&(y<1.612)&(pixel[:,1]<338)&(pixel[:,0]>402)&(pixel[:,0]<1154)
 st=pixel-[1280,352]
 st[throat]=(pixel[throat]-[402,18])*.75+[0,1408]
 inside=outside&~throat
 st[inside]=[531,641]
 st/=[768,1664]
 # Warm edges, salt-wind cheek tones, grey chin stubble and crow's feet.
 c=np.ones_like(p)
 c[inside]=[.36,.21,.17]
 c[inside&((y<1.573)|(z<.111))]=[.85,.815,.789]
 c[throat]*=[.72,.734,.729]
 c*=1.056
 cheeks=bell(y-1.641,.025)*bell(abs(x)-.052,.023)*ease((z-.07)/.03)
 bridge=bell(y-1.644,.03)*bell(x,.021)*ease((z-.141)/.015)
 c+=(cheeks+bridge)[:,None]*[.062,-.106,-.094]
 d=1.578+.581*abs(x)
 shadow=ease((d+.026-y)/.042)*ease((z-.041)/.046)
 c[:,0]-=.423*shadow;c[:,1]-=.243*shadow;c[:,2]-=.153*shadow
 c-=.042*shadow[:,None]*rng.standard_normal((len(p),1))
 # Wrinkles follow the orbital rim and disappear at the temples.
 crow=bell(abs(x)-.058,.012)*bell(y-1.666,.008)*ease((z-.095)/.018)
 c*=1+(.129*crow*sin((y-1.664)*1926+abs(x)*346))[:,None]
 c*=1-(.345*bell(abs(x)-.021-(1.619-y)*.409,.003)*bell(y-1.608,.019)*ease((z-.123)/.019))[:,None]
 c*=1-(.34*bell(y-1.594,.005)*bell(x,.018)*ease((z-.127)/.011))[:,None]
 # Lid contours follow the orbital sphere. Fade to the temple and bridge
 # so the cheeks stay still as the lids close. The jaw pivots at the ear.
 def hinge(key,o):
  joints[key]={'p':list(o),'parent':'Head'}
  jointIds[key]=len(boneNames);boneNames.append(key)
 hinge('Jaw',[0,1.627,.057])
 lip=1.594-.0016*ease(abs(x)/.021)
 near=ease((z-.047)/.075)
 jaw=ease((lip-y+.00051+.023*ease((abs(x)-.024)/.039))/(.00193+.03*ease((abs(x)-.007)/.045)))
 jaw*=near*ease((y-1.525)/.036)
 weights={'Neck':face['wt'][:,1],'Jaw':jaw*.94}
 for s,sign in [('l',1),('r',-1)]:
  a=sign*x
  hinge('Lid_'+s,J('Eye_'+s)-[0,.00253,0])
  hinge('Lower_'+s,J('Eye_'+s)-[0,.00253,0])
  t=ease((a-.0168)/.01)*ease((.046-a)/.01)*ease((z-.126)/.011)
  weights['Lid_'+s]=t*ease((y-1.6641)/.0016)*ease((1.6774-y)/.0084)
  weights['Lower_'+s]=t*ease((1.6641-y)/.00165)*ease((y-1.652)/.009)
 weights['Head']=1-sum(weights.values())
 panel('Face',p,face['tri'],st,face['n'],np.clip(c,0,1),weights)
 for s,sign in [('l',1),('r',-1)]:
  k='Eye_'+s;o=J(k)
  oval('Iris',o-[0,.00253,0],[.01628,.0158,.01572],0xb69488,k,32,20,st=lambda p:np.clip(vec(.498+p[:,:,0]*32.4,.502-p[:,:,1]*32.4),.018,.982))
  # Short irregular lashes on the upper lid.
  u=np.linspace(0,1,10)
  x=(.0192+.0235*u)*sign;y=1.6671+.00249*sin(u*PI)-u*.00025
  scalp=surface(x,y)
  path('Tufts',vec(x,y,scalp+.00034),.00035,0x422c26,'Lid_'+s,axis=(0,1,0),sides=4)
  for j in range(12):
   a=rng.random()
   x=sign*(.0193+.0233*a);y=1.6671+.00249*sin(a*PI)
   z=surface(A([x]),A([y]))[0]
   path('Tufts',[[x,y,z],[x+.00096*sign,y+.0007,z+.0023]],.000138,0x4b392c,'Lid_'+s,sides=3)
  u,v=grid(29,4)
  brow=sign*(.0121+u*.041)
  arch=1.678+.008*sin(2.93*u)-.004*u*u+(v-.5)*(.009-.005*u)*sin(PI*u)**.46
  top=surface(brow.ravel(),arch.ravel()).reshape(brow.shape)
  patch('Tufts',vec(brow,arch,top-.00014),0x57453a,'Head',flip=sign<0,join=False)
  for j in range(68):
   a=rng.random()
   t=a+np.linspace(0,1,4)*(.07+rng.random()*.146)
   x=sign*(.0124+t*.0387)
   y=1.679+.0068*sin(t*2.82)-t*t*.0043+.00167*rng.normal()+.00127*sin(t*9)
   z=surface(x,y)+.00042
   path('Tufts',vec(x,y,z),np.linspace(.00074,.000122,4),rng.choice([0x352921,0x53473c,0x745d47,0x3f332a,0x715f50]).item(),'Head',sides=4)
 # A short, grizzled moustache. Each lock follows the lip and
 # tapers near the corners to keep the expression readable.
 for s in [-1,1]:
  u,v=grid(34,6)
  edge=sin(PI*u)**.327
  x=(.0001+.02591*u)*s
  y=1.6041-.0104*u*u-.00638*u**7+(v-.49)*(.0121*edge+.0027)
  z=surface(x.ravel(),y.ravel()).reshape(x.shape)+.00158*edge*(1-v)
  patch('Whiskers',vec(x,y,z),0x674f3d,'Head',flip=s<0,join=False)
  for j in range(249):
   a=(rng.random()**.95)
   t=np.linspace(0,1,5)
   start=.000052+.0216*a
   x=(start+t*(.00088+.005*np.sin(a*PI))+.00114*rng.normal())*s
   y=1.6112-.0095*a**1.9-.0124*t-.0049*t*a+.00076*rng.normal()
   z=surface(x,y)+.00048+(.00146+.0016*rng.random())*t
   path('Whiskers',vec(x,y,z),(.00041+.00052*rng.random())*(1-.74*t),rng.choice([0x52392a,0x544333,0x746254,0x413629,0x755f4b,0x877566,0x867363,0x473d32]).item(),'Head',sides=3)
 # Give the hair a full cap below the cloth. The underlying head is
 # displaced a few millimetres before dressing individual locks.
 m=p[:,1]>1.616
 x,y,z=p.T
 m&=((z<.026+.0018*abs(x))&(abs(x)<.068)|(z<.079)&(y>1.677))&(y<1.746)
 tri=face['tri'];tri=tri[m[tri].all(1)]
 ids,rev=np.unique(tri,return_inverse=True)
 shell=p[ids]+face['n'][ids]*.0027
 panel('Tufts',shell,rev.reshape(-1,3),st[ids],face['n'][ids],0x4c4037,'Head')
def haircut():
 # Sea breeze parts and combs the hair around both ears.
 # A soft hair mass behind the finer comb lines, between the two ears.
 u,v=grid(68,11)
 a=(u-.5)*3.63
 low=1.591+.072*ease((abs(a)-.445)/.892)+.018*ease((abs(a)-1.16)/.25)
 h=low+(1.715-low)*v
 radius=1+.018*sin(a*36-7*v)
 p=vec(.079*radius*sin(a),h,.049-(.107-.019*ease((1.663-h)/.075))*radius*cos(a))
 patch('Tufts',p,0x3a3532,'Head',flip=True,join=False)
 # The hairline follows the cheek from the edge of the cap to the
 # middle of the ear. Keep this separate from the looser nape locks.
 # Fit to the temple on the head mesh, excluding the pinna itself.
 cheek=P[(abs(P[:,0])>.053)&(P[:,2]>.062)&(P[:,2]<.109)&(P[:,1]>1.611)&(P[:,1]<1.724)]
 fit=cKDTree(cheek[:,1:])
 def temple(s,u,t,raise_by=0):
  fall=ease((t-.07)/.79)
  y=1.697-t*(.0558-.0042*cos(u*PI*1.86)+.0018*sin(u*18))
  z=.061+.0044*fall+u*(.031-.0138*fall)-.0032*sin(3.18*t)
  d,i=fit.query(vec(y,z),k=16)
  side=np.max(abs(cheek[i][...,0])-d*d*113,axis=-1)
  x=side+.00012+.00195*sin(PI*u)+.00127*(1-t)+raise_by-.00187*ease((t-.86)/.14)
  return vec(s*x,y,z)
 for s in [-1,1]:
  u,v=grid(11,22)
  burn=temple(s,u,1-v)
  patch('Tufts',burn,0x6c5c4d,'Head',join=False,flip=s>0,k=.91+.166*sin(u*17+.5*v)**2)
 for j in range(648):
  a=rng.uniform(-1.938,1.938)
  s=np.sign(a)
  top=rng.uniform(1.681,1.709)
  low=1.59+.073*ease((abs(a)-.522)/.855)+.022*ease((abs(a)-1.22)/.267)+.007*rng.normal()
  if rng.random()<.13:low+=.041*rng.random()
  if abs(a)>1.77:low=1.644+.003*rng.normal()
  top=max(low+.013,top)
  t=np.linspace(0,1,8)
  ph=a-.12*s*t+.034*sin(t*5.4+12*a)
  y=mix(top,low,t)
  dist=.003*rng.uniform(-.7,.9)+.004*sin(t*3.73)
  x=(.078+.003*cos(t*4.16)+dist)*sin(ph)
  z=.049-(.108-.022*ease((1.661-y)/.068)+dist)*cos(ph)+.005*t
  if abs(a)>1.75:
   # Sweep short and long locks back from each temple. Use the
   # scan depth as the root, so no cutout opens in three-quarter view.
   offset=rng.normal()
   v=(abs(a)-1.75)/.188
   span=.72+.29*cos(v*4.71-.3)**2+.061*offset
   along=np.clip(.159+.879*v-.174*t+.059*sin(t*3.8+offset),0,1)
   x,y,z=temple(s,along,t*span,.00026+.00135*sin(PI*t)+.00035*offset).T
  radius=rng.uniform(.00124,.00342)*(1.086-.41*t-.629*t**4)
  tint=lin(rng.choice([0x4b3e30,0x554635,0x7a6754,0x645649,0x51473d,0x685d53,0x766c60,0x423933,0x65574b]).item())
  if j%7==0:radius*=.58;tint=lin(0x968c7d)
  if abs(a)>1.75:
   radius*=.415
   if j%3==0:tint=lin(0x887d70)
  path('Tufts',vec(x,y,z),radius,tint,'Head',sides=3,k=.82+.37*sin(a*14)**2)
def cap():
 # Curved bill, sweatband, piping, and an eight-panel wool crown.
 dark=0x292a26
 u,v=grid(43,9);a=u*2-1
 def point(x,t):
  return vec(.082*x,1.706-.0141*x*x-.0008*sin(t*PI)-.0098*t,.054+.083*np.sqrt(1-.91*x*x)+t*.084*(1-.69*x*x))
 net=point(a,v)
 patch('Cap',net,dark,'Head',vec(u*.52,v*.287),flip=True,join=False)
 patch('Hide',net-[0,.0026,0],0x281f18,'Head',vec(u*.65,v*.25),join=False)
 path('Cap',net[-1],.00227,0x282724,'Head')
 path('Cap',net[-2]+[0,.0003,0],.00068,0x736353,'Head',sides=4)
 u,v=grid(66,5);a=TAU*u
 c=vec(.0847*sin(a),1.685+.0135*cos(a)+v*.024,.052+.113*cos(a))
 patch('Cap',c,dark,'Head',vec(u*3,v*.153))
 path('Hide',c[0],.0019,0x241c18,'Head',sides=5,axis=(0,1,0))
 def crown(a,t):
  r=cos(t*PI/2*.999)+.113*sin(t*PI*1.125)
  seam=(.5+.5*cos(8*a))**23
  r*=1-.018*seam-.021*sin(4*a)*sin(PI*t)+.012*sin(17*a+.2)*sin(t*TAU)
  r-=.013*bell(t-.139-.047*sin(3*a-.42),.071)*sin(a*5-.632)**2
  x=.099*r*sin(a)+.003*sin(a*1.6)*sin(PI*t)*sin(a*.5)
  z=.063+.14*r*cos(a)-.048*t
  y=1.694+.098*sin(t*PI/2)+.003*cos(a)*cos(t*PI/2)+.003*sin(3*a+.3)*sin(t*PI)
  y-=.0016*seam+.0041*cos(a)*r+.0043*sin(a)*r
  return vec(x,y,z)
 u,v=grid(112,13);a=u*TAU
 c=crown(a,v)
 patch('Cap',c,0x4c483f,'Head',vec(u*2,v*.498),k=.92+.06*cos(a*8)-.233*(.5+.5*cos(a*8))**13)
 seam=vec(.085*sin(a[0]),1.696+.012*cos(a[0]),.052+.109*cos(a[0]))
 patch('Cap',A([seam,c[0]]),0x352f29,'Head',k=.77)
 path('Cap',c[0],.00197,dark,'Head',sides=6,axis=(0,1,0))
 for j in range(8):
  path('Cap',c[:,14*j],.00094,0x3e362b,'Head',sides=5)
 oval('Cap',[0,1.794,.015],[.011,.004,.011],0x473b31,'Head',16,6)
