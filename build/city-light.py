"""An altitude field for the city's long cast shadows.
Each channel is the height in metres where the sun is visible. Keep the
observer out of the sweep for two cells to avoid shadowing his own roof."""
from lib.texture import *
base=np.zeros((1536,1024),'f')
p=np.fromfile('work/v2/rooflines.bin','f').reshape(-1,9)
for row in p[np.argsort(p[:,1])]:
 pts=row[2:].tolist()
 x=row[0::3]
 z=row[2::3]
 poly=np.column_stack(((x-1696)/4,(z+7808)/4))
 cv2.fillConvexPoly(base,np.int32(np.rint(poly)),float(row[1]))
def project(az,el):
 size=1968
 matrix=cv2.getRotationMatrix2D((512,768),az,1)
 matrix[:,2]+=[size/2-512,size/2-768]
 field=cv2.warpAffine(base,matrix,(size,size),flags=cv2.INTER_LINEAR)
 dist=np.arange(size,dtype='f')[:,None]*4*np.tan(np.float32(np.deg2rad(el)))
 field+=dist
 heights=np.maximum.accumulate(field,axis=0)
 heights[2:]=np.maximum(heights[:-2]-dist[2:],0)
 heights[:2]=0
 b=cv2.warpAffine(heights,matrix,(1024,1536),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)
 print('Horizon',az,el,b.max(),flush=True)
 return cv2.GaussianBlur(b,(5,5),.6)
# Each channel spans a 255 m range. Keep slivers of sky between abutting
# buildings by distributing part of the shadow onto the screen-space bevel.
roof=np.stack([project(16,4.8),project(-128,37.95),project(167,3.66)],-1)
texture('city-light',roof/255,True)
