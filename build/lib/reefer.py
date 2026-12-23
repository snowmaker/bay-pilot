"""U.S. style double-breasted watch coat cut from heavy wool. Angles
are measured from the centre front. Cross sections are fitted to the rig
in its relaxed pose, before the character is placed on the ship."""
from .sew import *
blue=0x25394b
felt=0x1d2d3d
facing=0x2b3f51
welt=0x344654
edging=0x17293b
thread=0x475865
twill=0x26323a
stripe=0x4c524b
rubber=0x161718
sole=0x28231e
walnut=0x563927
stitch=0x938261
# Coat volume, centre of each ring and fullness of the back.
cut=A([
 [.740,.236,.178,-.024],[.763,.235,.178,-.021],
 [.828,.229,.174,-.015],[.938,.219,.166,-.008],
 [1.043,.209,.162,.001],[1.128,.202,.151,.006],
 [1.221,.205,.148,.001],[1.32,.229,.154,-.003],
 [1.389,.247,.146,-.014],[1.428,.252,.136,-.019],
 [1.454,.241,.122,-.024],[1.479,.186,.108,-.017],
 [1.509,.122,.09,.002],[1.528,.078,.067,.009]
])
def jacket(a,y):
 r,h,z=profile(cut,y).transpose(-1,*range(np.ndim(y)))
 # Run a few short diagonal valleys between the armholes, the
 # pocket welts and the back vent. Wool hangs heavily below the hip.
 side=sin(a)**2
 rear=step(-cos(a))
 back=(a%TAU)-PI
 def dart(h,spread=.019):
  d=y-h
  return bell(d+.024,spread*1.54)-1.17*bell(d-.003,spread)
 right=bell(back-1.33,.714)
 left=bell(back+1.4,.91)
 pleat=bell(back,.826)
 lower=bell(y-.757,.196)
 t=.0024*sin(6*a+3.13*y)+.00185*sin(11*a-.727*y)+.00091*cos(17*a+2.33*y)
 t+=.0062*right*dart(1.079+.136*sin(a+.785))
 t+=.0042*right*dart(1.158+.069*cos(2*a+2.431),.015)
 t+=.0061*left*dart(1.105+.103*cos(a+.214),.023)
 t+=.0045*left*dart(1.071+.057*cos(a*2-1.026),.014)
 t+=.0041*pleat*dart(1.051-.086*sin(a+.44),.025)
 t+=.0051*bell(y-1.392,.076)*side*cos(13*a+6*y)
 t+=.0058*bell(y-1.305,.164)*rear*sin(9*a-6.4*y)
 t+=.0025*bell(y-1.232,.104)*side*sin(7*a-19*y)
 # Shoulder blades pull two fans of folds towards the sleeve seams.
 # They flatten into the long, straight centre seam and are a little
 # stronger on the shoulder that leads when reaching up from the launch.
 for s in [-1,1]:
  l=s*back
  blade=bell(l-.74,.47)*rear
  t+=blade*(.0046*dart(1.255+.098*l+.008*s,.021)
            +.0039*dart(1.195+.071*l-.015*s,.016)
            +.0024*dart(1.229-.066*l-.008*s,.014))
  t-=.0029*bell(l-.486-.466*(y-1.389),.052)*bell(y-1.383,.074)
 t+=.0019*rear*bell(y-1.035,.137)*sin(2.4*back+78*y+.42*sin(6*back))
 t-=.0032*rear*bell(back,.028)
 t+=.0061*lower*cos(8*a-2.1*y+.65*sin(a*3-1.75*y))
 t+=.0032*lower*cos(13*a+.684*sin(5*a+.923*y))
 t+=.0147*lower*bell(back,.429)-.0058*bell(back,.043)*rear
 t-=.0042*lower*bell(back-.27,.062)
 t+=.0025*bell(sin(a)-.437,.24)*step(cos(a))*sin(36*y+3*a)
 return vec((r+t)*sp(sin(a),.861),y,(h+t)*sp(cos(a),.897)+z)
def front(x,y,d=0):
 a=np.arcsin(sp(np.clip(x/profile(cut,y)[...,0],-.994,.994),1/.861))
 v=jacket(a,y)
 return vec(x,y,v[...,2]+d)
def weights(p):
 x,y,z=np.moveaxis(p,-1,0)
 side=ease((x+.066)/.132)
 front=ease((z+.151)/.191)
 skirt=ease((1.164-y)/.288)*(.047+.953*front)
 j=1-ease((y-.976)/.22)
 a=1-ease((y-1.105)/.229)
 b=1-ease((y-1.227)/.175)
 sh=ease((abs(x)-.117)/.102)*ease((y-1.275)/.119)
 return {'Pelvis':j*(1-skirt),'Skirt_l':side*skirt*j,'Skirt_r':(1-side)*skirt*j,
         'Loin':(1-j)*a,'Spine':(1-j)*(1-a)*b,
         'Chest':(1-j)*(1-a)*(1-b)*(1-sh),
         'Clavicle_l':(1-j)*(1-a)*(1-b)*sh*side,'Clavicle_r':(1-j)*(1-a)*(1-b)*sh*(1-side)}
def shirt():
 # Ribbed fisherman's neck. A rib-knit band remains visible when he turns.
 u,v=grid(76,18);a=TAU*u
 y=1.426+.155*v+.005*sin(a+.3)-.008*cos(a)*v
 seam=1+.076*cos(v*10.7)+.017*cos(a*34)
 p=vec((.128-.037*v)*seam*sin(a),y,(.11-.016*v)*seam*cos(a)+.018)
 neckwt=lambda p:wtBlend('Chest','Neck',ease((p[...,1]-1.452)/.119)*.68)
 patch('Ribs',p,0x453931,neckwt,vec(2.561*u,.472*v))
 patch('Ribs',A([p[-1],p[-1]*[.481,1,.47]+[0,-.009,.011]]),0x291c18,neckwt)
 path('Ribs',p[-1],.0072,0x503f32,neckwt,sides=6,axis=(0,1,0))
 # Turned-up bridge collar. A double fold at the nape keeps the wool clear of the jaw.
 u,v=grid(80,19);a=.531+(TAU-1.062)*u
 taper=1-np.minimum(ease(u*6),ease((1-u)*6))
 y=1.456+.148*v-.089*taper*v+.0024*sin(4*a+1.2)
 wav=.0026*cos(11*a+2*v)+.0011*sin(21*v+2*a)
 rx=.123+.006*sin(PI*v)-.004*cos(TAU*v)+.018*taper+wav
 rz=.134+.011*sin(PI*v)+wav
 p=vec(rx*sin(a),y,rz*cos(a)+.012+.013*taper)
 q=p-vec(.013*sin(a),0,.014*cos(a))
 patch('Coat',p,blue,'Chest',vec(3*u,.73*v),join=False,k=.81+.18*v)
 patch('Coat',q,felt,'Chest',vec(3*u,.6*v),join=False,flip=True)
 patch('Coat',A([p[-1],q[-1]]),facing,'Chest',join=False)
 for idx in [0,-1]:patch('Coat',A([p[:,idx],q[:,idx]]),blue,'Chest',flip=idx==-1,join=False)
 for edge in [p[-1],p[:,0],p[:,-1]]:path('Coat',edge,.0024,edging,'Chest',sides=5,axis=(1,.413,.081))
 path('Coat',p[-2]+vec(.0014*sin(a[-2]),0,.0014*cos(a[-2])),.00063,thread,'Chest',sides=4,axis=(0,1,0))
def lapel(s):
 # Peak notch, padded lapel roll, inner facing, and two rows of topstitching.
 outer=A([[.094,1.247,.005],[.133,1.329,.022],[.171,1.416,.034],[.075,1.479,.068]])
 inner=A([[.091,1.247,.003],[.032,1.298,.011],[-.019,1.368,.032],[-.063,1.439,.048]])
 if s<0:
  inner[0]=[.008,1.328,.015];outer[0]=[.011,1.33,.014]
  inner[1:]=A([[.034,1.369,.023],[.053,1.435,.047],[.063,1.477,.076]])
  outer[1:]=A([[.058,1.36,.021],[.151,1.423,.038],[.105,1.474,.069]])
 B=curved(outer,27);C=curved(inner,27)
 u,v=grid(10,26)
 x,y,d=np.moveaxis((B[:,None,:]-C[:,None,:])*u[...,None]+C[:,None,:],-1,0)
 edge=front(x*s,y,d+.008*sin(PI*u)*sin(PI*v))
 for p in [edge]:
  patch('Coat',p,facing,weights,vec(u*.51,.99*v),join=False,flip=s<0)
  patch('Coat',p-[0,0,.007],felt,weights,vec(u*.51,.99*v),join=False,flip=s>0)
  for idx in [0,-1]:patch('Coat',A([p[:,idx],p[:,idx]-[0,0,.007]]),blue,weights,flip=(idx==-1)!=(s<0),join=False)
  patch('Coat',A([p[-1],p[-1]-[0,0,.007]]),blue,weights,flip=s<0,join=False)
  for line in [p[:,0],p[:,-1],p[-1]]:path('Coat',line,.0026,blue,weights,sides=6)
  path('Coat',p[:,-2]+[0,0,.00036],.00038,thread,weights,sides=4)
 # Collar sits over lapel.
 u,v=grid(8,15)
 x=(.071+.091*u-.04*v+.005*sin(3*v))
 y=1.417+.095*v+.021*u+.006*sin(PI*u)
 edge=front(x*s,y,.041-.036*v+.011*sin(v*PI))
 for i in range(len(edge)):
  if i>6:edge[i,:,2]=mix(edge[i,:,2],.119-.037*u[i],ease((i-6)/9))
 patch('Coat',edge,blue,'Chest',vec(.29*u,.386*v),join=False,flip=s<0)
 patch('Coat',edge-[0,0,.008],felt,'Chest',vec(.29*u,.386*v),join=False,flip=s>0)
 for idx in [0,-1]:patch('Coat',A([edge[:,idx],edge[:,idx]-[0,0,.008]]),blue,'Chest',flip=(idx==-1)!=(s<0),join=False)
 patch('Coat',A([edge[-1],edge[-1]-[0,0,.008]]),blue,'Chest',flip=s<0,join=False)
 for curve in [edge[0],edge[:,0],edge[:,-1]]:path('Coat',curve,.0029,blue,'Chest',sides=6)
def buttons(o,yaw,bind,sz=.0159):
 c=0x221e19
 q=axes(y=yaw)
 local=lambda p:p@q.T+o
 oval('Buttons',o,[sz,sz,sz*.312],c,bind,14,6,rot=q)
 a=np.linspace(0,TAU,17)
 detail=vec(cos(a)*sz*.812,sin(a)*sz*.812,a*0+sz*.227)
 path('Buttons',local(detail),.0011,0x393127,bind,sides=4)
 # Fouled anchor embossed in the horn button.
 for p in [[[-.43,-.16],[0,-.48],[.43,-.16]],[[0,-.48],[0,.454]],[[-.35,.254],[.35,.254]]]:
  line=np.c_[p,np.full(len(p),.324)]*sz
  path('Buttons',local(line),.00085,0x493d2c,bind,sides=4)
def reefer():
 u,v=grid(88,82);a=u*TAU
 y=.74+.784*v+.01*(sin(a*3+.53)+.41*cos(a*5-.194))*(1-v)**4+.006*sp(cos(a),3)*v
 fabric=jacket(a,y)
 # Pale worn edges on raised wool, with a darker return inside the vent.
 shade=1+.057*sin(7*a)*sin(PI*v)+.019*cos(19*v+4*a)
 shade+=.083*bell(y-.759,.024)+.084*bell(y-1.464,.055)*sin(a)**2
 shade-=.117*bell(a-PI,.061)
 patch('Coat',fabric,blue,weights,vec(4.94*u,3.31*v),k=shade)
 lining=fabric.copy();lining[:,:,[0,2]]*=.921
 patch('Coat',lining[:7],0x101921,weights,flip=True)
 patch('Coat',A([fabric[0],lining[0]]),felt,weights,flip=True)
 path('Coat',fabric[0],.0044,felt,weights,sides=5,axis=(0,1,0))
 path('Coat',fabric[1],.00163,welt,weights,sides=4,axis=(0,1,0))
 path('Coat',fabric[:,44],.0017,edging,weights)
 yseam=fabric[18:-4,44,1]
 for s in [-1,1]:
  guide=jacket(np.pi+.032*s,yseam)-[0,0,.0004]
  path('Coat',guide,.00067,welt,weights,sides=4)
 u,v=grid(16,38)
 # Overlap on the front skirt with double stitched edge.
 c=front(-.096+.212*u,.743+.526*v,.0038+.0049*u)
 patch('Coat',c,blue,weights,vec(.902*u,2.18*v),join=False)
 path('Coat',c[:,-1],.00442,felt,weights);path('Coat',c[:,-2],.0008,thread,weights,sides=4)
 # Tail slit with a kick pleat.
 u,v=grid(7,16)
 flap=jacket(np.pi+.039+.23*u,.744+.217*v);flap[:,:,2]-=.0039
 patch('Coat',flap,blue,weights,vec(u*.14,v*.927),join=False)
 path('Coat',flap[:,0],.004,edging,weights)
 # Shoulder seams, twin columns of buttons, slant pocket welts.
 for s in [-1,1]:
  x=np.linspace(.084,.217,16)*s
  y=1.487-.022*(x/.217)**2
  path('Coat',front(x,y,.001),.0016,welt,weights)
  for j,h in enumerate([.983,1.086,1.189,1.292]):
   x=s*(.081+j*.004)
   o=front(x,h,.0067 if s>0 else .00245)
   buttons(o,s*.266,weights)
  u,v=grid(5,19);y=.923+.182*v
  x=.161-.027*v+.027*u
  p=front(s*x,y,.012+.006*sin(u*PI))
  patch('Coat',p,facing,weights,vec(u*.092,v*.751),join=False,flip=s<0)
  path('Coat',p[:,0],.0032,edging,weights,sides=6)
  path('Coat',p[:,-1],.0027,0x0b1825,weights,sides=6)
  for row in [p[0],p[-1]]:path('Coat',row,.00136,thread,weights,sides=5)
  lapel(s)
 shirt()
def fabricTube(centres,a,rx,rz,shift=0):
 tangent=unit(np.gradient(centres,axis=0))
 z=unit(np.cross(np.array([1,0,0]),tangent))
 x=unit(np.cross(tangent,z))
 return centres[:,None,:]+(sin(a)*rx+shift)[...,None]*x[:,None,:]+(cos(a)*rz)[...,None]*z[:,None,:]
def sleeve(s,sgn):
 suffix='_'+s;k,p,l,hand=[j+suffix for j in ['Clavicle','Shoulder','Elbow','Wrist']]
 a0,b,c=J(p),J(l),J(hand)
 # Roll at the shoulder with a gusset inside the elbow. The ribbed cuff
 # ends just beyond the sleeve, with a separate folded band and stitching.
 u,v=grid(40,54);t=v[:,0];a=u*TAU
 centers=PchipInterpolator([0,.21,.395,.492,.62,.827,.931,1],
  [c+(c-b)*.009,mix(c,b,.44),mix(c,b,.85),b+[.006*sgn,.006,.006],mix(b,a0,.32),mix(b,a0,.825),a0-[.012*sgn,0,0],a0+[-sgn*.023,.031,0]])(t)
 # The centreline of the cloth needs a larger radius than the arm.
 # Relax the inside of the elbow before lofting the sleeve. Keep the
 # attachment at the cuff and the yoke fixed as the elbow rounds out.
 blend=.465*bell(t[1:-1,None]-.492,.113)
 for _ in range(10):
  centers[1:-1]+=blend*(centers[2:]+centers[:-2]-2*centers[1:-1])
 r=profile([[0,.061],[.05,.066],[.103,.063],[.242,.071],[.379,.071],[.47,.077],[.573,.078],[.708,.085],[.85,.092],[.91,.076],[.962,.045],[1,.003]],v)[...,0]
 w=bell(v-.475,.177)
 # Compressed chevrons on the inside and a few heavier folds in the
 # direction of traction below the sleeve head.
 phase=v+.044*cos(a-.7)*sgn+.017*sin(a*2)
 hem=bell(v-.132,.068)
 crimp=.0044*sin(phase*67+sgn)*hem+.0031*sin(phase*74+sgn)*w
 crimp+=.0058*cos((v+.041*cos(a*2+.763))*52)*w*(.46+.559*cos(a))
 crimp+=.0049*sin(5*a+3*v)+.0034*sin(8*a-6*v)
 crimp+=.0043*sin(4*a+23*v-.3)*bell(v-.801,.13)
 # The wool gives under the elbow. Hold a few quiet oblique ridges
 # across the more taut cloth between the elbow and the armhole.
 drag=v+.089*sgn*sin(a+.53)+.017*cos(2*a-.23)
 crimp+=.00325*bell(v-.683,.128)*cos(drag*61+.57*sgn)
 crimp-=.0038*bell(drag-.721,.023)*bell(v-.67,.122)
 crimp-=.0042*bell(phase-.622,.032)*bell(cos(a)-.63,.533)
 crimp*=ease(v/.082)*ease((1-v)/.098)
 net=fabricTube(centers,a,r+crimp,(r+.005)*(1-.26*bell(v-.92,.085))+crimp)
 # Match the edge of the sleeve to a closed armhole on the coat. As the
 # arm rises this same loop is driven by the yoke, not the elbow.
 sleeveAngle=(sgn*(PI*.5-.818*cos(a)))%TAU
 sleeveY=1.368+.109*sgn*sin(a)+.012*cos(a-.171)
 seam=jacket(sleeveAngle,sleeveY)
 endring=seam-vec(.0038*sgn,0,.002*cos(a))
 q=ease((v-.653)/.347)
 swell=sin(PI*q)*ease((sgn*sin(a)+.91)/.82)
 net=net*(1-q[...,None])+endring*q[...,None]
 net+=vec(.013*sgn*swell,.01*swell,.015*swell*cos(a))
 secondary='Sleeve'+suffix
 joints[secondary]={'p':b.tolist(),'parent':p}
 jointIds[secondary]=len(boneNames);boneNames.append(secondary)
 def arm(v,a):
  j=ease((v-.326)/.318+.036*cos(a))
  cuff=0*v
  under=4*j*(1-j)*.709
  return {p:j*(1-under),l:(1-j)*(1-under)-cuff,hand:cuff,secondary:under}
 # Bias the sleeve turn around a floating half-angle gusset.
 gusset='Gusset'+suffix
 joints[gusset]={'p':a0.tolist(),'parent':k}
 jointIds[gusset]=len(boneNames);boneNames.append(gusset)
 mixarm=ease((v-.734)/.219)
 armweights={key:val*(1-mixarm) for key,val in arm(v,a).items()}
 for key,val in weights(seam).items():armweights[key]=val*mixarm
 gussetblend=.842*4*mixarm*(1-mixarm)
 for key in armweights:armweights[key]*=1-gussetblend
 armweights[gusset]=gussetblend
 wear=.985+crimp*6.8+.093*bell(v-.495,.069)+.088*bell(v-.072,.071)
 patch('Coat',net,blue,armweights,vec(u*2.39,v*2.76),k=wear)
 hem=seam[0]+vec(.00071*sgn,0,.00088*cos(a[0]))
 path('Coat',hem,.00134,felt,weights,sides=5,axis=(1,0,0))
 for j in [0,2,3]:
  ring=net[j]
  path('Coat',ring,.0031 if j==0 else .0016,edging if j==0 else welt,l,sides=5,axis=(0,1,0))
 patch('Coat',A([centers[0]+(net[0]-centers[0])*.55,net[0]]),felt,l)
 # Long stitched back seam follows the cloth along the arm.
 col=20 if sgn==1 else 16
 seam=net[:42,col]
 path('Coat',seam,.00188,welt,{key:val[:42,col,None] for key,val in armweights.items()},sides=5)
 u,v=grid(32,4)
 centres=np.linspace(c+.087*(c-b),c+.082*(b-c),len(v))
 g=fabricTube(centres,u*TAU,.042,.037)
 patch('Ribs',g,0x171a20,wtBlend(hand,l,.557+.336*v),vec(u*.89,v*.26))
 patch('Ribs',np.stack([g[0]*.36+.64*centres[0],g[0]]),0x17191b,wtBlend(hand,l,.557))
 # Leather gloves with individually bound fingers. The shortest curves
 # near each joint preserve contact with the wood when the hand closes.
 src=np.load(root/('grip-'+s+'-smooth.npz'))
 pts=src['co'].copy()
 n=src['n']
 a=pts-c
 thickness=.0019+.0012*ease((.11-a[:,2])/.037)
 pts+=n*thickness[:,None]
 panel('Hide',pts,src['tri'],src['uv'],n,0x35241b,(src['bones'],src['wt']))
 for j in [-1,0,1]:
  z=np.linspace(.021,.092,8)
  x=.014*j+np.linspace(0,.005,8)*sgn
  h=[]
  for a0,b0 in zip(x,z):
   h.append(np.max((pts[:,1]-c[1])-127*((pts[:,2]-c[2]-b0)**2+(pts[:,0]-c[0]-a0)**2)))
  line=vec(x,A(h)-.00014,z)+c
  path('Hide',line,.00091,0x5a3824,hand,sides=4,axis=(0,1,0))
def trouser(s,sgn):
 suffix='_'+s
 thigh,knee,foot=[k+suffix for k in ['Hip','Knee','Ankle']]
 A0,B,C=J(thigh),J(knee),J(foot)
 u,v=grid(34,52);a=TAU*u
 centers=PchipInterpolator([0,.221,.403,.5,.647,1],[C+[0,.03,.016],mix(C,B,.486),mix(C,B,.799),B,mix(B,A0,.313),A0+[0,.052,0]])(v[:,0])
 r=profile([[0,.08],[.025,.078],[.127,.076],[.28,.083],[.419,.082],[.513,.077],[.575,.085],[.794,.099],[1,.115]],v)[...,0]
 phase=v+.027*sin(a*2+sgn)+.032*cos(a+.3)
 creases=.0065*sin(a*7+v*1.83)+.0038*cos(12*a-v*3.9)
 creases+=.0043*(sin(phase*87)+cos(phase*52))*bell(v-.122,.11)
 creases+=.0056*(cos(phase*65)+.772*sin(81*phase))*bell(v-.481,.092)
 creases+=.0036*sin(45*phase+1.56*cos(a))*bell(v-.656,.17)
 creases-=.009*bell(a-PI,.08)+.0031*bell(sin(a),.091)
 # Lining compresses the cloth above the knee where the wet wool coat
 # rides up. Keep the upper trouser leg inside that seam at full flexion.
 tucked=1-.396*ease((v-.653)/.291)
 net=fabricTube(centers,a,(r+.84*creases)*tucked,(r+.012+.013*ease((v-.53)/.38)+creases)*tucked)
 net[:3,:,1]+=np.array([.0045,.0021,.0006])[:,None]*sin(5*a[:3]+.44*sgn)
 sleeve='Kneecap'+suffix
 joints[sleeve]={'p':B.tolist(),'parent':thigh}
 jointIds[sleeve]=len(boneNames);boneNames.append(sleeve)
 def weightsAt(t):
  w=ease((t-.393)/.221)
  belt=ease((t-.85)/.142)*.62
  joint=w*(1-w)*3.39
  return {knee:(1-w)*(1-joint),thigh:w*(1-joint)-belt,sleeve:joint,'Pelvis':belt}
 patch('Jean',net,twill,weightsAt(v),vec(u*2.08,v*2.34),k=.974+creases*5.02)
 j=9 if sgn>0 else 25
 path('Jean',net[:,j],.0029,0x2c3841,weightsAt(v[:,j,None]),sides=5)
 patch('Jean',A([centers[0]+(net[0]-centers[0])*.16,net[0]]),0x11171e,knee)
 path('Jean',net[0],.00283,0x17222a,knee,sides=5,axis=(0,1,0))
def boots(s,sgn):
 bind='Ankle_'+s
 x,y,z=J(bind)
 # Toe box, saddle, heel counter, rubber welt and lugged sole.
 u,v=grid(32,9);a=u*TAU
 d=.072+.149*sp(cos(a),.705)
 w=(.055+.013*ease(d/.16))*sp(sin(a),.777)
 side=vec(x+w, .025*v+.005+.016*step((d-.148)/.054)**2,z+d)
 patch('Sole',side,rubber,bind,vec(u*2.39,v*.092))
 for j in [0,-1]:
  center=np.mean(side[j],0)
  patch('Sole',A([side[j],side[j]*.63+.37*center,side[j]*.013+.987*center]),rubber,bind,flip=j!=0)
  path('Sole',side[j],.0047,sole,bind,sides=5,axis=(0,1,0))
 for b in np.arange(-.038,.18,.017):
  p=A([[x+t*.043,.0034+.014*step((b-.148)/.054)**2,z+b+.008*abs(t)] for t in np.linspace(-1,1,5)])
  path('Sole',p,.0052,rubber,bind)
 u,v=grid(39,28);a=u*TAU
 last=profile([[0,.029,.076,.145,.062],[.14,.049,.075,.144,.064],
  [.262,.071,.068,.136,.061],[.334,.084,.058,.119,.061],
  [.424,.097,.031,.093,.058],[.527,.119,.009,.079,.053],
  [.683,.171,.001,.067,.061],[.813,.209,.0,.068,.063],
  [.982,.229,0,.063,.061],[1,.232,0,.01,.01]],v)
 y0,offset,length,r=np.moveaxis(last,-1,0)
 # The quarter flexes just above the welt. Fit the collar along the
 # shin inside the cloth. Binding this whole piece to the foot made
 # the square top edge slice through the trouser at a bent ankle.
 def ankle(net):
  return wtBlend(bind,'Knee_'+s,ease((net[...,1]-.073)/.073))
 high=ease((y0-.079)/.084)
 d=offset+length*(1-.148*high)*sp(cos(a),.812)
 width=r*(1-.118*step((.114-d)/.125))
 w=width*(1-.123*high)*sp(sin(a),.848)
 y=y0+.013*step((d-.148)/.054)**2*(1-v)
 d+=.0033*sin(y0*188)*bell(v-.46,.146)*ease((d-.043)/.041)
 fold=.00223*sin(245*y0+2.51*cos(a))*bell(y0-.132,.029)
 net=vec(x+w-sgn*.0021*high+fold*sin(a),y,z+d+high*(.015+.069*(y0-.128))+fold*cos(a))
 patch('Hide',net,0x382419,ankle,vec(u*2.33,v*.687))
 for row in [0,10,18]:
  path('Hide',net[row],.00231 if row else .0038,0x36251e,ankle,sides=5,axis=(0,1,0))
 for j in range(5):
  y0=.096+.0126*j
  b=np.argmin(abs(y0-net[:,0,1]))
  z0=np.max(net[b,:,2])
  for sign in [1,-1]:
   xp=x+.025*sign
   oval('Buttons',[xp,y0,z0-.005],[.005,.006,.005],0x785a32,ankle,8,4)
   path('Hide',[[xp,y0,z0-.005],[x,y0+.006,z0+.002],[x-.025*sign,y0+.0126,z0-.015]],.0028,0x1f1c18,ankle,sides=5)
def uniform():
 reefer()
 for side,sgn in [('l',1),('r',-1)]:
  sleeve(side,sgn);trouser(side,sgn);boots(side,sgn)
