import {NextResponse} from "next/server";
import {cookies} from "next/headers";
import {owner} from "@/lib/server";
import {connectSpotify,spotifyConfig,spotifyCookie,validState} from "@/lib/spotify";
export const dynamic="force-dynamic";
export async function GET(req:Request){
 const url=new URL(req.url),config=spotifyConfig();
 function finish(status:string){
  const target=new URL("/studio?tab=spotify&spotify="+status,config?new URL(config.redirect).origin:url.origin);
  const response=NextResponse.redirect(target,303);
  response.cookies.set(spotifyCookie,"",{httpOnly:true,secure:true,sameSite:"lax",path:"/api/spotify/callback",maxAge:0});
  response.headers.set("Referrer-Policy","no-referrer");return response;
 }
 const id=await owner(req),cookie=(await cookies()).get(spotifyCookie)?.value??"",state=url.searchParams.get("state"),code=url.searchParams.get("code");
 if(!config||!id||!state||!validState(id,cookie,state,config))return finish("invalid");
 if(url.searchParams.has("error"))return finish("cancelled");
 if(!code||code.length>2048)return finish("invalid");
 try{await connectSpotify(id,code,config);return finish("connected")}catch{return finish("failed")}
}
