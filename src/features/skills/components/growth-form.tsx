"use client";
import { useActionState } from "react";
import type { GrowthState } from "../actions";
export function GrowthForm({action,children,label}:{action:(state:GrowthState,form:FormData)=>Promise<GrowthState>;children:React.ReactNode;label:string}) {
  const [state,submit,pending]=useActionState(action,{ok:false,message:""});
  return <form action={submit} className="case-form growth-form"><fieldset disabled={pending}>{children}<button className="button" type="submit">{pending?"Saving…":label}</button></fieldset><p role="status" className={state.ok?"save-state":"danger"}>{state.message}</p></form>;
}
