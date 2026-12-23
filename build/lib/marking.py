"""Paint masters used on the hull, deckhouse and containers."""
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from functools import lru_cache
fonts='/usr/share/fonts/truetype/'
bold=fonts+'lato/Lato-Heavy.ttf'
regular=fonts+'lato/Lato-Bold.ttf'
italic=fonts+'lato/Lato-BlackItalic.ttf'
serial=fonts+'dejavu/DejaVuSansMono-Bold.ttf'
@lru_cache(64)
def font(path,size):
 return ImageFont.truetype(path,size)
@lru_cache(512)
def letters(msg,width,height,face=bold,space=.08):
 f=font(face,128)
 im=Image.new('L',(int(400+len(msg)*(180+128*space)),240),0)
 d=ImageDraw.Draw(im)
 x=32
 for c in msg:
  d.text((x,16),c,font=f,fill=255)
  x+=d.textlength(c,font=f)+128*space
 return im.crop(im.getbbox()).resize((max(1,width),max(1,height)),Image.Resampling.LANCZOS)
def stencil(im,x,y,w,h,txt,face=bold,space=.08,opacity=1):
 mask=letters(txt,int(round(w)),int(round(h)),face,space)
 im.paste(round(opacity*255),(int(x-w*.5+.5),int(y-h*.5+.5)),mask)
def wing(w,h):
 # A lark in flight over a long wave. Common house mark, circa 1967.
 im=Image.new('L',(640,360),0)
 d=ImageDraw.Draw(im)
 d.polygon([(18,39),(149,65),(267,108),(347,165),(378,125),(439,103),(510,109),(538,123),(441,136),(423,182),(460,178),(514,166),(618,108),(552,194),(471,220),(420,218),(355,252),(222,257),(77,228),(187,208),(259,190),(166,132)],fill=255)
 d.polygon([(148,70),(253,74),(340,106),(362,121),(334,139),(283,100)],fill=255)
 d.polygon([(26,276),(169,255),(337,282),(459,279),(576,247),(614,236),(550,287),(456,318),(356,320),(189,290)],fill=255)
 return im.resize((w,h),Image.Resampling.LANCZOS)
