# Left on Another World

An interactive archive created for the NASA Space Apps Challenge **Abandoned but not Forgotten: Storytelling about NASA's Discarded Equipment on the Moon and Mars**. Developed by Aakil Ahamed and Hafeel Faleel.

## Run locally

With Node.js 22 or newer, run `npm.cmd ci`, then `npm.cmd run dev` from this folder on Windows. Open the Local URL printed by Vite. On macOS/Linux, use `npm` instead of `npm.cmd`.

Build with `npm.cmd run build` and serve the result with `npm.cmd run preview`. Run `npm.cmd run check` after building for page-rendering, content coverage, asset integrity, and download-budget checks.

## Pages

- `#/`: four featured stories, introduction, and a link to the full collection.
<<<<<<< Updated upstream
- `#/archive`: all 17 entries with destination filters and search.
=======
- `#/archive`: 13 reviewed entries with destination filters and search.
- `#/map`: seven selectable Moon and Mars sites and a list covering all 13 stories, including spacecraft beyond the Moon and Mars. The list opens by default on narrow screens.
>>>>>>> Stashed changes
- `#/mission/dawn` (and each other story ID): a dedicated mission page with facts, interactive hardware, expanded explanations, timeline, legacy, quiz, and primary NASA sources.

Hash routes work with static hosting, direct links, browser Back/Forward, and refreshes without a server-side routing configuration. The legacy `#archive` and `#about` links are retained. Quiz progress is stored only in the visitor's browser.

## Models and sources

The mission layout takes inspiration from https://science.nasa.gov/mission/dawn/ while preserving this project's sand, orange, and charcoal theme. Each mission page links its NASA sources. Original educational explanations are in `src/missionDetails.js`.

Thirteen official, self-contained NASA GLB files cover 15 entries. Eagle and Falcon share a full Apollo lunar-module model; Viking 1 and 2 share the same lander design. The InSight asset depicts the deployed lander. Each page explains relevant configuration limitations. The Apollo rover and ALSEP are explicitly labeled educational reconstructions: no downloadable versions were found in NASA's official model repository. ALSEP's spacing is compressed and its reconstruction is not a complete site survey. Model provenance and byte sizes are recorded in `src/modelCatalog.js`.

The official NASA Space Apps Challenge footer logo comes from https://www.spaceappschallenge.org/brand/. Inter is locally served with its Open Font License.

The map uses local basemaps from NASA’s Scientific Visualization Studio and JPL’s Solar System Simulator. Pin sources are recorded separately in `src/missionLocations.js` and linked in the map. The Opportunity and Ingenuity pins use regional coordinates, and the Apollo 15 pin groups nearby hardware around the landing site.

## Performance and accessibility

- The landing page does not load Three.js, the 3D viewer, or GLBs. The viewer downloads only after selecting **Explore in 3D**.
- Mission content is a separate route chunk. Initial JS/CSS is checked against a 110 KB gzip budget (currently about 79 KB). The variable Inter Latin font is 48 KB; hero image is 269 KB.
- GLBs are individually below 4 MB. The renderer draws on interaction/resize or during a short requested demonstration, rather than maintaining a continuous animation loop.
- The background grid and spacecraft line art are lightweight SVG/CSS. Cards use lazy-loaded local images; no third-party embed is loaded automatically.
- Reduced motion disables parallax, navigation animation, and the cursor tracker. The native pointer remains available. The tracker is hidden on touch devices.
- The viewer has keyboard and button camera controls, loading/error feedback, and an archive-image alternative. Mission navigation, filters, instrument disclosures, and quizzes use native accessible controls.

The automated checks render all 17 actual mission components and check source/model coverage, page structure, landing/archive story counts, GLB self-containment, and the built initial-bundle budget. They do not substitute for visual browser testing or measure real-network load time.
