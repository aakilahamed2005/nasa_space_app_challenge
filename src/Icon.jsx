import React from 'react';
export default function Icon({name, size = 20}) {
  const paths = {
    search: 'M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',
    filter: 'M4 6h16M7 12h10m-7 6h4M8 4v4m8 2v4m-4 2v4',
    arrow: 'M4 12h15m-6-6 6 6-6 6',
    down: 'M12 4v15m-6-6 6 6 6-6',
    close: 'm6 6 12 12M18 6 6 18',
    menu: 'M4 6h16M4 12h16M4 18h16',
    book: 'M12 6c-2-2-6-2-9-1v15c3-1 7-1 9 1m0-15c2-2 6-2 9-1v15c-3-1-7-1-9 1V6',
    pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Zm-5.5 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
    timeline: 'M6 6v4m0 4v4M8 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm0 8a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm0 8a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM11 4h9m-9 8h6m-6 8h9',
    ruler: 'M3 16 16 3l5 5L8 21ZM6 13l2 2m1-5 3 3m0-6 2 2m1-5 3 3',
    missionBuilder: 'm9 12 3 3c6-2 9-6 9-12-6 0-10 3-12 9ZM9 9H5l-2 5h6m6 1v4l-5 2v-6M17 7h.01M2 19h5m-2.5-2.5v5',
    classroom: 'M3 3h18v13H3ZM12 16v5m-5 0h10M7 7h10M7 11h6',
    missionEnded: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9h6v6H9Z',
    contactLost: 'M3 9a8 8 0 0 0 11 11L3 9ZM8.5 14.5l5-5M8 20l-2 2h10M17 3l5 5m0-5-5 5',
    lander: 'M8 9h8v6H8ZM12 9V4m-3 0h6M8 13l-4 7m12-7 4 7M2 20h5m10 0h5',
    atmosphericEntry: 'm14 4 6 6-5 5-6-6ZM4 3l4 4M3 8l3 3M9 2l3 3M3 21c5-5 13-5 18 0M6 23c4-3 8-3 12 0',
    clock: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    play: 'm8 5 12 7-12 7Z',
    pause: 'M9 5v14m6-14v14',
    brake: 'M5 4a11 11 0 0 0 0 16M19 4a11 11 0 0 1 0 16M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0ZM12 9v4m0 2.5v.1',
    camera: 'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    fullscreen: 'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',
    replay: 'M4 12a8 8 0 1 1 2.3 5.7M4 6v6h6',
    globe: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0m0 0h18M12 3c2.5 2.7 3.5 5.7 3.5 9s-1 6.3-3.5 9c-2.5-2.7-3.5-5.7-3.5-9S9.5 5.7 12 3Z',
    moon: 'M19.8 15.1A8.4 8.4 0 0 1 8.9 4.2a8.3 8.3 0 1 0 10.9 10.9Z',
    mars: 'M8.5 4.1a8.5 8.5 0 1 0 7 15.8 8.5 8.5 0 0 0-7-15.8Zm-3 9.2c4.7 1 8.7.7 13.7-2.5M8.7 7.3h.1m7 9h.1',
    star: 'M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z',
    cube: 'm12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5m8 4.5v9',
    check: 'm5 12 4 4L19 6'
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]}/></svg>;
}

