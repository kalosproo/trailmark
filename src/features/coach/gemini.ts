import { z } from "zod";
import { reviewSchema,instruction,type Payload } from "./schema";
export class CoachError extends Error {}
export async function generateReview(payload:Payload,key:string,model:string,fetcher:typeof fetch=fetch){
 try{
  const response=await fetcher(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},cache:"no-store",signal:AbortSignal.timeout(30000),body:JSON.stringify({systemInstruction:{parts:[{text:instruction}]},contents:[{role:"user",parts:[{text:JSON.stringify(payload)}]}],generationConfig:{responseMimeType:"application/json",responseJsonSchema:z.toJSONSchema(reviewSchema),maxOutputTokens:4096}})});
  if(response.status===429)throw new CoachError("Gemini quota is unavailable. Try later; this attempt counts toward today's limit.");
  if(!response.ok)throw new CoachError("Gemini could not complete the review. Check the model configuration or try later.");
  const envelope=z.object({candidates:z.array(z.object({finishReason:z.literal("STOP"),content:z.object({parts:z.array(z.object({text:z.string().optional(),thought:z.boolean().optional()}))})})).min(1)}).parse(await response.json());
  const text=envelope.candidates[0].content.parts.filter(p=>!p.thought).map(p=>p.text??"").join("");
  return reviewSchema.parse(JSON.parse(text));
 }catch(error){if(error instanceof CoachError)throw error;if(error instanceof Error&&["TimeoutError","AbortError"].includes(error.name))throw new CoachError("The review timed out. Try later; this attempt counts toward today's limit.");throw new CoachError("Gemini returned an unusable response. No feedback was saved.");}
}
