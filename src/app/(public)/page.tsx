import { TrailMap } from "@/features/skills/components/trail-map";
import Link from "next/link";
import { getPublicProfile,getPublishedCases } from "@/features/portfolio/queries";
import { profileLinks } from "@/features/portfolio/content";
import { CaseCards } from "@/features/portfolio/components/case-cards";
import { Unavailable } from "@/features/portfolio/components/unavailable";
export default async function Home() {
 const data=await Promise.all([getPublicProfile(),getPublishedCases(3)]).catch(()=>null);
 const profile=data?.[0];
 const cases=data?.[1]??[];
 const content=data?<>{profile&&<section className="public-profile" aria-label="About"><p className="eyebrow">{profile.display_name}</p>{profile.headline&&<h2>{profile.headline}</h2>}{profile.bio&&<p className="case-prose">{profile.bio}</p>}<ul className="profile-links">{profileLinks(profile.links).map(link=><li key={link.url}><a href={link.url} rel="noopener noreferrer">{link.label} ↗</a></li>)}</ul></section>}<section aria-labelledby="selected-work"><div className="section-heading"><h2 id="selected-work">Selected work</h2><Link href="/work" prefetch={false}>All published work ↗</Link></div><CaseCards cases={cases}/><TrailMap label="The published trail" nodes={cases.map(c=>({id:c.id,title:c.title,href:`/work/${c.slug}`,detail:"Published proof"}))}/></section></>:<Unavailable/>;
 return <main id="main" className="page"><section className="hero"><div><p className="eyebrow">The product practice journal</p><h1>Good thinking<br/>leaves a <em>trail.</em></h1><p className="lede">A place to turn product practice into considered decisions, useful lessons, and work worth sharing.</p><Link href="/work?mode=recruiter" prefetch={false} className="button">The 60-second overview <span aria-hidden="true">↗</span></Link></div><div className="trail-art" aria-hidden="true"><svg viewBox="0 0 360 380"><path d="M40 340 C300 340 50 220 240 200 S320 70 190 40"/><circle cx="40" cy="340" r="9"/><circle cx="240" cy="200" r="9"/><circle cx="190" cy="40" r="13"/></svg><span>Every decision is a step.</span></div></section>{content}<p className="owner-entry"><Link href="/login">Owner sign in</Link></p></main>;
}
