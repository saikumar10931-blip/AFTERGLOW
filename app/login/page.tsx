import {Brand} from "../ui";
import LoginForm from "./form";
import {currentUser,localPath} from "@/lib/supabase/server";
import {redirect} from "next/navigation";
export const dynamic="force-dynamic";
export default async function LoginPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const q=await searchParams,next=localPath(q.next);
 if(await currentUser())redirect(next);
 return <main className="auth-screen"><header className="auth-nav"><Brand/><a href="/">Back to home</a></header><section className="auth-art"><div><span className="auth-kicker">Make your link feel like you.</span><h1>Show up as<br/>yourself.</h1><p>Your music. Your aesthetic. Your world.</p></div></section><section className="auth-side"><LoginForm next={next} initialError={typeof q.error==="string"?"Your authentication link is invalid or expired. Please try again.":""}/></section></main>
}
