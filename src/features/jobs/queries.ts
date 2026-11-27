import { requireOwner } from "@/lib/auth";
import type { Database } from "@/lib/supabase/database.types";
export type Application=Database["public"]["Tables"]["applications"]["Row"];
export async function getApplications():Promise<Application[]> {
 const {supabase}=await requireOwner(); const rows:Application[]=[];
 for(let offset=0;;offset+=500){
  const {data,error}=await supabase.from("applications").select("*").order("updated_at",{ascending:false}).order("id").range(offset,offset+499);
  if(error||!data)throw new Error("Applications are temporarily unavailable.");
  rows.push(...data);if(data.length<500)return rows;
 }
}
