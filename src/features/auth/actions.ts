"use server";
import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth";
export async function signOut() {
 const {supabase} = await requireOwner();
 const {error} = await supabase.auth.signOut({scope:"local"});
 if (error) throw new Error("Sign out failed. Please try again.");
 redirect("/login?status=signed-out");
}
