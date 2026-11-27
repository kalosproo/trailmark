import type { Metadata } from "next";
import Link from "next/link";
import { getPublishedCases } from "@/features/portfolio/queries";
import { CaseCards } from "@/features/portfolio/components/case-cards";
import { Unavailable } from "@/features/portfolio/components/unavailable";
import { excerpt,readableSections } from "@/features/portfolio/content";
export const metadata:Metadata={title:"Published work",description:"Product case studies: the problems, evidence, trade-offs and decisions."};
export default async function Work({searchParams}:{searchParams:Promise<{mode?:string}>}) {
  const recruiter=(await searchParams).mode==="recruiter";
  let cases;
  try{cases=await getPublishedCases(recruiter?3:undefined);}
  catch{return <main id="main" className="page"><h1>Published work.</h1><Unavailable/></main>;}
  return <main id="main" className="page"><header className="case-heading"><div><p className="eyebrow">{recruiter?"The 60-second overview":"Product thinking, made visible"}</p><h1>{recruiter?<>The short<br/><em>version.</em></>:<>Follow the<br/><em>decisions.</em></>}</h1></div>
  <div><p className="lede">{recruiter?"A quick look at up to three most recently published cases.":"Explore the questions, evidence and trade-offs behind the work."}</p>
  <nav className="view-toggle" aria-label="Portfolio view"><Link prefetch={false} href="/work" aria-current={!recruiter?"page":undefined}>All work</Link><Link prefetch={false} href="/work?mode=recruiter" aria-current={recruiter?"page":undefined}>Recruiter mode</Link></nav></div></header>
  {recruiter&&cases.length>0?<ol className="recruiter-cases">{cases.map((item,index)=>{
    const sections=readableSections(item.sections);
    return <li key={item.id}><p className="eyebrow">0{index+1} / {item.kind.replaceAll("_"," ")}</p><h2><Link prefetch={false} href={"/work/"+item.slug}>{item.title} ↗</Link></h2>{item.summary&&<p>{excerpt(item.summary)}</p>}
    <dl>{["problem","decision","metrics"].map(key=>{const section=sections.find(s=>s.id===key);return section?<div key={key}><dt>{section.title}</dt><dd>{excerpt(section.text)}</dd></div>:null;})}</dl></li>;
  })}</ol>:<CaseCards cases={cases}/>}</main>;
}
