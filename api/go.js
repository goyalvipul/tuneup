import {catalog,count} from '../lib/store.mjs';
import {find,safeURL} from '../lib/catalog.mjs';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(!['GET','HEAD'].includes(req.method)){res.statusCode=405;return res.end()}
 const {artist:a,release:r,platform:p}=req.query;
 try{const c=await catalog(),{artist,release}=find(c,a,r==='profile'?null:r);
 const links=r==='profile'?artist?.links:release?.links;
 const url=links&&Object.hasOwn(links,p)&&safeURL(links[p]);
 if(!url){res.statusCode=404;return res.end('Link not found')}
 if(req.method==='GET')await count(a,r,p);
 res.statusCode=302;res.setHeader('Location',url.toString());res.end();
 }catch{res.statusCode=503;res.end('Link temporarily unavailable')}
}
