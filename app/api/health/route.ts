import {callBackend} from "@/lib/edge-backend";
export const dynamic="force-dynamic";
export async function GET(){
 try{const health=await callBackend<{ok:boolean}>({action:"health"});return Response.json({app:"afterglow",database:health.ok?"connected":"unavailable"},{status:health.ok?200:503,headers:{"Cache-Control":"no-store"}})}
 catch{return Response.json({app:"afterglow",database:"unavailable"},{status:503,headers:{"Cache-Control":"no-store"}})}
}
