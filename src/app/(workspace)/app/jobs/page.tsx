import { getApplications } from "@/features/jobs/queries";
import { saveApplication } from "@/features/jobs/actions";
import { ApplicationFields } from "@/features/jobs/components/application-fields";
import { Pipeline } from "@/features/jobs/components/pipeline";
import { GrowthForm } from "@/features/skills/components/growth-form";
import { kolkataDate } from "@/features/skills/logic";
export default async function JobsPage(){
 const applications=await getApplications();
 return <main id="main"><header className="workspace-intro"><p className="eyebrow">Your next chapter</p><h1>Make the next<br/><em>move.</em></h1><p className="lede">Keep opportunities, follow-ups and private notes in one place.</p></header>
  <Pipeline today={kolkataDate()} applications={applications.map(({id,company,role,stage,next_action,next_action_on})=>({id,company,role,stage,next_action,next_action_on}))}/>
  <section className="growth-section"><h2>Add an opportunity</h2><GrowthForm action={saveApplication} label="Add application"><ApplicationFields/></GrowthForm></section>
  <section className="growth-section"><h2>Application details</h2>{!applications.length&&<p className="muted">Your saved opportunities will appear here.</p>}{applications.map(a=><article className="editor-panel" id={`application-${a.id}`} key={a.id}><h3>{a.company} · {a.role}</h3>{a.url&&/^https:\/\//.test(a.url)&&<a className="retry-link" href={a.url} rel="noopener noreferrer">Open job posting ↗</a>}<details><summary>Edit application and private notes</summary><GrowthForm action={saveApplication} label="Save application"><ApplicationFields application={a}/></GrowthForm></details></article>)}</section>
 </main>;
}
