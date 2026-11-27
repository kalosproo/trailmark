import type { Application } from "../queries";
import { stages,stageLabels } from "../schema";
export function ApplicationFields({application:a}:{application?:Application}){
 return <>
  <input name="id" type="hidden" value={a?.id??""}/>
  <label>Company<input name="company" required maxLength={150} defaultValue={a?.company}/></label>
  <label>Role<input name="role" required maxLength={150} defaultValue={a?.role}/></label>
  <label>Job URL (HTTPS)<input name="url" type="url" maxLength={2000} defaultValue={a?.url??""}/></label>
  <label>Stage<select name="stage" defaultValue={a?.stage??"saved"}>{stages.map(s=><option key={s} value={s}>{stageLabels[s]}</option>)}</select></label>
  <label>Applied on<input name="applied_on" type="date" defaultValue={a?.applied_on??""}/></label>
  <label>Next action<input name="next_action" maxLength={300} defaultValue={a?.next_action}/></label>
  <label>Next-action date (IST)<input name="next_action_on" type="date" defaultValue={a?.next_action_on??""}/></label>
  <label>Private notes<textarea name="notes" maxLength={10000} rows={4} defaultValue={a?.notes}/></label>
 </>;
}
