import {db} from "./server";
import {currentUser} from "./supabase/server";
import {displayedCount,type Engagement} from "./engagement-types";
export const LIVE_WINDOW=60_000;
export async function engagementFor(ownerId:string,handle:string,actor?:string){
 const [views,likes,live,overrides,liked]=await Promise.all([
  db().prepare("SELECT COUNT(*) count FROM events WHERE handle=? AND kind='view'").bind(handle).first<{count:number}>(),
  db().prepare("SELECT COUNT(*) count FROM profile_likes WHERE owner=?").bind(ownerId).first<{count:number}>(),
  db().prepare("SELECT COUNT(*) count FROM profile_presence WHERE owner=? AND last_seen>=?").bind(ownerId,Date.now()-LIVE_WINDOW).first<{count:number}>(),
  db().prepare("SELECT min_views,min_likes FROM engagement_overrides WHERE owner=?").bind(ownerId).first<{min_views:number;min_likes:number}>(),
  actor?db().prepare("SELECT actor FROM profile_likes WHERE owner=? AND actor=?").bind(ownerId,actor).first():Promise.resolve(null),
 ]);
 const actualViews=views?.count??0,actualLikes=likes?.count??0,minViews=overrides?.min_views??0,minLikes=overrides?.min_likes??0;
 const publicStats:Engagement={views:displayedCount(actualViews,minViews),likes:displayedCount(actualLikes,minLikes),live:live?.count??0,liked:!!liked,viewsAdjusted:minViews>actualViews,likesAdjusted:minLikes>actualLikes,adjusted:minViews>actualViews||minLikes>actualLikes};
 return {actualViews,actualLikes,minViews,minLikes,publicStats}
}
export function validId(v:unknown):v is string {return typeof v==="string"&&/^[a-z0-9-]{16,64}$/i.test(v)}
export async function actorFor(req:Request,visitor:unknown){
 const signed=(await currentUser())?.id;
 const raw=signed?"signed:"+signed:validId(visitor)?"browser:"+visitor:null;
 if(!raw)return undefined;
 const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(raw));return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");
}
