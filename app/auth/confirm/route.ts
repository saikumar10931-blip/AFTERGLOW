import {serverSupabase,localPath} from "@/lib/supabase/server";
import {NextResponse} from "next/server";
import type {EmailOtpType} from "@supabase/supabase-js";
export async function GET(req:Request){
 const url=new URL(req.url),hash=url.searchParams.get("token_hash"),type=url.searchParams.get("type");
 if(hash&&(type==="email"||type==="signup"||type==="recovery")){try{const {error}=await (await serverSupabase()).auth.verifyOtp({token_hash:hash,type:type as EmailOtpType});if(!error)return NextResponse.redirect(new URL(type==="recovery"?"/auth/reset":localPath(url.searchParams.get("next")),url.origin))}catch{}}
 return NextResponse.redirect(new URL("/login?error=Verification+link+expired+or+invalid",url.origin))
}
