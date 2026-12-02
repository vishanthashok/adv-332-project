import { useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, BarChart3, Download, Film, ScanLine, Play, Route, Tags } from 'lucide-react';
import { useApp } from './context';
import { clock } from './data';
import { filmStudies, studyCoverage, type FilmStudy, type StudyChapter } from './filmStudies';
import { Badge, Empty, PageHead } from './ui';
import './film-study.css';

const analysisLayers = [
  { icon: ScanLine, title: 'Player markers', body: 'Highlight players and their support positions on a paused frame.' },
  { icon: Route, title: 'Passing lanes', body: 'Show possible routes and the spaces a pass could open up.' },
  { icon: Tags, title: 'Event tags', body: 'Link each coaching observation to the moment in the video.' },
];

function FrameOverlay({ chapter, importedGraphics }: { chapter: StudyChapter; importedGraphics: boolean }) {
  const arrow = useId();
  return <svg className="study-overlay" viewBox={importedGraphics ? '0 0 100 52.5' : '0 0 100 56.25'} aria-hidden="true">
    <defs><marker id={arrow} markerWidth="4" markerHeight="4" refX="3" refY="2" orient="auto"><path d="M0 0L4 2L0 4" fill="currentColor"/></marker></defs>
    {chapter.marks?.map((mark, index) => mark.type === 'arrow'
      ? <line key={index} x1={mark.x1} y1={mark.y1} x2={mark.x2} y2={mark.y2} markerEnd={`url(#${arrow})`}/>
      : <ellipse key={index} cx={(mark.x1 + mark.x2) / 2} cy={(mark.y1 + mark.y2) / 2} rx={Math.abs(mark.x2 - mark.x1) / 2} ry={Math.abs(mark.y2 - mark.y1) / 2}/>)}
    {chapter.labels?.map(({ x, y, text, player }) => <g key={text}>
      {player && <rect className="study-player-box" x={player[0] - 1.1} y={player[1] - 1.5} width="2.2" height="3.1" rx=".3"/>}
      <rect x={x - text.length * .42} y={y - 1.64} width={text.length * .84} height="2.8" rx=".45"/>
      <text x={x} y={y + .15} textAnchor="middle">{text}</text>
    </g>)}
  </svg>;
}

function StudyAnalytics({ study, selected, openChapter }: { study: FilmStudy; selected: number; openChapter: (index: number, inspect?: boolean) => void }) {
  const coverage = studyCoverage(study.chapters, study.duration);
  const topics = [...new Set(study.chapters.map(chapter => chapter.topic))].map(name => ({
    name,
    count: study.chapters.filter(chapter => chapter.topic === name).length,
  })).sort((first, second) => second.count - first.count);

  return <section id="video-analytics" className="study-analytics" aria-labelledby="video-analytics-title">
    <div className="study-section-head"><BarChart3 size={21}/><h2 id="video-analytics-title">Video analytics</h2></div>
    <div className="study-metrics">
      <div><span>Video length</span><strong>{clock(Math.round(study.duration))}</strong></div>
      <div><span>Tagged moments</span><strong>{study.chapters.length}</strong></div>
      <div><span>Tagged footage</span><strong>{clock(Math.round(coverage))}</strong><small>{Math.round(coverage / study.duration * 100)}% of this video</small></div>
    </div>
    <div className="study-analytics-grid">
      <div className="study-plot">
        <h3>Tagged moments by time</h3>
        <div className="study-track">
          {study.chapters.map((chapter, index) => <button key={chapter.start}
            title={`${clock(chapter.start)} · ${chapter.title}`}
            aria-label={`Inspect ${chapter.title} at ${clock(chapter.start)}`}
            aria-pressed={selected === index}
            style={{ left: `${chapter.start / study.duration * 100}%`, width: `${(chapter.end - chapter.start) / study.duration * 100}%` }}
            onClick={() => openChapter(index, true)}/>)}
        </div>
        <div className="study-ticks">{[0, .25, .5, .75, 1].map(fraction => <span key={fraction}>{clock(Math.round(study.duration * fraction))}</span>)}</div>
      </div>
      <div className="study-topics">
        <h3>Coaching topics</h3>
        {topics.map(({ name, count }) => <div key={name}>
          <span>{name}</span><div className="study-topic-bar"><i style={{ width: `${count / study.chapters.length * 100}%` }}/></div><strong>{count}</strong>
        </div>)}
      </div>
    </div>
    <div className="study-model">
      <div className="study-section-head"><h3>How the analysis is displayed</h3><Badge tone="blue">Hand-tagged demo</Badge></div>
      <p>These layers illustrate a computer-vision workflow. The frame labels and event tags were added by hand.</p>
      <div className="study-model-grid">
        {analysisLayers.map(layer => <article key={layer.title}>
          <layer.icon size={18}/><h4>{layer.title}</h4><p>{layer.body}</p>
        </article>)}
      </div>
    </div>
  </section>;
}

export function FilmStudyView({ studyId }: { studyId: string }) {
  const { navigate, toast, data } = useApp();
  const study = filmStudies.find(item => item.id === studyId);
  const [selected, setSelected] = useState(0);
  const [inspect, setInspect] = useState(false);
  const [error, setError] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const clip = useRef<Pick<StudyChapter, 'start' | 'end'> | null>(null);
  const pendingSeek = useRef<number | null>(null);
  if (!study) return <Empty title="Video study unavailable" body="Choose a video from the library." action={() => navigate('/app/matches')} label="Video library"/>;
  const chapter = study.chapters[selected];
  const matchId = study.reviewId;

  function seek(time: number) {
    const player = video.current;
    if (!player) return;
    if (player.readyState >= 1) player.currentTime = time;
    else pendingSeek.current = time;
  }

  function openChapter(index: number, showFrame = false) {
    const player = video.current;
    if (!player || !study) return;
    const next = study.chapters[index];
    setSelected(index);
    setInspect(showFrame);
    clip.current = showFrame ? null : next;
    seek(showFrame ? next.frame : next.start);
    player.scrollIntoView({ block: 'nearest' });
    if (showFrame) player.pause();
    else player.play().catch(() => { if (player.paused) toast('Use the video’s play button to start playback.'); });
  }

  function playFullVideo() {
    const player = video.current;
    if (!player) return;
    setInspect(false);
    clip.current = null;
    seek(0);
    player.play().catch(() => { if (player.paused) toast('Use the video’s play button to start playback.'); });
  }

  return <div className="study-page">
    <button className="text-btn study-back" onClick={() => navigate('/app/matches')}><ArrowLeft size={16}/>Video library</button>
    <PageHead title={study.title} description={study.summary}>
      <a className="btn secondary" href={study.source} download><Download size={16}/>Download video</a>
      {matchId && data.matches.some(match => match.id === matchId) && <button className="btn secondary" onClick={() => navigate(`/app/review/${matchId}`)}>Edit coaching notes<ArrowUpRight size={15}/></button>}
    </PageHead>
    <nav className="study-switcher" aria-label="Video studies">
      {filmStudies.map(item => <button key={item.id} aria-current={item.id === study.id ? 'page' : undefined} onClick={() => navigate(`/app/study/${item.id}`)}>
        <Film size={16}/><span>{item.title}</span>
      </button>)}
      <button className="study-analytics-link" onClick={() => document.getElementById('video-analytics')?.scrollIntoView()}><BarChart3 size={16}/>Video analytics</button>
    </nav>
    <div className="study-player-grid">
      <div className="study-main">
        <section className="study-player panel" aria-label="Video player">
          <div className="study-video-stage" style={{ aspectRatio: matchId ? '16 / 9' : '960 / 504' }}>
            <video ref={video} src={study.source} poster={study.poster} controls playsInline preload="metadata"
              onLoadedMetadata={event => {
                if (pendingSeek.current !== null) {
                  event.currentTarget.currentTime = pendingSeek.current;
                  pendingSeek.current = null;
                }
              }}
              onPlay={() => setInspect(false)}
              onSeeking={event => {
                const time = event.currentTarget.currentTime;
                if (clip.current && (time < clip.current.start || time >= clip.current.end)) clip.current = null;
              }}
              onSeeked={event => {
                if (Math.abs(event.currentTarget.currentTime - chapter.frame) > .3) setInspect(false);
              }}
              onTimeUpdate={event => {
                const player = event.currentTarget;
                if (clip.current) {
                  if (player.currentTime >= clip.current.end) {
                    clip.current = null;
                    player.pause();
                  }
                  return;
                }
                if (!player.paused) {
                  const active = study.chapters.findIndex(item => player.currentTime >= item.start && player.currentTime < item.end);
                  if (active >= 0) setSelected(active);
                }
              }}
              onError={() => setError(true)}/>
            {inspect && (chapter.marks || chapter.labels) && <FrameOverlay chapter={chapter} importedGraphics={!matchId}/>}
          </div>
          <div className="study-video-actions">
            <button className="btn primary" disabled={error} onClick={() => openChapter(selected)}><Play size={16}/>Play moment</button>
            <button className="btn secondary" disabled={error} onClick={playFullVideo}>Play full video</button>
            <button className="btn secondary" disabled={error} aria-pressed={inspect} onClick={() => inspect ? setInspect(false) : openChapter(selected, true)}><ScanLine size={16}/>{inspect ? 'Hide analysis' : 'Inspect frame'}</button>
          </div>
          {error && <p role="alert" className="video-error">This video could not load. <a href={study.source} download>Try the download</a>.</p>}
        </section>
        <section className="study-cue panel" aria-live="polite">
          <div><span className="timestamp">{clock(chapter.start)}–{clock(chapter.end)}</span><Badge tone="blue">{chapter.topic}</Badge></div>
          <h2>{chapter.title}</h2>
          <p>{chapter.note}</p>
          <p className="study-coach-cue"><strong>Coaching cue</strong>{chapter.cue}</p>
          {inspect && <p className="study-frame-status"><ScanLine size={15}/>Analysis frame at {clock(chapter.frame)} · {chapter.labels || chapter.marks ? 'Hand-placed labels' : 'Source video graphics'}</p>}
        </section>
      </div>
      <aside className="study-chapters panel" aria-labelledby="study-chapters-title">
        <div className="study-chapters-head"><h2 id="study-chapters-title">Key moments</h2><span>{study.chapters.length} clips</span></div>
        {study.chapters.map((item, index) => <button key={item.start} aria-pressed={selected === index}
          disabled={error} onClick={() => openChapter(index)}>
          {item.poster ? <img src={item.poster} alt=""/> : <span className="study-chapter-icon"><Play size={15}/></span>}
          <span><small>{clock(item.start)} · {item.topic}</small><strong>{item.title}</strong></span>
          <ArrowRight size={15} className="study-chapter-arrow"/>
        </button>)}
      </aside>
    </div>
    <StudyAnalytics study={study} selected={selected} openChapter={openChapter}/>
    <p className="study-credit">{study.credit}</p>
  </div>;
}
