"""Select facial and glove geometry from the MPFB2 CC0 core mesh.

Left is +X. Up is +Y. The pilot looks along +Z. Distance in metres.
Only surfaces exposed in costume enter the subdivider. The body and the
overlapping cloth are built on a purpose-made articulated skeleton.
"""
from pathlib import Path
import numpy as np,json
A=np.array
art=Path('work/v2/human')
groups=json.loads((art/'basemesh_vertex_groups.json').read_text())
weights=json.loads((art/'weights.game_engine.json').read_text())['weights']
rig=json.loads((art/'rig.game_engine.json').read_text())
lines=(art/'base.obj').read_text().splitlines()
P=A([list(map(float,t.split()[1:])) for t in lines if t.startswith('v ')])
uv=A([list(map(float,t.split()[1:])) for t in lines if t.startswith('vt ')])
uv[:,1]=1-uv[:,1]
faces=A([[list(map(int,f.split('/')[:2])) for f in row.split()[1:]] for row in lines if row.startswith('f ')])-1
F=faces[faces[:,:,0].max(1)<13380]
def target(name,amount):
 rows=np.loadtxt(art/(name+'.target.gz'))
 P[rows[:,0].astype(int)]+=amount*rows[:,1:]
def center(name):
 return A([P[i] for a,b in groups[name] for i in range(a,b+1)]).mean(0)
def unit(v):return v/np.linalg.norm(v)
for block,factor in [('caucasian',.68),('african',.18),('asian',.14)]:
 for age,t in [('old',.68),('young',.32)]:target(block+'-male-'+age,factor*t)
# Unhurried, square-faced, slightly broken nose and a weather eye.
for name,scale in {
 'head-rectangular':.315,'head-age-incr':.213,'chin-width-incr':.254,
 'chin-cleft-incr':.426,'chin-prominent-incr':.185,
 'nose-hump-incr':.371,'nose-curve-convex':.343,
 'eyebrows-angle-down':.226,'eyebrows-trans-forward':.217,
 'l-eye-bag-incr':.352,'r-eye-bag-incr':.295,
 'l-cheek-bones-incr':.19,'r-cheek-bones-incr':.217}.items():target(name,scale)
P-=[0,P[:13380,1].min(),0]
P*=1.783/P[:13380,1].max()
x,y,z=P.T
nose=np.exp(-((y-1.65)/.027)**2-((x/.021)**2)-((z-.155)/.035)**2)
x+=.0026*nose
# Shape of the jaw and temples.
x*=1+.049*np.exp(-((y-1.599)/.062)**2)*np.exp(-(x/.101)**2)
z+=.0022*np.sin(44*x)*np.exp(-((y-1.624)/.049)**2-((z-.118)/.048)**2)
tree={}
def bone(name,parent,point):
 tree[name]={'parent':parent,'p':np.round(point,7).tolist()}
def root(name):return A(tree[name]['p'])
bone('Pelvis',None,[0,.958,0])
bone('Loin','Pelvis',[0,1.059,-.022])
bone('Spine','Loin',[0,1.184,-.039])
bone('Chest','Spine',[0,1.326,-.054])
bone('Neck','Chest',center('joint-neck'))
bone('Head','Neck',center('joint-head'))
def export(name,pts,fs,st,weight):
 # Retain the original per-corner UV seams on a watertight control cage.
 ids,idx=np.unique(fs.ravel(),return_inverse=True)
 data={k:np.float32(w[ids]) for k,w in weight.items()}
 np.savez(art/(name+'.npz'),co=np.float32(pts[ids]),quad=np.int32(idx.reshape(fs.shape)),uv=np.float32(st),**data)
 print(name,len(ids),'points',len(fs),'quads')
mask=(P[F[:,:,0],1].max(1)>1.493)&(np.abs(P[F[:,:,0],0]).max(1)<.181)
fs=F[mask]
head=np.clip((y-1.506)/.062,0,1)
export('face',P,fs[:,:,0],uv[fs[:,:,1]],{'Head':head,'Neck':1-head})
for s,sgn in [('l',1),('r',-1)]:
 def rigpoint(b,where='head'):return center(rig[b+'_'+s][where]['cube_name'])
 def new(n,h,p):bone(n+'_'+s,h+'_'+s if h not in ('Pelvis','Chest','Head') else h,p)
 new('Eye','Head',center('joint-'+s+'-eye'))
 new('Clavicle','Chest',[.051*sgn,1.399,-.023])
 new('Shoulder','Clavicle',[.203*sgn,1.446,.004])
 new('Elbow','Shoulder',[.292*sgn,1.178,.11])
 new('Wrist','Elbow',[.307*sgn,1.108,.382])
 # Each coat tail can lift independently of the thighs.
 new('Hip','Pelvis',[.103*sgn,.946,-.005])
 new('Knee','Hip',[.123*sgn,.518,.042])
 new('Ankle','Knee',[.132*sgn,.099,-.018])
 new('Toe','Ankle',[.131*sgn,.038,.162])
 new('Skirt','Pelvis',[.092*sgn,.991,.036])
 # Reset the gloves to lie palm down, in a common frame. Transfer the
 # exact three phalanges and knuckle positions of each original finger.
 wrist=rigpoint('hand')
 fwd=unit(rigpoint('middle_01')-wrist)
 side=(rigpoint('pinky_01')-rigpoint('index_01'))*sgn
 up=unit(np.cross(fwd,side));side=unit(np.cross(up,fwd))
 basis=A([side,up,fwd]).T
 origin=root('Wrist_'+s)
 def transform(p):
  v=(p-wrist)@basis
  return v*A([1.17,1.26,1.028])+origin
 v=transform(P)
 hand=(v-origin)
 W={}
 full=np.zeros(len(v))
 for finger in ['thumb','index','middle','ring','pinky']:
  prev='Wrist'
  for i in range(1,4):
   src=finger+'_0'+str(i)
   n=finger.title()+str(i)
   new(n,prev,transform(rigpoint(src)))
   prev=n
   a=np.zeros(len(v))
   for id,amt in weights[src+'_'+s]:a[id]=amt
   W[n+'_'+s]=a
   full+=a
 W['Wrist_'+s]=1-full
 selected=(P[F[:,:,0],0].mean(1)*sgn>.367)&(hand[F[:,:,0],2].max(1)>-.043)&(hand[F[:,:,0],1].min(1)<.10)
 gl=F[selected,:,0]
 st=hand[gl][:,:,[2,0]]/.282+np.array([.34,.48])
 export('grip-'+s,v,gl,st,W)
(art/'pilot-rig.json').write_text(json.dumps(tree,indent=1))
for n in ['Eye_l','Neck','Head','Wrist_l','Thumb1_l','Index1_l','Middle1_l','Middle3_l','Pinky1_l']:print(n,root(n))
