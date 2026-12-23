"""Build-only download cache for Poly Haven CC0 assets. Never ships network code."""
import requests,time,os,json,sys
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
root=Path('work/v2/library')
root.mkdir(exist_ok=True,parents=True)
def fetch(path,url):
 if path.exists():return path
 for attempt in range(3):
  try:
   r=requests.get(url,headers={'User-Agent':'Bay-Pilot-local-offline-game/2.0'},timeout=28+attempt*12)
   r.raise_for_status()
   if len(r.content)<280: raise ValueError('Data too small')
   tmp=path.with_suffix(path.suffix+'.part')
   tmp.write_bytes(r.content)
   tmp.replace(path)
   return path
  except Exception as error:
   if attempt==2:raise
   time.sleep(.4)
def source(name,maps='hdri',res='1k',format=None):
 data=json.loads(fetch(root/(name+'.json'),'https://api.polyhaven.com/files/'+name).read_text())
 if not format:format='hdr' if maps=='hdri' else 'jpg'
 blob=data[maps][res][format]
 path=fetch(root/blob['url'].split('/')[-1],blob['url'])
 assert path.stat().st_size==blob['size'],str(path)
 return path
if __name__=='__main__':
 def get(item):
  try:
   name,maps,res=(item+'::').split(':')[:3]
   maps=maps or 'hdri'
   for key in maps.split('+'):
    print(source(name,key,res or '1k'),flush=True)
  except Exception as error:print(item,error,flush=True)
 with ThreadPoolExecutor(2) as pool:list(pool.map(get,sys.argv[1:]))
