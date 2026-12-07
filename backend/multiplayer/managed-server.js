'use strict';
const http=require('node:http');
const {create_table_manager}=require('./table-manager.js');
function create_managed_server(manager=create_table_manager()){
 const limits=new Map();
 const server=http.createServer(async(req,res)=>{
  res.setHeader('cache-control','no-store');res.setHeader('content-type','application/json');
  const send=(status,data)=>{res.writeHead(status);res.end(JSON.stringify(data));};
  const ip=req.socket.remoteAddress,now=Date.now(),old=limits.get(ip),bucket=old&&now-old.start<1000?old:{start:now,count:0};limits.set(ip,bucket);if(++bucket.count>60)return send(429,{error:'rate limit'});
  const token=(req.headers.authorization||'').match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  try{
   if(req.method==='GET'&&req.url==='/tables')return send(200,manager.list());
   const match=req.url.match(/^\/tables\/([a-f0-9-]{36})\/(join|view|start|action|disconnect|reconnect)$/);if(!match)return send(404,{error:'not found'});
   const [,id,op]=match;
   if(op==='view'&&req.method==='GET'){if(!token)return send(401,{error:'unauthorized'});manager.touch(id,token);return send(200,manager.view(id,token));}
   if(req.method!=='POST')return send(405,{error:'method'});
   if(op!=='join'&&!token)return send(401,{error:'unauthorized'});
   if(req.headers['content-type']!=='application/json')return send(415,{error:'json required'});
   let size=0,parts=[];for await(const chunk of req){size+=chunk.length;if(size>2048)return send(413,{error:'body too large'});parts.push(chunk);}
   const body=JSON.parse(Buffer.concat(parts).toString());if(!body||typeof body!=='object'||Array.isArray(body))throw Error();
   const fields=op==='action'?['revision','type','target']:op==='start'?['revision']:[];if(Object.keys(body).some(k=>!fields.includes(k)))throw Error();
   if(op==='join')return send(200,manager.join(id));
   if(op==='reconnect')return send(200,manager.reconnect(id,token));
   manager.touch(id,token);
   if(op==='disconnect'){manager.disconnect(id,token);return send(200,{ok:true});}
   if(op==='start')return send(200,manager.start(id,token,body.revision));
   if(op==='action')return send(200,manager.action(id,token,body));
   return send(405,{error:'method'});
  }catch{return send(400,{error:'request rejected'});}
 });server.requestTimeout=10000;server.headersTimeout=5000;
 const timer=setInterval(()=>{manager.sweep();for(const [ip,b] of limits)if(Date.now()-b.start>60000)limits.delete(ip);},1000);timer.unref();server.on('close',()=>clearInterval(timer));return {server,manager};
}
module.exports={create_managed_server};
