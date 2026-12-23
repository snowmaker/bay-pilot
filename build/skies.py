"""Calibrate the upper hemispheres of CC0 radiance panoramas and prepare
a matching, unclipped low-frequency light probe for each nautical watch."""
import sys,math
from lib.texture import *
def smooth(a,b,t):
 u=clamp((t-a)/(b-a))
 return u*u*(3.-2.*u)
def sky(id,name,w,exposure,air,tilt,azimuth,warm,k='4k'):
 if len(sys.argv)>1 and id not in sys.argv: return
 a=cv2.imread(str(source(name,'hdri',k)),cv2.IMREAD_UNCHANGED)[:,:,::-1].copy()
 H=a.shape[0]//2
 a=a[:H]
 # Align the direct illumination to the optical centre once. Preserve clouds
 # and the circumsolar scattering around the unobscured sun disc.
 y,x=np.unravel_index(grey(a).argmax(),a.shape[:2])
 a=np.roll(a,2*H-x,axis=1)
 h=w//4
 print(name,'sun elevation',round((1-y/H)*90,2),flush=True)
 ang=np.abs((np.arange(w,dtype=np.float32)+.5)/w-.5)*360
 alt=90.-90*(np.arange(h,dtype=np.float32)+.5)/h
 rad=np.hypot(ang[None,:]*math.cos(math.radians(tilt)),(alt[:,None]-tilt))
 a=scale(a,w,h)
 srcalt=90.-90*(y+.5)/H
 # Remove skyline beyond the coast. Only the sky half of these panoramas
 # enters the renderer. The San Francisco shore comes from the DEM.
 if name=='umhlanga_sunrise':
  base=scale(cv2.imread(str(source('industrial_sunset_puresky','hdri','4k')),-1)[:1024,:,::-1],w,h)
  base=np.roll(base,-round(.10*w),axis=1)
  keep=smooth(40,60,ang)[None,:]*smooth(17,8,alt)[:,None]
  a=a*(1-mono(keep))+mono(keep)*base*np.array([.9,1.17,1.46],np.float32)
  a=a*(1-mono(smooth(.66,.14,alt)[:,None])*.082)
 if abs(srcalt-tilt)<15:
  sht=alt-(tilt-srcalt)*(smooth(0,tilt,alt)*smooth(tilt+36,tilt+1,alt))
  tx,ty=np.meshgrid(np.arange(w,dtype=np.float32),(1.-sht/90)*h-.5)
  a=cv2.remap(a,tx,np.float32(ty),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
 if id=='dawn':
  # Thin high marine haze filters the short path over the dawn sky.
  cool=smooth(7,39,rad)*smooth(0,23,alt)[:,None]
  a*=1.-mono(cool)*np.array([.43,.276,.094],np.float32)
  hot=smooth(4,.2,rad)
  a=a*(1.-mono(hot))+mono(hot)*np.minimum(a,21.)+mono(hot**2)*np.float32([3.45,2.54,1.19])
 # Distant air scatters warm light through the cold stratus.
 weight=np.exp(-rad/33)*smooth(57,2,alt)[:,None]
 a=a*np.float32(exposure)*np.float32(air)
 t=np.array(warm,np.float32)
 a=a*(1+mono(weight)*(t-1))
 a+=mono(np.exp(-rad/3.81)*.23+np.exp(-rad/.94)*.97)*np.float32([1,.42,.084])*(id!='cloud')
 fog=smooth(1.5,0,alt)[:,None]
 a=a*(1-.23*mono(fog))+.23*mono(fog)*np.float32([.54,.52,.51])
 # Avoid a vertical line across the polar cap.
 a=mono(smooth(90,88,alt)[:,None])*a + mono(smooth(88,90,alt)[:,None])*np.mean(a[:max(1,h//128)],axis=(0,1))
 # Make the light probe before encoding the colour. Clamp the sub-degree
 # disc because a directional light casts its own shadow into the scene.
 probe=cv2.resize(np.minimum(a,3.7),(256,64),interpolation=cv2.INTER_AREA)
 # Three's EquirectangularReflectionMapping u=atan(z,x)/tau+.5
 # Our east-facing camera uses atan(x,-z)/tau+.5, a quarter turn apart.
 probe=np.roll(probe,round(256*(azimuth/360-.25)),axis=1)
 floor=probe[::-1]*np.array([.188,.269,.352],np.float32)
 probe=np.concatenate([probe,floor])
 cv2.imwrite(str(out/(id+'.hdr')),np.float32(probe[:,:,::-1]))
 # Log RGB makes a linear 8-bit block-compressed texture useful over a
 # ~10-stop range. The water and the dome both decode to linear radiance.
 encoded=(np.log2(np.maximum(a,0)+1/32)+5)/9.5
 texture('sky-'+id,encoded,True,q=2)
sky('dawn','umhlanga_sunrise',4096,.316,[1.08,.906,.813],4.8,16,[1.78,1.073,.786])
sky('day','kloofendal_38d_partly_cloudy_puresky',3072,1.34,[.934,1.067,1.2],37.95,-128,[1.037,1,.928])
sky('cloud','overcast_soil_puresky',1536,.27,[1,1,1.09],34.8,171,[1,1,1],'2k')
sky('dusk','belfast_sunset_puresky',3072,.224,[1.1,.956,.847],3.66,167,[1.18,.77,.53])
