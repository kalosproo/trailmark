import { z } from "zod";
import type { Json } from "@/lib/supabase/database.types";
export function profileLinks(value:Json) {
  const schema = z.array(z.object({label:z.string().min(1).max(80),url:z.url()}));
  const parsed = schema.safeParse(value);
  if(!parsed.success) return [];
  return parsed.data.filter(link=>{
    const url=new URL(link.url);
    return url.protocol==="https:" && !url.username && !url.password;
  });
}
export const trailSections = [
  ["problem","Problem"],["users","People & context"],["evidence","Evidence"],
  ["options","Options & trade-offs"],["decision","Decision"],["metrics","Metrics"],
  ["risks","Risks"],["learnings","Learnings"],
] as const;
export function readableSections(value:Json) {
  const record = value && typeof value==="object" && !Array.isArray(value) ? value : {};
  return trailSections.flatMap(([id,title])=>{
    const text=record[id];
    return typeof text==="string" && text.trim() ? [{id,title,text}] : [];
  });
}
export function excerpt(value:string,length=280) {
  return value.length>length ? value.slice(0,length).trimEnd()+"…" : value;
}
