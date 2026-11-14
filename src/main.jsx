import React, {useEffect, useLayoutEffect, useRef, useState, lazy, Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import {animate, stagger} from 'animejs';
import {stories} from './stories';
import {modelCredit} from './addedStories';
import './styles.css';

const HardwareViewer = lazy(() => import('./HardwareViewer'));
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Icon({name, size = 20}) {
  const paths = {
    arrow: 'M4 12h15m-6-6 6 6-6 6',
    down: 'M12 4v15m-6-6 6 6 6-6',
    close: 'm6 6 12 12M18 6 6 18',
    globe: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0m0 0h18M12 3c2.5 2.7 3.5 5.7 3.5 9s-1 6.3-3.5 9c-2.5-2.7-3.5-5.7-3.5-9S9.5 5.7 12 3Z',
    moon: 'M19.8 15.1A8.4 8.4 0 0 1 8.9 4.2a8.3 8.3 0 1 0 10.9 10.9Z',
    mars: 'M8.5 4.1a8.5 8.5 0 1 0 7 15.8 8.5 8.5 0 0 0-7-15.8Zm-3 9.2c4.7 1 8.7.7 13.7-2.5M8.7 7.3h.1m7 9h.1',
    star: 'M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z',
    cube: 'm12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5m8 4.5v9',
    check: 'm5 12 4 4L19 6'
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}

function Story({story, onClose, onComplete}) {
  const dialog = useRef(null);
  const chapterPanel = useRef(null);
  const title = useRef(null);
  const shouldFocusChapter = useRef(false);
  const [chapter, setChapter] = useState(0);
  const [part, setPart] = useState(0);
  const [answer, setAnswer] = useState(null);
  const [action, setAction] = useState(0);
  const [exhibit, setExhibit] = useState('model');
  useEffect(() => {
    const node = dialog.current;
    const opener = document.activeElement;
    node.showModal();
    document.body.classList.add('story-open');
    title.current.focus();
    return () => {
      node.close();
      document.body.classList.remove('story-open');
      opener?.focus();
    };
  }, []);
  useEffect(() => {
    if (reduceMotion() || !chapterPanel.current) return;
    const motion = animate(chapterPanel.current, {opacity: [0.25, 1], translateY: [8, 0], duration: 300, ease: 'outQuad'});
    return () => motion.revert();
  }, [chapter]);
  useLayoutEffect(() => {
    if (!shouldFocusChapter.current) return;
    shouldFocusChapter.current = false;
    chapterPanel.current.querySelector('h3')?.focus({preventScroll:true});
  }, [chapter]);
  const changeChapter = (next) => {
    if (next === chapter) return;
    shouldFocusChapter.current = true;
    setChapter(next);
  };
  return <dialog ref={dialog} className={'story-dialog ' + story.world.toLowerCase()} aria-labelledby="story-title" onCancel={event => {event.preventDefault();onClose();}}
    onClick={event => {if (event.target === event.currentTarget) onClose();}}>
    <article className="story-sheet">
      <div className="story-top"><p>{story.world} / {story.mission} / {story.year}</p><button className="close-button" aria-label="Close story" onClick={onClose}><Icon name="close"/></button></div>
      <div className="dialog-title"><h2 id="story-title" ref={title} tabIndex="-1">{story.title}</h2><p>{story.name} <span>·</span> {story.site}</p></div>
      <div className="story-grid">
        <div className="exhibit">
          <div className="exhibit-bar">
            <button aria-pressed={exhibit === 'model'} onClick={() => setExhibit('model')}><Icon name="cube" size={16}/> 3D hardware</button>
            <button aria-pressed={exhibit === 'photo'} onClick={() => setExhibit('photo')}>Archive image</button>
            {story.diagram && <button aria-pressed={exhibit === 'diagram'} onClick={() => setExhibit('diagram')}>NASA diagram</button>}
          </div>
          {exhibit === 'model' ? <><div className="model-wrap"><Suspense fallback={<p className="loading">Loading hardware model…</p>}><HardwareViewer id={story.id} world={story.world} action={action} selectedPart={part} asset={story.model} onFallback={() => setExhibit('photo')}/></Suspense></div>
          <div className="exhibit-note"><span>{story.model ? <a href={modelCredit(story.model)} target="_blank" rel="noreferrer">{story.model === 'apollo' ? 'NASA lunar module model' : 'NASA 3D model'} ↗</a> : 'Illustrated reconstruction'} · drag to orbit</span><button onClick={() => setAction(n => n + 1)}>{story.demo}<Icon name="arrow" size={15}/></button></div>
          <div className="parts" aria-label="Hardware parts">{story.parts.map(([name], i) => <button key={name} aria-pressed={part === i} onClick={() => setPart(i)}>{name}</button>)}</div>
          <p className="part-detail" aria-live="polite">{story.parts[part][1]}</p></> : exhibit === 'diagram' ? <figure className="archive-photo diagram"><img src="/apollo-lm-diagram.gif" alt="NASA Lunar Module drawing labeling the ladder, landing gear, cabin, antennas and rover bay"/><figcaption><a href="https://nssdc.gsfc.nasa.gov/image/spacecraft/apollo_lm_diagram.gif" target="_blank" rel="noreferrer">NASA NSSDCA lunar module diagram ↗</a></figcaption></figure> : <figure className="archive-photo"><img src={story.image} alt={story.alt}/><figcaption><a href={story.source} target="_blank" rel="noreferrer">{story.credit} ↗</a></figcaption></figure>}
        </div>
        <div className="story-copy">
          <nav className="chapter-nav" aria-label="Story chapters">{['The mission', 'The breakthrough', 'What remains', 'Mission check'].map((name, i) =>
            <button key={name} aria-current={chapter === i ? 'step' : undefined} onClick={() => changeChapter(i)}>{name}</button>)}</nav>
          <section className="chapter" ref={chapterPanel}>
            {chapter < 3 ? <><h3 tabIndex="-1">{story.chapters[chapter][0]}</h3><p>{story.chapters[chapter][1]}</p>{chapter === 2 && <div className="status">{story.status}</div>}</> :
              <><h3 tabIndex="-1">{story.prompt}</h3><div className="answers">{story.answers.map((text, i) => <button key={text} className={answer === i ? (i === story.correct ? 'correct' : 'incorrect') : ''} aria-pressed={answer === i} onClick={() => {setAnswer(i); if (i === story.correct) onComplete(story.id);}}>{text}</button>)}</div>
              <p className="feedback" aria-live="polite">{answer === story.correct ? story.explanation : answer !== null ? 'Try another answer. Look back at the story for a clue.' : ''}</p></>}
          </section>
          <div className="chapter-actions">{chapter > 0 && <button className="outline" onClick={() => changeChapter(chapter - 1)}>Back</button>}
            {chapter < 3 ? <button className="primary compact" onClick={() => changeChapter(chapter + 1)}>{chapter === 2 ? 'Try the mission check' : 'Next chapter'}<Icon name="arrow" size={17}/></button> :
              <button className="primary compact" onClick={onClose}>Back to the archive<Icon name="arrow" size={17}/></button>}</div>
          <div className="story-sources"><h4>Mission records</h4>{story.record && <a href={story.record} target="_blank" rel="noreferrer">NSSDCA record ↗</a>}{story.links.map(([label, href]) => <a href={href} key={href} target="_blank" rel="noreferrer">{label} ↗</a>)}</div>
        </div>
      </div>
    </article>
  </dialog>;
}

function initialProgress() {
  try {
    const value = JSON.parse(localStorage.getItem('offworld-completed') || '[]');
    return Array.isArray(value) ? stories.filter(s => value.includes(s.id)).map(s => s.id) : [];
  } catch { return []; }
}

function App() {
  const [filter, setFilter] = useState('All');
  const [openStory, setOpenStory] = useState(null);
  const [search, setSearch] = useState('');
  const [completed, setCompleted] = useState(initialProgress);
  const grid = useRef(null);
  const hero = useRef(null);
  const searchTerm = search.trim().toLowerCase();
  const visible = stories.filter(story => {
    const matchesWorld = filter === 'All' || story.world === filter ||
      (filter === 'Beyond' && !['Moon', 'Mars'].includes(story.world));
    const searchable = [story.name, story.mission, story.site, story.world].join(' ').toLowerCase();
    return matchesWorld && searchable.includes(searchTerm);
  });
  useEffect(() => {
    if (reduceMotion()) return;
    const motion = animate('.hero-content > *', {opacity:[0,1], translateY:[14,0], delay:stagger(65), duration:520, ease:'outQuad'});
    return () => motion.revert();
  }, []);
  useEffect(() => {
    const node = hero.current;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const update = () => {
      frame = 0;
      const {top, height} = node.getBoundingClientRect();
      const offset = preference.matches ? 0 : Math.min(Math.max(-top, 0), height) * 0.2;
      node.style.setProperty('--parallax-offset', `${offset}px`);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule);
    preference.addEventListener('change', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      preference.removeEventListener('change', schedule);
    };
  }, []);
  useEffect(() => {
    if (reduceMotion() || !grid.current.children.length) return;
    const motion = animate(grid.current.children, {opacity:[0.35,1], translateY:[10,0], delay:stagger(45), duration:280, ease:'outQuad'});
    return () => motion.revert();
  }, [filter, searchTerm]);
  const markComplete = (id) => {
    setCompleted(prev => {
      if (prev.includes(id)) return prev;
      const next = [...prev,id];
      try { localStorage.setItem('offworld-completed',JSON.stringify(next)); } catch { /* still available in memory */ }
      return next;
    });
  };
  return <>
    <a className="skip" href="#archive">Skip to stories</a>
    <header className="site-header"><a className="logo" href="#" aria-label="Left on Another World home"><span>LEFT ON<br/>ANOTHER WORLD</span></a>
      <nav aria-label="Main navigation"><a href="#archive">Explore stories</a><a href="#about">About</a></nav></header>
    <main>
      <section className="hero" ref={hero} aria-labelledby="hero-title">
        <div className="hero-image" role="img" aria-label="NASA artist's concept of a Mars Exploration Rover on rocky Mars terrain"></div>
        <div className="hero-content"><p className="kicker"><span></span> THE OFF-WORLD ARCHIVE</p>
          <h1 id="hero-title">Left on<br/>another <em>world.</em></h1>
          <p className="lead">Their wheels stopped. Their science kept going. Meet the real machines we sent to the Moon, Mars, and beyond.</p>
          <a className="primary" href="#archive">Explore the archive <Icon name="down" size={20}/></a>
        </div>
        <a className="hero-caption" href="https://www.jpl.nasa.gov/images/pia04413-artists-concept-of-rover-on-mars/" target="_blank" rel="noreferrer">Mars Exploration Rover · NASA/JPL/Cornell University</a>
      </section>
      <section className="catalog" id="archive" aria-labelledby="archive-title">
        <div className="catalog-head"><div><p className="kicker ink"><span></span> MOON, MARS &amp; BEYOND</p><h2 id="archive-title">Pick a machine.</h2><p>Open a story, try its hardware, and see what it helped us learn.</p></div>
          <div className="filters" aria-label="Filter by world">{[['All','globe','All worlds'],['Moon','moon','Moon'],['Mars','mars','Mars'],['Beyond','star','Beyond']].map(([name,icon,label]) => <button key={name} aria-pressed={filter === name} onClick={() => setFilter(name)}><Icon name={icon} size={17}/>{label}</button>)}</div></div>
        <div className="catalog-search"><label htmlFor="search">Find a spacecraft or instrument</label><input id="search" type="search" value={search} placeholder="Try Apollo 15, Mars, or Kepler" onChange={event => setSearch(event.target.value)}/><span role="status">{visible.length} {visible.length === 1 ? 'story' : 'stories'}</span></div>
        {!visible.length && <p className="no-results">Try another name or choose All worlds.</p>}
        <div className="story-cards" ref={grid}>{visible.map(story =>
          <article className={'card ' + story.world.toLowerCase()} key={story.id}>
            <button onClick={() => setOpenStory(story)} className="card-open" aria-label={'Open story: ' + story.title}>
              <div className="card-image"><img src={story.image} alt={story.alt} loading="lazy" width="480" height="300"/><span className="world-tag"><Icon name={['Moon','Mars'].includes(story.world) ? story.world.toLowerCase() : 'star'} size={15}/>{story.world}</span>{completed.includes(story.id) && <span className="complete-tag" aria-label="Mission check complete"><Icon name="check" size={16}/></span>}</div>
              <div className="card-copy"><p className="card-mission">{story.mission} <span>·</span> {story.year}</p><h3>{story.name}</h3><p>{story.blurb}</p><span className="card-cta">Open story <Icon name="arrow" size={19}/></span></div>
            </button>
          </article>
        )}</div>
      </section>
      <section className="about" id="about"><div><p className="kicker ink">THE STORIES LIVE ON</p><h2>About the archive</h2><p>Explore {stories.length} stories grounded in NASA’s mission records. Open any story for image and model credits.</p><a href="https://nssdc.gsfc.nasa.gov/nmc/spacecraft/" target="_blank" rel="noreferrer">NASA spacecraft catalog ↗</a></div></section>
    </main>
    <footer>
      <a className="challenge-logo" href="https://www.spaceappschallenge.org/" target="_blank" rel="noreferrer"><img src="/space-apps-logo.png" width="440" height="170" alt="NASA Space Apps Challenge"/></a>
      <p className="challenge-credit">Created for the <strong>NASA Space Apps Challenge</strong>.<br/><span>Abandoned but not Forgotten: Storytelling about NASA’s Discarded Equipment on the Moon and Mars</span></p>
      <p>Developed by <strong>Aakil Ahamed</strong> and <strong>Hafeel Faleel</strong></p>
      <a className="footer-back" href="#archive">Back to the archive ↑</a>
    </footer>
    {openStory && <Story key={openStory.id} story={openStory} onComplete={markComplete} onClose={() => setOpenStory(null)}/>}
  </>;
}

createRoot(document.getElementById('root')).render(<App/>);


