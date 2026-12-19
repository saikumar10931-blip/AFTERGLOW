"use client";
import {useEffect,useRef,useState} from "react";
import {Eye,Heart,Radio} from "lucide-react";
import {Profile} from "@/lib/profile";
import {Engagement,emptyEngagement} from "@/lib/engagement-types";
function makeId(){return typeof crypto!=="undefined"&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+"-"+Math.random().toString(36).slice(2)+"-"+Math.random().toString(36).slice(2)}
function persistentId(inStorage:Storage|null,key:string){try{const old=inStorage?.getItem(key);if(old)return old;const next=makeId();inStorage?.setItem(key,next);return next}catch{return makeId()}}
export default function EngagementStrip({profile,preview=false,demo=false,previewStats}:{profile:Profile;preview?:boolean;demo?:boolean;previewStats?:Engagement}){
 const [stats,setStats]=useState<Engagement|null>(null);const [working,setWorking]=useState(false);const [failed,setFailed]=useState(false);
 const ids=useRef<{visitor:string;session:string}|null>(null);
 const endpoint="/api/engagement/"+encodeURIComponent(profile.handle);
 const getIds=()=>{if(ids.current)return ids.current;let local:Storage|null=null;try{local=window.localStorage}catch{}ids.current={visitor:persistentId(local,"afterglow-visitor-v1"),session:makeId()};return ids.current};
 useEffect(()=>{
  if(preview||demo||!profile.handle)return;
  let alive=true;const identity=getIds();
  async function heartbeat(){if(document.visibilityState==="hidden")return;try{const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"heartbeat",...identity}),cache:"no-store"});if(!response.ok)throw Error("stats unavailable");const result=await response.json() as Engagement;if(alive){setStats(result);setFailed(false)}}catch{if(alive)setFailed(true)}}
  function leave(){fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"leave",...identity}),keepalive:true}).catch(()=>{})}
  function visibility(){if(document.visibilityState==="visible")void heartbeat();else leave()}
  void heartbeat();const timer=window.setInterval(heartbeat,20_000);
  document.addEventListener("visibilitychange",visibility);window.addEventListener("pagehide",leave);
  return()=>{alive=false;window.clearInterval(timer);document.removeEventListener("visibilitychange",visibility);window.removeEventListener("pagehide",leave);leave()};
 },[endpoint,preview,demo,profile.handle]);
 const actual=demo?emptyEngagement:preview?previewStats??emptyEngagement:stats;
 const format=(v:number|undefined)=>v===undefined?"—":v.toLocaleString("en-US");
 const toggle=async()=>{if(preview||demo||!stats||working)return;setWorking(true);try{const r=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"like",liked:!stats.liked,...getIds()})});if(!r.ok)throw Error("Could not update like");setStats(await r.json() as Engagement);setFailed(false)}catch{setFailed(true)}finally{setWorking(false)}};
 if((demo&&preview)||(!profile.showViews&&!profile.showLive&&!profile.showLikes))return null;
 return <div className={"engagement-wrap "+(profile.counterPlacement==="panel"?"engagement-in-panel":"engagement-watermark")} style={{"--counter-color":profile.counterColor||"var(--accent)"} as React.CSSProperties}>
 <div className="engagement-strip" aria-label="Profile engagement">
 {profile.showViews&&<span className="engagement-stat" title={actual?format(actual.views)+" displayed views":"Views are loading"}><Eye size={15}/><b>{format(actual?.views)}</b><span>views</span></span>}
 {profile.showLive&&<span className="engagement-stat" title="Active visible browser sessions in the last minute"><Radio size={15}/><b>{format(actual?.live)}</b><span>live</span></span>}
 {profile.showLikes&&<button className={"engagement-stat like-counter "+(actual?.liked?"liked":"")} onClick={toggle} disabled={preview||demo||!stats||working} aria-pressed={!!actual?.liked} title={actual?format(actual.likes)+" displayed likes":"Likes are loading"} aria-label={actual?.liked?"Unlike profile":"Like profile"}><Heart size={15} fill={actual?.liked?"currentColor":"none"}/><b>{format(actual?.likes)}</b><span>likes</span></button>}
 </div>
 {demo&&<small className="engagement-note">Demo counters · not recorded</small>}{preview&&!demo&&<small className="engagement-note">Preview counters</small>}
 {failed&&!preview&&<small className="engagement-note" role="status">Counters temporarily unavailable</small>}
 </div>
}
