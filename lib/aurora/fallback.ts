/** Coherent low-resolution fallback for unavailable/lost WebGL. It evaluates
 * smooth light volumes, never the rejected sine-wave/vertical-strand pattern. */
function hash(x:number,y:number){let n=Math.imul(x,374761393)+Math.imul(y,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;}
function noise(x:number,y:number){const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return (hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b;}
const square=(x:number)=>x*x;
export function fallbackLight(x:number,y:number,time:number){
  let weight=0,r=0,g=0,b=0;
  for(let layer=0;layer<2;layer++){
    const px=x*3.1+time*(.027+layer*.005)+layer*9.7,py=y*2.6-time*.034;
    const qx=x+(noise(px*.7,py*.7)-.5)*.5,qy=y+(noise(px*.7+17,py*.7-9)-.5)*.6;
    const curve=layer===0?.58-.55*qx+.35*square(qx-.5):.17+.4*square(qx-.65);
    const height=curve-qy+(noise(px,py)-.5)*.36,width=.025+noise(px+31,py+9)*.045;
    const edge=Math.exp(-square(height/width)),diffuse=Math.exp(-square(height/(width*2.9)))*.14;
    const plume=Math.max(0,Math.min(1,(height+.015)/.065))*Math.exp(-Math.max(height,0)*4.2)*.5;
    const cx=layer===0?.26:.78,cy=layer===0?.31:.19;
    const envelope=Math.exp(-square((x-cx)/(layer===0?.64:.4))-square((y-cy)/(layer===0?.46:.32)));
    const density=(edge+diffuse+plume)*noise(px*.63+23,py*.63+4)*envelope;
    const colour=layer===0?[.37,.80,.56]:[.76,.48,.76];
    r+=colour[0]*density;g+=colour[1]*density;b+=colour[2]*density;weight+=density;
  }
  const quiet=1-.43*Math.exp(-square((x-.5)/.22)-square((y-.41)/.12));
  return weight>0?[r/weight,g/weight,b/weight,(1-Math.exp(-weight*2*quiet))*.91]:[0,0,0,0];
}
