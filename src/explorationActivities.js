export const scaleExamples = [
  {id: 'ingenuity', name: 'Ingenuity', meters: 1.2, measurement: 'Rotor diameter', color: 'mars',
    source: 'https://www.jpl.nasa.gov/news/press_kits/ingenuity/landing/quick_facts/'},
  {id: 'opportunity', name: 'Opportunity', meters: 1.6, measurement: 'Length, arm excluded', color: 'mars',
    source: 'https://mars.nasa.gov/internal_resources/698/'},
  {id: 'lunar-rover', name: 'Apollo Lunar Roving Vehicle', meters: 3.1, measurement: 'Vehicle length', color: 'moon',
    source: 'https://www.nasa.gov/wp-content/uploads/static/history/SP-4214/ch13-3.html'},
  {id: 'insight', name: 'InSight', meters: 6, measurement: 'Width with solar panels deployed', color: 'mars',
    source: 'https://www.jpl.nasa.gov/news/press_kits/insight/launch/mission/spacecraft/'},
  {id: 'eagle', name: 'Apollo Lunar Module', meters: 7, measurement: 'Height with both stages and landing legs extended', color: 'moon',
    source: 'https://www.nasa.gov/wp-content/uploads/static/history/Apollo204/spacecraft.html'},
  {id: 'dawn', name: 'Dawn', meters: 19.7, measurement: 'Tip-to-tip solar array span', color: 'beyond',
    source: 'https://science.nasa.gov/mission/dawn/technology/spacecraft/'},
];

export const challenges = [
  {
    id: 'moon', name: 'Moon', question: 'What can moonquakes tell us about the Moon’s interior?', story: 'alsep',
    platform: 'lander', instrument: 'seismometer', why: 'A fixed station couples the seismometer to the ground so it can record vibrations over time.',
    platformClue: 'The instrument needs to stay in contact with the same spot on the surface over time.',
    instrumentClue: 'Measure faint vibrations that travel through the ground.',
    tradeoff: 'A single station records one location. A network can compare when waves arrive at different sites.',
  },
  {
    id: 'mars', name: 'Mars', question: 'Which minerals in rocks could point to ancient water?', story: 'opportunity',
    platform: 'rover', instrument: 'spectrometer', why: 'A rover can visit different outcrops. A spectrometer helps identify the minerals in each target.',
    platformClue: 'Plan to visit several outcrops and compare their rocks up close.',
    instrumentClue: 'Choose an instrument that can identify minerals by their distinctive signals.',
    tradeoff: 'Mineral data are strongest when paired with images of the rocks and the layers in which they formed.',
  },
  {
    id: 'venus', name: 'Venus', question: 'Did a volcanic vent change while the spacecraft was observing it?', story: 'magellan',
    platform: 'orbiter', instrument: 'radar', why: 'An orbiter can pass over the vent again. Radar can image the surface through Venus’s clouds.',
    platformClue: 'The spacecraft needs to see the same vent on separate passes and survey the terrain around it.',
    instrumentClue: 'Choose an instrument whose signal can penetrate the clouds and map surface features.',
    tradeoff: 'Viewing angle affects how radar images look. Plan repeat observations that are easy to compare.',
  },
];

export const platforms = [
  ['lander', 'Stationary lander', 'Make repeated measurements at one site.'],
  ['rover', 'Rover', 'Drive between targets on the surface.'],
  ['orbiter', 'Orbiter', 'Survey from above on repeated passes.'],
];

export const instruments = [
  ['seismometer', 'Seismometer', 'Record ground motion.'],
  ['spectrometer', 'Spectrometer', 'Identify materials from patterns in measured signals.'],
  ['radar', 'Imaging radar', 'Send radio waves and map the echoes.'],
];

export const lessons = [
  {
    id: 'water', title: 'Make a case for ancient water', time: '25 min', tool: ['/builder', 'Open Mission Builder'],
    goal: 'Use observations to support a claim and identify what the evidence leaves unanswered.',
    stories: ['opportunity', 'viking2'],
    tasks: [
      'Read both evidence trails. Record one instrument and one observation from each mission.',
      'Sort the observations into evidence of modern seasonal water and evidence of ancient liquid water.',
      'Write a claim about ancient Mars, cite an observation, and explain what further measurement would strengthen the claim.',
    ],
    answer: 'Viking 2 imaged water frost that returned at nearly the same time of year. Opportunity found hematite concentrated in small spheres, supporting the interpretation that liquid water once affected the rock. The observations describe different forms of water at different times.',
  },
  {
    id: 'size', title: 'Draw spacecraft to scale', time: '20 min', tool: ['/scale', 'Open Scale Comparison'],
    goal: 'Use a single scale to compare three engineering designs.',
    stories: ['ingenuity', 'lunar-rover', 'dawn'],
    tasks: [
      'In Scale Comparison, select Ingenuity, the Apollo rover, and Dawn. Write down what part or dimension each measurement describes.',
      'On grid paper, let one centimeter represent two meters. Draw a line for each craft’s measurement.',
      'Explain why Dawn’s span is so large and why a large rotor can help a small helicopter fly in thin air.',
    ],
    answer: 'The lines should measure about 0.6 cm, 1.55 cm, and 9.85 cm, respectively. Dawn uses large solar arrays to power its systems and ion propulsion. Ingenuity’s large rotor helps it move enough air to generate lift in Mars’s thin atmosphere.',
  },
  {
    id: 'buried', title: 'Study places you can’t see directly', time: '30 min', tool: ['/builder', 'Open Mission Builder'],
    goal: 'Explain how two teams used indirect evidence to study hidden interiors.',
    stories: ['alsep', 'galileo'],
    tasks: [
      'For each mission, write down what the instrument observed and what researchers inferred.',
      'Use the Moon challenge in Mission Builder. Describe a benefit of placing several instruments at different sites.',
      'Propose one follow-up measurement that might test the ocean explanation at Europa.',
    ],
    answer: 'Apollo’s seismometers recorded ground motion. Wave arrival times can reveal properties of the hidden interior. Galileo’s magnetometer recorded changes near Europa that are consistent with a conductive layer such as a salty ocean. Repeating magnetic measurements from different flyby paths can help test that explanation.',
  },
];
