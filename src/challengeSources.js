// Editorial source boundary supplied by the user. Media credits are separate.
const record = id => `https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=${id}`;
export const sourceReviewDate = '2026-11-14';
export const challengeSources = {
  eagle: {label:'NSSDCA: Apollo 11 lunar module / EASEP', url:record('1969-059C'), basis:'Supplied resource'},
  apollo15: {label:'NSSDCA: Apollo 15 lunar module / ALSEP / rover', url:record('1971-063C'), basis:'Supplied resource'},
  lrv: {label:'NSSDCA: Lunar Roving Vehicle', url:'https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo_lrv.html', basis:'NSSDCA article linked from the supplied Apollo 15 record'},
  rovers: {label:'NASA: Spirit and Opportunity', url:'https://science.nasa.gov/mission/mars-exploration-rovers-spirit-and-opportunity/', basis:'Supplied resource'},
  opportunity: {label:'NSSDCA: Opportunity', url:record('2003-032A'), basis:'Record in the supplied NSSDCA catalog'},
  ingenuity: {label:'NASA: Ingenuity', url:'https://science.nasa.gov/mission/mars-2020-perseverance/ingenuity-mars-helicopter/', basis:'Supplied resource'},
  viking: {label:'NASA: Viking 1', url:'https://science.nasa.gov/mission/viking-1/', basis:'Supplied resource'},
  viking1: {label:'NSSDCA: Viking 1 lander', url:record('1975-075C'), basis:'Record in the supplied NSSDCA catalog'},
  viking2: {label:'NSSDCA: Viking 2 lander', url:record('1975-083C'), basis:'Record in the supplied NSSDCA catalog'},
  insight: {label:'NASA: InSight', url:'https://science.nasa.gov/mission/insight/', basis:'Supplied resource'},
  insightRecord: {label:'NSSDCA: InSight', url:record('2018-042A'), basis:'Record in the supplied NSSDCA catalog'},
  dawn: {label:'NASA: Dawn', url:'https://science.nasa.gov/mission/dawn/', basis:'Supplied resource'},
  dawnRecord: {label:'NSSDCA: Dawn', url:record('2007-043A'), basis:'Record in the supplied NSSDCA catalog'},
  near: {label:'NASA: NEAR Shoemaker', url:'https://science.nasa.gov/mission/near-shoemaker/', basis:'Supplied resource'},
  nearRecord: {label:'NSSDCA: NEAR Shoemaker', url:record('1996-008A'), basis:'Record in the supplied NSSDCA catalog'},
  pioneer: {label:'NASA: Pioneer 10', url:'https://science.nasa.gov/mission/pioneer-10/', basis:'Supplied resource'},
  pioneerRecord: {label:'NSSDCA: Pioneer 10', url:record('1972-012A'), basis:'Record in the supplied NSSDCA catalog'},
  kepler: {label:'NASA: Kepler / K2', url:'https://science.nasa.gov/mission/kepler/', basis:'Supplied resource'},
  keplerRecord: {label:'NSSDCA: Kepler', url:record('2009-011A'), basis:'Record in the supplied NSSDCA catalog'},
};
