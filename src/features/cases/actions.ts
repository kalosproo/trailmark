"use server";
import { requireOwner } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import * as service from "./service";
type Result<T> = {ok:true;data:T}|{ok:false;error:string};
async function attempt<T>(operation:()=>Promise<T>):Promise<Result<T>>{
 try{return {ok:true,data:await operation()};}
 catch(error){return {ok:false,error:error instanceof z.ZodError?error.issues[0]?.message??"Check your input.":error instanceof service.CaseError?error.message:"That request failed. Please try again."};}
}
export async function createCase(input:unknown){const {supabase}=await requireOwner();return attempt(async()=>{const id=await service.createCaseRecord(supabase,input);revalidatePath("/app/cases");return id;});}
export async function saveCase(input:unknown){const {supabase}=await requireOwner();return attempt(async()=>{const data=await service.saveCaseRecord(supabase,input);revalidatePath("/app/cases");return data;});}
export async function publishCase(input:unknown){const {supabase}=await requireOwner();return attempt(async()=>{const data=await service.publishCaseRecord(supabase,input);revalidatePath("/app/cases");return data;});}
export async function prepareUpload(input:unknown){const {supabase}=await requireOwner();return attempt(()=>service.prepareUploadRecord(supabase,input));}
export async function registerAsset(input:unknown){const {supabase}=await requireOwner();return attempt(()=>service.registerAssetRecord(supabase,input));}
export async function cleanupUpload(input:unknown){const {supabase}=await requireOwner();return attempt(()=>service.cleanupUploadRecord(supabase,input));}
export async function changeVisibility(input:unknown){const {supabase}=await requireOwner();return attempt(()=>service.setAssetVisibility(supabase,input));}
export async function getAssetUrl(input:unknown){const {supabase}=await requireOwner();return attempt(()=>service.signedAssetUrl(supabase,input));}
export async function deleteAsset(input:unknown){const {supabase}=await requireOwner();return attempt(()=>service.deleteAssetRecord(supabase,input));}
export async function deleteCase(input:unknown){const {supabase}=await requireOwner();return attempt(async()=>{await service.deleteCaseRecord(supabase,input);revalidatePath("/app/cases");});}
