import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { requestSchema } from "./schema";
import { CoachError,generateReview } from "./gemini";
export async function runReview(db:SupabaseClient<Database>,input:unknown,config:{key?:string;model?:string},generate=generateReview){
 const request=requestSchema.parse(input);
 if(!config.key||!config.model)throw new CoachError("Coach is not configured. Your case editor remains available.");
 if(!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,120}$/.test(config.model))throw new CoachError("Check GEMINI_MODEL configuration.");
 const record=await db.from("case_studies").select("id").eq("id",request.caseId).single();
 if(record.error)throw new CoachError("This case is unavailable. Refresh before reviewing.");
 const reservation=await db.rpc("reserve_ai_review",{p_case:request.caseId});
 if(reservation.error||!reservation.data)throw new CoachError(reservation.error?.message.includes("daily AI limit")?"Daily limit reached: 10 attempts per Asia/Kolkata day. Try tomorrow.":"Could not reserve a review. Try later.");
 let result;
 try{result=await generate(request.payload,config.key,config.model);}
 catch(error){const failed=await db.rpc("finish_ai_review",{p_id:reservation.data,p_status:"failed",p_model:config.model,p_result:null});if(failed.error)throw new CoachError("Review failed and its status could not be updated. The reserved attempt still counts today.");throw error;}
 const finished=await db.rpc("finish_ai_review",{p_id:reservation.data,p_status:"done",p_model:config.model,p_result:result});
 if(finished.error)throw new CoachError("Feedback could not be saved. The reserved attempt still counts today. Refresh history before retrying.");
 return result;
}
