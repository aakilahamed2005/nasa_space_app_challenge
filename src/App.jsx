import React, {useEffect, useRef, useState, lazy, Suspense} from 'react';
import {stories} from './stories';
import Icon from './Icon';
import {setupSmoothScrolling, scrollPageTo} from './smoothScroll';

const MissionPage = lazy(() => import('./MissionPage'));
<<<<<<< Updated upstream
const featuredIds = ['eagle', 'opportunity', 'dawn', 'spitzer'];
=======
const MissionMap = lazy(() => import('./MissionMap'));
const featuredIds = ['eagle', 'opportunity', 'dawn', 'kepler'];
>>>>>>> Stashed changes
const initialProgress = () => {
  try { const value = JSON.parse(localStorage.getItem('offworld-completed') || '[]'); return Array.isArray(value) ? value.filter(id => stories.some(s => s.id === id)) : []; }
  catch { return []; }
};
const readRoute = () => {
  const hash = window.location.hash.slice(1);
  if (hash === 'archive') return {path:'/archive',section:null};
  if (hash === 'about') return {path:'/',section:'about'};
  const [path, query = ''] = (hash || '/').split('?');
  return {path, section:new URLSearchParams(query).get('section')};
};

function CursorTracker() {
  const dot = useRef(null);
  useEffect(() => {
    const preference = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    let point = {x:0,y:0};
    const hide = () => { if(dot.current) dot.current.style.opacity = '0'; };
    const draw = () => {
      frame = 0;
      if (!dot.current || !preference.matches) return hide();
      dot.current.style.transform = `translate3d(${point.x}px,${point.y}px,0)`;
      dot.current.style.opacity = '1';
    };
    const move = event => {
      if (event.pointerType !== 'mouse' || !preference.matches) return hide();
      point = {x:event.clientX,y:event.clientY};
      if (!frame) frame = requestAnimationFrame(draw);
    };
    window.addEventListener('pointermove', move, {passive:true});
    document.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    preference.addEventListener('change', hide);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('pointermove',move); document.removeEventListener('pointerleave',hide); window.removeEventListener('blur',hide); preference.removeEventListener('change',hide); };
  }, []);
  return <div className="cursor-tracker" ref={dot} aria-hidden="true"><span/></div>;
}

function Header({path}) {
  return <header className="site-header">
    <a className="logo" href="#/" aria-label="Left on Another World home">LEFT ON<br/>ANOTHER WORLD</a>
    <nav aria-label="Main navigation">
      <a href="#/" aria-current={path === '/' ? 'page' : undefined}>Home</a>
      <a href="#/archive" aria-current={path === '/archive' ? 'page' : undefined}>Explore stories</a>
      <a href="#/map" aria-current={path === '/map' ? 'page' : undefined}>Map</a>
      <a href="#/?section=about">About</a>
    </nav>
  </header>;
}

export function StoryCards({items, completed}) {
  return <div className="story-cards">{items.map(story => <article className={'card ' + story.world.toLowerCase()} key={story.id}>
    <a href={'#/mission/' + story.id} className="card-open" aria-label={'Explore ' + story.name}>
      <div className="card-image"><img src={story.image} alt={story.alt} loading="lazy" decoding="async" width="480" height="300"/><span className="world-tag">{story.world}</span>{completed.includes(story.id) && <span className="complete-tag" aria-label="Mission check complete"><Icon name="check" size={16}/></span>}</div>
      <div className="card-copy"><p className="card-mission">{story.mission} <span>·</span> {story.year}</p><h3>{story.name}</h3><p>{story.blurb}</p><span className="card-cta">Explore mission <Icon name="arrow" size={19}/></span></div>
    </a>
  </article>)}</div>;
}

function Home({completed}) {
  const hero = useRef(null);
  useEffect(() => {
    const node = hero.current;
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const update = () => {
      frame = 0;
      const {top,height} = node.getBoundingClientRect();
      node.style.setProperty('--parallax-offset', `${preference.matches ? 0 : Math.min(Math.max(-top,0),height)*.2}px`);
    };
    const schedule = () => { if (!frame) frame=requestAnimationFrame(update); };
    update(); window.addEventListener('scroll',schedule,{passive:true}); window.addEventListener('resize',schedule); preference.addEventListener('change',schedule);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll',schedule); window.removeEventListener('resize',schedule); preference.removeEventListener('change',schedule); };
  }, []);
  return <main id="main-content" className="home-page">
    <section className="hero" ref={hero} aria-labelledby="hero-title">
      <div className="hero-image" role="img" aria-label="NASA artist's concept of a Mars Exploration Rover on rocky Mars terrain"/>
      <div className="hero-content"><p className="kicker"><span/> THE OFF-WORLD ARCHIVE</p>
        <h1 id="hero-title" tabIndex="-1">Left on<br/>another <em>world.</em></h1>
        <p className="lead">Their wheels stopped. Their science kept going. Meet the real machines we sent to the Moon, Mars, and beyond.</p>
        <a className="primary" href="#/archive">Explore the archive <Icon name="arrow"/></a>
      </div>
      <a className="hero-caption" href="https://www.jpl.nasa.gov/images/pia04413-artists-concept-of-rover-on-mars/" target="_blank" rel="noreferrer">Mars Exploration Rover · NASA/JPL/Cornell University</a>
    </section>
    <div className="landing-grid">
      <section className="catalog featured" aria-labelledby="featured-title">
        <div className="catalog-head"><div><p className="kicker ink">A FEW PLACES TO BEGIN</p><h2 id="featured-title">Small machines.<br/>Giant stories.</h2><p>Four journeys into the science we left behind.</p></div><a className="text-link" href="#/archive">Show all {stories.length} stories <Icon name="arrow"/></a></div>
        <StoryCards items={featuredIds.map(id => stories.find(s => s.id === id))} completed={completed}/>
      </section>
      <section className="about" id="about" tabIndex="-1"><div><p className="kicker ink">THE STORIES LIVE ON</p><h2>More than abandoned hardware.</h2><p>Every machine has a story: the question it asked, the engineering that made it possible, and the discoveries that outlasted its mission.</p><p>Explore the spacecraft in 3D, follow their journeys, and connect the evidence to what we know about our solar system.</p><a className="text-link" href="#/archive">Find your next mission <Icon name="arrow"/></a></div></section>
    </div>
  </main>;
}

function Archive({completed, filter, setFilter, search, setSearch}) {
  const searchTerm = search.trim().toLowerCase();
  const visible = stories.filter(s => (filter === 'All' || s.world === filter || (filter === 'Beyond' && !['Moon','Mars'].includes(s.world))) && [s.name,s.mission,s.site,s.world].join(' ').toLowerCase().includes(searchTerm));
  return <main id="main-content" className="archive-page page-shell">
    <a className="breadcrumb" href="#/">Home /</a>
<<<<<<< Updated upstream
    <div className="page-intro"><p className="kicker ink">MOON, MARS &amp; BEYOND</p><h1 tabIndex="-1">The archive.</h1><p>Seventeen machines. Decades of discovery. Choose a mission and explore the science behind it.</p></div>
=======
    <div className="page-intro"><p className="kicker ink">MOON, MARS &amp; BEYOND</p><h1 tabIndex="-1">The archive.</h1><p>{stories.length} stories based on the challenge’s supplied NASA resources and NSSDCA records. Choose a mission to explore its history and sources.</p><a className="text-link" href="#/map">Explore the mission map <Icon name="arrow" size={17}/></a></div>
>>>>>>> Stashed changes
    <section aria-label="Mission archive">
      <div className="archive-tools"><div className="filters" aria-label="Filter by world">{[['All','All worlds'],['Moon','Moon'],['Mars','Mars'],['Beyond','Beyond']].map(([value,label]) => <button key={value} aria-pressed={filter===value} onClick={() => setFilter(value)}>{label}</button>)}</div>
        <div className="catalog-search"><label htmlFor="search">Find a mission</label><input id="search" type="search" value={search} placeholder="Apollo, Mars, Kepler…" onChange={e=>setSearch(e.target.value)}/></div></div>
      <p className="result-count" role="status">{visible.length} {visible.length===1?'story':'stories'} to explore</p>
      {visible.length ? <StoryCards items={visible} completed={completed}/> : <div className="no-results"><h2>No missions found.</h2><p>Try a different name or explore all worlds.</p><button className="outline" onClick={()=>{setSearch('');setFilter('All');}}>Clear filters</button></div>}
    </section>
  </main>;
}

function Footer() {
  return <footer>
    <a className="challenge-logo" href="https://www.spaceappschallenge.org/" target="_blank" rel="noreferrer"><img src="/space-apps-logo.png" loading="lazy" width="440" height="170" alt="NASA Space Apps Challenge"/></a>
    <p className="challenge-credit">Created for the <strong>NASA Space Apps Challenge</strong>.<br/><span>Abandoned but not Forgotten: Storytelling about NASA’s Discarded Equipment on the Moon and Mars</span></p>
    <p>Developed by <strong>Aakil Ahamed</strong> and <strong>Hafeel Faleel</strong></p>
    <a className="footer-back" href="#/archive">Explore the archive ↑</a>
  </footer>;
}

export default function App() {
  useEffect(setupSmoothScrolling, []);
  const [route,setRoute] = useState(readRoute);
  const [completed,setCompleted] = useState(initialProgress);
  const [filter,setFilter] = useState('All');
  const [search,setSearch] = useState('');
  const story = route.path.startsWith('/mission/') ? stories.find(s => s.id===route.path.slice(9)) : null;
  useEffect(() => { const change=()=>setRoute(readRoute()); window.addEventListener('hashchange',change); return ()=>window.removeEventListener('hashchange',change); }, []);
  useEffect(() => {
    const page = story?.name ?? {'/archive': 'The archive', '/map': 'Mission map'}[route.path];
    document.title = page ? page + ' · Left on Another World' : 'Left on Another World';
    if (!route.section) { scrollPageTo(0, {immediate:true}); document.querySelector('main h1')?.focus({preventScroll:true}); }
    else scrollPageTo(document.getElementById(route.section));
  }, [route.path,route.section,story]);
  const markComplete = id => setCompleted(previous => {
    if(previous.includes(id)) return previous;
    const next=[...previous,id]; try{localStorage.setItem('offworld-completed',JSON.stringify(next));}catch{}
    return next;
  });
  const skip = e => { e.preventDefault(); const target=document.querySelector('main h1'); target?.focus(); };
  return <><a className="skip" href="#main-content" onClick={skip}>Skip to content</a><Header path={route.path}/>
    {route.path==='/' ? <Home completed={completed}/> : route.path==='/archive' ? <Archive {...{completed,filter,setFilter,search,setSearch}}/>
      : route.path==='/map' ? <Suspense fallback={<main id="main-content" className="page-shell"><h1 tabIndex="-1">Mission map.</h1><p role="status">Opening map…</p></main>}><MissionMap/></Suspense>
      : story ? <Suspense fallback={<main id="main-content" className="page-shell"><h1 tabIndex="-1">{story.name}</h1><p role="status">Opening mission…</p></main>}><MissionPage key={story.id} story={story} completed={completed.includes(story.id)} onComplete={markComplete}/></Suspense> : <main id="main-content" className="page-shell"><h1 tabIndex="-1">Mission not found.</h1><a className="primary" href="#/archive">Return to the archive</a></main>}
    <Footer/><CursorTracker/>
  </>;
}

