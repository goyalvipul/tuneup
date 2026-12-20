import http from 'node:http';
import {readFile} from 'node:fs/promises';
import page from './api/page.js';
import admin from './api/admin.js';
import go from './api/go.js';
const files={'/style.css':'text/css','/app.js':'text/javascript','/theme.js':'text/javascript','/admin.js':'text/javascript','/favicon.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{
 try{
 const u=new URL(req.url,'http://localhost');const path=u.pathname;
 if(Object.hasOwn(files,path)){res.setHeader('Content-Type',files[path]);return res.end(await readFile(new URL('./public'+path,import.meta.url)))}
 req.query=Object.fromEntries(u.searchParams);
 if(path==='/api/admin'){if(req.method==='PUT'){let b='';for await(const chunk of req){b+=chunk;if(b.length>2_000_000){res.statusCode=413;return res.end()}}req.body=b}return await admin(req,res)}
 if(path.startsWith('/go/')){const [, ,artist,release,platform]=path.split('/');req.query={artist,release,platform};return await go(req,res)}
 if(path==='/studio'){req.query={path:'studio'};return await page(req,res)}
 const [,artist,release,...rest]=path.split('/');
 if(rest.length||path.startsWith('/api/')){res.statusCode=404;return res.end('Not found')}
 req.query={artist,release};await page(req,res);
 }catch{res.statusCode=500;res.end('Server error')}
});server.listen(Number(process.env.PORT)||3000,()=>console.log('TuneUp running at http://localhost:'+server.address().port));
