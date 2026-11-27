import { requireOwner } from "@/lib/auth";
import type { Database } from "@/lib/supabase/database.types";
export type Question=Database["public"]["Tables"]["interview_questions"]["Row"];
export async function getQuestions():Promise<Question[]>{
 const {supabase}=await requireOwner();const rows:Question[]=[];
 for(let offset=0;;offset+=500){
  const {data,error}=await supabase.from("interview_questions").select("*").order("confidence").order("id").range(offset,offset+499);
  if(error||!data)throw new Error("Interview questions are temporarily unavailable.");
  rows.push(...data);if(data.length<500)return rows;
 }
}
