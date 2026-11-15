import React, {useEffect, useRef, useState} from 'react';
import Icon from './Icon';
import {sites, craters, GRAVITY} from './lunarPhysics';
import './lunarSimulator.css';

const initialTelemetry={x:0,z:0,speed:0,distance:0,slope:0,contacts:4,slip:0,yaw:0,elapsed:0,collected:[],view:'chase'};
const drivingKeys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space']);
const cameraNames={chase:'Chase camera',driver:'Driver view',survey:'Survey camera'};
function TraverseMap({data,target}) {
  const scale=.48,point=(x,z)=>[100+x*scale,100+z*scale];
  const [x,z]=point(data.x,data.z);
  return <svg className="lunar-map" viewBox="0 0 200 200" role="img" aria-label={`Traverse map. Rover ${Math.round(Math.hypot(data.x,data.z))} metres from base. North is up.`}>
    <defs><pattern id="lunar-map-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 L 0 0 0 20" fill="none" stroke="var(--muted)" strokeOpacity=".1" strokeWidth=".6"/></pattern></defs>
    <rect width="200" height="200" fill="var(--surface-deep)"/><rect width="200" height="200" fill="url(#lunar-map-grid)"/>
    {craters.map((c,i)=><circle key={i} cx={point(c.x,c.z)[0]} cy={point(c.x,c.z)[1]} r={c.r*scale} fill="var(--surface-raised)" stroke="var(--line)" strokeWidth="1.5"/>)}
    <line x1={x} y1={z} x2={point(target.x,target.z)[0]} y2={point(target.x,target.z)[1]} stroke="var(--accent)" strokeDasharray="3 4" strokeOpacity=".6"/>
    {sites.map(s=><g key={s.id} transform={`translate(${point(s.x,s.z).join(' ')})`}>
      <circle r="4" fill={data.collected.includes(s.id)?'var(--success)':s.id===target.id?'var(--accent)':'var(--muted)'}/><text y="-8" textAnchor="middle" fill="var(--text)" fontSize="10">{s.number}</text>
    </g>)}
    <g transform={`translate(${Math.max(6,Math.min(194,x))} ${Math.max(6,Math.min(194,z))}) rotate(${data.yaw*180/Math.PI})`}><path d="M0 -7 L5 6 L0 3 L-5 6Z" fill="var(--text)" stroke="var(--surface-deep)" strokeWidth="1.5"/></g>
    <text x="184" y="17" fill="var(--text)" fontSize="11">N ↑</text><path d="M12 182 v4 h24 v-4" fill="none" stroke="var(--muted)"/><text x="12" y="176" fill="var(--muted)" fontSize="9">50 m</text>
  </svg>;
}

export default function LunarSimulator() {
  const viewport=useRef(null),canvasHost=useRef(null),engine=useRef(null),keys=useRef(new Set());
  const touch=useRef({throttle:0,steer:0,brake:false}),active=useRef(false),joystickPointer=useRef(null);
  const [data,setData]=useState(initialTelemetry),[ready,setReady]=useState(false),[error,setError]=useState('');
  const [started,setStarted]=useState(false),[running,setRunning]=useState(false),[note,setNote]=useState(null);
  const [quality,setQuality]=useState(()=>typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches?'balanced':'high');
  const [stick,setStick]=useState({x:0,y:0}),[mapOpen,setMapOpen]=useState(false),[fullscreen,setFullscreen]=useState(false),[session,setSession]=useState(0);
  const selected=sites.find(s=>s.id!== 'base'&&!data.collected.includes(s.id))||sites[0];
  const distance=Math.hypot(selected.x-data.x,selected.z-data.z);
  const allCollected=data.collected.length===3,complete=allCollected&&data.atBase;
  function clearInput() {
    joystickPointer.current=null;
    keys.current.clear();Object.assign(touch.current,{throttle:0,steer:0,brake:false});setStick({x:0,y:0});
    if(engine.current) Object.assign(engine.current.input,{throttle:0,steer:0,brake:false});
  }
  function pause() {active.current=false;engine.current?.setRunning(false);setRunning(false);clearInput();}
  function drive() {setNote(null);setStarted(true);setRunning(true);active.current=true;engine.current?.setRunning(true);viewport.current?.focus({preventScroll:true});}
  function syncInput() {
    if(!engine.current||!active.current) return;
    const held=keys.current;
    engine.current.input.throttle=touch.current.throttle||((held.has('KeyW')||held.has('ArrowUp')?1:0)-(held.has('KeyS')||held.has('ArrowDown')?1:0));
    engine.current.input.steer=touch.current.steer||((held.has('KeyD')||held.has('ArrowRight')?1:0)-(held.has('KeyA')||held.has('ArrowLeft')?1:0));
    engine.current.input.brake=touch.current.brake||held.has('Space');
  }
  useEffect(()=>{
    let cancelled=false,scene;
    setReady(false);setError('');setData(initialTelemetry);setStarted(false);setRunning(false);active.current=false;
    import('./lunarScene').then(({createLunarScene})=>{
      if(cancelled) return;
      scene=createLunarScene(canvasHost.current,{
        quality,onTelemetry:setData,
        onError:message=>{setError(message);active.current=false;setRunning(false);},
        onCollect:site=>{setNote(site);active.current=false;scene.setRunning(false);setRunning(false);clearInput();},
      });
      engine.current=scene;setReady(true);
    }).catch(()=>{if(!cancelled)setError('The 3D simulator could not start. Try reloading, or use a browser with WebGL and hardware acceleration enabled.');});
    return ()=>{cancelled=true;active.current=false;keys.current.clear();scene?.dispose();engine.current=null;};
  },[quality,session]);
  useEffect(()=>{
    const release=event=>{keys.current.delete(event.code);syncInput();};
    const hidden=()=>{if(document.hidden)pause();};
    const fullscreenChange=()=>setFullscreen(document.fullscreenElement===viewport.current);
    window.addEventListener('keyup',release);window.addEventListener('blur',pause);document.addEventListener('visibilitychange',hidden);document.addEventListener('fullscreenchange',fullscreenChange);
    return ()=>{window.removeEventListener('keyup',release);window.removeEventListener('blur',pause);document.removeEventListener('visibilitychange',hidden);document.removeEventListener('fullscreenchange',fullscreenChange);};
  },[]);
  function keyDown(event) {
    if(event.ctrlKey||event.metaKey||event.altKey||['INPUT','SELECT','TEXTAREA','BUTTON','A'].includes(event.target.tagName))return;
    if(event.code==='Escape'||event.code==='KeyP') {event.preventDefault();if(!event.repeat&&ready&&!error){if(active.current)pause();else drive();}return;}
    if(!active.current)return;
    if(drivingKeys.has(event.code)){event.preventDefault();keys.current.add(event.code);syncInput();}
    else if(!event.repeat) {
      if(event.code==='KeyC'){event.preventDefault();engine.current?.camera();}
      if(event.code==='KeyR'){event.preventDefault();clearInput();engine.current?.recover();}
      if(event.code==='KeyE'){event.preventDefault();engine.current?.collect();}
    }
  }
  function moveStick(event) {
    if(joystickPointer.current!==event.pointerId)return;
    const rect=event.currentTarget.getBoundingClientRect(),radius=rect.width*.32;
    let x=(event.clientX-rect.left-rect.width/2)/radius,y=(event.clientY-rect.top-rect.height/2)/radius;
    const length=Math.hypot(x,y);if(length>1){x/=length;y/=length;}
    setStick({x:x*radius,y:y*radius});touch.current.steer=Math.abs(x)>.14?x:0;touch.current.throttle=Math.abs(y)>.14?-y:0;syncInput();
  }
  function releaseStick(event) {
    if(joystickPointer.current!==event.pointerId)return;
    joystickPointer.current=null;setStick({x:0,y:0});touch.current.steer=touch.current.throttle=0;syncInput();
  }
  async function toggleFullscreen() {
    try {if(document.fullscreenElement)await document.exitFullscreen();else await viewport.current.requestFullscreen();viewport.current.focus({preventScroll:true});}
    catch {setNote({name:'Fullscreen unavailable',description:'You can keep driving in this window. On a phone, landscape orientation gives you a wider view.'});pause();}
  }
  const status=data.tipped?'Rover unstable · recover at base':data.boundary?'Traverse boundary · turn back':data.impact?`${data.impactKind||'Obstacle'} contact · move away slowly`:data.contacts===0?'Airborne · release throttle':data.braking?'Brakes applied':data.slope>18?'Steep ground · slow down':data.slip>.28?'Wheel slip · ease steering':running?'Traverse in progress':'Rover standing by';
  return <main id="main-content" className="lunar-page">
    <div className="lunar-heading"><div><p className="kicker ink">THE MOON IS YOUR CLASSROOM</p><h1 tabIndex="-1">Take the wheel.</h1><p>A small rover. A whole new way to explore.</p></div><a className="text-link" href="#/mission/lunar-rover">Meet the real lunar rover ↗</a></div>
    <section ref={viewport} className="lunar-viewport" tabIndex="0" aria-label="Moon rover simulator. W A S D or arrow keys to drive. Space to brake. C for camera, E to collect, P to pause, R to return to base."
      aria-describedby="lunar-controls-guide" data-lenis-prevent onKeyDown={keyDown}
      onBlur={event=>{if(active.current&&!event.currentTarget.contains(event.relatedTarget))pause();}}>
      <div className="lunar-canvas" ref={canvasHost}/>
      <div className="lunar-control-background" aria-hidden="true"/>
      <div className="lunar-topbar"><div><span className="lunar-live-dot"/><strong>LUNAR TRAVERSE</strong><span className="lunar-sector"> / TRAINING SECTOR 01</span></div><span className="lunar-gravity">{GRAVITY} <small>m/s²</small> · ⅙ g</span></div>
      <div className="lunar-location"><span>SIMULATED LUNAR NEARSIDE</span><strong>{selected.name}</strong><p>{Math.round(distance)} m to {selected.id==='base'?'base':'next field station'} <span>↗</span></p></div>
      <div className={'lunar-navigation '+(mapOpen?'is-open':'')}>
        <button type="button" className="lunar-map-toggle" aria-label="Traverse map" aria-expanded={mapOpen} onClick={()=>setMapOpen(!mapOpen)}>Map {mapOpen?'−':'+'}</button>
        <div className="lunar-map-content"><div className="lunar-panel-label">TRAVERSE MAP <span>{data.collected.length}/3</span></div><TraverseMap data={data} target={selected}/>
          <div className="lunar-waypoints">{sites.slice(1).map(s=><div key={s.id} className={data.collected.includes(s.id)?'is-collected':selected.id===s.id?'is-target':''}><span>{data.collected.includes(s.id)?'✓':s.number}</span>{s.name}</div>)}</div>
        </div>
      </div>
      <div className="lunar-tools">
        <button type="button" disabled={!ready||!!error} onClick={()=>{engine.current?.camera();viewport.current?.focus({preventScroll:true});}} title="Change camera (C)" aria-label={`Change camera. Current view: ${cameraNames[data.view]}`}><Icon name="camera" size={17}/><span className="lunar-camera-label">{cameraNames[data.view]}</span><span className="lunar-camera-short" aria-hidden="true">{data.view==='chase'?'Chase':data.view==='driver'?'Driver':'Survey'}</span><kbd>C</kbd></button>
        <button type="button" disabled={!ready||!!error||!started} onClick={()=>running?pause():drive()}><Icon name={running?'pause':'play'} size={16}/>{running?'Pause':'Resume'} <kbd>P</kbd></button>
        <button type="button" disabled={!ready||!!error||!started} title="Recover at base (R)" onClick={()=>{clearInput();engine.current?.recover();viewport.current?.focus({preventScroll:true});}}><Icon name="replay" size={16}/>Recover <kbd>R</kbd></button>
        <button type="button" onClick={toggleFullscreen} aria-label={fullscreen?'Exit fullscreen':'Enter fullscreen'} title="Fullscreen"><Icon name="fullscreen" size={19}/></button>
      </div>
      {running&&<>
        <div className="lunar-drive-status" role="status">{status}</div>
        {data.nearest&&<button className="lunar-sample" type="button" disabled={!data.canCollect} onClick={()=>engine.current?.collect()}>{data.canCollect?'Collect field observation':'Brake to collect observation'} <kbd>E</kbd></button>}
        {complete&&<div className="lunar-success" role="status">Traverse complete. Three observations brought back to base. Keep exploring!</div>}
        {data.tipped&&<button className="lunar-recover" type="button" onClick={()=>{clearInput();engine.current?.recover();viewport.current?.focus();}}>Recover rover at base <kbd>R</kbd></button>}
        <div className="lunar-touch-controls">
          <div className="lunar-joystick" role="group" tabIndex="0" aria-label="Driving joystick. Drag up to accelerate, down to reverse, left or right to steer."
            onPointerDown={event=>{if(joystickPointer.current!==null)return;event.preventDefault();joystickPointer.current=event.pointerId;event.currentTarget.setPointerCapture(event.pointerId);moveStick(event);}}
            onPointerMove={moveStick} onPointerUp={releaseStick} onPointerCancel={releaseStick} onLostPointerCapture={releaseStick}>
            <span className="joystick-n">↑</span><span className="joystick-s">↓</span><span className="joystick-w">←</span><span className="joystick-e">→</span>
            <span className="lunar-stick" style={{transform:`translate(${stick.x}px,${stick.y}px)`}}/><span className="joystick-caption">DRIVE</span>
          </div>
          <button className="lunar-touch-brake" type="button" aria-label="Hold brake" title="Hold to brake" aria-pressed={!!data.braking}
            onPointerDown={event=>{event.preventDefault();event.currentTarget.setPointerCapture(event.pointerId);touch.current.brake=true;syncInput();}}
            onPointerUp={()=>{touch.current.brake=false;syncInput();}} onPointerCancel={()=>{touch.current.brake=false;syncInput();}} onLostPointerCapture={()=>{touch.current.brake=false;syncInput();}}
            onKeyDown={event=>{if(event.code==='Space'||event.code==='Enter'){event.preventDefault();touch.current.brake=true;syncInput();}}} onKeyUp={()=>{touch.current.brake=false;syncInput();}}><Icon name="brake" size={29}/><span>BRAKE</span></button>
        </div>
      </>}
      {(!running||error)&&<div className="lunar-overlay"><div className="lunar-start-card">
        <p className="lunar-eyebrow">{error?'GRAPHICS UNAVAILABLE':note?'FIELD NOTE':started?'TRAVERSE PAUSED':'YOUR NEXT SMALL STEP'}</p>
        <h2>{error?'Let’s get you driving.':note?note.name:started?'A moment on the Moon.':'Leave your first tracks.'}</h2>
        <p>{error||note?.description||(started?'Your rover is paused. Resume when you’re ready to continue exploring.':'Drive an Apollo-inspired rover across crater rims and dusty plains. Visit three science stations, collect observations, then find your way home.')}</p>
        {!started&&!error&&<div className="lunar-start-facts"><span>⅙ <small>EARTH GRAVITY</small></span><span>3 <small>SCIENCE STOPS</small></span><span>13 <small>KM/H DESIGN SPEED</small></span></div>}
        {!started&&!error&&<label className="lunar-quality">Graphics <select value={quality} onChange={event=>setQuality(event.target.value)}><option value="high">High detail</option><option value="balanced">Battery friendly</option></select></label>}
        {error?<button className="lunar-start" type="button" onClick={()=>{setNote(null);setSession(s=>s+1);}}>Reload simulator ↻</button>:<button className="lunar-start" type="button" disabled={!ready} onClick={drive}>{!ready?'Preparing lunar terrain…':started?'Continue traverse →':'Start driving →'}</button>}
        <p className="lunar-start-help">PC: WASD / arrows · Space to brake<br/>Mobile: drag the joystick · hold Brake</p>
      </div></div>}
      <div className="lunar-dashboard" aria-label="Rover telemetry">
        <div className="lunar-speed"><strong>{(Math.hypot(data.vx||0,data.vz||0)*3.6).toFixed(1)}</strong><span>KM/H <small>{data.speed<-.05?'REVERSE':'FORWARD'}</small></span></div>
        <div><span className="telemetry-label">TRAVERSE</span><strong>{Math.round(data.distance)} <small>m</small></strong></div>
        <div><span className="telemetry-label">SLOPE</span><strong className={data.slope>18?'lunar-warning':''}>{Math.round(data.slope)}<small>°</small></strong></div>
        <div className="lunar-contact"><span className="telemetry-label">GROUND CONTACT</span><strong>{data.contacts}<small> / 4 wheels</small></strong></div>
        <div className="lunar-desktop-keys"><span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Drive</span><span><kbd>SPACE</kbd> Brake</span></div>
      </div>
    </section>
    <div className="lunar-below"><div className="lunar-briefing"><p className="kicker ink">DRIVE WITH CURIOSITY</p><h2>Less gravity.<br/>More patience.</h2><p>Accelerate gently. Turn before you build up speed. Brake early, and choose a route around large rocks. On a slope, your rover can roll even when you release the throttle.</p><p>Follow the numbered beacons. Stop within 7 metres of a science station and press <kbd>E</kbd> or tap “Collect field observation”.</p>
      <details id="lunar-controls-guide"><summary>Controls &amp; simulation notes</summary><dl className="lunar-control-list"><dt>W / ↑</dt><dd>Accelerate</dd><dt>S / ↓</dt><dd>Slow down, then reverse</dd><dt>A D / ← →</dt><dd>Steer left / right</dd><dt>Space</dt><dd>Hold the brake</dd><dt>C</dt><dd>Cycle chase, driver and survey cameras</dd><dt>E</dt><dd>Collect a nearby observation while stopped</dd><dt>P / Escape</dt><dd>Pause / resume</dd><dt>R</dt><dd>Recover at base; keep your observations</dd></dl>
        <p>Click inside the simulator to use keyboard controls. On touch screens, drag the joystick and hold Brake. Leaving the simulator or switching tabs pauses driving.</p>
        <p>This is an educational approximation, with a fictional lunar landscape and Apollo-inspired rover. It models lunar gravity, traction limits, suspension, slopes and ballistic dust; it is not a validated vehicle engineering simulator. No outdoor engine sound is played in the airless setting. Graphics changes restart the traverse.</p>
        <p className="lunar-sources">Reference: <a href="https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/moon/" target="_blank" rel="noreferrer">NASA lunar gravity</a> · <a href="https://www.nasa.gov/wp-content/uploads/static/history/alsj/WOTM/WOTM-LRVPerformance.html" target="_blank" rel="noreferrer">Apollo rover handling</a></p>
      </details>
    </div><div className="lunar-journal"><div className="lunar-journal-heading"><h2>Your field notebook</h2><span>{data.collected.length} / 3</span></div>
      {sites.slice(1).map(site=><article key={site.id} className={data.collected.includes(site.id)?'is-collected':''}><span>{data.collected.includes(site.id)?'✓':site.number}</span><div><h3>{site.name}</h3><p>{data.collected.includes(site.id)?site.description:site.id==='regolith'?'Look closely at the ground beneath your wheels.':site.id==='rim'?'Find a careful path to the edge of an impact crater.':'Reach higher ground and look back at your traverse.'}</p></div></article>)}
      <p className="lunar-session-note">Observations stay with this traverse. Reloading starts a new expedition.</p>
    </div></div>
  </main>;
}
