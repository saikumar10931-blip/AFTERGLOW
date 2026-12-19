import {test} from "node:test";
import assert from "node:assert/strict";
import {detectPlatform,normalizeLinkUrl,inferredLinkLabel,resolvedLinkIcon,sanitizeIconChoice} from "../lib/social-links.ts";

test("recognizes known platforms and secure-normalizes pasted URLs",()=>{
 assert.equal(detectPlatform("https://www.instagram.com/arjunnddy/")?.id,"instagram");
 assert.equal(detectPlatform("open.spotify.com/user/example")?.id,"spotify");
 assert.equal(detectPlatform("https://youtu.be/123")?.id,"youtube");
 assert.equal(detectPlatform("discord.gg/example")?.id,"discord");
 assert.equal(normalizeLinkUrl("instagram.com/example"),"https://instagram.com/example");
 assert.equal(normalizeLinkUrl("http://instagram.com/example"),"https://instagram.com/example");
 assert.equal(inferredLinkLabel("https://open.spotify.com/user/example"),"Spotify");
});
test("does not confuse lookalike sites, unsafe schemes or deceptive credentials",()=>{
 assert.equal(detectPlatform("https://instagram.com.example.com"),undefined);
 assert.equal(detectPlatform("https://example.com/instagram.com"),undefined);
 assert.equal(detectPlatform("https://instagram.com@example.com"),undefined);
 assert.equal(normalizeLinkUrl("javascript:alert(1)"),"");
 assert.equal(normalizeLinkUrl("https://example.com@instagram.com"),"");
 assert.equal(normalizeLinkUrl("https://example.com/a b"),"");
 assert.equal(normalizeLinkUrl(""),"");
});
test("manual overrides persist and unknown websites have a fallback",()=>{
 assert.equal(resolvedLinkIcon("https://instagram.com/example","none"),"none");
 assert.equal(resolvedLinkIcon("https://instagram.com/example","spotify"),"spotify");
 assert.equal(resolvedLinkIcon("https://example.com","auto"),"website");
 assert.equal(sanitizeIconChoice("unexpected"),"auto");
 assert.equal(inferredLinkLabel("https://www.example.com"),"example.com");
});
