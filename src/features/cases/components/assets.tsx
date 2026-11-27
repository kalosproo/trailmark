"use client";
import { useRef,useState } from "react";
import type { Database } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/client";
import { uploadSchema,type UploadValues } from "../schema";
import { prepareUpload,registerAsset,cleanupUpload,changeVisibility,deleteAsset,getAssetUrl } from "../actions";
type Asset=Database["public"]["Tables"]["case_assets"]["Row"];
export function Assets({caseId,initial,disabled,onBusy}:{caseId:string;initial:Asset[];disabled:boolean;onBusy:(busy:boolean)=>void}){
 const [assets,setAssets]=useState(initial);const [busy,setBusy]=useState(false);const [message,setMessage]=useState("");const [failed,setFailed]=useState(false);
 const [unfinished,setUnfinished]=useState<(UploadValues&{storage_path:string})|null>(null);
 const input=useRef<HTMLInputElement>(null);
 async function perform(task:()=>Promise<void>){setBusy(true);onBusy(true);setMessage("");setFailed(false);try{await task();}catch(e){setFailed(true);setMessage(e instanceof Error?e.message:"Request failed. Please retry.");}finally{setBusy(false);onBusy(false);}}
 async function upload(file:File){
  await perform(async()=>{
   const parsed=uploadSchema.safeParse({case_id:caseId,file_name:file.name,mime_type:file.type,size_bytes:file.size});
   if(!parsed.success)throw new Error("Choose a PNG, JPEG, WebP or PDF file between 1 byte and 10 MB.");
   const prepared=await prepareUpload(parsed.data);if(!prepared.ok)throw new Error(prepared.error);
   const value={...parsed.data,storage_path:prepared.data.path};setUnfinished(value);
   const result=await createClient().storage.from("case-files").upload(value.storage_path,file,{contentType:file.type,upsert:false});
   if(result.error)throw new Error("Upload failed. Retry cleanup before uploading again.");
   const saved=await registerAsset(value);if(!saved.ok)throw new Error(saved.error);
   setAssets(old=>[...old,saved.data]);setUnfinished(null);setMessage("File uploaded. It is private.");
  });
  if(input.current)input.current.value="";
 }
 return <section className="editor-panel" aria-labelledby="files-heading"><p className="eyebrow">Supporting evidence</p><h2 id="files-heading">Files</h2><p className="muted">PNG, JPEG, WebP or PDF · up to 10 MB each. Files start private. Public files are visible only while this case is published.</p>
 <fieldset disabled={busy||disabled}><label className="file-picker">Attach a file<input ref={input} type="file" accept="image/png,image/jpeg,image/webp,application/pdf" disabled={!!unfinished} onChange={e=>{const file=e.target.files?.[0];if(file)void upload(file);}}/></label>
 {unfinished&&<div className="notice error"><p>An upload needs attention. Retry registration if it finished uploading, or remove the unfinished upload.</p><button type="button" className="text-button" onClick={()=>void perform(async()=>{const result=await registerAsset(unfinished);if(!result.ok)throw new Error(result.error);setAssets(old=>old.some(a=>a.id===result.data.id)?old:[...old,result.data]);setUnfinished(null);setMessage("File registered.");})}>Retry registration</button><button type="button" className="text-button" onClick={()=>void perform(async()=>{const result=await cleanupUpload(unfinished);if(!result.ok)throw new Error(result.error);setUnfinished(null);setMessage("Upload cleanup complete.");})}>Clean up unfinished upload</button></div>}
 {assets.length===0?<p className="empty-files">No files yet. Attach the evidence behind your decisions.</p>:<ul className="asset-list">{assets.map(asset=><li key={asset.id}><div><strong>{asset.file_name}</strong><p className="muted small">{(asset.size_bytes/1024).toFixed(1)} KB · {asset.is_public?"Public when case is published":"Private"}</p></div><div className="asset-controls"><label><input type="checkbox" checked={asset.is_public} onChange={e=>{const value=e.target.checked;if(value&&!window.confirm("Make this file public when the case is published?"))return;void perform(async()=>{const result=await changeVisibility({id:asset.id,is_public:value});if(!result.ok)throw new Error(result.error);setAssets(old=>old.map(a=>a.id===asset.id?{...a,is_public:value}:a));setMessage("File visibility saved.");});}}/> Public file</label>
 <button type="button" className="text-button" onClick={()=>void perform(async()=>{const result=await getAssetUrl(asset.id);if(!result.ok)throw new Error(result.error);const url=new URL(result.data);if(url.protocol!=="https:")throw new Error("Invalid download URL.");window.location.assign(url.href);})}>Download</button>
 <button type="button" className="text-button danger" onClick={()=>{if(window.confirm("Permanently delete "+asset.file_name+"?"))void perform(async()=>{const result=await deleteAsset({id:asset.id,confirmed:true});if(!result.ok)throw new Error(result.error);setAssets(old=>old.filter(a=>a.id!==asset.id));setMessage("File deleted.");});}}>Delete file</button></div></li>)}</ul>}</fieldset>
 <p role={failed?"alert":"status"} className={failed?"notice error":"muted"}>{busy?"Working on your files…":message}</p><p className="small muted">Download links expire after 60 seconds. An already-issued link can work until it expires.</p></section>;
}
