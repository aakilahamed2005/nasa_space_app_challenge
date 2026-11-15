import React, {useEffect, useRef, useState} from 'react';
import Icon from './Icon';
import Breadcrumbs from './Breadcrumbs';
import MissionFocus from './MissionFocus';
import MissionImage from './MissionImage';
import SurfaceGlobe from './SurfaceGlobe';
import {coordinateLabel} from './globeCoordinates';
import {locationLabel, locationTypes, surfaceSites, worldMaps} from './missionLocations';
import {stories} from './stories';
import {scrollPageTo} from './smoothScroll';
import {explorerHref, rememberExplorerLocation} from './explorerLocation';
import './missionMap.css';

const storiesById = new Map(stories.map(story => [story.id, story]));
const sitesByMission = new Map(surfaceSites.flatMap(site => site.missions.map(id => [id, site])));

function SourceLink({href, children}) {
  return <a href={href} target="_blank" rel="noopener noreferrer" aria-label={children + ' (opens in a new tab)'}>
    {children} <span aria-hidden="true">↗</span>
  </a>;
}

function SiteSources({site}) {
  return <>
    <SourceLink href={site.source}>Site source</SourceLink>
    {site.coordinatesSource && <> · <SourceLink href={site.coordinatesSource}>Coordinate source</SourceLink></>}
  </>;
}

function MissionLocation({story, showSiteNote = false, focused = false}) {
  const site = sitesByMission.get(story.id);
  return <article className="location-card" data-mission-focus={focused}>
    <MissionImage src={story.image} alt={story.alt} source={story.source} width="160" height="104" loading="lazy" decoding="async"/>
    <div className="location-card-copy">
      <p className="location-type">{locationTypes[story.id]}</p>
      <h3>{story.name}</h3>
      {focused && <span className="mission-focus-badge">Selected mission</span>}
      {story.mission !== story.name && <p className="location-mission">{story.mission}</p>}
      <dl>
        <div><dt>{locationLabel(story.id)}</dt><dd>{story.site}</dd></div>
        <div><dt>Status</dt><dd>{story.status}</dd></div>
      </dl>
      {showSiteNote && site && <p className="location-note">
        <span>{site.coordinateLabel || 'Landing coordinates'}: {coordinateLabel(site.lat,site.lon,site.precision)}. {site.note} </span>
        <SiteSources site={site}/>
      </p>}
      <a className="text-link" href={'#/mission/' + story.id} aria-label={'Read full story: ' + story.name}>
        Read full story <Icon name="arrow" size={17}/>
      </a>
    </div>
  </article>;
}

function defaultView() { return 'map'; }

export default function MissionMap({initialWorld, missionId, initialView, initialSite}) {
  const mission = storiesById.get(missionId);
  const missionSite = sitesByMission.get(missionId);
  const validWorld = ['Moon', 'Mars', 'Beyond'].includes(initialWorld);
  const destination = validWorld ? initialWorld : mission?.world;
  const [world, setWorld] = useState(() => {
    if (validWorld || destination === 'Mars' || destination === 'Moon') return destination;
    return mission || destination === 'Beyond' ? 'Beyond' : 'Moon';
  });
  const [view, setView] = useState(() => {
    if (['map', 'list'].includes(initialView)) return initialView;
    return mission ? (missionSite ? 'map' : 'list') : defaultView();
  });
  const [selected, setSelected] = useState(() =>
    surfaceSites.find(site => site.world === world && site.name === initialSite)
      ?? (missionSite?.world === world ? missionSite : surfaceSites.find(site => site.world === world)));
  const highlighted = mission;
  const pageHeading = useRef(null);
  const siteHeading = useRef(null);
  const selectedPin = useRef(null);
  useEffect(() => { pageHeading.current?.focus({preventScroll: true}); }, []);
  const visibleSites = surfaceSites.filter(site => site.world === world);
  const visibleStories = stories.filter(story => world === 'Beyond'
    ? story.world !== 'Moon' && story.world !== 'Mars'
    : story.world === world);
  const listedStories = visibleStories.includes(highlighted)
    ? [highlighted, ...visibleStories.filter(story => story !== highlighted)]
    : visibleStories;
  const selectedStories = listedStories.filter(story => selected?.missions.includes(story.id));
  const hasSurfaceMap = Boolean(worldMaps[world]);
  const showingMap = hasSurfaceMap && view === 'map';
  const visibleStoryCount = showingMap ? visibleSites.reduce((count, site) => count + site.missions.length, 0) : visibleStories.length;
  const storyCount = visibleStoryCount + (visibleStoryCount === 1 ? ' story' : ' stories');
  const siteCount = visibleSites.length + (visibleSites.length === 1 ? ' site' : ' sites');
  const listHeading = useRef(null);

  function updateMap(nextWorld, nextView, nextSite) {
    setWorld(nextWorld);
    setView(nextView);
    setSelected(nextSite);
    rememberExplorerLocation(explorerHref('map', {
      world: nextWorld, view: nextView, site: nextSite?.name, mission: mission?.id,
    }));
  }

  function selectWorld(nextWorld) {
    if (nextWorld === world) return;
    const nextSite = missionSite?.world === nextWorld
      ? missionSite
      : surfaceSites.find(site => site.world === nextWorld);
    updateMap(nextWorld, view, nextSite);
  }

  function resetFilters() {
    setWorld('Moon');
    setView(defaultView());
    setSelected(surfaceSites.find(site => site.world === 'Moon'));
    if (window.location.hash !== '#/map') {
      window.location.hash = '#/map';
    }
  }

  function selectSite(site) {
    updateMap(world, view, site);
  }

  function jumpToSelectedLocation() {
    selectedPin.current?.click();
    selectedPin.current?.focus({preventScroll: true});
    scrollPageTo(selectedPin.current?.closest('.surface-figure'));
  }

  return <main id="main-content" className="map-page page-shell">
    <Breadcrumbs current="Mission map"/>
    <header className="page-intro">
      <h1 ref={pageHeading} tabIndex="-1">Mission map.</h1>
      <p>Turn the Moon and Mars in 3D, explore mission sites, or browse all {stories.length} stories across the destination lists.</p>
    </header>
    <section aria-label="Mission locations" className="map-explorer">
      <div className="map-toolbar">
        <div className="filters map-worlds" role="group" aria-label="Destination">
          {[['Moon', 'moon'], ['Mars', 'mars'], ['Beyond', 'star']].map(([name, icon]) =>
            <button key={name} type="button" aria-pressed={world === name} onClick={() => selectWorld(name)}>
              <Icon name={icon} size={17}/>{name}
            </button>)}
        </div>
        {hasSurfaceMap && <div className="filters map-views" role="group" aria-label="View">
          <button type="button" aria-pressed={showingMap} onClick={() => updateMap(world, 'map', selected)}>3D globe</button>
          <button type="button" aria-pressed={!showingMap} onClick={() => updateMap(world, 'list', selected)}>List</button>
        </div>}
        <button className="filter-reset" type="button" onClick={resetFilters}>Reset filters</button>
      </div>
      {highlighted && <MissionFocus mission={highlighted} clearHref={explorerHref('map', {world, view, site: selected?.name})}
        isVisible={(showingMap ? selectedStories : listedStories).includes(highlighted)}/>}
      <div className="map-context">
        {showingMap && <p id="map-instructions">Drag the globe to explore. Select a marker or a site below it to read its story.</p>}
        {hasSurfaceMap && !showingMap && <p>Choose 3D globe to explore surface markers, or open a story from this list.</p>}
        {hasSurfaceMap && highlighted && highlighted.world === world && !missionSite && <p>{highlighted.name} has no surface marker. Choose List to read its location and status.</p>}
        {!hasSurfaceMap && <p>These missions ended in orbit, flyby trajectories, or on other worlds.</p>}
        <p className="map-count" role="status">{showingMap ? storyCount + ' across ' + siteCount : storyCount}</p>
      </div>
      {showingMap && <div className="map-layout">
        <SurfaceGlobe key={world} world={world} sites={visibleSites} selected={selected} onSelect={selectSite} selectedPin={selectedPin}
          onShowList={() => {
            updateMap(world, 'list', selected);
            requestAnimationFrame(() => listHeading.current?.focus());
          }}/>
        <section id="selected-site" className="selected-site" aria-labelledby="selected-site-name">
          <div className="site-heading">
            <p>{selected.kind}</p>
            <h2 id="selected-site-name" ref={siteHeading} tabIndex="-1">{selected.name}</h2>
            <span className="visually-hidden" role="status">{`Selected site: ${selected.name}. ${selectedStories.length} ${selectedStories.length === 1 ? 'story' : 'stories'}.`}</span>
            <div className="site-coordinates"><span>{selected.coordinateLabel || 'Landing coordinates'}</span><strong>{coordinateLabel(selected.lat, selected.lon, selected.precision)}</strong><small>{selected.referenceFrame}</small></div>
            <p className="site-note">{selected.note} <SiteSources site={selected}/></p>
            <button className="map-return text-link" type="button" onClick={jumpToSelectedLocation}>
              <Icon name="down" size={16}/> Jump to selected location
            </button>
          </div>
          {selectedStories.map(story => <MissionLocation key={story.id} story={story} focused={story === highlighted}/>)}
        </section>
      </div>}
      {!showingMap && <section className="listed-locations" aria-labelledby="location-list-title">
        <h2 id="location-list-title" ref={listHeading} tabIndex="-1">{world === 'Beyond' ? 'Beyond the Moon and Mars' : world + ' locations'}</h2>
        <div className="location-list">
          {listedStories.map(story => <MissionLocation key={story.id} story={story} showSiteNote focused={story === highlighted}/>)}
        </div>
      </section>}
    </section>
    <details className="map-evidence"><summary>About these coordinates &amp; images</summary>
      <p>Latitude is measured from each world’s equator, north or south. Longitude is shown east or west; 354.80° E is the same meridian as 5.20° W. Moon positions use the LRO Mean Earth/Polar Axis frame (DE421). Mars positions use planetocentric latitude. Different historical reference systems can give different numbers.</p>
      <p>Solid markers identify landing sites. Outlined markers identify crater centres used only as regional references for Opportunity and Ingenuity, not their exact final positions. Apollo 15 hardware shares the lunar module marker at this scale. Coordinate precision follows the cited source; decimal places are not a claim of survey accuracy.</p>
      <p>Sources checked on 15 November 2026. Each site links to its evidence. Lunar imagery: NASA SVS / LRO; lunar relief shading: LOLA. Mars imagery: the Caltech/JPL/USGS Viking mosaic. These published textures are visual guides, not survey-resolution maps; NASA’s lunar color map includes processed polar imagery and filled data gaps.</p>
    </details>
  </main>;
}
