// Original educational summaries. Mission-specific sources are displayed on each page.
// Dates follow the linked NASA mission records; durations distinguish surface work from the whole mission.
const nasa = slug => `https://science.nasa.gov/mission/${slug}/`;
const section = (title, ...paragraphs) => ({title, paragraphs});

export const missionDetails = {
  eagle: {
    type: 'Crewed lunar lander', launch: 'July 16, 1969', duration: 'About 21 hours on the Moon',
    overview: [
      'Eagle was the part of Apollo 11 built specifically for the trip between lunar orbit and the surface. Neil Armstrong and Buzz Aldrin descended in it while Michael Collins stayed aboard Columbia. The mission had to demonstrate both a safe landing and a way to reunite the crew for the journey home.',
      'The lander also made a short scientific expedition possible. The crew photographed the terrain, collected rocks and soil, and deployed experiments. Those samples could be examined with laboratory instruments far larger and more varied than anything the astronauts could carry to the Moon.'
    ],
    sections: [
      section('Two stages, two different jobs', 'The descent stage carried the landing engine, legs, and equipment needed at the surface. The ascent stage held the pressurized crew cabin and its own engine. Leaving the lower structure behind reduced the mass that had to return to orbit. The familiar complete lunar-module model therefore shows more hardware than remains at Tranquility Base today.'),
      section('An experiment beyond the landing', 'A passive seismometer investigated lunar vibrations, while a laser reflector provided a target for ranging measurements from Earth. The crew also exposed a foil sheet to collect particles from the solar wind and returned it for analysis. These experiments asked different questions: what the Moon is like inside, how far away it is, and what particles arrive from the Sun.'),
      section('Reading the site from orbit', 'Later Lunar Reconnaissance Orbiter images reveal the descent stage and disturbed paths around the landing site. Changing sunlight alters the shadows, helping small features stand out. The site connects the photographs and radio conversations from 1969 with a landscape that can still be studied from above.')
    ],
    timeline: [['July 16, 1969','Apollo 11 launches from Florida.','Launch'],['July 20, 1969','Eagle lands at Tranquility Base.','Landing'],['July 21, 1969','The ascent stage leaves the Moon.','Operations'],['July 24, 1969','The crew returns to Earth.','Operations']],
    sources: [['Apollo 11 mission','https://www.nasa.gov/mission/apollo-11/'],['NASA lunar experiment records','https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo11info.html'],['Landing site from orbit','https://science.nasa.gov/resource/apollo-11-landing-site-from-dawn-to-dusk/']]
  },
  falcon: {
    type: 'Crewed lunar lander', launch: 'July 26, 1971', duration: 'Nearly 3 days on the Moon',
    overview: [
      'Apollo 15 expanded lunar exploration from relatively short visits into a longer field expedition. Falcon brought David Scott and James Irwin to the Hadley–Apennine region, where mountains, plains, and a winding channel offered different geological clues within one landing area.',
      'The mission combined work on the ground with observations from orbit. Alfred Worden operated instruments aboard Endeavour while his crewmates explored below. Connecting a rock sample to its landscape and to an orbital view helps scientists understand where the rock came from and what event it records.'
    ],
    sections: [
      section('A base for a larger expedition', 'Falcon was adapted for a heavier payload and a longer stay than earlier lunar modules. Its descent stage delivered the folded rover, surface experiments, and exploration equipment. Inside the cabin, the astronauts could rest between excursions. The lander was therefore a transport, a shelter, and the starting point for traverses across unfamiliar ground.'),
      section('Why Hadley mattered', 'The landing area placed the crew near both mountain material and the edge of Hadley Rille. Photographs, sample locations, and field descriptions gave the returned rocks a geological context. A sample alone can reveal composition and age; knowing its setting helps explain the larger history of the terrain.'),
      section('Hardware left as a record', 'Falcon’s ascent stage returned the crew to lunar orbit on August 2. Its descent stage remained beside the rover and experiment sites. The complete lunar-module model represents the vehicle before separation, rather than the exact present-day arrangement of equipment on the surface.')
    ],
    timeline: [['July 26, 1971','Apollo 15 launches.','Launch'],['July 30, 1971','Falcon lands near Hadley Rille.','Landing'],['August 2, 1971','Scott and Irwin leave the surface.','Operations'],['August 7, 1971','Apollo 15 splashes down.','Operations']],
    sources: [['Apollo 15 mission','https://www.nasa.gov/mission/apollo-15/'],['Apollo 15 mission summary','https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_15a_Summary.htm'],['NASA lunar records','https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo15info.html']]
  },
  alsep: {
    type: 'Lunar surface science station', launch: 'July 26, 1971', duration: '1971–1977 surface operations',
    overview: [
      'The Apollo Lunar Surface Experiments Package, or ALSEP, turned a brief astronaut visit into years of observations. Apollo 15’s instruments were connected to a central station that handled commands and transmitted measurements. The station could continue its work after Falcon and its crew had departed.',
      'Long records matter because many changes cannot be understood from a single reading. Repeated observations let researchers compare quiet periods with impacts, moonquakes, and changes in the surrounding environment. Multiple Apollo stations also provided measurements from different parts of the Moon.'
    ],
    sections: [
      section('Listening below the surface', 'The passive seismic experiment recorded ground motion. Waves from a disturbance travel through different materials in different ways, so their arrival times and shapes contain clues about the interior. Apollo 15 also carried a heat-flow experiment, which used subsurface temperature measurements to investigate heat escaping from the Moon.'),
      section('More than one instrument', 'The payload included a surface magnetometer and instruments studying charged particles and the very thin lunar environment. A radioisotope generator supplied electricity without requiring sunlight. Cables connected the experiments to the central station, making careful placement part of the science: instruments needed suitable ground and separation from sources of interference.'),
      section('A quiet station, a useful archive', 'NASA shut down the ALSEP network on September 30, 1977. The equipment remains on the Moon, but the measurements are preserved in scientific archives. The station illustrates an important distinction: the end of data collection does not end the value of the data already collected.')
    ],
    timeline: [['July 26, 1971','The equipment launches aboard Apollo 15.','Launch'],['July 31, 1971','The crew deploys the surface station.','Operations'],['September 30, 1977','NASA shuts down the ALSEP network.','Mission end']],
    sources: [['ALSEP hardware and operations','https://www.nasa.gov/wp-content/uploads/static/history/alsj/HamishALSEP.html'],['Apollo 15 experiment records','https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo15info.html'],['ALSEP operating dates','https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_18-31_ALSEP_Arrays_and_Status.htm'],['NASA radioisotope-powered missions','https://science.nasa.gov/planetary-science/programs/radioisotope-power-systems/missions/']]
  },
  'lunar-rover': {
    type: 'Crewed electric rover', launch: 'July 26, 1971', duration: '3 driving excursions over 3 days',
    overview: [
      'Apollo 15 carried the first Lunar Roving Vehicle used on the Moon. Its job was simple to describe but difficult to engineer: take two suited astronauts, their tools, cameras, and collected samples across rough terrain, then bring them back to the lander.',
      'Mobility changed the science. Instead of studying only the ground close to Falcon, Scott and Irwin could compare sites along planned routes. Each stop added another piece of evidence about the relationship between the mountains, impact debris, and volcanic plains around Hadley–Apennine.'
    ],
    sections: [
      section('A vehicle that packed down', 'The rover folded into a compartment on Falcon’s descent stage for the trip to the Moon. Once deployed, it used batteries and electric drive rather than a combustion engine. Its equipment included navigation aids, communications antennas, a television camera, and places to carry geological tools and sample bags. Exploration still had to fit within the astronauts’ life-support limits.'),
      section('What the Genesis Rock tells us', 'One famous sample from the mission, rock 15415, is an anorthosite rich in plagioclase. It provided evidence about the Moon’s ancient crust. Its value comes from both laboratory analysis and the crew’s field observations: the astronauts could recognize a promising specimen, document its setting, and bring it home for repeated study.'),
      section('A field tool with a lasting footprint', 'The Apollo 15 rover covered about 27.9 kilometers and stayed on the Moon when the crew left. It did not return samples by itself; it extended the reach of the people collecting them. Its tracks and final parking place remain part of the physical record of that expedition.')
    ],
    timeline: [['July 26, 1971','The folded rover launches with Apollo 15.','Launch'],['July 31, 1971','Scott and Irwin begin using it on the Moon.','Operations'],['August 2, 1971','The rover is left at Hadley–Apennine.','Operations']],
    sources: [['Rover design and Apollo 15 traverses','https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_15a_Summary.htm'],['The Genesis Rock','https://science.nasa.gov/solar-system/moon/genesis-rock/']]
  },
  opportunity: {
    type: 'Robotic rover', launch: 'July 7, 2003', duration: 'About 14 years and 5 months from landing to last contact',
    overview: [
      'Opportunity explored Mars as a mobile field geologist. Its team used distant views to choose promising targets, then moved closer to investigate rock textures and chemistry. The goal was to reconstruct environments where water had once affected the ground, rather than to search directly for living organisms.',
      'A rover can connect measurements that would otherwise be isolated. At each stop, the shape of the landscape, the order of rock layers, and the minerals inside those layers become parts of the same investigation. Opportunity repeated that process over a route longer than 45 kilometers.'
    ],
    sections: [
      section('From panorama to rock surface', 'Mast cameras surveyed the terrain, while a microscopic imager and spectrometers on the arm examined nearby targets. The rock abrasion tool could remove weathered material to expose a fresher surface. Comparing the outside and inside of a rock helped separate its original properties from changes caused by exposure to the Martian environment.'),
      section('Building a case for ancient water', 'Hematite-rich spheres were one clue, but the interpretation depended on their surroundings too. Rock layers, mineral chemistry, and other textures provided complementary evidence of water-related processes. Finding an environment that could once have supported microbes is different from demonstrating that microbes actually lived there.'),
      section('A mission measured in persistence', 'Opportunity survived far beyond its planned 90-sol mission. A global dust storm cut off sunlight in 2018, and the last communication arrived on June 10. NASA ended recovery efforts in February 2019. Its photographs and instrument measurements still let researchers revisit places that no active rover is currently exploring.')
    ],
    timeline: [['July 7, 2003','Opportunity launches (July 8 UTC).','Launch'],['January 25, 2004','The rover lands at Meridiani Planum (January 24 Pacific Standard Time).','Landing'],['June 10, 2018','The last communication is received.','Final signal'],['February 13, 2019','NASA declares the mission complete.','Mission end']],
    sources: [['Opportunity mission record',nasa('mer-opportunity')],['Evidence at Meridiani Planum','https://science.nasa.gov/resource/meridiani-planum-2/'],['Opportunity’s final traverse map','https://science.nasa.gov/photojournal/opportunitys-final-traverse-map/']]
  },
  ingenuity: {
    type: 'Experimental helicopter', launch: 'July 30, 2020', duration: 'Nearly 3 years of flight operations · 72 flights',
    overview: [
      'Ingenuity was a flying engineering experiment delivered beneath the Perseverance rover. The initial question was whether a small aircraft could take off, control its motion, and land in Mars’s thin atmosphere. It was not designed as a full scientific laboratory or a replacement for the rover.',
      'After completing its initial demonstrations, Ingenuity became an aerial scout. Views from above helped the rover team inspect terrain from a different angle. Later flights also tested the aircraft’s capabilities, creating practical experience that could inform the design and operation of future planetary aircraft.'
    ],
    sections: [
      section('Flying without a live pilot', 'The helicopter had to execute flight instructions onboard rather than wait for real-time steering from Earth. Its navigation system used images of ground features to estimate movement. This made the appearance of the surface important: clear, recognizable features are more useful for visual navigation than terrain that looks nearly the same everywhere.'),
      section('Small craft, demanding conditions', 'A lightweight body and fast counter-rotating blades made flight possible in very low-density air. Its solar panel recharged batteries, which also supported survival between flights. Every flight was therefore part of a wider operating cycle involving power, communications, temperature, and a suitable place to land.'),
      section('What remains after flight 72', 'The last flight took place on January 18, 2024; rotor damage ended further flying. The helicopter remains on Mars. The lasting result is more than a flight count: engineers gained experience with navigation, flight planning, and aircraft behavior in an environment where no powered aircraft had flown before.')
    ],
    timeline: [['July 30, 2020','Ingenuity launches with Mars 2020.','Launch'],['February 18, 2021','Ingenuity lands at Jezero Crater aboard Perseverance.','Landing'],['April 19, 2021','It makes the first powered, controlled flight on another planet.','Operations'],['January 18, 2024','The helicopter makes its final flight.','Operations'],['January 25, 2024','NASA announces the end of the flight mission.','Mission end'],['April 16, 2024','The mission team monitors a transmission during its final scheduled downlink shift.','Operations']],
    sources: [['Ingenuity mission',nasa('mars-2020-perseverance/ingenuity-mars-helicopter')],['Flight navigation and the sixth-flight anomaly','https://science.nasa.gov/blog/surviving-an-in-flight-anomaly-what-happened-on-ingenuitys-sixth-flight/'],['NASA mission end announcement','https://www.nasa.gov/news-release/after-three-years-on-mars-nasas-ingenuity-helicopter-mission-ends/'],['Ingenuity’s final scheduled downlink shift','https://www.jpl.nasa.gov/news/nasas-ingenuity-mars-helicopter-team-says-goodbye-for-now/']]
  },
  viking1: {
    type: 'Robotic lander', launch: 'August 20, 1975', duration: '1976–1982 surface operations',
    overview: [
      'Viking 1 combined an orbiter with a stationary lander. The orbiter supplied a broad view of Mars, while the lander investigated a small patch of ground in detail. Together, they linked the appearance of the planet from space with direct measurements of its surface and atmosphere.',
      'After touching down at Chryse Planitia, the lander became a fixed observing station. It could not drive toward a more interesting rock, so its cameras and sampling arm had to make the most of the terrain within reach. Repeated observations also documented changes over time.'
    ],
    sections: [
      section('A laboratory on three legs', 'The sampling arm delivered material to instruments inside the lander. Cameras surveyed the site, weather sensors tracked local conditions, and chemical experiments examined the soil. Radioisotope generators provided power independently of the day–night cycle. Unlike a returned sample, however, each measurement had to be made with the instruments already carried to Mars.'),
      section('The difficult question of life', 'Viking’s biology experiments looked for chemical behavior that might indicate living processes. Interpreting the results required considering nonbiological explanations and comparing different instruments. The mission did not establish the presence of life. It demonstrated why a single intriguing signal needs supporting evidence before it can answer such a large question.'),
      section('A foundation for later explorers', 'The lander continued operating until 1982. Viking’s images, weather records, and soil measurements became reference points for later missions. Its durable presence on the surface is a reminder that an inactive spacecraft can mark the place where a new kind of planetary observation began.')
    ],
    timeline: [['August 20, 1975','Viking 1 launches.','Launch'],['July 20, 1976','The lander touches down in Chryse Planitia.','Landing'],['November 1982','Communications with the lander end.','Final signal']],
    sources: [['Viking 1 mission',nasa('viking-1')],['Viking spacecraft and experiments',nasa('viking/spacecraft-and-science')]]
  },
  viking2: {
    type: 'Robotic lander', launch: 'September 9, 1975', duration: '1976–1980 surface operations',
    overview: [
      'Viking 2 gave scientists a second surface station on Mars, far from Viking 1. Its Utopia Planitia landing site was rockier and farther north. A second location mattered because measurements from one patch of ground cannot automatically describe conditions across an entire planet.',
      'The paired missions carried broadly similar instruments. That made it possible to compare observations without every difference being caused by a completely different spacecraft design. Images and weather records from the two sites revealed both shared Martian characteristics and local variations.'
    ],
    sections: [
      section('Watching a Martian season', 'The cameras recorded frost appearing on the ground, while weather instruments monitored temperature, pressure, and wind. Observing the same landscape repeatedly turned the landing site into a natural laboratory. A still photograph shows a moment; a sequence can reveal which features change with season and which remain in place.'),
      section('Working within arm’s reach', 'The lander’s arm collected nearby soil for analysis. Its instrument suite included cameras, chemical and biological experiments, and a seismometer. Large rocks around the lander constrained where samples could be taken. The biology investigations, considered alongside Viking 1’s results, did not establish that Mars harbored life.'),
      section('Two viewpoints on one world', 'The Viking 2 orbiter finished operations before the lander, which continued until April 1980. The surviving hardware is still at the landing site. Its scientific value includes the ability to compare northern surface conditions with the different setting examined by Viking 1, rather than treating either site as the whole story of Mars.')
    ],
    timeline: [['September 9, 1975','Viking 2 launches.','Launch'],['September 3, 1976','The lander arrives in Utopia Planitia.','Landing'],['April 11, 1980','The last data from the lander reach Earth, according to NASA’s Viking project summary.','Final signal'],['April 12, 1980','NASA’s Viking 2 mission record lists the end of the lander mission.','Mission end']],
    sources: [['Viking 2 mission',nasa('viking-2')],['Viking project summary',nasa('viking')],['Viking spacecraft and experiments',nasa('viking/spacecraft-and-science')]]
  },
  insight: {
    type: 'Geophysical lander', launch: 'May 5, 2018', duration: 'About 4 years on Mars',
    overview: [
      'InSight studied a part of Mars that a camera cannot directly see: the interior. Instead of driving between sites, it stayed at Elysium Planitia and measured signals passing through the planet. The mission treated Mars as a geological body with a crust, mantle, and core.',
      'Its robotic arm placed instruments onto the ground. Separating the seismometer from the spacecraft and covering it against environmental disturbances helped scientists distinguish useful ground motion from noise. Patient listening could reveal structures far deeper than any available drill could reach.'
    ],
    sections: [
      section('Turning vibrations into an interior map', 'Seismic waves change speed and behavior as they pass through different materials. Comparing arrivals from marsquakes and impacts allowed scientists to investigate the thickness and properties of internal layers. These are interpretations of measured signals, not photographs of a cut-open planet, and they can improve as researchers reanalyze the record.'),
      section('The experiment that could not dig deep enough', 'The heat probe, nicknamed the mole, was intended to burrow and measure heat escaping from below. The soil did not provide the friction its hammering mechanism needed. After extensive attempts to help it with the robotic arm, the team ended that effort. The experience still supplied useful information about the soil and the challenges of subsurface exploration.'),
      section('Science after the panels went dark', 'Accumulating dust reduced the power available from InSight’s solar arrays. The mission ended in December 2022, leaving its instruments on the surface. Its seismic archive remains valuable because new analytical methods can extract information from measurements even after the lander can no longer send another signal.')
    ],
    timeline: [['May 5, 2018','InSight launches from California.','Launch'],['November 26, 2018','The lander reaches Elysium Planitia.','Landing'],['January 2021','The team ends attempts to bury the heat probe.','Operations'],['December 15, 2022','Earth receives the last transmission from InSight.','Final signal'],['December 21, 2022','NASA announces the end of the mission.','Mission end']],
    sources: [['InSight mission',nasa('insight')],['The mole investigation','https://www.jpl.nasa.gov/news/nasa-insights-mole-ends-its-journey-on-mars/'],['NASA mission retirement announcement','https://www.nasa.gov/missions/insight/nasa-retires-insight-mars-lander-mission-after-years-of-science/']]
  },
  dawn: {
    type: 'Asteroid-belt orbiter', launch: 'September 27, 2007', duration: '11 years',
    overview: [
      'Dawn studied two very different survivors from the early solar system: rocky Vesta and ice-rich Ceres. Rather than taking brief flyby snapshots, it entered orbit around each world. Repeated passes allowed detailed mapping from multiple viewing angles and altitudes.',
      'Comparing the two targets helped scientists investigate why small worlds developed differently. Vesta preserves evidence of a rocky body that experienced melting and differentiation. Ceres contains abundant water-related materials, making it a contrasting record of the ingredients and processes present during planetary formation.'
    ],
    sections: [
      section('A gentle engine for a long journey', 'Dawn’s ion engines accelerated charged xenon atoms using electrical energy. Their thrust was small, but could be applied over long periods, gradually changing the spacecraft’s velocity. Solar arrays powered the system. This efficient approach enabled Dawn to leave orbit around Vesta and travel onward to Ceres instead of ending at its first destination.'),
      section('Different instruments, complementary clues', 'The framing camera recorded landforms, while spectrometers helped identify surface composition. An image can show where a bright deposit lies; spectral measurements help determine what it contains. Combining shape, chemistry, and geological setting is more informative than treating a visually striking feature as an answer by itself.'),
      section('A final orbit around Ceres', 'Dawn’s mission ended in 2018 after its supply of hydrazine for controlling orientation was exhausted. That was separate from the xenon used by the ion propulsion system. The spacecraft remained in orbit around Ceres, while its maps and measurements continue to support investigations of both worlds.')
    ],
    timeline: [['September 27, 2007','Dawn launches.','Launch'],['July 16, 2011','The spacecraft enters orbit around Vesta (July 15 Pacific time).','Orbit & flyby'],['March 6, 2015','Dawn arrives in orbit around Ceres.','Orbit & flyby'],['November 1, 2018','NASA announces the mission’s end after Dawn misses scheduled contacts.','Mission end']],
    sources: [['Dawn mission',nasa('dawn')],['Comparing Vesta and Ceres',nasa('dawn/science/overview')],['Ion propulsion',nasa('dawn/technology/ion-propulsion')],['End of mission',nasa('dawn/toolkit/end-of-mission')]]
  },
  near: {
    type: 'Asteroid orbiter and lander', launch: 'February 17, 1996', duration: '5 years',
    overview: [
      'NEAR Shoemaker turned asteroid Eros from a distant point of light into a mapped world. After entering orbit, it investigated the asteroid’s shape, surface materials, gravity, and geological features. It also visited asteroid Mathilde on the way, offering a comparison with a different kind of small body.',
      'Orbiting an irregular asteroid is different from circling a large, nearly spherical planet. Its gravity is weak and depends on how mass is distributed through its uneven shape. Tracking the spacecraft’s motion therefore contributed to the science as well as to safe navigation.'
    ],
    sections: [
      section('Measuring shape and composition', 'The laser rangefinder timed pulses traveling to the surface and back to measure topography. Images supplied the appearance of craters and boulders. Infrared, X-ray, and gamma-ray measurements provided different clues to minerals and elements. Together these observations helped researchers compare Eros with meteorites studied in laboratories on Earth.'),
      section('An orbiter’s unexpected landing', 'The spacecraft was not designed as a lander, but a controlled descent brought it gently onto Eros on February 12, 2001. Surviving touchdown allowed additional measurements from the surface. The gamma-ray instrument, now much closer to the rock, obtained a stronger compositional record than it could from orbit.'),
      section('Why the last measurements mattered', 'Contact ended later that month. The final experiment showed how much the distance between an instrument and its target can affect a measurement. NEAR left behind a spacecraft on Eros and an archive linking global maps to an unusually close examination of asteroid material.')
    ],
    timeline: [['February 17, 1996','NEAR launches.','Launch'],['February 14, 2000','It enters orbit around Eros.','Orbit & flyby'],['February 12, 2001','The spacecraft lands on Eros.','Landing'],['February 28, 2001','Final contact with the spacecraft.','Final signal']],
    sources: [['NEAR Shoemaker mission',nasa('near-shoemaker')],['NASA NEAR science results','https://nssdc.gsfc.nasa.gov/planetary/mission/near/near_science.html']]
  },
  pioneer: {
    type: 'Deep-space flyby probe', launch: 'March 2, 1972', duration: 'Signals received over nearly 31 years',
    overview: [
      'Pioneer 10 opened a route to the outer planets. It crossed the main asteroid belt and made the first spacecraft flyby of Jupiter. The encounter investigated a giant planet and its surroundings before later missions could be designed with direct knowledge of that environment.',
      'Its instruments studied particles, fields, dust, and radiation as well as the planet’s appearance. Those measurements addressed practical questions about spacecraft survival alongside scientific questions about Jupiter. A pathfinder can be valuable both for what it discovers and for what it teaches the missions that follow.'
    ],
    sections: [
      section('Power far from sunlight', 'Pioneer used radioisotope generators to supply electricity where sunlight was much weaker than near Earth. These devices convert heat from radioactive decay into electrical power; they are not rocket engines. A large dish antenna directed the spacecraft’s faint radio signal back toward Earth across an increasing distance.'),
      section('A brief encounter with a giant', 'During the Jupiter flyby, particle detectors and magnetic measurements sampled the planet’s intense surrounding environment. A flyby offers limited time near the target, so the sequence of observations must be planned carefully. Pioneer’s results helped establish the radiation conditions that future spacecraft would have to tolerate.'),
      section('Silence does not mean a stop', 'NASA received the last weak signal in January 2003, after electrical power had declined substantially. The spacecraft continues along its outbound trajectory without communicating. Its motion does not require continuous engine thrust: in space, a vehicle keeps moving while gravity changes its path.')
    ],
    timeline: [['March 2, 1972','Pioneer 10 launches.','Launch'],['December 4, 1973','The spacecraft makes its closest approach to Jupiter (December 3 in California).','Orbit & flyby'],['March 31, 1997','Routine tracking ends. Intermittent contacts continue.','Mission end'],['January 23, 2003','Earth receives its last signal.','Final signal']],
    sources: [['Pioneer 10 mission',nasa('pioneer-10')],['Launch and spacecraft design','https://www.nasa.gov/history/50-years-ago-pioneer-10-launches-to-explore-jupiter/'],['The final signal','https://science.nasa.gov/missions/pioneer/pioneer-10-sends-last-signal/']]
  },
  kepler: {
    type: 'Space telescope', launch: 'March 6, 2009', duration: '9 years of observations',
    overview: [
      'Kepler searched for planets by measuring starlight with great precision. In its original mission, it repeatedly observed the same large field of stars. Watching continuously made it possible to find the small, regularly repeating brightness changes produced when some planets passed in front of their stars.',
      'The mission transformed a collection of individual discoveries into a population study. A carefully observed group of stars can help researchers estimate how common different sizes and orbital arrangements of planets are. The result depends on understanding which planets the instrument could detect and which it would miss.'
    ],
    sections: [
      section('What a transit can reveal', 'The depth of a transit is related to the planet’s size compared with its star, while the interval between transits reveals its orbital period. A dimming signal is not automatically a confirmed planet: other causes, including stellar companions, must be considered. Follow-up observations and careful analysis are part of turning a candidate into a discovery.'),
      section('A second mission called K2', 'After two reaction wheels failed, the spacecraft could no longer maintain its original observing pattern. Engineers developed K2 by balancing sunlight pressure with the remaining control system. It observed a sequence of fields along the ecliptic, extending the scientific usefulness of hardware that had lost a critical capability.'),
      section('An archive that keeps producing questions', 'Kepler was retired in 2018 after its fuel supply became insufficient for further operations. It remains in solar orbit. Its light curves preserve changes in stellar brightness, allowing researchers to revisit planetary candidates and study stellar behavior long after the telescope stopped observing.')
    ],
    timeline: [['March 6, 2009','Kepler launches (March 7 UTC).','Launch'],['May 2014','NASA approves the K2 mission.','Operations'],['October 30, 2018','NASA announces Kepler’s retirement.','Mission end'],['November 15, 2018','Kepler receives the commands to shut down its radio transmitters.','Operations']],
    sources: [['Kepler and K2 overview',nasa('kepler')],['Kepler mission history',nasa('kepler/in-depth')],['How K2 balanced the spacecraft','https://science.jpl.nasa.gov/projects/k2/'],['Kepler’s final shutdown commands','https://science.nasa.gov/universe/exoplanets/goodnight-kepler-final-commands-for-space-telescope/']]
  },
  mgs: {
    type: 'Mars mapping orbiter', launch: 'November 7, 1996', duration: '10 years from launch to mission end',
    overview: [
      'Mars Global Surveyor examined Mars as a connected planet rather than a single landing site. Repeated orbital passes produced views of its surface, atmosphere, topography, and magnetic environment. Its global measurements helped place close-up observations from later landers and rovers into a wider context.',
      'The mission’s instruments answered different versions of the same question: what kind of world is Mars? Images showed forms and textures, a laser measured elevation, and a thermal spectrometer supplied clues about materials and temperature. Comparing these maps helped scientists choose scientifically useful places to explore next.'
    ],
    sections: [
      section('Timing light to map height', 'The Mars Orbiter Laser Altimeter sent short pulses toward the ground and measured their return time. Combined with the spacecraft’s known position, the distance measurements built a global topographic map. Elevation adds information that ordinary photographs cannot supply reliably, such as the relative depth of basins and height of volcanic regions.'),
      section('Watching weather and terrain', 'The Mars Orbiter Camera had narrow-angle and wide-angle capabilities. Detailed views supported geological studies; wider views followed clouds, dust storms, and seasonal polar changes. Revisiting terrain is especially useful because a difference between images can reveal an active process rather than just a feature left by the distant past.'),
      section('A map for the next mission', 'Communications ended in 2006, when the spacecraft was in Mars orbit. The archive continued to support landing-site studies and comparisons with newer observations. Its legacy is a shared geographical framework: later measurements can be related to the same mapped landforms, elevations, and regional setting.')
    ],
    timeline: [['November 7, 1996','Mars Global Surveyor launches.','Launch'],['September 12, 1997','The spacecraft enters Mars orbit.','Orbit & flyby'],['November 2, 2006','Earth receives its last communication.','Final signal'],['November 14, 2006','NASA records the end of the mission.','Mission end']],
    sources: [['Mars Global Surveyor mission',nasa('mars-global-surveyor')],['Science instruments',nasa('mars-global-surveyor/science-instruments')],['JPL report on the last contact','https://www.jpl.nasa.gov/news/report-reveals-likely-causes-of-mars-spacecraft-loss/']]
  },
  magellan: {
    type: 'Venus radar orbiter', launch: 'May 4, 1989', duration: '5 years',
    overview: [
      'Magellan mapped a world hidden behind thick clouds. Visible-light cameras in orbit cannot provide a clear view of most of Venus’s surface, so the spacecraft used radar. Radio signals traveled through the clouds and returned echoes carrying information about the ground below.',
      'The resulting maps revealed volcanic landforms, deformed terrain, impact craters, and extensive plains. They gave scientists a way to compare the geological history of Venus with Earth despite the enormous differences between the planets’ present-day surface conditions.'
    ],
    sections: [
      section('An image made from echoes', 'Synthetic-aperture radar combined measurements taken as Magellan moved along its orbit. The resulting image records radar response rather than natural color. Brightness can depend on surface roughness, slope, viewing geometry, and material properties. Reading such an image therefore requires understanding the instrument, not simply interpreting bright areas as high ground.'),
      section('New science in old observations', 'In 2023, researchers reported changes in a volcanic vent in Magellan images collected months apart in 1991. They investigated whether different viewing angles could explain the appearance before interpreting it as evidence of volcanic activity. The discovery shows why preserving original observations matters: a new question can make an old dataset valuable again.'),
      section('The maps survived the spacecraft', 'The mission ended with a descent into Venus’s atmosphere in 1994, which destroyed Magellan. There is no intact orbiter waiting at Venus today. What remains is a radar archive that continues to guide geological research and planning for later Venus missions.')
    ],
    timeline: [['May 4, 1989','Magellan launches aboard Space Shuttle Atlantis.','Launch'],['August 10, 1990','It enters Venus orbit.','Orbit & flyby'],['October 12, 1994','NASA’s spacecraft chronology dates the loss of signal to October 12. NASA Science lists October 13.','Final signal'],['October 13, 1994','Magellan is presumed destroyed during atmospheric entry.','Mission end'],['March 2023','A study reports volcanic changes in its archived images.','Discovery']],
    sources: [['Magellan mission',nasa('magellan')],['NASA spacecraft chronology','https://nssdc.gsfc.nasa.gov/planetary/magellan.html'],['Volcanic activity in archived data','https://www.jpl.nasa.gov/news/nasas-magellan-data-reveals-volcanic-activity-on-venus/']]
  },
  galileo: {
    type: 'Jupiter orbiter and atmospheric probe', launch: 'October 18, 1989', duration: 'Nearly 14 years',
    overview: [
      'Galileo became the first spacecraft to orbit Jupiter. Its long residence allowed repeated encounters with the planet’s major moons and observations of a changing system. The mission also delivered a separate atmospheric probe to make direct measurements inside Jupiter’s atmosphere.',
      'An orbiter and a probe offer different kinds of access. The orbiter can return to many targets and view large regions, while a descending probe samples one path directly. Combining both approaches connected remote observations with measurements of the atmosphere itself.'
    ],
    sections: [
      section('Investigating the moons', 'Galileo’s images and field measurements revealed a diverse group of worlds. Io showed intense volcanic activity, and Ganymede was found to possess its own magnetic field. Around Europa, magnetic evidence supported the interpretation of an electrically conducting layer beneath the ice, consistent with a salty ocean. That is evidence of an ocean, not proof of life.'),
      section('A protected ending', 'With the spacecraft aging and its propellant running low, NASA directed it into Jupiter in September 2003. This avoided the risk of a future uncontrolled collision with Europa. The decision connected an engineering action—choosing the final trajectory—with the scientific value of keeping a potentially habitable world free of contamination from the spacecraft.'),
      section('What the archive preserves', 'Galileo itself was destroyed, but its images, spectra, and magnetic measurements remain available for analysis. They provide a historical baseline for later investigations of Jupiter and its moons. New missions can test interpretations and examine how familiar features look when measured with newer instruments.')
    ],
    timeline: [['October 18, 1989','Galileo launches aboard Atlantis.','Launch'],['December 7, 1995','Galileo enters Jupiter orbit and relays measurements from its atmospheric probe.','Orbit & flyby'],['September 21, 2003','The orbiter enters Jupiter’s atmosphere.','Mission end'],['September 21, 2003','The Deep Space Network receives the orbiter’s last signal.','Final signal']],
    sources: [['Galileo mission and science results',nasa('galileo')],['NASA end-of-mission science overview','https://assets.science.nasa.gov/content/dam/science/psd/solar/2023/09/g/galileo-end_presskit.pdf'],['Galileo’s final signal and atmospheric entry','https://www.jpl.nasa.gov/news/galileo-end-of-mission-status/']]
  },
  spitzer: {
    type: 'Infrared space telescope', launch: 'August 25, 2003', duration: 'More than 16 years',
    overview: [
      'Spitzer observed the universe in infrared light, revealing information that visible-light images alone cannot provide. Its targets ranged from nearby planetary material to star-forming clouds and distant galaxies. Studying another part of the spectrum changes which objects and physical processes stand out.',
      'Infrared astronomy also creates a design problem: a warm telescope emits infrared radiation of its own. Spitzer used cooling and thermal protection so that its instruments could detect faint astronomical signals without being overwhelmed by the observatory’s own heat.'
    ],
    sections: [
      section('Three ways to study infrared light', 'The observatory carried the Infrared Array Camera, Infrared Spectrograph, and Multiband Imaging Photometer. Images showed how emission was distributed, while spectra separated light by wavelength to reveal additional physical clues. The different instruments allowed researchers to investigate both the appearance and properties of their targets.'),
      section('A second life after the coolant', 'Spitzer exhausted its liquid helium in May 2009. Some instruments could no longer operate usefully, but two shorter-wavelength camera channels continued working. Passive cooling kept the telescope cold enough for this warm mission, extending its usefulness for years beyond the original cooled phase.'),
      section('A wider view of planetary systems', 'Spitzer investigated exoplanets as well as stars and galaxies, helping characterize the TRAPPIST-1 system and measuring planetary infrared emission. Operations ended on January 30, 2020. The telescope remains in an Earth-trailing solar orbit, while its observations can still be combined with newer data to study how cosmic objects behave across different wavelengths.')
    ],
    timeline: [['August 25, 2003','Spitzer launches.','Launch'],['May 15, 2009','Its liquid-helium supply runs out.','Operations'],['July 27, 2009','Spitzer begins its warm mission.','Operations'],['January 30, 2020','The observatory enters safe mode and NASA retires it.','Mission end']],
    sources: [['Spitzer mission',nasa('spitzer')],['Spitzer instruments and mission phases','https://www.jpl.nasa.gov/news/press_kits/spitzer/quick-facts/'],['Spitzer’s decommissioning','https://www.jpl.nasa.gov/news/nasas-spitzer-space-telescope-ends-mission-of-astronomical-discovery/']]
  }
};
