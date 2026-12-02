import { useState } from 'react';
import { ArrowRight, ArrowUpRight, BarChart3, CheckCircle2, Clapperboard, Clock3, Dumbbell, Film, Map, Play, Plus, Radar, Search, SlidersHorizontal, Target, Upload } from 'lucide-react';
import { useApp } from './context';
import { clock, shortDate, type Match, type Moment, type Status } from './data';
import { filmStudies, type FilmStudy } from './filmStudies';
import { Badge, Empty, Logo, PageHead, Pitch, SectionHead } from './ui';

const reviewStatuses: { id: Status; label: string }[] = [
  { id: 'pending', label: 'To review' },
  { id: 'kept', label: 'Kept' },
  { id: 'published', label: 'Published' },
  { id: 'skipped', label: 'Skipped' },
];

function matchTitle(match: Match) {
  return match.id === 'psg-barcelona-demo' ? 'PSG vs Barcelona' : `vs ${match.opponent}`;
}

export function Landing() {
  const { navigate, openUpload } = useApp();
  return <div className="landing">
    <header className="landing-nav">
      <Logo/>
      <div><a href="#workflow">Workflow</a><button className="btn secondary" onClick={() => navigate('/app')}>Open workspace<ArrowUpRight size={16}/></button></div>
    </header>
    <main className="landing-body">
      <section className="landing-hero">
        <div className="hero-copy">
          <div className="eyebrow"><Clapperboard size={15}/> Soccer film analysis</div>
          <h1>Match footage.<br/> <em>Clear feedback.</em></h1>
          <p>Review match video, mark coaching moments, and turn them into practice plans for your players.</p>
          <div className="hero-actions">
            <button className="btn primary" onClick={() => navigate('/app')}>Open workspace<ArrowRight size={17}/></button>
            <button className="btn secondary" onClick={openUpload}><Upload size={17}/>Import video</button>
          </div>
          <p className="landing-note">Footage and notes stay in this browser.</p>
        </div>
        <div className="landing-film panel">
          <div className="module-head"><span><Film size={15}/> Sample film study</span><Badge tone="blue">Curated demo</Badge></div>
          <div className="landing-still"><img src="/psg-demo-poster.jpg" alt="Frame from the PSG versus Barcelona highlights"/></div>
          <div className="landing-film-meta"><strong>PSG vs Barcelona</strong><span className="mono">4–2</span></div>
          <div className="landing-film-strip">
            {[37, 93, 230, 380, 508, 702].map((time, index) => <span key={time}><img src={`/psg-clips/psg-${index + 1}.jpg`} alt=""/><small>{clock(time)}</small></span>)}
          </div>
        </div>
      </section>
      <section className="landing-workflow" id="workflow">
        <h2>From film to training</h2>
        <div className="landing-steps">
          {[
            { icon: Upload, title: 'Import footage', detail: 'Open a match or training video from your device.' },
            { icon: Film, title: 'Review and annotate', detail: 'Mark a timestamp, draw on the frame, and write a coaching cue.' },
            { icon: Target, title: 'Publish feedback', detail: 'Assign a clip and drill for the player to review before practice.' },
          ].map(step => <article className="panel" key={step.title}><step.icon size={19}/><h3>{step.title}</h3><p>{step.detail}</p></article>)}
        </div>
      </section>
    </main>
    <footer className="landing-footer"><Logo small/><span>ADV 332 · Browser-based demo</span></footer>
  </div>;
}

export function MatchCard({ match }: { match: Match }) {
  const { data, navigate } = useApp();
  const moments = data.moments.filter(moment => moment.matchId === match.id);
  const pending = moments.filter(moment => moment.status === 'pending').length;
  return <button className="match-card" onClick={() => navigate('/app/review/' + match.id)}>
    <div className="match-art">
      {match.poster ? <img className="match-poster" src={match.poster} alt=""/> : <Pitch compact/>}
      <span className="art-tag">{match.sample ? 'Curated demo' : 'Local footage'}</span>
      <span className="art-play"><Play size={16} fill="currentColor"/></span>
    </div>
    <div className="match-card-content">
      <div className="match-meta"><span>{shortDate(match.date)} · {match.venue}</span><span>{clock(match.duration)}</span></div>
      <h3>{matchTitle(match)}<ArrowUpRight size={16}/></h3>
      <p>{match.competition}{match.score && ` · ${match.score}`}</p>
      <div className="match-card-footer">
        <Badge tone={pending ? 'amber' : moments.length ? 'green' : 'neutral'}>{pending ? `${pending} to review` : moments.length ? 'Review complete' : 'Ready to clip'}</Badge>
        <span>{moments.length} moments</span>
      </div>
    </div>
  </button>;
}

function ReviewStatus({ moments }: { moments: Moment[] }) {
  const counts = reviewStatuses.map(status => ({ ...status, count: moments.filter(moment => moment.status === status.id).length }));
  return <section className="module panel">
    <div className="module-head"><h2><Target size={15}/> Review status</h2><span>All matches</span></div>
    <div className="status-summary">
      <div className="status-ring" aria-hidden="true">
        <svg viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="39" fill="none" stroke="var(--line)" strokeWidth="9"/>
          {counts.map(({ id, count }, index) => {
            const offset = counts.slice(0, index).reduce((sum, item) => sum + item.count, 0);
            return count > 0 && <circle key={id} className={`status-segment ${id}`} cx="50" cy="50" r="39" pathLength="100" transform="rotate(-90 50 50)" strokeDasharray={`${count / moments.length * 100} 100`} strokeDashoffset={-offset / moments.length * 100}/>;
          })}
        </svg>
        <div><strong>{moments.length}</strong><small>Moments</small></div>
      </div>
      <ul className="status-legend">
        {counts.map(({ id, label, count }) => <li key={id}><i className={`status-dot ${id}`}/><span>{label}</span><strong>{count}</strong></li>)}
      </ul>
    </div>
  </section>;
}

function StudyCard({ study }: { study: FilmStudy }) {
  const { navigate } = useApp();
  return <button className="study-card" onClick={() => navigate(`/app/study/${study.id}`)}>
    <span className="study-card-image"><img src={study.poster} alt=""/><span className="mono">{clock(Math.round(study.duration))}</span></span>
    <span className="study-card-content">
      <span>{study.subtitle} · {study.chapters.length} key moments</span>
      <strong>{study.title}</strong>
      <small>{study.summary}</small>
      <i aria-hidden="true"><Play size={15} fill="currentColor"/></i>
    </span>
  </button>;
}

export function Dashboard() {
  const { data, navigate, openUpload } = useApp();
  const pending = data.moments.filter(moment => moment.status === 'pending');
  const published = data.moments.filter(moment => moment.status === 'published');
  const uploaded = data.matches.filter(match => !match.sample).sort((first, second) => second.createdAt - first.createdAt);
  const nextMoments = pending.filter(moment => data.matches.some(match => match.id === moment.matchId)).sort((first, second) => first.start - second.start).slice(0, 3);
  const tools = [
    { icon: BarChart3, label: 'Match analysis', path: '/app/intelligence' },
    { icon: Map, label: 'Player heatmaps', path: '/app/heatmaps' },
    { icon: Radar, label: 'Development radar', path: '/app/radar' },
    { icon: Dumbbell, label: 'Training drills', path: '/app/drills' },
  ];

  return <div className="dashboard-page">
    <PageHead title="Film room" description="Watch a guided video or pick up where you left off reviewing clips.">
      <button className="btn primary" onClick={openUpload}><Upload size={16}/>Import footage</button>
    </PageHead>
    <section>
      <SectionHead title="Guided video studies" action={() => navigate('/app/matches')} label="Video library"/>
      <div className="study-cards">{filmStudies.map(study => <StudyCard key={study.id} study={study}/>)}</div>
    </section>
    <section>
      <SectionHead title="Analysis tools"/>
      <div className="dashboard-links">{tools.map(tool => <button key={tool.path} onClick={() => navigate(tool.path)}><tool.icon size={17}/>{tool.label}</button>)}</div>
    </section>
    <div className="stats-grid" aria-label="Workspace summary">
      {[
        { icon: Film, count: filmStudies.length, label: 'Guided videos' },
        { icon: Upload, count: uploaded.length, label: 'Your uploads' },
        { icon: Clock3, count: pending.length, label: 'Clips to review' },
        { icon: CheckCircle2, count: published.length, label: 'Clips published' },
      ].map(metric => <div className="stat-card" key={metric.label}>
        <div><span>{metric.label}</span><metric.icon size={17}/></div><strong>{metric.count}</strong>
      </div>)}
    </div>
    <div className="overview-grid">
      <section className="module panel">
        <div className="module-head"><h2><Clock3 size={16}/>Continue reviewing</h2></div>
        {nextMoments.length ? <div className="overview-queue">
          {nextMoments.map(moment => <button key={moment.id} onClick={() => navigate(`/app/review/${moment.matchId}?moment=${encodeURIComponent(moment.id)}`)}>
            <span className="queue-still">{moment.poster ? <img src={moment.poster} alt=""/> : <Film size={17}/>}</span>
            <span><small>{clock(moment.start)} · {matchTitle(data.matches.find(match => match.id === moment.matchId)!)}</small><strong>{moment.title}</strong></span>
            <ArrowUpRight size={14}/>
          </button>)}
        </div> : <p className="module-empty">You’re caught up. Mark a clip in the film room to add it here.</p>}
      </section>
      <ReviewStatus moments={data.moments}/>
    </div>
    {uploaded.length > 0 && <section><SectionHead title="Your recent uploads" action={() => navigate('/app/matches')}/><div className="library-grid">{uploaded.slice(0, 3).map(match => <MatchCard key={match.id} match={match}/>)}</div></section>}
  </div>;
}

export function Matches() {
  const { data, openUpload } = useApp();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All videos');
  const normalizedQuery = query.trim().toLowerCase();
  const studies = filmStudies.filter(study => (filter === 'All videos' || filter === 'Guided studies') &&
    (study.title + ' ' + study.subtitle).toLowerCase().includes(normalizedQuery));
  const list = [...data.matches].sort((a, b) => b.createdAt - a.createdAt).filter(match =>
    (match.opponent + ' ' + matchTitle(match)).toLowerCase().includes(normalizedQuery) && (
      (filter === 'All videos' && !match.sample) || (filter === 'My uploads' && !match.sample)
      || (filter === 'Needs review' && data.moments.some(moment => moment.matchId === match.id && moment.status === 'pending'))
    )
  );
  return <>
    <PageHead title="Video library" description="Choose a guided study or open your own footage."><button className="btn primary" onClick={openUpload}><Upload size={17}/>Import match</button></PageHead>
    <div className="toolbar">
      <label className="search-field"><Search size={17}/><input placeholder="Search videos…" aria-label="Search videos" value={query} onChange={event => setQuery(event.target.value)}/></label>
      <label className="filter-select"><SlidersHorizontal size={16}/><select aria-label="Filter matches" value={filter} onChange={event => setFilter(event.target.value)}>{['All videos', 'Guided studies', 'My uploads', 'Needs review'].map(value => <option key={value}>{value}</option>)}</select></label>
    </div>
    {studies.length > 0 && <section className="library-studies"><SectionHead title="Guided studies"/><div className="study-cards">{studies.map(study => <StudyCard key={study.id} study={study}/>)}</div></section>}
    {list.length > 0 && <section>
      <SectionHead title={filter === 'Needs review' ? 'Videos to review' : 'Your uploads'}/>
      <div className="library-grid">{list.map(match => <MatchCard key={match.id} match={match}/>)}</div>
    </section>}
    {!studies.length && !list.length && <Empty title="No matching videos" body="Try another search or import a video." action={openUpload} label="Import footage"/>}
    {filter === 'All videos' && !normalizedQuery && <button className="btn secondary library-import" onClick={openUpload}><Plus size={17}/>Import footage</button>}
  </>;
}
