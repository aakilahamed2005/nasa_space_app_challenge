import React, {useRef, useState} from 'react';
import {scaleExamples} from './explorationActivities';
import MeasurementDiagram from './MeasurementDiagram';
import {estimateResult, formatDimension, fromDisplayUnits, scaleMaximum, toDisplayUnits} from './scaleMath';
import './scaleComparison.css';

function Source({item}) {
  return <a className="measure-source" href={item.source} target="_blank" rel="noopener noreferrer">NASA dimensions for {item.name} <span aria-hidden="true">↗</span></a>;
}
function DiagramDetails({item}) {
  const [open, setOpen] = useState(false);
  return <details className="scale-diagram-details" onToggle={event=>setOpen(event.currentTarget.open)}>
    <summary>What is measured?</summary>{open&&<MeasurementDiagram item={item}/>}
  </details>;
}
function Ruler({maximum, unit}) {
  return <div className="scale-ruler" aria-hidden="true">{[0,.25,.5,.75,1].map(fraction=><span key={fraction}>{Number((fraction*maximum).toFixed(2))}{fraction===1?' '+unit:''}</span>)}</div>;
}
function HumanFigure() {
  return <svg viewBox="0 0 24 48" width="24" height="48" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><circle cx="12" cy="7" r="4"/><path d="M12 13v16m-6-13-3 12m15-12 3 12M6 16h12M12 29 7 44m5-15 5 15"/></svg>;
}

export function GuessSize({unit}) {
  const [question, setQuestion] = useState(0), [guess, setGuess] = useState(5), [revealed,setRevealed]=useState(false);
  const input = useRef(null), item = scaleExamples[question], result = estimateResult(guess,item.meters);
  const max = toDisplayUnits(20,unit);
  const differenceInUnits = toDisplayUnits(result.difference,unit);
  const differenceLabel = differenceInUnits < .01 ? `less than 0.01 ${unit}` : `${Number(differenceInUnits.toFixed(2))} ${unit}`;
  function choose(index){setQuestion(index);setGuess(5);setRevealed(false);}
  return <section className="scale-challenge" aria-labelledby="guess-title">
    <div className="guess-heading"><div><p className="kicker ink">ESTIMATE. REVEAL. EXPLORE.</p><h2 id="guess-title">How big do you think it is?</h2></div><label>Spacecraft<select value={question} onChange={event=>choose(Number(event.target.value))}>{scaleExamples.map((example,index)=><option key={example.id} value={index}>{example.name}</option>)}</select></label></div>
    <div className="guess-layout"><MeasurementDiagram key={item.id} item={item}/><div className="guess-controls">
      <p>Estimate <strong>{item.name}’s {item.measurement.toLowerCase()}</strong>.</p>
      <label className="guess-value" htmlFor="size-guess">Your estimate <output>{formatDimension(guess,unit)}</output></label>
      <input ref={input} id="size-guess" type="range" min="0" max={max} step="0.1" value={Number(toDisplayUnits(guess,unit).toFixed(1))} aria-valuetext={formatDimension(guess,unit)} disabled={revealed}
        onChange={event=>setGuess(fromDisplayUnits(Number(event.target.value),unit))}/>
      <div className="guess-endpoints" aria-hidden="true"><span>0 {unit}</span><span>{Number(max.toFixed(1))} {unit}</span></div>
      <div className="guess-actions">{!revealed?<button type="button" className="primary" onClick={()=>setRevealed(true)}>Reveal the measurement</button>:<><button type="button" className="primary" onClick={()=>{choose((question+1)%scaleExamples.length);requestAnimationFrame(()=>input.current?.focus());}}>Try another spacecraft</button><button type="button" className="text-link" onClick={()=>{setRevealed(false);requestAnimationFrame(()=>input.current?.focus());}}>Try again</button></>}</div>
    </div></div>
    <div className="guess-result" role="status" aria-atomic="true">{revealed&&<>
      <h3>{result.direction==='equal'?'You matched the published measurement!':result.percent<=10?'A close estimate!':'Here’s how they compare.'}</h3>
      <p>The published <strong>{item.measurement.toLowerCase()}</strong> is <strong>{formatDimension(item.meters,unit)}</strong>. {result.direction!=='equal'&&<>Your estimate was {differenceLabel} {result.direction} the measurement (about {result.percent < 1 ? '<1' : Math.round(result.percent)}%).</>}</p>
      <div className="guess-answer-bars">{[['Your estimate',guess],['Published measurement',item.meters]].map(([label,meters])=><div key={label}><span>{label} · {formatDimension(meters,unit)}</span><div className="scale-track" aria-hidden="true"><span style={{width:toDisplayUnits(meters,unit)/max*100+'%'}}/></div></div>)}<Ruler maximum={max} unit={unit}/></div>
      <Source item={item}/>
    </>}</div>
    <p className="scale-fine-print">An estimate is a starting point. The diagram identifies the measured part; its drawing size does not reveal the answer.</p>
  </section>;
}

export default function ScaleComparison() {
  const [mode,setMode]=useState('explore'), [unit,setUnit]=useState('m');
  const [selected,setSelected]=useState(()=>scaleExamples.map(item=>item.id)), [pairMode,setPairMode]=useState(false), [pair,setPair]=useState(['ingenuity','dawn']);
  const [showHuman,setShowHuman]=useState(false), [height,setHeight]=useState(1.6), [fit,setFit]=useState(false);
  const visible=pairMode?pair.map(id=>scaleExamples.find(item=>item.id===id)):scaleExamples.filter(item=>selected.includes(item.id));
  const maximum=scaleMaximum(visible,unit,fit,showHuman?height:0);
  const larger=pairMode?[...visible].sort((a,b)=>b.meters-a.meters):null;
  function choosePair(index,id){setPair(previous=>{const next=[...previous],other=1-index;if(next[other]===id)next[other]=next[index];next[index]=id;return next;});}
  return <div className="scale-lab">
    <div className="scale-mode-row"><div className="filters scale-modes" role="group" aria-label="Scale activity"><button type="button" aria-pressed={mode==='explore'} onClick={()=>setMode('explore')}>Explore scale</button><button type="button" aria-pressed={mode==='guess'} onClick={()=>setMode('guess')}>Guess the size</button></div><label className="scale-unit">Units<select value={unit} onChange={event=>setUnit(event.target.value)}><option value="m">Meters</option><option value="ft">Feet</option></select></label></div>
    {mode==='guess'?<GuessSize unit={unit}/>:<>
      <div className="scale-selection-row"><label className="scale-check"><input type="checkbox" checked={pairMode} onChange={event=>setPairMode(event.target.checked)}/>Compare two spacecraft</label>
        {!pairMode&&<details className="scale-picker"><summary>Choose spacecraft <span>{selected.length} selected</span></summary><fieldset><legend className="visually-hidden">Spacecraft to compare</legend><div className="activity-options">{scaleExamples.map(item=><label key={item.id}><input type="checkbox" checked={selected.includes(item.id)} onChange={event=>{const checked=event.target.checked;setSelected(previous=>checked?[...previous,item.id]:previous.filter(id=>id!==item.id));}}/>{item.name}</label>)}</div><button className="text-link" type="button" onClick={()=>setSelected(scaleExamples.map(item=>item.id))}>Show all</button></fieldset></details>}
      </div>
      {pairMode&&<div className="scale-pair-selectors">{pair.map((id,index)=><label key={index}>Spacecraft {index+1}<select value={id} onChange={event=>choosePair(index,event.target.value)}>{scaleExamples.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>)}</div>}
      <details className="scale-human-options"><summary>Compare with a person <span>{showHuman?formatDimension(height,unit):'Optional reference'}</span></summary><div><label className="scale-check"><input type="checkbox" checked={showHuman} onChange={event=>setShowHuman(event.target.checked)}/>Show height reference</label><label htmlFor="reference-height">Reference height <strong>{formatDimension(height,unit)}</strong></label><input id="reference-height" type="range" min="80" max="220" step="1" value={Math.round(height*100)} aria-valuetext={formatDimension(height,unit)} onChange={event=>{setHeight(Number(event.target.value)/100);setShowHuman(true);}}/><p>Adjust an example height, or use your own. It stays on this page and isn’t saved.</p></div></details>
      <figure className="spacecraft-chart scale-comparison-chart">
        <figcaption>Compare the labelled dimensions on one ruler. Height, length and span measure different parts of a spacecraft.</figcaption>
        <div className="scale-chart-heading"><p className="activity-count" role="status">{visible.length} {visible.length===1?'measurement':'measurements'} shown in {unit==='m'?'meters':'feet'}</p><label className="scale-check"><input type="checkbox" checked={fit} onChange={event=>setFit(event.target.checked)}/>Fit selected dimensions</label></div>
        {(visible.length>0||showHuman)&&<div className="scale-sticky-ruler"><span>SHARED RULER · 0–{maximum} {unit}</span><Ruler maximum={maximum} unit={unit}/></div>}
        {showHuman&&<div className="scale-human-row"><div><HumanFigure/><span><strong>Person’s height reference</strong><small>{formatDimension(height,unit)} · shown as a length on the same ruler</small></span></div><div className="scale-track reference-track" aria-hidden="true"><span style={{width:toDisplayUnits(height,unit)/maximum*100+'%'}}/></div></div>}
        {visible.length?<ul aria-label="Spacecraft dimensions">{visible.map(item=><li key={item.id} data-world={item.color}>
          <div className="scale-row-label"><a href={'#/mission/'+item.id}>{item.name}</a><strong>{formatDimension(item.meters,unit)}</strong></div><p className="scale-measurement">{item.measurement}</p>
          <div className="scale-track" aria-hidden="true"><span style={{width:toDisplayUnits(item.meters,unit)/maximum*100+'%'}}/></div>
          {showHuman&&<p className="scale-human-ratio">This dimension is about {(item.meters/height).toFixed(1)} × the selected person’s height.</p>}
          <div className="scale-row-foot"><Source item={item}/><DiagramDetails item={item}/></div>
        </li>)}</ul>:<div className="scale-empty"><p>Choose a spacecraft to start comparing.</p><button type="button" className="outline" onClick={()=>setSelected(scaleExamples.map(item=>item.id))}>Show all spacecraft</button></div>}
        {larger&&<div className="scale-pair-insight" role="status"><strong>{(larger[0].meters/larger[1].meters).toFixed(1)} × the measured dimension</strong><p>{larger[0].name}’s {larger[0].measurement.toLowerCase()} is about {(larger[0].meters/larger[1].meters).toFixed(1)} times {larger[1].name}’s {larger[1].measurement.toLowerCase()}. This compares these dimensions, not overall size or mass.</p></div>}
      </figure>
    </>}
  </div>;
}
