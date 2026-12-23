"""Whitewash on lapped boards and shingle courses for the civilian shore."""
from lib.texture import *
n=512
x,y=grid(n)
raw=read('weathered_plank_siding',n,k='1k')
grain=grey(raw)
grain=grain-blur(grain,14)
board=(y*14)%1
k=rng.normal(.889,.028,14)[np.int32(y*14)]
streak=clamp(noise(n,65,4)+.7*noise(n,192,2)-.46)
dirt=clamp(noise(n,5,6)+noise(n,19,15)*.44)
dry=k+.34*grain+noise(n,94,378)*.013-streak*.074-dirt*.044
lap=.87+.13*board-.192*np.exp(-board*8)-.23*(board<.042)
paint=mono(dry*lap)*np.array([1.039,1.026,.991])+raw*.084
texture('clapboard',paint)
# Per-course offsets keep butt joints from lining up between shingle rows.
row=np.int32(y*15)
v=(y*15)%1
q=x*21+rng.random(15)[row]
u=q%1
tile=rng.normal(.867,.058,(15,21))[row,np.int32(q)%21]
rise=.851+.121*v-.254*(v<.055)-.18*np.exp(-v*11)
width=.98-.248*(u<.062)-.08*np.exp(-(1-u)*9)
slate=tile*rise*width+noise(n,147,28)*.036+noise(n,324)*.031+noise(n,9,4)*.021
texture('shingle',mono(slate)*np.array([1.035,1.,.952]))
