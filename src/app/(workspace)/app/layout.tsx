import { requireOwner } from "@/lib/auth";
import { signOut } from "@/features/auth/actions";
import Link from "next/link";
export default async function WorkspaceLayout({children}:{children:React.ReactNode}) {
 await requireOwner();
 return <div className="page"><div className="workspace-bar"><nav aria-label="Workspace navigation"><Link href="/app">Today</Link><Link href="/app/cases">Cases</Link><Link href="/app/skills">Skills & roadmap</Link><Link href="/app/jobs">Jobs</Link><Link href="/app/interviews">Interviews</Link><Link href="/">Public overview</Link></nav><form action={signOut}><button className="text-button">Sign out</button></form></div>{children}</div>;
}
