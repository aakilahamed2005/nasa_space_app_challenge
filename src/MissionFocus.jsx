import React from 'react';

export default function MissionFocus({mission, clearHref, isVisible = true}) {
  return <div className="mission-focus">
    <p><strong>{isVisible ? 'Showing ' : 'Mission focus: '}{mission.name}</strong></p>
    <a className="filter-reset" href={clearHref}>Clear mission focus</a>
  </div>;
}
