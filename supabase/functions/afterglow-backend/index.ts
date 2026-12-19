import postgres from "npm:postgres@3.4.7";
import {createClient} from "npm:@supabase/supabase-js@2.120.1";
import queries from "./queries.json" with {type:"json"};

const sql=postgres(Deno.env.get("SUPABASE_DB_URL")!,{prepare:false,max:1,idle_timeout:15,connect_timeout:10,types:{bigint:{to:20,from:[20],serialize:String,parse:Number}}});
const key=()=>{try{return JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")||"{}").default||Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||""}catch{return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")||""}};
const sb=()=>createClient(Deno.env.get("SUPABASE_URL")!,key(),{auth:{persistSession:false,autoRefreshToken:false}});
const response=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
async function authorized(req:Request){
 const token=req.headers.get("x-afterglow-token")||"";
 if(!/^[0-9a-f]{64}$/.test(token))return false;
 const [row]=await sql`select token_hash from afterglow_private.backend_auth where id=1`;
 const expected=row?.token_hash;
 if(typeof expected!=="string"||expected.length!==64)return false;
 const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token));
 const actual=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
 let difference=0;for(let i=0;i<64;i++)difference|=actual.charCodeAt(i)^expected.charCodeAt(i);return difference===0;
}
type Query={index:number;params:unknown[]};
function valid(q:Query){if(!q||!Number.isInteger(q.index)||q.index<0||q.index>=queries.length||!Array.isArray(q.params))return false;
 return (queries[q.index].match(/\?/g)||[]).length===q.params.length&&q.params.every(v=>v===null||typeof v==="string"||typeof v==="boolean"||typeof v==="number"&&Number.isFinite(v));}
async function execute(conn:any,q:Query){let index=0;return await conn.unsafe(queries[q.index].replace(/\?/g,()=>"$"+(++index)),q.params)}
Deno.serve(async(req)=>{
 try{
  if(req.method!=="POST")return response({error:"Method not allowed"},405);
  if(!await authorized(req))return response({error:"Unauthorized"},401);
  const raw=await req.text();if(raw.length>250000)return response({error:"Request too large"},413);
  const data=JSON.parse(raw);
  if(data.action==="health"){await sql`select 1`;return response({ok:true})}
  if(data.action==="query"&&valid(data.query))return response({rows:await execute(sql,data.query)});
  if(data.action==="batch"&&Array.isArray(data.queries)&&data.queries.length<=5&&data.queries.every(valid)){
    const results=await sql.begin(async tx=>{const results=[];for(const q of data.queries)results.push(await execute(tx,q));return results});return response({results});
  }
  if((data.action==="sign-upload"||data.action==="sign-read")&&typeof data.path==="string"&&/^[0-9a-f-]{36}\/[0-9a-f-]{36}$/.test(data.path)){
   const bucket=sb().storage.from("profile-media");
   const result=data.action==="sign-upload"?await bucket.createSignedUploadUrl(data.path):await bucket.createSignedUrl(data.path,60);
   if(result.error||!result.data)return response({error:"Media unavailable"},404);
   return response({data:result.data});
  }
  return response({error:"Invalid operation"},400)
 }catch(err){console.error("Backend request failed",err instanceof Error?err.name:"Unknown");return response({error:"Backend request failed"},500)}
});
