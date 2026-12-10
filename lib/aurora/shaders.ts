export const auroraVertex = `
attribute vec2 position;
varying vec2 v_uv;
void main(){v_uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}
`;

/** Straight colour is accumulated internally, then multiplied by final alpha
 * exactly once for the browser's premultiplied canvas compositor. */
export const auroraFragment = `
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_noise;
uniform float u_time;
uniform vec4 u_window;
uniform vec2 u_zone;
uniform float u_aspect;
float sq(float x){return x*x;}
vec2 noise(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  vec2 uv=i.xy+vec2(37.,17.)*i.z+f.xy;
  return mix(texture2D(u_noise,(uv+.5)/256.).rg,texture2D(u_noise,(uv+vec2(37.,17.)+.5)/256.).rg,f.z);
}
void main(){
  vec2 uv=u_window.xy+vec2(v_uv.x,1.-v_uv.y)*u_window.zw;
  float envelope=(1.-smoothstep(u_zone.x,u_zone.y,uv.y))*smoothstep(-.035,.018,uv.y);
  if(envelope<=0.){gl_FragColor=vec4(0.);return;}
  float weight=0.;vec3 pigment=vec3(0.);
  for(int layer=0;layer<2;layer++){
    float k=float(layer),t=u_time;
    float drift=t*(layer==0?.0045:-.0032);
    float x=uv.x+drift;
    vec2 broad=noise(vec3(x*3.8,k*7.2,t*.032));
    vec2 folds=noise(vec3(x*10.3+4.7,k*3.1,t*.045));
    float base=(layer==0?.153:.108)+(broad.r-.5)*.090+(folds.r-.5)*.035;
    float rise=base-uv.y;
    float flowX=x+rise*(layer==0?.45:-.32)/max(.6,u_aspect);
    float rayWarp=noise(vec3(flowX*12.7,rise*3.2+k*11.,t*.028)).r;
    vec2 rays=noise(vec3(flowX*92.+(rayWarp-.5)*13.,k*13.7,t*.065));
    vec2 groups=noise(vec3(flowX*19.4+11.7,k*4.9,t*.035));
    float height=.047+.075*(groups.r*.65+rays.g*.35);
    float column=smoothstep(-.014,.008,rise)*exp(-max(rise,0.)/height*2.15);
    float fibre=.22+.78*pow(rays.r,1.7);
    float edge=exp(-sq(rise/(.006+.006*folds.g)))*.19;
    float diffusion=exp(-sq(rise/.046))*.075;
    float cx=layer==0?.32:.86,spread=layer==0?.31:.19;
    float across=(uv.x-cx)/spread;
    float patch=exp(-sq(sq(across)))*(.28+.72*groups.g)*(.78+.22*broad.g);
    float density=(column*fibre+edge+diffusion)*patch*(layer==0?1.25:.8);
    vec3 green=vec3(.46,.77,.61),ice=vec3(.64,.80,.87),violet=vec3(.64,.59,.78),gold=vec3(.83,.81,.60);
    float upper=smoothstep(.015,.105,rise);
    vec3 colour=mix(green,ice,upper*.8);
    colour=mix(colour,violet,upper*folds.g*.24);
    colour=mix(colour,gold,(1.-upper)*smoothstep(.58,.92,groups.r)*.18);
    pigment+=colour*density;weight+=density;
  }
  float alpha=(1.-exp(-weight*.95))*envelope;
  vec3 colour=clamp(pigment/max(weight,.00001),0.,1.);
  gl_FragColor=vec4(colour*alpha,alpha);
}
`;
