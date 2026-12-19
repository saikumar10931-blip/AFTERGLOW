import {db,json,owner,sameOrigin} from "@/lib/server";
export async function POST(req:Request){let id=await owner(req);if(!id)return json({error:"Sign in first."},401);if(!sameOrigin(req))return json({error:"Invalid origin."},403);await db().prepare("INSERT INTO interests(owner,requested) VALUES(?,?) ON CONFLICT(owner) DO NOTHING").bind(id,Date.now()).run();return json({ok:true})}
