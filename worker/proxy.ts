import http from 'node:http';
import net from 'node:net';
import {publicAddress,isDemoUrl} from '../lib/security';
// Resolve and connect to the same public IP: redirects and DNS rebinding cannot reach LAN services.
export async function safeProxy(allowDemo:boolean){
 async function destination(host:string,port:number){if(allowDemo&&host==='127.0.0.1'&&port===3400)return {address:host,family:4};if(![80,443].includes(port))throw new Error('Port blocked');return publicAddress(host);}
 const sockets=new Set<net.Socket>();
 const server=http.createServer(async(req,res)=>{try{const u=new URL(req.url!);if(u.protocol!=='http:')throw new Error('Protocol blocked');if(u.hostname==='127.0.0.1'&&!isDemoUrl(u.href))throw new Error('Local path blocked');const ip=await destination(u.hostname,Number(u.port||80));const upstream=http.request({hostname:ip.address,port:Number(u.port||80),method:req.method,path:u.pathname+u.search,headers:{...req.headers,host:u.host},timeout:30000},response=>{res.writeHead(response.statusCode||502,response.headers);response.pipe(res);});upstream.on('error',()=>{if(!res.headersSent)res.writeHead(502);res.end();});upstream.on('timeout',()=>upstream.destroy());req.pipe(upstream);}catch{res.writeHead(403);res.end('Destination blocked');}});
 server.on('connect',async(req,client,head)=>{try{const u=new URL('https://'+req.url);const ip=await destination(u.hostname,Number(u.port||443));const socket=net.connect({host:ip.address,port:Number(u.port||443)},()=>{client.write('HTTP/1.1 200 Connection Established\r\n\r\n');if(head.length)socket.write(head);socket.pipe(client);client.pipe(socket);});socket.on('error',()=>client.destroy());client.on('error',()=>socket.destroy());client.on('close',()=>socket.destroy());}catch{client.end('HTTP/1.1 403 Forbidden\r\n\r\n');}});
 server.on('connection',s=>{sockets.add(s);s.on('close',()=>sockets.delete(s));});
 await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));const address=server.address() as net.AddressInfo;
 return {url:`http://127.0.0.1:${address.port}`,close:()=>{for(const s of sockets)s.destroy();server.close();}};
}
