import { it,expect,vi,beforeEach } from "vitest";
vi.mock("@/lib/auth",()=>({requireOwner:vi.fn()}));
vi.mock("next/cache",()=>({revalidatePath:vi.fn()}));
import { requireOwner } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import * as actions from "@/features/skills/actions";
const state={ok:false,message:""};
const id="11111111-1111-4111-8111-111111111111";
const caseId="22222222-2222-4222-8222-222222222222";
function form(data:Record<string,string>) {const f=new FormData();for(const [key,value] of Object.entries(data))f.set(key,value);return f;}
function database(error:{code:string}|null=null) {
 const query={insert:vi.fn(),update:vi.fn(),upsert:vi.fn(),delete:vi.fn(),eq:vi.fn(),select:vi.fn(),single:vi.fn(),then:vi.fn()};
 for(const name of ["insert","update","upsert","delete","eq","select","single"] as const)query[name].mockReturnValue(query);
 query.then.mockImplementation((resolve:(value:{error:typeof error})=>void)=>resolve({error}));
 const from=vi.fn(()=>query);
 vi.mocked(requireOwner).mockResolvedValue({supabase:{from},userId:id} as unknown as Awaited<ReturnType<typeof requireOwner>>);
 return {query,from};
}
beforeEach(()=>vi.clearAllMocks());
for(const [name,action] of Object.entries(actions))it(`${name} refuses access before validation or writes`,async()=>{
 vi.mocked(requireOwner).mockRejectedValue(new Error("owner required"));
 await expect(action(state,new FormData())).rejects.toThrow("owner required");expect(requireOwner).toHaveBeenCalledOnce();
});
it("creates and edits validated skills, then refreshes both owner views",async()=>{
 const {query}=database();const data={name:"Research",area:"Discovery",level:"3",target_level:"5"};
 expect((await actions.saveSkill(state,form(data))).ok).toBe(true);
 expect(query.insert).toHaveBeenCalledWith({...data,level:3,target_level:5});
 await actions.saveSkill(state,form({...data,id}));expect(query.eq).toHaveBeenCalledWith("id",id);expect(query.single).toHaveBeenCalled();
 expect(revalidatePath).toHaveBeenCalledWith("/app");expect(revalidatePath).toHaveBeenCalledWith("/app/skills");
});
it("rejects invalid values before writing and reports database failures without details",async()=>{
 const {query}=database();expect((await actions.saveSkill(state,form({name:"bad",level:"9"}))).ok).toBe(false);expect(query.insert).not.toHaveBeenCalled();
 database({code:"23505"});expect((await actions.saveSkill(state,form({name:"Name",area:"Area",level:"1",target_level:"3"}))).message).toContain("already exists");
 database({code:"INTERNAL_SECRET"});const result=await actions.logActivity(state,form({happened_on:"2026-01-01",kind:"learn",note:"test",minutes:"10"}));expect(result.ok).toBe(false);expect(result.message).not.toContain("INTERNAL_SECRET");
});
it("links evidence and requires confirmation before unlinking",async()=>{
 const {query}=database();await actions.linkEvidence(state,form({skill_id:id,case_id:caseId,note:"Evidence"}));expect(query.upsert).toHaveBeenCalledWith({skill_id:id,case_id:caseId,note:"Evidence"},{onConflict:"skill_id,case_id"});
 expect((await actions.unlinkEvidence(state,form({skill_id:id,case_id:caseId}))).ok).toBe(false);expect(query.delete).not.toHaveBeenCalled();
 await actions.unlinkEvidence(state,form({skill_id:id,case_id:caseId,confirmed:"yes"}));expect(query.eq).toHaveBeenCalledWith("skill_id",id);expect(query.eq).toHaveBeenCalledWith("case_id",caseId);
});
it("creates milestones, completes and reopens them, and logs activities",async()=>{
 const {query}=database();await actions.saveMilestone(state,form({title:"Interview users",skill_id:id,due_on:"",position:"2"}));expect(query.insert).toHaveBeenCalledWith({title:"Interview users",skill_id:id,due_on:null,position:2});
 await actions.completeMilestone(state,form({id,done:"yes"}));expect(query.update).toHaveBeenCalledWith({done_at:expect.any(String)});
 await actions.completeMilestone(state,form({id,done:"no"}));expect(query.update).toHaveBeenCalledWith({done_at:null});
 await actions.logActivity(state,form({happened_on:"2026-01-01",kind:"learn",note:"Read",minutes:""}));expect(query.insert).toHaveBeenCalledWith({happened_on:"2026-01-01",kind:"learn",note:"Read",minutes:null});
});
