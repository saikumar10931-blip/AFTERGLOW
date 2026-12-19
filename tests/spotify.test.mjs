import {test} from "node:test";
import assert from "node:assert/strict";
import {parseNowPlaying} from "../lib/spotify-types.ts";
const sample={is_playing:true,currently_playing_type:"track",progress_ms:1234,item:{name:"Test song",artists:[{name:"Artist one"},{name:"Artist two"}],duration_ms:10000,external_urls:{spotify:"https://open.spotify.com/track/test"},album:{images:[{url:"https://i.scdn.co/image/example"}]}}};
test("current track contains only selected public metadata",()=>{
 const track=parseNowPlaying(sample,1000);
 assert.deepEqual(track,{title:"Test song",artist:"Artist one, Artist two",duration:10000,progress:1234,url:"https://open.spotify.com/track/test",artwork:"https://i.scdn.co/image/example",observedAt:1000});
 assert.equal(parseNowPlaying({...sample,progress_ms:99999},1000)?.progress,10000);
});
test("no playback, ad, podcast, local tracks and unsafe destinations are not exposed",()=>{
 assert.equal(parseNowPlaying({...sample,is_playing:false},1000),null);
 assert.equal(parseNowPlaying({...sample,currently_playing_type:"ad"},1000),null);
 assert.equal(parseNowPlaying({...sample,currently_playing_type:"episode"},1000),null);
 assert.equal(parseNowPlaying({...sample,item:{...sample.item,is_local:true}},1000),null);
 assert.equal(parseNowPlaying({...sample,item:{...sample.item,external_urls:{spotify:"https://open.spotify.com.evil.example/track/test"}}},1000),null);
 assert.equal(parseNowPlaying({...sample,item:{...sample.item,album:{images:[{url:"https://evil.example/image"}]}}},1000)?.artwork,"");
});
