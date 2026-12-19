import {currentUser,loginPath} from "@/lib/supabase/server";
import {isAdminEmail} from "@/lib/admin";
import {redirect} from "next/navigation";
import AdminPanel from "./panel";
export const dynamic="force-dynamic";
export default async function AdminPage(){
 const user=await currentUser();if(!user)redirect(loginPath("/admin"));
 if(!isAdminEmail(user.email))return <main className="not-found"><h1>Owner access only.</h1><p>This dashboard is reserved for the site owner.</p><a className="btn" href="/studio">Back to studio</a></main>;
 return <AdminPanel/>;
}
