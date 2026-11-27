"use client";
import { useState,useTransition } from "react";
import { savePractice } from "../actions";
import type { Question } from "../queries";
import { categories,categoryLabels } from "../schema";
export function Practice({questions}:{questions:Question[]}){
 const [category,setCategory]=useState("");const [selectedId,setSelectedId]=useState(questions[0]?.id??"");const [busy,setBusy]=useState(false);
 const filtered=questions.filter(q=>!category||q.category===category);
 const question=filtered.find(q=>q.id===selectedId)??filtered[0];
 const index=question?filtered.findIndex(q=>q.id===question.id):0;
 return <section className="practice-panel" aria-labelledby="practice-heading"><p className="eyebrow">Say it in your own words</p><h2 id="practice-heading">Practice room</h2><p>Try an answer before revealing your saved notes. Saving replaces the answer in your private question bank.</p>
  <label>Practice category<select disabled={busy} value={category} onChange={e=>{if(window.confirm("Change category? Any unsaved practice answer will be discarded.")){setCategory(e.target.value);setSelectedId("");}}}><option value="">All categories</option>{categories.map(c=><option key={c} value={c}>{categoryLabels[c]}</option>)}</select></label>
  {question?<PracticeCard key={question.id} question={question} position={index+1} total={filtered.length} onBusy={setBusy} next={()=>setSelectedId(filtered[(index+1)%filtered.length].id)}/>:<p>No questions in this category yet. Add one below.</p>}
 </section>;
}
function PracticeCard({question,position,total,next,onBusy}:{question:Question;position:number;total:number;next:()=>void;onBusy:(busy:boolean)=>void}){
 const [answer,setAnswer]=useState("");const [confidence,setConfidence]=useState(question.confidence);
 const [revealed,setRevealed]=useState(false);const [savedAnswer,setSavedAnswer]=useState(question.answer);
 const [message,setMessage]=useState("");const [pending,startTransition]=useTransition();const [dirty,setDirty]=useState(false);
 return <div className="practice-card"><p className="eyebrow">Question {position} of {total}</p><h3>{question.question}</h3><p className="muted">Last practised: {question.last_practised_on??"Not yet"}</p>
  <button className="button secondary" onClick={()=>setRevealed(v=>!v)}>{revealed?"Hide saved answer":"Reveal saved answer"}</button>{revealed&&<p className="case-prose saved-answer">{savedAnswer||"No saved answer yet."}</p>}
  <form className="case-form" onSubmit={e=>{e.preventDefault();onBusy(true);startTransition(async()=>{try{const result=await savePractice({id:question.id,answer,confidence});setMessage(result.message);if(result.ok){setSavedAnswer(answer);setDirty(false);}}catch{setMessage("Could not save your practice. Your answer is still here; please retry.");}finally{onBusy(false);}});}}>
   <fieldset disabled={pending}><label>Your practice answer<textarea required maxLength={12000} rows={6} value={answer} onChange={e=>{setAnswer(e.target.value);setDirty(true);}}/></label>
   <label>Confidence<select value={confidence} onChange={e=>{setConfidence(Number(e.target.value));setDirty(true);}}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n} — {n===1?"Needs practice":n===5?"Ready to explain":"Building confidence"}</option>)}</select></label>
   <button className="button">{pending?"Saving…":"Save practice & confidence"}</button></fieldset><p role="status" className="save-state">{message}</p>
  </form><button className="button secondary" disabled={pending||total<2} onClick={()=>{if(!dirty||window.confirm("Discard this unsaved practice answer and move to the next question?"))next();}}>Next question</button>
 </div>;
}
