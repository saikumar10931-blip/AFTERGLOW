"use client";
import {useEffect,useState} from "react";
import {SocialIcon} from "./social-icon";
import {ArrowUpRight} from "lucide-react";
import {hiddenSpotify,type SpotifyPublic,type SpotifyTrack} from "@/lib/spotify-types";
export type SpotifyAppearance={spotifyPosition:"above-links"|"below-links";spotifyShowArtwork:boolean;spotifyShowProgress:boolean;spotifyShowIdle:boolean};
function Progress({track}:{track:SpotifyTrack}){
 const [now,setNow]=useState(track.observedAt);
 useEffect(()=>{setNow(Date.now());const timer=setInterval(()=>setNow(Date.now()),1000);return ()=>clearInterval(timer)},[track.observedAt]);
 const progress=Math.min(track.duration,Math.max(0,track.progress+Math.max(0,now-track.observedAt)));
 const format=(ms:number)=>Math.floor(ms/60000)+":"+String(Math.floor(ms/1000)%60).padStart(2,"0");
 return <div className="spotify-progress"><div className="spotify-progress-bar" role="progressbar" aria-label="Spotify playback progress" aria-valuemin={0} aria-valuemax={track.duration||1} aria-valuenow={Math.round(progress)}><span style={{width:(track.duration?progress/track.duration*100:0)+"%"}}/></div><div className="spotify-time"><span>{format(progress)}</span><span>{format(track.duration)}</span></div></div>
}
export function SpotifyCard({state,appearance,preview=false}:{state:SpotifyPublic;appearance:SpotifyAppearance;preview?:boolean}){
 if(!state.enabled||(!state.activity&&!appearance.spotifyShowIdle&&!preview))return null;
 const track=state.activity;
 return <div className="spotify-card"><div className="spotify-card-heading"><span className="spotify-brand"><SocialIcon url="" choice="spotify" size={18}/> Spotify</span>{track?<span className="spotify-live"><i/> Listening now</span>:<span className="spotify-idle">{state.unavailable?"Activity unavailable":"Not listening right now"}</span>}</div>
 {track&&<><div className="spotify-track">{appearance.spotifyShowArtwork&&track.artwork&&<img src={track.artwork} alt="" referrerPolicy="no-referrer" className="spotify-artwork"/>}<div><strong title={track.title}>{track.title}</strong><small title={track.artist}>{track.artist}</small></div><a aria-label="Open current track on Spotify" href={track.url} target="_blank" rel="noopener noreferrer"><ArrowUpRight size={17}/></a></div>{appearance.spotifyShowProgress&&track.duration>0&&<Progress track={track}/>}</>}
 </div>
}
export function SpotifyPublicWidget({handle,appearance,allowed}:{handle:string;appearance:SpotifyAppearance;allowed:boolean}){
 const [state,setState]=useState<SpotifyPublic>(hiddenSpotify);
 useEffect(()=>{if(!allowed||!handle){setState(hiddenSpotify);return}let alive=true;let controller:AbortController|null=null;let timer:ReturnType<typeof setTimeout>|null=null;
 const refresh=async()=>{if(!alive)return;if(document.visibilityState!=="hidden"){
  controller=new AbortController();
  try{const res=await fetch("/api/spotify/activity/"+encodeURIComponent(handle),{cache:"no-store",signal:controller.signal});const data=await res.json();if(alive)setState(res.ok&&data.enabled?data:hiddenSpotify)}catch{if(alive)setState(hiddenSpotify)}
 }if(alive)timer=setTimeout(refresh,25000)};
 refresh();return ()=>{alive=false;controller?.abort();if(timer)clearTimeout(timer)};
 },[handle,allowed]);
 return <SpotifyCard state={state} appearance={appearance}/>
}
