import { getPublicDownload } from "@/features/portfolio/queries";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"private, no-store, max-age=0","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff"};
export async function GET(_request:Request,{params}:{params:Promise<{slug:string;id:string}>}){
  try{
    const {slug,id}=await params;const url=await getPublicDownload(slug,id);
    if(!url)return new Response("This file is not available.",{status:404,headers});
    return new Response(null,{status:303,headers:{...headers,Location:url}});
  }catch{return new Response("This file is temporarily unavailable. Please go back and try again.",{status:503,headers:{...headers,"Retry-After":"30"}});}
}
