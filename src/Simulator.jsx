import React,{lazy,Suspense,useState} from 'react';
import './simulator.css';
const Moon=lazy(()=>import('./LunarSimulator'));
const Mars=lazy(()=>import('./MarsSimulator'));
export default function Simulator(){
  const [world,setWorld]=useState('moon');
  return <div className="simulator-hub"><nav className="simulator-switch" aria-label="Choose a simulation"><div><span className="kicker ink">OFFWORLD / FLIGHT & FIELD SCHOOL</span><p>Choose your next expedition.</p></div><div className="simulator-worlds"><button type="button" aria-pressed={world==='moon'} onClick={()=>setWorld('moon')}><span aria-hidden="true">☾</span><span>Moon<small>ROVER TRAVERSE</small></span></button><button type="button" aria-pressed={world==='mars'} onClick={()=>setWorld('mars')}><span className="mars-disc" aria-hidden="true"/><span>Mars<small>BOOSTER FLIGHT</small></span></button></div></nav><Suspense fallback={<main id="main-content" className="simulator-loading">Preparing your expedition…</main>}>{world==='moon'?<Moon/>:<Mars/>}</Suspense></div>;
}
