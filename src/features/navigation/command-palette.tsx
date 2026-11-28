"use client";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { useEffect,useState } from "react";
import { motion,useReducedMotion } from "motion/react";
const commands=[['Today','/app'],['Cases · create a draft','/app/cases'],['Skills & roadmap','/app/skills'],['Jobs · add an application','/app/jobs'],['Interview practice','/app/interviews'],['Settings · export data','/app/settings'],['Public portfolio','/work']];
export function CommandPalette({cases=[]}:{cases?:{id:string;title:string}[]}){
 const router=useRouter();const [open,setOpen]=useState(false);const reduced=useReducedMotion();
 useEffect(()=>{const handle=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setOpen(v=>!v);}};document.addEventListener('keydown',handle);return()=>document.removeEventListener('keydown',handle);},[]);
 return <><button className="button secondary command-trigger" onClick={()=>setOpen(true)}>Search & go <kbd>Ctrl/⌘ K</kbd></button><Command.Dialog open={open} onOpenChange={setOpen} label="Search your workspace"><motion.div initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.15}}><div className="command-heading"><strong>Find your next step</strong><button className="text-button" onClick={()=>setOpen(false)} aria-label="Close command palette">Close</button></div><Command.Input autoFocus placeholder="Search pages or case titles…" aria-label="Search commands"/><Command.List><Command.Empty>No matches. Try a page or case title.</Command.Empty><Command.Group heading="Go or create">{commands.map(([label,url])=><Command.Item key={url} value={label} onSelect={()=>{setOpen(false);router.push(url);}}>{label}</Command.Item>)}</Command.Group><Command.Group heading="Your cases">{cases.map(c=><Command.Item key={c.id} value={c.title+' '+c.id} onSelect={()=>{setOpen(false);router.push('/app/cases/'+c.id);}}>{c.title}</Command.Item>)}</Command.Group></Command.List></motion.div></Command.Dialog></>;
}
