import "server-only";
import {createServerClient} from "@supabase/ssr";
import {cookies} from "next/headers";
import {cache} from "react";
export function authConfig(){const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;return url&&key?{url,key}:null}
export async function serverSupabase(){
 const cfg=authConfig();if(!cfg)throw new Error("Supabase configuration is missing.");
 const jar=await cookies();
 return createServerClient(cfg.url,cfg.key,{cookies:{getAll:()=>jar.getAll(),setAll(values){try{values.forEach(({name,value,options})=>jar.set(name,value,options))}catch{/* Server Components rely on the auth proxy for refresh. */}}}});
}
// Verify identity with the Auth service; never trust a browser-supplied user ID or email.
export const currentUser=cache(async()=>{if(!authConfig())return null;try{const {data:{user},error}=await (await serverSupabase()).auth.getUser();return !error&&user?.id&&user.email&&user.email_confirmed_at?user:null}catch{return null}});
export function localPath(path:unknown,fallback="/studio"):string{if(typeof path!=="string"||!path.startsWith("/")||path.startsWith("//")||path.includes("\\"))return fallback;try{const u=new URL(path,"https://example.invalid");if(u.origin!=="https://example.invalid"||u.pathname.startsWith("/auth/"))return fallback;return u.pathname+u.search+u.hash}catch{return fallback}}
export function loginPath(returnTo="/studio"){return "/login?next="+encodeURIComponent(localPath(returnTo))}
