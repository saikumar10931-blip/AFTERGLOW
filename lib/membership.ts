import {db} from "./server";
export async function planFor(id:string, existing?:string):Promise<"free"|"pro">{
 if(existing==="pro")return "pro";
 const member=await db().prepare("SELECT owner FROM beta_memberships WHERE owner=?").bind(id).first();
 return member?"pro":"free";
}
