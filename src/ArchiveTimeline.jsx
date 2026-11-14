import React, {useEffect, useRef, useState} from 'react';
import {DestinationFilters, matchesDestination} from './DestinationFilters';
import Icon from './Icon';
import Breadcrumbs from './Breadcrumbs';
import MissionFocus from './MissionFocus';
import {missionDetails} from './missionDetails';
import {stories} from './stories';
import {scrollPageTo} from './smoothScroll';
import {explorerHref, rememberExplorerLocation} from './explorerLocation';
import './archiveTimeline.css';

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function readDate(label) {
  const [, monthName, day, year] = /^(?:(\w+) (?:(\d{1,2}), )?)?(\d{4})$/.exec(label);
  const month = months.indexOf(monthName) + 1;
  const dateTime = [year, month && String(month).padStart(2, '0'), day?.padStart(2, '0')]
    .filter(Boolean).join('-');
  // Place less precise milestones after exact dates within the same month or year.
  const order = Number(year) * 10000 + (month || 13) * 100 + Number(day ?? 32);
  return {dateTime, order, decade: Math.floor(Number(year) / 10) * 10};
}

const milestones = stories.flatMap(story =>
  missionDetails[story.id].timeline.map(([date, event, category], index) => ({
    story, date, event, category, key: story.id + '-' + index, ...readDate(date),
  }))
).sort((a, b) => a.order - b.order);

const categories = ['Launch', 'Landing', 'Discovery', 'Final signal', 'Orbit & flyby', 'Operations', 'Mission end'];
const categoryLabel = category => category === 'Final signal' ? 'Final communication' : category;

export default function ArchiveTimeline({missionId, initialDestination, initialCategory}) {
  const [destination, setDestination] = useState(() => ['Moon', 'Mars', 'Beyond'].includes(initialDestination) ? initialDestination : 'All');
  const [category, setCategory] = useState(() => categories.includes(initialCategory) ? initialCategory : '');
  const mission = stories.find(story => story.id === missionId);
  const page = useRef(null);
  const title = useRef(null);
  const tools = useRef(null);
  useEffect(() => {
    const timeline = page.current;
    const toolbar = tools.current;
    const updateOffset = () => timeline.style.setProperty('--timeline-tools-height', toolbar.offsetHeight + 'px');
    updateOffset();
    const observer = new ResizeObserver(updateOffset);
    observer.observe(toolbar);

    const section = new URLSearchParams(window.location.hash.split('?')[1]).get('section');
    const target = document.getElementById(section);
    if (target && timeline.contains(target)) {
      scrollPageTo(target, {immediate: true});
      target.focus({preventScroll: true});
    } else {
      title.current?.focus({preventScroll: true});
    }
    return () => observer.disconnect();
  }, []);

  const visible = milestones.filter(milestone =>
    matchesDestination(milestone.story.world, destination) && (!category || milestone.category === category)
    && (!mission || milestone.story === mission)
  );
  const decades = new Map();
  for (const milestone of visible) {
    if (!decades.has(milestone.decade)) decades.set(milestone.decade, []);
    decades.get(milestone.decade).push(milestone);
  }

  function resetFilters() {
    setDestination('All');
    setCategory('');
    if (window.location.hash !== '#/timeline') window.location.hash = '#/timeline';
  }

  function timelineHref(world, event, missionId, section) {
    return explorerHref('timeline', {world: world === 'All' ? '' : world, event, mission: missionId, section});
  }

  function updateFilters(world, event) {
    setDestination(world);
    setCategory(event);
    rememberExplorerLocation(timelineHref(world, event, mission?.id));
  }
  return <main id="main-content" ref={page} className="archive-timeline-page page-shell">
    <Breadcrumbs current="Mission timeline"/>
    <header className="page-intro">
      <h1 ref={title} tabIndex="-1">Mission timeline.</h1>
      <p>Explore milestones from all {stories.length} stories. Filter by destination or event type, or jump to a decade.</p>
    </header>
    <div className="archive-timeline-tools" ref={tools}>
      {mission && <MissionFocus mission={mission} clearHref={timelineHref(destination, category)} isVisible={visible.length > 0}/>}
      <div className="timeline-filter-row">
        <DestinationFilters value={destination} onChange={world => updateFilters(world, category)}/>
        <label className="timeline-category">
          Event type
          <select value={category} onChange={event => updateFilters(destination, event.target.value)}>
            <option value="">All events</option>
            {categories.map(type => <option key={type} value={type}>{categoryLabel(type)}</option>)}
          </select>
        </label>
        <button className="filter-reset" type="button" onClick={resetFilters}>Reset filters</button>
      </div>
      <div className="timeline-jump-row">
        {decades.size > 0 && <nav className="decade-links" aria-label="Jump to decade">
          <span>Jump to</span>
          {[...decades.keys()].map(decade =>
            <a key={decade} href={timelineHref(destination, category, mission?.id, 'decade-' + decade)}>{decade}s</a>
          )}
        </nav>}
        <p role="status">{visible.length} {visible.length === 1 ? 'milestone' : 'milestones'}{mission && ' · ' + mission.name}</p>
      </div>
    </div>
    {visible.length === 0 && <div className="no-results">
      <h2>No matching milestones</h2>
      <p>Choose another destination or event type, or return to the full timeline.</p>
      <button type="button" className="outline" onClick={() => {
        resetFilters();
        title.current?.focus();
        scrollPageTo(title.current);
      }}>Show all milestones</button>
    </div>}
    {[...decades].map(([decade, entries]) =>
      <section className="timeline-decade" key={decade} aria-labelledby={'decade-' + decade}>
        <h2 id={'decade-' + decade} tabIndex="-1">{decade}s</h2>
        <ol className="archive-milestones">
          {entries.map(({key, story, date, dateTime, event, category}) => <li key={key} data-mission-focus={story === mission}>
            <time dateTime={dateTime}>{date}</time>
            <div>
              <p>{event}</p>
              <div className="milestone-meta">
                <a href={'#/mission/' + story.id + '?section=timeline'}>
                  {story.name} <Icon name="arrow" size={15}/>
                </a>
                <span>{story.world}</span>
                <span className="milestone-category">{categoryLabel(category)}</span>
                {story === mission && <span className="mission-focus-badge">Selected mission</span>}
              </div>
            </div>
          </li>)}
        </ol>
      </section>)}
  </main>;
}
