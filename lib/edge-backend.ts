import "server-only";
export async function callBackend<T>(body:Record<string,unknown>):Promise<T>{
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,token=process.env.AFTERGLOW_BACKEND_TOKEN;
 if(!url||!token)throw new Error("Afterglow backend not configured.");
 const response=await fetch(url+"/functions/v1/afterglow-backend",{method:"POST",headers:{"Content-Type":"application/json","X-Afterglow-Token":token},body:JSON.stringify(body),cache:"no-store"});
 if(!response.ok)throw new Error("Backend request failed ("+response.status+")");
 return await response.json() as T;
}
export async function signedUpload(path:string){return (await callBackend<{data:{token:string}}>({action:"sign-upload",path})).data}
export async function signedRead(path:string){return (await callBackend<{data:{signedUrl:string}}>({action:"sign-read",path})).data}
