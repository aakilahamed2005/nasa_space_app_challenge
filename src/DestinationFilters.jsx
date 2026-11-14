import React from 'react';

const destinations = [['All', 'All worlds'], ['Moon', 'Moon'], ['Mars', 'Mars'], ['Beyond', 'Beyond']];

export function matchesDestination(world, filter) {
  if (filter === 'Beyond') return world !== 'Moon' && world !== 'Mars';
  return filter === 'All' || world === filter;
}

export function DestinationFilters({value, onChange}) {
  return <div className="filters" role="group" aria-label="Filter by destination">
    {destinations.map(([destination, label]) =>
      <button key={destination} type="button" aria-pressed={value === destination} onClick={() => onChange(destination)}>
        {label}
      </button>)}
  </div>;
}
