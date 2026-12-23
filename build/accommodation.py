from lib.surfaces import *
from lib.marking import *
grain=grey(read('green_metal_rust',1024))
stain=grey(read('dirty_concrete',1024))
g=(grain-grain.mean())/grain.std()
d=(stain-stain.mean())/stain.std()
def age(panel,x,y,ao,id):
 h,w=ao.shape
 def noise(factor,spread):
  return cv2.resize(rng.standard_normal((factor,spread),dtype='f'),(w,h),interpolation=cv2.INTER_CUBIC)
 def blur(a,r):
  return cv2.GaussianBlur(a,(0,0),r)
 def line(p,s):return np.exp(-np.minimum(42,(p/s)**2))
 length=panel['l'];height=panel['h']
 def scan(key,rate):
  u=float(rng.integers(1024));v=float(rng.integers(1024))
  return cv2.remap(key,np.broadcast_to(x*rate+u,(h,w)),np.broadcast_to(y*rate+v,(h,w)),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
 scratch=scan(g,146);ox=scan(d,47)
 a=1-ao
 runoff=cv2.filter2D(a,-1,np.exp(-np.arange(48)[::-1,None]/11).astype('f')/10,anchor=(0,47),borderType=cv2.BORDER_CONSTANT)
 runoff=clamp(.21*blur(runoff,2.13)+.39*runoff)
 metal=clamp((.146*ox+.09*scratch+.082*noise(2,max(3,w//2))+.033*noise(2,max(3,w//21))+runoff-.22))
 exposure=ao*.61+blur(ao,1.2)*.28+blur(ao,2.8)*.11
 # Upper edge of the adjacent strake sits in deep shadow. Foot traffic
 # leaves dark rub marks and flecks of primer beside the lower weld.
 seam=line(edges(x+.95,3.813),.027)
 sill=line((height-y)-.101,.036)
 rot=clamp((scratch*.59+ox*.4+runoff*3+noise(3,max(3,w//3))*.43+line(y-height,.235)*.659-1.98)*1.19)
 k=1.009+.012*ox+.014*scratch-.156*metal-.072*seam-.121*sill-.094*line(y-height,.246)
 k-=.030*noise(1,max(3,w//36))+.06*runoff
 ambient=clamp(.106+.897*exposure**1.03)
 k*=ambient
 P=np.float32([247,246,243])*mono(k)
 P+=mono(1-ambient)*np.float32([-6,0,12])
 P-=mono(rot*.64)*np.float32([63,132,163])
 return P
texture('quarters',surface('house',age))
# Continuous wrap around both sides. Cold-streaked paint and scouring
# beneath the rolled edges of the stack pick up the same light as the bird.
from lib.texture import grid,noise
n=1024
x,t=grid(n)
y=39.22-t*12.319
house=Image.new('RGB',(n,n),(216,163,81))
hd=ImageDraw.Draw(house)
hd.rectangle([0,0,n,374],fill=(169,48,31))
hd.rectangle([0,0,n,256],fill=(35,38,42))
house.paste((26,45,61),(298,433),wing(428,396))
bleed=noise(n,327,7)
shade=1+.013*d+.022*g+.026*bleed+.013*noise(n,93,23)
shade-=.286*np.exp(-.084*t*n)*(.86+.37*bleed)
for h in [27.863,30.348,33.29,36.26,39.163]:
 shade-=np.exp(-abs(y-h)*5.3)*(.14+.085*noise(n,73,5))
shade-=.126*np.exp(-abs(x*10-np.round(x*10))*86)
texture('house-flag',clamp(np.float32(house)/255*shade[...,None]))
