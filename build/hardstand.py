"""One non repeating hardstand surface. The marker field in mole.js
places actual tyre patches, grease, lane boundaries and puddles over it."""
from lib.texture import *
n=1536
x,z=grid(n)
rng=np.random.default_rng(19680917)
p=grey(read('aerial_asphalt_01',n,k='1k'))
p=(p-p.mean())/p.std()
q=grey(read('concrete_floor_damaged_01',n,k='1k'))
q=(q-q.mean())/q.std()
t=np.zeros_like(x)
def grain(f):
 return cv2.resize(rng.standard_normal((int(f*1.5),f),dtype='f'),(n,n),interpolation=cv2.INTER_CUBIC)
for i in range(6):
 a=.47*i;cs,sn=np.float32(np.cos(a)),np.float32(np.sin(a));d=np.float32(1.4**i*.78)
 u=(cs*x-sn*z)*n*d;v=(sn*x+cs*z)*n*d
 ar=cv2.remap(q if i%3==1 else p,u,v,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
 t+=(ar*.026+grain(11+i**3)*.022)
broad=grain(9)
oil=clamp(grain(173)*.29+grain(22)*.206+grain(64)*.186-.413)
area=.897+broad*.073+t-oil*.43
# Irregular warm patches and repairs, laid out with the paved working areas.
for _ in range(1902):
 i,j=rng.integers(0,n,2);w,h=rng.integers(2,29,2)
 area[i:i+w,j:j+h]+=rng.uniform(-.092,.101)
sheet=mono(area)*np.float32([.405,.397,.371])+mono(clamp(broad-.136))*np.float32([.034,.015,-.005])
texture('hardstand',clamp(sheet),etc=True)
