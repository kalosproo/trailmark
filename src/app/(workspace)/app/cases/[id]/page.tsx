import { CoachHistory } from "@/features/coach/history";
import { getCase } from "@/features/cases/queries";
import { Editor } from "@/features/cases/components/editor";
export default async function CasePage({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const data=await getCase(id);return <><Editor {...data}/><CoachHistory caseId={id}/></>;
}

