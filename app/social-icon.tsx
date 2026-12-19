import {Link2,BriefcaseBusiness} from "lucide-react";
import {siInstagram,siSpotify,siYoutube,siDiscord,siTiktok,siX,siFacebook,siThreads,siGithub,siTwitch,siTelegram,siWhatsapp,siReddit,siPinterest,siSnapchat,siSoundcloud,siSteam,siBehance,siDribbble,siPatreon,siKick,siApplemusic,siLinktree,siRoblox,siLetterboxd} from "simple-icons";
import {resolvedLinkIcon,type LinkIconChoice} from "@/lib/social-links";
const marks={instagram:siInstagram,spotify:siSpotify,youtube:siYoutube,discord:siDiscord,tiktok:siTiktok,x:siX,facebook:siFacebook,threads:siThreads,github:siGithub,twitch:siTwitch,telegram:siTelegram,whatsapp:siWhatsapp,reddit:siReddit,pinterest:siPinterest,snapchat:siSnapchat,soundcloud:siSoundcloud,steam:siSteam,behance:siBehance,dribbble:siDribbble,patreon:siPatreon,kick:siKick,applemusic:siApplemusic,linktree:siLinktree,roblox:siRoblox,letterboxd:siLetterboxd} as const;
export function SocialIcon({url,choice,size=17}:{url:string;choice?:LinkIconChoice;size?:number}){
 const icon=resolvedLinkIcon(url,choice);
 if(icon==="none")return null;
 if(icon==="website")return <Link2 size={size} aria-hidden="true"/>;
 // LinkedIn's brand mark is not included in the current Simple Icons collection.
 if(icon==="linkedin")return <BriefcaseBusiness size={size} aria-hidden="true"/>;
 const mark=marks[icon];
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d={mark.path}/></svg>;
}
