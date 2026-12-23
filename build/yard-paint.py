"""Surface studies for the industrial waterfront. The top row consists of
four repeatable 9-metre shed bays. The other three rows supply roof pitches,
planking, pilings, the apron, steel tanks and stained concrete. A second
smaller map carries window emission and roughness. No baked sky colour."""
from lib.texture import *
from PIL import ImageDraw,ImageFont
n=512
x,y=grid(n);pi=np.pi
def plate(name):
 return read(name,n,k='1k')
def toned(name,c,k=1):
 a=plate(name)
 return np.float32(c)[None,None,:]/255*(1+(a-a.mean((0,1),keepdims=True))*k)
def cast(a,tone):
 return a*np.float32(tone)/255
def remap(a,i,j):
 return cv2.remap(a,i*n,j*n,cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP)
def stipple(f,fy=0):
 return noise(n,f,fy or f)
def gauss(d,w):return np.exp(-np.minimum(19,(d/w)**2))
diffuse=np.zeros((4*n,4*n,3),'f')
lamps=np.zeros_like(diffuse)
def finish(i,a,emit=0,rough=.844):
 sy,sx=divmod(i,4)
 dy,dx=slice(n*sy,n*(sy+1)),slice(n*sx,n*(sx+1))
 diffuse[dy,dx]=clamp(a)
 lamps[dy,dx,0]=emit
 lamps[dy,dx,1]=rough
 lamps[dy,dx,2]=.5
 # Four-pixel gutter on every side for long raking views.
 for tex in [diffuse,lamps]:
  tex[dy,dx]=cv2.copyMakeBorder(scale(tex[dy,dx],n-8),4,4,4,4,cv2.BORDER_REPLICATE)
plank=toned('weathered_plank_siding',[158,133,110],1.75)
roll=toned('rusty_metal_shutter',[199,186,155],1.26)
old=toned('worn_shutter',[122,139,140],1.76)
brick=plate('brick_wall_07')
wall=toned('wood_textured_concrete',[184,176,157],1.34)
stucco=toned('rough_plaster_brick_02',[160,154,132],1.25)
roof=toned('box_profile_metal_sheet',[177,170,148],2.65)
for i in range(4):
 a=[roof,brick,wall,plank][i]
 u=abs(x-.5)
 a=remap(a,x*(3+i%2),y*(2+i%2))
 oxid=clamp(.38-stipple(172,4))*stipple(13,9)
 seam=gauss(edges(x,.25),.004)
 a*=mono(1+.064*oxid-.35*seam+.07*stipple(23,3)-.27*y**4)
 lit=np.zeros_like(x)
 rough=clamp(.79+.048*stipple(45))
 # High windows of rolled steel with wire-reinforced, cool glass.
 for j in range(4):
  xx=x-.25*j-.024
  win=(xx<.204)&(xx>0)&(y>.122)&(y<.307)
  light=(j+i)%3==1
  a[win]=[.107,.103,.085]
  inner=win&(xx>.01)&(xx<.194)&(y>.133)&(y<.299)
  mull=(edges(xx-.01,.046)<.00264)|(edges(y-.133,.083)<.00334)
  glass=inner&~mull
  c=np.float32([.791,.526,.235] if light else [.182,.225,.233])
  glow=.44+.66*stipple(6,4)
  panes=stipple(55,15)*.063+stipple(102)*.054+.69+.31*glow
  a[glass]=c*mono(panes[glass])
  lit[glass]=clamp(.11+.32*glow[glass]) if light else .001
  rough[glass]=.21
  a[mull&win]=[.142,.139,.135]
  a[(xx>-.01)&(xx<.212)&(y>.306)&(y<.314)]=[.638,.574,.501]
 # Roll-up doors, frame returns, vents and rubber bumpers.
 if i<3:
  door=(u<.341)&(y>.413)
  a[door]=[.111,.093,.079]
  center=(u<.314)&(y>.438)
  stripe=stipple(126,3)*.032+stipple(27,2)*.046
  paint=[roll,old,roll][i]*mono(.76+.16*y+stripe-.48*gauss(u-.314,.026)-.28*gauss(y-.43,.09))
  paint[(y>.69)&(y<.737)]*=np.float32([.835,.419,.364] if i<2 else [.325,.471,.42])
  a[center]=paint[center]
  a[(u<.318)&(y>.972)]=[.123,.144,.126]
  a[(u>.372)&(u<.413)&(y>.804)]=[.132,.115,.103]
 else:
  for j in range(2):
   grille=(abs(u-.202)<.144)&(abs(y-.616-.18*j)<.06)
   a[grille]=old[grille]*.438
 a*=mono(.997-.38*gauss(y, .053)-.46*gauss(y-.38,.028)-.31*gauss(y-1,.062))
 finish(i,a,lit,rough)
# An 18 metre wide pitch, water runs and patched felts.
for i in [4,5]:
 s=stipple(89,5)*.064+.055*stipple(18,3)+.034*stipple(292)
 p=(remap(roof,4*x,2*y) if i==4 else toned('tarred_gravel',[103,96,94],1.25))
 p*=mono(1+s-.25*gauss(edges(x,.125),.003)-.22*gauss(edges(y,.25),.003))
 p*=mono(.9+.11*gauss(edges(y-.006,.25),.004)+.136*gauss(edges(x-.006,.125),.004))
 finish(i,p,0,.78 if i==4 else .88)
# Bulkheads and piled walls at the tide line, seams on vertical centres.
a=remap(plank,y*1.5,x*2)
b=wall.copy()
for i,t in [(6,a),(7,b)]:
 age=.91+.063*stipple(156,2)+.057*stipple(16,4)
 marine=clamp(11*(y-.52)+.31*stipple(12))
 low=clamp(22*(y-.694)+.28*stipple(7))
 t*=mono(age-.38*marine-.15*low-.13*gauss(y,.1)-.14*gauss(y-.193,.034))
 t*=1+mono(marine)*np.float32([-.13,.04,-.01])
 finish(i,t,0,.84-.46*low)
# Cast apron, tire tracks, a warm weathered timber facing and stained sheet.
concrete=toned('concrete_floor_damaged_01',[158,150,140],1.4)
asphalt=toned('aerial_asphalt_01',[117,111,106],2.05)
for i,a in [(8,concrete),(9,asphalt)]:
 score=gauss(edges(x,.25),.00194)+gauss(edges(y,.25),.00194)
 tone=stipple(7)*.097+stipple(30)*.032+stipple(482)*.048
 t=clamp(stipple(15)*.7-.91)
 color=a*mono(.98+tone-.41*score-.28*t)
 finish(i,color,0,.804-.21*t)
finish(10,plank)
finish(11,stucco)
# Tank farm, horizontal courses, wet upper rim.
plate=wall*mono(1-.39*gauss(y,.031)-.25*gauss(edges(y,.1667),.0036)+.04*stipple(48,4))
run=clamp(stipple(220,2)-.9)*gauss(y,.31)
plate*=1-mono(run)*np.float32([.14,.32,.42])
finish(12,plate,0,.584)
finish(13,roof*mono(.84+.09*stipple(29,3)))
finish(14,roll)
# Lettering is part of the surface, with flaked edges and no modern brands.
board=Image.new('RGB',(n,n),(36,56,65))
d=ImageDraw.Draw(board)
font='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
for i,name in enumerate(['PORT OF OAKLAND','TRANSIT SHED  4','ALAMEDA  YARD','PIER  3  •  OAKLAND']):
 f=ImageFont.truetype(font,42 if i<2 else 47 if i==2 else 39)
 d.rectangle((3,128*i+4,508,128*i+123),outline=(231,206,157),width=4)
 d.text((256,128*i+64),name,font=f,anchor='mm',fill=(253,233,184))
finish(15,np.float32(board)/255*mono(.951+.094*stipple(312)+.114*stipple(37,6)))
texture('quayside',diffuse,etc=True)
texture('quayside-light',scale(lamps,1024),True,etc=True)
