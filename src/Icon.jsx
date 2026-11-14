import React from 'react';
export default function Icon({name, size = 20}) {
  const paths = {
    arrow: 'M4 12h15m-6-6 6 6-6 6',
    down: 'M12 4v15m-6-6 6 6 6-6',
    close: 'm6 6 12 12M18 6 6 18',
    menu: 'M4 6h16M4 12h16M4 18h16',
    clock: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    globe: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0m0 0h18M12 3c2.5 2.7 3.5 5.7 3.5 9s-1 6.3-3.5 9c-2.5-2.7-3.5-5.7-3.5-9S9.5 5.7 12 3Z',
    moon: 'M19.8 15.1A8.4 8.4 0 0 1 8.9 4.2a8.3 8.3 0 1 0 10.9 10.9Z',
    mars: 'M8.5 4.1a8.5 8.5 0 1 0 7 15.8 8.5 8.5 0 0 0-7-15.8Zm-3 9.2c4.7 1 8.7.7 13.7-2.5M8.7 7.3h.1m7 9h.1',
    star: 'M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z',
    cube: 'm12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5m8 4.5v9',
    check: 'm5 12 4 4L19 6'
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}

