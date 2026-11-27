import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { assetSchema, caseSchema, createSchema, deletionSchema, idSchema, publicationSchema, saveSchema, uploadSchema, visibilitySchema, emptySections, mimeExtensions } from "./schema";
type Client = SupabaseClient<Database>;
const bucketName = "case-files";
export class CaseError extends Error {}
function check(error:unknown,message:string):asserts error is null|undefined {if(error) throw new CaseError(message);}
export async function createCaseRecord(db:Client,input:unknown) {
 const value=createSchema.parse(input);
 const slugBase=value.title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,80).replace(/-$/,"")||"case";
 const id=crypto.randomUUID();
 const {data,error}=await db.from("case_studies").insert({...value,id,slug:slugBase+"-"+id.slice(0,8),sections:emptySections}).select("id").single();
 check(error,"Could not create the case. Please try again.");return data!.id;
}
export async function saveCaseRecord(db:Client,input:unknown) {
 const value=saveSchema.parse(input);
 const fields=caseSchema.parse(value);
 const {data,error}=await db.from("case_studies").update(fields).eq("id",value.id).eq("updated_at",value.updated_at).select("updated_at").maybeSingle();
 check(error,"Could not save the case. Check that its slug is unique and try again.");
 if(!data) throw new CaseError("This case changed in another tab or was deleted. Reload before editing.");
 // Notes are deliberately never included in case_studies, even for published cases.
 const notes=await db.from("case_notes").upsert({case_id:value.id,body:value.notes});
 // Return the new revision even if notes failed, so retry doesn't create a false conflict.
 return {updated_at:data.updated_at,notesSaved:!notes.error};
}
export async function publishCaseRecord(db:Client,input:unknown) {
 const value=publicationSchema.parse(input);
 const {data:row,error:readError}=await db.from("case_studies").select("*").eq("id",value.id).single();
 check(readError,"Could not load the case.");
 if(value.published) caseSchema.parse({...row,sections:{...emptySections,...(typeof row?.sections==="object"&&row.sections!==null?row.sections:{})}});
 const {data,error}=await db.from("case_studies").update({status:value.published?"published":"draft",published_at:value.published?(row?.published_at??new Date().toISOString()):null}).eq("id",value.id).select("updated_at,status").single();
 check(error,"Could not change publication status.");return data!;
}
export async function prepareUploadRecord(db:Client,input:unknown) {
 const value=uploadSchema.parse(input);
 const {error}=await db.from("case_studies").select("id").eq("id",value.case_id).single();
 check(error,"This case is no longer available.");
 return {path:value.case_id+"/"+crypto.randomUUID()+"."+mimeExtensions[value.mime_type]};
}
export async function registerAssetRecord(db:Client,input:unknown) {
 const value=assetSchema.parse(input);
 const bucket=db.storage.from(bucketName);
 // Idempotent retry: never remove a previously registered object after a lost response.
 const existing=await db.from("case_assets").select("*").eq("storage_path",value.storage_path).maybeSingle();
 check(existing.error,"Could not check the uploaded file. Retry registration.");
 if(existing.data) return existing.data;
 const info=await bucket.info(value.storage_path);
 check(info.error,"Could not verify the uploaded file. Retry registration.");
 if(info.data?.size!==value.size_bytes||info.data?.contentType!==value.mime_type) {
  const cleanup=await bucket.remove([value.storage_path]);
  throw new CaseError(cleanup.error?"File verification failed and cleanup failed. Retry removing the upload.":"File verification failed; the upload was removed.");
 }
 const result=await db.from("case_assets").insert({...value,is_public:false}).select("*").single();
 if(result.error){
  const cleanup=await bucket.remove([value.storage_path]);
  throw new CaseError(cleanup.error?"File record failed and cleanup failed. Retry removing the upload.":"File record failed; the upload was removed. Upload it again.");
 }
 return result.data!;
}
export async function cleanupUploadRecord(db:Client,input:unknown) {
 const value=assetSchema.parse(input);
 const existing=await db.from("case_assets").select("id").eq("storage_path",value.storage_path).maybeSingle();
 check(existing.error,"Could not check the file record.");
 if(existing.data) return;
 const removed=await db.storage.from(bucketName).remove([value.storage_path]);
 check(removed.error,"Could not remove the unfinished upload. Please retry.");
}
export async function setAssetVisibility(db:Client,input:unknown){
 const value=visibilitySchema.parse(input);
 const result=await db.from("case_assets").update({is_public:value.is_public}).eq("id",value.id).select("id").single();
 check(result.error,"Could not change file visibility.");
}
export async function signedAssetUrl(db:Client,input:unknown){
 const id=idSchema.parse(input);
 const row=await db.from("case_assets").select("storage_path").eq("id",id).single();
 check(row.error,"Could not find the file.");
 const result=await db.storage.from(bucketName).createSignedUrl(row.data!.storage_path,60,{download:true});
 check(result.error,"Could not open the file.");return result.data!.signedUrl;
}
export async function deleteAssetRecord(db:Client,input:unknown){
 const value=deletionSchema.parse(input);
 const row=await db.from("case_assets").select("storage_path").eq("id",value.id).single();
 check(row.error,"Could not find the file.");
 const removed=await db.storage.from(bucketName).remove([row.data!.storage_path]);
 check(removed.error,"Storage removal failed. The file record was kept; please retry.");
 const result=await db.from("case_assets").delete().eq("id",value.id);
 check(result.error,"File removed from Storage, but its record remains. Retry deletion.");
}
export async function deleteCaseRecord(db:Client,input:unknown){
 const value=deletionSchema.parse(input);
 const exists=await db.from("case_studies").select("id").eq("id",value.id).single();
 check(exists.error,"Could not find the case.");
 const bucket=db.storage.from(bucketName);
 // List the actual folder, including any unfinished uploads, in bounded pages.
 const paths:string[]=[];
 for(let offset=0;;offset+=100){
  const result=await bucket.list(value.id,{limit:100,offset,sortBy:{column:"name",order:"asc"}});
  check(result.error,"Could not list files. The case was kept.");
  for(const file of result.data??[]) {
   if(!file.id) throw new CaseError("An unexpected folder was found. The case was kept.");
   paths.push(value.id+"/"+file.name);
  }
  if((result.data?.length??0)<100) break;
 }
 for(let i=0;i<paths.length;i+=100){
  const result=await bucket.remove(paths.slice(i,i+100));
  check(result.error,"Some files could not be removed. The case was kept; retry deletion.");
 }
 const remaining=await bucket.list(value.id,{limit:1});
 check(remaining.error,"Could not verify file cleanup. The case was kept.");
 if(remaining.data?.length) throw new CaseError("A new upload arrived during deletion. Retry after uploads finish.");
 const result=await db.from("case_studies").delete().eq("id",value.id);
 check(result.error,"Files were removed, but the case remains. Retry deletion.");
}
