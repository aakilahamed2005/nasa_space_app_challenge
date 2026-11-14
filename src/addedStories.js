const catalog = 'https://nssdc.gsfc.nasa.gov/nmc/spacecraft/';
const apolloRecord = catalog + 'display.action?id=1971-063C';
const apolloPhoto = 'https://www.apollojournals.org/alsj/a15/images15.html';
const alsepPhoto = apolloPhoto;
const modelBase = 'https://github.com/nasa/NASA-3D-Resources/tree/master/3D%20Models/';

const modelFolders = {
  apollo: 'Apollo Lunar Module',
  opportunity: 'Mars Exploration Rover - Opportunity (MER-B)',
  ingenuity: 'Ingenuity Mars Helicopter',
  viking: 'Viking Lander', insight: 'InSight Cruise Lander',
  dawn: 'Dawn', near: 'NEAR Shoemaker', pioneer: 'Pioneer 10',
  kepler: 'Kepler (A)', mgs: 'Mars Global Surveyor', magellan: 'Magellan', galileo: 'Galileo', spitzer: 'Spitzer Space Telescope'
};
export function modelCredit(model) {
  if (!model) return null;
  return model === 'apollo' ? 'https://science.nasa.gov/3d-resources/apollo-lunar-module/'
    : modelBase + encodeURIComponent(modelFolders[model]);
}

const newEntries = [
  {
    id: 'falcon', world: 'Moon', name: 'Falcon lunar module', mission: 'Apollo 15', year: '1971',
    title: 'A home on the Moon', site: 'Hadley–Apennine', status: 'Descent stage remains on the Moon',
    image: '/falcon.webp', credit: 'NASA · AS15-88-11866 · scan credited to Kipp Teague', source: apolloPhoto, model: 'apollo', diagram: true,
    alt: 'Jim Irwin, the American flag, the lunar rover, and Falcon at Hadley–Apennine',
    record: apolloRecord,
    links: [['Apollo 15 at NSSDCA', 'https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo15info.html'], ['Apollo 15 mission', 'https://www.nasa.gov/mission/apollo-15/']],
    chapters: [
      ['Land near the mountains', 'In July 1971, Dave Scott and Jim Irwin landed Falcon near a deep lunar channel called Hadley Rille. Falcon carried their rover, tools, and science experiments. It was their home for almost three days.'],
      ['Unload a science station', 'The crew set up a small science station called ALSEP. They used the rover to reach different kinds of terrain and collect rocks. The rocks helped scientists investigate how the Moon’s crust formed.'],
      ['Leave the landing legs behind', 'The upper half of Falcon took the crew back into lunar orbit. The lower half, with its ladder and four legs, stayed at the landing site. ALSEP stayed nearby and sent measurements to Earth.']
    ],
    parts: [['Landing gear', 'Four legs and broad footpads supported Falcon on the Moon.'], ['Ladder and platform', 'Scott and Irwin climbed down the ladder to reach the surface.'], ['Ascent stage', 'The upper cabin carried the crew back into lunar orbit.']],
    prompt: 'Which part of Falcon stayed at the landing site?',
    answers: ['The lower stage with the landing legs', 'The upper cabin', 'The command module in orbit'], correct: 0,
    explanation: 'The lower stage doubled as a launch platform when the upper stage left.',
    demo: 'Turn to the landing gear'
  },
  {
    id: 'alsep', world: 'Moon', name: 'Apollo 15 ALSEP', mission: 'Apollo 15 · Science station', year: '1971–1977',
    title: 'The station that listened after the crew left', site: 'Hadley–Apennine', status: 'Instruments on the Moon · shut down in 1977',
    image: '/alsep.webp', credit: 'NASA · AS15-87-11843', source: alsepPhoto, record: apolloRecord,
    alt: 'Apollo 15 experiment equipment set out on the lunar surface at Hadley–Apennine',
    links: [['Apollo 15 ALSEP at NASA PDS', 'https://pds.nasa.gov/ds-view/pds/viewContext.jsp?identifier=urn%3Anasa%3Apds%3Acontext%3Ainstrument_host%3Aspacecraft.a15a&version=1.3'], ['ALSEP instruments and layout', 'https://www.nasa.gov/wp-content/uploads/static/history/alsj/HamishALSEP.html']],
    chapters: [
      ['Set up a science station', 'Scott and Irwin carried boxes away from Falcon and set out instruments connected to a central station. The station sent their readings to Earth.'],
      ['Listen and measure', 'A seismometer measured shaking from moonquakes and impacts. Another experiment measured how heat moved through the lunar ground. These readings gave scientists clues about the Moon’s interior.'],
      ['Keep working after departure', 'The astronauts returned home in 1971. The station kept sending measurements until NASA shut down Apollo’s ALSEP network in 1977. The hardware is still where the crew set it out.']
    ],
    parts: [['Central station', 'It gathered measurements and sent them to Earth by radio.'], ['Seismometer', 'It recorded tiny movements of the lunar ground.'], ['Heat flow experiment', 'Probes placed below the surface measured temperatures at different depths.']],
    prompt: 'What did the seismometer measure?',
    answers: ['How brightly the Sun shone', 'How the lunar ground shook', 'How far the rover drove'], correct: 1,
    explanation: 'The seismometer recorded vibrations from natural moonquakes and impacts.',
    demo: 'Inspect the instrument layout'
  }
];

function mission({id, model = id, world, name, year, site, status, slug, missionName = name, title, blurb, mission, science, remains, parts, wrong, correct = 0, question, credit = 'NASA mission imagery', recordId, imageSource, imageAlt}) {
  const source = 'https://science.nasa.gov/mission/' + slug + '/';
  const answers = [...wrong];
  answers.splice(correct, 0, parts[0][0]);
  return {
    id, model, world, name, year, site, status, mission: missionName, title, blurb,
    image: '/' + id + '.webp', alt: imageAlt ?? name + ' mission hardware', source: imageSource ?? source, credit,
    record: recordId ? catalog + 'display.action?id=' + recordId : undefined,
    links: [['NASA mission record', source]],
    chapters: [['The job', mission], ['What it found', science], ['Where it ended up', remains]],
    parts,
    prompt: question, answers, correct, explanation: parts[0][1],
    demo: 'Rotate the spacecraft'
  };
}

export const addedStories = [
  ...newEntries.map(entry => ({...entry, blurb: entry.chapters[0][1].split('. ')[0] + '.'})),
  mission({
    id:'viking1', model:'viking', imageSource:'https://images.nasa.gov/details/ARC-1977-AC77-1159', credit:'NASA Ames image archive · Viking lander illustration', imageAlt:'Illustration of a Viking lander silhouetted against a Martian sunset', world:'Mars', name:'Viking 1 lander', slug:'viking-1', recordId:'1975-075C',
    year:'1976–1982', site:'Chryse Planitia', status:'Lander remains on Mars',
    title:'A picture from the surface of Mars', blurb:'The first long-lived Mars lander showed Earth a rocky new world.',
    mission:'On July 20, 1976, Viking 1 landed on a rocky plain. It unfolded its sampling arm and began sending pictures and measurements home.',
    science:'Its cameras showed what the ground looked like. Its instruments studied the air and soil. Biology experiments looked for signs of life, but did not establish that life was present.',
    remains:'Viking 1 sent its last signal in 1982. The lander still stands on the plain where it touched down.',
    parts:[['Sampling arm','The arm scooped soil and delivered it to instruments inside the lander.'],['Scanning cameras','Two cameras built up views of the surface.'],['Landing legs','Three legs supported the lander on rocky ground.']],
    question:'What brought Martian soil to the instruments?', wrong:['A camera','The radio antenna']
  }),
  mission({
    id:'viking2', model:'viking', world:'Mars', name:'Viking 2 lander', slug:'viking-2', recordId:'1975-083C',
    imageSource:'https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/vl2_21c056.html', credit:'NASA/NSSDCA · Viking 2 camera image 21C056',
    imageAlt:'Viking 2’s antenna and a flag on its equipment with the rocky Utopia Planitia plain behind them',
    year:'1976–1980', site:'Utopia Planitia', status:'Lander remains on Mars',
    title:'Winter on a rocky plain', blurb:'A lander watched morning frost come and go on Mars.',
    mission:'Viking 2 landed farther north than Viking 1. Boulders surrounded it, so the team had to look carefully for places its sampling arm could reach.',
    science:'Its cameras saw frost on the ground during the cold season. Along with weather measurements, those pictures helped scientists study how conditions change through a Martian year.',
    remains:'The lander stopped transmitting in 1980. It is still at Utopia Planitia.',
    parts:[['Scanning cameras','The cameras recorded seasonal frost and the rocky plain around the lander.'],['Weather sensors','They measured conditions such as temperature and wind.'],['Sampling arm','It gathered soil from within reach of the lander.']],
    question:'Which instrument gave scientists a view of the frost?', wrong:['A footpad','A sample scoop'], correct:1
  }),
  mission({
    id:'insight', world:'Mars', name:'InSight', slug:'insight', recordId:'2018-042A',
    imageSource:'https://science.nasa.gov/resource/artists-concept-of-insight-lander-on-mars-2/',
    credit:'NASA/JPL-Caltech · artist’s concept', imageAlt:'Illustration of InSight on a Martian plain with its solar panels extended',
    year:'2018–2022', site:'Elysium Planitia', status:'Lander remains on Mars · mission ended in 2022',
    title:'The lander that listened to Mars', blurb:'Small tremors told scientists what Mars is like inside.',
    mission:'InSight stayed in one place and lowered a sensitive instrument onto the ground. A domed cover protected it from wind and changing temperatures.',
    science:'The instrument detected more than 1,300 marsquakes. Scientists used how the waves traveled to learn about layers deep inside Mars, including its core.',
    remains:'Dust built up on the solar panels. The lander was unable to keep operating by December 2022.',
    parts:[['Seismometer','It measured vibrations that passed through Mars.'],['Robotic arm','It placed the instruments onto the surface.'],['Solar panels','They powered the lander using sunlight.']],
    question:'What listened for marsquakes?', wrong:['A solar panel','A landing leg'], correct:2
  }),
  mission({
    id:'dawn', world:'Asteroid belt', name:'Dawn', slug:'dawn', recordId:'2007-043A',
    imageSource:'https://science.nasa.gov/resource/dawn-artists-concept-realistic-ceres/', credit:'NASA/JPL-Caltech/UCLA/MPS/DLR/IDA · artist’s concept',
    imageAlt:'Illustration of Dawn firing its blue ion thruster above Ceres',
    year:'2007–2018', site:'Orbit around Ceres at mission end', status:'Communications ended in 2018',
    title:'A spacecraft with two destinations', blurb:'A tiny, steady push carried Dawn to Vesta and Ceres.',
    mission:'Dawn used electric engines that pushed gently for long periods. That let it orbit Vesta, leave, and reach a second world called Ceres.',
    science:'Its cameras saw bright patches in Occator Crater on Ceres. Measurements showed that these patches contain salts, helping scientists understand how salty liquid shaped the surface.',
    remains:'In 2018, Dawn ran out of the fuel it needed to point itself. It remained in orbit around Ceres.',
    parts:[['Ion engines','They used electricity to give the spacecraft a small but sustained push.'],['Solar wings','They supplied electricity for the engines and instruments.'],['Framing camera','It photographed features and mapped the surface.']],
    question:'What powered Dawn’s long journey between worlds?', wrong:['Landing legs','A parachute']
  }),
  mission({
    id:'near', world:'Near-Earth space', name:'NEAR Shoemaker', slug:'near-shoemaker', recordId:'1996-008A',
    imageSource:'https://science.nasa.gov/resource/near-spacecraft-at-asteroid-eros-artists-concept/', credit:'NASA · artist’s concept',
    imageAlt:'Illustration of the NEAR spacecraft above the rocky asteroid Eros',
    year:'1996–2001', site:'Surface of the near-Earth asteroid Eros', status:'Final contact in February 2001',
    title:'The first landing on an asteroid', blurb:'A spacecraft built to orbit an asteroid made one last descent.',
    mission:'NEAR Shoemaker went into orbit around Eros. It photographed craters and boulders and mapped the shape of the asteroid.',
    science:'Instruments measured light and radiation from the surface. The readings helped scientists identify the kinds of minerals that make up Eros.',
    remains:'In February 2001, NEAR made a slow descent and landed. It sent measurements from the surface for about two weeks before contact ended.',
    parts:[['Spectrometers','They measured signals from the surface to help identify what Eros is made of.'],['Solar panels','They turned sunlight into electricity.'],['Antenna','It sent pictures and measurements to Earth.']],
    question:'What helped scientists identify the materials on Eros?', wrong:['A drill','Landing pads'], correct:1
  }),
  mission({
    id:'pioneer', world:'Deep space', name:'Pioneer 10', slug:'pioneer-10', recordId:'1972-012A',
    credit:'NASA · artist’s concept', imageAlt:'Illustration of Pioneer 10 passing Jupiter, its dish antenna pointing into space',
    year:'1972–2003', site:'Outbound from the solar system', status:'Last signal received in 2003',
    title:'A first close look at Jupiter', blurb:'A dish antenna sent home measurements from beyond the asteroid belt.',
    mission:'Pioneer 10 crossed the asteroid belt and flew past Jupiter in 1973. No spacecraft had visited Jupiter before.',
    science:'Its instruments measured intense radiation around the planet. The results helped engineers plan how later spacecraft could survive there.',
    remains:'Earth heard the last signal in 2003. The probe continues outward on a path that is taking it away from the Sun.',
    parts:[['Radiation detectors','They measured the energetic particles around Jupiter.'],['Dish antenna','The dish sent the readings back across space.'],['Power generators','They supplied power far from the Sun.']],
    question:'What warned engineers about the environment around Jupiter?', wrong:['A solar sail','A seismometer'], correct:2
  }),
  mission({
    id:'kepler', world:'Deep space', name:'Kepler space telescope', slug:'kepler', recordId:'2009-011A',
    imageSource:'https://science.nasa.gov/resource/reborn-kepler-can-still-find-planets/', credit:'NASA Ames/JPL-Caltech/T. Pyle · artist’s concept',
    imageAlt:'Illustration of the Kepler space telescope with observing fields marked across the Milky Way',
    year:'2009–2018', site:'Orbit around the Sun, trailing Earth', status:'Retired · remains in solar orbit',
    title:'Find a planet by watching a star blink', blurb:'A telescope looked for tiny dips in starlight.',
    mission:'Kepler stared at many stars and measured how bright they looked. A planet crossing in front of a star could block a little of its light.',
    science:'When the dip repeated, scientists could look for a planet making regular trips around the star. Kepler helped show that planets are common in our galaxy.',
    remains:'NASA retired Kepler in 2018 after its fuel ran low. It stays in an orbit around the Sun that trails Earth.',
    parts:[['Light sensor','It measured tiny changes in the brightness of distant stars.'],['Telescope opening','It admitted light from many stars at once.'],['Solar panels','They supplied electricity for the spacecraft.']],
    question:'What detected tiny changes in starlight?', wrong:['An antenna','A rocket engine']
  }),
  mission({
    id:'mgs', world:'Mars', name:'Mars Global Surveyor', slug:'mars-global-surveyor', recordId:'1996-062A',
    imageSource:'https://science.nasa.gov/resource/mars-global-surveyor-artists-concept-2/', credit:'NASA/JPL-Caltech · artist’s concept',
    imageAlt:'Illustration of Mars Global Surveyor with its solar panels extended above Mars',
    year:'1996–2006', site:'Mars orbit at last contact', status:'Contact lost in 2006',
    title:'Draw a map with a laser', blurb:'A spacecraft measured the heights of volcanoes and canyons from orbit.',
    mission:'Mars Global Surveyor spent years flying across Mars from pole to pole. That path let its instruments cover most of the planet as Mars turned below.',
    science:'A laser timed how long a pulse took to bounce back from the ground. Scientists turned those distances into a global height map of Mars.',
    remains:'The spacecraft stopped communicating in 2006. It was in orbit around Mars at the time.',
    parts:[['Laser altimeter','It measured distances to the ground so scientists could calculate surface heights.'],['Camera','It took pictures of the surface from orbit.'],['Solar arrays','They provided power for the instruments.']],
    question:'What measured the heights of the landscape?', wrong:['A claw','A soil scoop'], correct:1
  }),
  mission({
    id:'magellan', world:'Venus', name:'Magellan', slug:'magellan', recordId:'1989-033B',
    imageSource:'https://science.nasa.gov/resource/sts-30-magellan-spacecraft-deployment/', credit:'NASA · STS-30 deployment photograph',
    imageAlt:'Magellan above the Space Shuttle Atlantis payload bay with Earth in the background',
    year:'1989–1994', site:'Venus atmosphere · destroyed on entry', status:'Mission ended in 1994',
    title:'See a planet through its clouds', blurb:'Radio waves revealed volcanoes beneath Venus’s thick clouds.',
    mission:'Clouds cover Venus, so an ordinary camera in orbit would miss most of the ground. Magellan sent radio waves down and listened for the echoes.',
    science:'Radar echoes showed mountains, volcanoes, and plains. Magellan mapped almost the whole surface and helped scientists study how it was shaped.',
    remains:'In 1994, Magellan entered Venus’s atmosphere and broke apart. The radar maps are still used to study the planet.',
    parts:[['Radar antenna','It sent radio waves through the clouds and received their echoes.'],['Solar panels','They provided electricity in orbit.'],['Radio system','It sent the radar measurements back to Earth.']],
    question:'What could map the surface through the clouds?', wrong:['A visible-light camera','A sample scoop'], correct:2
  }),
  mission({
    id:'galileo', world:'Jupiter', imageSource:'https://www.nasa.gov/image-article/galileo-mission-artists-concept/', credit:'NASA/JPL · Galileo artist’s concept', name:'Galileo', slug:'galileo', recordId:'1989-084B',
    imageAlt:'Illustration of the Galileo spacecraft and its atmospheric probe in front of Jupiter',
    year:'1989–2003', site:'Jupiter atmosphere · destroyed on entry', status:'Mission ended in 2003',
    title:'A clue to an ocean beneath the ice', blurb:'A sensor found evidence of salty water hidden inside Europa.',
    mission:'Galileo orbited Jupiter and passed close to several of its moons. Near Europa, it measured how the magnetic field changed.',
    science:'The magnetic measurements matched what scientists expected from a layer that conducts electricity beneath the ice. A salty ocean is a strong explanation for that signal.',
    remains:'NASA directed Galileo into Jupiter in 2003 to avoid an accidental collision with Europa. The spacecraft burned up in the atmosphere.',
    parts:[['Magnetometer','It measured changes in the magnetic field, providing a clue to a salty ocean.'],['Camera','It photographed Jupiter and the moons.'],['Antenna','It sent measurements and images back to Earth.']],
    question:'Which instrument found the magnetic clue to Europa’s ocean?', wrong:['A landing leg','A solar panel']
  }),
  mission({
    id:'spitzer', world:'Deep space', name:'Spitzer space telescope', slug:'spitzer', recordId:'2003-038A',
    imageSource:'https://science.nasa.gov/resource/spitzer-space-telescope-artists-concept/', credit:'NASA/JPL-Caltech · artist’s concept',
    imageAlt:'Illustration of the Spitzer Space Telescope with the Sun and Earth behind it',
    year:'2003–2020', site:'Orbit around the Sun, trailing Earth', status:'Retired · remains in solar orbit',
    title:'A telescope that could see through dust', blurb:'Spitzer used infrared light to see places ordinary cameras miss.',
    mission:'Clouds of dust can hide young stars. Spitzer looked for infrared light, which can pass through some of those dusty clouds.',
    science:'Its images showed stars forming inside clouds. Spitzer also watched the star TRAPPIST-1 and helped scientists find seven Earth-sized planets around it.',
    remains:'NASA retired Spitzer in 2020 after more than 16 years of observations. The telescope remains in an orbit around the Sun that trails Earth.',
    parts:[['Infrared instruments','They detected light that our eyes cannot see.'],['Sun shield','It helped protect the telescope from heat and sunlight.'],['Solar panel','It supplied electricity to the spacecraft.']],
    question:'What let Spitzer see stars through some clouds of dust?', wrong:['A radio transmitter','A radar antenna'], correct:1
  })
];
