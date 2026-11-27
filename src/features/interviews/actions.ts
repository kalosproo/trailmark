"use server";
import { requireOwner } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { questionSchema,practiceSchema } from "./schema";
import { kolkataDate } from "@/features/skills/logic";
export type InterviewResult={ok:boolean;message:string};
async function save(operation:()=>PromiseLike<{error:unknown}>):Promise<InterviewResult>{
 try{const result=await operation();if(result.error)return {ok:false,message:"Could not save. Refresh and try again."};revalidatePath("/app/interviews");return {ok:true,message:"Saved."};}
 catch(error){return {ok:false,message:error instanceof z.ZodError?error.issues[0]?.message??"Check your input.":"Could not save. Try again."};}
}
export async function saveQuestion(_:InterviewResult,form:FormData){
 const {supabase}=await requireOwner();
 return save(()=>{const {id,...data}=questionSchema.parse(Object.fromEntries(form));return id?supabase.from("interview_questions").update(data).eq("id",id).select("id").single():supabase.from("interview_questions").insert(data);});
}
export async function savePractice(input:unknown){
 const {supabase}=await requireOwner();
 return save(()=>{const {id,...data}=practiceSchema.parse(input);return supabase.from("interview_questions").update({...data,last_practised_on:kolkataDate()}).eq("id",id).select("id").single();});
}
