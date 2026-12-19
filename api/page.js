import {catalog,count} from '../lib/store.mjs';
import {find} from '../lib/catalog.mjs';
import {publicPage,directory,studioPage,errorPage} from '../lib/render.mjs';
export default async function handler(req,res){
 res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('Cache-Control','no-store');
 if(!['GET','HEAD'].includes(req.method)){res.statusCode=405;return res.end()}
 try{
 if(req.query.path==='studio')return res.end(studioPage());
 const c=await catalog(), a=req.query.artist,r=req.query.release;
 if(!a){if(c.artists.length===1){res.statusCode=302;res.setHeader('Location','/'+c.artists[0].slug);return res.end()}return res.end(directory(c))}
 const {artist,release}=find(c,a,r);
 if(!artist||(r&&!release)){res.statusCode=404;return res.end(errorPage(404))}
 if(req.method==='GET')await count(a,r||'profile','view');
 return res.end(publicPage(artist,release));
 }catch(e){res.statusCode=503;return res.end(errorPage(503))}
}
