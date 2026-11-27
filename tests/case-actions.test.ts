import { describe,it,expect,vi } from "vitest";
vi.mock("@/lib/auth",()=>({requireOwner:vi.fn(async()=>{throw new Error("owner required");})}));
vi.mock("next/cache",()=>({revalidatePath:vi.fn()}));
import * as actions from "@/features/cases/actions";
import { requireOwner } from "@/lib/auth";
describe("every case Server Action verifies ownership",()=>{
 for(const [name,action] of Object.entries(actions)){
 it(name,async()=>{vi.mocked(requireOwner).mockClear();await expect(action({})).rejects.toThrow("owner required");expect(requireOwner).toHaveBeenCalledOnce();});
 }
});
