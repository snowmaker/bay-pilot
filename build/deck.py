"""Traffic wear and the welded, cambered steel weather deck."""
from lib.texture import *
ao=np.fromfile('work/v2/deck-light.bin',np.float32).reshape((3584,512))
W,H=512,3584
x=(np.arange(W,dtype='f')[:,None].T+.5-W*.5)/16
z=(np.arange(H,dtype='f')[:,None]+.5-H*.5)/16
def scan(key,freq):
 a=grey(read(key,1024));a=(a-a.mean())/max(.039,np.std(a))
 return cv2.remap(a,np.float32((x+.6*z)*freq),np.float32((z*.8-x)*freq),interpolation=cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
def N(f): return cv2.resize(rng.standard_normal((f*7,f),dtype='f'),(W,H),interpolation=cv2.INTER_CUBIC)
def bell(d,a):return np.exp(-np.minimum(42,(d/a)**2))
stain=scan('rusty_metal_03',29)
coat=scan('rusty_painted_metal',37)
scratch=scan('green_metal_rust',113)+.42*N(478)
occlusion=1-(.412*ao+.357*blur(ao,.94)+.231*blur(ao,3.7))
filth=clamp(blur(occlusion,7.15)*4.2)
shade=clamp((1-occlusion)**1.39)
oxide=clamp(np.maximum(-80-z,z-84))
a=clamp((z+81)*(86-z))
colour=np.float32([127,94,74])+mono(oxide)*np.float32([45,-15,-14])
j=np.floor((x+1.21)/2.42)
overlap=z+j%3*2.315
plate=rng.standard_normal((47,24),dtype='f')[np.int32(np.floor(overlap/7.233)+21),np.int32(j+11)]
weld=np.minimum(edges(x+1.21,2.42),edges(overlap,7.233))
val=1+.051*plate+.023*scratch+.043*coat+.042*stain+.061*N(8)-.32*bell(weld,.039)+.076*bell(weld,.113)-.15*filth
ink=clamp(1.077-.17*scratch-.12*coat-.17*stain)
# Cleared walkways, diagonal warning hatching and faded rings at the capstans.
kx=abs(x)
around=np.minimum(np.hypot(kx-2.927,z-104.36),np.hypot(kx-1.707,z+101.55))
boundary=bell(around-1.55,.055)
safe=clamp((13.1-kx)*100)*clamp((kx-12.91)*100)*a
stripe=bell(kx-14.747,.072)*a
strips=clamp(1.68*(abs(edges(z,13.267))-.92))
patch=bell(abs(kx-9.1)-.52,.062)*clamp((z-92.08)*4)*clamp((100-z)*4)
patch+=bell(z-94.81,.067)*clamp((12.61-kx)*4)*clamp((kx-8.65)*4)
trim=clamp(stripe*strips+boundary+safe+patch)*ink*.884
colour=(colour*(1-mono(trim))+mono(trim)*np.float32([238,178,66]))*mono(val)
# Steel shoe prints and bare metal where traffic crosses the windlass beds.
wear=clamp(.662*stain+.21*scratch+.284*coat-.713)
traffic=bell(abs(z+94)-.72,.84)+bell(abs(z-101)-.36,.944)+bell(kx,1.09)
wear*=clamp(traffic*.32+filth*.468+.124)
colour=colour*(1-mono(wear))+mono(wear)*np.float32([122,112,94])
seep=clamp(.621*filth+stain*.37+.36*scratch-.45)*filth
colour=colour*(1-mono(seep))+mono(seep)*np.float32([106,51,28])
colour*=mono(.076+.924*shade**.74)
# Under the cell guides the deck is in deep indirect light.
colour*=mono(1-.41*a*clamp(12.31-kx))
texture('weatherdeck',np.uint8(colour.clip(0,255)))
