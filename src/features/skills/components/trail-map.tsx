import Link from "next/link";
export type TrailNode = {id:string;title:string;href:string;detail:string};
export function TrailMap({nodes,label="Your trail"}:{nodes:TrailNode[];label?:string}) {
  return <section className="growth-section" aria-label={label}><p className="eyebrow">Step by step</p><h2>{label}</h2>{nodes.length?<ol className="growth-trail">{nodes.map((node,i)=><li key={node.id}><svg viewBox="0 0 48 100" aria-hidden="true" preserveAspectRatio="none"><path d={i%2?"M24 0 C0 30 48 70 24 100":"M24 0 C48 30 0 70 24 100"}/><circle cx="24" cy="50" r="7"/></svg><Link href={node.href} prefetch={false}><span>{node.detail}</span><strong>{node.title}</strong><span>Explore ↗</span></Link></li>)}</ol>:<p className="muted">No steps on this trail yet.</p>}</section>;
}
