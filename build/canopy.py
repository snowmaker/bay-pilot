"""Offline plant imposter capture, local CPU only. Call through 
work/v2/blender.sh build/canopy.py -- [asset names...]"""
import bpy as b
from pathlib import Path
import mathutils as m,os,math,sys
base=Path('work/v2').resolve()
images=base/'plants'
images.mkdir(exist_ok=True)
for species in sys.argv[sys.argv.index('--')+1:] or ['wild_rooibos_bush','island_tree_01','tree_small_02','jacaranda_tree']:
 b.ops.wm.read_factory_settings(use_empty=True)
 sc=b.context.scene
 b.ops.import_scene.gltf(filepath=str(base/'library'/species/'source.gltf'),merge_vertices=False)
 plants=[ob for ob in sc.objects if ob.type=='MESH']
 if species=='wild_rooibos_bush':
  chosen=max(plants,key=lambda o:len(o.data.vertices))
  for ob in plants:ob.hide_render=ob!=chosen
  plants=[chosen]
 b.context.view_layer.update()
 items=[ob.matrix_world@m.Vector(p) for ob in plants for p in ob.bound_box]
 lo=m.Vector([min(p[j] for p in items) for j in range(3)])
 hi=m.Vector([max(p[j] for p in items) for j in range(3)])
 center=lo.lerp(hi,.5)
 print('Plant',species,list(lo),list(hi),flush=True)
 sc.world=b.data.worlds.new('Hemisphere')
 sc.world.use_nodes=True
 sky=sc.world.node_tree.nodes['Background']
 sky.inputs['Color'].default_value=(.79,.881,1.,1.)
 sky.inputs['Strength'].default_value=1.35
 b.ops.object.light_add(type='SUN')
 sun=b.context.object;sun.data.energy=3.67;sun.data.angle=math.radians(14)
 sun.data.color=(1,.925,.768)
 b.ops.object.camera_add()
 cam=sc.camera=b.context.object
 cam.data.type='ORTHO';cam.data.clip_end=900
 cam.data.ortho_scale=max(hi-lo)*1.14
 sc.render.engine='CYCLES'
 sc.cycles.samples=3;sc.cycles.use_denoising=True
 sc.cycles.use_animated_seed=False;sc.cycles.use_adaptive_sampling=False
 sc.cycles.transparent_max_bounces=6;sc.cycles.max_bounces=1
 sc.render.use_persistent_data=True;sc.render.resolution_x=sc.render.resolution_y=384
 sc.render.resolution_percentage=100
 sc.render.film_transparent=True
 sc.render.image_settings.file_format='PNG'
 sc.render.image_settings.color_mode='RGBA'
 sc.render.threads_mode='FIXED';sc.render.threads=2
 for j in range(4):
  a=math.radians(j*92+16)
  cam.location=center+m.Vector((math.cos(a)*110,math.sin(a)*110,7 if j%2 else 1))
  cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler()
  sun.rotation_euler=m.Vector((-math.cos(a-1.14),-math.sin(a-1.14),-.654)).to_track_quat('-Z','Y').to_euler()
  sc.render.filepath=str(images/(species+str(j)+'.png'))
  b.ops.render.render(write_still=True)
