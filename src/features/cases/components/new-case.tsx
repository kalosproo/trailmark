"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { createCase } from "../actions";
export function NewCase(){
 const {register,handleSubmit}=useForm<{title:string;kind:string}>({defaultValues:{title:"",kind:"case_study"}});
 const [error,setError]=useState("");const [busy,setBusy]=useState(false);const router=useRouter();
 return <form className="case-form new-case" onSubmit={handleSubmit(async values=>{
 setBusy(true);setError("");
 try{const result=await createCase(values);if(result.ok)router.push("/app/cases/"+result.data);else setError(result.error);}
 catch{setError("Could not create the case. Please try again.");}finally{setBusy(false);}
 })}><h2>Start with a question.</h2><label htmlFor="new-title">Case title</label><input id="new-title" {...register("title",{required:true,maxLength:180})} required maxLength={180} placeholder="What are you exploring?" />
 <label htmlFor="new-kind">Format</label><select id="new-kind" {...register("kind")}><option value="case_study">Case study</option><option value="teardown">Teardown</option><option value="prd">PRD</option></select>
 <button className="button" disabled={busy}>{busy?"Creating…":"Create a draft"} <span aria-hidden="true">↗</span></button>{error&&<p role="alert" className="notice error">{error}</p>}</form>;
}
