import Link from "next/link";
import type { PublicCase } from "../queries";
import { EmptyState } from "@/components/ui/empty-state";
export function CaseCards({cases}:{cases:PublicCase[]}) {
  if(!cases.length) return <EmptyState title="The trail is taking shape.">No case studies are published yet. Come back to explore the work when it is ready.</EmptyState>;
  return <ol className="portfolio-cards">{cases.map((item,index)=><li key={item.id}>
    <span className="card-index" aria-hidden="true">{String(index+1).padStart(2,"0")}</span>
    <div><p className="eyebrow">{item.kind.replaceAll("_"," ")}</p>
    <h2><Link href={"/work/"+item.slug} prefetch={false}>{item.title} <span aria-hidden="true">↗</span></Link></h2>
    {item.summary&&<p>{item.summary}</p>}
    {item.published_at&&<time dateTime={item.published_at} className="small muted">Published {new Date(item.published_at).toLocaleDateString("en-IN",{timeZone:"Asia/Kolkata",year:"numeric",month:"long",day:"numeric"})}</time>}</div>
  </li>)}</ol>;
}
