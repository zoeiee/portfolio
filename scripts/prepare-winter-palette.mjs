import sharp from "sharp";
import {fileURLToPath} from "node:url";
import {RIDGE} from "../lib/scene-config.ts";
const root=fileURLToPath(new URL("../",import.meta.url)).replace(/\/$/,"");
const source=`${root}/public/images/works/surface-panorama.webp`;
const study=process.argv[2]||`${root}/public/images/works/winter-pigment-study.webp`;
const original=await sharp(source).removeAlpha().raw().toBuffer({resolveWithObject:true});
const {width,height}=original.info;
const guide=await sharp(study).resize(width,height,{fit:'fill'}).blur(7).removeAlpha().raw().toBuffer();
const out=Buffer.alloc(width*height*3),smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
const ridge=[{x:-.5,y:.65},{x:-.35,y:.64},{x:-.2,y:.665},{x:-.1,y:.676},...RIDGE,{x:1.12,y:.54},{x:1.25,y:.565},{x:1.38,y:.54},{x:1.5,y:.52}];
function edge(x){for(let i=1;i<ridge.length;i++)if(x<=ridge[i].x){const a=ridge[i-1],b=ridge[i];return a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x);}return ridge.at(-1).y;}
for(let x=0;x<width;x++){
 const horizon=edge(x/(width/2)-.5);
 for(let y=0;y<height;y++){
  const i=(y*width+x)*3,sy=(.2126*original.data[i]+.7152*original.data[i+1]+.0722*original.data[i+2])/255;
  const gy=(.2126*guide[i]+.7152*guide[i+1]+.0722*guide[i+2])/255;
  const mountain=smooth(horizon-.018,horizon+.025,y/height),snow=mountain*smooth(.24,.55,sy);
  const exponent=.88*(1-mountain)+.79*mountain,lum=Math.pow(sy,exponent)*(.96+snow*.08);
  for(let c=0;c<3;c++){
   const pigment=guide[i+c]/255/Math.max(.012,gy),pearl=[.99,1.0,1.06][c];
   const chroma=pigment*(1-snow*.78)+pearl*snow*.78;
   out[i+c]=Math.round(Math.max(0,Math.min(255,lum*chroma*255)));
  }
 }
}
await sharp(out,{raw:{width,height,channels:3}}).webp({lossless:true}).toFile(`${root}/public/images/works/surface-winter-palette.webp`);
await sharp(out,{raw:{width,height,channels:3}}).extract({left:width/4,top:0,width:width/2,height}).webp({lossless:true}).toFile(`${root}/public/images/moonlit-mountains-winter-palette.webp`);
// The palette guide is kept losslessly for exact offline reproduction.
if(study!==`${root}/public/images/works/winter-pigment-study.webp`)await sharp(study).webp({lossless:true}).toFile(`${root}/public/images/works/winter-pigment-study.webp`);
console.log('Local pigment transferred; original luminance geometry and brush texture retained.');
