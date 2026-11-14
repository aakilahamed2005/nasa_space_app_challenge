import {addedStories} from './addedStories';

const originalStories = [
  {
    id: 'eagle', number: '01', world: 'Moon', mission: 'Apollo 11', year: '1969',
    name: 'Eagle’s descent stage', title: 'The landing gear that stayed behind',
    blurb: 'One half of Eagle lifted off. The other had one last job.',
    site: 'Tranquility Base', status: 'Descent stage remains on the Moon',
    image: '/eagle.webp', alt: 'Apollo 11 lunar module Eagle photographed on the lunar surface', credit: 'NASA · Apollo 11 photograph',
    source: 'https://science.nasa.gov/resource/view-apollo-11-lunar-module-as-it-rested-on-lunar-surface/',
    links: [['Apollo 11 mission', 'https://www.nasa.gov/mission/apollo-11/'], ['Eagle seen from orbit', 'https://science.nasa.gov/resource/apollo-11-landing-site-from-dawn-to-dusk/']],
    chapters: [
      ['A place to land', 'July 1969. Neil Armstrong and Buzz Aldrin have a problem: the Moon has no runway. Eagle’s lower half carries a rocket engine that slows the spacecraft until its four padded feet can touch the dust.'],
      ['A place to launch', 'When it is time to leave, the astronauts fire the engine in Eagle’s upper half. The lower half stays put and acts as a launch platform. They head back to lunar orbit with rocks and soil packed for study on Earth.'],
      ['A landmark in the dust', 'Decades later, NASA’s Lunar Reconnaissance Orbiter photographed Tranquility Base. Eagle’s descent stage and the paths the astronauts walked are visible from orbit.']
    ],
    parts: [['Footpads', 'Wide pads helped spread the load across the lunar soil.'], ['Descent engine', 'The engine slowed Eagle as it approached the surface.'], ['Ascent stage', 'The upper stage carried the astronauts from the Moon back into lunar orbit.']],
    prompt: 'Which part launched the astronauts back into lunar orbit?',
    answers: ['The upper ascent stage', 'The descent-stage footpads', 'A new rocket sent from Earth'], correct: 0,
    explanation: 'Eagle had two stages. The upper one lifted off while the descent stage served as its launch platform.',
    demo: 'See the two stages separate'
  },
  {
    id: 'lunar-rover', number: '02', world: 'Moon', mission: 'Apollo 15', year: '1971',
    name: 'Lunar Roving Vehicle', title: 'The Moon buggy that found ancient rocks',
    blurb: 'A folding electric buggy turned a moonwalk into a field expedition.',
    site: 'Hadley–Apennine', status: 'Parked at the Apollo 15 landing site',
    image: '/lunar-rover.webp', alt: 'The Apollo 15 lunar rover and lunar module Falcon on the Moon', credit: 'NASA · Apollo 15 photograph',
    source: 'https://www.nasa.gov/image-article/apollo-15-lunar-module-rover/',
    links: [['Apollo 15 mission summary', 'https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_15a_Summary.htm'], ['The Genesis Rock', 'https://science.nasa.gov/solar-system/moon/genesis-rock/']],
    chapters: [
      ['The road past the lander', 'In 1971, Dave Scott and Jim Irwin unfold an electric buggy packed against the side of their lunar module. With tools and sample bags on board, they can investigate places much farther from their landing site.'],
      ['A clue in a pale rock', 'On the slopes of the lunar mountains, they spot a pale rock that stands out from its surroundings. Back on Earth, scientists find that the Genesis Rock is nearly all one mineral. It comes from the Moon’s ancient crust.'],
      ['The last parking spot', 'The rover travels about 27.9 kilometers across three trips. Before leaving, the astronauts park it where its TV camera can watch the lunar module lift off. The buggy stays at Hadley–Apennine.']
    ],
    parts: [['Mesh wheels', 'Open wire mesh helped the wheels grip the dusty lunar surface.'], ['Seats', 'Two astronauts could ride together and carry their tools and rock samples.'], ['Dish antenna', 'The dish sent signals between the rover’s equipment and Earth.']],
    prompt: 'Why did a buggy help the astronauts do better geology?',
    answers: ['It measured the age of rocks in its wheels', 'It helped them reach more sites and carry samples', 'It made the rocks lighter'], correct: 1,
    explanation: 'Driving gave the astronauts access to more kinds of terrain. They could bring more samples back for scientists to study.',
    demo: 'Roll the mesh wheels'
  },
  {
    id: 'opportunity', number: '03', world: 'Mars', mission: 'Mars Exploration Rover', year: '2004–2018',
    name: 'Opportunity', title: 'The rover that followed a trail of “blueberries”',
    blurb: 'Round pebbles gave a six-wheeled geologist a clue to Mars’s watery past.',
    site: 'Perseverance Valley · Meridiani Planum region, Mars', status: 'Mission complete · last contact in 2018',
    image: '/opportunity.webp', alt: 'Artist illustration of the Mars Exploration Rover with six wheels and solar panels', credit: 'NASA/JPL/Cornell University · artist’s concept',
    source: 'https://www.jpl.nasa.gov/images/pia04413-artists-concept-of-rover-on-mars/',
    links: [['Opportunity mission', 'https://science.nasa.gov/mission/mer-opportunity/'], ['Evidence of past water at Meridiani Planum', 'https://science.nasa.gov/resource/meridiani-planum-2/']],
    chapters: [
      ['A lucky landing', 'Opportunity rolls to a stop inside a small crater on Mars. A ledge of exposed rock is already within reach. Its robotic arm can hold cameras and instruments close to the rock, like a geologist with a magnifying glass.'],
      ['Follow the blueberries', 'The rover finds tiny, round pebbles that its team nicknames blueberries. Its instruments show that they are rich in hematite, a mineral that can form in the presence of water. The pebbles and the surrounding rock layers help tell a story of long-ago water.'],
      ['When sunlight faded', 'Opportunity was designed for 90 Martian days. It traveled more than 45 kilometers before a planet-wide dust storm dimmed the sunlight reaching its solar panels in 2018. The rover remains in Perseverance Valley.']
    ],
    parts: [['Camera mast', 'A tall mast gave the rover a view of rock layers and driving routes.'], ['Robotic arm', 'Tools on the arm examined the texture and composition of rocks close up.'], ['Solar panels', 'The panels provided power from sunlight. The 2018 dust storm reduced the light available.']],
    prompt: 'What made the “blueberries” interesting to scientists?',
    answers: ['They were pieces of fruit', 'They showed Mars is covered in liquid water today', 'Their mineral composition was a clue to past water'], correct: 2,
    explanation: 'Opportunity found hematite-rich spheres. Together with clues from the surrounding outcrops, they helped reveal that water had once been present.',
    demo: 'Move the robotic arm'
  },
  {
    id: 'ingenuity', number: '04', world: 'Mars', mission: 'Mars 2020', year: '2021–2024',
    name: 'Ingenuity', title: 'The helicopter that learned to fly on Mars',
    blurb: 'Designed for up to five flights. It made seventy-two.',
    site: 'Valinor Hills, Jezero region', status: 'Remains on Mars · flight mission complete',
    image: '/ingenuity.webp', alt: 'Rocky Martian terrain photographed from the air during Ingenuity’s sixth flight', credit: 'NASA/JPL-Caltech · Ingenuity flight photograph',
    source: 'https://science.nasa.gov/blog/surviving-an-in-flight-anomaly-what-happened-on-ingenuitys-sixth-flight/',
    links: [['Ingenuity mission', 'https://science.nasa.gov/mission/mars-2020-perseverance/ingenuity-mars-helicopter/'], ['The final airfield', 'https://science.nasa.gov/blog/farewell-to-our-flying-friend-and-closing-in-on-the-crater-rim/']],
    chapters: [
      ['The air is barely there', 'Imagine trying to lift off where the air is less than one percent as dense as Earth’s. Engineers give Ingenuity a lightweight body and two wide rotors that spin in opposite directions.'],
      ['The first hop', 'April 19, 2021. The little helicopter rises about three meters, hovers and lands. It is the first powered, controlled flight on another planet. Later flights let the team test new ways to scout terrain from above.'],
      ['The final landing', 'On flight 72, the little helicopter lands hard and damages its rotor blades. It stays at a site nicknamed Valinor Hills. The engineering data from its flights can help design future aircraft for Mars.']
    ],
    parts: [['Counter-rotating blades', 'The blades pushed air down for lift. Turning opposite ways helped stop the body spinning.'], ['Solar panel', 'Sunlight charged the batteries that powered the helicopter.'], ['Navigation camera', 'It tracked features on the ground to help Ingenuity estimate its motion.']],
    prompt: 'What made it especially hard to fly on Mars?',
    answers: ['Mars’s atmosphere is very thin', 'Mars has no sunlight', 'Mars has more gravity than Earth'], correct: 0,
    explanation: 'In thin air, rotors have less air to push against. A light body and fast, wide rotors helped Ingenuity lift off.',
    demo: 'Replay a short hover'
  }
];



const [falcon, alsep, ...otherMissions] = addedStories;
const [eagle, rover, opportunity, ingenuity] = originalStories;
const apolloRecord = falcon.record;

export const stories = [
  {...eagle, model:'apollo', diagram:true, demo:'Turn to the landing gear'},
  falcon,
  alsep,
  {...rover, record:apolloRecord},
  {...opportunity, model:'opportunity', demo:'Look at the robotic arm'},
  {...ingenuity, model:'ingenuity', demo:'Replay a short hover'},
  ...otherMissions
];
