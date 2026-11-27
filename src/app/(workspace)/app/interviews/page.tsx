import { getQuestions } from "@/features/interviews/queries";
import { getApplications } from "@/features/jobs/queries";
import { Practice } from "@/features/interviews/components/practice";
import { QuestionFields } from "@/features/interviews/components/question-fields";
import { saveQuestion } from "@/features/interviews/actions";
import { GrowthForm } from "@/features/skills/components/growth-form";
export default async function InterviewsPage(){
 const [questions,applications]=await Promise.all([getQuestions(),getApplications()]);
 return <main id="main"><header className="workspace-intro"><p className="eyebrow">Private interview practice</p><h1>Find the words.<br/><em>Build conviction.</em></h1><p className="lede">Turn your experience into answers you can explain with confidence.</p></header>
  <Practice questions={questions}/><section className="growth-section"><h2>Add a question</h2><GrowthForm action={saveQuestion} label="Add question"><QuestionFields applications={applications}/></GrowthForm></section>
  <section className="growth-section"><h2>Your question bank</h2><p className="muted">Lowest confidence first. Answers and application links stay private.</p>{!questions.length&&<p>No questions saved yet.</p>}{questions.map(q=><article key={q.id} className="editor-panel"><h3>{q.question}</h3><p>Confidence {q.confidence} / 5 · Last practised {q.last_practised_on??"Not yet"}</p><details><summary>Edit question and saved answer</summary><GrowthForm action={saveQuestion} label="Save question"><QuestionFields question={q} applications={applications}/></GrowthForm></details></article>)}</section>
 </main>;
}
