import React, {Component, lazy, Suspense, useEffect, useRef, useState} from 'react';
import Icon from './Icon';
import {missionDetails} from './missionDetails';
import {modelCatalog} from './modelCatalog';
import {stories} from './stories';
import {setupScrollReveal} from './scrollReveal';
import {scrollPageTo} from './smoothScroll';
import {sourceReviewDate} from './challengeSources';

function SourceLinks({sources}) {
  return <p className="source-links"><span>Sources:</span> {sources.map(([label,url],index)=><a key={url} href={url} target="_blank" rel="noreferrer" aria-label={`Source ${index+1}: ${label}`}>[{index+1}]</a>)}</p>;
}

const HardwareViewer = lazy(() => import('./HardwareViewer'));
class ModelBoundary extends Component {
  state = {failed:false};
  static getDerivedStateFromError() { return {failed:true}; }
  render() { return this.state.failed ? <div className="loading"><div><p>The interactive viewer is unavailable.</p><button className="primary" onClick={this.props.onFallback}>View the archive image</button></div></div> : this.props.children; }
}

function MissionVisual({story}) {
  const [mode,setMode] = useState('photo');
  const [action,setAction] = useState(0);
  const metadata = modelCatalog[story.id];
  return <div className="mission-visual" id="spacecraft" tabIndex="-1">
    <div className="exhibit-bar" aria-label="Spacecraft view">
      <button aria-pressed={mode==='photo'} onClick={()=>setMode('photo')}>Archive image</button>
      <button aria-pressed={mode==='model'} onClick={()=>setMode('model')}><Icon name="cube" size={16}/> Explore in 3D</button>
      {story.diagram && <button aria-pressed={mode==='diagram'} onClick={()=>setMode('diagram')}>NASA diagram</button>}
    </div>
    <div className="mission-stage">
      {mode==='model' ? <ModelBoundary onFallback={()=>setMode('photo')}><Suspense fallback={<div className="loading" role="status">Preparing the interactive viewer…</div>}><HardwareViewer id={story.id} world={story.world} asset={metadata.asset} selectedPart={-1} action={action} onFallback={()=>setMode('photo')}/></Suspense></ModelBoundary>
        : <><img src={mode==='diagram'?'/apollo-lm-diagram.gif':story.image} alt={mode==='diagram'?'NASA diagram showing the lunar module cabin, landing gear, antennas and rover bay':story.alt} width="800" height="550" decoding="async" className={mode==='diagram'?'technical-image':''}/>{mode==='photo' && <button className="model-launch" onClick={()=>setMode('model')}><span className="model-launch-icon"><Icon name="cube" size={24}/></span><span>Explore the spacecraft in 3D<small>{metadata.sizeLabel} · loads when opened</small></span><Icon name="arrow"/></button>}</>}
    </div>
    <div className="visual-caption">
      {mode==='model' ? <><a href={metadata.source} target="_blank" rel="noreferrer">{metadata.label} ↗</a><button onClick={()=>setAction(n=>n+1)}>{story.id==='ingenuity'?'Replay hover':story.id==='lunar-rover'?'Roll the rover wheels':'Rotate spacecraft'} <Icon name="arrow" size={14}/></button></> : <a href={mode==='diagram'?'https://nssdc.gsfc.nasa.gov/image/spacecraft/apollo_lm_diagram.gif':story.source} target="_blank" rel="noreferrer">{mode==='diagram'?'NASA · Lunar module diagram':story.credit} ↗</a>}
    </div>
    <p className="model-note">{metadata.note} Visual and model credits are separate from the story’s factual sources. Movement is illustrative.</p>
  </div>;
}

function MissionCheck({story,completed,onComplete}) {
  const [answer,setAnswer] = useState(null);
  return <details className="mission-check"><summary>Test your mission knowledge <span>{completed?'Completed ✓':'One quick question'}</span></summary><div><h3>{story.prompt}</h3><div className="answers">{story.answers.map((text,i)=><button key={text} aria-pressed={answer===i} className={answer===i?(i===story.correct?'correct':'incorrect'):''} onClick={()=>{setAnswer(i);if(i===story.correct)onComplete(story.id);}}>{text}</button>)}</div><p className="feedback" aria-live="polite">{answer===story.correct?story.explanation:answer!==null?'Not quite. Look back at the mission story and try again.':''}</p></div></details>;
}

export default function MissionPage({story,completed,onComplete}) {
  const details = missionDetails[story.id];
  const title = useRef(null);
  const page = useRef(null);
  useEffect(()=>{
    const section = new URLSearchParams(window.location.hash.split('?')[1]).get('section');
    if (section) scrollPageTo(document.getElementById(section), {immediate:true});
    else title.current?.focus({preventScroll:true});
  },[]);
  useEffect(() => setupScrollReveal(page.current), [story.id]);
  const jump = (event,id) => { event.preventDefault(); const section=document.getElementById(id); scrollPageTo(section); section?.focus({preventScroll:true}); };
  const sources = details.sources;
  const next = stories[(stories.findIndex(s=>s.id===story.id)+1)%stories.length];
  return <main ref={page} id="main-content" className={'mission-page page-shell ' + story.world.toLowerCase()}>
    <div className="breadcrumbs"><a href="#/">Home</a><span>/</span><a href="#/archive">The archive</a><span>/</span><span>{story.name}</span></div>
    <header className="mission-intro">
      <div className="mission-heading"><p className="kicker ink">{story.world} / {story.mission}</p><h1 ref={title} tabIndex="-1">{story.name}</h1><p className="mission-deck">{story.title}.</p><p className="mission-summary">{story.blurb}</p><span className="mission-status"><span/>{story.status}</span></div>
      <MissionVisual story={story}/>
    </header>
    <dl className="mission-facts">{[['Mission type',details.type],['Launch',details.launch],['Destination',details.destination],['Mission span',details.duration]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <div className="source-review"><p>Paraphrased from the challenge’s supplied NASA resources and NSSDCA catalog. Sources checked {sourceReviewDate}. Educational summaries written for this independent project.</p><SourceLinks sources={sources}/></div>
    <div className="mission-layout"><nav className="mission-nav" aria-label="On this page"><p>IN THIS STORY</p>{[['overview','Overview'],['discovery','Science & engineering'],['hardware','The hardware'],['timeline','Mission timeline'],['legacy','What remains'],['sources','Explore the sources']].map(([id,label])=><a key={id} href={'#/mission/'+story.id+'?section='+id} onClick={event=>jump(event,id)}>{label}<span>↗</span></a>)}</nav>
      <article className="mission-article">
        <section id="overview" tabIndex="-1"><p className="kicker ink">01 / THE MISSION</p><h2>A closer look.</h2>{details.overview.map(p=><p key={p}>{p}</p>)}<SourceLinks sources={sources}/></section>
        <section id="discovery" tabIndex="-1"><p className="kicker ink">02 / THE SCIENCE</p><h2>The science and the mission.</h2>{details.sections.map(section=><div className="science-section" key={section.title}><h3>{section.title}</h3>{section.paragraphs.map(p=><p key={p}>{p}</p>)}<SourceLinks sources={sources}/></div>)}</section>
        <section id="hardware" tabIndex="-1"><p className="kicker ink">03 / THE ENGINEERING</p><h2>Built to ask questions.</h2><p>Explore the hardware that made this mission possible. Select a component to learn what it did.</p><div className="instrument-list">{story.parts.map(([name,description],index)=><details key={name}><summary><span className="instrument-number">0{index+1}</span>{name}<span className="expand-mark">+</span></summary><p>{description}</p></details>)}</div><SourceLinks sources={sources}/><a className="text-link" href={'#/mission/'+story.id+'?section=spacecraft'} onClick={event=>jump(event,'spacecraft')}>Return to the spacecraft viewer <Icon name="arrow"/></a></section>
        <section id="timeline" tabIndex="-1"><p className="kicker ink">04 / THE JOURNEY</p><h2>A mission in moments.</h2><ol className="timeline">{details.timeline.map(([date,event])=><li key={date+event}><span>{date}</span><p>{event}</p></li>)}</ol><SourceLinks sources={sources}/></section>
        <section id="legacy" tabIndex="-1"><p className="kicker ink">05 / THE LEGACY</p><h2>{story.legacy[0]}</h2><p>{story.legacy[1]}</p><div className="legacy-note"><span>LAST KNOWN LOCATION / DISPOSITION</span><strong>{story.site}</strong><p>{story.status}</p></div><MissionCheck {...{story,completed,onComplete}}/><SourceLinks sources={sources}/></section>
        <section id="sources" tabIndex="-1" className="mission-sources"><p className="kicker ink">KEEP EXPLORING</p><h2>From the mission records.</h2><p>The numbered references support the facts, timeline, hardware descriptions, and knowledge check. Image and model credits identify visual assets separately.</p><ul>{sources.map(([label,url],index)=><li key={url}><a href={url} target="_blank" rel="noreferrer">[{index+1}] {label}<span>↗</span></a></li>)}</ul></section>
      </article>
    </div>
    <div className="mission-next"><a className="text-link" href="#/archive">← All missions</a><a href={'#/mission/'+next.id}><span>NEXT STORY</span><strong>{next.name} <Icon name="arrow"/></strong></a></div>
  </main>;
}
