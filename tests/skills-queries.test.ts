import { it,expect,vi } from "vitest";
vi.mock("@/lib/auth",()=>({requireOwner:vi.fn()}));
import { requireOwner } from "@/lib/auth";
import { getGrowth } from "@/features/skills/queries";
it("reads beyond the first database page so streak history is complete",async()=>{
 const ranges:number[]=[];
 const from=vi.fn((table:string)=>{const q={select:()=>q,order:()=>q,range:(a:number)=>{if(table==="activity_logs")ranges.push(a);return Promise.resolve({data:table==="activity_logs"?Array.from({length:a===0?500:1},()=>({happened_on:"2026-01-01"})):[],error:null});}};return q;});
 vi.mocked(requireOwner).mockResolvedValue({supabase:{from},userId:"owner"} as unknown as Awaited<ReturnType<typeof requireOwner>>);
 expect((await getGrowth()).activities).toHaveLength(501);expect(ranges).toEqual([0,500]);
});
it("propagates data outages rather than showing misleading empty data",async()=>{
 const from=vi.fn(()=>{const q={select:()=>q,order:()=>q,range:()=>Promise.resolve({data:null,error:{message:"secret"}})};return q;});
 vi.mocked(requireOwner).mockResolvedValue({supabase:{from},userId:"owner"} as unknown as Awaited<ReturnType<typeof requireOwner>>);
 await expect(getGrowth()).rejects.toThrow("Growth data is temporarily unavailable.");
});
