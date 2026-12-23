"""One batch Blender job for the character's subdivision surfaces."""
import bpy,numpy as np,os
from pathlib import Path
source=Path('work/v2/human')
def refine(name):
 data=np.load(source/(name+'.npz'))
 co,q,uv=data['co'],data['quad'],data['uv']
 m=bpy.data.meshes.new(name)
 m.from_pydata(co.tolist(),[],q.tolist())
 m.update()
 tex=m.uv_layers.new(name='Sea')
 tex.data.foreach_set('uv',uv.ravel())
 obj=bpy.data.objects.new(name,m)
 bpy.context.collection.objects.link(obj)
 names=[key for key in data if key not in ('co','quad','uv')]
 for key in names:
  group=obj.vertex_groups.new(name=key)
  for i,value in enumerate(data[key]):
   if value>1.e-6:group.add([i],min(1.,float(value)),'REPLACE')
 mod=obj.modifiers.new('Catmull-Clark','SUBSURF')
 mod.levels=1;mod.uv_smooth='PRESERVE_BOUNDARIES'
 graph=bpy.context.evaluated_depsgraph_get()
 graph.update()
 m=obj.evaluated_get(graph).to_mesh(preserve_all_data_layers=True,depsgraph=graph)
 m.calc_loop_triangles()
 pts=np.empty((len(m.vertices),3),'f')
 nor=pts.copy();wt=np.zeros((len(pts),len(names)),dtype='f')
 m.vertices.foreach_get('co',pts.ravel())
 m.vertices.foreach_get('normal',nor.ravel())
 for v in m.vertices:
  for g in v.groups:wt[v.index,g.group]=g.weight
 tri=np.empty((len(m.loop_triangles),3),'i')
 m.loop_triangles.foreach_get('loops',tri.ravel())
 corners=np.empty((len(m.loops),2),'f')
 m.uv_layers[0].data.foreach_get('uv',corners.ravel())
 ids=np.empty(len(corners),'i')
 m.loops.foreach_get('vertex_index',ids)
 vals,restore=np.unique(np.column_stack([ids,np.round(corners,6)]),axis=0,return_inverse=True)
 select=vals[:,0].astype(int)
 np.savez(source/(name+'-smooth.npz'),co=pts[select],n=nor[select],wt=wt[select],bones=names,uv=vals[:,1:],tri=restore.ravel()[tri])
 print(name,len(select),len(tri))
for name in ['face','grip-l','grip-r']:refine(name)
