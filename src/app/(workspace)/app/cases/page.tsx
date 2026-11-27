import Link from "next/link";
import { listCases } from "@/features/cases/queries";
import { NewCase } from "@/features/cases/components/new-case";
import { EmptyState } from "@/components/ui/empty-state";
export default async function Cases(){
 const cases=await listCases();
 return <main id="main"><header className="case-heading"><div><p className="eyebrow">Your body of work</p><h1>From question<br/>to <em>case.</em></h1></div><p className="lede">Capture the evidence, the trade-offs and the decisions that make your thinking yours.</p></header><div className="cases-layout"><section aria-label="Case studies">{cases.length===0?<EmptyState title="Your first case starts here.">Choose a question worth exploring. A draft is private until you publish it.</EmptyState>:<ul className="case-list">{cases.map(item=><li key={item.id}><Link href={"/app/cases/"+item.id}><span className="eyebrow">{item.kind.replaceAll("_"," ")} · {item.status}</span><h2>{item.title}</h2><p>{item.summary||"A new trail of thought. Open this case to keep writing."}</p><span className="small muted">Updated {new Date(item.updated_at).toLocaleDateString("en-IN",{timeZone:"Asia/Kolkata",year:"numeric",month:"short",day:"numeric"})} <span aria-hidden="true">↗</span></span></Link></li>)}</ul>}</section><NewCase/></div></main>;
}
