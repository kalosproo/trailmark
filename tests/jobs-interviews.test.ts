import { it,expect,vi,beforeEach,afterEach } from "vitest";
import { applicationSchema,stageSchema } from "@/features/jobs/schema";
import { questionSchema,practiceSchema } from "@/features/interviews/schema";
vi.mock("@/lib/auth",()=>({requireOwner:vi.fn()}));
vi.mock("next/cache",()=>({revalidatePath:vi.fn()}));
import { requireOwner } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { saveApplication,moveApplication,deleteApplication } from "@/features/jobs/actions";
import { saveQuestion,savePractice } from "@/features/interviews/actions";
import { recommend } from "@/features/skills/logic";
const id="11111111-1111-4111-8111-111111111111";
const job={company:"Example",role:"PM",stage:"saved",url:"",applied_on:"",next_action:"",next_action_on:"",notes:"private"};
const question={application_id:"",category:"product_sense",question:"Why this product?",answer:"",confidence:"1"};
const state={ok:false,message:""};
function form(data:Record<string,string>){const f=new FormData();for(const [k,v] of Object.entries(data))f.set(k,v);return f;}
function db(error:unknown=null){
 const q={delete:vi.fn(),insert:vi.fn(),update:vi.fn(),eq:vi.fn(),select:vi.fn(),single:vi.fn(),then:vi.fn()};
 for(const name of ["delete","insert","update","eq","select","single"] as const)q[name].mockReturnValue(q);
 q.then.mockImplementation((resolve:(v:{error:unknown})=>void)=>resolve({error}));
 vi.mocked(requireOwner).mockResolvedValue({supabase:{from:vi.fn(()=>q)},userId:id} as unknown as Awaited<ReturnType<typeof requireOwner>>);return q;
}
beforeEach(()=>vi.clearAllMocks());afterEach(()=>vi.useRealTimers());
it("validates application fields, HTTPS links, dates and stages",()=>{
 expect(applicationSchema.parse(job).url).toBeNull();
 for(const changes of [{company:" "},{url:"javascript:alert(1)"},{url:"http://example.com"},{url:"https://user:pass@example.com"},{next_action_on:"2026-02-30"},{next_action_on:"2026-11-01"},{stage:"unknown"}])expect(applicationSchema.safeParse({...job,...changes}).success).toBe(false);
 expect(applicationSchema.safeParse({...job,next_action:"Follow up",next_action_on:"2026-11-01",url:"https://example.com/job"}).success).toBe(true);
 expect(stageSchema.safeParse({id:"invalid",stage:"applied"}).success).toBe(false);
});
it("validates interview categories, confidence and nonempty practice answers",()=>{
 expect(questionSchema.parse(question).application_id).toBeNull();
 for(const changes of [{category:"unknown"},{confidence:"0"},{confidence:"6"},{confidence:"1.5"},{question:" "},{application_id:"bad"}])expect(questionSchema.safeParse({...question,...changes}).success).toBe(false);
 expect(practiceSchema.safeParse({id,answer:" ",confidence:3}).success).toBe(false);
});
for(const [name,run] of Object.entries({deleteApplication:()=>deleteApplication({id,confirmed:true}),saveApplication:()=>saveApplication(state,form(job)),moveApplication:()=>moveApplication({id,stage:"applied"}),saveQuestion:()=>saveQuestion(state,form(question)),savePractice:()=>savePractice({id,answer:"Answer",confidence:3})}))it(`${name} guards ownership`,async()=>{vi.mocked(requireOwner).mockRejectedValue(new Error("owner required"));await expect(run()).rejects.toThrow("owner required");expect(requireOwner).toHaveBeenCalledOnce();});
it("creates and edits applications and revalidates Today",async()=>{
 const q=db();expect((await saveApplication(state,form(job))).ok).toBe(true);expect(q.insert).toHaveBeenCalledWith({...job,url:null,applied_on:null,next_action_on:null});
 await saveApplication(state,form({...job,id}));expect(q.eq).toHaveBeenCalledWith("id",id);expect(q.single).toHaveBeenCalled();expect(revalidatePath).toHaveBeenCalledWith("/app");
});
it("stage changes update only stage and reject forged stage names",async()=>{
 const q=db();expect((await moveApplication({id,stage:"interview"})).ok).toBe(true);expect(q.update).toHaveBeenCalledWith({stage:"interview"});
 q.update.mockClear();expect((await moveApplication({id,stage:"admin"})).ok).toBe(false);expect(q.update).not.toHaveBeenCalled();
});
it("creates and edits questions without marking them practised",async()=>{
 const q=db();await saveQuestion(state,form(question));expect(q.insert).toHaveBeenCalledWith({...question,application_id:null,confidence:1});
 await saveQuestion(state,form({...question,id}));expect(q.update).toHaveBeenCalledWith({...question,application_id:null,confidence:1});
});
it("practice records the server's IST date at midnight and validates before writes",async()=>{
 vi.useFakeTimers();vi.setSystemTime(new Date("2026-11-27T18:30:00Z"));const q=db();
 expect((await savePractice({id,answer:"My answer",confidence:4,last_practised_on:"2000-01-01"})).ok).toBe(true);
 expect(q.update).toHaveBeenCalledWith({answer:"My answer",confidence:4,last_practised_on:"2026-11-28"});
 q.update.mockClear();expect((await savePractice({id,answer:"",confidence:4})).ok).toBe(false);expect(q.update).not.toHaveBeenCalled();
});
it("reports save failures without leaking database details",async()=>{
 db({message:"SECRET_INTERNAL"});expect(await moveApplication({id,stage:"applied"})).toEqual({ok:false,message:expect.not.stringContaining("SECRET_INTERNAL")});
 expect((await savePractice({id,answer:"answer",confidence:3})).ok).toBe(false);
});
it("Today links overdue job recommendations to editable applications",()=>{
 expect(recommend([],[],[{id,company:"Example",next_action:"Follow up",next_action_on:"2026-01-01",stage:"applied"}],new Date("2026-11-27T00:00:00Z")).href).toBe(`/app/jobs#application-${id}`);
});

it("deletes only the confirmed application and refreshes dependent views",async()=>{
 const q=db();expect((await deleteApplication({id,confirmed:true})).ok).toBe(true);
 expect(q.delete).toHaveBeenCalledOnce();expect(q.eq).toHaveBeenCalledWith("id",id);expect(q.single).toHaveBeenCalled();
 for(const path of ["/app/jobs","/app","/app/interviews"])expect(revalidatePath).toHaveBeenCalledWith(path);
});
it("rejects unconfirmed or invalid deletions before writing",async()=>{
 const q=db();
 for(const input of [{id},{id,confirmed:false},{id:"bad",confirmed:true}])expect((await deleteApplication(input)).ok).toBe(false);
 expect(q.delete).not.toHaveBeenCalled();
});
it("reports deletion failures without success or internal details",async()=>{
 db({message:"SECRET_INTERNAL"});const result=await deleteApplication({id,confirmed:true});
 expect(result.ok).toBe(false);expect(result.message).not.toContain("SECRET_INTERNAL");expect(revalidatePath).not.toHaveBeenCalled();
});
