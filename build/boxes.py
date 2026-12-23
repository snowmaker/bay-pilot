"""Lark Lines. Sides, short box sides, roofs, fixed ends and double doors.
The broad paint and dents are in the maps. Relief is pressed into the mesh.
"""
from lib.texture import *
from lib.marking import *
import json
rusty=grey(read('rusty_painted_metal',1024))
streak=grey(read('rusty_metal_03',1024))
grit=grey(read('green_metal_rust',1024))
palette=['9d4831','a0533c','943925','314962','d8cdae','597881','ddceb6','ab7542','684b40','698278','98422b','ca602d']
W,H=2304,192
master=np.zeros((len(palette)*H,W,3),np.uint8)
rng=np.random.default_rng(70516)
def colour(n):return np.float32(list(bytes.fromhex(n)))
def boxface(i,kind,w):
 z=np.float32(np.arange(w)[None,:])
 y=np.float32(np.arange(H)[:,None])
 swatch=colour(palette[i])
 side=kind<=1;roof=kind==2;door=kind==4;solid=kind==3
 edge=np.minimum(z,w-1-z)
 rim=np.minimum(y,H-1-y)
 def N(y,x):
  return cv2.resize(rng.standard_normal((y,x),dtype='f'),(w,H),interpolation=cv2.INTER_CUBIC)
 def S(src,sc):
  a=(src-src.mean())/src.std()
  return cv2.remap(a,np.float32(np.broadcast_to(z*sc+rng.integers(1024),(H,w))),np.float32(np.broadcast_to(y*sc+rng.integers(1024),(H,w))),interpolation=cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP)
 def bell(p,r):return np.exp(-np.minimum(38,(p/r)**2))
 shade=N(4,w//70);bleed=N(3,w//2)
 film=S(rusty,1.79)
 marks=S(streak,1.24)+.14*film
 scratch=S(grit,3.16)+.44*N(H,w)
 cross=edges((z/w)*(36 if side else 25),1)
 val=1+.052*shade+.036*film+.035*marks+.032*scratch+.019*bleed
 if side or roof or solid:
  ribs=[36,18,25,9][kind]
  phase=((z-9)/(w-18)*ribs)%1
  panel=clamp(edge-8)*clamp(rim-8)
  val-=panel*(.068*bell(phase-.44,.196)+.043*bell(phase-.74,.117))
  if roof:
   val+=.06*panel*bell(phase-.16,.106)
   val-=.155*bell(rim-13,12)
  else:
   val+=.089*panel*bell(phase-.207,.11)
   val-=.154*bell(rim-9,7)+.186*bell(phase-.697,.097)*np.exp(-.059*(y-5))
  if i in [4,6] and side:
   for xx in range(9,w-9,53):
    val-=.183*bell(z-xx,.78)
    val+=.091*bell(z-xx-1,1.16)
   val-=.21*bell(edges(y+1,12),.96)*bell(edges(z-11,53),1.86)
 # Stenciled house mark and number blocks. Variation comes from paint age,
 # size and maintenance, never from introducing another shipping company.
 mask=Image.new('L',(w,H))
 ink=colour('243957') if i in [4,6] else colour('eee4c9')
 if side:
  if i not in [1,8,10]:
   lg=kind==0
   if i%3!=2:
    sw,sh=(508,68) if lg else (234,36)
    stencil(mask,w*.551,H*.466,sw,sh,'LARK LINES',italic,.018)
    q,h=(117,75) if lg else (60,46)
    mask.paste(wing(q,h),(int(w*.125-q/2),int(H*.463-h/2)))
   else:
    q,h=(164,99) if lg else (96,63)
    mask.paste(wing(q,h),(int(.5*w-q/2),int(H*.377-h/2)))
    stencil(mask,w*.5,131,201 if lg else 142,23 if lg else 18,'LARK LINES',bold,.126)
  stencil(mask,w-40,19,49,6,'LARK LINES',regular)
  stencil(mask,w-40,31,46,8,'40 FT' if kind==0 else '20 FT',serial)
  stencil(mask,31,165,32,7,'USA',regular)
 if door:
  val-=.657*bell(z-96,2.44)+.155*bell(z-96,5.2)
  for x in [15,81,111,177]:
   val-=bell(z-x-1,.91)*.77
   val+=bell(z-x,.83)*.61
  for row in range(5):
   yp=23+row*35
   channel=clamp((abs(z-96)-14)*.67)*clamp((edge-20)*.47)
   val-=channel*.237*bell(y-yp,2.3)
   val+=channel*.142*bell(y-yp-3,1.42)
  mask.paste(wing(44,29),(26,21))
  stencil(mask,48,57,47,7,'LARK LINES',regular,.027)
  for n,txt in enumerate(['TARE LB','GROSS LB','CU FT','REF. USA']):
   stencil(mask,143,74+11*n,39,5,txt,serial)
  stencil(mask,48,151,41,6,'CLOSE',serial)
  stencil(mask,145,150,44,5,'OPEN',serial)
 if solid:
  if i in [2,3,4,5,8,9,11]:
   mask.paste(wing(79,42),(57,54))
   stencil(mask,96,115,112,14,'LARK LINES',bold,.057)
  stencil(mask,29,154,32,7,'USA',regular)
 sv=np.float32(mask)/255*.963
 albedo=swatch+(ink-swatch)*mono(sv)
 # Metal edging, pressed seams, old paint, oxidation runoff and patches.
 wear=bell(rim-6,4.23)+bell(edge-6,3.2)
 weld=bell(edge-9,.84)+bell(rim-8,1.14)
 val-=weld*.396+.188*bell(rim-9,4.55)+.104*bell(edge-9,4.61)
 val+=.13*bell(edge-5,1.31)+.151*bell(rim-5,1.23)
 if not roof:val-=.083*clamp((y-96)/92)
 rain=clamp(N(1,w//8)*.58+bleed*.59-.053)
 slip=rain*clamp(1-(y-7)/127)**1.63
 pits=.44*marks+.28*film+.214*scratch+.239*bleed
 if roof:slip=clamp(1-rim/39)*(.59*film+.41*scratch)
 rust=clamp((pits+slip+wear*.874+weld*.263-1.441)*2.18)
 soot=clamp(.16*marks+.124*film+slip*.43+wear*.404-.273)
 rust+=clamp(edges(z,7.44)*.25-.64)*wear*.43
 albedo=(albedo*mono(val-.423*soot))*(1-mono(rust))+(colour('8c4326')+mono(13*marks))*mono(rust)
 albedo+=mono(39*clamp(wear*.76+scratch*.38-1.19))
 # Bolt holes and plated corner castings, also visible in the far mesh.
 for x in [8,w-9]:
  for y in [8,183]:
   albedo[y-4:y+5,x-4:x+5]=swatch*.796+36.7
   albedo[y-2:y+3,x-2:x+3]=np.float32([37,32,31])
 return np.uint8(np.clip(albedo,4,252))
for i in range(len(palette)):
 x=0
 for kind,w in enumerate([768,384,768,192,192]):
  master[i*H:(i+1)*H,x:x+w]=boxface(i,kind,w)
  x+=w
Path('work/v2/box-colors.json').write_text(json.dumps([int(p,16) for p in palette]))
texture('freight',master)
# Owner stencils on the individual doors. Small plates and can labels
# stay legible through texture filtering even when the paint varies.
codes=Image.new('RGB',(1536,1920),(223,216,185))
d=ImageDraw.Draw(codes)
for j in range(40):
 for i in range(8):
  n=j*8+i
  x=i*192;y=j*48
  d.rectangle((x+2,y+3,x+189,y+44),outline=(68,63,51),width=2)
  tag='LRKU %06d'%((6137*n+127304)%999989)
  mask=letters(tag,165,24,serial,.03)
  codes.paste((41,44,42),(x+14,y+11),mask)
texture('serials',np.uint8(codes),etc=True)
