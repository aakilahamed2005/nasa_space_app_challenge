// NASA GLBs are self-contained and fetched only when a visitor opens the 3D viewer.
// All 13 GLBs matched Git blob hashes in nasa/NASA-3D-Resources on 2026-11-14.
const base = 'https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/';
const nasaModel = (asset, folder, bytes, note = 'NASA visualization model. Explore the spacecraft’s overall shape and hardware.') => ({
  asset, bytes, official: true, label: 'NASA 3D model', creditUrl: base + encodeURIComponent(folder), source: base + encodeURIComponent(folder), note,
  sizeLabel: bytes < 1000000 ? `${Math.round(bytes / 1000)} KB` : `${(bytes / 1000000).toFixed(1)} MB`,
});
const apollo = nasaModel('apollo', 'Apollo Lunar Module', 716840,
  'NASA’s full lunar module model shows both stages before ascent. Only the lower descent stage remains at the landing site. This shared model illustrates the Apollo design, not every mission-specific detail.');
const viking = nasaModel('viking', 'Viking Lander', 1849384,
  'NASA’s Viking lander model represents the design shared by Viking 1 and Viking 2. The two landers explored different sites.');

export const modelCatalog = {
  eagle: apollo,
  falcon: apollo,
  alsep: {
    label: 'Educational 3D reconstruction', official: false, bytes: 0, sizeLabel: 'Built in',
    creditUrl: 'https://www.nasa.gov/wp-content/uploads/static/history/alsj/HamishALSEP.html',
    source: 'https://www.nasa.gov/wp-content/uploads/static/history/alsj/HamishALSEP.html',
    note: 'A simplified reconstruction of the central station, seismometer, heat-flow experiment and power generator. Instrument spacing is compressed for viewing; this is not a survey of the landing site or a complete ALSEP array.',
  },
  'lunar-rover': {
    label: 'Educational 3D reconstruction', official: false, bytes: 0, sizeLabel: 'Built in',
    creditUrl: 'https://www.nasa.gov/image-article/apollo-15-lunar-module-rover/',
    source: 'https://www.nasa.gov/image-article/apollo-15-lunar-module-rover/',
    note: 'A simplified reconstruction of the Apollo rover’s four wheels, two seats and communications equipment, based on NASA imagery. It is not a dimensional engineering model.',
  },
  opportunity: nasaModel('opportunity', 'Mars Exploration Rover - Opportunity (MER-B)', 36668),
  ingenuity: nasaModel('ingenuity', 'Ingenuity Mars Helicopter', 2019408),
  viking1: viking,
  viking2: viking,
  insight: nasaModel('insight', 'InSight Cruise Lander', 3949036,
    'NASA’s landed InSight model shows the arm and solar panels deployed before the science instruments were set on the ground.'),
  dawn: nasaModel('dawn', 'Dawn', 927020),
  near: nasaModel('near', 'NEAR Shoemaker', 701808),
  pioneer: nasaModel('pioneer', 'Pioneer 10', 2049840),
  kepler: nasaModel('kepler', 'Kepler (A)', 2003276),
  mgs: nasaModel('mgs', 'Mars Global Surveyor', 1921268),
  magellan: nasaModel('magellan', 'Magellan', 3156768),
  galileo: nasaModel('galileo', 'Galileo', 248532),
  spitzer: nasaModel('spitzer', 'Spitzer Space Telescope', 251388),
};
