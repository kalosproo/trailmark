"use server";
import { requireOwner } from "@/lib/auth";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { runReview } from "./service";
import { CoachError } from "./gemini";
export async function reviewCase(input:unknown){
 const {supabase}=await requireOwner();
 try{const result=await runReview(supabase,input,{key:process.env.GEMINI_API_KEY,model:process.env.GEMINI_MODEL});revalidatePath("/app/cases");return {ok:true as const,result};}
 catch(error){return {ok:false as const,message:error instanceof CoachError?error.message:error instanceof z.ZodError?"Check the review input and its 12,000-character limit.":"Review failed. Please try later."};}
}
