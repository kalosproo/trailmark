import { requireOwner } from "@/lib/auth";
import { exportOwnerData } from "@/features/settings/export";
export async function GET(){
 const {supabase}=await requireOwner();
 try{return Response.json(await exportOwnerData(supabase),{headers:{"Content-Disposition":'attachment; filename="trailmark-export.json"',"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});}
 catch{return Response.json({error:"Export unavailable. Please retry."},{status:503,headers:{"Cache-Control":"private, no-store"}});}
}
