import { z } from "zod";
export const idSchema = z.uuid();
export const sectionKeys = ["problem","users","evidence","options","decision","metrics","risks","learnings"] as const;
export const sectionsSchema = z.object({
 problem:z.string().max(20000),users:z.string().max(20000),evidence:z.string().max(20000),
 options:z.string().max(20000),decision:z.string().max(20000),metrics:z.string().max(20000),
 risks:z.string().max(20000),learnings:z.string().max(20000),
});
export const emptySections = {problem:"",users:"",evidence:"",options:"",decision:"",metrics:"",risks:"",learnings:""};
export const caseSchema = z.object({
 title:z.string().trim().min(1,"Give your case a title.").max(180),
 slug:z.string().min(1).max(120).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/,"Use lowercase words separated by hyphens."),
 kind:z.enum(["teardown","prd","case_study"]),
 summary:z.string().max(2000),
 sections:sectionsSchema,
});
export const saveSchema = caseSchema.extend({id:idSchema,updated_at:z.string().min(1),notes:z.string().max(30000)});
export const createSchema = caseSchema.pick({title:true,kind:true});
export const publicationSchema = z.object({id:idSchema,published:z.boolean(),confirmed:z.literal(true)});
export const deletionSchema = z.object({id:idSchema,confirmed:z.literal(true)});
export const visibilitySchema = z.object({id:idSchema,is_public:z.boolean()});
export const mimeExtensions = {"image/png":"png","image/jpeg":"jpg","image/webp":"webp","application/pdf":"pdf"} as const;
export const uploadSchema = z.object({
 case_id:idSchema,file_name:z.string().min(1).max(255),
 mime_type:z.enum(["image/png","image/jpeg","image/webp","application/pdf"]),
 size_bytes:z.number().int().positive().max(10485760,"Files must be 10 MB or smaller."),
});
export const assetSchema = uploadSchema.extend({storage_path:z.string()}).superRefine((value,ctx)=>{
 const prefix=value.case_id+"/";
 const filename=value.storage_path.slice(prefix.length);
 const ext=mimeExtensions[value.mime_type];
 if(!value.storage_path.startsWith(prefix)||!new RegExp("^[0-9a-f-]{36}\\."+ext+"$").test(filename)||!idSchema.safeParse(filename.slice(0,36)).success)
 ctx.addIssue({code:"custom",message:"Invalid file path.",path:["storage_path"]});
});
export type CaseValues = z.infer<typeof caseSchema>;
export type SaveValues = z.infer<typeof saveSchema>;
export type UploadValues = z.infer<typeof uploadSchema>;
