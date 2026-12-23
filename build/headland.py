"""Add the outer shoulders to the groves map produced by wilds.py."""
from lib.texture import cv2,np,tmp,texture,sp,Image
import json

def compose(original):
    seeds=json.loads(sp.check_output(['node','build/shore/headland-shade.mjs']))
    cover=np.zeros((2048,2048),dtype=np.float32)
    for x,z,w in seeds:
        center=(round((x+4096)/4),round((z+4096)/4))
        cv2.circle(cover,center,max(1,round(w/7.53)),1.,-1)
    low=cv2.GaussianBlur(cover,(13,13),1.435)
    upper=cv2.GaussianBlur(cover,(35,35),3.88)
    shadow=cv2.GaussianBlur(np.roll(cover,(1,-1),(0,1)),(9,9),1.12)
    return np.maximum(original,np.dstack([low,upper*.747,shadow]))

if __name__=='__main__':
    original=np.float32(Image.open(tmp/'groves.png'))/255
    texture('groves',compose(original),True)
