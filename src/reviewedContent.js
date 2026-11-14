// Paraphrases checked against challengeSources.js, not NASA-authored copy.
// Sources identify the supporting records; SOURCE_AUDIT.md records limitations.
export const reviewedContent = [
  {
    id:'eagle', sourceIds:['eagle'], title:'The landing stage that stayed behind',
    blurb:'Eagle’s lower stage supported the landing and the launch back to lunar orbit.',
    year:'1969', type:'Crewed lunar lander', launch:'July 16, 1969', duration:'21 hours 36 minutes on the surface', destination:'Tranquility Base, Moon',
    site:'Tranquility Base', status:'Descent stage left on the Moon',
    overview:[
      'Eagle carried Neil Armstrong and Buzz Aldrin to the Moon while Michael Collins remained in the command and service module. The landing took place at Tranquility Base on July 20, 1969. It was the first crewed landing on the lunar surface.',
      'The astronauts photographed their surroundings, collected rock and soil, and deployed scientific equipment. The NSSDCA record reports 21.55 kilograms of samples and a surface stay of 21 hours and 36 minutes. The ascent stage then carried the astronauts back to lunar orbit.'
    ],
    sections:[
      ['Two stages for two journeys','The lower stage held the landing engine, legs, supplies, and surface equipment. The upper stage contained the pressurized cabin and a separate engine. At departure, the lower stage served as the launch platform and remained on the Moon.'],
      ['Experiments beside the lander','Apollo 11 carried the Early Apollo Surface Experiments Package, or EASEP. Its seismometer was designed to measure lunar ground motion; a dust detector monitored effects on solar cells. A separate laser reflector required no electrical power.'],
      ['A short-lived station','EASEP used solar panels and operated during lunar daylight. After its first lunar night, it was switched on again. On August 27, 1969, it stopped accepting commands. This experiment’s operating history is separate from that of the passive laser reflector.']
    ],
    parts:[['Descent engine','Slowed the lunar module for landing.'],['Landing legs','Four legs and round footpads supported the lower stage.'],['Ascent stage','Contained the crew cabin and engine for the return to lunar orbit.']],
    timeline:[['July 16, 1969','Launch.'],['July 20, 1969','Eagle lands at Tranquility Base.'],['July 21, 1969','The ascent stage lifts off.'],['August 27, 1969','EASEP stops accepting commands.']],
    legacy:['The stage that stayed','The descent stage was left at the landing site. The upper stage returned the crew to the command module and was later discarded in lunar orbit. The catalog does not establish the upper stage’s final impact location.'],
    quiz:['Which part carried the astronauts back into lunar orbit?','The ascent stage','The landing footpads','The EASEP station','The upper stage had the crew cabin and ascent engine; the lower stage remained as its launch platform.']
  },
  {
    id:'falcon', sourceIds:['apollo15'], title:'A base for lunar fieldwork',
    blurb:'Falcon delivered astronauts, a rover, and a scientific station to Hadley–Apennine.',
    year:'1971', type:'Crewed lunar lander', launch:'July 26, 1971', duration:'66 hours 55 minutes on the surface', destination:'Hadley–Apennine, Moon',
    site:'Hadley–Apennine', status:'Descent stage left on the Moon',
    overview:[
      'Falcon carried David Scott and James Irwin to the foot of the Apennine mountains on July 30, 1971. The Apollo 15 lunar module also delivered the mission’s electric rover and its Apollo Lunar Surface Experiments Package, or ALSEP.',
      'The astronauts made three moonwalks totaling 18 hours and 35 minutes. They photographed terrain, investigated the soil, and collected 77.31 kilograms of rock and soil samples. The rover enabled journeys to sites around Hadley Rille and nearby craters.'
    ],
    sections:[
      ['Fieldwork beyond the lander','The catalog describes three rover traverses: toward Hadley Rille and nearby craters, along the mountain front, and back toward the rille. Photographs and geological samples were collected during the traverses as well as near the lunar module.'],
      ['Experiments that stayed','The crew deployed ALSEP after the first traverse. Its central station transmitted measurements from instruments on the surface, including a seismometer and a heat-flow experiment. The package continued operating after the astronauts departed.'],
      ['A separate engine for departure','Falcon’s upper stage carried the astronauts back to the command and service module, where Alfred Worden was waiting. The lower stage remained on the surface. The discarded upper stage was deliberately sent into the Moon on August 3, 1971.']
    ],
    parts:[['Landing gear','Four legs supported Falcon at the landing site.'],['Ladder','Provided a route between the cabin’s exit platform and the surface.'],['Ascent stage','Returned Scott and Irwin to lunar orbit.']],
    timeline:[['July 26, 1971','Launch.'],['July 30, 1971','Falcon lands.'],['July 31, 1971','First rover traverse and ALSEP deployment.'],['August 2, 1971','The crew leaves the surface.']],
    legacy:['Two different endings','Falcon’s descent stage remained at the landing site. Its ascent stage was discarded after rendezvous and impacted the Moon. The rover and ALSEP were separate pieces of equipment left on the surface.'],
    quiz:['Which part of Falcon remained at the landing site?','The descent stage','The command module','The returning crew cabin','The ascent stage left the surface; the descent stage stayed behind.']
  },
  {
    id:'alsep', sourceIds:['apollo15'], title:'A station that worked after departure',
    blurb:'Apollo 15’s instruments sent measurements home after the astronauts left.',
    year:'1971–1977', type:'Lunar surface experiment station', launch:'July 26, 1971', duration:'July 1971–September 1977', destination:'Hadley–Apennine, Moon',
    site:'Apollo 15 landing region, Hadley–Apennine', status:'Station shut down in September 1977',
    overview:[
      'Apollo 15’s ALSEP was a group of scientific instruments arranged around a central station. Scott and Irwin deployed it during their first moonwalk. The station was switched on on July 31, 1971, and could receive commands from Earth.',
      'Cables connected the instruments to the central station. The station processed their measurements for radio transmission to Earth and distributed electrical power. A radioisotope thermoelectric generator supplied that power by converting heat from radioactive decay into electricity.'
    ],
    sections:[
      ['Listening and measuring heat','The passive seismometer was designed to measure seismic activity and investigate the lunar interior. The heat-flow experiment was designed to measure heat loss from within the Moon and the thermal properties of lunar material. The catalog describes the scientific questions these instruments were built to investigate.'],
      ['Studying the environment','Other instruments investigated the surface magnetic field, solar-wind particles, low-energy ions, and the thin lunar atmosphere. A dust detector monitored dust accumulation and effects on solar cells. The suite addressed several different aspects of the lunar environment.'],
      ['A six-year observing station','The Apollo 15 central station operated until September 30, 1977, when NASA shut down the ALSEP stations. Its operating period extended well beyond the crew’s surface visit in 1971.']
    ],
    parts:[['Central station','Handled commands, electrical distribution, and transmission of measurements.'],['Passive seismometer','Designed to measure seismic activity and properties of the lunar interior.'],['Heat-flow experiment','Designed to investigate heat loss and thermal properties of lunar material.']],
    timeline:[['July 26, 1971','Launch aboard Apollo 15.'],['July 31, 1971','Deployment and activation.'],['September 30, 1977','ALSEP stations are shut down.']],
    legacy:['Equipment after shutdown','The instruments were left on the Moon after the astronauts departed. The Apollo 15 record documents their operation through September 1977. This story concerns Apollo 15’s package, not the Apollo 12 package in the other supplied ALSEP link.'],
    quiz:['Which component relayed the experiment measurements to Earth?','The central station','Falcon’s ladder','The rover seats','The instruments were connected to the central station, which processed and transmitted their data.']
  },
  {
    id:'lunar-rover', sourceIds:['apollo15','lrv'], title:'An electric vehicle for lunar exploration',
    blurb:'Apollo 15’s rover extended the astronauts’ reach across the lunar surface.',
    year:'1971', type:'Crewed electric rover', launch:'July 26, 1971', duration:'Three traverses, July 31–August 2, 1971', destination:'Hadley–Apennine, Moon',
    site:'Apollo 15 landing region, Hadley–Apennine', status:'Rover left on the Moon',
    overview:[
      'Apollo 15 carried the first Lunar Roving Vehicle driven on the Moon. David Scott and James Irwin used it on three traverses, visiting terrain around Hadley Rille and the Apennine mountains during their 1971 expedition.',
      'The vehicle was folded for transport on Falcon. Astronauts deployed it using reels, tapes, and a pulley system, then raised its seats and footrests. Its purpose was to extend the range of the astronauts’ surface exploration.'
    ],
    sections:[
      ['Driving without gasoline','Each wheel had its own electric drive motor. Separate motors controlled front and rear steering. Two non-rechargeable batteries supplied power for driving, steering, and equipment such as the communications unit or television camera.'],
      ['Finding the way back','A controller between the seats operated the motors and brakes. The navigation system used direction and distance measurements to track the route back toward the lunar module. Displays provided information including heading, speed, power, and temperature.'],
      ['A wider geological traverse','The Apollo 15 record reports approximately 28 kilometers of travel across three traverses. The crew collected samples and photographs along their routes. The rover remained on the Moon when the astronauts returned to lunar orbit.']
    ],
    parts:[['Mesh wheels','Woven steel-wire tires and titanium traction strips supported travel across the surface.'],['Two seats','Foldable seats accommodated the two astronauts.'],['Battery system','Two batteries powered the drive and steering motors.']],
    timeline:[['July 26, 1971','The rover launches aboard Apollo 15.'],['July 31, 1971','The first lunar driving traverse.'],['August 2, 1971','The third traverse; the astronauts later leave the Moon.']],
    legacy:['Parked after the expedition','The Apollo 15 rover stayed on the Moon. Two later rovers were driven on Apollo 16 and Apollo 17. This story describes the Apollo 15 vehicle; the other missions had different traverse distances and landing sites.'],
    quiz:['How did the rover change the astronauts’ exploration?','It extended the range of their surface journeys','It returned to Earth by itself','It replaced the lunar module’s ascent stage','The electric rover let astronauts travel farther during their surface exploration.']
  },
  {
    id:'opportunity', sourceIds:['rovers','opportunity'], title:'Reading the record of ancient water',
    blurb:'A six-wheeled rover investigated rocks and soils at Meridiani Planum.',
    year:'2004–2018', type:'Robotic rover', launch:'July 8, 2003 (UTC)', duration:'More than 14 years on Mars', destination:'Meridiani Planum, Mars',
    site:'Meridiani Planum region, Mars', status:'Last communication: June 10, 2018',
    overview:[
      'Opportunity was one of two Mars Exploration Rovers launched in 2003. Its twin was Spirit. Opportunity landed at Meridiani Planum in January 2004, where mineral deposits had suggested a history involving water.',
      'The rover investigated rock and soil composition, textures, and geological processes. NASA’s supplied mission overview reports that the twin rovers confirmed long-standing water on ancient Mars by studying the rock record.'
    ],
    sections:[
      ['A laboratory on wheels','Opportunity carried cameras on a mast and instruments on a hinged arm. The arm’s tools included a microscopic imager, two spectrometers, and a rock abrasion tool. These instruments supported close examination of rocks and soils.'],
      ['Why Meridiani mattered','The NSSDCA record describes Meridiani as a site showing evidence of coarse-grained hematite, an iron-rich mineral associated with water formation. Investigating minerals and their geological surroundings was part of the mission’s search for evidence of past water.'],
      ['When the signal stopped','Opportunity traveled 45.16 kilometers during its exploration. The last communication arrived on June 10, 2018, during a planet-wide dust storm affecting the solar-powered rover’s location. That date marks the end of communications, rather than a precise measurement of when every onboard system stopped.']
    ],
    parts:[['Camera mast','Held panoramic and navigation cameras.'],['Robotic arm','Carried instruments for examining nearby rocks and soils.'],['Solar arrays','Supplied electricity and charged the rover’s batteries.']],
    timeline:[['July 8, 2003 (UTC)','Launch; July 7 at the Florida launch site.'],['January 25, 2004 (UTC)','Landing at Meridiani Planum.'],['June 10, 2018','Last communication during a global dust storm.']],
    legacy:['A silent rover on Mars','Opportunity is inactive on Mars. Its story documents a long investigation of ancient environments; the evidence for ancient water is not a claim that the rover discovered life.'],
    quiz:['What was a central goal of the rover investigation?','Look for geological evidence of past water','Return astronauts to Earth','Observe distant exoplanet transits','The supplied mission overview identifies evidence of past water as the rover pair’s objective.']
  },
  {
    id:'ingenuity', sourceIds:['ingenuity'], title:'Testing powered flight on another planet',
    blurb:'A demonstration planned for up to five flights completed seventy-two.',
    year:'2021–2024', type:'Experimental helicopter', launch:'July 30, 2020', duration:'Flights: April 2021–January 2024', destination:'Jezero Crater, Mars',
    site:'Jezero Crater region, Mars', status:'Flight mission completed in January 2024',
    overview:[
      'Ingenuity traveled to Mars beneath the Perseverance rover. On April 19, 2021, it achieved powered, controlled flight on another planet. Its initial role was to demonstrate that helicopter flight was possible in the thin Martian atmosphere.',
      'The original demonstration planned no more than five flights in 30 days. Ingenuity ultimately completed 72 flights over nearly three years, progressing from a technology test to scouting and further engineering demonstrations.'
    ],
    sections:[
      ['Flying in thin air','NASA describes the flight environment as less than one percent as dense as Earth’s atmosphere. Ingenuity’s rotor span was about 1.2 meters and its mass about 1.8 kilograms. A solar panel charged the batteries used to power the helicopter.'],
      ['A view from above','As an aerial scout, Ingenuity previewed areas of possible interest for Perseverance’s scientists and rover planners. Later experimental flights explored the helicopter’s aerodynamic limits. Its role was an engineering demonstration with operational scouting uses.'],
      ['The final flight','The final flight took place on January 18, 2024. NASA lists January 25 as the mission’s completion date. The supplied overview records a total of 17 kilometers flown and 128.8 minutes in flight.']
    ],
    parts:[['Rotors','The helicopter’s blades spanned approximately 1.2 meters.'],['Solar panel','Charged the helicopter’s lithium-ion batteries.'],['Batteries','Stored electrical energy for helicopter operations.']],
    timeline:[['July 30, 2020','Launch with Perseverance.'],['April 19, 2021','First powered, controlled flight on Mars.'],['January 18, 2024','Final flight.'],['January 25, 2024','Mission completion date listed by NASA.']],
    legacy:['After the flying stopped','Ingenuity remains on Mars after its flight mission. Its record of test flights and scouting operations provides engineering experience for future aerial exploration.'],
    quiz:['What did Ingenuity first demonstrate?','Powered, controlled flight on another planet','A crewed landing on Mars','Returning Martian rock samples to Earth','Its first flight demonstrated powered, controlled flight in the Martian atmosphere.']
  },
  {
    id:'viking1', sourceIds:['viking','viking1'], title:'A laboratory on the Martian surface',
    blurb:'Viking 1 photographed its surroundings and analyzed Martian soil.',
    year:'1976–1982', type:'Robotic lander', launch:'August 20, 1975', duration:'July 1976–November 1982 on Mars', destination:'Chryse Planitia, Mars',
    site:'Chryse Planitia', status:'Communications ended in November 1982',
    overview:[
      'Viking 1 combined an orbiter with a lander. Images from orbit helped the team select a landing site. The lander touched down at Chryse Planitia on July 20, 1976, and began returning views of the surface.',
      'Its payload investigated soil chemistry, weather, and possible biological activity. A sampling arm delivered soil to instruments inside the lander. Two radioisotope generators supplied electrical power for surface operations.'
    ],
    sections:[
      ['Looking and sampling','The lander carried two scanning cameras, a sampling arm, chemical instruments, and a biological laboratory. Its weather instruments monitored conditions including temperature, pressure, and wind. The seismometer did not operate successfully.'],
      ['Interpreting the biology tests','NASA describes responses that could have been interpreted as weak evidence for life, alongside a negative result from the test for organic compounds. These results did not establish the presence of life.'],
      ['Years of surface observations','After the primary mission, Viking 1 continued returning weather reports. Operations ended in November 1982. The supplied NASA page and the NSSDCA lander record give different days that month, so this timeline uses the month rather than implying that the sources agree on a day.']
    ],
    parts:[['Sampling arm','Collected nearby soil for the onboard instruments.'],['Scanning cameras','Returned views of the surface around the lander.'],['Weather instruments','Measured temperature, pressure, and wind conditions.']],
    timeline:[['August 20, 1975','Launch.'],['July 20, 1976','Landing at Chryse Planitia.'],['November 1982','Lander communications end.']],
    legacy:['A lander at Chryse Planitia','Viking 1 remained at its landing site after communications ended. Its surface measurements and images are distinct from the observations made by the separate Viking 1 orbiter.'],
    quiz:['Did Viking 1 establish that life was present on Mars?','No; the results did not establish life','Yes; the cameras photographed organisms','Yes; any chemical response proves life','NASA describes mixed experimental evidence. It does not establish that organisms were found.']
  },
  {
    id:'viking2', sourceIds:['viking2','viking'], title:'A second laboratory on Mars',
    blurb:'Viking 2 investigated a different landing site at Utopia Planitia.',
    year:'1976–1980', type:'Robotic lander', launch:'September 9, 1975', duration:'September 1976–April 1980 on Mars', destination:'Utopia Planitia, Mars',
    site:'Utopia Planitia', status:'Surface operations ended in April 1980',
    overview:[
      'Viking 2 was the second of the paired Viking spacecraft, each combining an orbiter and a lander. After orbital imaging helped with site selection, its lander reached Utopia Planitia on September 3, 1976.',
      'The lander carried cameras, a sampling arm, weather instruments, and chemical and biological experiments. It investigated surface and atmospheric conditions from a fixed location. The separate orbiter continued observations from above.'
    ],
    sections:[
      ['A tilted landing','The NSSDCA record describes the lander settling with one leg on a rock, leaving it tilted by 8.2 degrees. Cameras began taking images immediately after landing. The account records the actual landing circumstances rather than an idealized level touchdown.'],
      ['Instruments for a local investigation','The sampling arm had a collector head, temperature sensor, and magnet. A boom held temperature and wind sensors. Other instruments examined soil chemistry and possible biological activity. As with Viking 1, these investigations did not establish Martian life.'],
      ['Power and communications','Two radioisotope generators supplied power, supported by rechargeable batteries for peak loads. Antennas allowed communication directly with Earth and relay through the orbiter. The catalog reports surface operations ending in April 1980 after battery failure.']
    ],
    parts:[['Scanning cameras','Photographed the surroundings after landing.'],['Weather sensors','Measured local temperature and wind.'],['Sampling arm','Collected material from nearby ground for analysis.']],
    timeline:[['September 9, 1975','Launch.'],['September 3, 1976','Landing at Utopia Planitia.'],['April 1980','Surface operations end.']],
    legacy:['Left at Utopia Planitia','Viking 2’s lander remains at its landing site. The catalog records 1,281 Martian days of surface operation. Its history should not be confused with the separate orbiter’s operating period.'],
    quiz:['Which component collected nearby soil?','The sampling arm','The orbital camera','The radio antenna','The lander’s sampling arm gathered soil for the onboard experiments.']
  },
  {
    id:'insight', sourceIds:['insight','insightRecord'], title:'Investigating the inside of Mars',
    blurb:'A stationary lander carried instruments to study Mars beneath its surface.',
    year:'2018–2022', type:'Geophysical lander', launch:'May 5, 2018', duration:'November 2018–December 2022 on Mars', destination:'Elysium Planitia, Mars',
    site:'Western Elysium Planitia', status:'Last transmission: December 15, 2022',
    overview:[
      'InSight landed in western Elysium Planitia on November 26, 2018. Its purpose was to investigate Mars’s interior, including the crust, mantle, and core. The landing site was selected for safety rather than unusual surface features.',
      'A robotic arm moved the seismic and heat-flow instruments from the lander deck onto the ground. Two circular solar arrays supplied electricity and charged batteries. The mission operated on the surface until December 2022.'
    ],
    sections:[
      ['Three complementary investigations','SEIS was the mission’s seismometer. HP3 was designed to investigate heat flow using temperature sensors below the surface. RISE used radio tracking to study the planet’s motion. The catalog describes their goals separately from the outcomes of individual experiments.'],
      ['The heat probe’s difficulty','The heat-flow instrument’s self-hammering probe was intended to reach several meters below the surface. It had difficulty penetrating the soil and reached only about 40 centimeters, according to the NSSDCA record. The planned deep heat-flow measurement was therefore not achieved.'],
      ['The last transmission','The last transmission arrived on December 15, 2022. After unsuccessful attempts to communicate, the mission was declared over on December 21. NSSDCA describes insufficient power as the presumed reason the spacecraft could no longer operate.']
    ],
    parts:[['Seismometer','Designed to measure ground motion for investigation of the interior.'],['Robotic arm','Placed the seismic and heat-flow instruments on the surface.'],['Solar arrays','Generated electricity and charged batteries.']],
    timeline:[['May 5, 2018','Launch.'],['November 26, 2018','Landing at Elysium Planitia.'],['December 15, 2022','Last transmission.'],['December 21, 2022','Mission declared over.']],
    legacy:['An inactive surface station','InSight remains at Elysium Planitia after the end of communications. Its mission focused on the interior of Mars. The heat probe remained close to the surface rather than reaching the depth planned for its investigation.'],
    quiz:['Did the heat probe reach its planned depth of several meters?','No; it reached only about 40 centimeters','Yes; it reached the Martian core','Yes; it drilled through the entire crust','NSSDCA records difficulty penetrating the ground and a final depth of about 40 centimeters.']
  },
  {
    id:'dawn', sourceIds:['dawn','dawnRecord'], title:'One spacecraft, two orbital destinations',
    blurb:'Dawn explored Vesta and Ceres in the main asteroid belt.',
    year:'2007–2018', type:'Asteroid-belt orbiter', launch:'September 27, 2007', duration:'2007–2018', destination:'Vesta and Ceres, main asteroid belt',
    site:'Orbit around Ceres at the end of communications', status:'Communications ended in October 2018',
    overview:[
      'Dawn traveled to Vesta and Ceres, two bodies in the main asteroid belt between Mars and Jupiter. It entered orbit around Vesta in July 2011, departed in September 2012, and reached Ceres in March 2015.',
      'The mission was designed to investigate the bodies’ structure, composition, shape, and geological history. Comparing them was intended to help scientists understand conditions and processes from the early solar system.'
    ],
    sections:[
      ['Mapping from different orbits','At each target, Dawn changed its orbit to support observations from different distances. Around Ceres it moved from an initial high orbit to lower science orbits. The mission gathered imagery and measurements for investigating surface properties and internal structure.'],
      ['Electric propulsion','Solar arrays powered the spacecraft and its ion propulsion system. The ion engines used xenon, electrically accelerating charged particles to produce thrust. Separate hydrazine thrusters supported control of the spacecraft’s orientation. The two propellants served different functions.'],
      ['A long-lived final orbit','NSSDCA records the end of communications on October 31, 2018, with Dawn left orbiting Ceres. The record describes the final orbit as stable for several hundred years. That is an estimate of orbital longevity, not a promise of a perpetual orbit.']
    ],
    parts:[['Ion thrusters','Used electrically accelerated xenon for propulsion.'],['Solar arrays','Provided electrical power for the spacecraft and ion engines.'],['Radio antenna','Supported transmission of measurements to Earth.']],
    timeline:[['September 27, 2007','Launch.'],['July 16, 2011','Arrival at Vesta.'],['March 6, 2015','Arrival in orbit around Ceres.'],['October 31, 2018','Communications end.']],
    legacy:['An orbiter left at Ceres','Dawn was left in orbit rather than placed on the surface. The catalog’s final-orbit estimate describes its expected persistence; this website does not track its present position.'],
    quiz:['Where was Dawn left at the end of communications?','In orbit around Ceres','On the surface of Mars','Back on Earth','The NSSDCA record places Dawn in a final orbit around Ceres.']
  },
  {
    id:'near', sourceIds:['near','nearRecord'], title:'From asteroid orbit to the surface',
    blurb:'NEAR Shoemaker orbited Eros, then survived a controlled touchdown.',
    world:'Near-Earth space', year:'1996–2001', type:'Asteroid orbiter', launch:'February 17, 1996', duration:'1996–2001', destination:'433 Eros, a near-Earth asteroid',
    site:'Surface of asteroid 433 Eros', status:'Final contact: February 28, 2001',
    overview:[
      'NEAR Shoemaker was designed to study the near-Earth asteroid Eros from orbit. Its investigations addressed the asteroid’s shape, composition, internal mass distribution, and magnetic field. It also flew past asteroid Mathilde during its journey.',
      'An aborted engine burn delayed the planned rendezvous. After a revised flight path, NEAR entered orbit around Eros on February 14, 2000. It became the first spacecraft to orbit an asteroid.'
    ],
    sections:[
      ['Several instruments, one asteroid','Cameras, spectrometers, a laser rangefinder, and a magnetometer supported the investigation. Radio tracking was also used to estimate Eros’s gravity field. Observations were made from a series of changing orbits and close passes.'],
      ['What the observations revealed','NASA’s supplied mission page reports that NEAR found no magnetic field at Eros. Its near-infrared spectrometer mapped more than 70 percent of the surface, and the spacecraft returned about 160,000 images. These are reported outcomes, rather than just planned objectives.'],
      ['An extended surface experiment','A controlled descent ended with touchdown on February 12, 2001. The spacecraft survived and its gamma-ray spectrometer collected measurements from the surface. Contact continued until February 28, extending the mission beyond its orbital investigation.']
    ],
    parts:[['Spectrometers','Investigated composition using infrared, X-ray, and gamma-ray measurements.'],['Solar panels','Supplied electrical power.'],['Radio antenna','Supported communications and radio tracking.']],
    timeline:[['February 17, 1996','Launch.'],['February 14, 2000','Entry into orbit around Eros.'],['February 12, 2001','Touchdown on Eros.'],['February 28, 2001','Final contact.']],
    legacy:['Resting on Eros','NEAR remained on Eros after the final contact. An attempt to communicate with it again in December 2002 was unsuccessful. Eros is a near-Earth asteroid; this mission is not a visit to Mars or to a main-belt destination.'],
    quiz:['What happened after NEAR touched down?','It returned additional measurements from the surface','It immediately returned to Earth','It drove across Eros on wheels','NEAR survived touchdown and continued surface measurements until final contact later that month.']
  },
  {
    id:'pioneer', sourceIds:['pioneer','pioneerRecord'], title:'A first encounter with Jupiter',
    blurb:'Pioneer 10 crossed the asteroid belt and flew past the giant planet.',
    year:'1972–2003', type:'Deep-space flyby probe', launch:'March 3, 1972 (UTC)', duration:'Launch to last signal: nearly 31 years', destination:'Jupiter, then an outward escape trajectory',
    site:'Outward trajectory from the solar system', status:'Last signal detected: January 23, 2003',
    overview:[
      'Pioneer 10 was the first spacecraft to cross the asteroid belt and fly past Jupiter. It launched in 1972 and made its closest approach to the planet on December 4, 1973, measured in Universal Time.',
      'Its instruments investigated particles, radiation, magnetic fields, dust, and the giant planet. The spacecraft continued outward after the flyby, following an escape trajectory from the solar system.'
    ],
    sections:[
      ['Encountering Jupiter’s environment','Pioneer measured changes as it entered Jupiter’s surrounding magnetic environment and returned images of the planet and some moons. NASA reports that scientists identified plasma within Jupiter’s magnetic field using the mission’s measurements.'],
      ['Power for a distant spacecraft','Radioisotope generators supplied electrical power. A large dish antenna communicated with Earth through the Deep Space Network. As available power declined, instruments and systems were switched off or operated according to power-sharing schedules.'],
      ['Data and a final signal','Routine tracking ended in 1997, but occasional contact continued. The last telemetry data arrived in April 2002. The last detected signal, in January 2003, did not provide a normal data downlink. Distinguishing these events avoids treating the last signal as the last complete scientific observation.']
    ],
    parts:[['Particle instruments','Investigated charged particles and radiation.'],['Dish antenna','Supported radio communication with Earth.'],['Radioisotope generators','Supplied electricity as the spacecraft traveled outward.']],
    timeline:[['March 3, 1972 (UTC)','Launch; March 2 at the Florida launch site.'],['December 4, 1973 (UTC)','Closest approach to Jupiter.'],['April 27, 2002','Last telemetry data.'],['January 23, 2003','Last detected signal.']],
    legacy:['Traveling without contact','Pioneer 10 is no longer communicating. The supplied records describe an outward escape trajectory. This page does not calculate a current distance or imply that its position is being measured today.'],
    quiz:['Was the last detected signal the same event as the last telemetry data?','No; telemetry ended in 2002 and the last signal was in 2003','Yes; both happened at launch','Yes; both happened during the Jupiter flyby','The supplied records distinguish the final telemetry in April 2002 from the signal detected in January 2003.']
  },
  {
    id:'kepler', sourceIds:['kepler','keplerRecord'], title:'Finding planets in changing starlight',
    blurb:'Kepler watched stars for the small dips caused by transiting planets.',
    year:'2009–2018', type:'Space telescope', launch:'March 7, 2009 (UTC)', duration:'2009–2018', destination:'Earth-trailing orbit around the Sun',
    site:'Heliocentric orbit, trailing Earth', status:'Retired in October 2018',
    overview:[
      'Kepler searched for planets around other stars by measuring changes in starlight. When a planet crosses in front of its star, the star’s measured brightness can dip. This crossing is called a transit.',
      'The telescope repeatedly monitored a field of stars. Its discoveries showed that planets are widespread and that planetary systems can differ greatly from our own. Its extended mission was called K2.'
    ],
    sections:[
      ['A varied population of planets','NASA reports that Kepler commonly found planets between Earth and Neptune in size, a size category absent from our solar system. It also found tightly packed systems with several planets orbiting close to their stars.'],
      ['A second observing mission','After a second reaction wheel failed in 2013, Kepler could no longer maintain its original precise pointing. Engineers used sunlight pressure with the remaining control system to enable K2, observing different fields along the ecliptic.'],
      ['An archive after retirement','NASA retired Kepler on October 30, 2018, after fuel became insufficient for further science operations. Measurements remained available to researchers, including data from K2. Retirement ended new observations without erasing the information already returned.']
    ],
    parts:[['Image sensor array','Measured starlight for the transit search.'],['Telescope','Collected light from the observed field of stars.'],['Reaction wheels','Helped maintain the telescope’s pointing direction.']],
    timeline:[['March 7, 2009 (UTC)','Launch; March 6 at the Florida launch site.'],['May 2013','A second reaction wheel fails.'],['October 30, 2018','NASA retires Kepler.']],
    legacy:['A retired telescope in solar orbit','Kepler was placed in an Earth-trailing orbit around the Sun. It was retired in that solar orbit, away from Earth. Its observations continue to form an astronomical data archive.'],
    quiz:['What is a transit in Kepler’s planet search?','A planet crossing in front of its star','A spacecraft landing on a star','A star moving behind the Moon','A transiting planet blocks a small amount of starlight, creating a measurable brightness dip.']
  }
];
