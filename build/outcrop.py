"""Turn large CC0 rock scans into repeatable outcrops and scattered blocks.
The exposed face is sorted to +Z and width to +X for the shore placer. A
nearest-neighbour bake retains the scanned albedo and crevice occlusion."""
from lib.texture import *
from scipy.spatial import cKDTree
import trimesh,pyfqmr,time,json,gc
from lib.chart import root
from PIL import ImageDraw
base=root/'library'
items=[('boulder_01',264),('coast_land_rocks_02',590),('coastal_cliff_04',1960),('namaqualand_cliff_02',1090)]
def read(id):
 name,target=items[id]
 t=time.time()
 arc=trimesh.load_scene(str(base/name/'source.gltf'),process=False)
 mesh=list(arc.geometry.values())[0]
 assert mesh.visual.uv is not None
 raw=np.ascontiguousarray(mesh.vertices,dtype=np.float64)
 uv=mesh.visual.uv
 texels=np.rint(uv*[1023.,-1023.]+[0,1023]).astype('int32')%1024
 def pix(k):return cv2.imread(str(base/name/'textures'/(name+'_'+k+'_1k.jpg')))[:,:,::-1][texels[:,1],texels[:,0]].astype('float32')/255
 diffuse=pix('diff')
 occlusion=pix('arm')[:,0]
 colors=diffuse*(.31+.69*occlusion[:,None])
 # Remove UV boundaries before simplifying to avoid long serrated edges.
 mesh.visual=trimesh.visual.ColorVisuals()
 mesh.merge_vertices(merge_tex=True,merge_norm=True)
 dec=pyfqmr.Simplify()
 dec.setMesh(np.ascontiguousarray(mesh.vertices,dtype=np.float64),np.ascontiguousarray(mesh.faces,dtype=np.int32))
 dec.simplify_mesh(target_count=target,preserve_border=False,aggressiveness=7.,max_iterations=125,verbose=False)
 v,i,_=dec.getMesh()
 v=v.copy();i=i.copy()
 # Average diffuse only within the source detail now covered by one vertex.
 d,j=cKDTree(raw).query(v,k=16)
 local=colors[j].mean(1)
 V=trimesh.Trimesh(v,i,process=True,validate=True)
 print(id,name,len(raw),len(mesh.vertices),len(v),len(i),tuple(np.round(V.extents,3)),round(time.time()-t,1),'s',flush=True)
 col=np.clip(local/np.maximum(.1,colors.mean(0)),.22,1.54)
 # Use the source-luminance variation with local iron and manganese colour.
 col=(.65*col+.35*col.mean(1)[:,None])**1.73*[.47,.416,.371]
 m=trimesh.Trimesh(v,i,process=False)
 if m.extents[2]>m.extents[0]:m.apply_transform(trimesh.transformations.rotation_matrix(np.pi*.5,[0,1,0]))
 # A cliff presents its broadest exposed face seawards.
 signs=(m.face_normals[:,2]*m.area_faces).sum()
 if signs<0:m.apply_transform(trimesh.transformations.rotation_matrix(np.pi,[0,1,0]))
 v=m.vertices
 v=(v-(m.bounds[0]+m.bounds[1])*.5)/m.extents
 N=m.vertex_normals*m.extents
 N/=np.maximum(1e-6,np.linalg.norm(N,axis=1,keepdims=True))
 data=np.float32(np.column_stack([v,N,np.clip(col,0,1)]))
 data.tofile(root/('cliff'+str(id)+'.vtx'))
 np.uint32(m.faces).tofile(root/('cliff'+str(id)+'.idx'))
 # Orthographic mesh check, plan and seaward elevation.
 for k in range(2):
  uv=v[:,[0,k+1]]*[318,-164]+[164+id*336,89+k*192]
  order=np.argsort(v[i,2-k].mean(1)*(1-k*2))
  for t in order:
   r=i[t];light=np.dot(m.face_normals[t],[.43,.68,.4])
   tint=tuple(np.clip(col[r].mean(0)*(.75+.54*light)*282,0,255).astype(int))
   art.polygon([tuple(z) for z in uv[r]],fill=tint)
if __name__=='__main__':
 graph=Image.new('RGB',(1344,384),'#303337')
 art=ImageDraw.Draw(graph)
 for i in range(len(items)):read(i);gc.collect()
 graph.save(root/'cliff-study.jpg',quality=92)
