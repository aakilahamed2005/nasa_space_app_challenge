const apolloSites = 'https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_sites.html';
const vikingSites = 'https://pds.nasa.gov/data/pds4/context-pds4/investigation/mission.viking_2.1.xml';

// Coordinates are latitude and east-positive longitude. Nearby Apollo 15 hardware
// shares a pin at the lander because the pieces overlap at this scale.
export const surfaceSites = [
  {world: 'Moon', name: 'Tranquility Base', lat: 0.67416, lon: 23.47314, kind: 'Landing site',
    missions: ['eagle'], source: apolloSites, precision: 5, referenceFrame: 'LRO Mean Earth/Polar Axis · DE421'},
  {world: 'Moon', name: 'Hadley–Apennine', lat: 26.13239, lon: 3.63330, kind: 'Landing site',
    missions: ['falcon', 'lunar-rover', 'alsep'], source: apolloSites, precision: 5, referenceFrame: 'LRO Mean Earth/Polar Axis · DE421',
    note: 'The shared pin marks Falcon’s landing site. The rover and ALSEP are nearby.'},
  {world: 'Mars', name: 'Perseverance Valley', lat: -2.28, lon: -5.20, kind: 'Approximate location',
    missions: ['opportunity'], precision: 2, markerLabel: 'Endeavour region', coordinateLabel: 'Endeavour Crater centre · regional reference', referenceFrame: 'USGS / IAU · Planetocentric', source: 'https://science.nasa.gov/photojournal/opportunitys-final-traverse-map/',
    coordinatesSource: 'https://planetarynames.wr.usgs.gov/Feature/14501',
    note: 'These are the coordinates of Endeavour Crater’s centre, not Opportunity’s final position. NASA’s traverse map places its last operating site in Perseverance Valley on the western rim.'},
  {world: 'Mars', name: 'Valinor Hills', lat: 18.41, lon: 77.69, kind: 'Approximate location',
    missions: ['ingenuity'], precision: 2, markerLabel: 'Jezero region', coordinateLabel: 'Jezero Crater centre · regional reference', referenceFrame: 'USGS / IAU · Planetocentric', source: 'https://science.nasa.gov/blog/farewell-to-our-flying-friend-and-closing-in-on-the-crater-rim/',
    coordinatesSource: 'https://planetarynames.wr.usgs.gov/Feature/14300',
    note: 'These are the coordinates of Jezero Crater’s centre, not Ingenuity’s final position. NASA identifies the final airfield as Valinor Hills in Neretva Vallis. This regional marker does not claim to locate that airfield precisely.'},
  {world: 'Mars', name: 'Chryse Planitia', lat: 22.270, lon: -48.264, kind: 'Landing site',
    missions: ['viking1'], source: vikingSites, precision: 3, referenceFrame: 'NASA PDS · Areocentric (planetocentric)', note: 'Uses the revised areocentric location in the PDS Viking mission record (version 2.1), rather than older mission-summary values.'},
  {world: 'Mars', name: 'Utopia Planitia', lat: 47.669, lon: 133.968, kind: 'Landing site',
    missions: ['viking2'], source: vikingSites, precision: 3, referenceFrame: 'NASA PDS · Areocentric (planetocentric)', note: 'PDS gives 226.032° W, equivalent to 133.968° E. Uses the revised areocentric position, rather than older mission-summary values.'},
  {world: 'Mars', name: 'Elysium Planitia', lat: 4.50, lon: 135.62, kind: 'Landing site',
    missions: ['insight'], precision: 2, referenceFrame: 'NASA Mars24 · Rounded landing coordinates', source: 'https://www.giss.nasa.gov/tools/mars24/help/landers.html'},
];

export const locationTypes = {
  eagle: 'Landing site · Abandoned hardware',
  falcon: 'Landing site · Abandoned hardware',
  'lunar-rover': 'Abandoned hardware',
  alsep: 'Abandoned hardware',
  opportunity: 'Abandoned hardware',
  ingenuity: 'Abandoned hardware',
  viking1: 'Landing site · Abandoned hardware',
  viking2: 'Landing site · Abandoned hardware',
  insight: 'Landing site · Abandoned hardware',
  dawn: 'Orbiter',
  near: 'Landing site · Abandoned hardware',
  pioneer: 'Jupiter flyby',
  kepler: 'Space telescope · Solar orbit',
  mgs: 'Orbiter',
  magellan: 'Orbiter · Atmospheric entry',
  galileo: 'Orbiter · Atmospheric entry',
  spitzer: 'Space telescope · Solar orbit',
};

export function locationLabel(id) {
  if (id === 'pioneer') return 'Last known trajectory';
  if (['opportunity', 'mgs'].includes(id)) return 'Last known location';
  if (['lunar-rover', 'alsep', 'ingenuity'].includes(id)) return 'Approximate location';
  if (['dawn', 'magellan', 'galileo'].includes(id)) return 'Mission end location';
  if (['kepler', 'spitzer'].includes(id)) return 'Orbit at retirement';
  return 'Final location';
}

// These groups describe the recorded outcome, including cases where tracking ended.
export const missionOutcomes = [
  {id: 'moon', label: 'On the Moon', description: 'Landing stages, a rover, and science instruments were left at Apollo landing sites.', missions: ['eagle', 'falcon', 'lunar-rover', 'alsep']},
  {id: 'mars', label: 'On Mars', description: 'Landers stayed at their landing sites. The rover and helicopter stopped at their last operating sites.', missions: ['opportunity', 'ingenuity', 'viking1', 'viking2', 'insight']},
  {id: 'eros', label: 'On an asteroid', description: 'NEAR Shoemaker touched down on Eros and sent measurements from the surface.', missions: ['near']},
  {id: 'orbit', label: 'Orbits at mission end', description: 'Dawn ended operations in orbit around Ceres. Kepler and Spitzer were retired in orbits around the Sun.', missions: ['dawn', 'kepler', 'spitzer']},
  {id: 'entry', label: 'Atmospheric entry', description: 'Magellan and Galileo were directed into planetary atmospheres and destroyed during entry.', missions: ['magellan', 'galileo']},
  {id: 'lost', label: 'Contact lost in orbit', description: 'Mars Global Surveyor was orbiting Mars when it fell silent. Its recorded location is the orbit at last contact.', missions: ['mgs']},
  {id: 'outbound', label: 'Outbound trajectory', description: 'Pioneer 10 was moving away from the Sun when Earth received its last signal. The trajectory describes its path.', missions: ['pioneer']},
];

export const worldMaps = {
  Moon: {
    bounds: {west: -180, east: 180, north: 90, south: -90},
    image: '/map-moon.jpg',
    heightImage: '/map-moon-height.jpg',
    credit: 'NASA Scientific Visualization Studio',
    source: 'https://svs.gsfc.nasa.gov/4720/',
  },
  Mars: {
    bounds: {west: -180, east: 180, north: 90, south: -90},
    image: '/map-mars.jpg',
    credit: 'Caltech/JPL/USGS · Viking mosaic',
    source: 'https://space.jpl.nasa.gov/tmaps/mars.html',
  },
};
