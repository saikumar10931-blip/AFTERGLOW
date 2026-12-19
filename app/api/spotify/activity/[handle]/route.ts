import {json} from "@/lib/server";
import {spotifyPublic} from "@/lib/spotify";
import {hiddenSpotify} from "@/lib/spotify-types";
export const dynamic="force-dynamic";
export async function GET(_req:Request,{params}:{params:Promise<{handle:string}>}){
 const {handle}=await params;
 if(!/^[a-z0-9][a-z0-9_-]{2,23}$/.test(handle))return json(hiddenSpotify);
 try{return json(await spotifyPublic(handle))}catch{return json({...hiddenSpotify,unavailable:true})}
}
