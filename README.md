# Left on Another World

An interactive archive created for the NASA Space Apps Challenge **Abandoned but not Forgotten: Storytelling about NASA's Discarded Equipment on the Moon and Mars**. Developed by Aakil Ahamed and Hafeel Faleel.

## Run locally

With Node.js 22 or newer, run `npm.cmd ci`, then `npm.cmd run dev` from this folder on Windows. Open the Local URL printed by Vite. On macOS/Linux, use `npm` instead of `npm.cmd`.

Build with `npm.cmd run build` and serve the result with `npm.cmd run preview`. Run `npm.cmd run check` after building for page-rendering, content coverage, asset integrity, and download-budget checks.

## Pages

- `#/`: four featured stories, introduction, and a link to the full collection.
- `#/archive`: 13 reviewed entries with destination filters and search.
- `#/mission/dawn` (and each other story ID): a dedicated mission page with facts, interactive hardware, expanded explanations, timeline, legacy, quiz, and primary NASA sources.

Hash routes work with static hosting, direct links, browser Back/Forward, and refreshes without a server-side routing configuration. The legacy `#archive` and `#about` links are retained. Quiz progress is stored only in the visitor's browser.

## Models and sources

The mission layout takes inspiration from https://science.nasa.gov/mission/dawn/ while preserving this project's sand, orange, and charcoal theme. Factual text is restricted to the supplied challenge mission pages and NSSDCA records. The reviewed paraphrases are in `src/reviewedContent.js`, and the source registry is in `src/challengeSources.js`. Read [SOURCE_AUDIT.md](SOURCE_AUDIT.md) for the record-to-content map, source disagreements, withheld stories, and review limitations. Each mission page has numbered source links beside its sections. This is not NASA-authored or NASA-approved text.

Nine official, self-contained NASA GLB files cover 11 displayed entries. Eagle and Falcon share a full Apollo lunar-module model; Viking 1 and 2 share the same lander design. The InSight asset depicts the deployed lander. Each page explains relevant configuration limitations. The Apollo rover and ALSEP are explicitly labeled educational reconstructions. ALSEP's spacing is compressed and its reconstruction is not a complete site survey. Model provenance and byte sizes are recorded in `src/modelCatalog.js`. Existing media credits are separate from factual references; the media were not all supplied in the challenge resource list. Assets for the four withheld stories remain on disk.

The official NASA Space Apps Challenge footer logo comes from https://www.spaceappschallenge.org/brand/. Inter is locally served with its Open Font License.

## Performance and accessibility

- The landing page does not load Three.js, the 3D viewer, or GLBs. The viewer downloads only after selecting **Explore in 3D**.
- The mission page layout is a separate route chunk. Reviewed text is shared by cards and mission pages. Initial JS/CSS is checked against a 110 KB gzip budget (currently about 84 KB). The variable Inter Latin font is 48 KB; hero image is 269 KB.
- GLBs are individually below 4 MB. The renderer draws on interaction/resize or during a short requested demonstration, rather than maintaining a continuous animation loop.
- The background grid and spacecraft line art are lightweight SVG/CSS. Cards use lazy-loaded local images; no third-party embed is loaded automatically.
- Reduced motion disables parallax, navigation animation, and the cursor tracker. The native pointer remains available. The tracker is hidden on touch devices.
- The viewer has keyboard and button camera controls, loading/error feedback, and an archive-image alternative. Mission navigation, filters, instrument disclosures, and quizzes use native accessible controls.

The automated checks render all 13 actual mission components and check the supplied-source boundary, citation rendering, quiz consistency, withheld routes, model coverage, page structure, landing/archive story counts, GLB self-containment, and the built initial-bundle budget. They do not substitute for scientific review, visual browser testing, or real-network load measurement.
