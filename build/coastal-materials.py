"""Rock, slope and ground cover from Poly Haven scans. All colour is
material colour before lighting. Alpha contains a local height proxy."""
from lib.texture import *
n=1024
def scanned(label,shade=.5):
 d=read(label,n)
 ao=grey(read(label,n,'AO'))
 return d*mono(1.-shade*(1.-ao))
def adapt(im,tone,strength=1):
 avg=im.mean(axis=(0,1))
 return clamp((1+(im/avg-1)*strength)*np.asarray(tone,np.float32))
def push(name,mat,height):
 texture(name,np.dstack([mat,clamp(height)]))
# The southern faces are straw at the end of summer. Cooler folds support
# scrub. The two samples are warped separately on the terrain.
stone=scanned('rock_face_04',.67)
oxide=scanned('rock_face_03',.51)
lump=grey(scanned('aerial_rocks_02',.7))
lump=(lump-lump.mean())*1.72+.48
lith=adapt(stone,[.407,.342,.284],1.21)*.73+adapt(oxide,[.581,.463,.396],1.57)*.27
lith=clamp(lith*mono(1+(lump-.448)*.49))
height=grey(stone)*1.26+.14
push('chert',lith,height)
normalCliff=read('rock_face_04',n,'nor_gl')
texture('chert-relief',normalCliff*.634+normal(height,.92)*.366,True)
grass=scanned('withered_grass',.51)
fields=scanned('aerial_grass_rock',.66)
cover=adapt(grass,[.602,.5,.301],1.04)*mono(.66+.76*grey(fields))
push('oatgrass',cover,(grey(fields)-.35)*1.65+.5)
shrubs=scanned('rocky_terrain_02',.65)
plants=scanned('sparse_grass',.38)
green=adapt(plants,[.234,.264,.124],.73)*mono(.51+grey(shrubs)*1.86)
push('scrub',green,clamp(.5+(lump-.5)*.81))
# A single gable of old fired brick. Returns are warmer than the joints.
x,y=grid(n)
u=x*24;v=y*62
row=np.floor(v).astype('int32')
u+=(row%2)*.5
age=rng.standard_normal((62,24),dtype=np.float32)[row,np.int32(np.floor(u))%24]
joint=np.minimum(edges(u,1)*2.73,edges(v,1))+noise(n,n)*.017
mortar=clamp((joint-.059)*28)
grit=grey(read('dirty_concrete',n))
clay=mono(.87+.042*age+.022*noise(n,870)+.356*(grit-grit.mean()))*[1,.93,.882]
brick=mono(mortar)*clay+mono(1-mortar)*[.66,.71,.723]
texture('garrison',brick)
