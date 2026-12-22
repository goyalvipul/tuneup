import {seed,validateCatalog,withMehakSocialDefaults} from './catalog.mjs';
export const configured=()=>Boolean(process.env.SUPABASE_URL&&process.env.SUPABASE_SERVICE_ROLE_KEY);
export async function db(path,options={}){
 const base=new URL(process.env.SUPABASE_URL);
 if(base.protocol!=='https:'&&base.hostname!=='localhost')throw Error('Invalid database URL');
 const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 const res=await fetch(new URL('/rest/v1/'+path,base),{...options,headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',...options.headers},signal:AbortSignal.timeout(5000)});
 if(!res.ok)throw Error('Database request failed');
 return res.status===204?null:res.json();
}
export async function catalog(){if(!configured())return seed;const rows=await db('tuneup_catalog?id=eq.1&select=data');return rows[0]?withMehakSocialDefaults(validateCatalog(rows[0].data)):seed}
export async function save(c){if(!configured())throw Error('Database not configured');await db('tuneup_catalog?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify({id:1,data:validateCatalog(c)})})}
export async function count(a,r,p){if(!configured())return;try{await db('rpc/tuneup_count',{method:'POST',body:JSON.stringify({a,r,p})})}catch(e){console.error('Analytics unavailable')}}
export async function stats(){if(!configured())return [];return db('rpc/tuneup_stats',{method:'POST',body:'{}'})}
