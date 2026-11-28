"use client";
import { useEffect,useRef,useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import type { Database } from "@/lib/supabase/database.types";
import { caseSchema,emptySections,sectionKeys,type CaseValues } from "../schema";
import { saveCase,publishCase,deleteCase } from "../actions";
import { SaveQueue } from "../autosave";
import { Coach } from "@/features/coach/components/coach";
import { Assets } from "./assets";
type Row=Database["public"]["Tables"]["case_studies"]["Row"];
type Asset=Database["public"]["Tables"]["case_assets"]["Row"];
type FormValues=CaseValues&{notes:string};
export function Editor({record,notes,assets}:{record:Row;notes:string;assets:Asset[]}){
 const sections=typeof record.sections==="object"&&record.sections!==null&&!Array.isArray(record.sections)?record.sections:{};
 const defaults={title:record.title,slug:record.slug,kind:record.kind as CaseValues["kind"],summary:record.summary,sections:{...emptySections,...sections},notes} as FormValues;
 const {register,getValues}=useForm<FormValues>({defaultValues:defaults});
 const [status,setStatus]=useState(record.status);const [saveState,setSaveState]=useState("All changes saved");const [failed,setFailed]=useState(false);
 const [manualSaving,setManualSaving]=useState(false);
 const [busy,setBusy]=useState(false);const [mediaBusy,setMediaBusy]=useState(false);
 const revision=useRef(record.updated_at);const dirty=useRef(false);const sequence=useRef(0);const timer=useRef<ReturnType<typeof setTimeout>|null>(null);const router=useRouter();
 const queue=useRef<SaveQueue<{values:FormValues;sequence:number}>|null>(null);
 useEffect(()=>{ queue.current=new SaveQueue(async snapshot=>{
  setSaveState("Saving…");setFailed(false);
  try{
   const result=await saveCase({...snapshot.values,id:record.id,updated_at:revision.current});
   if(!result.ok){setSaveState(result.error);setFailed(true);return false;}
   revision.current=result.data.updated_at;
   if(!result.data.notesSaved){setSaveState("Case saved, but private notes failed. Retry saving before leaving.");setFailed(true);return false;}
   if(snapshot.sequence===sequence.current){dirty.current=false;setSaveState("All changes saved");}else setSaveState("Unsaved changes");
   return true;
  }catch{setSaveState("Save failed. Check your connection and retry.");setFailed(true);return false;}
 }); },[record.id]);
 function scheduleSave(){
   dirty.current=true;sequence.current+=1;setSaveState("Unsaved changes");setFailed(false);
   queue.current!.enqueue({values:structuredClone(getValues()),sequence:sequence.current});
   if(timer.current)clearTimeout(timer.current);
   timer.current=setTimeout(()=>void queue.current!.flush(),900);
 }
 useEffect(()=>{
  const unload=(event:BeforeUnloadEvent)=>{if(dirty.current){event.preventDefault();event.returnValue="";}};
  const navigate=(event:MouseEvent)=>{if(dirty.current&&event.target instanceof Element&&event.target.closest("a[href]")&&!window.confirm("You have unsaved changes. Leave this page?")){event.preventDefault();event.stopPropagation();}};
  window.addEventListener("beforeunload",unload);document.addEventListener("click",navigate,true);
  return()=>{if(timer.current)clearTimeout(timer.current);window.removeEventListener("beforeunload",unload);document.removeEventListener("click",navigate,true);};
 },[]);
 async function flush(){if(timer.current)clearTimeout(timer.current);return queue.current!.flush();}
 async function saveNow(){
  setManualSaving(true);setBusy(true);setSaveState("Saving…");setFailed(false);
  try{if(await flush()){setSaveState("Saved successfully at "+new Intl.DateTimeFormat(undefined,{hour:"numeric",minute:"2-digit",second:"2-digit"}).format(new Date())+". All changes are saved.");}}
  catch{setSaveState("Save failed. Please retry.");setFailed(true);}finally{setManualSaving(false);setBusy(false);}
 }
 async function publish(){
  const published=status!=="published";
  if(!window.confirm(published?"Publish this case? Its title, summary, sections and public files will be readable by visitors. Private notes stay private.":"Unpublish this case? New public requests will no longer see it; existing file links can work for up to 60 seconds."))return;
  setBusy(true);
  try{if(!await flush())return;const result=await publishCase({id:record.id,published,confirmed:true});if(!result.ok){setSaveState(result.error);setFailed(true);return;}revision.current=result.data.updated_at;setStatus(result.data.status);setSaveState(published?"Published. New edits go live when saved.":"Unpublished. Your case is now a draft.");}
  catch{setSaveState("Publication change failed. Please retry.");setFailed(true);}finally{setBusy(false);}
 }
 async function remove(){
  if(!window.confirm("Permanently delete this case, private notes and ALL attached files? This cannot be undone. Close other editing tabs and finish any uploads first."))return;
  setBusy(true);
  try{if(!await flush())return;const result=await deleteCase({id:record.id,confirmed:true});if(!result.ok){setSaveState(result.error);setFailed(true);return;}dirty.current=false;router.push("/app/cases");router.refresh();}
  catch{setSaveState("Deletion failed. Please retry.");setFailed(true);}finally{setBusy(false);}
 }
 const valid=caseSchema.safeParse(defaults).success;
 return <main id="main" className="case-editor"><header className="case-heading"><div><p className="eyebrow">The decision trail · {status}</p><h1>Shape the story.</h1></div><div className="case-toolbar"><button type="button" className="button secondary" disabled={busy} onClick={()=>void saveNow()}>{manualSaving?"Saving…":"Save now"}</button><button type="button" className="button" disabled={busy||mediaBusy} onClick={()=>void publish()}>{status==="published"?"Unpublish":"Publish"}</button></div></header>
 <p role={failed?"alert":"status"} aria-live="polite" aria-atomic="true" className={failed?"notice error":saveState.startsWith("Saved successfully")?"notice":"save-state"}>{saveState}</p>
 {status==="published"&&<p className="notice">This case is published. Edits go live when saved. Unpublish first to rework privately.</p>}
 {!valid&&<p className="notice">Review the fields before saving this existing case.</p>}
 <form className="case-form" onChange={scheduleSave} onSubmit={event=>{event.preventDefault();void saveNow();}}><fieldset disabled={busy}>
 <section className="editor-panel"><p className="eyebrow">01 / Frame the work</p><label htmlFor="case-title">Title</label><input id="case-title" {...register("title")} maxLength={180} required/>
 <div className="field-grid"><div><label htmlFor="case-kind">Format</label><select id="case-kind" {...register("kind")}><option value="case_study">Case study</option><option value="teardown">Teardown</option><option value="prd">PRD</option></select></div><div><label htmlFor="case-slug">Public URL slug</label><input id="case-slug" {...register("slug")} required pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={120}/></div></div>
 <label htmlFor="case-summary">Summary</label><textarea id="case-summary" {...register("summary")} maxLength={2000} rows={3}/></section>
 <section className="editor-panel"><p className="eyebrow">02 / Make the thinking visible</p>{sectionKeys.map((key,index)=><div className="section-field" key={key}><label htmlFor={"section-"+key}><span className="section-number">{String(index+1).padStart(2,"0")}</span>{key.charAt(0).toUpperCase()+key.slice(1)}</label><textarea id={"section-"+key} {...register(`sections.${key}`)} maxLength={20000} rows={5}/></div>)}</section>
 <section className="editor-panel private-notes"><p className="eyebrow">Only you</p><label htmlFor="private-notes">Private notes</label><p className="muted">A separate, private space. These notes are never published with the case.</p><textarea id="private-notes" {...register("notes")} maxLength={30000} rows={6}/></section>
 </fieldset></form>
 <Assets caseId={record.id} initial={assets} disabled={busy} onBusy={setMediaBusy}/>
 <Coach caseId={record.id} getInput={getValues}/><section className="danger-zone"><h2>Remove this case</h2><p>Deletes the case, its private notes and its attached files permanently.</p><button type="button" className="button danger" disabled={busy||mediaBusy} onClick={()=>void remove()}>Delete case permanently</button></section></main>;
}


