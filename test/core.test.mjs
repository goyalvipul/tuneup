import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {seed,validateCatalog,withMehakSocialDefaults} from '../lib/catalog.mjs';
import {publicPage,studioPage} from '../lib/render.mjs';
import {authorized} from '../api/admin.js';
import go from '../api/go.js';
import page from '../api/page.js';
const clone=()=>structuredClone(seed);
function mock(){return {headers:{},setHeader(k,v){this.headers[k]=v},end(v){this.body=v}}}
test('seed valid and artist links preserved',()=>{assert.deepEqual(validateCatalog(seed),seed)});
test('unsafe schemes and lookalike hosts rejected',()=>{for(const value of ['javascript:alert(1)','https://open.spotify.com.evil.example/artist/x']){const c=clone();c.artists[0].links.spotify=value;assert.throws(()=>validateCatalog(c))}});
test('release rejects artist profile URL and allows track',()=>{const c=clone();c.artists[0].releases=[{slug:'song',title:'Song',links:{spotify:seed.artists[0].links.spotify}}];assert.throws(()=>validateCatalog(c));c.artists[0].releases[0].links.spotify='https://open.spotify.com/track/abc123';assert.equal(validateCatalog(c).artists[0].releases.length,1)});
test('reject duplicate slugs and reserved paths',()=>{const c=clone();c.artists.push(clone().artists[0]);assert.throws(()=>validateCatalog(c));c.artists.pop();c.artists[0].slug='studio';assert.throws(()=>validateCatalog(c))});
test('escaped server rendered content and release route',()=>{const c=clone();c.artists[0].name='<script>alert(1)</script>';const html=publicPage(c.artists[0]);assert.ok(!html.includes('<script>alert(1)'));assert.ok(html.includes('&lt;script&gt;'));assert.ok(html.includes('/go/mehak/profile/spotify'))});
test('token authorization fails closed',()=>{const s='a'.repeat(32);assert.equal(authorized('Bearer '+s,s),true);assert.equal(authorized('Bearer '+s,'short'),false);assert.equal(authorized('Bearer '+s.slice(1),s),false);assert.equal(authorized(undefined,s),false)});
test('redirect uses configured URL only',async()=>{const res=mock();await go({method:'GET',query:{artist:'mehak',release:'profile',platform:'spotify'}},res);assert.equal(res.statusCode,302);assert.equal(res.headers.Location,seed.artists[0].links.spotify);const bad=mock();await go({method:'GET',query:{artist:'mehak',release:'missing',platform:'spotify',url:'https://evil.example'}},bad);assert.equal(bad.statusCode,404)});
test('missing release gets real 404',async()=>{const res=mock();await page({method:'GET',query:{artist:'mehak',release:'missing'}},res);assert.equal(res.statusCode,404)});
test('root redirects to artist',async()=>{const res=mock();await page({method:'GET',query:{}},res);assert.equal(res.statusCode,302);assert.equal(res.headers.Location,'/mehak')});

test('YouTube channel is separate from YouTube Music and routes correctly',async()=>{const a=seed.artists[0];assert.equal(a.links.youtube_channel,'https://youtube.com/@mehakviking?si=ROBZd4vhHpZ-V9bM');assert.ok(a.links.youtube.startsWith('https://music.youtube.com/'));const html=publicPage(a);assert.ok(html.includes('/go/mehak/profile/youtube_channel'));assert.ok(html.includes('Watch videos'));const res=mock();await go({method:'GET',query:{artist:'mehak',release:'profile',platform:'youtube_channel'}},res);assert.equal(res.statusCode,302);assert.equal(res.headers.Location,a.links.youtube_channel);const c=clone();c.artists[0].releases=[{slug:'song',title:'Song',links:{youtube_channel:a.links.youtube_channel}}];assert.throws(()=>validateCatalog(c))});

test('matching artist destinations are validated, displayed and redirected',async()=>{
 const a=seed.artists[0],expected={amazon:'https://music.amazon.com/artists/B0GLH7BZ1G/mehak-thakur',anghami:'https://play.anghami.com/artist/29434287',audiomack:'https://audiomack.com/mehak-thakur-6a61bfc375a3c',instagram:'https://www.instagram.com/mehakviking/'};
 const html=publicPage(a);
 for(const [platform,url] of Object.entries(expected)){assert.equal(a.links[platform],url);assert.ok(html.includes('/go/mehak/profile/'+platform));const res=mock();await go({method:'GET',query:{artist:'mehak',release:'profile',platform}},res);assert.equal(res.statusCode,302);assert.equal(res.headers.Location,url)}
 for(const platform of ['anghami','audiomack']){const c=clone();c.artists[0].releases=[{slug:'song',title:'Song',links:{[platform]:a.links[platform]}}];assert.throws(()=>validateCatalog(c));c.artists[0].links[platform]='https://evil.example/artist';assert.throws(()=>validateCatalog(c))}
});
test('new services accept release-specific URLs',()=>{const c=clone();c.artists[0].releases=[{slug:'song',title:'Song',links:{anghami:'https://play.anghami.com/song/12345',audiomack:'https://audiomack.com/mehak-thakur-6a61bfc375a3c/song/rani-of-the-vikings'}}];assert.equal(validateCatalog(c).artists[0].releases.length,1)});

test('Mehak storefront is hidden while its URL and other artists’ storefronts are preserved',async()=>{
 const a=seed.artists[0];assert.equal(a.links.amazon_storefront,'https://www.amazon.com/shop/mehakviking');assert.ok(a.links.amazon.startsWith('https://music.amazon.com/'));
 const html=publicPage(a);assert.ok(!html.includes('amazon_storefront'));assert.ok(!html.includes('shop-section'));assert.ok(!html.includes('As an Amazon Associate'));assert.ok(html.includes('/go/mehak/profile/amazon'));
 const other=publicPage({...a,slug:'other-artist'});assert.ok(other.includes('/go/other-artist/profile/amazon_storefront'));assert.ok(other.includes('As an Amazon Associate I earn from qualifying purchases.'));assert.ok(other.includes('noopener noreferrer sponsored'));
 const res=mock();await go({method:'GET',query:{artist:'mehak',release:'profile',platform:'amazon_storefront'}},res);assert.equal(res.headers.Location,a.links.amazon_storefront);
 const c=clone();c.artists[0].releases=[{slug:'song',title:'Song',links:{amazon_storefront:a.links.amazon_storefront}}];assert.throws(()=>validateCatalog(c));c.artists[0].releases=[];c.artists[0].links.amazon_storefront='https://www.amazon.com/not-a-storefront';assert.throws(()=>validateCatalog(c));
});

test('public Mehak profile groups listening and social destinations without shopping',()=>{
 const html=publicPage(seed.artists[0]);assert.ok(html.includes('<h1 class="artist-title">Mehak Thakur</h1>'));
 assert.ok(html.includes('data-platform="spotify"'));assert.ok(html.includes('data-platform="instagram"'));assert.ok(html.includes('Watch &amp; follow'));assert.ok(!html.includes('class="listen-section shop-section"'));
 assert.ok(/class="social" data-platform="youtube_channel"/.test(html));assert.ok(!/class="listen music-link" data-platform="youtube_channel"/.test(html));
 assert.ok(!html.includes('Made with TuneUp'));assert.ok(!html.includes('Official artist links</p>'));
});

test('public page offers CSP-compatible theme control, studio stays dark',()=>{
 const html=publicPage(seed.artists[0]);
 assert.ok(html.includes('data-theme="system"'));
 assert.ok(html.includes('<script src="/theme.js"></script>'));
 assert.ok(html.indexOf('/theme.js')<html.indexOf('/style.css'));
 assert.ok(html.includes('data-theme-toggle'));
 assert.ok(!studioPage().includes('data-theme-toggle'));
 assert.ok(!studioPage().includes('/theme.js'));
});

test('theme respects OS preference, explicit choice, reload, and storage failures',()=>{
 const code=readFileSync(new URL('../public/theme.js',import.meta.url),'utf8');const store=new Map();
 function launch(osLight,blocked=false){
  const root={dataset:{theme:'system'}},label={},button={hidden:true,setAttribute(){},querySelector(){return label},addEventListener(n,fn){this.click=fn}},meta={setAttribute(k,v){this.color=v}};
  const media={matches:osLight,addEventListener(n,fn){this.change=fn}};
  let ready;const document={documentElement:root,querySelector(s){return s.startsWith('meta')?meta:button},addEventListener(n,fn){ready=fn}};
  const localStorage={getItem(k){if(blocked)throw Error();return store.get(k)},setItem(k,v){if(blocked)throw Error();store.set(k,v)}};
  runInNewContext(code,{document,window:{matchMedia:()=>media},localStorage});ready();return {root,button,media,label,meta};
 }
 const first=launch(true);assert.equal(first.root.dataset.theme,'light');assert.equal(first.button.hidden,false);assert.equal(first.label.textContent,'Dark');first.media.matches=false;first.media.change();assert.equal(first.root.dataset.theme,'dark');first.button.click();assert.equal(first.root.dataset.theme,'light');assert.equal(store.get('tuneup-theme'),'light');assert.equal(launch(false).root.dataset.theme,'light');
 const blocked=launch(false,true);blocked.button.click();assert.equal(blocked.root.dataset.theme,'light');
});

test('Mehak Threads and TikTok are social links with exact destinations',async()=>{
 const a=seed.artists[0],html=publicPage(a);
 for(const [platform,url] of Object.entries({threads:'https://www.threads.com/@mehakviking',tiktok:'https://www.tiktok.com/@mehakviking'})){
  assert.equal(a.links[platform],url);assert.ok(html.includes('class="social" data-platform="'+platform+'"'));assert.ok(!html.includes('class="listen music-link" data-platform="'+platform+'"'));
  const res=mock();await go({method:'GET',query:{artist:'mehak',release:'profile',platform}},res);assert.equal(res.statusCode,302);assert.equal(res.headers.Location,url);
  const c=clone();c.artists[0].releases=[{slug:'song',title:'Song',links:{[platform]:url}}];assert.throws(()=>validateCatalog(c));
  c.artists[0].releases=[];c.artists[0].links[platform]='https://evil.example/@mehakviking';assert.throws(()=>validateCatalog(c));
 }
 assert.ok(!html.includes('shop-section'));
});
test('existing catalogs inherit missing Mehak social links without changing custom URLs or other artists',()=>{
 const c=clone();delete c.artists[0].links.threads;c.artists[0].links.tiktok='https://www.tiktok.com/@custom';const other={...structuredClone(c.artists[0]),slug:'other-artist'};c.artists.push(other);
 const result=withMehakSocialDefaults(validateCatalog(c));assert.equal(result.artists[0].links.threads,seed.artists[0].links.threads);assert.equal(result.artists[0].links.tiktok,'https://www.tiktok.com/@custom');assert.deepEqual(result.artists[1],other);assert.equal(c.artists[0].links.threads,undefined);
});
