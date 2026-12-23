"""Download the CC0 build inputs for the coastal canopy."""
from lib.sources import *
for name in sys.argv[1:] or ['wild_rooibos_bush','island_tree_01','tree_small_02','jacaranda_tree']:
 meta=json.loads(fetch(root/(name+'.json'),'https://api.polyhaven.com/files/'+name).read_text())
 d=meta['gltf']['1k']['gltf']
 stem=root/name
 stem.mkdir(exist_ok=True)
 obj=fetch(stem/'source.gltf',d['url'])
 for rel,m in d['include'].items():
  p=stem/rel
  assert p.resolve().is_relative_to(stem.resolve())
  p.parent.mkdir(exist_ok=True,parents=True)
  fetch(p,m['url'])
  assert p.stat().st_size==m['size']
 print(name,len(json.loads(obj.read_text())['meshes']),flush=True)
