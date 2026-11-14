import React, {useEffect, useRef, useState} from 'react';
import Breadcrumbs from './Breadcrumbs';
import {DestinationFilters, matchesDestination} from './DestinationFilters';
import Icon from './Icon';
import MissionImage from './MissionImage';
import {explorerHref, rememberExplorerLocation} from './explorerLocation';
import {locationLabel, missionOutcomes, surfaceSites} from './missionLocations';
import {stories} from './stories';
import {missionDetails} from './missionDetails';
import './whatRemains.css';

const storiesById = new Map(stories.map(story => [story.id, story]));
const mapped = new Set(surfaceSites.flatMap(site => site.missions));
const outcomeTerms = [
  ['missionEnded', 'Mission ended', 'The mission team closed operations. The last transmission may have come earlier.'],
  ['contactLost', 'Contact lost', 'Earth stopped receiving a signal. The last contact can establish a location or trajectory at that time.'],
  ['lander', 'Hardware remains', 'Physical equipment was left behind at a known or approximate site.'],
  ['atmosphericEntry', 'Spacecraft entered an atmosphere', 'The spacecraft descended into an atmosphere. Magellan and Galileo were destroyed during entry.'],
];

function OutcomeCard({story}) {
  const lastCommunication = missionDetails[story.id].timeline.find(([, , category]) => category === 'Final signal')?.[0];
  return <article className="outcome-card">
    <figure className="outcome-image">
      <MissionImage src={story.image} alt={story.alt} width="480" height="300" loading="lazy" decoding="async"/>
      <figcaption><a href={story.source} target="_blank" rel="noreferrer" aria-label={story.credit + ' (opens in a new tab)'}>
        {story.credit} <span aria-hidden="true">↗</span>
      </a></figcaption>
    </figure>
    <div className="outcome-copy">
      <h3>{story.name}</h3>
      <dl>
        <div><dt>{locationLabel(story.id)}</dt><dd>{story.site}</dd></div>
        <div><dt>Status</dt><dd>{story.status}</dd></div>
        {lastCommunication && <div><dt>Last communication</dt><dd>{lastCommunication}</dd></div>}
      </dl>
      <div className="archive-links">
        <a className="text-link" href={`#/mission/${story.id}?section=legacy`} aria-label={`Read what happened to ${story.name}`}>Read the story <Icon name="arrow" size={16}/></a>
        {mapped.has(story.id) && <a className="text-link outcome-map-link" href={`#/map?mission=${story.id}`}
          aria-label={`View on map: ${story.name}`}><Icon name="globe" size={17}/> View on map</a>}
        <a className="text-link" href={`#/timeline?mission=${story.id}`} aria-label={`View ${story.name} in the timeline`}>View in timeline</a>
      </div>
    </div>
  </article>;
}

export default function WhatRemains({initialOutcome, initialDestination}) {
  const [outcome, setOutcome] = useState(() => missionOutcomes.find(group => group.id === initialOutcome)?.id ?? '');
  const [destination, setDestination] = useState(() => ['Moon', 'Mars', 'Beyond'].includes(initialDestination) ? initialDestination : 'All');
  const heading = useRef(null);
  const outcomeSelect = useRef(null);
  useEffect(() => { heading.current?.focus({preventScroll: true}); }, []);
  const groups = missionOutcomes
    .filter(group => !outcome || group.id === outcome)
    .map(group => ({
      ...group,
      missions: group.missions.filter(id => matchesDestination(storiesById.get(id).world, destination)),
    }))
    .filter(group => group.missions.length > 0);
  const count = groups.reduce((total, group) => total + group.missions.length, 0);

  function updateFilters(nextOutcome, nextDestination) {
    setOutcome(nextOutcome);
    setDestination(nextDestination);
    rememberExplorerLocation(explorerHref('remains', {
      outcome: nextOutcome, world: nextDestination === 'All' ? '' : nextDestination,
    }));
  }

  return <main id="main-content" className="remains-page page-shell">
    <Breadcrumbs current="What remains?"/>
    <header className="page-intro">
      <h1 ref={heading} tabIndex="-1">What remains?</h1>
      <p>See what happened to the hardware in all {stories.length} stories, from lunar landing stages to spacecraft that went silent.</p>
    </header>
    <div className="outcome-guide">
      <p>A spacecraft can have multiple outcomes—for example, its mission ended while its hardware remains on another world.</p>
      <details className="outcome-definitions">
        <summary>What do these labels mean?</summary>
        <dl className="outcome-diagram">
        {outcomeTerms.map(([icon, term, description]) => <div key={term}>
          <Icon name={icon} size={24}/>
          <dt>{term}</dt>
          <dd>{description}</dd>
        </div>)}
        </dl>
      </details>
    </div>
    <div className="remains-tools">
      <DestinationFilters value={destination} onChange={world => updateFilters(outcome, world)}/>
      <label>Where did the hardware end up?
        <select ref={outcomeSelect} value={outcome} onChange={event => updateFilters(event.target.value, destination)}>
          <option value="">All outcomes</option>
          {missionOutcomes.map(({id, label}) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <p role="status">{count} {count === 1 ? 'story' : 'stories'}</p>
    </div>
    {groups.length === 0 && <div className="no-results remains-empty">
      <h2>No stories match these filters</h2>
      <p>Choose a different destination or outcome.</p>
      <button className="outline" type="button" onClick={() => {
        updateFilters('', 'All');
        outcomeSelect.current?.focus();
      }}>Show all stories</button>
    </div>}
    {groups.map(group => <section className="outcome-group" key={group.id} aria-labelledby={`outcome-${group.id}`}>
      <h2 id={`outcome-${group.id}`}>{group.label}</h2>
      <p className="outcome-description">{group.description}</p>
      <div className="outcome-grid">
        {group.missions.map(id => <OutcomeCard key={id} story={storiesById.get(id)}/>)}
      </div>
    </section>)}
  </main>;
}
