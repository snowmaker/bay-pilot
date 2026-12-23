"""Buoy numbers, old primer and dried-off fouling at the splash line."""
from lib.texture import *
from lib.marking import letters,bold,serial,italic
from PIL import ImageDraw
n=1024
x,y=grid(n)
coarse=noise(n,46,34)
stripe=noise(n,81,15)*.051+noise(n,21,11)*.019
wear=.043*coarse+.023*noise(n,129,67)+.024*noise(n,487)+.021*noise(n,n)+stripe
stain=clamp(.709*coarse+.36*noise(n,37,19)+noise(n,212)*.14+noise(n,862)*.265-1.57)
tide=noise(n,7)*.007+noise(n,43)*.004+noise(n,212)*.002+noise(n,580)*.001
# Each cell covers one face of the daymark. Contemporary chart colours
# are intentionally used on the old steel buoy bodies.
atlas=Image.new('RGB',(n,n))
d=ImageDraw.Draw(atlas)
red=(201,47,24); green=(11,129,86); yellow=(243,171,19); white=(236,229,205); tan=(141,111,85)
def label(i,txt,col):
 x0,y0=(i%4)*256,(i//4)*140
 d.rectangle((x0,y0,x0+255,y0+139),fill=col)
 w=int(77*len(txt)) if len(txt)<3 else 207
 h=111 if len(txt)<3 else 75
 mask=letters(txt,w,h,bold,.046)
 atlas.paste(white if col!=yellow else (33,34,34),(x0+(256-w)//2,y0+(140-h)//2),mask)
for i in range(20):label(i,str(i+1),red if i%2 else green)
for i in [20,21]:label(i,'HOLD' if i==20 else 'PATROL',yellow)
for i in [22,23]:
 x0=(i%4)*256
 d.rectangle((x0,700,x0+255,839),fill=white)
 d.line([(x0+128,711),(x0+228,770),(x0+128,829),(x0+28,770),(x0+128,711)],red,width=8)
 mask=letters('SHOAL',122,29,bold,.048)
 atlas.paste((40,36,30),(x0+67,756),mask)
# Leave the original waterline map intact below the six rows of signs.
faces=atlas.crop((0,0,n,840)).resize((n,696), Image.Resampling.LANCZOS)
atlas.paste(faces,(0,0))
a=np.asarray(atlas,dtype=np.float32)/255.
a[700:]=1
a*=mono(1+wear)
a[700:]*=.935
edge=(y-.773+tide+.006*coarse)
dark=.013*coarse+.008*noise(n,272)*.5+.017*noise(n,744)
shells=clamp((dark-.009)*29)
goose=clamp((dark+.019)*26)
tidearea=clamp((edge-.013)*33)
oxide=mono(clamp((edge+.047)*19))
a=a*(1-oxide)+oxide*([.478,.246,.123]*mono(.722+.19*coarse+.26*noise(n,324)))
salt=mono(clamp((.065-abs(edge-.088))*9.2)*goose)
primer=clamp(1-abs(edge-.044)*10)*stain
a=a*(1-mono(stain))+mono(stain)*[.462,.297,.186]
a=a*mono(1-tidearea)+mono(tidearea)*[.166,.133,.107]
a=a*(1-salt)+salt*[.849,.827,.736]
a+=mono(clamp((.079-abs(edge-.112))*19)*shells)*[.484,.419,.246]
a=a*mono(1-primer)+mono(primer)*[.763,.368,.14]
# Chromatic rust and dark algae remain visible around the entire float.
a[697:716]=a[705:724]
texture('daymarks',clamp(a),etc=True)
