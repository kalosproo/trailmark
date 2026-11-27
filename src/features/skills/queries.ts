import { requireOwner } from "@/lib/auth";
// Page through every row: a long activity history must not silently truncate the streak.
async function allRows<T>(page: (from:number,to:number) => PromiseLike<{data:T[]|null;error:unknown}>) {
  const rows:T[]=[];
  for (let from=0;;from+=500) {
    const {data,error}=await page(from,from+499);
    if(error || !data) throw new Error("Growth data is temporarily unavailable.");
    rows.push(...data);
    if(data.length<500) return rows;
  }
}
export async function getGrowth() {
  const {supabase:db}=await requireOwner();
  const [skills,evidence,milestones,activities,cases,jobs]=await Promise.all([
    allRows((a,b)=>db.from("skills").select("*").order("name").order("id").range(a,b)),
    allRows((a,b)=>db.from("skill_evidence").select("*").order("skill_id").order("case_id").range(a,b)),
    allRows((a,b)=>db.from("milestones").select("*").order("position").order("id").range(a,b)),
    allRows((a,b)=>db.from("activity_logs").select("*").order("happened_on",{ascending:false}).order("id").range(a,b)),
    allRows((a,b)=>db.from("case_studies").select("id,title,status,slug,published_at").order("published_at",{ascending:false,nullsFirst:false}).order("id").range(a,b)),
    allRows((a,b)=>db.from("applications").select("id,company,next_action,next_action_on,stage").order("id").range(a,b)),
  ]);
  return {skills,evidence,milestones,activities,cases,jobs};
}
export type Growth = Awaited<ReturnType<typeof getGrowth>>;
