"""Hand-painted boards, stitched historic sign and clock digits."""
from lib.texture import *
from lib.marking import stencil,regular,bold,serial
from PIL import ImageDraw
m=Image.new('L',(1024,1024))
def row(txt,j):
 y=62+j*128
 stencil(m,512,y,975,91,txt,bold,.115)
for i in range(48):
 x,y=128+(i%4)*256,32+(i//4)*64
 stencil(m,x,y,191 if i<10 else 217,39,'PIER  '+str(i),regular,.082)
row('PORT OF',6)
row('SAN FRANCISCO',7)
texture('letterpress',np.uint8(m).repeat(1,0)[:,:,None].repeat(3,2),True,q=1)
