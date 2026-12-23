"""Low solar elevation leaves kilometre-long shadows across the ridges.
Sweep the USGS surface in light space, preserving this broad occlusion when
the camera moves on to another patch of the small dynamic depth map."""
from lib.texture import *
from lib.chart import root,X0,Z0
import cv2
h=np.load(root/'height.npy',mmap_mode='r')
# Use the original 8 m samples with a generous margin for the westering sun.
x0,z0,x1,z1=-12288,-19456,12288,7680
surface=np.float32(h[(z0-Z0)//8:(z1-Z0)//8,(x0-X0)//8:(x1-X0)//8]).copy()
surface[surface<0]=0
w=surface.shape[1];h=surface.shape[0]
side=4680
def horizon(az,alt):
 # (sin az, -cos az) projects onto the negative row axis.
 transform=cv2.getRotationMatrix2D((w/2,h/2),az,1)
 transform[:,2]+=[(side-w)/2,(side-h)/2]
 box=cv2.warpAffine(surface,transform,(side,side),flags=cv2.INTER_LINEAR)
 t=(np.arange(side,dtype='float32')[:,None])*np.float32(np.tan(np.deg2rad(alt))*8)
 box+=t
 # Project a softened terminator from the horizon in the light's direction.
 ridge=np.maximum.accumulate(box,axis=0)
 shade=clamp((ridge-box)/5.21)
 shade=cv2.GaussianBlur(shade,(5,5),.93)
 relief=cv2.warpAffine(shade,transform,(w,h),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)
 return relief[(-16384-z0)//8:(4096-z0)//8,(-8192-x0)//8:(8192-x0)//8]
tide=np.stack([horizon(16,4.8),horizon(-128,37.95),horizon(167,3.66)],-1)
print('Shadowed extent',np.round(tide.mean((0,1)),3),flush=True)
texture('lightfield',tide,True,etc=False,q=1)
# Periodic octave fields for the marine layer. Texel coordinates wrap
# exactly along all three axes including the tips of the puffs.
from scipy.ndimage import map_coordinates
n=96
xyz=np.mgrid[:n,:n,:n].astype('float32')
value=np.zeros((n,n,n),np.float32)
ridge=np.zeros_like(value)
for i,s in enumerate([4,8,16,32,48]):
 a=rng.standard_normal((s,s,s),dtype='float32')
 q=map_coordinates(a,xyz*(s/n),mode='grid-wrap',order=3)
 value+=q*(.545**i)
 ridge+=(1-np.abs(q))*(.71**i)
value=(value-value.mean())/value.std()
ridge=(ridge-ridge.mean())/ridge.std()
noise=np.stack([value*.218+.5,ridge*.19+.493],-1)
np.uint8(clamp(noise)*255+.5).tofile(out/'vapour.bin')
print('Mist field',n)
