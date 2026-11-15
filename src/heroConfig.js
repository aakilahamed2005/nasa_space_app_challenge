// Select 'hubble' for the previous still photograph or 'rover' for the original hero.
const heroes = {
  orbital: {
    scene: 'orbital',
    description: 'Animated composite of NASA imagery: Hubble floats above Earth’s blue atmospheric horizon. Decorative motion, not a real-time orbital simulation.',
  },
  hubble: {
    scene: 'hubble',
    description: 'NASA photograph of the silver Hubble Space Telescope above Earth’s blue horizon and the blackness of space in March 2002',
    source: 'https://science.nasa.gov/asset/hubble/nasas-hubble-space-telescope/',
    credit: 'Hubble above Earth · 2002 · NASA/STScI',
  },
  rover: {
    scene: 'rover',
    description: "NASA artist's concept of a Mars Exploration Rover on rocky Mars terrain",
    source: 'https://www.jpl.nasa.gov/images/pia04413-artists-concept-of-rover-on-mars/',
    credit: 'Mars Exploration Rover · NASA/JPL/Cornell University',
  },
};

export const activeHero = heroes.orbital;
