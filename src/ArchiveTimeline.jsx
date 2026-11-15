import React, {useEffect, useRef, useState} from 'react';
import {DestinationFilters, matchesDestination} from './DestinationFilters';
import Icon from './Icon';
import Breadcrumbs from './Breadcrumbs';
import MissionFocus from './MissionFocus';
import {missionDetails} from './missionDetails';
import {stories} from './stories';
import {timelineTitles} from './timelineTitles';
import {scrollPageTo} from './smoothScroll';
import {explorerHref, rememberExplorerLocation} from './explorerLocation';
import './archiveTimeline.css';

const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
function readDate(label) {
  const [,monthName,day,year]=/^(?:(\w+) (?:(\d{1,2}), )?)?(\d{4})$/.exec(label);
  const month=months.indexOf(monthName)+1;
  return {dateTime:[year,month&&String(month).padStart(2,'0'),day?.padStart(2,'0')].filter(Boolean).join('-'),order:Number(year)*10000+(month||13)*100+Number(day??32),decade:Math.floor(Number(year)/10)*10};
}
const milestones=stories.flatMap(story=>missionDetails[story.id].timeline.map(([date,event,category],index)=>({
  story,date,event,category,key:story.id+'-'+index,heading:timelineTitles[story.id]?.[index]||event,...readDate(date),
}))).sort((a,b)=>a.order-b.order);
const eventStyles={Launch:{icon:'missionBuilder',tone:'launch'},Landing:{icon:'lander',tone:'landing'},Discovery:{icon:'star',tone:'discovery'},'Final signal':{icon:'contactLost',tone:'signal'},'Orbit & flyby':{icon:'globe',tone:'orbit'},Operations:{icon:'cube',tone:'operations'},'Mission end':{icon:'missionEnded',tone:'end'}};
const categories=Object.keys(eventStyles);
const categoryLabel=category=>category==='Final signal'?'Final communication':category;

export default function ArchiveTimeline({missionId,initialDestination,initialCategory,initialSearch=''}) {
  const [destination,setDestination]=useState(()=>['Moon','Mars','Beyond'].includes(initialDestination)?initialDestination:'All');
  const [category,setCategory]=useState(()=>categories.includes(initialCategory)?initialCategory:'');
  const [query,setQuery]=useState(initialSearch||''),[filtersOpen,setFiltersOpen]=useState(false),[activeDecade,setActiveDecade]=useState(null);
  const mission=stories.find(story=>story.id===missionId);
  const page=useRef(null),title=useRef(null),tools=useRef(null),search=useRef(null),filterToggle=useRef(null);
  const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visible=milestones.filter(m=>matchesDestination(m.story.world,destination)&&(!category||m.category===category)&&(!mission||m.story===mission)
    &&words.every(word=>`${m.story.name} ${m.story.mission} ${m.story.id}`.toLowerCase().includes(word)));
  const decades=new Map();
  for(const m of visible){if(!decades.has(m.decade))decades.set(m.decade,[]);decades.get(m.decade).push(m);}
  const decadeKey=[...decades.keys()].join(',');
  const selectedDecade=decades.has(activeDecade)?activeDecade:[...decades.keys()][0];
  const filterCount=Number(destination!=='All')+Number(!!category),hasFilters=!!(filterCount||query||mission);
  const context=[destination!=='All'&&destination,category&&categoryLabel(category)].filter(Boolean).join(' · ');
  function timelineHref(world=destination,event=category,focus=mission?.id,section='',q=query){return explorerHref('timeline',{world:world==='All'?'':world,event,mission:focus,q:q.trim(),section});}
  function updateFilters(world,event,q=query){setDestination(world);setCategory(event);setQuery(q);rememberExplorerLocation(timelineHref(world,event,mission?.id,'',q));}
  function resetFilters(){setDestination('All');setCategory('');setQuery('');if(mission)window.location.hash='#/timeline';else rememberExplorerLocation('#/timeline');}
  function jumpTo(decade){const target=document.getElementById('decade-'+decade);if(!target)return;rememberExplorerLocation(timelineHref(destination,category,mission?.id,target.id));setActiveDecade(decade);scrollPageTo(target);target.focus({preventScroll:true});}
  useEffect(()=>{
    const toolbar=tools.current,measure=()=>page.current?.style.setProperty('--timeline-tools-height',toolbar.offsetHeight+'px');
    measure();const observer=new ResizeObserver(measure);observer.observe(toolbar);
    const section=new URLSearchParams(window.location.hash.split('?')[1]).get('section'),target=section&&document.getElementById(section);
    if(target&&page.current.contains(target)){scrollPageTo(target,{immediate:true});target.focus({preventScroll:true});}else title.current?.focus({preventScroll:true});
    return()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    let frame=0;
    const update=()=>{frame=0;const headings=[...page.current.querySelectorAll('.timeline-decade h2')];if(!headings.length){setActiveDecade(null);return;}
      const edge=Math.max(0,tools.current.getBoundingClientRect().bottom)+40;let current=headings[0];
      for(const heading of headings){if(heading.getBoundingClientRect().top<=edge)current=heading;else break;}
      const last=headings[headings.length-1];
      if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-4&&last.getBoundingClientRect().top<window.innerHeight)current=last;
      setActiveDecade(Number(current.dataset.decade));};
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const observer=new ResizeObserver(schedule);observer.observe(tools.current);window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);schedule();
    return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);};
  },[decadeKey,destination,category,query,mission]);
  return <main id="main-content" ref={page} className="archive-timeline-page page-shell">
    <Breadcrumbs current="Mission timeline"/>
    <header className="page-intro timeline-intro"><p className="kicker ink">DEPARTURES. DISCOVERIES. LAST SIGNALS.</p><h1 ref={title} tabIndex="-1">Mission timeline.</h1><p>Explore milestones from all {stories.length} stories. Find a mission, follow a decade, and see what happened next.</p></header>
    <div className="archive-timeline-tools" ref={tools}>
      {mission&&<MissionFocus mission={mission} clearHref={timelineHref(destination,category,'')} isVisible={visible.length>0}/>}
      <div className="timeline-controls">
        <div className="timeline-search-row"><label className="timeline-search"><span className="visually-hidden">Search missions</span><Icon name="search" size={18}/><input ref={search} type="search" aria-label="Search missions" value={query} placeholder="Search missions…" autoComplete="off" onChange={e=>updateFilters(destination,category,e.target.value)} onKeyDown={e=>{if(e.key==='Escape'&&query){e.preventDefault();updateFilters(destination,category,'');}}}/>{query&&<button type="button" aria-label="Clear mission search" onClick={()=>{updateFilters(destination,category,'');search.current?.focus();}}><Icon name="close" size={16}/></button>}</label><button ref={filterToggle} type="button" className="timeline-filter-toggle" aria-expanded={filtersOpen} aria-controls="timeline-filter-panel" onClick={()=>setFiltersOpen(!filtersOpen)}><Icon name="filter" size={17}/> Filters{filterCount>0&&<span>{filterCount}</span>}</button></div>
        <div id="timeline-filter-panel" className="timeline-filter-panel" data-open={filtersOpen}>
          <DestinationFilters value={destination} onChange={world=>updateFilters(world,category)}/>
          <label className="timeline-category">Event type<select value={category} onChange={e=>updateFilters(destination,e.target.value)}><option value="">All events</option>{categories.map(type=><option key={type} value={type}>{categoryLabel(type)}</option>)}</select></label>
          <button className="filter-reset" type="button" disabled={!hasFilters} onClick={resetFilters}>Reset filters</button>
          <button className="timeline-apply" type="button" onClick={()=>{setFiltersOpen(false);filterToggle.current?.focus({preventScroll:true});}}>Show {visible.length} {visible.length===1?'milestone':'milestones'} <Icon name="arrow" size={16}/></button>
        </div>
      </div>
      <div className="timeline-jump-row">
        {decades.size>0&&<><nav className="decade-links" aria-label="Jump to decade"><span>EXPLORE</span>{[...decades.keys()].map(decade=><a key={decade} aria-current={decade===selectedDecade?'location':undefined} href={timelineHref(destination,category,mission?.id,'decade-'+decade)} onClick={e=>{if(e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();jumpTo(decade);}}}>{decade}s</a>)}</nav><label className="timeline-mobile-decade">Decade<select value={selectedDecade} onChange={e=>jumpTo(Number(e.target.value))}>{[...decades.keys()].map(decade=><option key={decade} value={decade}>{decade}s</option>)}</select></label></>}
        <p className="timeline-result-count" role="status">{visible.length} {visible.length===1?'milestone':'milestones'}{context&&<span> · {context}</span>}</p>
      </div>
    </div>
    {visible.length===0&&<div className="no-results timeline-empty"><Icon name="search" size={28}/><h2>No matching milestones</h2><p>{query?`No missions match “${query}” with these filters.`:'Try another destination or event type.'}</p><button type="button" className="outline" onClick={()=>{resetFilters();search.current?.focus({preventScroll:true});scrollPageTo(tools.current);}}>Show all milestones</button></div>}
    {[...decades].map(([decade,entries])=><section className="timeline-decade" key={decade} aria-labelledby={'decade-'+decade}>
      <div className="timeline-decade-heading"><h2 id={'decade-'+decade} data-decade={decade} tabIndex="-1">{decade}s</h2><span>{entries.length} {entries.length===1?'milestone':'milestones'}</span></div>
      <ol className="archive-milestones">{entries.map(({key,story,date,dateTime,event,category,heading})=><li key={key} data-mission-focus={story===mission} data-event={eventStyles[category].tone}>
        <time dateTime={dateTime}>{date}</time><article className="milestone-card" aria-labelledby={'milestone-'+key}><div className="milestone-labels"><span className="milestone-category"><Icon name={eventStyles[category].icon} size={15}/>{categoryLabel(category)}</span>{story===mission&&<span className="mission-focus-badge">Selected mission</span>}</div><h3 id={'milestone-'+key}>{heading}</h3><p>{event}</p><div className="milestone-meta"><a href={'#/mission/'+story.id+'?section=timeline'}>{story.name}<Icon name="arrow" size={15}/></a><span>{story.world}</span></div></article>
      </li>)}</ol>
    </section>)}
  </main>;
}
