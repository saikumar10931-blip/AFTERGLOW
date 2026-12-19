"use client";
import {useState} from "react";
import {browserSupabase} from "@/lib/supabase/browser";
import {ArrowRight,Mail,LockKeyhole,Eye,EyeOff} from "lucide-react";
type Mode="signup"|"login"|"forgot";
export default function LoginForm({next,initialError}:{next:string;initialError:string}){
 const [mode,setMode]=useState<Mode>("signup"),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[show,setShow]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(initialError),[notice,setNotice]=useState("");
 function change(m:Mode){setMode(m);setError("");setNotice("");setPassword("")}
 const authReturn=(target:string)=>new URL("/auth/callback?next="+encodeURIComponent(target),location.origin).toString();
 async function submit(e:React.FormEvent){e.preventDefault();if(busy)return;setBusy(true);setError("");setNotice("");
 try{const sb=browserSupabase();
 if(mode==="forgot"){const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:authReturn("/auth/reset")});if(error)throw error;setNotice("If an account exists, a reset link has been sent to your email.")}
 else if(mode==="signup"){const {data,error}=await sb.auth.signUp({email,password,options:{emailRedirectTo:authReturn(next)}});if(error)throw error;if(data.session){location.assign(next);return}setNotice("Check your email for a confirmation link, then return to sign in.")}
 else {const {error}=await sb.auth.signInWithPassword({email,password});if(error)throw error;location.assign(next);return}
 }catch(err){setError(err instanceof Error?err.message:"Unable to connect. Try again.")}finally{setBusy(false)}
 }
 async function google(){setBusy(true);setNotice("");setError("");try{const {error}=await browserSupabase().auth.signInWithOAuth({provider:"google",options:{redirectTo:authReturn(next)}});if(error)throw error}catch(err){setError(err instanceof Error?err.message:"Google sign-in could not start.");setBusy(false)}}
 return <div className="auth-card">
 <div className="auth-mode"><button className={mode==="signup"?"active":""} type="button" onClick={()=>change("signup")}>Create account</button><button className={mode==="login"?"active":""} type="button" onClick={()=>change("login")}>Sign in</button></div>
 <h2>{mode==="signup"?"Claim your corner.":mode==="login"?"Welcome back.":"Reset your password."}</h2><p>{mode==="signup"?"Make a personal bio link in minutes.":mode==="login"?"Sign in to your Afterglow studio.":"We’ll send a password reset link to your email."}</p>
 {error&&<div className="notice error" role="alert">{error}</div>}{notice&&<div className="notice" role="status">{notice}</div>}
 {mode!=="forgot"&&<><button className="auth-google" disabled={busy} onClick={google}><span className="google-g" aria-hidden="true">G</span> Continue with Google</button><div className="auth-divider"><span>or continue with email</span></div></>}
 <form onSubmit={submit}><label>Email address<div className="auth-input"><Mail size={18}/><input type="email" autoComplete="email" required placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/></div></label>
 {mode!=="forgot"&&<label>Password<div className="auth-input"><LockKeyhole size={18}/><input type={show?"text":"password"} autoComplete={mode==="signup"?"new-password":"current-password"} placeholder={mode==="signup"?"At least 8 characters":"Your password"} minLength={mode==="signup"?8:undefined} required value={password} onChange={e=>setPassword(e.target.value)}/><button className="icon-btn" type="button" aria-label={show?"Hide password":"Show password"} onClick={()=>setShow(!show)}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></label>}
 {mode==="login"&&<button className="auth-text" type="button" onClick={()=>change("forgot")}>Forgot password?</button>}
 <button className="btn full" disabled={busy}>{busy?"Please wait…":mode==="signup"?"Create free account":mode==="login"?"Sign in":"Send reset link"} {!busy&&<ArrowRight size={18}/>}</button></form>
 {mode==="forgot"&&<button className="auth-text" onClick={()=>change("login")}>Back to sign in</button>}
 </div>
}
