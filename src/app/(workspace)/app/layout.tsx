import { CommandPalette } from "@/features/navigation/command-palette";
import { requireOwner } from "@/lib/auth";
import { signOut } from "@/features/auth/actions";
import Link from "next/link";
export default async function WorkspaceLayout({children}:{children:React.ReactNode}) {
 const {supabase}=await requireOwner();
 const cases:{id:string;title:string}[]=[];let searchFailed=false;for(let offset=0;;offset+=500){const {data,error}=await supabase.from("case_studies").select("id,title").order("id").range(offset,offset+499);if(error){searchFailed=true;break;}cases.push(...(data??[]));if(!data||data.length<500)break;}
 return <div className="page"><div className="workspace-bar"><nav aria-label="Workspace navigation"><Link href="/app">Today</Link><Link href="/app/cases">Cases</Link><Link href="/app/skills">Skills & roadmap</Link><Link href="/app/jobs">Jobs</Link><Link href="/app/interviews">Interviews</Link><Link href="/app/settings">Settings</Link><Link href="/">Public overview</Link></nav><form action={signOut}><button className="text-button">Sign out</button></form></div><CommandPalette cases={searchFailed?[]:cases}/>{searchFailed&&<p role="status">Case search is unavailable. Page commands still work.</p>}{children}</div>;
}
