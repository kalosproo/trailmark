import { requireOwner } from "@/lib/auth";
import { reviewSchema } from "./schema";
import { Feedback } from "./components/coach";
export async function CoachHistory({caseId}:{caseId:string}){
 const {supabase}=await requireOwner();const {data,error}=await supabase.from("ai_reviews").select("id,status,model,result,created_at").eq("case_id",caseId).order("created_at",{ascending:false}).limit(10);
 return <section className="case-editor editor-panel"><h2>Recent coach reviews</h2>{error?<p role="status">Review history is temporarily unavailable. Refresh to retry.</p>:!data?.length?<p>No reviews yet. Your case works without the coach.</p>:data.map(row=>{const result=reviewSchema.safeParse(row.result);return <details key={row.id}><summary>{row.created_at.slice(0,16).replace("T"," ")} UTC · {row.status} · {row.model??"Model not recorded"}</summary>{row.status==="done"&&result.success?<Feedback review={result.data}/>:<p>{row.status==="pending"?"Reserved or interrupted request. This attempt counts toward the daily cap.":"No usable feedback available for this attempt."}</p>}</details>})}</section>;
}
