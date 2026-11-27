"use server";
import { requireOwner } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { skillSchema, evidenceSchema, unlinkSchema, milestoneSchema, completionSchema, activitySchema } from "./schema";
export type GrowthState = { ok: boolean; message: string };
async function perform(operation: () => PromiseLike<{ error: { code?: string } | null }>): Promise<GrowthState> {
  try {
    const result = await operation();
    if (result.error) return { ok: false, message: result.error.code === "23505" ? "That name or link already exists." : "Could not save. Refresh and try again." };
    revalidatePath("/app"); revalidatePath("/app/skills");
    return { ok: true, message: "Saved." };
  } catch (error) {
    return { ok: false, message: error instanceof z.ZodError ? error.issues[0]?.message ?? "Check your input." : "Could not save. Please try again." };
  }
}
export async function saveSkill(_: GrowthState, form: FormData) {
  const { supabase } = await requireOwner();
  return perform(() => { const {id,...data} = skillSchema.parse(Object.fromEntries(form)); return id ? supabase.from("skills").update(data).eq("id",id).select("id").single() : supabase.from("skills").insert(data); });
}
export async function linkEvidence(_: GrowthState, form: FormData) {
  const { supabase } = await requireOwner();
  return perform(() => supabase.from("skill_evidence").upsert(evidenceSchema.parse(Object.fromEntries(form)), {onConflict:"skill_id,case_id"}));
}
export async function unlinkEvidence(_: GrowthState, form: FormData) {
  const { supabase } = await requireOwner();
  return perform(() => { const data = unlinkSchema.parse(Object.fromEntries(form)); return supabase.from("skill_evidence").delete().eq("skill_id",data.skill_id).eq("case_id",data.case_id).select("skill_id").single(); });
}
export async function saveMilestone(_: GrowthState, form: FormData) {
  const { supabase } = await requireOwner();
  return perform(() => { const {id,...data} = milestoneSchema.parse(Object.fromEntries(form)); return id ? supabase.from("milestones").update(data).eq("id",id).select("id").single() : supabase.from("milestones").insert(data); });
}
export async function completeMilestone(_: GrowthState, form: FormData) {
  const { supabase } = await requireOwner();
  return perform(() => { const data = completionSchema.parse(Object.fromEntries(form)); return supabase.from("milestones").update({done_at:data.done === "yes" ? new Date().toISOString() : null}).eq("id",data.id).select("id").single(); });
}
export async function logActivity(_: GrowthState, form: FormData) {
  const { supabase } = await requireOwner();
  return perform(() => supabase.from("activity_logs").insert(activitySchema.parse(Object.fromEntries(form))));
}
