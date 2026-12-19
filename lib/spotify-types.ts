export type SpotifyTrack={title:string;artist:string;artwork:string;url:string;progress:number;duration:number;observedAt:number};
export type SpotifyStatus={available:boolean;connected:boolean;shared:boolean;reauth:boolean;activity:SpotifyTrack|null;unavailable?:boolean};
export type SpotifyPublic={enabled:boolean;activity:SpotifyTrack|null;unavailable?:boolean};
export const hiddenSpotify:SpotifyPublic={enabled:false,activity:null};
const text=(v:unknown,max:number)=>typeof v==="string"?v.trim().slice(0,max):"";
const number=(v:unknown)=>typeof v==="number"&&Number.isFinite(v)?Math.max(0,v):0;
function approvedUrl(value:unknown,allowed:(host:string)=>boolean){
 if(typeof value!=="string")return "";
 try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password&&allowed(u.hostname)?u.href:""}catch{return ""}
}
export function parseNowPlaying(body:any,observedAt:number):SpotifyTrack|null{
 if(!body?.is_playing||body?.currently_playing_type!=="track"||!body.item||body.item.is_local)return null;
 const item=body.item,title=text(item.name,180),artist=Array.isArray(item.artists)?item.artists.map((v:any)=>text(v?.name,100)).filter(Boolean).join(", ").slice(0,240):"";
 const url=approvedUrl(item.external_urls?.spotify,h=>h==="open.spotify.com");
 if(!title||!artist||!url)return null;
 const artwork=approvedUrl(item.album?.images?.[0]?.url,h=>h==="scdn.co"||h.endsWith(".scdn.co")||h==="spotifycdn.com"||h.endsWith(".spotifycdn.com"));
 const duration=number(item.duration_ms),progress=Math.min(duration,number(body.progress_ms));
 return {title,artist,artwork,url,progress,duration,observedAt};
}
