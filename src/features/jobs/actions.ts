"use server";
import { requireOwner } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { applicationSchema,stageSchema } from "./schema";
export type JobResult={ok:boolean;message:string};
async function save(operation:()=>PromiseLike<{error:unknown}>):Promise<JobResult>{
 try{
  const result=await operation();if(result.error)return {ok:false,message:"Could not save this application. Refresh and try again."};
  revalidatePath("/app/jobs");revalidatePath("/app");revalidatePath("/app/interviews");return {ok:true,message:"Saved."};
 }catch(error){return {ok:false,message:error instanceof z.ZodError?error.issues[0]?.message??"Check your input.":"Could not save. Try again."};}
}
export async function saveApplication(_:JobResult,form:FormData){
 const {supabase}=await requireOwner();
 return save(()=>{const {id,...data}=applicationSchema.parse(Object.fromEntries(form));return id?supabase.from("applications").update(data).eq("id",id).select("id").single():supabase.from("applications").insert(data);});
}
export async function moveApplication(input:unknown){
 const {supabase}=await requireOwner();
 return save(()=>{const {id,stage}=stageSchema.parse(input);return supabase.from("applications").update({stage}).eq("id",id).select("id").single();});
}
