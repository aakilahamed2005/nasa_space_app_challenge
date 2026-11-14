import React from 'react';
import {missionComparisons} from './missionComparisons';
import './missionComparison.css';

const rows = [
  ['duration', 'Mission duration'],
  ['objective', 'Objectives and discoveries'],
  ['ending', 'How it ended'],
  ['destination', 'Destination and final outcome'],
];

export default function MissionComparison({missionId, actualSource}) {
  const comparison = missionComparisons[missionId];
  const [label, url] = comparison.source;
  const [actualLabel, actualUrl] = actualSource;
  return <section id="comparison" className="mission-comparison" tabIndex="-1" aria-labelledby="comparison-title">
    <h2 id="comparison-title">Planned vs. actual</h2>
    <table aria-labelledby="comparison-title">
      <colgroup><col/><col/></colgroup>
      <thead><tr><th scope="col">Planned</th><th scope="col">Actual</th></tr></thead>
      {rows.map(([key, title]) => <tbody key={key} aria-labelledby={'comparison-' + key}>
        <tr className="comparison-topic"><th id={'comparison-' + key} scope="rowgroup" colSpan={2}>{title}</th></tr>
        <tr><td>{comparison[key][0]}</td><td>{comparison[key][1]}</td></tr>
      </tbody>)}
    </table>
    <ul className="comparison-sources" aria-label="Comparison sources">
      <li><a href={url} target="_blank" rel="noreferrer">{label} <span aria-hidden="true">↗</span></a></li>
      {actualUrl !== url && <li><a href={actualUrl} target="_blank" rel="noreferrer">{actualLabel} <span aria-hidden="true">↗</span></a></li>}
    </ul>
  </section>;
}
