"""USGS 3DEP -> a continuous variable-density TIN, signed shoreline data,
paper-chart outlines, and independent water and terrain shading masks.
Run from the project root. One CPU-heavy step at a time on the local host."""
from lib.chart import *
from lib.texture import texture,cv2,clamp
from scipy.spatial import Delaunay
import sys,json,time
stage=time.time()
def note(*args):
 print(round(time.time()-stage,1),*args,flush=True)
def smooth(a,b,t):
 u=clamp((t-a)/(b-a))
 return u*u*(3.-2.*u)
def reduce(a,s):
 h,w=a.shape
 p=cv2.resize(a,(int(w/s),int(h/s)),interpolation=cv2.INTER_AREA)
 return cv2.resize(p,(w,h),interpolation=cv2.INTER_CUBIC)
def world(p):return [int(p[0]*cell+X0),int(p[1]*cell+Z0)]
def land():
 h=read()
 X,Z=grids(h)
 # A portion of inland water is hydroflattened at +0.6096 m. Sea level
 # elsewhere varies from -1.5 m to +0.6 m in the source. Threshold first.
 mask=(h>.82).astype('uint8')
 lines=cv2.findContours(mask,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)[0]
 islands=sorted((p for p in lines if cv2.contourArea(p)>40),key=lambda p:-cv2.contourArea(p))
 coast={}
 clean=np.zeros_like(mask)
 for i,line in enumerate(islands):
  key=['oakland','city','marin','alameda','angel','treasure','richmond','brooks','coastguard','base','alcatraz'][i] if i<=10 else 'key'+str(i)
  cv2.fillPoly(clean,[line],1)
  sub=cv2.approxPolyDP(line,1 if i<6 else .61,True)
  coast[key]=[world(p[0]) for p in sub]
 (root/'survey-shapes.json').write_text(json.dumps(coast,separators=(',',':')))
 note('Coast polygons',len(islands),sum(map(len,coast.values())))
 mask=clean
 dist=(cv2.distanceTransform(mask,cv2.DIST_L2,5)-cv2.distanceTransform(1-mask,cv2.DIST_L2,5))*cell
 # Trim to the tide line and bury every open edge of the island mesh.
 surface=np.maximum(h-.43,.74)
 surface[mask==0]=-3.7
 # Anchor flat masonry in its actual foreshore footprint, allow the
 # natural cliff to climb immediately behind. No bridge through a hill.
 height=np.abs(X)
 deck=np.where(height<983,75.92-.00000986*height**2,66.39-(height-983)*.028)
 corridor=smooth(57,14,np.abs(Z))*smooth(1450,1210,height)
 surface-=np.maximum(0,surface-deck+8.91)*corridor
 fort=smooth(129,96,np.abs(Z))*smooth(1190,1085,X)*smooth(977,1008,X)*mask
 surface+=fort*(4.22-surface)
 # Reconstruct the true edge of the reclaimed wharves after the high-water
 # cut. Keep port terrain flat enough for rotating shore gear.
 quay=smooth(1000,280,np.maximum(np.abs(X-4430)-373,np.abs(Z+14260)-1367))*mask
 surface+=quay*(3.457-surface)
 # Derive continuous normals before any mesh decimation, plus concavity
 # and aspect for the sun-dried grass, exposed rock and chaparral.
 np.save(root/'height.npy',surface)
 np.save(root/'distance.npy',dist)
 gradients=np.gradient(cv2.GaussianBlur(surface,(5,5),.76),cell)
 for key,g in zip(('dz','dx'),gradients):np.save(root/(key+'.npy'),g)
 sm=cv2.GaussianBlur(surface,(5,5),.95)
 obscured=np.maximum(0,reduce(sm,4)-sm)*.03+np.maximum(0,reduce(sm,12)-sm)*.014+np.maximum(0,reduce(sm,33)-sm)*.0043
 np.save(root/'occlusion.npy',np.clip(np.exp(-obscured),.41,1))
 # A compact, runtime CPU height sampler for the scenery. No network maps.
 survey=cv2.resize(surface,(1021,1141),interpolation=cv2.INTER_LINEAR)
 np.save(root/'height32.npy',survey)
 note('Height mask ready',round(dist.min()),round(dist.max()))
def water():
 dist=np.load(root/'distance.npy')
 X,Z=grids(dist)
 deep=clamp(-dist/521)
 # Spectrum diagrams for depth colour and the first 32 m of shore foam.
 # This is a rendering field only. The geometry supplies the contact test.
 eroded=clamp(-dist/113)
 breaker=np.exp(-np.abs(dist+7)*.039)
 # A deeper, faster north-south cut through the sill before the flood
 # fans out along Angel Island and the old City Front.
 deep=np.maximum(deep,np.minimum(smooth(0,121,-dist),smooth(1170,0,np.abs(X+48))*smooth(3400,1450,np.abs(Z))))
 # Remove the empty rows outside the waterways so each texel is useful.
 mask=[]
 for field in [deep,eroded,breaker]:
  zone=field[int((-20736-Z0)//cell):int((5888-Z0)//cell),int((-11520-X0)//cell):int((11008-X0)//cell)]
  mask.append(cv2.resize(zone,(2048,2048),interpolation=cv2.INTER_AREA))
 texture('soundings',np.stack(mask,axis=2),True)
 note('Tidal map')
def read_float(id):return np.load(root/(id+'.npy'),mmap_mode='r')
def tin(name='relief',quality=1):
 rng=np.random.default_rng(530)
 h=read_float('height')
 d=read_float('distance')
 gz,gx=[read_float(k) for k in ['dz','dx']]
 A=read_float('occlusion')
 X,Z=grids(h)
 # Fine samples along ridgelines and where the actual coast is seen from
 # the ship. The inland skyline is built from the same elevation samples.
 picked=np.zeros_like(h,dtype=np.uint8)
 picked[::26,::26]=1
 far=np.maximum(np.abs(X)-8900,np.maximum(Z-5100,-Z-16300))
 gate=np.hypot(np.maximum(0,np.abs(X)-1680),np.maximum(0,np.abs(Z)-2400))
 hero=np.minimum(gate,np.hypot(X+210,Z+4990))
 central=np.minimum(np.hypot(X+700,Z+1100),np.hypot(X-2500,Z+8440))
 angle=1-1/np.sqrt(1+gx*gx+gz*gz)
 for q,v in [
    (16,(far<2100)|(d<600)),
    (10,(central<4700)|(d<229)|(gate<6200)|(angle>.053)),
    (6,(gate<3130)|(d<149)|(central<3300)|(angle>.14)),
    (4,(hero<1790)|(angle>.18)|((d<48)&(far<100))),
    (3,(hero<874)|((d<102)&(central<5100))),
    (2,((hero<660)&(angle>.04))|((d<68)&(hero<2310))|(np.hypot(X+210,Z+4990)<328)),
    (1,((d<34)&(hero<1390))|((hero<630)&(angle>.16))|(np.hypot(X+210,Z+4990)<266)),
  ]:
  k=max(1,round(q*quality))
  picked[::k,::k]|=v[::k,::k]
 # Critical coastline and submerged skirt. Thin finger piers keep their
 # two original sides even when the promontory is a single DEM sample.
 coast=cv2.morphologyEx((d>0).astype('uint8'),cv2.MORPH_GRADIENT,np.ones((3,3),'uint8'))
 contour=(d>0).astype('uint8')
 lines=cv2.findContours(contour,cv2.RETR_LIST,cv2.CHAIN_APPROX_SIMPLE)[0]
 for l in lines:
  t=cv2.approxPolyDP(l,.52*quality,True)[:,0]
  picked[t[:,1],t[:,0]]=1
 picked&=(d>-236)
 # Keep the close shoreline subpixel smooth without tucking the relief
 # under the bridge. Outside this strip the coast is hidden below water.
 picked|=((coast!=0)&(hero<1450))
 rows,cols=np.where(picked)
 pts=np.column_stack([cols,rows]).astype('float64')
 # Break up bands of co-circular samples deterministically.
 tri=Delaunay(pts+rng.uniform(-.016,.016,size=pts.shape)).simplices.copy()
 distance=d[rows,cols]
 active=distance[tri].max(1)>0
 tri=tri[active]
 a,b,c=pts[tri[:,0]],pts[tri[:,1]],pts[tri[:,2]]
 cross=(b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(c[:,0]-a[:,0])*(b[:,1]-a[:,1])
 tri=tri[cross>.5]
 # The world up normal is clockwise in x/z viewed as a map.
 tri=tri[:,[0,2,1]]
 used,remap=np.unique(tri,return_inverse=True)
 tri=remap.reshape(-1,3)
 r,c=rows[used],cols[used]
 x=X[0,c];z=Z[r,0]
 y=h[r,c].copy()
 dx,dz=gx[r,c],gz[r,c]
 inv=1/np.sqrt(1+dx*dx+dz*dz)
 ds=d[r,c]
 slope=1-inv
 # Basalt at sea level, warm grey shale above. Slopes facing south dry
 # first, leaving green, dense folds in the lee of the headlands.
 def field(scale):
  im=rng.standard_normal((int(h.shape[0]/scale)+1,int(h.shape[1]/scale)+1),dtype='float32')
  return cv2.resize(im,h.shape[::-1],interpolation=cv2.INTER_CUBIC)[r,c]
 n,m,p=field(33),field(7),field(2.7)
 city=(x>1194)&(z<1070)&(z>-9150)
 openPark=(z>-3800)&(z<1740)&(x<3350)
 alcatraz=np.hypot(x+210,z+4990)<336
 yerba=(x>1740)&(z<-8979)&(z>-10475)
 urban=np.where(openPark|alcatraz|yerba,0,np.where(city|(z<-10400)|((z<-8500)&(y<13)),.84,.03))
 # Variable vegetation cover, offset by elevation, slope and local AO.
 rocky=smooth(.057,.286,slope+n*.022+m*.04+p*.026)
 stone=np.maximum(rocky,smooth(17,2,y)*smooth(150,14,ds)*(1-urban))
 tree=smooth(-.026,.66,dx*inv*.73+n*.244+m*.269+p*.151+(1-A[r,c])*.72-.031)
 tree=clamp(tree*(1-.82*stone)+openPark*.22)
 tone=clamp(.837+n*.105+m*.09+p*.077)
 # Vertices below the waterline are always dark. Store all per-vertex
 # fields normalized to survive Meshopt's quantization pass.
 visibility=clamp(A[r,c]*(.57+.48*tone)*smooth(-5,2.7,y))
 color=np.float32(np.column_stack((visibility,stone,tree)))
 uv=np.float32(np.column_stack([urban,tone]))
 mesh=np.float32(np.column_stack([x,y,z,-dx*inv,inv,-dz*inv,color,uv]))
 assert np.isfinite(mesh).all()
 assert (mesh[:,6:]>=0).all() and (mesh[:,6:]<=1.001).all()
 mesh.tofile(root/(name+'.vtx'))
 np.uint32(tri).tofile(root/(name+'.idx'))
 note(name,len(mesh),len(tri))
if __name__=='__main__':
 if len(sys.argv)==1 or 'mask' in sys.argv:land()
 if len(sys.argv)==1 or 'tint' in sys.argv:water()
 if len(sys.argv)==1 or 'tin' in sys.argv:
  tin();tin('reduced',3.45)
