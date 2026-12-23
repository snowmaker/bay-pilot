"""Gold identification stencils. The unused blue field covers paint between letters."""
from lib.texture import *
from lib.marking import letters,bold,serial,italic
a=np.zeros((512,1024,3),np.uint8)
a[:]=[19,46,98]
def fill(x,y,w,h,t,f=bold,space=.01):
 p=np.asarray(letters(t,w,h,f,space),np.float32)[:,:,None]/255.
 area=a[y:y+h,x:x+w]
 area[:]=np.clip(area*(1-p)+[255,195,38]*p,0,255)
fill(25,15,974,189,"U.S.NAVY",bold,.032)
for i in range(4):fill(144*i+16,248,112,204,str(i+1),bold,-.03)
fill(602,264,392,88,"Blue Angels",italic,.015)
fill(604,412,384,52,"McDONNELL   F–4J",serial,.037)
texture('flight-paint',a)
