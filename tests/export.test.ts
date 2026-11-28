import { it,expect,vi } from "vitest";
import { exportOwnerData,exportTables } from "@/features/settings/export";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
vi.mock("@/lib/auth",()=>({requireOwner:vi.fn()}));
import { requireOwner } from "@/lib/auth";
import { GET } from "@/app/(workspace)/app/settings/export/route";
function database(fail=false){const from=vi.fn((table:string)=>{const q={select:()=>q,order:()=>q,range:async(offset:number)=>({data:fail?null:table==='activity_logs'?Array.from({length:offset===0?500:1},()=>({id:'row'})):[],error:fail?{message:'SECRET'}:null})};return q;});return {from,client:{from} as unknown as SupabaseClient<Database>};}
it("exports every owner table beyond a single page",async()=>{const {client,from}=database();const data=await exportOwnerData(client);expect(Object.keys(data.tables)).toEqual([...exportTables]);expect(data.tables.activity_logs).toHaveLength(501);expect(from).toHaveBeenCalledTimes(13);});
it("does not create a partial export on failure",async()=>{await expect(exportOwnerData(database(true).client)).rejects.toThrow('No partial');});
it("export requires owner authentication",async()=>{vi.mocked(requireOwner).mockRejectedValue(new Error('owner required'));await expect(GET()).rejects.toThrow('owner required');});
it("export has private headers and safe failure responses",async()=>{vi.mocked(requireOwner).mockResolvedValue({supabase:database().client,userId:'owner'});const response=await GET();expect(response.headers.get('cache-control')).toContain('no-store');expect(response.headers.get('content-disposition')).toContain('attachment');vi.mocked(requireOwner).mockResolvedValue({supabase:database(true).client,userId:'owner'});const failed=await GET();expect(failed.status).toBe(503);expect(await failed.text()).not.toContain('SECRET');});
