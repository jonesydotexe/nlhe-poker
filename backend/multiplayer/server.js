'use strict';
const http=require('node:http');
const {create_table}=require('./table.js');
const {create_sessions}=require('./session.js');
function create_server(table=create_table(),options={}){
 const sessions=create_sessions(table,options);
 const limits=new Map();
 const server=http.createServer(async(req,res)=>{
  res.setHeader('cache-control','no-store');res.setHeader('content-type','application/json');
  const send=(status,data)=>{res.writeHead(status);res.end(JSON.stringify(data));};
  const token=(req.headers.authorization||'').match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  const internal=token&&sessions.resolve(token);
  if(!internal)return send(401,{error:'unauthorized'});
  const now=Date.now(),old=limits.get(internal);const bucket=old&&now-old.start<1000?old:{start:now,count:0};limits.set(internal,bucket);
  if(++bucket.count>30)return send(429,{error:'rate limit'});
  if(req.method==='GET'&&req.url==='/view')return send(200,table.view(internal));
  if(req.method!=='POST'||!['/start','/action'].includes(req.url))return send(404,{error:'not found'});
  if(req.headers['content-type']!=='application/json')return send(415,{error:'json required'});
  let size=0,parts=[];try{for await(const chunk of req){size+=chunk.length;if(size>2048){send(413,{error:'body too large'});return;}parts.push(chunk);}
  const body=JSON.parse(Buffer.concat(parts).toString());if(!body||typeof body!=='object'||Array.isArray(body)||!Number.isSafeInteger(body.revision))throw Error();
  const allowed=req.url==='/start'?['revision']:['revision','type','target'];if(Object.keys(body).some(k=>!allowed.includes(k)))throw Error();
  return send(200,req.url==='/start'?table.start(internal,body.revision):table.action(internal,body));
  }catch{return send(400,{error:'invalid request'});}
 });server.requestTimeout=10000;server.headersTimeout=5000;return {server,sessions};
}
module.exports={create_server};
