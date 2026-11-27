import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getPublishedCase,getPublicAssets } from "@/features/portfolio/queries";
import { readableSections,excerpt } from "@/features/portfolio/content";
import { Unavailable } from "@/features/portfolio/components/unavailable";
import { ProgressRail } from "@/features/portfolio/components/progress-rail";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
  try{
    const record=await getPublishedCase((await params).slug);
    if(!record)return {title:"Case not found",robots:{index:false,follow:false}};
    return {title:record.title,description:excerpt(record.summary||record.title,160),openGraph:{title:record.title,description:excerpt(record.summary||record.title,160),type:"article"}};
  }catch{return {title:"Work temporarily unavailable",robots:{index:false,follow:false}};}
}
export default async function PublicCase({params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params;
  let record;
  try{record=await getPublishedCase(slug);}catch{return <main id="main" className="page"><Unavailable/></main>;}
  if(!record)notFound();
  const sections=readableSections(record.sections);
  let assets:Awaited<ReturnType<typeof getPublicAssets>>=[];let filesFailed=false;
  try{assets=await getPublicAssets(record.id);}catch{filesFailed=true;}
  return <main id="main" className="page case-reading"><Link className="back-link" href="/work" prefetch={false}>← All published work</Link>
  <header className="reading-header"><p className="eyebrow">{record.kind.replaceAll("_"," ")} · Decision trail</p><h1>{record.title}</h1>{record.summary&&<p className="lede">{record.summary}</p>}</header>
  <div className="reading-layout"><ProgressRail sections={sections.map(({id,title})=>({id,title}))}/>
  <article aria-label="Case study">{sections.length===0?<section className="reading-section"><h2>Case overview</h2><p>No detailed sections have been published for this case.</p></section>:sections.map((section,index)=><section className="reading-section" id={section.id} key={section.id}><p className="eyebrow">Step {String(index+1).padStart(2,"0")}</p><h2>{section.title}</h2><p className="case-prose">{section.text}</p></section>)}
  <section className="reading-section" aria-labelledby="evidence-files"><h2 id="evidence-files">Supporting files</h2>{filesFailed?<Unavailable files/>:assets.length===0?<p>No public attachments for this case.</p>:<><ul className="public-files">{assets.map(asset=><li key={asset.id}><a href={"/work/"+slug+"/files/"+asset.id}>{asset.file_name} <span aria-hidden="true">↓</span></a><span>{(asset.size_bytes/1024).toFixed(1)} KB</span></li>)}</ul><p className="small">Download links are issued when opened and expire after 60 seconds.</p></>}</section></article></div></main>;
}
