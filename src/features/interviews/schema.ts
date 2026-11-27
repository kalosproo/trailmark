import { z } from "zod";
export const categories=["product_sense","execution","strategy","behavioral","technical"] as const;
export const categoryLabels:Record<(typeof categories)[number],string>={product_sense:"Product sense",execution:"Execution",strategy:"Strategy",behavioral:"Behavioral",technical:"Technical"};
export const questionSchema=z.object({id:z.union([z.uuid(),z.literal("")]).optional(),application_id:z.union([z.uuid(),z.literal("")]).transform(v=>v||null),category:z.enum(categories),question:z.string().trim().min(1).max(2000),answer:z.string().trim().max(12000),confidence:z.coerce.number().int().min(1).max(5)});
export const practiceSchema=z.object({id:z.uuid(),answer:z.string().trim().min(1,"Write a practice answer first.").max(12000),confidence:z.coerce.number().int().min(1).max(5)});
