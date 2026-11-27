import type { Question } from "../queries";
import { categories,categoryLabels } from "../schema";
export function QuestionFields({question:q,applications}:{question?:Question;applications:{id:string;company:string;role:string}[]}){
 return <><input name="id" type="hidden" value={q?.id??""}/>
  <label>Category<select name="category" defaultValue={q?.category??"product_sense"}>{categories.map(c=><option key={c} value={c}>{categoryLabels[c]}</option>)}</select></label>
  <label>Linked application<select name="application_id" defaultValue={q?.application_id??""}><option value="">General practice</option>{applications.map(a=><option value={a.id} key={a.id}>{a.company} · {a.role}</option>)}</select></label>
  <label>Question<textarea name="question" required maxLength={2000} rows={3} defaultValue={q?.question}/></label>
  <label>Saved answer<textarea name="answer" maxLength={12000} rows={5} defaultValue={q?.answer}/></label>
  <label>Confidence (1 = needs practice, 5 = ready)<select name="confidence" defaultValue={q?.confidence??1}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n}</option>)}</select></label>
 </>;
}
