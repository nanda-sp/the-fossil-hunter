import React, {useEffect, useRef, useState} from 'react';
import { createRoot } from 'react-dom/client';
import {start,resume,choose,savedPath,savePath} from './api.js';
import './style.css';

function ShellArt() {
  return <svg viewBox="0 0 210 150" aria-hidden="true" className="shell-art"><g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M180 103C203 28 115 -13 51 23C-6 55 17 127 68 137C117 146 154 112 148 73C143 41 105 31 80 49C57 65 65 98 88 102C111 106 125 86 115 72C106 59 89 66 89 79"/><path d="M170 116L140 101M184 91L150 86M181 60L145 62M163 34L132 46M135 17L117 39M102 12L99 40M70 19L80 46M43 35L65 56M24 60L61 72M24 90L67 87M39 115L78 99M66 135L92 105M96 135L110 102M123 122L125 94"/></g></svg>;
}
function Conversation({view, busy, onChoose, headingRef}) {
  const latest = view.transcript[view.transcript.length-1];
  return <section className="conversation panel" aria-labelledby="chapter">
    <div className="section-top"><span className="eyebrow">THE CONVERSATION</span><span className="tag">{view.ending ? 'Complete' : 'In progress'}</span></div>
    <h2 id="chapter" tabIndex="-1" ref={headingRef}>{view.chapter}</h2>
    <div className="speaker"><span className="avatar" aria-hidden="true">MA</span><div><strong>Mary Anning</strong><small>Historical character · dramatised dialogue</small></div></div>
    <p className="speech">{latest.text}</p>
    {latest.sources?.length > 0 && <details className="scene-sources"><summary>Historical background for this scene</summary><ul>{latest.sources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.name}</a></li>)}</ul></details>}
    {view.ending ? <div className="ending"><h3>{view.ending.title}</h3><p>{view.ending.reflection}</p><p>Discoveries recorded: {view.discoveries.length}/{view.totalDiscoveries}. First-attempt answers: {view.correct}/{view.answered}.</p></div> : <div className="choices"><h3>What would you say or do?</h3>{view.choices.map((choice,i) => <button className="choice" key={choice.id} disabled={busy} onClick={() => onChoose(choice.id)}><span className="number">{String(i+1).padStart(2,'0')}</span><span>{choice.label}</span><span aria-hidden="true" className="arrow">→</span></button>)}</div>}
    {view.transcript.length > 1 && <details className="transcript"><summary>Read conversation so far ({view.transcript.length} messages)</summary><ol>{view.transcript.map((m,i) => <li key={i}><strong>{m.speaker}</strong><p>{m.text}</p></li>)}</ol></details>}
  </section>;
}
function Notebook({view}) {
  return <aside className="notebook panel" aria-labelledby="notebook-title"><span className="eyebrow">YOUR COLLECTION</span><h2 id="notebook-title">Field notebook</h2><p className="muted">Evidence you've gathered along the way.</p><label htmlFor="progress">Discoveries <strong>{view.discoveries.length} / {view.totalDiscoveries}</strong></label><progress id="progress" value={view.discoveries.length} max={view.totalDiscoveries}/>
    <div className="specimens">{view.discoveries.length === 0 ? <p className="empty">Your notebook is empty. Choose a discovery to begin.</p> : view.discoveries.map(d => <article className="specimen" key={d.id}><span className="specimen-mark" aria-hidden="true">✧</span><div><small>{d.year}</small><h3>{d.name}</h3><p>{d.description}</p></div></article>)}</div>
    <div className="score"><span>First-attempt answers</span><strong>{view.correct} / {view.answered}</strong></div><p className="muted fine">Incorrect answers provide feedback and still allow you to learn and progress.</p>
  </aside>;
}
function App() {
  const [view,setView] = useState(null);
  const [busy,setBusy] = useState(true);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  const lock = useRef(true);
  const headingRef = useRef(null);
  const focusNext = useRef(false);
  function accept(next) { setView(next); if (!savePath(next.path)) setNotice('Progress could not be saved on this device.'); }
  async function load() {
    lock.current = true; setBusy(true); setError(''); setNotice('');
    try {
      const path = savedPath();
      if (path) {
        try { accept(await resume(path)); }
        catch (e) { if (e.status !== 400) throw e; accept(await start()); setNotice('An old or invalid saved conversation was reset.'); }
      } else accept(await start());
    } catch (e) { setError(e.message || 'Could not connect to the server.'); }
    finally { lock.current = false; setBusy(false); }
  }
  useEffect(() => { load(); }, []);
  useEffect(() => { if (focusNext.current && view) { headingRef.current?.focus(); focusNext.current = false; } }, [view]);
  async function act(operation) {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError(''); setNotice('');
    try { const next = await operation(); focusNext.current = true; accept(next); }
    catch (e) { setError(e.message || 'The request failed. Please try again.'); }
    finally { lock.current = false; setBusy(false); }
  }
  const restart = () => { if (!view?.path.length || window.confirm('Start over and clear your current notebook?')) act(start); };
  return <><a className="skip" href="#main">Skip to conversation</a><header className="site-header"><div className="wrap nav"><a href="#main" className="brand"><span aria-hidden="true">◎</span> FIELDNOTES <span className="edition">/ 01</span></a><a href="#references">Historical sources</a></div></header>
    <main id="main" className="wrap"><section className="hero"><div><p className="eyebrow">AN INTERACTIVE HISTORY EXPERIENCE</p><h1>The Fossil Hunter<span>.</span></h1><p className="hero-sub">Step into Mary Anning’s world. Investigate ancient creatures, collect evidence and decide how history remembers a discovery.</p><div className="hero-meta"><span>LYME REGIS, ENGLAND</span><span>•</span><span>EARLY 19TH CENTURY</span></div></div><ShellArt/></section>
    <p className="disclaimer">This is a fictional educational conversation based on historical sources, not a transcript or direct quotations. The notebook brings discoveries from different years together.</p>
    <div className="toolbar"><span role="status">{busy ? 'Loading conversation…' : view ? 'Progress saves on this device when storage is available.' : 'Connection unavailable'}</span><div>{view && <><button className="secondary" disabled={busy || !view.path.length} onClick={() => act(() => resume(view.path.slice(0,-1)))}>Undo last choice</button><button className="secondary" disabled={busy} onClick={restart}>Restart</button></>}</div></div>
    {error && <div className="error" role="alert"><strong>Unable to continue.</strong> {error} {view ? 'Your current progress is unchanged. Try the choice again.' : <button onClick={load} disabled={busy}>Retry connection</button>}</div>}
    {notice && <p className="notice" role="status">{notice}</p>}
    {view ? <div className="layout"><Conversation view={view} busy={busy} onChoose={id => act(() => choose(view.path,id))} headingRef={headingRef}/><Notebook view={view}/></div> : busy && <div className="panel loading">Opening Mary’s field notebook…</div>}
    <section className="references panel" id="references"><h2>Historical sources</h2><p className="muted">The story uses original, imagined dialogue. These institutions provide the historical background.</p>{view ? <ul>{view.sources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.name}</a></li>)}</ul> : <p>Sources will appear after the conversation loads.</p>}</section></main>
    <footer className="wrap footer">FIELDNOTES / 01 <span>Mary Anning · 1799–1847</span><span>Educational software engineering project</span></footer></>;
}
createRoot(document.getElementById('root')).render(<App/>);
