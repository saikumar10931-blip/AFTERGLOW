/** Match trusted platform hostnames locally: no external fetching or account scraping. */
export const socialPlatforms = [
 {id:"instagram",label:"Instagram",hosts:["instagram.com","instagr.am"]},
 {id:"spotify",label:"Spotify",hosts:["spotify.com","spotify.link"]},
 {id:"youtube",label:"YouTube",hosts:["youtube.com","youtu.be","youtube-nocookie.com"]},
 {id:"discord",label:"Discord",hosts:["discord.com","discord.gg","discordapp.com"]},
 {id:"tiktok",label:"TikTok",hosts:["tiktok.com"]},
 {id:"x",label:"X / Twitter",hosts:["x.com","twitter.com","t.co"]},
 {id:"facebook",label:"Facebook",hosts:["facebook.com","fb.com","fb.me","fb.watch"]},
 {id:"threads",label:"Threads",hosts:["threads.net","threads.com"]},
 {id:"github",label:"GitHub",hosts:["github.com","gist.github.com"]},
 {id:"twitch",label:"Twitch",hosts:["twitch.tv"]},
 {id:"telegram",label:"Telegram",hosts:["t.me","telegram.me","telegram.org"]},
 {id:"whatsapp",label:"WhatsApp",hosts:["whatsapp.com","wa.me"]},
 {id:"reddit",label:"Reddit",hosts:["reddit.com","redd.it"]},
 {id:"pinterest",label:"Pinterest",hosts:["pinterest.com","pinterest.in","pin.it"]},
 {id:"snapchat",label:"Snapchat",hosts:["snapchat.com"]},
 {id:"soundcloud",label:"SoundCloud",hosts:["soundcloud.com"]},
 {id:"steam",label:"Steam",hosts:["steamcommunity.com","steampowered.com"]},
 {id:"linkedin",label:"LinkedIn",hosts:["linkedin.com","lnkd.in"]},
 {id:"behance",label:"Behance",hosts:["behance.net"]},
 {id:"dribbble",label:"Dribbble",hosts:["dribbble.com"]},
 {id:"patreon",label:"Patreon",hosts:["patreon.com"]},
 {id:"kick",label:"Kick",hosts:["kick.com"]},
 {id:"applemusic",label:"Apple Music",hosts:["music.apple.com"]},
 {id:"linktree",label:"Linktree",hosts:["linktr.ee"]},
 {id:"roblox",label:"Roblox",hosts:["roblox.com"]},
 {id:"letterboxd",label:"Letterboxd",hosts:["letterboxd.com","boxd.it"]},
] as const;

export type SocialPlatform = typeof socialPlatforms[number]["id"];
export type LinkIconChoice = "auto"|"website"|"none"|SocialPlatform;

export function normalizeLinkUrl(value:unknown):string {
 if(typeof value!=="string"||value.length>1200)return "";
 const trimmed=value.trim();
 if(!trimmed||/\s/.test(trimmed))return "";
 const candidate=/^https?:\/\//i.test(trimmed)?trimmed:/^[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:[/:?#]|$)/i.test(trimmed)?"https://"+trimmed:"";
 if(!candidate)return "";
 try {
  const url=new URL(candidate);
  if(!["http:","https:"].includes(url.protocol)||url.username||url.password||!url.hostname.includes("."))return "";
  url.protocol="https:";
  return url.href;
 }catch{return ""}
}
export function detectPlatform(value:unknown){
 const url=normalizeLinkUrl(value);
 if(!url)return undefined;
 const hostname=new URL(url).hostname.toLowerCase().replace(/\.$/,"");
 return socialPlatforms.find(p=>p.hosts.some(host=>hostname===host||hostname.endsWith("."+host)));
}
export function sanitizeIconChoice(input:unknown):LinkIconChoice {
 return input==="website"||input==="none"||socialPlatforms.some(p=>p.id===input)?input as LinkIconChoice:"auto";
}
export function resolvedLinkIcon(url:string,choice?:LinkIconChoice):Exclude<LinkIconChoice,"auto">{
 return choice&&choice!=="auto"?choice:detectPlatform(url)?.id??"website";
}
export function inferredLinkLabel(url:string):string{
 const safe=normalizeLinkUrl(url);
 if(!safe)return "";
 return detectPlatform(safe)?.label??new URL(safe).hostname.replace(/^www\./i,"");
}
