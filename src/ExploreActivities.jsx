import React, {useEffect, useRef, useState} from 'react';
import Breadcrumbs from './Breadcrumbs';
import Icon from './Icon';
import {stories} from './stories';
import {challenges, instruments, lessons, platforms, scaleExamples} from './explorationActivities';
import './exploreActivities.css';

const activities = {
  '/scale': {Content: ScaleComparison, description: 'Compare six NASA spacecraft dimensions using the same ruler.'},
  '/builder': {Content: MissionBuilder, description: 'Choose a science question, then pair a spacecraft with an instrument that can investigate it.'},
  '/classroom': {Content: Classroom, description: 'Three 20–30 minute activities for ages 11–14. Work from mission evidence, compare designs, and defend a conclusion.'},
};

function ScaleComparison() {
  const [selected, setSelected] = useState(() => scaleExamples.map(({id}) => id));
  const [unit, setUnit] = useState('m');
  const visible = scaleExamples.filter(({id}) => selected.includes(id));
  const maximum = unit === 'm' ? 20 : 70;
  const units = meters => unit === 'm' ? meters : meters / 0.3048;

  return <>
    <div className="activity-controls">
      <fieldset>
        <legend>Spacecraft to compare</legend>
        <div className="activity-options">
          {scaleExamples.map(({id, name}) => <label key={id}>
            <input type="checkbox" checked={selected.includes(id)} onChange={event => {
              const checked = event.target.checked;
              setSelected(previous => checked ? [...previous, id] : previous.filter(item => item !== id));
            }}/>{name}
          </label>)}
        </div>
      </fieldset>
      <div className="activity-units">
        <label htmlFor="scale-unit">Units</label>
        <select id="scale-unit" value={unit} onChange={event => setUnit(event.target.value)}>
          <option value="m">Meters</option><option value="ft">Feet</option>
        </select>
        <button type="button" className="outline" onClick={() => setSelected(scaleExamples.map(({id}) => id))}>Show all</button>
      </div>
    </div>
    <figure className="spacecraft-chart">
      <figcaption>Each row identifies what was measured. All bars start at zero and use the ruler shown below.</figcaption>
      <p className="activity-count" role="status">{visible.length} {visible.length === 1 ? 'measurement' : 'measurements'} shown in {unit === 'm' ? 'meters' : 'feet'}</p>
      {visible.length > 0 ? <>
        <ul aria-label="Spacecraft dimensions">
          {visible.map(({id, name, meters, measurement, color, source}) => <li key={id} data-world={color}>
            <div className="scale-row-label">
              <a href={'#/mission/' + id}>{name}</a>
              <span>{measurement}</span>
              <strong>{Number(units(meters).toFixed(1))} {unit}</strong>
            </div>
            <div className="scale-track" aria-hidden="true">
              <span style={{width: (100 * units(meters) / maximum) + '%'}}/>
            </div>
            <a className="measure-source" href={source} target="_blank" rel="noreferrer">NASA dimensions for {name} <span aria-hidden="true">↗</span></a>
          </li>)}
        </ul>
        <div className="scale-ruler" aria-hidden="true">
          {[0, .25, .5, .75, 1].map(fraction => <span key={fraction}>{fraction * maximum}{fraction === 1 ? ' ' + unit : ''}</span>)}
        </div>
      </> : <p>Select a spacecraft above or choose Show all to restore the comparison.</p>}
    </figure>
  </>;
}

function MissionBuilder() {
  const [challengeId, setChallenge] = useState(challenges[0].id);
  const [platform, setPlatform] = useState('');
  const [instrument, setInstrument] = useState('');
  const [reviewed, setReviewed] = useState(false);
  const challenge = challenges.find(({id}) => id === challengeId);
  const ready = Boolean(platform && instrument);
  const goodPlatform = platform === challenge.platform;
  const goodInstrument = instrument === challenge.instrument;
  const matches = goodPlatform && goodInstrument;

  function clearPlan() {
    setPlatform('');
    setInstrument('');
    setReviewed(false);
  }

  function choices(label, options, value, setValue) {
    return <fieldset>
      <legend>{label}</legend>
      <div className="builder-choices">
        {options.map(([id, name, description]) => <label key={id}>
          <input type="radio" name={label} value={id} checked={value === id} onChange={() => {
            setValue(id);
            setReviewed(false);
          }}/>
          <span><strong>{name}</strong><small>{description}</small></span>
        </label>)}
      </div>
    </fieldset>;
  }

  return <form className="builder-form" onSubmit={event => { event.preventDefault(); setReviewed(true); }}>
    <div className="builder-question">
      <label htmlFor="science-question">Choose a destination</label>
      <select id="science-question" value={challengeId} onChange={event => { setChallenge(event.target.value); clearPlan(); }}>
        {challenges.map(({id, name}) => <option key={id} value={id}>{name}</option>)}
      </select>
      <h2 aria-live="polite">{challenge.question}</h2>
    </div>
    <div className="builder-grid">
      {choices('Choose a spacecraft', platforms, platform, setPlatform)}
      {choices('Choose an instrument', instruments, instrument, setInstrument)}
    </div>
    <div className="activity-actions">
      <button className="primary" type="submit" disabled={!ready}>Review mission plan</button>
      <button className="outline" type="button" onClick={clearPlan}>Reset selections</button>
    </div>
    <div role="status" aria-atomic="true" className="builder-feedback">
      {reviewed && <div className="builder-feedback-copy">
        <h2>{matches ? 'Your plan fits this question' : 'Refine your mission plan'}</h2>
        {matches ? <><p>{challenge.why}</p><p>{challenge.tradeoff}</p></> : <ul>
          {!goodPlatform && <li>{challenge.platformClue}</li>}
          {!goodInstrument && <li>{challenge.instrumentClue}</li>}
        </ul>}
      </div>}
    </div>
    {reviewed && matches && <a className="text-link" href={'#/mission/' + challenge.story + '?section=evidence'}>
      See the archive’s example <Icon name="arrow" size={17}/>
    </a>}
  </form>;
}

function Classroom() {
  return <>
    <div className="activity-actions classroom-actions">
      <button type="button" className="outline" onClick={() => window.print()}>Print activities</button>
      <a className="text-link" href="#/timeline">Open mission timeline <Icon name="arrow" size={17}/></a>
    </div>
    <div className="lesson-grid">
      {lessons.map(lesson => <article key={lesson.id} className="classroom-lesson" aria-labelledby={'lesson-' + lesson.id}>
        <p className="lesson-time">{lesson.time}</p>
        <h2 id={'lesson-' + lesson.id}>{lesson.title}</h2>
        <p className="lesson-goal">{lesson.goal}</p>
        <nav aria-label={'Sources for ' + lesson.title}>
          {lesson.stories.map(id => <a key={id} href={'#/mission/' + id + '?section=evidence'}>{stories.find(story => story.id === id).name}</a>)}
          <a href={'#' + lesson.tool[0]}>{lesson.tool[1]}</a>
        </nav>
        <ol>{lesson.tasks.map(task => <li key={task}>{task}</li>)}</ol>
        <details className="teacher-notes">
          <summary>Teacher notes and example answer</summary><p>{lesson.answer}</p>
        </details>
      </article>)}
    </div>
  </>;
}

export default function ExploreActivities({path, title}) {
  const heading = useRef(null);
  useEffect(() => { heading.current?.focus({preventScroll:true}); }, [path]);
  const {Content, description} = activities[path];
  return <main className="page-shell exploration-activity" id="main-content">
    <Breadcrumbs current={title} parent={{label:'Activities', href:'#/activities'}}/>
    <header className="page-intro">
      <h1 ref={heading} tabIndex="-1">{title}</h1>
      <p>{description}</p>
    </header>
    <Content/>
  </main>;
}
