"use client";
import { useEffect,useState } from "react";
export function ProgressRail({sections}:{sections:{id:string;title:string}[]}) {
  const [active,setActive]=useState(sections[0]?.id??"");
  useEffect(()=>{
    const update=()=>{
      let current=sections[0]?.id??"";
      for(const section of sections){
        const node=document.getElementById(section.id);
        if(node && node.getBoundingClientRect().top<=180) current=section.id;
      }
      setActive(current);
    };
    update();window.addEventListener("scroll",update,{passive:true});
    return()=>window.removeEventListener("scroll",update);
  },[sections]);
  return <nav className="decision-rail" aria-label="Decision trail">{sections.map((section,index)=>
    <a key={section.id} href={"#"+section.id} aria-current={active===section.id?"location":undefined}>
    <span aria-hidden="true">{String(index+1).padStart(2,"0")}</span>{section.title}</a>)}</nav>;
}
