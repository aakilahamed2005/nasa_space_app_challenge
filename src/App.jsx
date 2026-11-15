import React, {Component, useEffect, useRef, useState, lazy, Suspense} from 'react';
import {stories} from './stories';
import Icon from './Icon';
import Breadcrumbs from './Breadcrumbs';
import MissionImage from './MissionImage';
import {setupSmoothScrolling, scrollPageTo} from './smoothScroll';
import {DestinationFilters, matchesDestination} from './DestinationFilters';
import {explorerHref, rememberExplorerLocation} from './explorerLocation';
import {activeHero} from './heroConfig';
import OrbitalHero from './OrbitalHero';
import './hero.css';

const MissionPage = lazy(() => import('./MissionPage'));
const MissionMap = lazy(() => import('./MissionMap'));
const ArchiveTimeline = lazy(() => import('./ArchiveTimeline'));
const WhatRemains = lazy(() => import('./WhatRemains'));
const ExploreActivities = lazy(() => import('./ExploreActivities'));
const Simulator = lazy(() => import('./Simulator'));
const activityChoices = [
  {path: '/scale', title: 'Spacecraft scale comparison', icon: 'ruler', description: 'See how six spacecraft measure up.'},
  {path: '/builder', title: 'Mission builder', icon: 'missionBuilder', description: 'Design a mission to answer a science question.'},
  {path: '/classroom', title: 'Classroom mode', icon: 'classroom', description: 'Find printable activities with teacher notes.'},
];
const featuredIds = ['eagle', 'opportunity', 'dawn', 'spitzer'];
const exploreChoices = [
  {title: 'Explore by story', description: `Browse all ${stories.length} spacecraft stories.`, href: '#/archive', icon: 'book'},
  {title: 'Explore by place', description: 'Find landing sites on the Moon and Mars.', href: '#/map', icon: 'pin'},
  {title: 'Explore by time', description: 'Follow launches, landings, and discoveries on the mission timeline.', href: '#/timeline', icon: 'timeline'},
];
const initialProgress = () => {
  try { const value = JSON.parse(localStorage.getItem('offworld-completed') || '[]'); return Array.isArray(value) ? value.filter(id => stories.some(s => s.id === id)) : []; }
  catch { return []; }
};
const readRoute = () => {
  const hash = window.location.hash.slice(1);
  if (hash === 'archive') return {path:'/archive',section:null,params:new URLSearchParams()};
  if (hash === 'about') return {path:'/',section:'about',params:new URLSearchParams()};
  const [path, query = ''] = (hash || '/').split('?');
  const params = new URLSearchParams(query);
  return {path, section:params.get('section'), params};
};

class PageBoundary extends Component {
  state = {failed: false};
  static getDerivedStateFromError() { return {failed: true}; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <main id="main-content" className="page-shell">
      <h1 tabIndex="-1" ref={heading => heading?.focus()}>This page couldn’t load.</h1>
      <p>Reload to try again, or choose a story from the archive.</p>
      <div className="archive-links">
        <button className="outline" type="button" onClick={() => window.location.reload()}>Reload page</button>
        <a className="text-link" href="#/archive">Return to the archive</a>
      </div>
    </main>;
  }
}

function OpeningPage({title}) {
  return <main id="main-content" className="page-shell">
    <h1 tabIndex="-1">{title}</h1>
    <p role="status">Opening this page…</p>
    <a className="text-link" href="#/archive">Return to the archive</a>
  </main>;
}

function CursorTracker() {
  const dot = useRef(null);
  useEffect(() => {
    const preference = matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
    let frame = 0, previousTime = 0, visible = false;
    let point = {x:0,y:0}, target = {x:0,y:0};
    const hide = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
      visible = false;
      if (dot.current) dot.current.style.opacity = '0';
    };
    const draw = time => {
      frame = 0;
      if (!dot.current || !preference.matches) return hide();
      // Time-based easing keeps the same soft trail at different refresh rates.
      const elapsed = previousTime ? Math.min(time - previousTime, 64) : 1000 / 60;
      const follow = 1 - Math.exp(-elapsed / 60);
      previousTime = time;
      point.x += (target.x - point.x) * follow;
      point.y += (target.y - point.y) * follow;
      const settled = Math.hypot(target.x - point.x, target.y - point.y) < 0.1;
      if (settled) point = {...target};
      dot.current.style.transform = `translate3d(${point.x}px,${point.y}px,0)`;
      dot.current.style.opacity = '1';
      if (!settled) frame = requestAnimationFrame(draw);
      else previousTime = 0;
    };
    const move = event => {
      if (event.pointerType !== 'mouse' || !preference.matches) return hide();
      target = {x:event.clientX,y:event.clientY};
      if (!visible) { point = {...target}; visible = true; }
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

function Header({path, section}) {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  useEffect(() => { setOpen(false); }, [path, section]);
  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      if (event.key !== 'Escape' || !toggle.current?.getClientRects().length) return;
      setOpen(false);
      toggle.current.focus();
    }
    document.addEventListener('keydown', dismiss);
    return () => document.removeEventListener('keydown', dismiss);
  }, [open]);
  return <header className="site-header">
    <a className="logo" href="#/" aria-label="Left on Another World home">LEFT ON<br/>ANOTHER WORLD</a>
    <button ref={toggle} className="site-menu-toggle" type="button" aria-expanded={open}
      aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
      aria-controls="main-navigation" onClick={() => setOpen(!open)}>
      <span className="menu-lines" aria-hidden="true"><span/><span/><span/></span>
    </button>
    <nav id="main-navigation" aria-label="Main navigation" data-open={open}>
      {[['About', '/?section=about'], ['Activities', '/activities'], ['Simulator', '/simulator'], ['Stories', '/archive'], ['Map', '/map'], ['Timeline', '/timeline'], ['What remains?', '/remains']].map(([label, url]) =>
        <a key={url} href={'#' + url} aria-current={url === path ? 'page' :
          url === path + '?section=' + section ? 'location' : undefined}
          onClick={event => {
            if (open && event.currentTarget.hash === window.location.hash) toggle.current?.focus();
            setOpen(false);
          }}>{label}</a>)}
    </nav>
  </header>;
}

export function StoryCards({items, completed, heading: CardHeading = 'h3'}) {
  return <div className="story-cards">{items.map(story => <article className={'card ' + story.world.toLowerCase()} key={story.id}>
    <div className="card-image"><MissionImage key={story.image} src={story.image} alt={story.alt} loading="lazy" decoding="async" width="480" height="300"/><span className="world-tag">{story.world}</span>{completed.includes(story.id) && <span className="complete-tag"><Icon name="check" size={16}/><span className="visually-hidden">Mission check complete</span></span>}</div>
    <div className="card-copy">
      <p className="card-mission">{story.mission} <span>·</span> {story.year}</p>
      <CardHeading className="card-title"><a className="card-open" href={'#/mission/' + story.id}>{story.name}</a></CardHeading>
      <p>{story.blurb}</p>
      <span className="card-cta" aria-hidden="true">Read full story <Icon name="arrow" size={19}/></span>
    </div>
  </article>)}</div>;
}

function Home({completed}) {
  const hero = useRef(null);
  useEffect(() => {
    if (activeHero.scene === 'orbital') return;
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
    <section className="hero" data-scene={activeHero.scene} ref={hero} aria-labelledby="hero-title">
      {activeHero.scene === 'orbital' ? <OrbitalHero description={activeHero.description}/> :
        <div className="hero-image" role="img" aria-label={activeHero.description}/>}
      <div className="hero-content"><p className="kicker"><span/> THE OFF-WORLD ARCHIVE</p>
        <h1 id="hero-title" tabIndex="-1">Left on<br/>another <em>world.</em></h1>
        <p className="lead">Their wheels stopped. Their science kept going. Meet the real machines we sent to the Moon, Mars, and beyond.</p>
        <a className="primary" href="#/?section=explore">Choose how to explore <Icon name="down"/></a>
      </div>
      {activeHero.source && <a className="hero-caption" href={activeHero.source} target="_blank" rel="noreferrer">{activeHero.credit}</a>}
    </section>
    <div className="landing-grid">
      <section id="explore" className="explore-choices" aria-labelledby="explore-choices-title" tabIndex="-1">
        <h2 id="explore-choices-title">Choose how to explore</h2>
        <div className="explore-choice-grid">
          {exploreChoices.map(({title, description, href, icon}) =>
            <a key={href} className="explore-choice" href={href}>
              <Icon name={icon} size={24}/>
              <h3>{title} <Icon name="arrow" size={18}/></h3>
              <p>{description}</p>
            </a>
          )}
        </div>
        <a className="text-link" href="#/remains">See what remains <Icon name="arrow" size={17}/></a>
      </section>
      <section className="catalog featured" aria-labelledby="featured-title">
        <div className="catalog-head"><div><p className="kicker ink">A FEW PLACES TO BEGIN</p><h2 id="featured-title">Small machines.<br/>Giant stories.</h2><p>Four journeys into the science we left behind.</p></div><a className="text-link" href="#/archive">Show all {stories.length} stories <Icon name="arrow"/></a></div>
        <StoryCards items={featuredIds.map(id => stories.find(s => s.id === id))} completed={completed}/>
      </section>
      <section id="activities" className="activity-invitation" aria-labelledby="activities-title" tabIndex="-1">
        <div className="activity-invitation-inner">
          <div><p className="kicker ink">PUT YOUR CURIOSITY TO WORK</p><h2 id="activities-title">Learn by doing.</h2>
            <p>Compare spacecraft sizes, plan a science mission, or bring space exploration into the classroom.</p></div>
          <a className="primary" href="#/activities">Explore activities <Icon name="arrow"/></a>
        </div>
      </section>
      <section className="about" id="about" tabIndex="-1"><div><p className="kicker ink">THE STORIES LIVE ON</p><h2>More than abandoned hardware.</h2><p>Every machine has a story: the question it asked, the engineering that made it possible, and the discoveries that outlasted its mission.</p><p>Explore the spacecraft in 3D, follow their journeys, and connect the evidence to what we know about our solar system.</p><a className="text-link" href="#/archive">Find your next mission <Icon name="arrow"/></a></div></section>
    </div>
  </main>;
}

function ActivitiesHome() {
  return <main id="main-content" className="activities-page page-shell">
    <Breadcrumbs current="Activities" parent={null}/>
    <header className="page-intro"><p className="kicker ink">LEARN BY DOING</p><h1 tabIndex="-1">Activities.</h1>
      <p>Take a closer look at spacecraft, build a mission plan, or explore together in the classroom. Choose an activity to begin.</p></header>
    <div className="explore-choice-grid">
      {activityChoices.map(({path, title, description, icon}) =>
        <a key={path} className="explore-choice" href={'#' + path}>
          <Icon name={icon} size={28}/><h2>{title} <Icon name="arrow" size={18}/></h2><p>{description}</p>
        </a>)}
    </div>
    <div className="archive-links"><a className="text-link activities-back" href="#/simulator">Explore the Moon and Mars <Icon name="arrow" size={17}/></a>
    <a className="text-link activities-back" href="#/archive">Explore the spacecraft stories <Icon name="arrow" size={17}/></a></div>
  </main>;
}

function Archive({completed, initialFilter, initialSearch}) {
  const [filter, setFilter] = useState(() => ['Moon', 'Mars', 'Beyond'].includes(initialFilter) ? initialFilter : 'All');
  const [search, setSearch] = useState(initialSearch ?? '');
  function updateFilters(destination, query) {
    setFilter(destination);
    setSearch(query);
    rememberExplorerLocation(explorerHref('archive', {world: destination === 'All' ? '' : destination, q: query}));
  }
  const searchTerm = search.trim().toLowerCase();
  const visible = stories.filter(s => matchesDestination(s.world, filter) && [s.name,s.mission,s.site,s.world].join(' ').toLowerCase().includes(searchTerm));
  return <main id="main-content" className="archive-page page-shell">
    <Breadcrumbs/>
    <div className="page-intro">
      <p className="kicker ink">MOON, MARS &amp; BEYOND</p>
      <h1 tabIndex="-1">The archive.</h1>
      <p>Browse all {stories.length} spacecraft stories and explore the science behind each mission.</p>
      <nav className="archive-links archive-discovery-links" aria-label="Explore the archive by place or time">
        <a className="text-link" href="#/map">Mission map</a>
        <a className="text-link" href="#/timeline">Mission timeline</a>
        <a className="text-link" href="#/remains">What remains?</a>
      </nav>
    </div>
    <section aria-label="Mission archive">
      <div className="archive-tools"><DestinationFilters value={filter} onChange={destination => updateFilters(destination, search)}/>
        <div className="catalog-search"><label htmlFor="search">Find a mission</label><input id="search" type="search" value={search} placeholder="Apollo, Mars, Kepler…" onChange={event => updateFilters(filter, event.target.value)}/></div>
        <button className="filter-reset" type="button" onClick={() => updateFilters('All', '')}>Reset filters</button>
      </div>
      <p className="result-count" role="status">{visible.length} {visible.length===1?'story':'stories'} to explore</p>
      {visible.length ? <StoryCards items={visible} completed={completed} heading="h2"/> : <div className="no-results">
        <h2>No missions found</h2>
        <p>Try a spacecraft name like Eagle or choose another destination.</p>
        <button type="button" className="outline" onClick={() => {
          updateFilters('All', '');
          document.getElementById('search')?.focus();
        }}>Show all {stories.length} stories</button>
      </div>}
    </section>
  </main>;
}

function Footer() {
  return <footer>
    <a className="challenge-logo" href="https://www.spaceappschallenge.org/" target="_blank" rel="noreferrer"><img src="/space-apps-logo.png" loading="lazy" width="440" height="170" alt="NASA Space Apps Challenge"/></a>
    <p className="challenge-credit">Independent participant project for the <strong>NASA Space Apps Challenge</strong>.<br/><span>Abandoned but not Forgotten: Storytelling about NASA’s Discarded Equipment on the Moon and Mars</span></p>
    <p>Developed by <strong>Aakil Ahamed</strong> and <strong>Hafeel Faleel</strong></p>
    <a className="footer-back" href="#/archive">Explore the archive ↑</a>
  </footer>;
}

export default function App() {
  useEffect(setupSmoothScrolling, []);
  const [route,setRoute] = useState(() => ({...readRoute(), entry: 0}));
  const [completed,setCompleted] = useState(initialProgress);
  const missionId = route.params?.get('mission');
  const world = route.params?.get('world');
  const eventType = route.params?.get('event');
  const activityTitle = activityChoices.find(({path}) => path === route.path)?.title;
  const story = route.path.startsWith('/mission/') ? stories.find(s => s.id===route.path.slice(9)) : null;
  useEffect(() => {
    const change = () => {
      const next = readRoute();
      setRoute(previous => ({...next, entry: previous.entry + 1}));
    };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  useEffect(() => {
    const page = story?.name ?? activityTitle ?? {'/simulator': 'Moon & Mars simulator', '/activities': 'Activities', '/archive': 'The archive', '/map': 'Mission map', '/timeline': 'Mission timeline', '/remains': 'What remains?'}[route.path]
      ?? (route.path === '/' ? null : route.path.startsWith('/mission/') ? 'Mission not found' : 'Page not found');
    document.title = page ? page + ' · Left on Another World' : 'Left on Another World';
    const main = document.getElementById('main-content');
    const target = route.section && document.getElementById(route.section);
    if (target && main?.contains(target) && target.hasAttribute('tabindex')) {
      scrollPageTo(target);
      target.focus({preventScroll:true});
    } else {
      scrollPageTo(0, {immediate:true});
      if (route.entry || route.path !== '/') main?.querySelector('h1')?.focus({preventScroll:true});
    }
  }, [route.path,route.section,route.entry,story,activityTitle]);
  const markComplete = id => setCompleted(previous => {
    if(previous.includes(id)) return previous;
    const next=[...previous,id]; try{localStorage.setItem('offworld-completed',JSON.stringify(next));}catch{}
    return next;
  });
  const skip = e => { e.preventDefault(); const target=document.querySelector('main h1'); target?.focus(); };
  return <><a className="skip" href="#main-content" onClick={skip}>Skip to content</a><Header path={route.path} section={route.section}/>
    <PageBoundary key={route.path}>
    {route.path==='/' ? <Home completed={completed}/> : route.path==='/archive' ? <Archive key={route.entry} completed={completed} initialFilter={world} initialSearch={route.params.get('q')}/>
      : route.path==='/activities' ? <ActivitiesHome/>
      : route.path==='/simulator' ? <Suspense fallback={<OpeningPage title="Moon & Mars simulator."/>}><Simulator/></Suspense>
      : route.path==='/map' ? <Suspense fallback={<OpeningPage title="Mission map."/>}><MissionMap key={route.params.toString()} initialWorld={world} missionId={missionId} initialView={route.params.get('view')} initialSite={route.params.get('site')}/></Suspense>
      : route.path==='/timeline' ? <Suspense fallback={<OpeningPage title="Mission timeline."/>}><ArchiveTimeline key={JSON.stringify([missionId, world, eventType, route.params.get('q')])} missionId={missionId} initialDestination={world} initialCategory={eventType} initialSearch={route.params.get('q')}/></Suspense>
      : route.path==='/remains' ? <Suspense fallback={<OpeningPage title="What remains?"/>}><WhatRemains key={route.params.toString()} initialOutcome={route.params.get('outcome')} initialDestination={world}/></Suspense>
      : activityTitle ? <Suspense fallback={<OpeningPage title={activityTitle}/>}><ExploreActivities path={route.path} title={activityTitle}/></Suspense>
      : story ? <Suspense fallback={<OpeningPage title={story.name}/>}><MissionPage key={story.id} story={story} completed={completed.includes(story.id)} onComplete={markComplete}/></Suspense>
      : <main id="main-content" className="page-shell"><header className="page-intro">
        <h1 tabIndex="-1">{route.path.startsWith('/mission/') ? 'Mission not found.' : 'Page not found.'}</h1>
        <p>The link may be outdated. You can find all {stories.length} spacecraft stories in the archive.</p>
        <a className="primary" href="#/archive">Browse all stories <Icon name="arrow"/></a>
      </header></main>}
    </PageBoundary>
    <Footer/><CursorTracker/>
  </>;
}

