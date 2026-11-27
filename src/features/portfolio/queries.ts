import { createPublicClient } from "@/lib/supabase/public";
import { z } from "zod";
export const publicCaseFields = "id,slug,title,kind,summary,sections,published_at";
const slugSchema = z.string().max(120).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
export class PortfolioUnavailable extends Error {}
export async function getPublishedCases(limit?:number) {
  const db = createPublicClient();
  let query = db.from("case_studies").select(publicCaseFields)
    .eq("status","published").order("published_at",{ascending:false,nullsFirst:false}).order("id");
  if(limit) query = query.limit(limit);
  const {data,error} = await query;
  if(error) throw new PortfolioUnavailable("Portfolio temporarily unavailable.");
  return data;
}
export async function getPublicProfile() {
  const {data,error} = await createPublicClient().from("profile")
    .select("display_name,headline,bio,links").maybeSingle();
  if(error) throw new PortfolioUnavailable("Profile temporarily unavailable.");
  return data;
}
export async function getPublishedCase(slug:string) {
  if(!slugSchema.safeParse(slug).success) return null;
  const {data,error} = await createPublicClient().from("case_studies")
    .select(publicCaseFields).eq("status","published").eq("slug",slug).maybeSingle();
  if(error) throw new PortfolioUnavailable("Case temporarily unavailable.");
  return data;
}
export async function getPublicAssets(caseId:string) {
  const {data,error} = await createPublicClient().from("case_assets")
    .select("id,file_name,mime_type,size_bytes").eq("case_id",caseId).eq("is_public",true).order("created_at");
  if(error) throw new PortfolioUnavailable("Files temporarily unavailable.");
  return data;
}
export async function getPublicDownload(slug:string,id:string) {
  if(!slugSchema.safeParse(slug).success || !z.uuid().safeParse(id).success) return null;
  const record = await getPublishedCase(slug);
  if(!record) return null;
  const db = createPublicClient();
  const asset = await db.from("case_assets").select("storage_path,file_name")
    .eq("id",id).eq("case_id",record.id).eq("is_public",true).maybeSingle();
  if(asset.error) throw new PortfolioUnavailable("File temporarily unavailable.");
  if(!asset.data) return null;
  // Storage RLS rechecks the published case and public file at signing time.
  const signed = await db.storage.from("case-files")
    .createSignedUrl(asset.data.storage_path,60,{download:asset.data.file_name});
  if(signed.error || !signed.data) throw new PortfolioUnavailable("File temporarily unavailable.");
  const url = new URL(signed.data.signedUrl);
  if(url.protocol!=="https:") throw new PortfolioUnavailable("Invalid file link.");
  return url.href;
}
export type PublicCase = NonNullable<Awaited<ReturnType<typeof getPublishedCase>>>;
