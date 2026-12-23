"""Plant the dry grassland and scatter scanned boulders. All positions
are tied to the same 3DEP data as the map, renderer and collision checks."""
from lib.texture import *
from lib.chart import root,sample,cell,X0,Z0
from scipy.ndimage import distance_transform_edt
import json
def load(n):return np.load(root/(n+'.npy'),mmap_mode='r')
surface=load('height')
d=load('distance')
gx,gz=load('dx'),load('dz')
shapes=json.loads((root/'survey-shapes.json').read_text())
def atlas():
 data=np.zeros((1024,1024,4),dtype='uint8')
 for row,id in enumerate(['wild_rooibos_bush','island_tree_01','tree_small_02','jacaranda_tree']):
  for i in range(4):
   m=Image.open(root/'plants'/(id+str(i)+'.png')).convert('RGBA')
   m=m.crop(m.getbbox()).resize((232,232),Image.Resampling.LANCZOS)
   tile=np.pad(np.uint8(m),((12,12),(12,12),(0,0)))
   a=tile[:,:,3]
   _,n=distance_transform_edt(a<43,return_indices=True)
   rgb=tile[n[0],n[1],:3].astype('float32')
   # Push browned bracts and blossoms toward dry green summer foliage.
   tone=rgb.mean(2)[:,:,None]
   plant=rgb*.6+tone*np.array([.93,1.08,.78])*.4
   if row==3:plant=rgb*.23+tone*np.array([.96,1.17,.73])*.77
   tile[:,:,:3]=np.uint8(plant.clip(0,255))
   tile[:,:,3]=np.uint8((a*1.41).clip(0,255))
   data[256*row:256*(row+1),256*i:256*(i+1)]=tile
 texture('canopy',data)
def smear(x,z,p):
 a=rng.random((256,256),dtype=np.float32)
 s=np.zeros_like(x)
 for pair in range(0,len(x),30200):
  k=slice(pair,pair+30200)
  s[k]=cv2.remap(a,(x[k]/p).astype(np.float32),(z[k]/p).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP).ravel()
 return s
def plant():
 tree=[]
 # Bounds, grove spacing, variable fraction, height and vegetation type.
 zones=[
  (1170,3920,-3830,1970,8,.94,18,'park'),(-3380,-580,-3450,429,8.5,.87,12,'north'),
  (-5400,-2890,-5940,-2930,11,.73,14,'angel'),(1620,2590,-10420,-8720,9.2,.99,15,'yerba'),
  (1820,5150,-7680,-3850,10.4,.19,12,'street'),(-469,64,-5180,-4695,5.8,.48,7,'rock'),
  (-2499,-314,-968,3680,4.8,.84,4.27,'bramble'),(1016,2650,-1192,2644,5.6,.88,4.27,'bramble')]
 for x0,x1,z0,z1,gap,factor,size,recipe in zones:
  x,z=np.meshgrid(np.arange(x0,x1,gap),np.arange(z0,z1,gap))
  X=x.flatten()+rng.uniform(-.56,.56,x.size)*gap
  Z=z.flatten()+rng.uniform(-.56,.56,z.size)*gap
  u,v=np.int32(np.rint((X-X0)/cell)),np.int32(np.rint((Z-Z0)/cell))
  H=surface[v,u]
  shore=d[v,u]
  turn=gx[v,u]
  slope=np.hypot(turn,gz[v,u])
  lo=smear(X,Z,187.)
  mi=smear(X,Z,36.)
  hi=smear(X,Z,13.)
  # Preserve the airfield, the road, military parade ground and beach.
  a=clamp((lo*.48+mi*.31+hi*.21-.356)*3.01)*factor
  margin=22 if size>7 else 9
  if recipe=='street':
   a*=np.where((X<2830)&(Z<-5460)&(Z>-6640),1.7,.49)
   a*=((H>10)&(H<141))
   a*=np.hypot(X-2674,Z+6127)>30
  elif recipe=='park':
   a*=clamp((H-4)/16)
   a*=((X>1880)|(Z>-1795))
   a*=np.where((X<2040)&(Z<-350),.29,1)
  elif recipe=='north':
   a*=clamp(-(Z+335)/423)
   a*=clamp((H-5)/23)
  elif recipe=='angel' or recipe=='yerba': a*=clamp((H-3)/11)
  elif recipe=='rock':
   a*=((H<30)&(H>4))
  elif recipe=='bramble':
   a*=np.where(X<0,clamp(.56+turn*.49),.63)
   a*=clamp(1.5-slope*1.63)
  a*=((shore>margin)&(slope<.82)&(np.abs(Z)>48))
  j=rng.random(X.size)<a
  x,z,h=X[j],Z[j],H[j]
  n=len(x)
  row=np.zeros(n,dtype=np.int16) if recipe=='bramble' else rng.choice([1,2,3],size=n,p=[.42,.38,.20])
  if recipe=='rock':row=rng.choice([0,1,2],size=n,p=[.64,.08,.28])
  height=size*(.74+.37*lo[j]+rng.uniform(-.25,.29,n))
  if recipe=='rock':height*=np.where(row==0,.56,1)
  width=height*rng.uniform(.74,1.24,n)*np.choose(row,[1.62,.89,.83,1.17])
  h=h-height*.146-slope[j]*3
  col=(.52+hi[j]*.21+rng.uniform(-.12,.21,n))*load('occlusion')[v[j],u[j]]
  seeds=rng.integers(0,4,n)+row*4
  tree.append(np.column_stack([x*2,h*10,z*2,width*8,height*8,seeds,col*215]))
  print(recipe,n)
 all=np.vstack(tree)
 rec=np.zeros(len(all),dtype=[('p','<i2',3),('params','u1',4)])
 rec['p']=np.rint(all[:,:3])
 rec['params']=np.rint(all[:,3:]).clip(0,255)
 rec.tofile(out/'stands.bin')
 print(len(rec),'individuals',rec.nbytes)
 # Ground shadows and cover. Relative to the bridge and calibrated in metres,
 # so shadows stay put through all five traffic axes.
 cover=np.zeros((2048,2048),dtype='float32')
 extent=np.int32(np.rint((all[:,[0,2]]*.5+4096.)/4))
 radius=all[:,3]*(.5/8/4)
 for (x,y),r in zip(extent,radius):
  cv2.circle(cover,(x,y),max(1,int(round(r*.87))),1.,-1)
 local=cv2.GaussianBlur(cover,(11,11),1.22)
 woody=cv2.GaussianBlur(cover,(43,43),5.49)
 # Low sun casts longer shadow streaks on the bay side of a stand.
 shade=cv2.GaussianBlur(np.roll(cover,(1,-1),(0,1)),(7,7),.874)
 texture('groves',np.dstack([local,woody,shade]),True)
 
def rocks():
 outcrops=[]
 def lump(id,x,y,z,w,h,pitch,theta,tilt,tone=1,depth=None):
  if depth is None:depth=w*.68
  outcrops.append([id,x,y,z,w,h,depth,pitch,theta,tilt,tone])
 for name in ['marin','city','alcatraz']:
  poly=np.array(shapes[name])
  island=name=='alcatraz'
  points=[]
  for u,v in zip(poly,np.roll(poly,-1,axis=0)):
   if not island and (abs(u[0])>2632 or u[1]>3560 or u[1]<-1640):continue
   l=np.linalg.norm(u-v)
   if l>270:continue
   for t in np.arange(0,l,3.6):points.append(u+(v-u)*(t/l))
  if not points:continue
  x,z=np.array(points).T
  # The signed distance gradient points inland. Smooth in distance,
  # independently of the order and curvature of the outline.
  m=sample(d,x-22,z)-sample(d,x+22,z)
  n=sample(d,x,z-22)-sample(d,x,z+22)
  a=np.arctan2(m,n)
  for i,(xx,zz,az) in enumerate(zip(x,z,a)):
   if not island and (abs(zz)<31 or xx>0 and -1320<zz<265 or xx>2000 or xx<-2300):continue
   if not island and abs(zz)>2750:continue
   nx,nz=np.sin(az),np.cos(az)
   cliff=float(sample(surface,xx-nx*46,zz-nz*46))
   # Scattered loose talus extends only a few metres seaward. Sheltered
   # sand beaches are deliberately bare.
   if (cliff<12 and not island and rng.random()<.95):continue
   if island:
    if zz>-4900 and xx>-301 and xx< -117:continue
    if rng.random()<.33:continue
   if rng.random()<(.29 if island else .063):
    pos=rng.uniform(.4,6.9)
    w=rng.uniform(5,15)
    lump(0,xx+pos*nx,1.,zz+pos*nz,w,w*rng.uniform(.45,1.17),rng.uniform(-.5,.3),az+rng.random()*2.47,rng.uniform(-.7,.7),rng.uniform(.43,1.09))
   if i%7==0 and rng.random()<.95:
    w=rng.uniform(19,42)
    h=rng.uniform(6,14)
    lump(1,xx+4*nx,2.,zz+4*nz,w,h,rng.uniform(-.13,.33),az+rng.uniform(-.19,.19),rng.uniform(-.18,.18),rng.uniform(.56,1.14),w*.57)
   if (cliff>14 and i%11==0 and not island and rng.random()<.94) or (island and i%10==0):
    w=rng.uniform(48,105)*( .61 if island else 1)
    h=clamp(cliff/62)*rng.uniform(27,65)+7
    if island:h=min(h,17)
    k=2 if rng.random()<.44 and not island else 3
    setback=w*.15
    lump(k,xx-nx*setback,h*.32-2,zz-nz*setback,w,h,rng.uniform(.039,.32),az+rng.uniform(-.22,.22),rng.uniform(-.27,.27),rng.uniform(.61,1.01),w*rng.uniform(.47,.72))
 # A few high broken outcrops interrupt the rounded shoulders of the DEM.
 for X in (-1,1):
  for i in range(1504):
   x=X*rng.uniform(374,2030)
   z=rng.uniform(-1490,2730)
   if abs(z)<72:continue
   h=sample(surface,x,z)
   if h<16 or h>151:continue
   a,b=sample(gx,x,z),sample(gz,x,z)
   if np.hypot(a,b)<.62:continue
   theta=np.arctan2(-a,-b)
   w=rng.uniform(12,48)
   k=3 if rng.random()<.25 else 0
   lump(k,x,h-w*.15,z,w,w*rng.uniform(.38,.98),.3,theta,rng.uniform(-.68,.68),rng.uniform(.52,1.16))
 arr=np.float32(outcrops)
 print(len(outcrops),'outcrops',np.bincount(np.int32(arr[:,0])))
 arr.tofile(out/'scree.bin')
if __name__=='__main__':
 if 'atlas' in sys.argv or len(sys.argv)==1:atlas()
 plant()
 rocks()
