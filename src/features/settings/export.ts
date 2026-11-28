import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
export const exportTables=["app_owner","profile","case_studies","case_notes","case_assets","skills","skill_evidence","milestones","activity_logs","applications","interview_questions","ai_reviews"] as const;
export async function exportOwnerData(db:SupabaseClient<Database>){
 const tables:Record<string,unknown[]>={};
 for(const table of exportTables){
  const rows:unknown[]=[];
  for(let offset=0;;offset+=500){
   let query=db.from(table).select("*");
   if(table==="app_owner"||table==="profile")query=query.order("singleton");
   else if(table==="case_notes")query=query.order("case_id");
   else if(table==="skill_evidence")query=query.order("skill_id").order("case_id");
   else query=query.order("id");
   const {data,error}=await query.range(offset,offset+499);
   if(error||!data)throw new Error("Export could not complete. No partial download was created.");
   rows.push(...data);if(data.length<500)break;
  }
  tables[table]=rows;
 }
 return {format:"trailmark-owner-export",version:1,exported_at:new Date().toISOString(),notes:"Contains private data. Files and Auth credentials are not included. Avoid editing during export; tables are read sequentially, not as a database snapshot.",tables};
}
