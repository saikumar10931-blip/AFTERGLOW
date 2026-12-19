import {NextResponse} from "next/server";
import {owner,sameOrigin,json} from "@/lib/server";
import {authorization,spotifyConfig,spotifyCookie} from "@/lib/spotify";
export const dynamic="force-dynamic";
export async function POST(req:Request){
 const id=await owner(req);if(!id)return json({error:"Sign in first."},401);
 if(!sameOrigin(req))return json({error:"Invalid origin."},403);
 const config=spotifyConfig();if(!config)return json({error:"Spotify is not configured yet."},503);
 if(new URL(req.url).origin!==new URL(config.redirect).origin)return json({error:"Open the main Afterglow website to connect Spotify."},400);
 const {url,state}=authorization(id,config);const response=NextResponse.redirect(url,303);
 response.cookies.set(spotifyCookie,state,{httpOnly:true,secure:true,sameSite:"lax",path:"/api/spotify/callback",maxAge:600});
 return response;
}
