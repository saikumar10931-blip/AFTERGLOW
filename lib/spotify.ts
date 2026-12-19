import "server-only";
import {createCipheriv,createDecipheriv,randomBytes,randomUUID,timingSafeEqual} from "node:crypto";
import {db} from "./server";
import {hiddenSpotify,parseNowPlaying,type SpotifyTrack,type SpotifyStatus,type SpotifyPublic} from "./spotify-types";

export const spotifyQueries={
 owner:"SELECT owner,connection_id,shared,reauth,snapshot,snapshot_at FROM afterglow_private.spotify_connections WHERE owner=?",
 shared:"SELECT c.owner,c.connection_id,c.shared,c.reauth,c.snapshot,c.snapshot_at FROM afterglow_private.spotify_connections c JOIN public.profiles p ON p.owner=c.owner WHERE p.handle=? AND p.published=1 AND c.shared=true AND c.reauth=false",
 connect:"INSERT INTO afterglow_private.spotify_connections(owner,connection_id,tokens,shared,reauth,snapshot,snapshot_at,next_poll_at) VALUES(?,?,?,false,false,NULL,0,0) ON CONFLICT(owner) DO UPDATE SET connection_id=excluded.connection_id,tokens=excluded.tokens,shared=false,reauth=false,snapshot=NULL,snapshot_at=0,next_poll_at=0",
 visibility:"UPDATE afterglow_private.spotify_connections SET shared=?,connection_id=?,snapshot=NULL,snapshot_at=0,next_poll_at=0 WHERE owner=? AND reauth=false RETURNING shared",
 disconnect:"DELETE FROM afterglow_private.spotify_connections WHERE owner=?",
 claim:"UPDATE afterglow_private.spotify_connections SET next_poll_at=? WHERE owner=? AND connection_id=? AND reauth=false AND next_poll_at<=? RETURNING tokens",
 finish:"UPDATE afterglow_private.spotify_connections SET tokens=?,snapshot=?,snapshot_at=?,next_poll_at=?,reauth=?,shared=CASE WHEN ? THEN false ELSE shared END WHERE owner=? AND connection_id=? AND next_poll_at=?"
} as const;
type Config={id:string;secret:string;key:Buffer;redirect:string};
type Tokens={access:string;refresh:string;expires:number};
type Row={owner:string;connection_id:string;shared:boolean;reauth:boolean;snapshot:string|null;snapshot_at:number};
type OAuthState={owner:string;nonce:string;expires:number};
export const spotifyCookie="afterglow_spotify_oauth";

export function spotifyConfig():Config|null{
 const id=process.env.SPOTIFY_CLIENT_ID,secret=process.env.SPOTIFY_CLIENT_SECRET,key=process.env.SPOTIFY_TOKEN_ENCRYPTION_KEY,redirect=process.env.SPOTIFY_REDIRECT_URI;
 if(!id||!secret||!key||!redirect||!(/^[0-9a-f]{64}$/i.test(key)))return null;
 try{const u=new URL(redirect);if(u.protocol!=="https:"||u.pathname!=="/api/spotify/callback"||u.search||u.hash||u.username||u.password)return null}catch{return null}
 return {id,secret,key:Buffer.from(key,"hex"),redirect};
}
function seal(config:Config,value:unknown,context:string){
 const iv=randomBytes(12),cipher=createCipheriv("aes-256-gcm",config.key,iv);
 cipher.setAAD(Buffer.from(context));const buf=Buffer.concat([cipher.update(JSON.stringify(value),"utf8"),cipher.final()]);
 return [iv,cipher.getAuthTag(),buf].map(b=>b.toString("base64url")).join(".");
}
function unseal<T>(config:Config,value:string,context:string):T{
 const [iv,tag,ciphertext]=value.split(".").map(s=>Buffer.from(s,"base64url"));
 if(iv?.length!==12||tag?.length!==16||!ciphertext)throw Error("Invalid encrypted data");
 const cipher=createDecipheriv("aes-256-gcm",config.key,iv);cipher.setAAD(Buffer.from(context));cipher.setAuthTag(tag);
 return JSON.parse(Buffer.concat([cipher.update(ciphertext),cipher.final()]).toString("utf8")) as T;
}
export function authorization(owner:string,config:Config){
 const nonce=randomBytes(32).toString("base64url");
 const state=seal(config,{owner,nonce,expires:Date.now()+600000},"oauth");
 const url=new URL("https://accounts.spotify.com/authorize");
 url.search=new URLSearchParams({client_id:config.id,response_type:"code",redirect_uri:config.redirect,scope:"user-read-currently-playing",state:nonce}).toString();
 return {url,state};
}
export function validState(owner:string,cookie:string,state:string,config:Config){
 try{const v=unseal<OAuthState>(config,cookie,"oauth");const a=Buffer.from(v.nonce),b=Buffer.from(state);return v.owner===owner&&v.expires>Date.now()&&a.length===b.length&&timingSafeEqual(a,b)}catch{return false}
}
class TokenError extends Error{constructor(public readonly status:number,public readonly invalidGrant:boolean,public readonly retryAfter:number){super("Spotify token error")}}
function backoff(header:string|null){const n=Number(header);return Number.isFinite(n)&&n>0?Math.min(3600000,Math.max(25000,n*1000)):60000}
async function tokenRequest(config:Config,data:Record<string,string>,previous?:Tokens):Promise<Tokens>{
 const res=await fetch("https://accounts.spotify.com/api/token",{method:"POST",headers:{"Authorization":"Basic "+Buffer.from(config.id+":"+config.secret).toString("base64"),"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams(data),cache:"no-store",signal:AbortSignal.timeout(8000)});
 const result=await res.json().catch(()=>null);
 if(!res.ok)throw new TokenError(res.status,result?.error==="invalid_grant",backoff(res.headers.get("Retry-After")));
 if(typeof result?.access_token!=="string"||!result.access_token||(!(typeof result.refresh_token==="string"&&result.refresh_token)&&!previous?.refresh))throw Error("Invalid Spotify response");
 const ttl=typeof result.expires_in==="number"&&result.expires_in>0?Math.min(result.expires_in,86400):3600;
 return {access:result.access_token,refresh:result.refresh_token||previous?.refresh,expires:Date.now()+ttl*1000};
}
export async function connectSpotify(owner:string,code:string,config:Config){
 const tokens=await tokenRequest(config,{grant_type:"authorization_code",code,redirect_uri:config.redirect});
 await db().prepare(spotifyQueries.connect).bind(owner,randomUUID(),seal(config,tokens,"spotify:"+owner)).run();
}
export async function shareSpotify(owner:string,shared:boolean){
 return await db().prepare(spotifyQueries.visibility).bind(shared,randomUUID(),owner).first<{shared:boolean}>();
}
export async function disconnectSpotify(owner:string){await db().prepare(spotifyQueries.disconnect).bind(owner).run()}
const ownerRow=(owner:string)=>db().prepare(spotifyQueries.owner).bind(owner).first<Row>();
const publicRow=(handle:string)=>db().prepare(spotifyQueries.shared).bind(handle).first<Row>();
function activeTrack(row:Row|null):SpotifyTrack|null{
 if(!row?.snapshot||row.reauth||Date.now()-row.snapshot_at>45000)return null;
 try{return JSON.parse(row.snapshot) as SpotifyTrack}catch{return null}
}
async function refreshSnapshot(row:Row,config:Config){
 if(row.reauth)return false;
 const now=Date.now(),lease=now+45000;
 const claimed=await db().prepare(spotifyQueries.claim).bind(lease,row.owner,row.connection_id,now).first<{tokens:string}>();
 if(!claimed)return false;
 let encrypted=claimed.tokens,activity:SpotifyTrack|null=null,reauth=false,delay=25000,unavailable=false;
 try{
  let tokens=unseal<Tokens>(config,encrypted,"spotify:"+row.owner);
  const renew=async()=>{tokens=await tokenRequest(config,{grant_type:"refresh_token",refresh_token:tokens.refresh},tokens);encrypted=seal(config,tokens,"spotify:"+row.owner)};
  if(tokens.expires<Date.now()+60000)await renew();
  const request=()=>fetch("https://api.spotify.com/v1/me/player/currently-playing",{headers:{Authorization:"Bearer "+tokens.access},cache:"no-store",signal:AbortSignal.timeout(8000)});
  let res=await request();
  if(res.status===401){await renew();res=await request()}
  if(res.status===204)activity=null;
  else if(res.ok)activity=parseNowPlaying(await res.json(),Date.now());
  else if(res.status===401){reauth=true;unavailable=true;delay=60000;}
  else{delay=res.status===429?backoff(res.headers.get("Retry-After")):60000;unavailable=true}
 }catch(error){reauth=error instanceof TokenError&&error.invalidGrant;delay=error instanceof TokenError?error.retryAfter:60000;unavailable=true}
 const observed=Date.now();
 await db().prepare(spotifyQueries.finish).bind(reauth?"":encrypted,activity?JSON.stringify(activity):null,unavailable?-observed:observed,observed+delay,reauth,reauth,row.owner,row.connection_id,lease).run();
 return unavailable;
}
export async function spotifyStatus(owner:string):Promise<SpotifyStatus>{
 const config=spotifyConfig();
 if(!config)return {available:false,connected:false,shared:false,reauth:false,activity:null};
 let row=await ownerRow(owner),unavailable=false;
 if(row&&!row.reauth){unavailable=await refreshSnapshot(row,config);row=await ownerRow(owner)}
 return {available:true,connected:!!row,shared:!!row?.shared,reauth:!!row?.reauth,activity:activeTrack(row),unavailable:unavailable||!!(row&&row.snapshot_at<0)};
}
export async function isSpotifyShared(handle:string){return !!spotifyConfig()&&!!await publicRow(handle)}
export async function spotifyPublic(handle:string):Promise<SpotifyPublic>{
 const config=spotifyConfig();if(!config)return hiddenSpotify;
 let row=await publicRow(handle);if(!row)return hiddenSpotify;
 const unavailable=await refreshSnapshot(row,config);
 // Recheck consent after any in-flight fetch, even on disconnect or profile rename.
 row=await publicRow(handle);if(!row)return hiddenSpotify;
 return {enabled:true,activity:activeTrack(row),unavailable:unavailable||!!(row&&row.snapshot_at<0)};
}
