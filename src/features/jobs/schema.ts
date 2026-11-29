import { z } from "zod";
export const stages = ["saved", "applied", "assessment", "interview", "offer", "rejected", "withdrawn"] as const;
export const stageLabels: Record<(typeof stages)[number], string> = {saved:"Saved",applied:"Applied",assessment:"Assessment",interview:"Interview",offer:"Offer",rejected:"Rejected",withdrawn:"Withdrawn"};
export const nullableDate = z.union([z.iso.date(), z.literal("")]).transform(v=>v||null);
const httpsUrl = z.url().max(2000).refine(value=>{try{const url=new URL(value);return url.protocol==="https:"&&!url.username&&!url.password;}catch{return false;}},"Use an HTTPS URL without embedded credentials.");
export const applicationSchema = z.object({
 id:z.union([z.uuid(),z.literal("")]).optional(),
 company:z.string().trim().min(1).max(150), role:z.string().trim().min(1).max(150),
 url:z.union([httpsUrl,z.literal("")]).transform(v=>v||null), stage:z.enum(stages),
 applied_on:nullableDate,next_action:z.string().trim().max(300),next_action_on:nullableDate,notes:z.string().trim().max(10000),
}).refine(v=>!v.next_action_on||!!v.next_action,"Describe the next action when setting its date.");
export const stageSchema=z.object({id:z.uuid(),stage:z.enum(stages)});


export const deleteApplicationSchema=z.object({id:z.uuid(),confirmed:z.literal(true)});
