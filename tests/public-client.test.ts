import {it,expect,vi} from "vitest";
const create=vi.hoisted(()=>vi.fn());
vi.mock("@supabase/supabase-js",()=>({createClient:create}));
vi.mock("@/lib/supabase/config",()=>({getSupabaseConfig:()=>({url:"https://example.supabase.co",key:"test-publishable-key"})}));
import {createPublicClient} from "@/lib/supabase/public";
it("creates an anonymous, sessionless client with uncached fetches",async()=>{
 createPublicClient();
 const options=create.mock.calls[0][2];
 expect(options.auth).toEqual({persistSession:false,autoRefreshToken:false,detectSessionInUrl:false});
 expect(options.global.headers).toBeUndefined();
 const fetchMock=vi.fn().mockResolvedValue(new Response("{}"));vi.stubGlobal("fetch",fetchMock);
 try{await options.global.fetch("https://example.com",{});expect(fetchMock.mock.calls[0][1].cache).toBe("no-store");}finally{vi.unstubAllGlobals();}
});
