import { requireOwner } from "@/lib/auth";
import { EmptyState } from "@/components/ui/empty-state";
export default async function Today() {
 await requireOwner();
 return <main id="main"><section className="workspace-intro"><p className="eyebrow">Your starting point</p><h1>A little practice.<br/><em>A clearer path.</em></h1><p className="lede">Your private space for building a body of product work.</p></section><EmptyState title="Your workspace is ready.">Case studies, skills and your next steps will take shape here. For now, your trail has a home.</EmptyState></main>;
}
