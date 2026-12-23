"""Generalize the same 3DEP ground that the bridge cameras see for the paper plot."""
from pathlib import Path
import cv2
import json
import numpy as np

cv2.setNumThreads(1)
image = np.fromfile('build/assets/heights.bin',np.uint8).reshape(1405,901)
height = cv2.GaussianBlur((image.astype('f') / 12)**2 - 4,(0,0),1.19)
curves=[]
# Forty-foot contours, bold on the fifth line. Retain the small summit
# on Alcatraz. Land clips use the outline shared with the hull tests.
for i in range(1,25):
    loops,_=cv2.findContours(np.uint8(height>i*40*.3048),cv2.RETR_LIST,cv2.CHAIN_APPROX_SIMPLE)
    for loop in loops:
        if cv2.contourArea(loop)<16:continue
        ring=cv2.approxPolyDP(loop,1.06,True).reshape(-1,2)
        if len(ring)<3:continue
        space=ring*16+[-6208,-17856]
        x,z=space.min(axis=0)
        u,v=space.max(axis=0)
        # Keep the two headlands, city hills, islands and northern shore.
        if u< -5450 or x>4900 or v< -12600 or z>3100:continue
        lines=[]
        for a,b in zip(ring,np.roll(ring,-1,axis=0)):
            p,q=a
            if not lines:lines.append([])
            lines[-1].extend([int(p),int(q)])
            if (p==b[0] and p in (0,900)) or (q==b[1] and q in (0,1404)):
                lines.append([])
        lines[-1].extend(lines[0][:2])
        for line in lines:
            if len(line)>3:curves.append([i,*line])
src='// USGS ground, generalized for the pilot chart by build/contours.py.\nexport const contours='+json.dumps(curves,separators=(',',':'))+'\n'
Path('src/contours.js').write_text(src)
print(len(curves),'contour lines,',len(src),'bytes')
