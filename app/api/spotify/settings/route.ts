import {owner,json,sameOrigin} from "@/lib/server";
import {spotifyStatus,shareSpotify,disconnectSpotify} from "@/lib/spotify";
export const dynamic="force-dynamic";
export async function GET(req:Request){
 const id=await owner(req);if(!id)return json({error:"Sign in first."},401);
 try{return json(await spotifyStatus(id))}catch{return json({error:"Spotify settings are temporarily unavailable."},503)}
}
export async function POST(req:Request){
 const id=await owner(req);if(!id)return json({error:"Sign in first."},401);
 if(!sameOrigin(req))return json({error:"Invalid origin."},403);
 const body=await req.json().catch(()=>null);
 try{
  if(body?.action==="disconnect"){await disconnectSpotify(id);return json({ok:true})}
  if(body?.action==="share"&&typeof body.shared==="boolean"){
   const saved=await shareSpotify(id,body.shared);return saved?json({ok:true,shared:saved.shared}):json({error:"Connect Spotify first."},409)
  }
  return json({error:"Invalid request."},400)
 }catch{return json({error:"Could not update Spotify settings."},503)}
}
