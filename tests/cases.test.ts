import { describe,it,expect,vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { assetSchema,saveSchema,uploadSchema,emptySections } from "@/features/cases/schema";
import { SaveQueue } from "@/features/cases/autosave";
import { createCaseRecord,saveCaseRecord,publishCaseRecord,registerAssetRecord,deleteCaseRecord,deleteAssetRecord,setAssetVisibility,signedAssetUrl } from "@/features/cases/service";
const id="11111111-1111-4111-8111-111111111111";
const fileId="22222222-2222-4222-8222-222222222222";
const upload={case_id:id,file_name:"proof.png",mime_type:"image/png",size_bytes:100,storage_path:id+"/"+fileId+".png"};
const values={id,title:"A considered decision",slug:"decision",kind:"case_study",summary:"",sections:emptySections,notes:"private thought",updated_at:"revision-1"};
type Reply={data?:unknown;error?:unknown};
function database(replies:Reply[]=[],storageReplies:Reply[]=[]){
 const events:{method:string;args:unknown[]}[]=[];
 const query:Record<string,unknown>={};
 for(const method of ["select","insert","update","upsert","delete","eq","order","single","maybeSingle"])query[method]=(...args:unknown[])=>{events.push({method,args});return query;};
 query.then=(resolve:(value:Reply)=>unknown)=>resolve(replies.shift()??{data:null,error:null});
 const storage:Record<string,unknown>={};
 for(const method of ["info","remove","list","createSignedUrl"])storage[method]=vi.fn(async(...args:unknown[])=>{events.push({method,args});return storageReplies.shift()??{data:[],error:null};});
 const client={from:(table:string)=>{events.push({method:"from",args:[table]});return query;},storage:{from:()=>storage}};
 // The test double intentionally implements only the query/storage methods these operations use.
 return {db:client as unknown as SupabaseClient<Database>,events};
}
describe("case validation",()=>{
 it("rejects unsafe slugs and oversized notes",()=>{expect(saveSchema.safeParse({...values,slug:"<script>"}).success).toBe(false);expect(saveSchema.safeParse({...values,notes:"x".repeat(30001)}).success).toBe(false);});
 it("allows the maximum file size and rejects unsupported files",()=>{expect(uploadSchema.safeParse({...upload,size_bytes:10485760}).success).toBe(true);for(const change of [{size_bytes:10485761},{size_bytes:0},{mime_type:"image/svg+xml"}])expect(uploadSchema.safeParse({...upload,...change}).success).toBe(false);});
 it("binds upload paths to case, UUID and MIME extension",()=>{expect(assetSchema.safeParse(upload).success).toBe(true);for(const storage_path of ["../escape.png",fileId+"/"+fileId+".png",id+"/"+fileId+".pdf"])expect(assetSchema.safeParse({...upload,storage_path}).success).toBe(false);});
});
describe("case persistence",()=>{
 it("creates a private draft without inventing a published status",async()=>{const {db,events}=database([{data:{id},error:null}]);expect(await createCaseRecord(db,{title:"My question",kind:"prd"})).toBe(id);expect(events.find(e=>e.method==="insert")?.args[0]).not.toHaveProperty("status");});
 it("keeps notes out of published columns and uses optimistic revision",async()=>{const {db,events}=database([{data:{updated_at:"revision-2"},error:null},{error:null}]);expect(await saveCaseRecord(db,values)).toEqual({updated_at:"revision-2",notesSaved:true});expect(events.find(e=>e.method==="update")?.args[0]).not.toHaveProperty("notes");expect(events).toContainEqual({method:"eq",args:["updated_at","revision-1"]});expect(events).toContainEqual({method:"upsert",args:[{case_id:id,body:"private thought"}]});});
 it("reports partial notes failure with the new revision for retry",async()=>{const {db}=database([{data:{updated_at:"revision-2"},error:null},{error:{message:"offline"}}]);expect(await saveCaseRecord(db,values)).toEqual({updated_at:"revision-2",notesSaved:false});});
 it("does not overwrite notes when the case revision conflicts",async()=>{const {db,events}=database([{data:null,error:null}]);await expect(saveCaseRecord(db,values)).rejects.toThrow("another tab");expect(events.some(e=>e.method==="upsert")).toBe(false);});
 it("requires publication confirmation",async()=>{await expect(publishCaseRecord(database().db,{id,published:true})).rejects.toThrow();});
 it("publishes only via the explicit status operation",async()=>{const {db,events}=database([{data:{...values,published_at:null},error:null},{data:{status:"published",updated_at:"r2"},error:null}]);await publishCaseRecord(db,{id,published:true,confirmed:true});expect(events.find(e=>e.method==="update")?.args[0]).toMatchObject({status:"published"});});
 it("unpublishes without deleting case data",async()=>{const {db,events}=database([{data:{...values},error:null},{data:{status:"draft",updated_at:"r3"},error:null}]);await publishCaseRecord(db,{id,published:false,confirmed:true});expect(events).toContainEqual({method:"update",args:[{status:"draft",published_at:null}]});});
});
describe("files",()=>{
 it("removes the uploaded object when record insertion fails",async()=>{const {db,events}=database([{data:null,error:null},{error:{message:"failed"}}],[{data:{size:100,contentType:"image/png"},error:null},{error:null}]);await expect(registerAssetRecord(db,upload)).rejects.toThrow("upload was removed");expect(events).toContainEqual({method:"remove",args:[[upload.storage_path]]});});
 it("reports cleanup failure instead of claiming success",async()=>{const {db}=database([{data:null,error:null},{error:{}}],[{data:{size:100,contentType:"image/png"},error:null},{error:{}}]);await expect(registerAssetRecord(db,upload)).rejects.toThrow("cleanup failed");});
 it("does not delete an already registered file on retry",async()=>{const {db,events}=database([{data:{id:fileId,...upload},error:null}]);await expect(registerAssetRecord(db,upload)).resolves.toMatchObject({id:fileId});expect(events.some(e=>e.method==="remove")).toBe(false);});
 it("verifies actual Storage size and type before recording",async()=>{const {db,events}=database([{data:null,error:null}],[{data:{size:999,contentType:"image/png"},error:null},{error:null}]);await expect(registerAssetRecord(db,upload)).rejects.toThrow("verification failed");expect(events.some(e=>e.method==="insert")).toBe(false);});
 it("sets file visibility independently of the case",async()=>{const {db,events}=database([{data:{id:fileId},error:null}]);await setAssetVisibility(db,{id:fileId,is_public:false});expect(events).toContainEqual({method:"update",args:[{is_public:false}]});});
 it("issues a 60-second signed download URL",async()=>{const {db,events}=database([{data:{storage_path:upload.storage_path},error:null}],[{data:{signedUrl:"https://example.com/file"},error:null}]);await signedAssetUrl(db,fileId);expect(events).toContainEqual({method:"createSignedUrl",args:[upload.storage_path,60,{download:true}]});});
 it("retains file records if Storage removal fails",async()=>{const {db,events}=database([{data:{storage_path:upload.storage_path},error:null}],[{error:{}}]);await expect(deleteAssetRecord(db,{id:fileId,confirmed:true})).rejects.toThrow("record was kept");expect(events.some(e=>e.method==="delete")).toBe(false);});
 it("removes Storage before deleting a case",async()=>{const {db,events}=database([{data:{id},error:null},{error:null}],[{data:[{id:fileId,name:fileId+".png"}],error:null},{error:null},{data:[],error:null}]);await deleteCaseRecord(db,{id,confirmed:true});expect(events.findIndex(e=>e.method==="remove")).toBeLessThan(events.findIndex(e=>e.method==="delete"));});
 it("keeps the case when Storage cleanup fails",async()=>{const {db,events}=database([{data:{id},error:null}],[{data:[{id:fileId,name:fileId+".png"}],error:null},{error:{}}]);await expect(deleteCaseRecord(db,{id,confirmed:true})).rejects.toThrow("case was kept");expect(events.some(e=>e.method==="delete")).toBe(false);});
 it("requires delete confirmation before touching the database",async()=>{const {db,events}=database();await expect(deleteCaseRecord(db,{id,confirmed:false})).rejects.toThrow();expect(events).toEqual([]);});
});
describe("autosave queue",()=>{
 it("serializes saves and coalesces edits while a save is running",async()=>{
 let release:()=>void=()=>{};const gate=new Promise<void>(resolve=>{release=resolve;});const seen:number[]=[];
 const queue=new SaveQueue<number>(async value=>{seen.push(value);if(value===1)await gate;return true;});
 queue.enqueue(1);const flush=queue.flush();queue.enqueue(2);queue.enqueue(3);release();await flush;expect(seen).toEqual([1,3]);
 });
 it("retains failed changes for explicit retry",async()=>{const save=vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);const queue=new SaveQueue<number>(save);queue.enqueue(1);expect(await queue.flush()).toBe(false);expect(await queue.flush()).toBe(true);expect(save).toHaveBeenCalledTimes(2);});
});
