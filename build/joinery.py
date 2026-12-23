"""Measured in metres at the rail. The red and green of each linear relief
map are tangent slopes, the blue gives the local perceptual roughness."""
from lib.texture import *
from PIL import ImageDraw
n=1024
def white(f):
 return (f-f.mean())/max(f.std(),.0001)
def relief(src,rough,k):
 if src.ndim==2:src=normal(src,k)
 else:src=.5+k*(src-.5)
 return clamp(np.dstack((src[:,:,:2],rough)))
# The timber scan follows the long direction of each individual board.
# Boost low-frequency grain without the knots repeating on every spoke.
base=white(grey(read('teak_veneer',n)))
soft=white(blur(base,2.4))
grit=white(grey(read('fine_grained_wood',n)).T)
grain=.15*base+.062*soft+.057*grit
veneer=clamp(.777+grain*.72+.02*noise(n,91,250))
varnish=read('teak_veneer',n,'nor_gl')
rough=clamp(.325+white(grey(read('teak_veneer',n,'Rough')))*.034+.021*grit-.073*soft+.01*noise(n,120))
coat=mono(veneer)*np.array([1,.953,.906],dtype=np.float32)+mono(.014*noise(n,22,120))
texture('teak',clamp(coat),etc=True)
texture('teak-relief',relief(varnish,rough,.74),True)
# Polishing and hand wear run across the brass. Most of their effect is on
# the width of bright reflections, not painted black lines on the surface.
n=512
f=white(grey(read('green_metal_rust',n)))
a=white(grey(read('rusty_painted_metal',n)))
p=white(grey(read('rusty_metal_03',n)))
stain=white(.65*blur(f,.9)+.52*noise(n,17)+.3*p)
score=Image.new('L',(n,n),0)
draw=ImageDraw.Draw(score)
for i in range(526):
 x,y=rng.uniform(-8,n+9,2)
 angle=rng.uniform(0,np.pi*2);length=rng.exponential(11.4)
 draw.line([x,y,x+length*np.cos(angle),y+length*np.sin(angle)],int(rng.integers(19,229)))
scratches=blur(np.float32(score)/255,.47)
dimples=clamp(p*.897-1.74)+clamp(-1.33*a-2.06)
h=.21*noise(n,474)+.16*f+.1*noise(n,26,199)+.07*p+dimples+scratches*3
v=clamp(.857-.152*dimples+.048*stain+.066*f)
sheen=clamp(.223+.049*a+.056*stain+.013*f+.049*p+.18*scratches+.153*dimples)
texture('polish',np.dstack((v,sheen,clamp(.69+.066*stain+.03*p))),True)
texture('chasing',relief(h,clamp(.277+.054*white(a)),.079),True)
