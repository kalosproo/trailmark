import { requireOwner } from "@/lib/auth";
import { idSchema } from "./schema";
import { notFound } from "next/navigation";
export async function listCases(){
 const {supabase}=await requireOwner();
 const {data,error}=await supabase.from("case_studies").select("id,title,kind,status,summary,updated_at").order("updated_at",{ascending:false});
 if(error) throw new Error("Could not load case studies.");return data;
}
export async function getCase(id:string){
 const {supabase}=await requireOwner();
 if(!idSchema.safeParse(id).success) notFound();
 const [record,notes,assets]=await Promise.all([
 supabase.from("case_studies").select("*").eq("id",id).maybeSingle(),
 supabase.from("case_notes").select("body").eq("case_id",id).maybeSingle(),
 supabase.from("case_assets").select("*").eq("case_id",id).order("created_at"),
 ]);
 if(record.error||notes.error||assets.error) throw new Error("Could not load this case.");
 if(!record.data) notFound();
 return {record:record.data,notes:notes.data?.body??"",assets:assets.data??[]};
}
