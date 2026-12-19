"use client";
import {useState} from "react";
import {browserSupabase} from "@/lib/supabase/browser";
export default function ResetForm(){const [password,setPassword]=useState(""),[again,setAgain]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 async function submit(e:React.FormEvent){e.preventDefault();setError("");if(password!==again){setError("Passwords do not match.");return}setBusy(true);try{const {error}=await browserSupabase().auth.updateUser({password});if(error)throw error;location.assign("/studio")}catch(e){setError(e instanceof Error?e.message:"Could not update password.")}finally{setBusy(false)}}
 return <form className="reset-form" onSubmit={submit}>{error&&<div role="alert" className="notice error">{error}</div>}<label>New password<input type="password" autoComplete="new-password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)}/></label><label>Confirm password<input type="password" autoComplete="new-password" required minLength={8} value={again} onChange={e=>setAgain(e.target.value)}/></label><button className="btn" disabled={busy}>{busy?"Saving…":"Save new password"}</button></form>
}
