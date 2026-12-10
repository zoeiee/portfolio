export const auroraVertex = `
attribute vec2 position;
varying vec2 v_uv;
void main(){v_uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}
`;

/** Three distant, diffused emission pools. Light rises locally from the horizon;
 * there are no sweeping sheets, contour lines or full-sky colour volumes. */
export const auroraFragment = `
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_noise;
uniform float u_time;
uniform vec4 u_window;
uniform vec4 u_pool0;
uniform vec4 u_pool1;
uniform vec4 u_pool2;
uniform float u_clear;
float sq(float x){return x*x;}
vec2 noise(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  vec2 uv=i.xy+vec2(37.,17.)*i.z+f.xy;
  return mix(texture2D(u_noise,(uv+.5)/256.).rg,texture2D(u_noise,(uv+vec2(37.,17.)+.5)/256.).rg,f.z);
}
vec2 fbm(vec3 p){return .62*noise(p)+.27*noise(p*2.03+17.3)+.11*noise(p*4.13-9.2);}
void main(){
  vec2 uv=u_window.xy+vec2(v_uv.x,1.-v_uv.y)*u_window.zw;
  if(uv.y<=u_clear){gl_FragColor=vec4(0.);return;}
  float weight=0.;vec3 pigment=vec3(0.);
  for(int layer=0;layer<3;layer++){
    float k=float(layer);
    vec4 pool=layer==0?u_pool0:layer==1?u_pool1:u_pool2;
    vec2 local=vec2((uv.x-pool.x)/pool.z,(pool.y-uv.y)/pool.w);
    if(abs(local.x)>3.||local.y<-.3||local.y>1.45)continue;
    vec3 point=vec3(local.x*1.7,local.y*.8,k*11.4+u_time*.012);
    vec2 flow=fbm(point+vec3(u_time*.007,-u_time*.01,0.));
    float lean=(flow.r-.5)*.34+local.y*(layer==2?-.16:.12);
    float width=.60+.24*flow.g+.18*(1.-clamp(local.y,0.,1.));
    float body=exp(-sq((local.x+lean)/width)*1.6);
    float rise=exp(-sq((local.y-.46-(flow.g-.5)*.12)/.43));
    float dissolve=smoothstep(-.2,.10,local.y)*(1.-smoothstep(.85,1.42,local.y));
    float columns=.40+.60*fbm(point*vec3(2.3,.33,1.)+8.7).g;
    float mist=exp(-sq(local.x/1.4)-sq((local.y-.18)/.31))*.12;
    float breath=.78+.22*noise(vec3(k*6.7,u_time*.018,4.2)).r;
    float density=(body*rise*dissolve*columns+mist)*breath*(layer==1?.65:.9);
    vec3 green=vec3(.63,.82,.68),ice=vec3(.65,.78,.86),cream=vec3(.83,.85,.68);
    vec3 colour=mix(green,ice,smoothstep(.45,1.15,local.y)*.78);
    if(layer==1)colour=mix(colour,cream,(1.-smoothstep(.1,.55,local.y))*.45);
    pigment+=colour*density;weight+=density;
  }
  float clearance=smoothstep(u_clear,u_clear+.075,uv.y);
  float alpha=min(.38,(1.-exp(-weight*.64))*clearance);
  gl_FragColor=vec4(pigment/max(weight,.0001),alpha);
}
`;
