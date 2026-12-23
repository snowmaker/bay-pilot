"""Micro-normal and whitewater fields, packed for at-sea filtering.
Long waves are evaluated continuously in the vertex shader. These smaller
waves use three incommensurate samplings of a directional Fourier field."""
from lib.texture import *
from scipy import fft
N=1024
kx,kz=np.meshgrid(fft.rfftfreq(N,1/N),fft.fftfreq(N,1/N))
k=np.maximum(.0001,np.hypot(kx,kz))
def real(a):
 y=fft.irfft2(a,s=(N,N))
 return np.float32(y/y.std())
def spectrum():
 phi=rng.standard_normal((N,N),dtype='f')
 # Wind-aligned energy lobe and a secondary, oblique crossing train.
 width=(.23*kx-.973*kz)/k
 cross=(-.866*kx-.50*kz)/k
 rose=.045+.74*width**6+.17*cross**4
 roll=np.exp(-(6.03/k)**3-(k/231)**2)
 return fft.rfft2(phi)*np.sqrt(rose*roll)*(1/k**2.18)
h=spectrum()
dx=real(-1j*kx*h);dz=real(-1j*kz*h)
crest=real(h*k**1.36)
# Measure curl after displacing the sample in the average direction of
# breaking. Fractional coordinates wrap in both axes even for foam cells.
x,y=grid(N)
def stretch(p,x,y):
 return cv2.remap(p,np.float32(x*N-.5),np.float32(y*N-.5),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
m=real(fft.rfft2(rng.standard_normal((N,N),dtype='f'))*np.exp(-(13/k)**3-(k/51)**2)/(k**1.38))
xx=x-dx*.00084+m*.0026; yy=y-dz*.0012
slopes=[stretch(q,xx,yy)*.151+.5 for q in (dx,dz)]
breakers=stretch(crest,xx,yy)*.167+.5
def veins(n):
 # Turbulent aeration. Individual dark cells break up the white crests.
 data=np.zeros((N,N),dtype=np.uint8)+255
 points=rng.integers(0,N,(n,2))
 data[points[:,0],points[:,1]]=0
 a=cv2.copyMakeBorder(data,90,90,90,90,cv2.BORDER_WRAP)
 a=cv2.distanceTransform(a,cv2.DIST_L2,5)[90:-90,90:-90]
 ridge=clamp(-cv2.Laplacian(a,cv2.CV_32F)*.52)
 return np.float32(ridge*.59+clamp(a*np.sqrt(n)*1.27/N)*.52)
def froth():
 warp=lambda:noise(N,8)*.0086+noise(N,24)*.0031+noise(N,98)*.00096
 x1=x+warp();z1=y+warp()
 y1=stretch(veins(1851),x1,z1)
 y2=stretch(veins(9147),x1,z1)
 skin=stretch(noise(N,15),x1,z1)
 spots=noise(N,499)
 bubbles=.52+(y1-.39)*.48+(y2-.43)*.44+.13*skin+.084*spots+.062*noise(N,181)
 return clamp(bubbles)
texture('wind',np.stack((*slopes,breakers,froth()),axis=2),True,q=2)
