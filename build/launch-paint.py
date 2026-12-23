"""A hand-lettered sign for the front and both sides of the launch."""
from lib.texture import *
from lib.marking import letters,italic,bold
def paint():
 # The sign runs the full width of the brow. Several coats remain visible
 # around the letters and where chips have opened up old primer underneath.
 h,w=256,1024
 yy,xx=np.mgrid[:h,:w].astype(np.float32)
 def field(hh,ww):
  return cv2.resize(rng.normal(size=(hh,ww)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
 old=np.zeros((h,w),np.float32)
 old[29:228,80:944]=np.asarray(letters('PILOT',864,199,bold,.062))/255
 wash=field(3,29)*.021+field(4,94)*.011+field(62,182)*.01+field(138,431)*.008+field(h,w)*.015
 wet=clamp((field(8,216)*.5+field(11,41)*.5+field(h,w)*.158-.7)*.58)
 wet*=.18+.79*np.power(1-yy/h,2.4)
 tarnish=field(81,243)*.6+field(126,461)*.12+field(h,w)*.25+field(8,23)*.3
 stain=mono(clamp((tarnish-1.66)*1.96))
 text=mono(clamp(old*(1+wash*.83)-clamp((tarnish-1.27)*1.45)))
 col=[.926,.901,.836]*(1-text)+text*[.741,.157,.091]
 col=col*(1+mono(wash-.12*wet))
 col=col*(1-stain)+[.423,.32,.23]*stain
 texture('pilotage',clamp(col))
paint()
