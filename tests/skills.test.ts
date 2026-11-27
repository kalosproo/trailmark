import { describe,it,expect,vi,afterEach } from "vitest";
import { kolkataDate,streak,recommend,needsProof } from "@/features/skills/logic";
import { activitySchema,skillSchema,milestoneSchema,unlinkSchema } from "@/features/skills/schema";
const now=new Date("2026-11-27T18:30:00Z");
afterEach(()=>vi.useRealTimers());
describe("Asia/Kolkata dates and streak",()=>{
 it("changes date exactly at midnight IST, independent of UTC day",()=>{
  expect(kolkataDate(new Date("2026-11-27T18:29:59.999Z"))).toBe("2026-11-27");
  expect(kolkataDate(now)).toBe("2026-11-28");
 });
 it("counts unique consecutive dates ending today or yesterday",()=>{
  expect(streak(["2026-11-28","2026-11-27","2026-11-27","2026-11-26"],now)).toBe(3);
  expect(streak(["2026-11-27","2026-11-26"],now)).toBe(2);
  expect(streak(["2026-11-26"],now)).toBe(0);
  expect(streak([],now)).toBe(0);
 });
 it("ignores future dates and stops at gaps",()=>{
  expect(streak(["2026-11-29","2026-11-28","2026-11-26"],now)).toBe(1);
 });
 it("handles leap days and year boundaries",()=>{
  expect(streak(["2024-03-01","2024-02-29","2024-02-28"],new Date("2024-03-01T00:00:00Z"))).toBe(3);
  expect(streak(["2026-01-01","2025-12-31"],new Date("2026-01-01T00:00:00Z"))).toBe(2);
 });
 it("preserves a streak across midnight, then expires after a full missing day",()=>{
  expect(streak(["2026-11-27"],new Date("2026-11-27T18:29:59Z"))).toBe(1);
  expect(streak(["2026-11-27"],now)).toBe(1);
  expect(streak(["2026-11-27"],new Date("2026-11-28T18:30:00Z"))).toBe(0);
 });
});
const skills=[{id:"s",name:"Research",level:1,target_level:4}];
const milestones=[{id:"m",title:"Test a hypothesis",due_on:"2026-11-27",done_at:null}];
const jobs=[{id:"j",company:"Example",next_action:"Follow up",next_action_on:"2026-11-27",stage:"applied"}];
describe("Today recommendation",()=>{
 it("prioritizes jobs, then milestones, then the largest skill gap",()=>{
  expect(recommend(skills,milestones,jobs,now).kind).toBe("job");
  expect(recommend(skills,milestones,[],now).kind).toBe("milestone");
  expect(recommend([...skills,{id:"s2",name:"Strategy",level:0,target_level:5}],[],[],now).title).toBe("Practise Strategy");
 });
 it("treats a due date as overdue only after midnight IST",()=>{
  expect(recommend(skills,milestones,jobs,new Date("2026-11-27T18:29:59Z")).kind).toBe("skill");
  expect(recommend(skills,milestones,jobs,now).kind).toBe("job");
 });
 it("ignores closed jobs, blank actions and completed or undated milestones",()=>{
  for(const stage of ["rejected","offer","withdrawn"]) expect(recommend(skills,[],[{...jobs[0],stage}],now).kind).toBe("skill");
  expect(recommend(skills,[{...milestones[0],done_at:now.toISOString()},{...milestones[0],due_on:null}],[{...jobs[0],next_action:" "}],now).kind).toBe("skill");
 });
 it("breaks ties deterministically and chooses the oldest overdue item",()=>{
  expect(recommend([],[],[jobs[0],{...jobs[0],id:"older",company:"Oldest",next_action_on:"2026-11-20"}],now).title).toContain("Oldest");
  expect(recommend([...skills,{...skills[0],id:"a",name:"Analysis"}],[],[],now).title).toBe("Practise Analysis");
 });
 it("has an honest empty state when no target has a gap",()=>{
  expect(recommend([{...skills[0],level:5}],[],[],now).kind).toBe("empty");
 });
});
it("needs proof only for level 3 or higher with no evidence",()=>{
 expect(needsProof(2,0)).toBe(false);expect(needsProof(3,0)).toBe(true);expect(needsProof(5,1)).toBe(false);
});
it("validates dates, levels, minutes and removal confirmation on the server",()=>{
 vi.useFakeTimers();vi.setSystemTime(now);
 const activity={happened_on:"2026-11-28",kind:"learn",note:"",minutes:""};
 expect(activitySchema.parse(activity).minutes).toBeNull();
 for(const invalid of [{happened_on:"2026-11-29"},{happened_on:"2026-02-30"},{minutes:"0"},{minutes:"1441"},{kind:"other"}]) expect(activitySchema.safeParse({...activity,...invalid}).success).toBe(false);
 expect(skillSchema.safeParse({name:" ",area:"PM",level:3,target_level:5}).success).toBe(false);
 expect(skillSchema.safeParse({name:"Research",area:"PM",level:6,target_level:5}).success).toBe(false);
 expect(milestoneSchema.safeParse({title:"Test",skill_id:"",due_on:"2026-02-30",position:0}).success).toBe(false);
 expect(unlinkSchema.safeParse({skill_id:"11111111-1111-4111-8111-111111111111",case_id:"22222222-2222-4222-8222-222222222222"}).success).toBe(false);
});
