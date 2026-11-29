"use client";
import { useRef,useState,useTransition } from "react";
import type { Application } from "../queries";
import { stages,stageLabels } from "../schema";
import { moveApplication,deleteApplication } from "../actions";
type Stage=(typeof stages)[number];
export function Pipeline({applications,today}:{applications:Pick<Application,"id"|"company"|"role"|"stage"|"next_action"|"next_action_on">[];today:string}){
 const [message,setMessage]=useState("");const [pending,startTransition]=useTransition();
 const busy=useRef(false);const dragged=useRef<string|null>(null);
 function move(id:string,stage:Stage){
  if(busy.current)return;
  const application=applications.find(a=>a.id===id);if(!application||application.stage===stage)return;
  busy.current=true;setMessage("Saving stage…");
  startTransition(async()=>{
   try{const result=await moveApplication({id,stage});setMessage(result.ok?`${application.company} moved to ${stageLabels[stage]}.`:result.message);}
   catch{setMessage("Could not move this application. Refresh and try again.");}
   finally{busy.current=false;dragged.current=null;}
  });
 }
 function remove(application:typeof applications[number]){
  if(busy.current||!window.confirm(`Permanently delete ${application.company} — ${application.role}? Its notes and next action will be removed. Interview questions will be kept. This cannot be undone.`))return;
  busy.current=true;setMessage("Deleting application…");
  startTransition(async()=>{
   try{const result=await deleteApplication({id:application.id,confirmed:true});setMessage(result.ok?`${application.company} application deleted.`:result.message);}
   catch{setMessage("Could not delete this application. Refresh and try again.");}
   finally{busy.current=false;dragged.current=null;}
  });
 }
 return <section aria-label="Application pipeline"><p className="muted">Drag a card into a stage, or use its stage menu and Move button. Changes save immediately; dates stay as entered.</p><div role="status" aria-live="polite" aria-atomic="true" className={message?"notice pipeline-feedback":undefined}>{message&&<><strong>{message}</strong><button type="button" className="text-button" aria-label="Dismiss stage notification" onClick={()=>setMessage("")}>Dismiss</button></>}</div>
  {!applications.length&&<p className="notice">No applications yet. Add an opportunity below to begin.</p>}
  <div className="pipeline" aria-busy={pending}>{stages.map(stage=><section key={stage} className="pipeline-stage" aria-label={`${stageLabels[stage]} stage`} onDragOver={e=>{if(dragged.current&&!pending)e.preventDefault();}} onDrop={e=>{e.preventDefault();if(dragged.current)move(dragged.current,stage);}}>
   <h2>{stageLabels[stage]} <span>{applications.filter(a=>a.stage===stage).length}</span></h2>
   {!applications.some(a=>a.stage===stage)&&<p className="muted">No applications</p>}
   {applications.filter(a=>a.stage===stage).map(a=><article className="job-card" key={a.id} draggable={!pending} onDragStart={e=>{dragged.current=a.id;e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",a.id);}} onDragEnd={()=>{dragged.current=null;}}>
    <h3><a href={`#application-${a.id}`}>{a.company}</a></h3><p>{a.role}</p>
    {a.next_action&&<p>{a.next_action}</p>}{a.next_action_on&&<p className={a.next_action_on<today&&!['offer','rejected','withdrawn'].includes(a.stage)?"danger":"muted"}>{a.next_action_on<today&&!['offer','rejected','withdrawn'].includes(a.stage)?"Overdue · ":"Next · "}{a.next_action_on}</p>}
    <form key={`${a.id}-${a.stage}`} onSubmit={e=>{e.preventDefault();const stage=new FormData(e.currentTarget).get("stage");if(stages.includes(stage as Stage))move(a.id,stage as Stage);}}>
     <label>Move {a.company} to<select name="stage" defaultValue={a.stage} disabled={pending}>{stages.map(s=><option key={s} value={s}>{stageLabels[s]}</option>)}</select></label><button className="button secondary" disabled={pending}>Move</button>
    </form>
    <button type="button" className="text-button danger" disabled={pending} aria-label={`Delete application for ${a.company}`} onClick={()=>remove(a)}>Delete application</button>
   </article>)}
  </section>)}</div>
 </section>;
}

