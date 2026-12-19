import {serverSupabase} from "@/lib/supabase/server";
import {sameOrigin} from "@/lib/server";
import {NextResponse} from "next/server";
export async function POST(req:Request){if(!sameOrigin(req))return new Response("Invalid origin",{status:403});await (await serverSupabase()).auth.signOut();return NextResponse.redirect(new URL("/",req.url),303)}
