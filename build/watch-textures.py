"""Offline-only character finishes. Only the exposed face island is used.
Relief is tangent xy. Use blue for perceptual roughness, alpha for value.
"""
from lib.texture import *
from pathlib import Path
H=Path('work/v2/human')
def skin(age):
 raw=np.float32(cv2.imread(str(H/(age+'_lightskinned_male_diffuse.png')))[:,:,::-1])/255
 # Separate high-frequency island from the throat to behind the ears.
 neck=scale(raw[18:338,402:1154],564,240)
 return np.concatenate([raw[352:1760,1280:2048],np.pad(neck,[(0,16),(0,204),(0,0)],mode='edge')])
def unit(x):return (x-x.mean())/max(.0001,x.std())
def field(h,w,rows,cols):
 return cv2.resize(rng.standard_normal((rows,cols),'f'),(w,h),interpolation=cv2.INTER_CUBIC)
s=skin('old')*.81+skin('middleage')*.19
h,w=s.shape[:2]
g=grey(s)
pores=field(h,w,h,w)
paint=.024*field(h,w,36,28)+.013*pores
mark=g-blur(g,2.5)
# Salt air, mottled skin and raised pores catch glancing light.
red=field(h,w,132,94)*.022+field(h,w,27,17)*.027
s=(s+mono(mark)*.37+mono(paint)-.48)*1.14+.435
s*=np.stack([1.012+red,.965-red*.3,.926-red*.27],axis=2)
relief=normal(-pores*.194+1.776*mark+g-blur(g,7),.172)
relief[:,:,2]=clamp(.573+field(h,w,38,25)*.058-(g-blur(g,23))*.372)
texture('weathered',clamp(s))
texture('pores',relief,True)
eye=H/'grey_eye.png'
iris=np.float32(cv2.imread(str(eye)))[443:995,26:578,::-1]/255
texture('iris',scale(clamp(iris*np.float32([.974,.954,.938])),256))
def pack(source,tex,n,amp,rough,vary,slope=.071):
 img=unit(grey(read(source,n)))
 micro=read(source,n,'nor_gl')
 bump=clamp((micro[:,:,:2]-.5)*amp+.5)
 shade=.774+img*.106+.024*noise(n,14)
 if source=='brown_leather':
  rough=rough+unit(grey(read(source,n,'Rough')))*.033
 roughness=clamp(rough+img*slope+noise(n,39)*vary)
 texture(tex,np.dstack((bump,roughness,clamp(shade))),True)
pack('poly_wool_herringbone','melton',768,.9,.774,.038)
pack('knitted_fleece','ribbed',384,.69,.807,.024)
pack('brown_leather','hide',512,.654,.442,.037)
