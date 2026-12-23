// Mobile daylight and marine haze. The log-encoded sky and the three
// channels of short-wave data are the same fields as in the full game.
const common=`
precision highp float;
uniform vec3 eye, sun, air;
uniform vec4 light; // daylight, fog density, night, time
uniform vec4 boat;  // x,z,heading,surge
uniform vec4 body;  // cos heading, sin heading, side thrust, level
vec3 tone(vec3 c){
 c=max(c,vec3(0.));
 vec3 t=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
 return sqrt(mix(t,vec3(1.),.41*smoothstep(1.2,8.,max(c.r,c.g))));
}
float hash(vec2 p){
 vec3 a=fract(p.xyx*.1031);
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
vec3 mist(vec3 ray){
 float s=pow(max(0.,dot(ray,sun)),9.);
 return air+(1.-light.z)*vec3(.42,.186,.065)*s;
}
`
export const solidVS=`#version 300 es
`+common+`
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 paint;
layout(location=3) in vec2 uv;
uniform mat4 vp, model;
uniform float flip;
out vec3 tint, at, N;
out vec2 st;
void main(){
 vec4 p=model*vec4(position,1.);
 at=p.xyz;
 p.y*=flip;
 gl_Position=vp*p;
 tint=paint*paint;
 st=uv;
 N=normalize(mat3(model)*normal);
}`
export const solidFS=`#version 300 es
`+common+`
in vec3 tint, at, N;
in vec2 st;
out vec4 outColor;
uniform sampler2D tex;
uniform float material;
uniform float flip;
void main(){
 if(at.y<-.17)discard;
 vec3 ray=at-eye;
 float d=length(ray);ray/=max(.01,d);
 vec3 n=normalize(N);
 float day=light.x;
 float night=light.z;
 vec3 pigment=tint;
 if(material==1.){
  vec3 image=texture(tex,st).rgb;
  pigment*=image*image*1.14;
 }
 if(material==9.){
  vec2 pave=vec2(.257,.507)+.236*fract(at.xz*.037);
  vec2 chalk=vec2(.257,.507)+.236*fract(mat2(.0092,.0063,-.0063,.0092)*at.xz);
  vec3 concrete=mix(textureLod(tex,pave,2.0).rgb,textureLod(tex,chalk,2.3).rgb,.49);
  float distanceFromSlip=length(vec2(at.x,at.z*.74));
  pigment=pow(concrete,vec3(1.84))*(.85-.58*smoothstep(240.,510.,distanceFromSlip));
 }
 if(material==8.)pigment=pow(texture(tex,st).rgb,vec3(1.81));
 if(material==2.){
  vec3 grain=texture(tex,at.xz*.0095).rgb;
  vec3 green=texture(tex,at.xz*.0018).rgb;
  float cliff=clamp((.967-n.y)*5.,0.,1.);
  vec3 rock=vec3(.24,.17,.124);
  pigment=mix(pigment,rock,cliff)*(.46+grain*1.32+green*.51);
  pigment*=.58+.42*smoothstep(.0,13.,at.y);
 }
 if(material==3.){
  float a=abs(n.x)>.5?at.z:at.x;
  vec2 cells=fract(vec2(a*.285,at.y*.301));
  float window=step(.25,cells.x)*step(.31,cells.y);
  pigment*=1.-.58*window*(1.-max(0.,n.y));
 }
 float key=max(0.,dot(n,sun));
 float back=max(0.,dot(n,-sun));
 vec3 fill=mix(vec3(.20,.218,.249),vec3(.53,.626,.77),day);
 fill*=.96+.31*n.y;
 vec3 rim=vec3(.094,.074,.06)*back;
 vec3 warm=mix(vec3(2.29,1.24,.63),vec3(1.57,1.46,1.28),day);
 vec3 color=pigment*(fill+rim+warm*key);
 float facing=pow(max(0.,1.-abs(dot(n,-ray))),5.);
 color+=facing*vec3(.027,.024,.026);
 if(material==4.)color=color*1.55+vec3(.01,.004,.001);
 if(material==5.)color+=pigment*.19;
 if(material==6.)color+=pigment*1.32;
 if(night>0.){
  vec3 navy=pigment*(vec3(.072,.117,.19)*(.83+key*.75));
  color=mix(color,navy,night);
  if(material==1.||material==5.)color+=night*pigment*vec3(.29,.113,.039)*(.4+.6*n.y);
  if(material==6.)color+=pigment*1.7;
 }
 if(material==8.){
  float pier=abs(at.x-(at.x>0.?139.:-160.));
  float pool=length(vec2(pier,mod(at.z+11.,64.)-32.));
  color+=pigment*vec3(1.8,.79,.18)*exp(-.098*pool);
  float falloff=max(abs(at.x)*.0036,-at.z*.00365);
  color*=1.-.32*smoothstep(.73,1.12,falloff);
 }
 if(material==7.){
  // Low, warm floodlights on the towboats. Keep their white cabins
  // distinguishable from the turning ship at a phone's viewing distance.
  color=color*1.95+vec3(.12,.107,.07)*max(n.y,0.);
  if(at.y>5.7)color+=vec3(.37,.17,.041)*(.42+.58*pigment);
 }
 // Warm deck shadow, along the actual bearing of the span.
 if(material==1. && body.w!=4.0){
  float shade=abs(at.z+clamp((69.-at.y)*-sun.z/max(.24,sun.y),-85.,85.));
  color*=.69+.31*smoothstep(10.,43.,shade);
 }
 float vapor=exp(-light.y*d*(.56+.47*exp(-at.y*.018)));
 if(material==3.)vapor=min(vapor,.70);
 color=mix(mist(ray),color,vapor);
 if(flip<0.)color*=.80;
 outColor=vec4(tone(color),1.);
}`
export const skyVS=`#version 300 es
precision highp float;
out vec2 screen;
void main(){
 vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 screen=p;
 gl_Position=vec4(p*2.-1.,1.,1.);
}`
export const skyFS=`#version 300 es
`+common+`
in vec2 screen;
out vec4 outColor;
uniform sampler2D dome, wind, echo;
uniform mat4 inverseVP;
uniform float solar, mirrored;
uniform vec3 wake[9];
const float PI=3.14159265359;
vec3 sky(vec3 r){
 float angle=atan(r.x,-r.z);
 vec2 uv=vec2(.5+(angle-solar)/(PI*2.),.998-asin(clamp(r.y,0.,1.))*.63662);
 vec3 q=texture(dome,uv).rgb;
 vec3 sky=max(vec3(.0),exp2(q*9.5-5.)-.03125);
 float night=light.z;
 sky*=mix(1.10,.71,light.x);
 float hot=max(0.,dot(r,sun));
 sky+=vec3(7.0,4.,1.3)*smoothstep(.999932,.999973,hot)*(1.-light.x);
 sky=mix(mist(r),sky,.36+.64*smoothstep(.0,.046,r.y));
 sky=mix(sky,vec3(.034,.073,.12)*(.45+sky),night);
 if(body.w==2.)sky=mix(air,sky,smoothstep(.06,.52,r.y)*.7);
 return sky;
}
float foam(vec2 pt,vec2 local,vec3 chop,float t){
 float y=local.y;
 float side=abs(local.x);
 float moving=smoothstep(.15,4.,boat.w)+.24*body.z;
 float fizz=clamp(chop.z*1.04+chop.x*.43-.26,0.,1.);
 float forward=y+109.;
 float radius=15.7*smoothstep(.0,27.,forward);
 float foam=exp(-.36*abs(side-radius-2.2-1.9*fizz))*exp(-.008*max(forward,0.))*smoothstep(-5.,5.,forward);
 float bow=exp(-.18*abs(side-4.5-sqrt(max(0.,forward))*3.55-3.8*fizz))*exp(-.012*max(forward,0.));
 foam+=bow*smoothstep(-6.,5.,forward);
 if(y>66. && y<820.){
  float best=1.e7,trail=0.;
  vec2 prev=wake[0].xy;
  for(int i=1;i<=8;i++){
   vec2 b=wake[i].xy;
   vec2 edge=b-prev,off=pt-prev;
   float k=clamp(dot(off,edge)/max(.01,dot(edge,edge)),0.,1.);
   vec2 near=off-edge*k;
   float d2=dot(near,near);
   if(d2<best){best=d2;trail=(float(i)-1.+k)*.125;}
   prev=b;
  }
  float r=sqrt(best)+3.4*(chop.x-.49)+1.8*sin(5.*chop.y)+5.*sin(chop.z*7.+t*.51);
  float strength=smoothstep(66.,112.,y)*pow(max(.0,1.-trail),1.24);
  float spread=9.+trail*77.;
  float stripe=(r-11.-trail*52.);
  float strip=exp(-(r*r)/(spread*spread*.4))*.36+exp(-abs(stripe)*.13)*.62;
  float edges=.85*exp(-.116*abs(r-12.-trail*114.-fizz*7.));
  foam+=strength*(strip+edges)*1.38;
 }
 return min(1.,foam*moving*(.16+fizz*1.14)*(.51+smoothstep(.36,.6,chop.z)));
}
void main(){
 vec4 world=inverseVP*vec4(screen*2.-1.,.0,1.);
 vec3 r=normalize(world.xyz/world.w);
 float t=light.w;
 if(r.y>=-.0004){
  vec3 c=tone(sky(r));
  outColor=vec4(c+vec3((hash(gl_FragCoord.xy)-.5)*.006),1.);
  return;
 }
 float distanceToWater=-eye.y/r.y;
 vec2 pt=eye.xz+r.xz*distanceToWater;
 float farSea=1.-smoothstep(490.,3300.,distanceToWater);
 vec2 warp=vec2(sin(pt.x*.014+pt.y*.009),sin(pt.y*.017-pt.x*.021))*6.;
 vec2 coords=vec2(.90*pt.x+.27*pt.y,.31*pt.x-.82*pt.y)+warp;
 vec3 small=texture(wind,coords*vec2(.0123,.0184)+vec2(.012,.026)*t).rgb;
 vec3 large=texture(wind,(pt+1.3*warp)*.0035-vec2(.008,.009)*t).rgb;
 vec3 tiny=texture(wind,pt.yx*.0401+vec2(-.017,.03)*t).rgb;
 vec3 chop=small*.37+large*.44+tiny*.19;
 vec2 tilt=(chop.xy-.5)*vec2(.41,.57)*(.3+farSea*.7);
 tilt.y+=.016*sin(dot(pt,vec2(.107,.202))+.93*t)+.013*sin(dot(pt,vec2(.31,-.15))-.7*t);
 vec3 n=normalize(vec3(tilt.x,1.,tilt.y));
 vec3 reflected=reflect(r,n);reflected.y=abs(reflected.y);
 float slope=clamp(dot(-r,n),.0,1.);
 float fresnel=.059+.913*pow(1.-slope,3.5);
 vec3 c=sky(reflected);
 float key=max(0.,dot(reflected,sun));
 float sparkle=(pow(key,970.)*3.35+pow(key,64.)*.23)*(1.-light.z);
 vec3 harbor=mix(vec3(.0079,.044,.061),vec3(.021,.112,.143),light.x);
 harbor=mix(harbor,vec3(.0028,.012,.024),light.z);
 harbor*=.76+chop.z*.58;
 vec3 color=mix(harbor,c,fresnel*.88);
 color+=sparkle*vec3(.83,.557,.327);
 vec2 toP=pt-boat.xy;
 vec2 local=vec2(dot(toP,body.xy),dot(toP,vec2(-body.y,body.x)));
 float ao=exp(-.052*max(0.,length(vec2(local.x,max(abs(local.y)-88.,0.)))-13.));
 color*=1.-.6*ao;
 vec3 result=tone(color);
 if(mirrored>.5){
  vec2 wobble=vec2(tilt.x*.156,tilt.y*.37)*(.28+.72*farSea);
  vec4 other=texture(echo,clamp(screen+wobble,0.,1.));
  result=mix(result,mix(result*.32,other.rgb,.78),other.a*clamp(.39+.57*fresnel,0.,.96));
 }
 if(body.w==4.){
  float edge=min(min(129.-pt.x,150.+pt.x),157.+pt.y);
  if(pt.y<200.)result*=.64+.36*smoothstep(0.,30.,edge);
  vec2 prop=vec2(local.x-29.,abs(local.y)-74.);
  float wash=exp(-.063*abs(prop.x)-.114*abs(prop.y+.16*prop.x));
  float rim=exp(-.34*abs(length(prop*vec2(.65,1.))-7.-4.*small.x));
  float churn=(wash*1.12+rim*.56)*(.10+.90*body.z);
  float air=clamp(small.z*1.47+tiny.x*.37-.29,.0,1.);
  result=mix(result,vec3(.78,.82,.77),clamp(churn*air,.0,.8));
 }
 if(body.w==3.){
  float line=max(abs(pt.x)-53.,abs(pt.y)-145.);
  float k=(1.-smoothstep(.7,2.5,abs(line)))*.87;
  result=mix(result,vec3(1.,.845,.326),k);
 }
 if(abs(local.x)<235.&&abs(local.y)<820.){
  float f=foam(pt,local,mix(small,large,.21),t);
  result=mix(result,vec3(.77,.85,.83)*(.98-.65*light.z),f*.88);
 }
 float atmosphere=1.-exp(-light.y*distanceToWater*.82);
 result=mix(result,tone(mist(r)),atmosphere*.92);
 outColor=vec4(result,1.);
}`
