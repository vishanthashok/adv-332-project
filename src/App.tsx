import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, Check, ChevronRight, CircleHelp, Clapperboard, Heart, LayoutDashboard, LoaderCircle, LogOut, Menu, Settings as SettingsIcon, ShieldCheck, Target, Users, X } from 'lucide-react';
import { BrainCircuit, Map, Radar as RadarIcon, Dumbbell } from 'lucide-react';
import { Intelligence, Heatmaps, Radar, Drills } from './AnalysisViews';
import { Context } from './context';
import { FilmStudyView } from './FilmStudy';
import { filmStudies } from './filmStudies';
import { initials, loadWorkspace, saveWorkspace, type Workspace } from './data';
import { Dashboard, Landing, Matches } from './Dashboard';
import { Settings, Team, UploadDialog } from './Management';
import { Review } from './Review';
import { Development, ParentView, PlayerView } from './PlayerViews';
import { Crest, Logo, Modal } from './ui';

const nav=[{path:'/app',label:'Overview',icon:LayoutDashboard},{path:'/app/matches',label:'Video library',icon:Clapperboard},{path:'/app/team',label:'Team roster',icon:Users},{path:'/app/development',label:'Development',icon:Target}];
const analysisNav=[{path:'/app/intelligence',label:'Match analysis',icon:BrainCircuit},{path:'/app/heatmaps',label:'Player heatmaps',icon:Map},{path:'/app/radar',label:'Development radar',icon:RadarIcon},{path:'/app/drills',label:'Training drills',icon:Dumbbell}];
export default function App(){const [data,setData]=useState<Workspace|null>(null),[path,setPath]=useState(location.pathname),[notice,setNotice]=useState(''),[upload,setUpload]=useState(false),[mobile,setMobile]=useState(false),[help,setHelp]=useState(false),[error,setError]=useState(''),[saveState,setSaveState]=useState('Saved on this device');const timer=useRef<ReturnType<typeof setTimeout>|null>(null);const saveQueue=useRef(Promise.resolve());const revision=useRef(0);
 const toast=useCallback((text:string)=>{setNotice(text);if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(()=>setNotice(''),5500);},[]);
 const navigate=useCallback((next:string)=>{history.pushState({},'',next);setPath(location.pathname);setMobile(false);window.scrollTo({top:0,behavior:'instant'});},[]);
 useEffect(()=>{let active=true;loadWorkspace().then(d=>{if(active)setData(d);}).catch(()=>{if(active)setError('This browser could not open local storage. Allow site storage or try a regular Chrome, Edge, or Safari window.');});const pop=()=>{setPath(location.pathname);setMobile(false);};window.addEventListener('popstate',pop);return()=>{active=false;window.removeEventListener('popstate',pop);};},[]);
 useEffect(()=>{if(!data)return;const current=++revision.current;setSaveState('Saving…');saveQueue.current=saveQueue.current.catch(()=>{}).then(()=>saveWorkspace(data)).then(()=>{if(current===revision.current)setSaveState('Saved on this device');}).catch(()=>{setSaveState('Not saved — storage full or unavailable');toast('Changes could not be saved. Export coaching notes and free browser storage before continuing.');});},[data,toast]);
 useEffect(()=>{document.title=path==='/'?'Filmiq — A better game starts here':`${analysisNav.find(n=>path.startsWith(n.path))?.label??(path.includes('/review/')?'Film room':path.includes('/study/')?'Video study':path.includes('/matches')?'Video library':path.includes('/player')?'Player view':path.includes('/parent')?'Parent view':path.includes('/team')?'Team roster':path.includes('/development')?'Development':path.includes('/settings')?'Settings':'Overview')} · Filmiq`;},[path]);
 if(error)return <div className="loading-screen"><Logo/><h1>Couldn’t open your workspace</h1><p>{error}</p><button className="btn primary" onClick={()=>location.reload()}>Try again</button></div>;
 if(!data)return <div className="loading-screen"><Logo/><LoaderCircle className="spin" size={25}/><p>Opening workspace…</p></div>;
 const update=(fn:(d:Workspace)=>Workspace)=>setData(d=>d?fn(d):d);const reviewId=path.startsWith('/app/review/')?decodeURIComponent(path.slice('/app/review/'.length)):null;const studyId=path.startsWith('/app/study/')?path.slice('/app/study/'.length):null;const activeSection=reviewId||studyId?'/app/matches':path.startsWith('/app/drills')?'/app/drills':path;const playerRoute=path.startsWith('/app/player')||path==='/app/parent';
 const page=studyId?<FilmStudyView key={studyId} studyId={studyId}/>:path==='/app/intelligence'?<Intelligence/>:path==='/app/heatmaps'?<Heatmaps/>:path==='/app/radar'?<Radar/>:path.startsWith('/app/drills')?<Drills key={path} initialWeakness={path.split('/')[3]}/>:path.startsWith('/app/player/')?<PlayerView key={path} initialPlayerId={decodeURIComponent(path.slice('/app/player/'.length))}/>:path==='/app'?<Dashboard/>:path==='/app/matches'?<Matches/>:path==='/app/team'?<Team/>:path==='/app/development'?<Development/>:path==='/app/player'?<PlayerView/>:path==='/app/parent'?<ParentView/>:path==='/app/settings'?<Settings/>:reviewId?<Review key={reviewId} id={reviewId}/>:<div className="empty"><h1>This page stepped off the pitch.</h1><button className="btn primary" onClick={()=>navigate('/app')}>Back to overview</button></div>;
 const currentLabel = studyId ? 'Video study' : reviewId ? 'Film room' : playerRoute
   ? (path === '/app/parent' ? 'Parent view' : 'Player view')
   : [...nav, ...analysisNav].find(item => item.path === activeSection)?.label
     ?? (path === '/app/settings' ? 'Settings' : 'Workspace');

 return <Context.Provider value={{data,update,navigate,toast,openUpload:()=>setUpload(true)}}>
  {path === '/' ? <Landing/> : <div className="app-shell">
   {mobile && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setMobile(false)}/>}
   <aside className={`sidebar ${mobile ? 'open' : ''}`}>
    <button className="sidebar-brand" onClick={() => navigate('/')} aria-label="Filmiq home"><Logo/></button>
    <div className="team-switch"><Crest small/><div><strong>{data.team.name}</strong><span>{data.team.age} · {data.team.season}</span></div></div>
    {[
      {label: 'Workspace', items: nav},
      {label: 'Demo analysis', items: analysisNav},
      {label: 'Role previews', items: [
        {path: '/app/player', label: 'Player view', icon: BookOpen},
        {path: '/app/parent', label: 'Parent view', icon: Heart},
      ]},
    ].map(group => <section className="nav-group" key={group.label}>
      <span className="nav-label">{group.label}</span>
      <nav aria-label={group.label}>
        {group.items.map(item => {
          const active = activeSection === item.path || (item.path === '/app/player' && path.startsWith('/app/player/'));
          return <button key={item.path} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined} onClick={() => navigate(item.path)}>
            <item.icon size={16}/><span>{item.label}</span>
            {item.path === '/app/matches' && <span className="nav-count">{data.matches.length + filmStudies.filter(study => !data.matches.some(match => match.id === study.reviewId)).length}</span>}
          </button>;
        })}
      </nav>
    </section>)}
    <div className="sidebar-bottom">
     <button className={path === '/app/settings' ? 'active' : ''} aria-current={path === '/app/settings' ? 'page' : undefined} onClick={() => navigate('/app/settings')}><SettingsIcon size={16}/>Settings</button>
     <button onClick={() => setHelp(true)}><CircleHelp size={16}/>Help</button>
     <div className="coach-profile">
      <div className="avatar small">{initials(data.team.coach)}</div>
      <span><strong>{data.team.coach}</strong><small>Coach workspace</small></span>
      {import.meta.env.VITE_DEMO_AUTH === 'true' && <form action="/sign-out" method="post"><button className="icon-btn" aria-label="Sign out" title="Sign out"><LogOut size={16}/></button></form>}
     </div>
    </div>
   </aside>
   <div className="main-shell">
    <header className="topbar">
     <div className="topbar-location">
      <button className="icon-btn mobile-menu" aria-label="Open navigation" aria-expanded={mobile} onClick={() => setMobile(true)}><Menu size={21}/></button>
      <button className="text-btn topbar-home" onClick={() => navigate('/app')}>Workspace</button>
      <ChevronRight size={13} className="topbar-separator"/>
      <span className="topbar-title">{currentLabel}</span>
     </div>
     <div><span className={`save-status ${saveState.startsWith('Not') ? 'failed' : ''}`}><span className="dot"/>{saveState}</span><span className="topbar-season">{data.team.season}</span><button className="topbar-avatar" aria-label="Open workspace settings" onClick={() => navigate('/app/settings')}>{initials(data.team.coach)}</button></div>
    </header>
    <main className={`workspace ${reviewId ? 'review-workspace' : ''}`} key={path}>
     {page}
    </main>
   </div>
  </div>}
  {upload&&<UploadDialog close={()=>setUpload(false)}/>} {help&&<Modal title="Using the film room" close={()=>setHelp(false)}><div className="help-steps"><div><span>1</span><p><strong>Open a guided study or import footage.</strong>Use MP4 or WebM. Videos stay on this device and are not uploaded to a server.</p></div><div><span>2</span><p><strong>Find a moment worth teaching.</strong>Play the footage, mark its start and end, assign a player, and add a coaching cue. Draw arrows or circles to explain the play.</p></div><div><span>3</span><p><strong>Share a cue with the player.</strong>Keep useful moments and publish them to the player preview. Mark clips reviewed and complete the training checklist.</p></div></div><div className="info-note"><ShieldCheck size={18}/><span>Player and parent previews share this browser’s workspace. The guided studies use hand-tagged moments and illustrative frame labels.</span></div><div className="modal-footer"><button className="btn primary" onClick={()=>setHelp(false)}>Done<ArrowUpRight size={16}/></button></div></Modal>}{notice&&<div className="toast" role="status"><span><Check size={18}/></span><p>{notice}</p><button aria-label="Dismiss notification" onClick={()=>setNotice('')}><X size={17}/></button></div>}</Context.Provider>;
}
