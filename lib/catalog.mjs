export const platforms = {
 spotify:{label:'Spotify',hosts:['open.spotify.com'],mark:'spotify'},
 youtube:{label:'YouTube Music',hosts:['music.youtube.com'],mark:'youtube'},
 youtube_channel:{label:'YouTube',hosts:['youtube.com','www.youtube.com'],mark:'youtube-channel'},
 apple:{label:'Apple Music',hosts:['music.apple.com'],mark:'apple'},
 amazon:{label:'Amazon Music',hosts:['music.amazon.com','music.amazon.ca','music.amazon.co.uk'],mark:'amazon'},
 anghami:{label:'Anghami',hosts:['play.anghami.com'],mark:'music'},
 audiomack:{label:'Audiomack',hosts:['audiomack.com','www.audiomack.com'],mark:'music'},
 deezer:{label:'Deezer',hosts:['www.deezer.com','deezer.com'],mark:'music'},
 tidal:{label:'TIDAL',hosts:['tidal.com','listen.tidal.com'],mark:'music'},
 instagram:{label:'Instagram',hosts:['www.instagram.com','instagram.com'],mark:'social'},
 facebook:{label:'Facebook',hosts:['www.facebook.com','facebook.com'],mark:'social'},
 threads:{label:'Threads',hosts:['www.threads.com','threads.com','www.threads.net','threads.net'],mark:'threads'},
 tiktok:{label:'TikTok',hosts:['www.tiktok.com','tiktok.com'],mark:'social'},
 amazon_storefront:{label:'Amazon Storefront',hosts:['www.amazon.com','amazon.com','www.amazon.ca','amazon.ca'],mark:'amazon'},
 website:{label:'Website',hosts:null,mark:'social'}
};
export const seed={artists:[{slug:'mehak',name:'Mehak Thakur',bio:'Original music. Punjabi roots, global sound.',image:'https://media.mehakthakur.com/images/portfolio/mehak/hero-mobile.webp?v=1',links:{spotify:'https://open.spotify.com/artist/4EZRIbz4koYSOxDXVQeTCu',youtube:'https://music.youtube.com/channel/UC-8dp5qeDrRCvoahQ-uzIOw',youtube_channel:'https://youtube.com/@mehakviking?si=ROBZd4vhHpZ-V9bM',amazon:'https://music.amazon.com/artists/B0GLH7BZ1G/mehak-thakur',anghami:'https://play.anghami.com/artist/29434287',audiomack:'https://audiomack.com/mehak-thakur-6a61bfc375a3c',instagram:'https://www.instagram.com/mehakviking/',threads:'https://www.threads.com/@mehakviking',tiktok:'https://www.tiktok.com/@mehakviking',amazon_storefront:'https://www.amazon.com/shop/mehakviking',website:'https://mehakthakur.com/'},releases:[]}]};
// Populate newly introduced Mehak links for catalogs saved before this release, without overwriting custom URLs.
export function withMehakSocialDefaults(c){
 const defaults=seed.artists.find(a=>a.slug==='mehak').links;
 return {...c,artists:c.artists.map(a=>a.slug==='mehak'?{...a,links:{...a.links,threads:a.links.threads??defaults.threads,tiktok:a.links.tiktok??defaults.tiktok}}:a)};
}
export const slugOK=s=>typeof s==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)&&s.length<=80;
const reserved=new Set(['api','go','studio','assets','favicon','robots','sitemap']);
export function safeURL(value){try{const u=new URL(value);return typeof value==='string'&&value.length<=2000&&u.protocol==='https:'&&!u.username&&!u.password?u:null}catch{return null}}
function str(v,min,max){if(typeof v!=='string'||v.trim().length<min||v.length>max)throw Error('Invalid text field');return v.trim()}
function image(v){if(!v)return '';if(!safeURL(v))throw Error('Artwork must be an HTTPS URL');return v}
function links(v,release=false){
 if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Invalid links');
 const out={};
 for(const [k,val] of Object.entries(v)){
 if(!Object.hasOwn(platforms,k))throw Error('Unknown platform: '+k);
 const u=safeURL(val),p=platforms[k];
 if(!u||(p.hosts&&!p.hosts.includes(u.hostname)))throw Error('Invalid '+p.label+' URL');
 if(k==='amazon_storefront'&&!/^\/shop\/[A-Za-z0-9_.-]+\/?$/.test(u.pathname))throw Error('Use an Amazon storefront URL');
 if(release){
 if(['website','instagram','facebook','threads','tiktok','youtube_channel','amazon_storefront'].includes(k))throw Error('Release links must be music services');
 if(k==='spotify'&&!/^\/(track|album)\/[A-Za-z0-9]+\/?$/.test(u.pathname))throw Error('Use a Spotify track or album URL');
 if(k==='youtube'&&!(u.pathname==='/watch'&&u.searchParams.get('v')||u.pathname==='/playlist'&&u.searchParams.get('list')))throw Error('Use a YouTube Music track or playlist URL');
 if(k==='apple'&&!/\/(album|song)\//.test(u.pathname))throw Error('Use an Apple Music song or album URL');
 if(k==='amazon'&&!/\/(albums|tracks)\//.test(u.pathname))throw Error('Use an Amazon Music album or track URL');
 if(k==='anghami'&&!/^\/(song|album)\/[0-9]+\/?$/.test(u.pathname))throw Error('Use an Anghami song or album URL');
 if(k==='audiomack'&&!/^\/[^/]+\/(song|album)\/[^/]+\/?$/.test(u.pathname))throw Error('Use an Audiomack song or album URL');
 if(k==='deezer'&&!/\/(track|album)\//.test(u.pathname))throw Error('Use a Deezer track or album URL');
 if(k==='tidal'&&!/\/(track|album)\//.test(u.pathname))throw Error('Use a TIDAL track or album URL');
 }
 out[k]=u.toString();
 }
 return out;
}
export function validateCatalog(c){
 if(!c||!Array.isArray(c.artists)||c.artists.length<1||c.artists.length>30)throw Error('Provide 1–30 artists');
 const seen=new Set();
 return {artists:c.artists.map(a=>{
 if(!slugOK(a.slug)||reserved.has(a.slug)||seen.has(a.slug))throw Error('Invalid or duplicate artist slug');seen.add(a.slug);
 if(!Array.isArray(a.releases)||a.releases.length>500)throw Error('Maximum 500 releases per artist');
 const rs=new Set();let featured=0;
 return {slug:a.slug,name:str(a.name,1,100),bio:str(a.bio??'',0,500),image:image(a.image),links:links(a.links),releases:a.releases.map(r=>{
 if(!slugOK(r.slug)||r.slug==='profile'||rs.has(r.slug))throw Error('Invalid or duplicate release slug');rs.add(r.slug);
 const l=links(r.links,true);
 if(!Object.keys(l).length)throw Error('Each release needs a music URL');
 if(r.featured&&++featured>1)throw Error('Only one featured release per artist');
 return {slug:r.slug,title:str(r.title,1,120),image:image(r.image),description:str(r.description??'',0,500),featured:r.featured===true,links:l};
 })};
 })};
}
export function find(c,a,r){const artist=c.artists.find(x=>x.slug===a);return {artist,release:r&&artist?.releases.find(x=>x.slug===r)}}
