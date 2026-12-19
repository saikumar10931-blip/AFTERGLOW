import {currentUser,loginPath} from "@/lib/supabase/server";
import {redirect} from "next/navigation";
import Studio from "./studio";
import {isAdminEmail} from "@/lib/admin";
export const dynamic="force-dynamic";
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const user=await currentUser();
 if(!user){const query=await searchParams;const q=new URLSearchParams();for(const key of ["tab","theme","wallpaper","avatar"])if(typeof query[key]==="string")q.set(key,query[key]);redirect(loginPath("/studio"+(q.size?"?"+q.toString():"")))}
 return <Studio user={user.user_metadata?.full_name||user.user_metadata?.name||user.email||"Creator"} signout="/auth/signout" isAdmin={isAdminEmail(user.email)}/>;
}
