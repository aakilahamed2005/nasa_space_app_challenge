import React, {useEffect, useRef, useState} from 'react';
import {worldMaps} from './missionLocations';
import {coordinateLabel} from './globeCoordinates';

export default function SurfaceGlobe({world, sites, selected, onSelect, selectedPin, onShowList}) {
  const host = useRef(null), engine = useRef(null), pins = useRef(new Map()), readout = useRef(null);
  const [status, setStatus] = useState('loading'), [retry, setRetry] = useState(0), [grid, setGrid] = useState(false);
  const current = useRef({selected, grid}); current.current = {selected, grid};
  useEffect(() => {
    let disposed = false, instance;
    setStatus('loading');
    import('./globeScene').then(({createGlobe}) => {
      if (disposed) return;
      instance = createGlobe({host:host.current, world, sites, pins:pins.current, readout:readout.current,
        selected:current.current.selected, grid:current.current.grid, onStatus:value=>{if(!disposed)setStatus(value);}});
      engine.current = instance;
    }).catch(() => {if(!disposed)setStatus('failed');});
    return () => {disposed=true; instance?.dispose(); engine.current=null;};
  }, [world, retry]);
  useEffect(() => {engine.current?.select(selected);}, [selected]);
  useEffect(() => {engine.current?.showGrid(grid);}, [grid]);
  const config = worldMaps[world];
  return <figure className="surface-figure globe-figure">
    <div className="globe-stage" data-world={world}>
      <div className="globe-heading"><span>{world === 'Moon' ? 'OUR NEAREST NEIGHBOUR' : 'THE RED PLANET'}</span><strong>{world}</strong><span className="globe-north">N ↑</span></div>
      <div ref={host} className="globe-canvas" tabIndex={0} role="group" aria-label={`${world} interactive globe`} aria-describedby="globe-help" onKeyDown={event=>{
        if(engine.current?.key(event.key)){event.preventDefault();}
      }}>
        {sites.map(site=><button key={site.name} ref={node=>{if(node)pins.current.set(site.name,node);else pins.current.delete(site.name);}}
          className="globe-pin" type="button" aria-label={`${site.markerLabel || site.name}, ${site.kind==='Approximate location'?'regional reference':site.kind.toLowerCase()}`} aria-pressed={selected===site}
          aria-controls="selected-site" data-approximate={site.kind==='Approximate location'} style={{visibility:'hidden'}} onClick={()=>onSelect(site)}>
          <span className="surface-dot"/><span className="globe-pin-label">{site.markerLabel || site.name}</span>
        </button>)}
      </div>
      {status!=='ready'&&<div className="globe-status" role="status">{status==='loading'?'Preparing the globe…':status==='texture-failed'?'The surface imagery couldn’t load.':'The 3D globe is unavailable on this device.'}
        {status!=='loading'&&<div><button type="button" onClick={()=>setRetry(value=>value+1)}>Try again</button><button type="button" onClick={onShowList}>Browse locations</button></div>}
      </div>}
      <div className="globe-readout"><span>VIEW CENTRE</span><span className="globe-coordinate-readout" ref={readout}>{coordinateLabel(selected.lat,selected.lon)}</span><span>Planetocentric · N/S, E/W</span></div>
    </div>
    <div className="globe-controls" role="group" aria-label="Globe controls">
      <button type="button" aria-label="Zoom in" onClick={()=>engine.current?.zoom(.8)}>+</button>
      <button type="button" aria-label="Zoom out" onClick={()=>engine.current?.zoom(1.25)}>−</button>
      <button type="button" ref={selectedPin} onClick={()=>engine.current?.select(selected)}>Center selected site</button>
      <button type="button" aria-pressed={grid} onClick={()=>setGrid(!grid)}>Grid</button>
    </div>
    <p id="globe-help" className="globe-help">Drag to rotate · Pinch or use + / − to zoom. Keyboard: focus the globe, then use arrow keys; Home returns to the selected site.</p>
    <div className="globe-sites" role="group" aria-label={`${world} sites`}>
      {sites.map(site=><button type="button" key={site.name} aria-pressed={selected===site} onClick={()=>{onSelect(site);engine.current?.select(site);}}><span className="site-choice-dot"/>{site.markerLabel || site.name}</button>)}
    </div>
    <figcaption className="surface-caption"><span><i/> Landing site</span><span><i/> Regional reference</span><a href={config.source} target="_blank" rel="noopener noreferrer">{config.credit} ↗</a></figcaption>
    <p className="globe-note">Spacecraft imagery on a spherical globe. Lighting is illustrative, not the current day/night boundary. Markers are enlarged for selection; this is a global overview, not a surface navigation tool.</p>
  </figure>;
}
