import "server-only";
import {currentUser} from "./supabase/server";
import {callBackend} from "./edge-backend";
import queries from "../supabase/functions/afterglow-backend/queries.json";
type Query={index:number;params:unknown[]};
class Prepared {
 constructor(readonly query:string,readonly params:unknown[]=[]){}
 bind(...params:unknown[]){return new Prepared(this.query,params)}
 payload():Query{const index=queries.indexOf(this.query);if(index<0)throw new Error("Query not allowlisted.");return {index,params:this.params}}
 async execute(){return (await callBackend<{rows:any[]}>({action:"query",query:this.payload()})).rows}
 async first<T=Record<string,unknown>>():Promise<T|null>{return ((await this.execute())[0]??null) as T|null}
 async all<T=Record<string,unknown>>():Promise<{results:T[]}>{return {results:await this.execute() as T[]}}
 run(){return this.execute()}
}
export function db(){return {prepare:(query:string)=>new Prepared(query),batch:async(queries:Prepared[])=>callBackend({action:"batch",queries:queries.map(q=>q.payload())})}}
export function json(data:unknown,status=200){return Response.json(data,{status,headers:{"Cache-Control":"no-store"}})}
export async function owner(_req?:Request){return (await currentUser())?.id??null}
export function sameOrigin(req:Request){return req.headers.get("origin")===new URL(req.url).origin}
