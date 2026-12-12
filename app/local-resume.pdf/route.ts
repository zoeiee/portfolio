import { readFile, stat } from "node:fs/promises";
import { localResumeFile } from "@/lib/contact/local-resume";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Content-Type":"application/pdf","Cache-Control":"private, no-store","Content-Disposition":"inline; filename=\"Aditi-Jha-resume.pdf\"","X-Content-Type-Options":"nosniff"};
export async function HEAD(request:Request) {
  const file=localResumeFile(request);
  if(!file)return new Response(null,{status:404});
  try {const info=await stat(file);return new Response(null,{status:info.isFile()?200:404,headers});}catch{return new Response(null,{status:404});}
}
export async function GET(request:Request) {
  const file=localResumeFile(request);
  if(!file)return new Response(null,{status:404});
  try {
    const bytes=await readFile(file);
    if(bytes.subarray(0,5).toString()!=="%PDF-")return new Response(null,{status:404});
    return new Response(new Uint8Array(bytes),{headers});
  }catch{return new Response(null,{status:404});}
}
