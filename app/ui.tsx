"use client";
import React,{useEffect,useRef,useState} from "react";
import {AudioLines,Camera,Link2,Music2,Play,Pause,SkipForward,Volume2,VolumeX,ArrowUpRight,Sparkles,CircleCheck,Headphones,Star,Moon,Crown,Heart} from "lucide-react";
import {Profile,themes,tracks,wallpapers} from "@/lib/profile";
import EngagementStrip from "./engagement-strip";
import {SocialIcon} from "./social-icon";
import {SpotifyCard,SpotifyPublicWidget} from "./spotify-widget";
import type {SpotifyPublic} from "@/lib/spotify-types";
import {inferredLinkLabel,normalizeLinkUrl} from "@/lib/social-links";
import type {Engagement} from "@/lib/engagement-types";
export function Brand(){return <a className="brand" href="/"><span className="brand-mark"><span/><span/><span/></span>afterglow<span className="brand-period">.</span></a>}
export function Nav(){return <header className="nav"><Brand/><nav><a href="/themes">Themes</a><a href="/pricing">Pricing</a><a href="/p/luna">Live demo</a></nav><a className="btn btn-small" href="/studio">Your studio</a></header>}
export function Footer(){return <footer className="footer"><Brand/><span>Made for the internet's individualists.</span><div><a href="/themes">Themes</a><a href="/pricing">Pricing</a><a href="/studio">Studio</a></div></footer>}
function metric(handle:string,kind:string){fetch("/api/events",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({handle,kind}),keepalive:true}).catch(()=>{})}
const badgeIcons={star:Star,moon:Moon,crown:Crown,heart:Heart};
const particles=Array.from({length:24},(_,i)=>({x:(i*37+9)%100,y:(i*67+12)%100,delay:-(i*1.7)%15,duration:7+(i*3)%12,size:2+i%5}));
export function ProfileCard({profile,preview=false,demo=false,compact=false,previewStats,spotifyShared=false,spotifyPreview}:{profile:Profile;preview?:boolean;demo?:boolean;compact?:boolean;previewStats?:Engagement;spotifyShared?:boolean;spotifyPreview?:SpotifyPublic|null}){
 const theme=themes.find(t=>t.id===profile.theme)??themes[0];
 const [entered,setEntered]=useState(preview||!profile.entry);const [playing,setPlaying]=useState(false);const [muted,setMuted]=useState(false);const [index,setIndex]=useState(0);const [wall,setWall]=useState(profile.wallpaper);
 const audio=useRef<HTMLAudioElement>(null);const world=useRef<HTMLDivElement>(null);const tracked=useRef(false);
 const list=profile.customMusic?[{name:profile.customMusicTitle||"Untitled track",url:profile.customMusic},...tracks]:tracks;
 const selected=profile.randomMusic?list[index%list.length]:profile.track==="custom"&&profile.customMusic?list[0]:list.find(t=>t.url===profile.track)??list[0];
 useEffect(()=>{if(!preview&&profile.randomMusic)setIndex(Math.floor(Math.random()*list.length));if(!preview&&!demo&&!tracked.current){tracked.current=true;metric(profile.handle,"view")}},[profile.handle,preview,demo,profile.randomMusic,list.length]);
 useEffect(()=>{setWall(!preview&&profile.randomWallpaper?wallpapers[Math.floor(Math.random()*wallpapers.length)].id:profile.wallpaper)},[profile.wallpaper,profile.randomWallpaper,preview]);
 useEffect(()=>{if(audio.current)audio.current.volume=Math.max(0,Math.min(100,profile.volume))/100},[profile.volume,selected.url,profile.music]);
 const artwork=wallpapers.find(w=>w.id===wall);const background=profile.randomWallpaper&&artwork?artwork.src:profile.background||artwork?.src;
 const video=profile.randomWallpaper?"":profile.backgroundVideo;
 const hasMedia=!!(background||video);
 const accent=profile.accent||theme.accent;
 const start=()=>{setEntered(true);if(profile.music&&audio.current){audio.current.play().then(()=>setPlaying(true)).catch(()=>setPlaying(false))}};
 const toggle=()=>{if(!audio.current)return;if(playing){audio.current.pause();setPlaying(false)}else audio.current.play().then(()=>setPlaying(true)).catch(()=>setPlaying(false))};
 const next=()=>{if(!profile.randomMusic)return;let n=(index+1)%list.length;setIndex(n);if(audio.current){audio.current.src=list[n].url;audio.current.play().then(()=>setPlaying(true)).catch(()=>setPlaying(false))}};
 const Badge=badgeIcons[profile.badge as keyof typeof badgeIcons];
 const spotify=preview&&spotifyPreview?<SpotifyCard state={spotifyPreview} appearance={profile} preview/>:!preview&&!demo&&spotifyShared?<SpotifyPublicWidget handle={profile.handle} appearance={profile} allowed={entered}/>:null;
 return <div ref={world} className={"profile-world font-"+profile.font+" layout-"+profile.layout+" "+(compact?"compact":"")+(profile.motion?" has-motion":"")+(hasMedia?" has-media":"")+(!entered&&!preview?" awaiting-entry":"")} style={{"--tone":theme.color,"--accent":accent,"--panel-opacity":profile.panelOpacity/100,"--panel-blur":profile.blur+"px","--background-dim":profile.backgroundDim/100,"--background-fit":profile.backgroundFit,"--panel-radius":profile.radius+"px","--status-color":profile.statusColor||accent} as React.CSSProperties} onPointerMove={e=>{if(!profile.cursor||e.pointerType==="touch")return;const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty("--cursor-x",(e.clientX-r.left)+"px");e.currentTarget.style.setProperty("--cursor-y",(e.clientY-r.top)+"px");e.currentTarget.style.setProperty("--cursor-show","1")}} onPointerLeave={e=>e.currentTarget.style.setProperty("--cursor-show","0")}>
 {background&&<div className="world-wallpaper" style={{backgroundImage:"url("+JSON.stringify(background)+")"}}/>}
 {video&&<video className="world-video" src={video} autoPlay muted playsInline loop preload="metadata" aria-hidden="true"/>}
 {hasMedia&&profile.backgroundDim>0&&<div className="world-shade"/>}
 {!hasMedia&&<><div className="world-orb"/><div className="world-ring ring1"/><div className="world-ring ring2"/><div className="world-grain"/></>}
 {profile.effect!=="none"&&<div className={"world-particles effect-"+profile.effect} aria-hidden="true">{particles.map((p,i)=><span key={i} style={{"--px":p.x+"%","--py":p.y+"%","--delay":p.delay+"s","--duration":p.duration+"s","--size":p.size+"px"} as React.CSSProperties}/>)}</div>}
 {profile.cursor&&<div className="cursor-glow" aria-hidden="true"/>}
 {profile.music&&<audio ref={audio} src={selected.url} loop preload="none" muted={muted} onPause={()=>setPlaying(false)} onPlay={()=>setPlaying(true)}/>}
 {!entered&&!preview&&<button className="entry-gate" onClick={start}><span className="entry-mark"><Sparkles size={32}/></span><span>{profile.entryText||"Enter "+(profile.name||profile.handle)+"'s world"}</span><small>{profile.music?"Tap to enter with sound":"Tap to enter"}</small><span className="entry-hint"><Headphones size={16}/> {profile.music?"Sound on":"Explore profile"}</span></button>}
 <div className="world-content"><div className="profile-panel">
 {profile.showAvatar&&(profile.avatar||preview)&&<div className={"avatar avatar-"+profile.avatarEffect}>{profile.avatar?<img src={profile.avatar} alt={profile.name+" avatar"} onError={e=>e.currentTarget.style.display="none"}/>:<span>{(profile.name||"A").slice(0,1).toUpperCase()}</span>}{profile.showStatus&&profile.status&&<i/>}</div>}
 {profile.showName&&<div className={"profile-name name-"+profile.nameEffect}>{profile.name||(preview?"Your name":"")}{Badge&&<span className="profile-badge" title="Decorative profile badge"><Badge size={19} strokeWidth={1.8}/></span>}</div>}{profile.showHandle&&<div className="profile-handle">@{profile.handle||(preview?"username":"")}</div>}
 {profile.status&&profile.showStatus&&<div className="profile-status"><span/>{profile.status}</div>}
 {profile.showBio&&profile.bio&&<p className="profile-bio">{profile.bio}</p>}
 {profile.spotifyPosition==="above-links"&&spotify}
 <div className={"profile-links links-"+profile.linkStyle}>{profile.links.filter(l=>l.title||inferredLinkLabel(l.url)).map((l,i)=><a key={i} href={preview?"#":normalizeLinkUrl(l.url)||"#"} target={preview?undefined:"_blank"} rel="noopener noreferrer" onClick={e=>{if(preview){e.preventDefault();return}if(!demo)metric(profile.handle,"click")}}><span className={"link-icon"+(l.icon==="none"?" link-icon-hidden":"")}><SocialIcon url={l.url} choice={l.icon}/></span><span>{l.title||inferredLinkLabel(l.url)}</span><ArrowUpRight size={16}/></a>)}</div>
 {profile.spotifyPosition==="below-links"&&spotify}
 {profile.music&&<div className="music-player"><div className="cover-art"><AudioLines size={21}/></div><div className="track-info"><strong title={selected.name}>{selected.name}</strong>{selected.url===profile.customMusic?(profile.customMusicArtist&&<small>{profile.customMusicArtist}</small>):<small>Afterglow original</small>}</div><button aria-label={playing?"Pause music":"Play music"} onClick={toggle}>{playing?<Pause size={18}/>:<Play size={18}/>}</button>{profile.randomMusic&&<button onClick={next} aria-label="Next track"><SkipForward size={17}/></button>}{!compact&&<button onClick={()=>setMuted(!muted)} aria-label={muted?"Unmute":"Mute"}>{muted?<VolumeX size={17}/>:<Volume2 size={17}/>}</button>}</div>}
 {profile.counterPlacement==="panel"&&<EngagementStrip profile={profile} preview={preview} demo={demo} previewStats={previewStats}/>}
 </div>{profile.counterPlacement==="watermark"&&<EngagementStrip profile={profile} preview={preview} demo={demo} previewStats={previewStats}/>}
 {!profile.hideBrand&&<a className="made-with" href="/">✳ &nbsp; made with afterglow</a>}</div>
 </div>
}
export function PlanCards({onUpgrade,active=false}:{onUpgrade?:()=>void;active?:boolean}){
 const free=["1 public bio page","4 signature themes","Up to 5 links","Music & entrance screen","Basic view / click analytics"];
 const pro=["Everything in Free","All premium artwork, GIF & video backgrounds","Advanced styling controls & motion effects","Up to 25 links","Custom music, fonts & badges","Remove Afterglow branding"];
 return <div className="plan-grid">{[{name:"Free",price:"₹0",sub:"Forever",items:free,pro:false},{name:"Pro",price:"₹149",sub:"/ month after beta · proposed",items:pro,pro:true}].map(p=><article key={p.name} className={"plan-card "+(p.pro?"pro-plan":"")}><div className="plan-head"><h3>{p.name}</h3>{p.pro&&<span className="pill">Free beta</span>}</div><h2>{p.price}<small>{p.sub}</small></h2><p>{p.pro?"For creators who want it all.":"All the essentials to express yourself."}</p><ul>{p.items.map(i=><li key={i}><CircleCheck size={18}/>{i}</li>)}</ul>{p.pro?<button className="btn full" disabled={active} onClick={onUpgrade??(()=>location.assign("/studio?tab=plans"))}>{active?"Pro beta active":"Unlock free Pro beta"}</button>:<a className="btn btn-secondary full" href="/studio">Start free</a>}</article>)}</div>
}
