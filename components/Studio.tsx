'use client';
import {useEffect,useState} from 'react';
import {Download} from 'lucide-react';
import type {Project} from '@/lib/types';

export function Studio(){
 const [projects,setProjects]=useState<Project[]>([]);
 const [selection,setSelection]=useState('');
 const [error,setError]=useState('');
 const [loaded,setLoaded]=useState(false);
 useEffect(()=>{
  const params=new URLSearchParams(window.location.search);
  setSelection(params.get('video')||params.get('project')||'');
  let stopped=false;
  async function refresh(){try{const response=await fetch('/api/projects',{cache:'no-store'});if(!response.ok)throw new Error('Could not load the video.');const list=await response.json();if(!stopped){setProjects(list);setLoaded(true);setError('');}}catch(e){if(!stopped)setError((e as Error).message);}}
  void refresh();const interval=setInterval(()=>void refresh(),2500);
  return()=>{stopped=true;clearInterval(interval);};
 },[]);
 const finished=projects.filter(p=>p.output&&p.status==='done');
 const current=finished.find(p=>p.id===selection)||finished[0];
 const active=projects.find(p=>['exploring','analyzing','render_queued','narrating','rendering'].includes(p.status));
 const latestError=projects[0]?.status==='error'?projects[0]:undefined;
 const source=current?`/api/projects/${current.id}/media/${current.output}?v=${encodeURIComponent(current.updatedAt)}`:'';
 return <div className="preview-app">
  <header><a href="/">Frameflow</a></header>
  <main>
   <div className="preview-heading"><h1>{current?.options.name||'Video preview'}</h1>{finished.length>1&&<select aria-label="Video" value={current?.id||''} onChange={e=>setSelection(e.target.value)}>{finished.map(p=><option key={p.id} value={p.id}>{p.options.name}</option>)}</select>}</div>
   {error&&<p className="error" role="alert">{error}</p>}
   {active&&<div className="render-progress" role="status"><span>{active.status==='narrating'?'Preparing audio':'Rendering video'} · {active.progress}%</span><progress value={active.progress} max={100}/></div>}
   {latestError&&<p className="error" role="alert">{latestError.message}</p>}
   {current?<><div className="player"><video key={source} controls playsInline preload="metadata" src={source}/></div><div className="preview-actions"><a className="download" href={source+'&download=1'} download><Download size={17}/> Download video</a></div></>:<div className="empty">{loaded?'No video yet.':'Loading video…'}</div>}
  </main>
 </div>;
}
