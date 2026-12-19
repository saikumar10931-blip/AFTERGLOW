import {db,json,owner,sameOrigin} from "@/lib/server";
import {defaultProfile,examples,normalize,parseProfile} from "@/lib/profile";
import {planFor} from "@/lib/membership";
import {engagementFor} from "@/lib/engagement";
import {emptyEngagement} from "@/lib/engagement-types";
export const dynamic="force-dynamic";
export async function GET(req:Request){
 const id=await owner(req);if(!id)return json({error:"Sign in first."},401);
 const row=await db().prepare("SELECT handle,data,plan,published FROM profiles WHERE owner=?").bind(id).first<any>();
 const plan=await planFor(id,row?.plan);
 if(!row)return json({profile:{...defaultProfile,plan},views:0,clicks:0,likes:0,live:0,engagement:emptyEngagement,days:[]});
 const daily=await db().prepare("SELECT day::text AS day,kind,COUNT(*) count FROM events WHERE handle=? GROUP BY day,kind ORDER BY day DESC LIMIT 120").bind(row.handle).all<any>();
 const totals=await db().prepare("SELECT kind,COUNT(*) count FROM events WHERE handle=? GROUP BY kind").bind(row.handle).all<any>();
 const engagement=await engagementFor(id,row.handle);
 const interest=await db().prepare("SELECT owner FROM interests WHERE owner=?").bind(id).first();
 return json({profile:parseProfile({...row,plan}),views:totals.results.find(x=>x.kind==="view")?.count??0,clicks:totals.results.find(x=>x.kind==="click")?.count??0,likes:engagement.actualLikes,live:engagement.publicStats.live,engagement:engagement.publicStats,days:daily.results,interest:!!interest});
}
export async function POST(req:Request){
 const id=await owner(req);if(!id)return json({error:"Sign in first."},401);if(!sameOrigin(req))return json({error:"Invalid origin."},403);
 const input=await req.json().catch(()=>null);if(!input||typeof input!=="object")return json({error:"Invalid profile."},400);
 const existing=await db().prepare("SELECT handle,plan FROM profiles WHERE owner=?").bind(id).first<any>();
 const p=normalize(input,await planFor(id,existing?.plan));
 if(!/^[a-z0-9][a-z0-9_-]{2,23}$/.test(p.handle)||examples.some(x=>x.handle===p.handle)||["studio","admin","api","pricing","themes"].includes(p.handle))return json({error:"Choose a unique 3–24 character username using letters, numbers, _ or -."},400);
 if(!p.name)return json({error:"Enter a display name."},400);
 try {
  const write=db().prepare("INSERT INTO profiles(owner,handle,data,plan,published,updated) VALUES(?,?,?,?,?,?) ON CONFLICT(owner) DO UPDATE SET handle=excluded.handle,data=excluded.data,plan=excluded.plan,published=excluded.published,updated=excluded.updated").bind(id,p.handle,JSON.stringify(p),p.plan,p.published?1:0,Date.now());
  if(existing&&existing.handle!==p.handle)await db().batch([write,db().prepare("UPDATE events SET handle=? WHERE handle=?").bind(p.handle,existing.handle)]);else await write.run();
 }catch{return json({error:"That username may already be taken. Try another one."},409)}
 return json({profile:p});
}
