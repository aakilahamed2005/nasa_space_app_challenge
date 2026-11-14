import React from 'react';
import {missionEvidence} from './missionEvidence.js';
import './missionEvidence.css';

const stages = [
  ['hardware', 'Hardware'],
  ['measurement', 'Measurement'],
  ['discovery', 'What we learned'],
  ['impact', 'Why it mattered'],
];

export default function MissionEvidence({missionId}) {
  const evidence = missionEvidence[missionId];
  const [sourceLabel, sourceUrl] = evidence.source;

  return <section id="evidence" className="mission-evidence" tabIndex="-1" aria-labelledby="evidence-title">
    <h2 id="evidence-title">Evidence trail</h2>
    <ol className="evidence-stages">
      {stages.map(([key, label]) => <li key={key}>
        <div className="evidence-stage">
          <h3>{label}</h3>
          <p>{evidence[key]}</p>
        </div>
      </li>)}
    </ol>
    <a className="evidence-source" href={sourceUrl} target="_blank" rel="noreferrer">
      {sourceLabel} <span aria-hidden="true">↗</span>
    </a>
  </section>;
}
