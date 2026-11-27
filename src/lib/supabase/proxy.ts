import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "./database.types";
import { getSupabaseConfig } from "./config";
export async function updateSession(request:NextRequest) {
 let response = NextResponse.next({request});
 const {url,key} = getSupabaseConfig();
 const supabase = createServerClient<Database>(url,key,{cookies:{
  getAll: () => request.cookies.getAll(),
  setAll(items) {
   items.forEach(({name,value}) => request.cookies.set(name,value));
   response = NextResponse.next({request});
   items.forEach(({name,value,options}) => response.cookies.set(name,value,options));
  }
 }});
 await supabase.auth.getClaims();
 response.headers.set("Cache-Control","private, no-store");
 return response;
}
