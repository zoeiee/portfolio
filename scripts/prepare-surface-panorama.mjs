import sharp from "sharp";
import {fileURLToPath} from "node:url";
const source=fileURLToPath(new URL("../public/images/moonlit-mountains-nocturne.webp",import.meta.url));
const output=fileURLToPath(new URL("../public/images/works/surface-panorama.webp",import.meta.url));
const input=process.argv[2];
if(!input)throw new Error("Usage: node scripts/prepare-surface-panorama.mjs <generated-outpaint.png>");
(async()=>{
 const orig=await sharp(source).resize(1024,768,{fit:'fill'}).removeAlpha().raw().toBuffer();
 const raw=await sharp(input).removeAlpha().raw().toBuffer();
 const W=2048,H=768,C=3,out=Buffer.from(raw);
 for(const side of ['left','right']){
   const edge=side==='left'?512:1535,ox=side==='left'?0:1023;
   function column(data,w,x){return Array.from({length:H},(_,y)=>{let v=0;for(let dy=-3;dy<=3;dy++){const yy=Math.max(0,Math.min(H-1,y+dy));v+=.2126*data[(yy*w+x)*3]+.7152*data[(yy*w+x)*3+1]+.0722*data[(yy*w+x)*3+2];}return v/7;});}
   const a=column(orig,1024,ox),b=column(raw,W,edge),norm=v=>{const max=Math.max(...v),min=Math.min(...v);return v.map(n=>(n-min)/(max-min));},na=norm(a),nb=norm(b);
   // A single vertical registration keeps every new painted ridge intact.
   let shift=0,best=Infinity;
   for(let candidate=-28;candidate<=28;candidate++){
     let cost=0;for(let y=250;y<H-30;y++)cost+=(na[y]-nb[Math.max(0,Math.min(H-1,y+candidate))])**2;
     if(cost<best){best=cost;shift=candidate;}
   }
   const mapping=Array.from({length:H},(_,y)=>Math.max(0,Math.min(H-1,y+shift)));
   function sample(x,y,c){const lo=Math.max(0,Math.min(H-1,Math.floor(y))),hi=Math.min(H-1,lo+1),f=y-lo;return raw[(lo*W+x)*C+c]*(1-f)+raw[(hi*W+x)*C+c]*f;}
   // Match low-frequency colour at the join, retaining the painted texture.
   const gain=Array.from({length:H},(_,y)=>Array.from({length:3},(_,c)=>(orig[(y*1024+ox)*C+c]+8)/(sample(edge,mapping[y],c)+8)));
   const smooth=gain.map((_,y)=>Array.from({length:3},(_,c)=>{let v=0,n=0;for(let k=-14;k<=14;k++){v+=gain[Math.max(0,Math.min(H-1,y+k))][c];n++;}return Math.max(.5,Math.min(1.6,v/n));}));
   for(let x=side==='left'?0:1536;x<(side==='left'?512:2048);x++){
     const d=side==='left'?511-x:x-1536,weight=Math.exp(-d/190);
     for(let y=0;y<H;y++)for(let c=0;c<C;c++){
       const sy=y+(mapping[y]-y)*weight;
       let value=(sample(x,sy,c)+4)*(1+(smooth[y][c]-1)*weight)-4;
       if(d<3)value=value*(d/3)+orig[(y*1024+ox)*C+c]*(1-d/3);
       out[(y*W+x)*C+c]=Math.max(0,Math.min(255,Math.round(value)));
     }
   }
 }
 // The central reference is copied byte-for-byte after standard size decoding.
 for(let y=0;y<H;y++)orig.copy(out,(y*W+512)*C,y*1024*C,(y+1)*1024*C);
 const original=await sharp(source).removeAlpha().raw().toBuffer({resolveWithObject:true});
 const ow=original.info.width,oh=original.info.height,full=await sharp(out,{raw:{width:W,height:H,channels:3}}).resize(ow*2,oh,{fit:"fill"}).raw().toBuffer();
 // Preserve every decoded pixel of the approved central painting at full resolution.
 for(let y=0;y<oh;y++)original.data.copy(full,(y*ow*2+ow/2)*3,y*ow*3,(y+1)*ow*3);
 await sharp(full,{raw:{width:ow*2,height:oh,channels:3}}).webp({lossless:true}).toFile(output);
 console.log('Registered and colour-matched only the generated outer wings.');
})().catch(e=>{console.error(e);process.exit(1)});
