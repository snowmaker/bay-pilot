"""Cut, join and bind the pilot's costume. Coordinates are in metres.
2-D fabric grids store length down the bolt and across its width. Hard
surfaces get their own normals but share the same skeletal attachments.
"""
import numpy as np,subprocess,json
from pathlib import Path
from scipy.interpolate import PchipInterpolator,CubicSpline
from functools import lru_cache
from collections import defaultdict
A=np.asarray
PI=np.pi
TAU=2*PI
rng=np.random.default_rng(2744)
cos,sin=np.cos,np.sin
root=Path('work/v2/human')
joints=json.loads((root/'pilot-rig.json').read_text())
boneNames=list(joints.keys())
jointIds={k:i for i,k in enumerate(boneNames)}
def J(k):return A(joints[k]['p'])
def idx(k):return jointIds[k]
def sp(x,y):return np.sign(x)*np.abs(x)**y
def norm(a):return np.linalg.norm(a,axis=-1)
def unit(a):return a/np.maximum(norm(a),1.e-9)[...,None]
def step(t):return np.clip(t,0,1)
def ease(t):
 t=step(t);return t*t*(3-2*t)
def mix(a,b,t):return a+(b-a)*t
def bell(t,r=1):return np.exp(-np.minimum((t/r)**2,59))
def vec(*a):return np.stack(np.broadcast_arrays(*a),axis=-1)
def axes(x=0,y=0,z=0):
 return A([[cos(z),-sin(z),0],[sin(z),cos(z),0],[0,0,1]])@A([[cos(y),0,sin(y)],[0,1,0],[-sin(y),0,cos(y)]])@A([[1,0,0],[0,cos(x),-sin(x)],[0,sin(x),cos(x)]])
def grid(w,h):
 return np.meshgrid(np.linspace(0,1,w+1),np.linspace(0,1,h+1))
def lin(p):
 if isinstance(p,str):p=int(p.lstrip('#'),16)
 if isinstance(p,int):
  p=np.float32([p>>16,(p>>8)&255,p&255])/255.
  return np.where(p<.04045,p/12.92,((p+.055)/1.055)**2.4)
 return p
def wtBlend(a,b,x):return {a:1-x,b:x}
sets=defaultdict(list)
def panel(tag,points,tri,uv,normals,color,weight,k=1):
 shape=points.shape[:-1];size=points.size//3
 def full(a):
  return np.broadcast_to(A(a),shape).ravel()
 if isinstance(weight,str):weight={weight:1}
 if callable(weight):weight=weight(points)
 if isinstance(weight,dict):
  w=np.column_stack([full(v) for v in weight.values()])
  names=list(weight)
 else:names,w=weight
 if len(names)>4:
  order=np.argsort(-w,axis=1,kind='stable')[:,:4]
  w=np.take_along_axis(w,order,axis=1)
  ids=A([idx(x) for x in names])[order]
 else:
  ids=np.broadcast_to(A([idx(x) for x in names]),w.shape)
  if len(names)<4:
   ids=np.pad(ids,((0,0),(0,4-len(names))))
   w=np.pad(w,((0,0),(0,4-len(names))))
 w=step(w);w=w/w.sum(1)[:,None]
 c=lin(color)*full(k).reshape(*shape,1)
 vals=(points.reshape(size,3),normals.reshape(size,3),uv.reshape(size,2),c.reshape(size,3),ids,w,A(tri).reshape(-1,3))
 assert np.all(np.isfinite(w)),tag
 sets[tag].append(vals)
def patch(tag,p,c,bind,uv=None,k=1,flip=False,join=True):
 h,w=p.shape[:2]
 if uv is None:uv=vec(*grid(w-1,h-1))
 a=np.arange(h*w).reshape(h,w)[:-1,:-1].ravel()
 tri=np.vstack((vec(a,a+1,a+w),vec(a+1,a+w+1,a+w)))
 if flip:tri=tri[:,::-1]
 v=p.reshape(-1,3)
 u=tri[:,0];normal=np.cross(v[tri[:,1]]-v[u],v[tri[:,2]]-v[u])
 normals=np.zeros_like(v,dtype=float)
 for i in range(3):np.add.at(normals,tri[:,i],normal)
 n=normals.reshape(p.shape)
 if join:
  n[:,0]=n[:,-1]=n[:,0]+n[:,-1]
 # Fill collapsed poles with the adjacent valid normal.
 outer=norm(n)<1.e-11
 if np.any(outer):
  n[outer]=(np.roll(n,1,0)+np.roll(n,-1,0)+np.roll(n,-1,1)+np.roll(n,1,1))[outer]
 panel(tag,p,tri,uv,unit(n),c,bind,k)
def oval(tag,p,r,c,bind,w=20,h=12,rot=None,k=1,st=None):
 u,v=grid(w,h);a=u*TAU;b=(v-.5)*PI*.99994
 rel=vec(sin(a)*cos(b),sin(b),cos(a)*cos(b))*r
 if rot is not None:rel=rel@rot.T
 if st is None:st=vec(u,v)
 elif callable(st):st=st(rel)
 patch(tag,p+rel,c,bind,uv=st,k=k)
def curved(a,n):
 return CubicSpline(np.linspace(0,1,len(a)),a)(np.linspace(0,1,n))
def path(tag,points,r,c,bind,sides=6,axis=(0,0,1),smooth=0,k=1,tex=.18):
 pts=A(points)
 if smooth:pts=curved(pts,smooth)
 tangent=unit(np.gradient(pts,axis=0))
 x=unit(np.cross(tangent,axis))
 if norm(x).min()<.97:x=unit(np.cross(tangent,[.764,.692,.171]))
 y=unit(np.cross(x,tangent))
 u,v=grid(sides,len(pts)-1)
 radius=np.broadcast_to(A(r),(len(pts),))[:,None,None]
 net=pts[:,None,:]+radius*(x[:,None,:]*sin(TAU*u)[...,None]+y[:,None,:]*cos(TAU*u)[...,None])
 st=vec(u*.18,v*norm(np.diff(pts,axis=0)).sum()/tex)
 patch(tag,net,c,bind,uv=st,k=k)
def profile(points,y):
 a=A(points)
 return PchipInterpolator(a[:,0],a[:,1:])(y)
def measure(parts):
 return sum(len(p[-1]) for p in parts)
def flatten(values):
 pos=0;indices=[]
 for m in values:
  indices.append(m[-1]+pos);pos+=len(m[0])
 combined=[np.vstack(a) for a in list(zip(*values))[:-1]]
 return [*combined,np.vstack(indices)]
def export(name,shade=52):
 allparts={k:flatten(values) for k,values in sets.items()}
 print('accessibility rays',shade)
 geom=flatten(list(allparts.values()))
 p,n,uv,col,ids,wt,tri=geom
 # Ray visibility in rest pose. Keep some sky and subsurface response.
 if shade:
  inputs=[np.uint32([len(p),len(tri),len(p)]),np.float32(p),np.uint32(tri),np.float32(p),np.float32(n)]
  output=subprocess.check_output(['bash','build/lib/occlude.sh',str(shade),'.147','.00074'],input=b''.join(o.tobytes() for o in inputs))
  access=np.frombuffer(output,np.float32)
  assert len(access)==len(p)
 else:access=np.ones(len(p))
 text={'bones':joints,'parts':[]};start=0
 with open(root/(name+'.bin'),'wb') as f:
  for tag,(p,n,uv,col,ids,wt,tri) in allparts.items():
   size=len(p)
   a=access[start:start+size,None]
   lowest=.38 if tag in ['Iris','Face'] else .157
   vis=lowest+(1-lowest)*a**1.21
   col=col*vis
   if tag=='Face':col[:,0]*=1+.12*(1-a[:,0])
   assert all(np.isfinite(arr).all() for arr in (p,n,uv,col,ids,wt)),tag
   text['parts'].append({'tag':tag,'count':size,'triangles':len(tri),'offset':f.tell()})
   for arr in [np.float32(z) for z in (p,n,uv,col)]+[np.uint8(ids),np.float32(wt),np.uint32(tri)]:arr.tofile(f)
   print(tag,size,'vertices',len(tri),'triangles')
   start+=size
 (root/(name+'.json')).write_text(json.dumps(text,indent=1))
