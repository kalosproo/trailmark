export function kolkataDate(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}
function previousDay(day: string) {
  return new Date(Date.parse(`${day}T00:00:00Z`) - 86400000).toISOString().slice(0, 10);
}
export function streak(dates: readonly string[], now = new Date()) {
  const days = new Set(dates);
  let day = kolkataDate(now);
  if (!days.has(day)) day = previousDay(day);
  let count = 0;
  while (days.has(day)) { count++; day = previousDay(day); }
  return count;
}
export function needsProof(level: number, evidenceCount: number) { return level >= 3 && evidenceCount === 0; }
type Skill = { id: string; name: string; level: number; target_level: number };
type Milestone = { id: string; title: string; due_on: string | null; done_at: string | null };
type Job = { id: string; company: string; next_action: string; next_action_on: string | null; stage: string };
export function recommend(skills: Skill[], milestones: Milestone[], jobs: Job[], now = new Date()) {
  const today = kolkataDate(now);
  const job = jobs.filter(j => j.next_action_on && j.next_action_on < today && j.next_action.trim() && !["rejected", "withdrawn", "offer"].includes(j.stage))
    .sort((a,b) => a.next_action_on!.localeCompare(b.next_action_on!) || a.id.localeCompare(b.id))[0];
  if (job) return { kind: "job", title: `${job.company}: ${job.next_action}`, detail: `Overdue since ${job.next_action_on}`, href: `/app/jobs#application-${job.id}` };
  const milestone = milestones.filter(m => !m.done_at && m.due_on && m.due_on < today)
    .sort((a,b) => a.due_on!.localeCompare(b.due_on!) || a.id.localeCompare(b.id))[0];
  if (milestone) return { kind: "milestone", title: milestone.title, detail: `Overdue since ${milestone.due_on}`, href: `/app/skills#milestone-${milestone.id}` };
  const skill = skills.filter(s => s.target_level > s.level).sort((a,b) => (b.target_level-b.level)-(a.target_level-a.level) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id))[0];
  if (skill) return { kind: "skill", title: `Practise ${skill.name}`, detail: `Level ${skill.level} → target ${skill.target_level}`, href: `/app/skills#skill-${skill.id}` };
  return { kind: "empty", title: "Choose your next small step.", detail: "Add a skill target or a milestone to shape your trail.", href: "/app/skills" };
}
