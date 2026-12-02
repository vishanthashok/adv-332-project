import { useState } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2, Clapperboard, Clock3, Film, Play, Plus, Search, SlidersHorizontal, Target, Upload, Users } from 'lucide-react';
import { useApp } from './context';
import { clock, shortDate, type Match, type Moment, type Status } from './data';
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

function MatchTimeline({ match, moments }: { match: Match; moments: Moment[] }) {
  const slots = Array.from({ length: 16 }, () => [] as Moment[]);
  const duration = Math.max(1, match.duration);
  moments.forEach(moment => slots[Math.max(0, Math.min(15, Math.floor(moment.start / duration * 16)))].push(moment));
  const maxCount = Math.max(1, ...slots.map(slot => slot.length));
  return <section className="module panel overview-timeline">
    <div className="module-head"><h2><Clock3 size={15}/> Moment timeline</h2><span>{moments.length} marked · {clock(match.duration)}</span></div>
    {moments.length ? <div className="overview-plot">
      <div className="timeline-axis" aria-hidden="true"><span>{maxCount}</span><span>0</span></div>
      <div className="overview-chart" role="img" aria-label={`Moments by time in ${matchTitle(match)}. ${[...moments].sort((a, b) => a.start - b.start).map(moment => `${clock(moment.start)} ${moment.title}`).join(' ')}`}>
        {slots.map((slot, index) => <div className="overview-bar" key={index} title={slot.length ? slot.map(moment => `${clock(moment.start)} ${moment.title}`).join('\n') : undefined}>
          {slot.map(moment => <i className={`status-segment ${moment.status}`} key={moment.id} style={{ height: `${100 / maxCount}%` }}/>)}
        </div>)}
      </div>
      <div className="overview-ticks">{[0, .25, .5, .75, 1].map(fraction => <span key={fraction}>{clock(match.duration * fraction)}</span>)}</div>
    </div> : <p className="module-empty">Mark a moment in the film room to add it to this timeline.</p>}
  </section>;
}

export function Dashboard() {
  const { data, navigate, openUpload } = useApp();
  const pending = data.moments.filter(moment => moment.status === 'pending');
  const published = data.moments.filter(moment => moment.status === 'published');
  const latest = [...data.matches].sort((a, b) => b.createdAt - a.createdAt);
  const focusMatch = latest.find(match => pending.some(moment => moment.matchId === match.id)) ?? latest[0];
  const focusMoments = focusMatch ? data.moments.filter(moment => moment.matchId === focusMatch.id) : [];
  const nextMoments = [...pending].sort((a, b) => a.start - b.start).slice(0, 3);
  const openMatch = (id: string) => navigate('/app/review/' + id);
  const imported = data.matches.filter(match => !match.sample).length;

  return <>
    <PageHead eyebrow={`${data.team.name} / ${data.team.season}`} title="Match overview" description="Review footage and track coaching feedback across your matches.">
      <button className="btn primary" onClick={openUpload}><Upload size={16}/>Import match</button>
    </PageHead>
    <div className="stats-grid" aria-label="Workspace summary">
      {[
        { icon: Film, count: data.matches.length, label: 'Matches', detail: `${imported} imported · ${data.matches.length - imported} sample` },
        { icon: Clock3, count: pending.length, label: 'To review', detail: 'Pending coaching decisions' },
        { icon: CheckCircle2, count: published.length, label: 'Published', detail: `${published.filter(item => item.watched).length} reviewed by players` },
        { icon: Users, count: data.players.length, label: 'Roster', detail: 'Matchday and custom players' },
      ].map(metric => <div className="stat-card" key={metric.label}>
        <div><span>{metric.label}</span><metric.icon size={17}/></div><strong>{metric.count}</strong><small>{metric.detail}</small>
      </div>)}
    </div>
    <div className="overview-grid">
      <div className="overview-main">
        <section className="module panel">
          <div className="module-head"><h2><Clapperboard size={15}/> Match in focus</h2>{focusMatch && <Badge tone={focusMatch.sample ? 'blue' : 'green'}>{focusMatch.sample ? 'Curated demo' : 'Local footage'}</Badge>}</div>
          {focusMatch ? <>
            <button className="focus-film" onClick={() => openMatch(focusMatch.id)} aria-label={`Open film room for ${matchTitle(focusMatch)}`}>
              {focusMatch.poster ? <img src={focusMatch.poster} alt=""/> : <Pitch compact/>}
              <div className="focus-film-meta"><div><span className="eyebrow">{shortDate(focusMatch.date)} · {focusMatch.competition}</span><h3>{matchTitle(focusMatch)}</h3></div>{focusMatch.score && <span className="focus-score">{focusMatch.score}</span>}</div>
              <span className="art-play"><Play size={19} fill="currentColor"/></span>
            </button>
            <div className="module-footer"><span>{focusMatch.venue} · {clock(focusMatch.duration)} total footage</span><button className="text-btn" onClick={() => openMatch(focusMatch.id)}>Open film room<ArrowUpRight size={15}/></button></div>
          </> : <Empty title="Your match library is empty" body="Import footage to start a review." action={openUpload} label="Import match"/>}
        </section>
        {focusMatch && <MatchTimeline match={focusMatch} moments={focusMoments}/>}
      </div>
      <aside className="overview-side">
        <ReviewStatus moments={data.moments}/>
        <section className="module panel">
          <div className="module-head"><h2><Clock3 size={15}/> Review queue</h2><Badge tone="amber">{pending.length} pending</Badge></div>
          {nextMoments.length ? <div className="overview-queue">
            {nextMoments.map(moment => <button key={moment.id} onClick={() => navigate(`/app/review/${moment.matchId}?moment=${encodeURIComponent(moment.id)}`)}>
              <span className="queue-still">{moment.poster ? <img src={moment.poster} alt=""/> : <Film size={17}/>}</span>
              <span><small>{clock(moment.start)} · {moment.category}</small><strong>{moment.title}</strong></span>
              <ArrowUpRight size={14}/>
            </button>)}
          </div> : <p className="module-empty">You’re caught up. New moments appear here when you mark them in the film room.</p>}
        </section>
      </aside>
    </div>
    {latest.length > 1 && <section className="recent-matches"><SectionHead title="Recent matches" action={() => navigate('/app/matches')}/><div className="library-grid">{latest.slice(0, 3).map(match => <MatchCard key={match.id} match={match}/>)}</div></section>}
  </>;
}

export function Matches() {
  const { data, openUpload } = useApp();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All matches');
  const list = [...data.matches].sort((a, b) => b.createdAt - a.createdAt).filter(match =>
    (match.opponent + ' ' + matchTitle(match)).toLowerCase().includes(query.toLowerCase()) && (
      filter === 'All matches' || (filter === 'My uploads' && !match.sample)
      || (filter === 'Sample matches' && match.sample)
      || (filter === 'Needs review' && data.moments.some(moment => moment.matchId === match.id && moment.status === 'pending'))
    )
  );
  return <>
    <PageHead title="Match library" description="Search imported footage and open a match for review."><button className="btn primary" onClick={openUpload}><Upload size={17}/>Import match</button></PageHead>
    <div className="toolbar">
      <label className="search-field"><Search size={17}/><input placeholder="Search opponents…" aria-label="Search matches" value={query} onChange={event => setQuery(event.target.value)}/></label>
      <label className="filter-select"><SlidersHorizontal size={16}/><select aria-label="Filter matches" value={filter} onChange={event => setFilter(event.target.value)}>{['All matches', 'My uploads', 'Needs review', 'Sample matches'].map(value => <option key={value}>{value}</option>)}</select></label>
    </div>
    {list.length ? <div className="library-grid">
      {list.map(match => <MatchCard key={match.id} match={match}/>)}
      <button className="import-card" onClick={openUpload}><Plus size={22}/><strong>Import footage</strong><span>MP4 or WebM</span></button>
    </div> : <Empty title={query || filter !== 'All matches' ? 'No matching footage' : 'Your match library is empty'} body={query || filter !== 'All matches' ? 'Try a different opponent or filter.' : 'Import a match or training video to begin.'} action={openUpload} label="Import match"/>}
  </>;
}
