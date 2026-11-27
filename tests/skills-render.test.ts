import { it,expect,vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { mkdirSync,writeFileSync } from "node:fs";
import type { Growth } from "@/features/skills/queries";
const queries=vi.hoisted(()=>({growth:vi.fn(),published:vi.fn(),profile:vi.fn()}));
vi.mock("@/features/skills/queries",()=>({getGrowth:queries.growth}));
vi.mock("@/features/portfolio/queries",()=>({getPublishedCases:queries.published,getPublicProfile:queries.profile}));
vi.mock("@/features/skills/actions",()=>({saveSkill:vi.fn(),linkEvidence:vi.fn(),unlinkEvidence:vi.fn(),saveMilestone:vi.fn(),completeMilestone:vi.fn(),logActivity:vi.fn()}));
vi.mock("@/features/skills/components/growth-form",()=>({GrowthForm:({children,label}:{children:React.ReactNode;label:string})=>createElement("form",{className:"case-form growth-form"},children,createElement("button",{type:"button",className:"button"},label))}));
import Skills from "@/app/(workspace)/app/skills/page";
import Today from "@/app/(workspace)/app/page";
import Home from "@/app/(public)/page";
const data:Growth={skills:[{id:"s",name:"Research <script>",area:"Discovery",level:3,target_level:5,updated_at:""}],evidence:[],milestones:[{id:"m",title:"Talk to users",skill_id:"s",due_on:"2026-01-01",done_at:null,position:0}],activities:[{id:"a",happened_on:"2026-01-01",kind:"learn",note:"Private activity",minutes:20,created_at:""}],cases:[{id:"c",title:"Private draft",slug:"private",status:"draft",published_at:null},{id:"p",title:"Published case",slug:"published",status:"published",published_at:"2026-01-01"}],jobs:[]};
it("renders equivalent skills and constellation links, proof warning, and milestone controls",async()=>{
 queries.growth.mockResolvedValue(data);
 const html=renderToStaticMarkup(await Skills());
 expect(html).toContain('href="#skill-list"');expect(html).toContain('id="skill-s"');expect(html).toContain("Needs proof");expect(html).toContain("Mark complete");expect(html).toContain("Research &lt;script&gt;");expect(html).not.toContain("Research <script>");
 mkdirSync("test-results",{recursive:true});writeFileSync("test-results/skills-fixture.html",html);
 queries.growth.mockResolvedValue({...data,evidence:[{skill_id:"s",case_id:"c",note:"User interviews"}]});
 const linked=renderToStaticMarkup(await Skills());expect(linked).not.toContain("Needs proof");expect(linked).toContain('href="/app/cases/c"');expect(linked).toContain('name="confirmed"');
});
it("renders Today with published proof only on the trail and milestone evidence links",async()=>{
 queries.growth.mockResolvedValue(data);const html=renderToStaticMarkup(await Today());
 expect(html).toContain("Published case");expect(html).not.toContain("Private draft");expect(html).toContain('href="/app/skills#skill-s"');expect(html).toContain("Record your practice");
 writeFileSync("test-results/today-fixture.html",html);
});
it("renders honest empty states",async()=>{
 queries.growth.mockResolvedValue({skills:[],evidence:[],milestones:[],activities:[],cases:[],jobs:[]});
 expect(renderToStaticMarkup(await Skills())).toContain("No skills yet");
 const html=renderToStaticMarkup(await Today());expect(html).toContain("No activity logged yet");expect(html).toContain("No steps on this trail yet");
});
it("public trail uses only the anonymous portfolio query, never private growth data",async()=>{
 queries.growth.mockClear();queries.profile.mockResolvedValue(null);queries.published.mockResolvedValue([{id:"p",slug:"published",title:"Published case",summary:"",kind:"case_study",sections:{},published_at:"2026-01-01"}]);
 const html=renderToStaticMarkup(await Home());expect(html).toContain("The published trail");expect(html).toContain('href="/work/published"');expect(queries.growth).not.toHaveBeenCalled();expect(html).not.toContain("Private activity");expect(html).not.toContain("Talk to users");
});
