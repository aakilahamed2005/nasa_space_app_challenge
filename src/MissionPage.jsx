import React, {Component, lazy, Suspense, useEffect, useRef, useState} from 'react';
import Icon from './Icon';
import Breadcrumbs from './Breadcrumbs';
import MissionImage from './MissionImage';
import MissionComparison from './MissionComparison';
import MissionEvidence from './MissionEvidence.jsx';
import MissionAudio from './MissionAudio';
import {missionDetails} from './missionDetails';
import {locationLabel, surfaceSites} from './missionLocations';
import {modelCatalog} from './modelCatalog';
import {stories} from './stories';
import {setupScrollReveal} from './scrollReveal';
import {scrollPageTo} from './smoothScroll';

const HardwareViewer = lazy(() => import('./HardwareViewer'));
const diagramSource = 'https://nssdc.gsfc.nasa.gov/image/spacecraft/apollo_lm_diagram.gif';
const relatedGroups = [
  {ids: ['eagle', 'falcon', 'alsep', 'lunar-rover'], reason: 'The Apollo missions show how astronauts landed, traveled, and set up experiments on the Moon.'},
  {ids: ['viking1', 'viking2', 'insight'], reason: 'These stationary Mars landers studied the planet from different landing sites.'},
  {ids: ['opportunity', 'ingenuity'], reason: 'These missions explored Mars using two kinds of mobility: driving and flying.'},
  {ids: ['dawn', 'near'], reason: 'Both spacecraft went into orbit around small rocky bodies to study their surfaces.'},
  {ids: ['kepler', 'spitzer'], reason: 'Both space telescopes observed planets outside our solar system using different kinds of light measurements.'},
  {ids: ['pioneer', 'galileo'], reason: 'Pioneer 10 flew past Jupiter. Galileo returned to study the planet from orbit.'},
  {ids: ['magellan', 'mgs'], reason: 'These orbiters mapped the surfaces of Venus and Mars with different instruments.'},
];

const missionTerms = [
  ['Orbiter', 'A spacecraft that travels repeatedly around a world to study it.'],
  ['Lander', 'A spacecraft designed to touch down and work on the surface.'],
  ['Rover', 'A vehicle that moves across the surface to explore different sites.'],
  ['Descent stage', 'The part of a lander that carries the engine and equipment used to touch down.'],
  ['Spectrometer', 'An instrument that separates a signal into parts, such as different wavelengths of light, to help identify materials.'],
  ['Sol', 'A day on Mars. It lasts about 24 hours and 39 minutes.'],
  ['Flyby', 'A close pass by a world as the spacecraft continues along its path.'],
  ['Solar orbit', 'A path around the Sun. Earth and some spacecraft follow solar orbits.'],
  ['Heliocentric orbit', 'Another name for a solar orbit. Heliocentric means centered on the Sun.'],
  ['Mission relay', 'A spacecraft that receives a signal from another craft and passes it along. A Mars orbiter can relay a lander’s measurements to Earth.'],
];

class ModelBoundary extends Component {
  state = {failed:false};
  static getDerivedStateFromError() { return {failed:true}; }
  render() { return this.state.failed ? <div className="loading"><div><p role="status">The interactive viewer is unavailable.</p><button className="primary" onClick={this.props.onFallback}>View the archive image</button></div></div> : this.props.children; }
}

function MissionVisual({story}) {
  const [mode,setMode] = useState('photo');
  const [action,setAction] = useState(0);
  const photoButton = useRef(null);
  const modelButton = useRef(null);
  const metadata = modelCatalog[story.id];
  const isDiagram = mode === 'diagram';
  function showPhoto() {
    setMode('photo');
    photoButton.current?.focus({preventScroll:true});
  }
  function openModel() {
    setMode('model');
    modelButton.current?.focus({preventScroll:true});
  }
  return <div className="mission-visual" id="spacecraft" tabIndex="-1">
    <div className="exhibit-bar" aria-label="Spacecraft view">
      <button ref={photoButton} aria-pressed={mode==='photo'} onClick={showPhoto}>Archive image</button>
      <button ref={modelButton} aria-pressed={mode==='model'} onClick={openModel}><Icon name="cube" size={16}/> Explore in 3D</button>
      {story.diagram && <button aria-pressed={mode==='diagram'} onClick={()=>setMode('diagram')}>NASA diagram</button>}
    </div>
    <div className="mission-stage">
      {mode==='model' ? <ModelBoundary onFallback={showPhoto}><Suspense fallback={<div className="loading" role="status">Preparing the interactive viewer…</div>}><HardwareViewer id={story.id} world={story.world} asset={metadata.asset} selectedPart={-1} action={action} onFallback={showPhoto}/></Suspense></ModelBoundary>
        : <><MissionImage src={isDiagram?'/apollo-lm-diagram.gif':story.image} alt={isDiagram?'NASA diagram showing the lunar module cabin, landing gear, antennas and rover bay':story.alt} source={isDiagram ? diagramSource : story.source} width="800" height="550" decoding="async" className={isDiagram?'technical-image':''}/>{mode==='photo' && <button className="model-launch" onClick={openModel}><span className="model-launch-icon"><Icon name="cube" size={24}/></span><span>Explore the spacecraft in 3D<small>{metadata.sizeLabel} · loads when opened</small></span><Icon name="arrow"/></button>}</>}
    </div>
    <div className="visual-caption">
      {mode==='model' ? <><a href={metadata.source} target="_blank" rel="noreferrer">{metadata.label} ↗</a><button onClick={()=>setAction(n=>n+1)}>{story.id==='ingenuity'?'Replay hover':story.id==='lunar-rover'?'Roll the rover wheels':'Rotate spacecraft'} <Icon name="arrow" size={14}/></button></> : <a href={isDiagram?diagramSource:story.source} target="_blank" rel="noreferrer">{isDiagram?'NASA · Lunar module diagram':story.credit} ↗</a>}
    </div>
    <p className="model-note">{metadata.note}</p>
    {mode === 'model' && <p className="viewer-instructions">Drag to rotate. Scroll or pinch to zoom. You can also use the on-screen controls or focus the model and press the left and right arrow keys to rotate, and + or − to zoom.</p>}
  </div>;
}

function MissionCheck({story,completed,onComplete}) {
  const [answer,setAnswer] = useState(null);
  return <details className="mission-check"><summary>Test your mission knowledge <span>{completed?'Completed ✓':'One quick question'}</span></summary><div><p>Choose an answer to get feedback. You can try again.</p><h3>{story.prompt}</h3><div className="answers">{story.answers.map((text,i)=><button key={text} aria-pressed={answer===i} className={answer===i?(i===story.correct?'correct':'incorrect'):''} onClick={()=>{setAnswer(i);if(i===story.correct)onComplete(story.id);}}>{text}</button>)}</div><p className="feedback" aria-live="polite">{answer===story.correct?story.explanation:answer!==null?'Not quite. Look back at the mission story and try again.':''}</p></div></details>;
}

export default function MissionPage({story,completed,onComplete}) {
  const details = missionDetails[story.id];
  const title = useRef(null);
  const page = useRef(null);
  useEffect(()=>{
    const section = new URLSearchParams(window.location.hash.split('?')[1]).get('section');
    const target = section && document.getElementById(section);
    if (target && page.current.contains(target) && target.hasAttribute('tabindex')) {
      scrollPageTo(target, {immediate:true});
      target.focus({preventScroll:true});
    }
    else title.current?.focus({preventScroll:true});
  },[]);
  useEffect(() => setupScrollReveal(page.current), [story.id]);
  function jump(event, id) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.currentTarget.hash !== window.location.hash) return;
    event.preventDefault();
    const section = document.getElementById(id);
    scrollPageTo(section);
    section?.focus({preventScroll:true});
  }
  const sources = [...(details.sources||[]),...story.links,...(story.record?[['NASA mission record',story.record]]:[])].filter((item,index,array)=>array.findIndex(other=>other[1]===item[1])===index);
  const next = stories[(stories.findIndex(s=>s.id===story.id)+1)%stories.length];
  const group = relatedGroups.find(({ids}) => ids.includes(story.id));
  const related = group ? stories.filter(candidate => candidate.id !== story.id && group.ids.includes(candidate.id)) : [];
  const onMap = surfaceSites.some(site => site.missions.includes(story.id));
  return <main ref={page} id="main-content" className={'mission-page page-shell ' + story.world.toLowerCase()}>
    <Breadcrumbs current={story.name}/>
    <header className="mission-intro">
      <div className="mission-heading"><p className="kicker ink">{story.world} / {story.mission}</p><h1 ref={title} tabIndex="-1">{story.name}</h1><p className="mission-deck">{story.title}.</p><p className="mission-summary">{story.blurb}</p><span className="mission-status"><span/>{story.status}</span>
        <nav className="archive-links mission-explore" aria-label="Explore this mission">
          <a className="text-link" href={'#/mission/' + story.id + '?section=overview'} onClick={event=>jump(event,'overview')}>Read full story <Icon name="arrow" size={17}/></a>
          <a className="text-link" href={'#/mission/' + story.id + '?section=audio'} onClick={event=>jump(event,'audio')}>Listen to the story <Icon name="arrow" size={17}/></a>
          <a className="text-link" href={'#/map?mission=' + story.id}>{onMap ? 'View on map' : 'Find in map list'} <Icon name="arrow" size={17}/></a>
          <a className="text-link" href={'#/timeline?mission=' + story.id}>View in timeline <Icon name="arrow" size={17}/></a>
        </nav>
      </div>
      <MissionVisual story={story}/>
    </header>
    <dl className="mission-facts">{[['Mission type',details.type],['Launch',details.launch],['Destination',story.world],['Mission span',details.duration]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <div className="mission-layout"><nav className="mission-nav" aria-label="On this page"><p>IN THIS STORY</p>{[['overview','Overview'],['audio','Listen to the story'],['discovery','The discoveries'],['evidence','Evidence trail'],['hardware','The hardware'],['timeline','Mission timeline'],['comparison','Planned vs. actual'],['legacy','What remains'],['sources','Explore the sources']].map(([id,label])=><a key={id} href={'#/mission/'+story.id+'?section='+id} onClick={event=>jump(event,id)}>{label}<span>↗</span></a>)}</nav>
      <article className="mission-article">
        <section id="overview" tabIndex="-1"><p className="kicker ink">01 / THE MISSION</p><h2>A closer look.</h2>{details.overview.map(p=><p key={p}>{p}</p>)}
          <details className="mission-glossary"><summary>Mission glossary</summary>
            <dl>{missionTerms.map(([term, definition]) => <div key={term}><dt>{term}</dt><dd>{definition}</dd></div>)}</dl>
          </details>
        </section>
        <MissionAudio story={story}/>
        <section id="discovery" tabIndex="-1"><p className="kicker ink">02 / THE SCIENCE</p><h2>What did we learn?</h2>{details.sections.map(section=><div className="science-section" key={section.title}><h3>{section.title}</h3>{section.paragraphs.map(p=><p key={p}>{p}</p>)}</div>)}</section>
        <MissionEvidence missionId={story.id}/>
        <section id="hardware" tabIndex="-1"><p className="kicker ink">03 / THE ENGINEERING</p><h2>Built to ask questions.</h2><p>Explore the hardware that made this mission possible. Select a component to learn what it did.</p><div className="instrument-list">{story.parts.map(([name,description],index)=><details key={name}><summary><span className="instrument-number">0{index+1}</span>{name}<span className="expand-mark">+</span></summary><p>{description}</p></details>)}</div><a className="text-link" href={'#/mission/'+story.id+'?section=spacecraft'} onClick={event=>jump(event,'spacecraft')}>Return to the spacecraft viewer <Icon name="arrow"/></a></section>
        <section id="timeline" tabIndex="-1"><p className="kicker ink">04 / THE JOURNEY</p><h2>A mission in moments.</h2><ol className="timeline">{details.timeline.map(([date,event])=><li key={date+event}><span>{date}</span><p>{event}</p></li>)}</ol></section>
        <MissionComparison missionId={story.id} actualSource={details.sources[0]}/>
        <section id="legacy" tabIndex="-1"><p className="kicker ink">05 / THE LEGACY</p><h2>{story.chapters[2][0]}</h2><p>{story.chapters[2][1]}</p><div className="legacy-note"><span>{locationLabel(story.id)}</span><strong>{story.site}</strong><p>{story.status}</p></div><MissionCheck {...{story,completed,onComplete}}/></section>
        <section id="sources" tabIndex="-1" className="mission-sources"><p className="kicker ink">KEEP EXPLORING</p><h2>From the mission records.</h2><p>This story draws on NASA mission histories, science results, and instrument records. Follow the original sources for deeper reading.</p><ul>{sources.map(([label,url])=><li key={url}><a href={url} target="_blank" rel="noreferrer">{label}<span>↗</span></a></li>)}</ul></section>
      </article>
    </div>
    {related.length > 0 && <nav className="mission-related" aria-labelledby="related-heading">
      <h2 id="related-heading">Explore related missions</h2>
      <p>{group.reason}</p>
      <div className="archive-links">{related.map(candidate =>
        <a key={candidate.id} className="text-link" href={'#/mission/' + candidate.id}>{candidate.name} <Icon name="arrow" size={17}/></a>
      )}</div>
    </nav>}
    <div className="mission-next"><a className="text-link" href="#/archive">← All missions</a><a href={'#/mission/'+next.id}><span>Next story</span><strong>{next.name} <Icon name="arrow"/></strong></a></div>
  </main>;
}
