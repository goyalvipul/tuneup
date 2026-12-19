import {timingSafeEqual} from 'node:crypto';
import {catalog,save,stats,configured} from '../lib/store.mjs';
export function authorized(header,secret=process.env.TUNEUP_ADMIN_TOKEN){if(!secret||secret.length<24||typeof header!=='string'||!header.startsWith('Bearer '))return false;const a=Buffer.from(header.slice(7)),b=Buffer.from(secret);return a.length===b.length&&timingSafeEqual(a,b)}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json');
 const finish=(status,obj)=>{res.statusCode=status;res.end(JSON.stringify(obj))};
 if(!['GET','PUT'].includes(req.method))return finish(405,{error:'Method not allowed'});
 if(!process.env.TUNEUP_ADMIN_TOKEN||process.env.TUNEUP_ADMIN_TOKEN.length<24)return finish(503,{error:'Studio is not configured. Set TUNEUP_ADMIN_TOKEN.'});
 if(!authorized(req.headers.authorization))return finish(401,{error:'Invalid admin token'});
 if(!configured())return finish(503,{error:'Configure the Supabase database before editing.'});
 try{if(req.method==='GET')return finish(200,{catalog:await catalog(),stats:await stats()});
 const body=typeof req.body==='string'?JSON.parse(req.body):req.body;
 if(!body||JSON.stringify(body).length>2_000_000)return finish(400,{error:'Invalid or oversized catalogue'});
 try{await save(body)}catch(e){return finish(400,{error:e.message==='Database request failed'?'Could not save catalogue':e.message})}
 return finish(200,{saved:true});
 }catch{return finish(503,{error:'Studio temporarily unavailable'})}
}
