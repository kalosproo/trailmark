import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
export async function requireOwner() {
 const supabase = await createClient();
 const {data,error} = await supabase.auth.getClaims();
 if (error || !data?.claims?.sub) redirect("/login");
 const owner = await supabase.rpc("is_owner");
 if (owner.error) throw new Error("Unable to verify workspace access.");
 if (owner.data !== true) redirect("/login?error=access");
 return {supabase, userId:data.claims.sub};
}
