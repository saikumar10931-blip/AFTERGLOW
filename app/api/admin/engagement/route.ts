import {db,json,sameOrigin} from "@/lib/server";
import {isAdminRequest} from "@/lib/admin";
import {engagementFor,LIVE_WINDOW} from "@/lib/engagement";
import {displayedCount,validMinimum,type AdminEngagement} from "@/lib/engagement-types";
export const dynamic="force-dynamic";
export async function GET(req:Request){
 if(!await isAdminRequest(req))return json({error:"Owner access required."},403);
 const q=(new URL(req.url).searchParams.get("q")??"").trim().slice(0,80);
 const rows=await db().prepare(`SELECT p.handle,p.data,p.published,COALESCE(o.min_views,0) min_views,COALESCE(o.min_likes,0) min_likes,
 (SELECT COUNT(*) FROM events e WHERE e.handle=p.handle AND e.kind='view') actual_views,
 (SELECT COUNT(*) FROM profile_likes l WHERE l.owner=p.owner) actual_likes,
 (SELECT COUNT(*) FROM profile_presence s WHERE s.owner=p.owner AND s.last_seen>=?) live
 FROM profiles p LEFT JOIN engagement_overrides o ON o.owner=p.owner
 WHERE p.handle LIKE ? OR p.data LIKE ? ORDER BY p.updated DESC LIMIT 200`).bind(Date.now()-LIVE_WINDOW,"%"+q+"%","%"+q+"%").all<any>();
 const profiles:AdminEngagement[]=rows.results.map(r=>{let name=r.handle;try{name=JSON.parse(r.data).name||r.handle}catch{}return {handle:r.handle,name,published:!!r.published,actualViews:r.actual_views,actualLikes:r.actual_likes,live:r.live,minViews:r.min_views,minLikes:r.min_likes,displayViews:displayedCount(r.actual_views,r.min_views),displayLikes:displayedCount(r.actual_likes,r.min_likes)}});
 return json({profiles});
}
export async function POST(req:Request){
 if(!await isAdminRequest(req))return json({error:"Owner access required."},403);
 if(!sameOrigin(req))return json({error:"Invalid origin."},403);
 const b:any=await req.json().catch(()=>null);
 if(!b||typeof b.handle!=="string"||!validMinimum(b.minViews)||!validMinimum(b.minLikes))return json({error:"Enter whole-number minimums between 0 and 1,000,000,000."},400);
 const p=await db().prepare("SELECT owner,handle FROM profiles WHERE handle=?").bind(b.handle).first<{owner:string;handle:string}>();if(!p)return json({error:"Profile not found."},404);
 await db().prepare("INSERT INTO engagement_overrides(owner,min_views,min_likes,updated) VALUES(?,?,?,?) ON CONFLICT(owner) DO UPDATE SET min_views=excluded.min_views,min_likes=excluded.min_likes,updated=excluded.updated").bind(p.owner,b.minViews,b.minLikes,Date.now()).run();
 const stats=await engagementFor(p.owner,p.handle);
 return json({ok:true,minViews:stats.minViews,minLikes:stats.minLikes,displayViews:stats.publicStats.views,displayLikes:stats.publicStats.likes});
}
