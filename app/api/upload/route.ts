import {db,json,owner,sameOrigin} from "@/lib/server";
import {signedUpload} from "@/lib/edge-backend";
import {planFor} from "@/lib/membership";
const allowed:Record<string,string[]>={
 avatar:["image/jpeg","image/png","image/webp","image/gif"],
 background:["image/jpeg","image/png","image/webp","image/gif"],
 music:["audio/mpeg","audio/wav","audio/ogg","audio/mp4"],
 video:["video/mp4","video/webm"]
};
export async function POST(req:Request){
 const id=await owner(req);if(!id)return json({error:"Sign in first."},401);if(!sameOrigin(req))return json({error:"Invalid origin."},403);
 const b=await req.json().catch(()=>null);
 if(!b||typeof b.kind!=="string"||!allowed[b.kind]?.includes(b.type)||!Number.isSafeInteger(b.size)||b.size<1||b.size>8_000_000)return json({error:"Choose an accepted file under 8 MB."},400);
 if(b.kind!=="avatar"){const r=await db().prepare("SELECT plan FROM profiles WHERE owner=?").bind(id).first<any>();if(await planFor(id,r?.plan)!=="pro")return json({error:"Custom backgrounds and audio require Pro."},403)}
 const recent=await db().prepare("SELECT COUNT(*) count FROM media WHERE owner=? AND created>?").bind(id,Date.now()-60*60*1000).first<{count:number}>();if((recent?.count??0)>=30)return json({error:"Upload limit reached. Try again in an hour."},429);
 const key=crypto.randomUUID(),path=id+"/"+key;
 const data=await signedUpload(path).catch(()=>null);
 if(!data)return json({error:"Unable to start upload."},503);
 await db().prepare("INSERT INTO media(key,owner,path,kind,created) VALUES(?,?,?,?,?)").bind(key,id,path,b.kind,Date.now()).run();
 return json({url:"/api/media/"+key,path,token:data.token,bucket:"profile-media"});
}
