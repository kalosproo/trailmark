import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(()=>({claims:vi.fn(),rpc:vi.fn(),signIn:vi.fn(),signOut:vi.fn()}));
vi.mock("@/lib/supabase/server",()=>({createClient:async()=>({auth:{getClaims:mocks.claims,signInWithPassword:mocks.signIn,signOut:mocks.signOut},rpc:mocks.rpc})}));
vi.mock("next/navigation",()=>({redirect:(path:string)=>{throw new Error("REDIRECT:"+path)}}));
import { requireOwner } from "@/lib/auth";
import { signOut } from "@/features/auth/actions";
import { POST } from "@/app/login/session/route";
beforeEach(()=>{vi.clearAllMocks();mocks.claims.mockResolvedValue({data:{claims:{sub:"owner"}},error:null});mocks.rpc.mockResolvedValue({data:true,error:null});mocks.signIn.mockResolvedValue({error:null});mocks.signOut.mockResolvedValue({error:null});});
describe("owner boundary",()=>{
 it("refuses signed-out access without querying ownership",async()=>{mocks.claims.mockResolvedValue({data:null,error:null});await expect(requireOwner()).rejects.toThrow("REDIRECT:/login");expect(mocks.rpc).not.toHaveBeenCalled();});
 it("refuses invalid claims",async()=>{mocks.claims.mockResolvedValue({data:null,error:new Error("expired")});await expect(requireOwner()).rejects.toThrow("REDIRECT:/login");});
 it("refuses an authenticated non-owner",async()=>{mocks.rpc.mockResolvedValue({data:false,error:null});await expect(requireOwner()).rejects.toThrow("REDIRECT:/login?error=access");});
 it("fails closed on ownership service errors",async()=>{mocks.rpc.mockResolvedValue({data:null,error:new Error("offline")});await expect(requireOwner()).rejects.toThrow("Unable to verify");});
 it("accepts a verified owner",async()=>{expect((await requireOwner()).userId).toBe("owner");expect(mocks.rpc).toHaveBeenCalledWith("is_owner");});
 it("signs the owner out locally",async()=>{await expect(signOut()).rejects.toThrow("REDIRECT:/login?status=signed-out");expect(mocks.signOut).toHaveBeenCalledWith({scope:"local"});});
 it("does not execute sign-out for an unverified caller",async()=>{mocks.claims.mockResolvedValue({data:null,error:null});await expect(signOut()).rejects.toThrow("REDIRECT:/login");expect(mocks.signOut).not.toHaveBeenCalled();});
});
function request(email="owner@example.com",origin="http://localhost:3000"){return new Request("http://localhost:3000/login/session",{method:"POST",headers:{origin},body:new URLSearchParams({email,password:"test-only-password"})});}
describe("login route",()=>{
 it("rejects cross-origin requests",async()=>{expect((await POST(request("owner@example.com","https://evil.example"))).status).toBe(403);expect(mocks.signIn).not.toHaveBeenCalled();});
 it("validates credentials before Supabase",async()=>{expect((await POST(request("invalid"))).headers.get("location")).toContain("error=invalid");expect(mocks.signIn).not.toHaveBeenCalled();});
 it("returns a generic error for invalid credentials",async()=>{mocks.signIn.mockResolvedValue({error:new Error("private provider details")});expect((await POST(request())).headers.get("location")).toContain("error=credentials");});
 it("clears a non-owner session",async()=>{mocks.rpc.mockResolvedValue({data:false,error:null});const res=await POST(request());expect(res.headers.get("location")).toContain("error=access");expect(mocks.signOut).toHaveBeenCalledWith({scope:"local"});});
 it("refuses unverified claims after password sign-in",async()=>{mocks.claims.mockResolvedValue({data:null,error:new Error("invalid")});expect((await POST(request())).headers.get("location")).toContain("error=credentials");expect(mocks.rpc).not.toHaveBeenCalled();});
 it("redirects verified owners to app",async()=>{const res=await POST(request());expect(res.status).toBe(303);expect(res.headers.get("location")).toBe("http://localhost:3000/app");});
});
