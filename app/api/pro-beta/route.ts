import {db,json,owner,sameOrigin} from "@/lib/server";
export async function POST(req:Request){
 const id=await owner(req);if(!id)return json({error:"Sign in first."},401);if(!sameOrigin(req))return json({error:"Invalid origin."},403);
 await db().batch([db().prepare("INSERT INTO beta_memberships(owner,activated) VALUES(?,?) ON CONFLICT(owner) DO NOTHING").bind(id,Date.now()),db().prepare("UPDATE profiles SET plan='pro' WHERE owner=?").bind(id)]);
 return json({plan:"pro",beta:true});
}
