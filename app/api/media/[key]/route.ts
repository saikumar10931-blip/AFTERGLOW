import {db,owner} from "@/lib/server";
import {signedRead} from "@/lib/edge-backend";
import {normalize} from "@/lib/profile";
export const dynamic="force-dynamic";
export async function GET(req:Request,{params}:{params:Promise<{key:string}>}){
 const {key}=await params;if(!/^[a-z0-9-]{36}$/.test(key))return new Response("Not found",{status:404});
 const meta=await db().prepare("SELECT owner,path FROM media WHERE key=?").bind(key).first<{owner:string;path:string}>();if(!meta)return new Response("Not found",{status:404});
 const me=await owner(req);let publicMedia=false;
 if(me!==meta.owner){const row=await db().prepare("SELECT data,plan FROM profiles WHERE owner=? AND published=1").bind(meta.owner).first<{data:string;plan:"free"|"pro"}>();if(row){try{const p=normalize(JSON.parse(row.data),row.plan);publicMedia=[p.avatar,p.background,p.backgroundVideo,p.customMusic].includes("/api/media/"+key)}catch{}}
 if(!publicMedia)return new Response("Not found",{status:404});}
 // Short-lived read URL; private bucket and access check protect unpublished uploads.
 const data=await signedRead(meta.path).catch(()=>null);if(!data)return new Response("Not found",{status:404});
 return new Response(null,{status:307,headers:{Location:data.signedUrl,"Cache-Control":"private, no-store","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff"}});
}
