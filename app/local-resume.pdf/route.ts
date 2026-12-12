import { readFile, stat } from "node:fs/promises";
import { localResumeAllowed } from "@/lib/contact/resume-policy";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Content-Type":"application/pdf","Cache-Control":"private, no-store","Content-Disposition":"inline; filename=\"Aditi-Jha-resume.pdf\"","X-Content-Type-Options":"nosniff"};
function localFile(request:Request) {
  if(!localResumeAllowed(process.env.NODE_ENV,new URL(request.url).hostname))return null;
  const file=process.env.PORTFOLIO_LOCAL_RESUME;
  return file&&/\.pdf$/i.test(file)?file:null;
}
export async function HEAD(request:Request) {
  const file=localFile(request);
  if(!file)return new Response(null,{status:404});
  try {const info=await stat(file);return new Response(null,{status:info.isFile()?200:404,headers});}catch{return new Response(null,{status:404});}
}
export async function GET(request:Request) {
  const file=localFile(request);
  if(!file)return new Response(null,{status:404});
  try {
    const bytes=await readFile(file);
    if(bytes.subarray(0,5).toString()!=="%PDF-")return new Response(null,{status:404});
    return new Response(new Uint8Array(bytes),{headers});
  }catch{return new Response(null,{status:404});}
}
