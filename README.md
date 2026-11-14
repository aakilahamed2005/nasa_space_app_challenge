# Left on Another World

An interactive archive created for the NASA Space Apps Challenge **Abandoned but not Forgotten: Storytelling about NASA's Discarded Equipment on the Moon and Mars**. Developed by Aakil Ahamed and Hafeel Faleel.

## Run locally

With Node.js 22 or newer, run `npm.cmd ci`, then `npm.cmd run dev` from this folder on Windows. Open the Local URL printed by Vite. On macOS/Linux, use `npm` instead of `npm.cmd`.

Build with `npm.cmd run build` and serve the result with `npm.cmd run preview`. Run `npm.cmd run check` after building for page-rendering, content coverage, asset integrity, and download-budget checks.

## Pages

- `#/`: exploration choices, four featured stories, a compact activities invitation, and an introduction.
- `#/activities`: a dedicated hub for spacecraft scale comparison, mission building, and classroom activities.
- `#/archive`: all 17 entries with destination filters and search.
- `#/map`: seven selectable Moon and Mars sites and a list covering all 17 stories. The list opens by default on narrow screens.
- `#/timeline`: milestones from all 17 stories, grouped by decade and filterable by destination and event type.
- `#/remains`: a visual guide to all 17 stories, filterable by destination and outcome, with links to their timelines, legacy sections, and mapped sites.
- `#/scale`: six source-linked spacecraft measurements on one ruler, with selectable rows and metric or imperial units.
- `#/builder`: three mission-design challenges with science-driven hints and links to archival examples.
- `#/classroom`: three printable activities for ages 11–14, with mission references and teacher notes.
- `#/mission/dawn` (and each other story ID): a dedicated mission page with facts, interactive hardware, synthesized audio and a matching transcript, an evidence trail, expanded explanations, timeline, planned-versus-actual comparison, legacy, quiz, and primary NASA sources.

Hash routes work with static hosting, direct links, browser Back/Forward, and refreshes without a server-side routing configuration. The legacy `#archive` and `#about` links are retained. Quiz progress is stored only in the visitor's browser.

Back restores map destination, view, and selected site, and timeline destination and event filters. Clearing mission focus keeps those choices. Archive search and destination selections stay in memory while navigating within the site.

## Models and sources

The mission layout takes inspiration from https://science.nasa.gov/mission/dawn/ while preserving this project's sand, orange, and charcoal theme. Each mission page links its NASA sources. Original educational explanations are in `src/missionDetails.js`.

The 17 stories include 15 entries that use 13 official NASA GLB files and two entries with educational reconstructions. Eagle and Falcon share a full Apollo lunar-module model. Viking 1 and 2 share the same lander design. The InSight asset depicts the deployed lander. Each page explains relevant configuration limitations. The Apollo rover and ALSEP use educational reconstructions. ALSEP's spacing is compressed, and the reconstruction represents a simplified instrument layout. Model provenance and byte sizes are recorded in `src/modelCatalog.js`.

The official NASA Space Apps Challenge footer logo comes from https://www.spaceappschallenge.org/brand/. Inter is locally served with its Open Font License.

The map uses local basemaps from NASA’s Scientific Visualization Studio and JPL’s Solar System Simulator. Pin sources are recorded separately in `src/missionLocations.js` and linked in the map. The Opportunity and Ingenuity pins use regional coordinates, and the Apollo 15 pin groups nearby hardware around the landing site.

The November 14, 2026 content review checked mission dates, status, location, and duration against the primary sources listed on the mission pages. The Opportunity and Kepler launch dates follow local launch-site dates, with the UTC dates noted in the timeline. The Viking 1 last-contact milestone uses month-level precision because NASA accounts give different November dates. Archive image credits link to the source image or its catalog record where available.

## Performance and accessibility

- The landing page does not load Three.js, the 3D viewer, or GLBs. The viewer downloads only after selecting **Explore in 3D**.
- Mission content is a separate route chunk. Initial JS/CSS is checked against a 110 KB gzip budget (currently about 79 KB). The variable Inter Latin font is 48 KB; hero image is 269 KB.
- GLBs are individually below 4 MB. The renderer draws on interaction/resize or during a short requested demonstration, rather than maintaining a continuous animation loop.
- The background grid and spacecraft line art are lightweight SVG/CSS. Cards use lazy-loaded local images. Audio plays from local MP3s on demand, with no automatic playback or third-party embed.
- Reduced motion disables parallax, navigation animation, and the cursor tracker. The native pointer remains available. The tracker is hidden on touch devices.
- The viewer has keyboard and button camera controls, loading/error feedback, and an archive-image alternative. Mission navigation, filters, instrument disclosures, and quizzes use native accessible controls.

The automated checks render all 17 mission pages and check source and model coverage, homepage links, story counts, map and timeline routes, GLB integrity, and the initial bundle budget. All 13 bundled GLBs matched the corresponding files in NASA’s 3D Resources repository on November 14, 2026.
