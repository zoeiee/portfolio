import { stat } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { localResumeAllowed } from "./resume-policy";
const execute=promisify(execFile);
export function localResumeFile(request:Request){
  if(!localResumeAllowed(process.env.NODE_ENV,new URL(request.url).hostname))return null;
  const file=process.env.PORTFOLIO_LOCAL_RESUME;return file&&/\.pdf$/i.test(file)?file:null;
}
let cache:{key:string;image:Promise<Buffer>}|undefined;
/** Render the original first page in memory, only in local development.
 * Nothing is copied to public/, traced from a fixed path or written to Git. */
export async function localResumePreview(file:string){
  const info=await stat(file);if(!info.isFile())throw new Error("Missing local PDF");const key=`${file}/${info.mtimeMs}/${info.size}`;
  if(cache?.key!==key){
    const image=execute("pdftoppm",["-f","1","-singlefile","-scale-to","780","-png",file],{encoding:"buffer",timeout:10000,maxBuffer:3*1024*1024}).then(result=>{
      const bytes=result.stdout;if(bytes.subarray(1,4).toString()!=="PNG")throw new Error("PDF preview could not be rendered");return bytes;
    }).catch(error=>{cache=undefined;throw error;});cache={key,image};
  }
  return cache.image;
}
