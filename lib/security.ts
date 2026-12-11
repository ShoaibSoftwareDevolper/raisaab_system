import {lookup} from 'node:dns/promises';
import ipaddr from 'ipaddr.js';
import type {NextRequest} from 'next/server';
export const APP_ORIGIN='http://127.0.0.1:3400';
export function localRequest(req:NextRequest){const host=req.headers.get('host');if(!['127.0.0.1:3400','localhost:3400'].includes(host||''))throw new Error('This app accepts local requests only.');const origin=req.headers.get('origin');if(origin&&!['http://127.0.0.1:3400','http://localhost:3400'].includes(origin))throw new Error('Cross-origin requests are not allowed.');if(req.headers.get('sec-fetch-site')==='cross-site')throw new Error('Cross-site requests are not allowed.');}
export function publicIp(address:string){try{const parsed=ipaddr.process(address);return parsed.range()==='unicast';}catch{return false;}}
export async function publicAddress(host:string){const addresses=await lookup(host,{all:true});if(!addresses.length||addresses.some(a=>!publicIp(a.address)))throw new Error('Private network addresses are not allowed.');return addresses[0];}
export function isDemoUrl(url:string){try{const u=new URL(url);return u.origin===APP_ORIGIN&&(u.pathname==='/demo'||u.pathname.startsWith('/demo/'));}catch{return false;}}
export async function validateUrl(url:string,allowDemo=false){if(allowDemo&&isDemoUrl(url))return;const u=new URL(url);if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.port&&!['80','443'].includes(u.port))throw new Error('Use a public HTTP or HTTPS URL with no credentials or custom port.');await publicAddress(u.hostname.replace(/^\[|\]$/g,''));}
