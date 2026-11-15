// Change the selected key below to 'rover' to restore the previous hero,
// including its original crop, image description, and source credit.
const heroes = {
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

export const activeHero = heroes.hubble;
