import {serverSupabase,localPath} from "@/lib/supabase/server";
import {NextResponse} from "next/server";
export async function GET(req:Request){
 const url=new URL(req.url),code=url.searchParams.get("code"),next=localPath(url.searchParams.get("next"));
 if(code){try{const {error}=await (await serverSupabase()).auth.exchangeCodeForSession(code);if(!error)return NextResponse.redirect(new URL(next,url.origin))}catch{}}
 return NextResponse.redirect(new URL("/login?error=Authentication+link+expired+or+invalid",url.origin));
}
