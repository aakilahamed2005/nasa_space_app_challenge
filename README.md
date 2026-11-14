# Left on Another World

An interactive museum for NASA Space Apps' **Abandoned but not Forgotten** challenge, designed for roughly ages 10–14. Follow four stories from mission to discovery to the hardware left behind.

## Run

```sh
npm ci
npm run dev
npm run build
npm run preview
```

React renders the archive and the story reader. Three.js provides four simplified, original teaching models. Anime.js animates chapter transitions and the hardware demonstrations. With reduced motion enabled, the demonstrations switch between still poses. The archive photographs and text remain available without WebGL. Quiz progress stays in browser storage.

## Educational demo

Open Ingenuity, replay its hover, and select the counter-rotating blades to learn why they mattered. Read through its final flight and answer the mission check. Then switch to the Moon and explore how Apollo 15's rover expanded the astronauts' geological fieldwork.

Mission records and image credits appear within each story. NASA/JPL imagery is credited under the [NASA media guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/). Font licenses ship with the app. Three.js models are educational approximations, and the demonstrations show engineering principles.
