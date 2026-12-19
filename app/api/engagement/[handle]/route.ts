import {db,json,sameOrigin} from "@/lib/server";
import {actorFor,engagementFor,validId} from "@/lib/engagement";
export const dynamic="force-dynamic";
type Context={params:Promise<{handle:string}>};
async function findProfile(handle:string){return db().prepare("SELECT owner,handle FROM profiles WHERE handle=? AND published=1").bind(handle).first<{owner:string;handle:string}>()}
export async function GET(req:Request,{params}:Context){
 const {handle}=await params;const p=await findProfile(handle);if(!p)return json({error:"Profile not found."},404);
 const actor=await actorFor(req,new URL(req.url).searchParams.get("visitor"));return json((await engagementFor(p.owner,p.handle,actor)).publicStats)
}
export async function POST(req:Request,{params}:Context){
 if(!sameOrigin(req))return json({error:"Invalid origin."},403);
 const {handle}=await params;const p=await findProfile(handle);if(!p)return json({error:"Profile not found."},404);
 const b:any=await req.json().catch(()=>null);if(!b||!["heartbeat","leave","like"].includes(b.action))return json({error:"Invalid engagement action."},400);
 const actor=await actorFor(req,b.visitor);
 if(b.action==="heartbeat"||b.action==="leave"){
  if(!validId(b.session))return json({error:"Invalid session."},400);
  if(b.action==="leave"){await db().prepare("DELETE FROM profile_presence WHERE owner=? AND session=?").bind(p.owner,b.session).run();return json({ok:true})}
  const now=Date.now();await db().prepare("INSERT INTO profile_presence(owner,session,last_seen) VALUES(?,?,?) ON CONFLICT(owner,session) DO UPDATE SET last_seen=excluded.last_seen").bind(p.owner,b.session,now).run();
  // Remove expired sessions occasionally; current counts always use the 60-second cutoff.
  if(Math.random()<0.03)await db().prepare("DELETE FROM profile_presence WHERE last_seen<?").bind(now-300_000).run();
 }else{
  if(!actor||typeof b.liked!=="boolean")return json({error:"Invalid like."},400);
  if(b.liked)await db().prepare("INSERT INTO profile_likes(owner,actor,created) VALUES(?,?,?) ON CONFLICT(owner,actor) DO NOTHING").bind(p.owner,actor,Date.now()).run();
  else await db().prepare("DELETE FROM profile_likes WHERE owner=? AND actor=?").bind(p.owner,actor).run();
 }
 return json((await engagementFor(p.owner,p.handle,actor)).publicStats)
}
