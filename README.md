# Left on Another World

ECHOES is an independent interactive archive created for the 2026 NASA Space Apps Challenge **Abandoned but not Forgotten: Storytelling about NASA's Discarded Equipment on the Moon and Mars**. Developed by Aakil Ahamed and Hafeel Faleel. See the [submission notes](SUBMISSION.md) for NASA source traceability, AI disclosures, and third-party credits.

## Run locally

With Node.js 22 or newer, run `npm.cmd ci`, then `npm.cmd run dev` from this folder on Windows. Open the Local URL printed by Vite. On macOS/Linux, use `npm` instead of `npm.cmd`.

Build with `npm.cmd run build` and serve the result with `npm.cmd run preview`. Run `npm.cmd run check` after building for page-rendering, content coverage, asset integrity, and download-budget checks.

## Pages

- `#/`: exploration choices, four featured stories, a compact activities invitation, and an introduction.
- `#/activities`: a dedicated hub for spacecraft scale comparison, mission building, and classroom activities.
- `#/simulator`: a keyboard and touch-controlled Moon rover, with three camera views, a traverse map, and three collectible science observations.
- `#/archive`: all 17 entries with destination filters and search.
- `#/map`: seven selectable Moon and Mars sites and a list covering all 17 stories. The list opens by default on narrow screens.
- `#/timeline`: milestones from all 17 stories, grouped by decade and filterable by destination and event type.
- `#/remains`: a visual guide to all 17 stories, filterable by destination and outcome, with links to their timelines, legacy sections, and mapped sites.
- `#/scale`: six source-linked spacecraft measurements on one ruler, with selectable rows and metric or imperial units.
- `#/builder`: three mission-design challenges with science-driven hints and links to archival examples.
- `#/classroom`: three printable activities for ages 11–14, with mission references and teacher notes.
- `#/mission/dawn` (and each other story ID): a dedicated mission page with facts, interactive hardware, synthesized audio and a matching transcript, an evidence trail, expanded explanations, timeline, planned-versus-actual comparison, legacy, quiz, and primary NASA sources.

Hash routes work with static hosting, direct links, browser Back/Forward, and refreshes without a server-side routing configuration. The legacy `#archive` and `#about` links are retained. Quiz progress is stored only in the visitor's browser.

Back and Forward restore archive search and destination, map destination, view and selected site, timeline and outcome filters, and mission section links. Each filter change updates the current history entry. Clearing mission focus keeps the current map or timeline filters.

## Moon rover simulator

Open **Rover simulator** in the navigation. PC controls: WASD or arrows to drive, Space to brake, C to cycle cameras, E to collect a nearby observation, P/Escape to pause, and R to recover at base. Touch users have a joystick, hold-to-brake control, and camera/recovery buttons. Driving pauses on focus loss or when the tab is hidden.

The fictional terrain and Apollo-inspired vehicle use a fixed 120 Hz educational physics model: 1.62 m/s² gravity, four suspension contacts, slope forces, grip-limited steering, coasting, braking, rock collisions, and ballistic dust. This is not a validated engineering simulator. High-detail and battery-friendly graphics are available before starting. WebGL is required; the 3D code loads only when this page is opened. Field observations last for the current traverse.

`npm run check` includes physics regressions in `scripts/check-lunar.mjs` as well as the existing site checks. After changes, run `npm run build` first. Reference values: [NASA lunar gravity](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/moon/) and [Apollo rover performance](https://www.nasa.gov/wp-content/uploads/static/history/alsj/WOTM/WOTM-LRVPerformance.html).

## Regenerate narration

All 17 stories use **AI-generated narration**. OpenAI Codex assisted with the scripts, source research, player, generation code, and validation. The voice is Kokoro-82M v1.0 `af_heart`, synthesized offline. The site serves static MP3s on demand and keeps playback position in local browser storage. A full transcript is available on every mission.

The repository includes all deployment MP3s. To regenerate them, use Node.js 24 and FFmpeg with `ffprobe` and `libmp3lame` available on your `PATH`. These commands install the optional generation tools and download the pinned model into the ignored `.audio-work` folder. The model is about 92 MB and runs on CPU. Use `npm` in place of `npm.cmd` on macOS/Linux.

```sh
npm.cmd install --prefix .audio-work --cache .audio-work/npm-cache --no-audit --no-fund --ignore-scripts --save-exact kokoro-js@1.2.1 @huggingface/transformers@3.8.1 phonemizer@1.2.1
node scripts/generate-audio.mjs --fetch-model
node scripts/generate-audio.mjs dawn
node scripts/generate-audio.mjs
node scripts/generate-audio.mjs --publish
npm.cmd run build
npm.cmd run check
```

The single-mission command makes a preview. A full run writes validated files and a manifest under `.audio-work/render-*`. Use `node scripts/generate-audio.mjs --resume render-XXXXX` to resume a full render from its staging directory. Review the recordings before running `--publish`, which backs up the previous MP3s under `.audio-work/originals-*` before copying the validated set into `public/audio/`. After setup, generation uses the cached model offline. Edit `src/audioStories.js` to change the displayed and spoken text together. See [generation metadata](scripts/audio-manifest.json) for the model revision, track lengths, audio measurements, and hashes.

## Models and sources

The mission layout takes inspiration from https://science.nasa.gov/mission/dawn/. The application uses a midnight/navy interface with lavender actions, cyan supporting accents, and silver, rust, and violet destination labels. Shared colours live in `src/theme.css`; route styles use those tokens for surfaces, text, controls, and feedback. NASA imagery and planetary materials retain their natural colours, and classroom printouts use a light paper palette. Each mission page links its NASA sources. Original educational explanations are in `src/missionDetails.js`.

The 17 stories include 15 entries that use 13 official NASA GLB files and two entries with educational reconstructions. Eagle and Falcon share a full Apollo lunar-module model. Viking 1 and 2 share the same lander design. The InSight asset depicts the deployed lander. Each page explains relevant configuration limitations. The Apollo rover and ALSEP use educational reconstructions. ALSEP's spacing is compressed, and the reconstruction represents a simplified instrument layout. Model provenance and byte sizes are recorded in `src/modelCatalog.js`.

The official NASA Space Apps Challenge footer logo comes from https://www.spaceappschallenge.org/brand/. Inter is locally served with its Open Font License.

The hero is a labelled animated composite of two official NASA images: the [Hubble cutout from NASA Space Place](https://spaceplace.nasa.gov/big-bang/en/hubble.en.png) and [Earth's horizon and clouds over the South Pacific, ISS036-E-036601](https://www.nasa.gov/image-article/earths-horizon-clouds-over-south-pacific-ocean/) ([original photograph](https://www.nasa.gov/wp-content/uploads/2023/03/iss036e036601.jpg)). `public/hero-hubble-cutout.webp` and `public/hero-earth.webp` are optimized WebP copies, with the cutout's transparency preserved. CSS overlays provide reading contrast; the Earth drifts continuously in one direction, with two copies of the same image crossfading over 40-second linear loops; the independent motion is decorative, not live footage or an orbital model. Source links appear in the hero.

`src/OrbitalHero.jsx` automatically runs the animation with no on-screen playback control, suspending it only offscreen and in hidden tabs. Scroll parallax moves Earth and Hubble at separate depths on independent wrappers, preserving the continuous drift. Passive scroll events schedule at most one animation-frame update, with gentler depth on phones. Reduced-motion and supported data-saver preferences receive the same composition without animation or parallax. No video, canvas, 3D engine, or animation dependency is added. The responsive layout and transforms live in `src/hero.css`. To revert, select `heroes.hubble` in `src/heroConfig.js` for the [previous NASA/STScI photograph](https://science.nasa.gov/asset/hubble/nasas-hubble-space-telescope/) or `heroes.rover` for the original Mars rover hero. Both original assets and layouts remain available.

The map uses local basemaps from NASA’s Scientific Visualization Studio and JPL’s Solar System Simulator. Pin sources are recorded separately in `src/missionLocations.js` and linked in the map. The Opportunity and Ingenuity pins use regional coordinates, and the Apollo 15 pin groups nearby hardware around the landing site.

The November 14, 2026 content review checked mission dates, status, location, and duration against the primary sources listed on the mission pages. The Opportunity and Kepler launch dates follow local launch-site dates, with the UTC dates noted in the timeline. The Viking 1 last-contact milestone uses month-level precision because NASA accounts give different November dates. Archive image credits link to the source image or its catalog record where available.

## Performance and accessibility

- The landing page does not load Three.js, the 3D viewer, or GLBs. The viewer downloads only after selecting **Explore in 3D**.
- Mission content is a separate route chunk. Initial JS/CSS is checked against a 110 KB gzip budget. The variable Inter Latin font is 48 KB; the two orbital hero images total 157 KB (68 KB Earth + 89 KB Hubble), checked against a 250 KB combined budget. The alternative still images are not requested by the active hero.
- An inline SVG rocket and inline CSS in `index.html` paint as soon as the initial HTML arrives, without waiting for app assets. `src/main.jsx` imports the app and its styles asynchronously; React replaces the loader when it mounts, with no artificial minimum wait. The loader respects reduced motion, offers retry after a load failure or 30 seconds, and explains when JavaScript is disabled. The initial bundle budget includes `src/bootstrap.jsx` and its styles. In local development, `/?preview=loader` keeps the real startup view visible for review; production ignores this preview parameter.
- GLBs are individually below 4 MB. The renderer draws on interaction/resize or during a short requested demonstration, rather than maintaining a continuous animation loop.
- The background grid and spacecraft line art are lightweight SVG/CSS. Cards use lazy-loaded local images. Audio plays from local MP3s on demand, with no automatic playback or third-party embed.
- Reduced motion disables parallax, navigation animation, and the cursor tracker. The native pointer remains available. The tracker is hidden on touch devices.
- The viewer has keyboard and button camera controls, loading/error feedback, and an archive-image alternative. Mission navigation, filters, instrument disclosures, and quizzes use native accessible controls.

The automated checks render all 17 mission pages and check source and model coverage, homepage links, story counts, map and timeline routes, GLB integrity, and the initial bundle budget. All 13 bundled GLBs matched the corresponding files in NASA’s 3D Resources repository on November 14, 2026.
