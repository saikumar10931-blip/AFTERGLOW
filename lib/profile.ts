import {normalizeLinkUrl,sanitizeIconChoice,type LinkIconChoice} from "./social-links";
export const themes = [
 {id:"eclipse",name:"Eclipse",description:"Deep black, lilac glow",accent:"#b9a3ff",color:"#151226",premium:false},
 {id:"ocean",name:"Blue Hour",description:"Immersive midnight blue",accent:"#91d5ff",color:"#102f48",premium:false},
 {id:"rose",name:"Rose Static",description:"Soft neon rose tones",accent:"#ffb0d9",color:"#421836",premium:false},
 {id:"forest",name:"Evergreen",description:"Quiet emerald glow",accent:"#a7eeb0",color:"#12382c",premium:false},
 {id:"solar",name:"Solar Flare",description:"Copper and warm amber",accent:"#ffb26c",color:"#4e281c",premium:true},
 {id:"chrome",name:"Silver Veil",description:"Liquid monochrome",accent:"#e7e9f4",color:"#343542",premium:true},
 {id:"nocturne",name:"Nocturne",description:"Electric lavender",accent:"#c5a4ff",color:"#341456",premium:true},
 {id:"bloodmoon",name:"Blood Moon",description:"Crimson and charcoal",accent:"#ff858d",color:"#541925",premium:true},
 {id:"aurora",name:"Aurora",description:"Mint green and midnight",accent:"#a7ffe1",color:"#0b3a34",premium:true},
] as const;
export const wallpapers = [
 {id:"lunar",name:"Lunar Silence",description:"A violet moonlit lake",src:"/art/lunar.jpg",accent:"#c5a4ff",theme:"nocturne"},
 {id:"neon",name:"Neon Rain",description:"A blue cyberpunk city",src:"/art/neon.jpg",accent:"#6ddfff",theme:"ocean"},
 {id:"sakura",name:"Sakura Night",description:"Hand-painted cherry blossoms",src:"/art/sakura.jpg",accent:"#ffacda",theme:"rose"},
 {id:"ember",name:"Ember Sea",description:"A crimson ocean eclipse",src:"/art/ember.jpg",accent:"#ffb277",theme:"solar"},
] as const;
export const avatars = [
 {name:"Luna",src:"/portraits/luna.jpg",premium:false},{name:"Rio",src:"/portraits/rio.jpg",premium:false},{name:"Mika",src:"/portraits/mika.jpg",premium:false},
 {name:"Phantom",src:"/art/avatar-phantom.jpg",premium:true},{name:"Shiro",src:"/art/avatar-shiro.jpg",premium:true},{name:"Rouge",src:"/art/avatar-rouge.jpg",premium:true},{name:"Wisp",src:"/art/avatar-wisp.jpg",premium:true}
] as const;
export const tracks = [{name:"Night drift",url:"/audio/night-drift.wav"},{name:"Velvet sky",url:"/audio/velvet-sky.wav"},{name:"Slow orbit",url:"/audio/slow-orbit.wav"}];
export const fonts=[{id:"sans",name:"Modern"},{id:"serif",name:"Editorial"},{id:"mono",name:"Cyber"},{id:"rounded",name:"Soft"}] as const;
export const effects=["none","stars","rain","snow","petals"] as const;
export const nameEffects=["none","glow","gradient","pulse"] as const;
export const avatarEffects=["none","halo","orbit"] as const;
export const badges=["none","star","moon","crown","heart"] as const;
export const linkStyles=["cards","pills","grid"] as const;
export const layouts=["glass","minimal","solid"] as const;
export type LinkItem={title:string;url:string;icon?:LinkIconChoice};
export type Profile={handle:string;name:string;bio:string;status:string;avatar:string;background:string;backgroundVideo:string;backgroundDim:number;backgroundFit:"cover"|"contain";wallpaper:string;theme:string;links:LinkItem[];music:boolean;randomMusic:boolean;entry:boolean;track:string;customMusic:string;customMusicTitle:string;customMusicArtist:string;hideBrand:boolean;published:boolean;plan:"free"|"pro";font:string;nameEffect:string;avatarEffect:string;badge:string;effect:string;cursor:boolean;motion:boolean;randomWallpaper:boolean;accent:string;panelOpacity:number;blur:number;radius:number;linkStyle:string;layout:string;entryText:string;volume:number;showStatus:boolean;statusColor:string;showAvatar:boolean;showName:boolean;showHandle:boolean;showBio:boolean;showViews:boolean;showLive:boolean;showLikes:boolean;counterPlacement:"watermark"|"panel";counterColor:string;spotifyPosition:"above-links"|"below-links";spotifyShowArtwork:boolean;spotifyShowProgress:boolean;spotifyShowIdle:boolean};
export const defaultProfile:Profile={handle:"",name:"",bio:"",status:"",avatar:"",background:"",backgroundVideo:"",backgroundDim:0,backgroundFit:"cover",wallpaper:"",theme:"eclipse",links:[],music:true,randomMusic:true,entry:true,track:tracks[0].url,customMusic:"",customMusicTitle:"",customMusicArtist:"",hideBrand:false,published:false,plan:"free",font:"sans",nameEffect:"none",avatarEffect:"none",badge:"none",effect:"none",cursor:false,motion:false,randomWallpaper:false,accent:"",panelOpacity:74,blur:0,radius:28,linkStyle:"cards",layout:"glass",entryText:"",volume:70,showStatus:true,statusColor:"",showAvatar:true,showName:true,showHandle:true,showBio:true,showViews:true,showLive:true,showLikes:true,counterPlacement:"watermark",counterColor:"",spotifyPosition:"below-links",spotifyShowArtwork:true,spotifyShowProgress:true,spotifyShowIdle:false};
export const examples:Profile[]=[
 {...defaultProfile,handle:"luna",name:"Luna.",bio:"collecting moments, not things.",status:"somewhere after dark",theme:"nocturne",avatar:"/portraits/luna.jpg",wallpaper:"lunar",effect:"stars",nameEffect:"glow",avatarEffect:"orbit",badge:"moon",motion:true,cursor:true,panelOpacity:67,plan:"pro",links:[{title:"Instagram",url:"https://www.instagram.com/"},{title:"My playlist",url:"https://open.spotify.com/"},{title:"Say hello",url:"https://www.instagram.com/"}],published:true},
 {...defaultProfile,handle:"rio",name:"Rio",bio:"design / sound / late nights",status:"currently creating",theme:"ocean",avatar:"/portraits/rio.jpg",wallpaper:"neon",effect:"rain",nameEffect:"gradient",font:"mono",motion:true,panelOpacity:58,plan:"pro",links:[{title:"Instagram",url:"https://www.instagram.com/"},{title:"Portfolio",url:"https://www.behance.net/"}],published:true},
 {...defaultProfile,handle:"mika",name:"Mika",bio:"a little chaos, a lot of art.",status:"in my own world",theme:"rose",avatar:"/portraits/mika.jpg",wallpaper:"sakura",effect:"petals",nameEffect:"glow",font:"serif",badge:"heart",motion:true,plan:"pro",links:[{title:"Instagram",url:"https://www.instagram.com/"},{title:"Music",url:"https://open.spotify.com/"}],published:true},
];
export function safeUrl(value:unknown, media=false){
 if(typeof value!=="string"||value.length>1200)return "";
 if(media&&/^\/api\/media\/[a-zA-Z0-9-]+$/.test(value))return value;
 try {let u=new URL(value);return u.protocol==="https:"?u.href:""}catch{return ""}
}
const color=(v:unknown)=>typeof v==="string"&&/^#[0-9a-fA-F]{6}$/.test(v)?v:"";
const limit=(v:unknown,min:number,max:number,fallback:number)=>typeof v==="number"&&Number.isFinite(v)?Math.round(Math.max(min,Math.min(max,v))):fallback;
const pick=(v:unknown,list:readonly string[],fallback:string)=>typeof v==="string"&&list.includes(v)?v:fallback;
export function normalize(input:any,plan:"free"|"pro"):Profile{
 const pro=plan==="pro"; const txt=(v:any,max:number)=>typeof v==="string"?v.trim().slice(0,max):"";
 let theme=themes.find(t=>t.id===input.theme&&(!t.premium||pro))?.id??"eclipse";
 const artAvatar=avatars.find(a=>a.src===input.avatar&&(!a.premium||pro));
 const avatar=artAvatar?.src??safeUrl(input.avatar,true);
 const customMusic=pro?safeUrl(input.customMusic,true):"";
 const track=tracks.some(t=>t.url===input.track)?input.track:(customMusic&&input.track==="custom"?"custom":tracks[0].url);
 return {...defaultProfile,handle:txt(input.handle,24).toLowerCase(),name:txt(input.name,50),bio:txt(input.bio,180),status:input.status==="Creating something new"&&!Object.prototype.hasOwnProperty.call(input,"showAvatar")?"":txt(input.status,64),avatar,background:pro?safeUrl(input.background,true):"",backgroundVideo:pro?safeUrl(input.backgroundVideo,true):"",backgroundDim:pro?limit(input.backgroundDim,0,80,0):0,backgroundFit:input.backgroundFit==="contain"?"contain":"cover",wallpaper:pro?pick(input.wallpaper,wallpapers.map(a=>a.id),""):"",theme,links:Array.isArray(input.links)?input.links.slice(0,pro?25:5).map((l:any)=>({title:txt(l?.title,45),url:normalizeLinkUrl(l?.url),icon:sanitizeIconChoice(l?.icon)})).filter((l:LinkItem)=>l.url):[],music:!!input.music,randomMusic:!!input.randomMusic,entry:!!input.entry,track,customMusic,customMusicTitle:customMusic?txt(input.customMusicTitle,80):"",customMusicArtist:customMusic?txt(input.customMusicArtist,60):"",hideBrand:pro&&!!input.hideBrand,published:!!input.published,plan,
 font:pro?pick(input.font,fonts.map(f=>f.id),"sans"):"sans",nameEffect:pro?pick(input.nameEffect,nameEffects,"none"):"none",avatarEffect:pro?pick(input.avatarEffect,avatarEffects,"none"):"none",badge:pro?pick(input.badge,badges,"none"):"none",effect:pro?pick(input.effect,effects,"none"):"none",cursor:pro&&!!input.cursor,motion:pro&&!!input.motion,randomWallpaper:pro&&!!input.randomWallpaper,accent:pro?color(input.accent):"",panelOpacity:pro?limit(input.panelOpacity,10,100,74):74,blur:pro?limit(input.backgroundDim===undefined&&input.blur===14&&(input.background||input.backgroundVideo||input.wallpaper||input.randomWallpaper)?0:input.blur,0,30,0):0,radius:pro?limit(input.radius,0,40,28):28,linkStyle:pro?pick(input.linkStyle,linkStyles,"cards"):"cards",layout:pro?pick(input.layout,layouts,"glass"):"glass",entryText:pro?txt(input.entryText,60):"",volume:limit(input.volume,0,100,70),showStatus:input.showStatus!==false,statusColor:pro?color(input.statusColor):"",showAvatar:input.showAvatar!==false,showName:input.showName!==false,showHandle:input.showHandle!==false,showBio:input.showBio!==false,showViews:input.showViews!==false,showLive:input.showLive!==false,showLikes:input.showLikes!==false,counterPlacement:input.counterPlacement==="panel"?"panel":"watermark",counterColor:color(input.counterColor),spotifyPosition:input.spotifyPosition==="above-links"?"above-links":"below-links",spotifyShowArtwork:input.spotifyShowArtwork!==false,spotifyShowProgress:input.spotifyShowProgress!==false,spotifyShowIdle:input.spotifyShowIdle===true};
}
export function parseProfile(row:{handle:string;data:string;plan:string;published:number}):Profile{
 return {...normalize(JSON.parse(row.data),row.plan==="pro"?"pro":"free"),handle:row.handle,published:!!row.published}
}
