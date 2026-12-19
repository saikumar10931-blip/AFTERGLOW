import "server-only";
import {currentUser} from "./supabase/server";
export function isAdminEmail(email:string|null|undefined){const expected=process.env.ADMIN_OWNER_EMAIL?.trim().toLowerCase();return !!expected&&!!email&&email.trim().toLowerCase()===expected}
export async function isAdminRequest(_req:Request){const user=await currentUser();return !!user&&isAdminEmail(user.email)}
