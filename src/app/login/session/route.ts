import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { loginSchema } from "@/features/auth/schema";
export async function POST(request:Request) {
 const url = new URL(request.url);
 if (request.headers.get("origin") !== url.origin) return new Response("Forbidden",{status:403});
 const fail = (reason:string) => NextResponse.redirect(new URL("/login?error="+reason,url),303);
 if (Number(request.headers.get("content-length") ?? 0) > 8192) return fail("invalid");
 let form:FormData;
 try { form = await request.formData(); } catch { return fail("invalid"); }
 const parsed = loginSchema.safeParse({email:form.get("email"),password:form.get("password")});
 if (!parsed.success) return fail("invalid");
 const supabase = await createClient();
 const result = await supabase.auth.signInWithPassword(parsed.data);
 if (result.error) return fail("credentials");
 const claims = await supabase.auth.getClaims();
 if (claims.error || !claims.data?.claims?.sub) {
  await supabase.auth.signOut({scope:"local"});
  return fail("credentials");
 }
 const owner = await supabase.rpc("is_owner");
 if (owner.error || owner.data !== true) {
  await supabase.auth.signOut({scope:"local"});
  return fail(owner.error ? "unavailable" : "access");
 }
 return NextResponse.redirect(new URL("/app",url),303);
}
