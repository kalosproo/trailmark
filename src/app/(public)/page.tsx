import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
export default function Home() {
 return <main id="main" className="page"><section className="hero"><div><p className="eyebrow">The product practice journal</p><h1>Good thinking<br/>leaves a <em>trail.</em></h1><p className="lede">A place to turn product practice into considered decisions, useful lessons, and work worth sharing.</p><Link href="/login" className="button">Owner sign in <span aria-hidden="true">↗</span></Link></div><div className="trail-art" aria-hidden="true"><svg viewBox="0 0 360 380"><path d="M40 340 C300 340 50 220 240 200 S320 70 190 40" /><circle cx="40" cy="340" r="9"/><circle cx="240" cy="200" r="9"/><circle cx="190" cy="40" r="13"/></svg><span>Every decision is a step.</span></div></section><EmptyState title="The trail is taking shape.">This portfolio is being prepared. Published work will appear here when it is ready.</EmptyState></main>;
}
