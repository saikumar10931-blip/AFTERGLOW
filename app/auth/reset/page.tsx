import {currentUser,loginPath} from "@/lib/supabase/server";
import {redirect} from "next/navigation";
import ResetForm from "./reset";
import {Brand} from "../../ui";
export const dynamic="force-dynamic";
export default async function Page(){if(!await currentUser())redirect(loginPath("/auth/reset"));return <main className="signin"><Brand/><div className="signin-card"><h1>Choose a new password</h1><ResetForm/></div></main>}
