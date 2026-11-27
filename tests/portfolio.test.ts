import { beforeEach,describe,it,expect,vi } from "vitest";
const state=vi.hoisted(()=>({responses:[] as {data:unknown;error:unknown}[],calls:[] as {method:string;args:unknown[]}[],sign:vi.fn()}));
vi.mock("@/lib/supabase/public",()=>({createPublicClient:()=>{
 const chain:Record<string,unknown>={};
 for(const method of ["select","eq","order","limit","maybeSingle"])chain[method]=(...args:unknown[])=>{state.calls.push({method,args});return chain;};
 chain.then=(resolve:(value:unknown)=>unknown)=>resolve(state.responses.shift()??{data:null,error:null});
 return {from:(table:string)=>{state.calls.push({method:"from",args:[table]});return chain;},storage:{from:()=>({createSignedUrl:state.sign})}};
}}));
import {getPublishedCases,getPublishedCase,getPublicAssets,getPublicDownload} from "@/features/portfolio/queries";
import {profileLinks,readableSections} from "@/features/portfolio/content";
import {GET} from "@/app/(public)/work/[slug]/files/[id]/route";
const id="33333333-3333-4333-8333-333333333333";
beforeEach(()=>{state.responses=[];state.calls=[];state.sign.mockReset();});
describe("anonymous portfolio reads",()=>{
 it("selects only public fields, published rows and three newest cases",async()=>{
 state.responses.push({data:[],error:null});await getPublishedCases(3);
 expect(state.calls).toContainEqual({method:"eq",args:["status","published"]});
 expect(state.calls).toContainEqual({method:"limit",args:[3]});
 expect(state.calls).toContainEqual({method:"order",args:["published_at",{ascending:false,nullsFirst:false}]});
 expect(state.calls.some(c=>c.args.includes("case_notes"))).toBe(false);
 });
 it("returns not found for a hidden draft",async()=>{state.responses.push({data:null,error:null});expect(await getPublishedCase("draft")).toBeNull();expect(state.calls).toContainEqual({method:"eq",args:["status","published"]});});
 it("rejects invalid slugs before querying",async()=>{expect(await getPublishedCase("../private")).toBeNull();expect(state.calls).toHaveLength(0);});
 it("requests only public assets without storage paths",async()=>{state.responses.push({data:[],error:null});await getPublicAssets(id);expect(state.calls).toContainEqual({method:"eq",args:["is_public",true]});expect(state.calls).toContainEqual({method:"select",args:["id,file_name,mime_type,size_bytes"]});});
 it("fails closed when the database is unavailable",async()=>{state.responses.push({data:null,error:{message:"secret internal error"}});await expect(getPublishedCases()).rejects.toThrow("temporarily unavailable");});
 it("never signs a file belonging to an unpublished case",async()=>{state.responses.push({data:null,error:null});expect(await getPublicDownload("draft",id)).toBeNull();expect(state.sign).not.toHaveBeenCalled();});
 it("never signs private files",async()=>{state.responses.push({data:{id},error:null},{data:null,error:null});expect(await getPublicDownload("published",id)).toBeNull();expect(state.sign).not.toHaveBeenCalled();});
 it("checks case ownership of the public asset and signs for 60 seconds",async()=>{
 state.responses.push({data:{id},error:null},{data:{storage_path:"case/file.pdf",file_name:"Evidence.pdf"},error:null});
 state.sign.mockResolvedValue({data:{signedUrl:"https://example.com/file"},error:null});
 expect(await getPublicDownload("published",id)).toBe("https://example.com/file");
 expect(state.calls).toContainEqual({method:"eq",args:["case_id",id]});
 expect(state.sign).toHaveBeenCalledWith("case/file.pdf",60,{download:"Evidence.pdf"});
 });
 it("does not cache a file denial",async()=>{
 state.responses.push({data:null,error:null});
 const response=await GET(new Request("http://localhost/work/draft/files/"+id),{params:Promise.resolve({slug:"draft",id})});
 expect(response.status).toBe(404);expect(response.headers.get("cache-control")).toContain("no-store");
 });
 it("returns friendly retryable file errors without internal details",async()=>{
 state.responses.push({data:null,error:{message:"database password"}});
 const response=await GET(new Request("http://localhost/"),{params:Promise.resolve({slug:"case",id})});
 expect(response.status).toBe(503);expect(await response.text()).not.toContain("password");
 });
});
describe("public content",()=>{
 it("only accepts HTTPS profile links without embedded credentials",()=>{
 expect(profileLinks([{label:"Safe",url:"https://example.com"},{label:"Unsafe",url:"javascript:alert(1)"},{label:"HTTP",url:"http://example.com"},{label:"Credentials",url:"https://user:pass@example.com"}])).toEqual([{label:"Safe",url:"https://example.com"}]);
 });
 it("whitelists named text sections and omits unknown/private fields",()=>{expect(readableSections({problem:"A problem",notes:"secret",metrics:42,decision:""})).toEqual([{id:"problem",title:"Problem",text:"A problem"}]);});
});
