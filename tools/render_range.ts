// Render part of a reel without project bookkeeping. Used by tools/videoctl.py; usable directly:
//   npx tsx tools/render_range.ts <Root.tsx> <projectId with copied assets> <from> <to> <out> <video|audio|stills|probe>
// 'stills' renders PNGs of the comma-separated frames in <from> into the folder <out> (quick previews);
// 'video' renders a muted high-quality chunk; 'audio' renders that range of the mix as WAV (chunks join sample-exact). Long single
// renders of this reel crash Remotion's compositor near 54 s, so the final is built from video chunks + audio chunks.
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type {AddressInfo} from 'node:net';
import {bundle} from '@remotion/bundler';
import {renderMedia,renderStill,selectComposition} from '@remotion/renderer';

const [entry,id,from,to,out,mode]=process.argv.slice(2);
const dir=path.resolve('data/projects',id);
const p=JSON.parse(fs.readFileSync(path.join(dir,'project.json'),'utf8'));
const server=http.createServer((req,res)=>{const f=path.join(dir,decodeURIComponent((req.url||'').split('?')[0]).slice(1));
 if(!f.startsWith(dir)||!fs.existsSync(f)){res.statusCode=404;res.end();return;}
 const size=fs.statSync(f).size,range=req.headers.range;res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Accept-Ranges','bytes');
 if(range){const [a,b]=range.replace('bytes=','').split('-');const s=Number(a),e=b?Number(b):size-1;res.statusCode=206;res.setHeader('Content-Range',`bytes ${s}-${e}/${size}`);res.setHeader('Content-Length',e-s+1);fs.createReadStream(f,{start:s,end:e}).pipe(res);}
 else{res.setHeader('Content-Length',size);fs.createReadStream(f).pipe(res);}});
server.listen(0,'127.0.0.1',async()=>{
 const base=`http://127.0.0.1:${(server.address() as AddressInfo).port}/`;
 const inputProps={scenes:p.scenes,captures:p.captures,assets:p.assets,base,brand:p.options.name,website:'',portrait:true,music:true,demo:false,sounds:p.sounds||[]};
 // Slim public dir (only what the composition loads via staticFile): the default bundle copies all of
 // public/ (2 GB) into /tmp on every run and never removes it, which filled the disk on Dec 7.
 const pub=fs.mkdtempSync(path.join(os.tmpdir(),'reel02-pub-'));
 // copy every non-media file under public/ (fonts, logos, svgs, images); video/audio reach the page through the project server
 const MEDIA=/\.(mp4|mov|webm|mkv|wav|mp3|aac|m4a|heic)$/i;
 const walk=(d:string):string[]=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>{const p=path.join(d,e.name);return e.isDirectory()?walk(p):[p];});
 for(const src of walk(path.resolve('public'))){if((MEDIA.test(src)&&!src.startsWith(path.resolve('public/assets/audio')+path.sep))||fs.statSync(src).size>15e6)continue;
  const dst=path.join(pub,path.relative(path.resolve('public'),src));fs.mkdirSync(path.dirname(dst),{recursive:true});fs.copyFileSync(src,dst);}
 const before=new Set(fs.readdirSync(os.tmpdir()));
 const serveUrl=await bundle({entryPoint:path.resolve(entry),publicDir:pub});
 const composition=await selectComposition({serveUrl,id:'AgentVideo',inputProps});
 const t0=Date.now();
 if(mode==='probe'){console.log(JSON.stringify({frames:composition.durationInFrames,fps:composition.fps,width:composition.width,height:composition.height}));server.close();
  // only this run's own bundle + slim public are removed here; shared remotion-* asset caches are left for `videoctl clean` (a concurrent run may be using them)
  fs.rmSync(serveUrl,{recursive:true,force:true});fs.rmSync(pub,{recursive:true,force:true});process.exit(0);}
 if(mode==='stills'){fs.mkdirSync(out,{recursive:true});for(const f of from.split(',').map(Number)){
  await renderStill({serveUrl,composition,inputProps,frame:f,output:path.join(out,`f${String(f).padStart(4,'0')}.png`),timeoutInMilliseconds:120000});}
  console.log('done',out);server.close();
  // only this run's own bundle + slim public are removed here; shared remotion-* asset caches are left for `videoctl clean` (a concurrent run may be using them)
  fs.rmSync(serveUrl,{recursive:true,force:true});fs.rmSync(pub,{recursive:true,force:true});process.exit(0);}
 const frameRange=[Number(from),Number(to)] as [number,number];
 const media=mode==='audio'?{codec:'wav' as const,frameRange}:{codec:'h264' as const,muted:mode==='video',crf:14,jpegQuality:100,x264Preset:process.env.RENDER_FAST==='1'?'fast' as const:'medium' as const,frameRange};
 // Low-resource defaults (one tab, one thread). Opt in to a faster render when RAM is free:
 //   RENDER_CONCURRENCY=4 RENDER_THREADS=4 tools/videoctl render ...   (capped at 6; output is identical, only speed changes)
 const lanes=(k:string)=>Math.max(1,Math.min(6,Number(process.env[k])||1));
 const conc=lanes('RENDER_CONCURRENCY'),thr=lanes('RENDER_THREADS');
 await renderMedia({serveUrl,composition,inputProps,...media,outputLocation:out,concurrency:conc,offthreadVideoThreads:thr,timeoutInMilliseconds:120000,
  disallowParallelEncoding:true,offthreadVideoCacheSizeInBytes:128*1024*1024,mediaCacheSizeInBytes:128*1024*1024,
  ffmpegOverride:({args})=>[...args.slice(0,-1),'-threads',String(thr),args[args.length-1]],
  onProgress:({renderedFrames})=>{if(renderedFrames%30===0)console.log('frame',Number(from)+renderedFrames,((Date.now()-t0)/1000).toFixed(0)+'s');}});
 console.log('done',out);server.close();
 // remove this run's own temp files (bundle, slim public, downloaded-asset cache)
 // only this run's own bundle + slim public are removed here; shared remotion-* asset caches are left for `videoctl clean` (a concurrent run may be using them)
 fs.rmSync(serveUrl,{recursive:true,force:true});fs.rmSync(pub,{recursive:true,force:true});process.exit(0);
});
