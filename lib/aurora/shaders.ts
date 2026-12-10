export const auroraVertex=`
attribute vec2 position;
varying vec2 v_uv;
void main(){v_uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}
`;

/** Independently warped, depth-integrated atmospheric sheets. Their nonperiodic
 * curves fold through coherent 3D noise, with no strand grid or sine geometry. */
export const auroraFragment=`
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_noise;
uniform float u_time;
uniform float u_aspect;
uniform vec4 u_window;
float sq(float x){return x*x;}
vec2 noise(vec3 p){
  vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  vec2 uv=i.xy+vec2(37.,17.)*i.z+f.xy;
  return mix(texture2D(u_noise,(uv+.5)/256.).rg,texture2D(u_noise,(uv+vec2(37.,17.)+.5)/256.).rg,f.z);
}
vec2 fbm(vec3 p){return .56*noise(p)+.29*noise(p*2.07+17.3)+.15*noise(p*4.11-9.2);}
void main(){
  vec2 uv=u_window.xy+vec2(v_uv.x,1.-v_uv.y)*u_window.zw;
  float t=u_time,weight=0.;vec3 pigment=vec3(0.);
  for(int layer=0;layer<3;layer++){
    float k=float(layer);
    vec2 centre=layer==0?vec2(.26,.31):layer==1?vec2(.78,.19):vec2(.73,.51);
    vec2 spread=layer==0?vec2(.64,.46):layer==1?vec2(.40,.32):vec2(.51,.26);
    float envelope=exp(-sq((uv.x-centre.x)/spread.x)-sq((uv.y-centre.y)/spread.y));
    vec3 p=vec3(uv.x*3.15,uv.y*2.6,k*9.7)+vec3(t*(.027+k*.005),-t*(.039-k*.005),t*.022);
    vec2 warp=fbm(p*.79+vec3(k*5.7,7.4,3.2));
    vec2 q=uv+(warp-.5)*vec2(.88,1.06);
    float curve=layer==0?.58-.55*q.x+.35*sq(q.x-.5):layer==1?.17+.40*sq(q.x-.65):.62-.22*q.x+.16*sq(q.x-.25);
    float breathing=.65+.60*noise(vec3(k*7.2,t*.036,2.7)).g;
    for(int slice=0;slice<3;slice++){
      float depth=float(slice)/2.;
      vec3 point=p+vec3(depth*.26,depth*.18,depth*.67);
      vec2 field=fbm(point*1.45);
      float height=(curve-q.y)*.55+(field.r-.5)*.55+depth*.018;
      float width=.013+.024*field.g;
      float edge=exp(-sq(height/width));
      float diffusion=exp(-sq(height/(width*2.9)))*.14;
      float plume=smoothstep(-.015,.05,height)*exp(-max(height,0.)*4.2)*.28;
      float broken=smoothstep(.22,.72,noise(point*.63+23.4).g)*(.45+.55*fbm(point*vec3(2.,.4,1.)).g);
      float density=(edge+diffusion+plume)*broken*envelope*breathing*(layer==2?.46:.76);
      vec3 emerald=vec3(.216,.75,.36),mint=vec3(.573,.94,.63),cream=vec3(.86,.94,.72);
      vec3 lilac=vec3(.635,.47,.808),rose=vec3(.839,.435,.663),blush=vec3(.937,.714,.776);
      float region=smoothstep(.26,.76,noise(point*.49+vec3(0.,t*.009,4.2)).r);
      vec3 colour=layer==1?mix(lilac,rose,region):mix(emerald,mint,region*.75);
      if(layer==2)colour=mix(emerald,lilac,region*.65);
      colour=mix(colour,layer==1?blush:cream,pow(edge,3.)*broken*.20);
      pigment+=colour*density;weight+=density;
    }
  }
  float quiet=1.-.43*exp(-sq((uv.x-.5)/.22)-sq((uv.y-.41)/.12));
  float depthFade=1.-smoothstep(.71,.90,uv.y);
  float brightness=1.-exp(-weight*2.0*quiet*depthFade);
  vec3 colour=pigment/max(weight,.0001)*(.72+.28*brightness);
  gl_FragColor=vec4(colour,clamp(brightness*.91,0.,.88));
}
`;
