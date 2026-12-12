import { localResumeFile, localResumePreview } from "@/lib/contact/local-resume";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(request:Request){
  const file=localResumeFile(request);if(!file)return new Response(null,{status:404});
  try{return new Response(new Uint8Array(await localResumePreview(file)),{headers:{"Content-Type":"image/png","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});}catch{return new Response(null,{status:404});}
}
