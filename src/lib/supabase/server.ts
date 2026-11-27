import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./database.types";
import { getSupabaseConfig } from "./config";
export async function createClient() {
 const store = await cookies();
 const {url,key} = getSupabaseConfig();
 return createServerClient<Database>(url,key,{cookies:{
  getAll: () => store.getAll(),
  setAll(items) {
   try { items.forEach(({name,value,options}) => store.set(name,value,options)); }
   catch { /* Server Components cannot write cookies; the proxy handles refresh. */ }
  }
 }});
}
