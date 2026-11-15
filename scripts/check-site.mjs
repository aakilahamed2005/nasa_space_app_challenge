import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile, stat, readdir} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {createServer} from 'vite';
import React from 'react';
import {renderToString} from 'react-dom/server';

// Render the actual pages without a browser, then check content coverage and asset budgets.
const server = await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'});
const sha256 = data => createHash('sha256').update(data).digest('hex');
try {
  const {stories} = await server.ssrLoadModule('/src/stories.js');
  const {missionDetails} = await server.ssrLoadModule('/src/missionDetails.js');
  const {modelCatalog} = await server.ssrLoadModule('/src/modelCatalog.js');
  const {default:MissionPage} = await server.ssrLoadModule('/src/MissionPage.jsx');
  const {default:MissionMap} = await server.ssrLoadModule('/src/MissionMap.jsx');
  const {default:ArchiveTimeline} = await server.ssrLoadModule('/src/ArchiveTimeline.jsx');
  const {default:WhatRemains} = await server.ssrLoadModule('/src/WhatRemains.jsx');
  const {default:ExploreActivities} = await server.ssrLoadModule('/src/ExploreActivities.jsx');
  const {default:LunarSimulator} = await server.ssrLoadModule('/src/LunarSimulator.jsx');
  const {challenges, lessons, scaleExamples} = await server.ssrLoadModule('/src/explorationActivities.js');
  const {audioStories} = await server.ssrLoadModule('/src/audioStories.js');
  const {tracks} = JSON.parse(await readFile(new URL('./audio-manifest.json', import.meta.url), 'utf8'));
  const {locationTypes, surfaceSites, worldMaps} = await server.ssrLoadModule('/src/missionLocations.js');
  const {default:App} = await server.ssrLoadModule('/src/App.jsx');
  assert.equal(stories.length,17);
  const storyIds = new Set(stories.map(({id}) => id));
  assert.deepEqual(Object.keys(audioStories).sort(), [...storyIds].sort());
  assert.deepEqual(Object.keys(tracks).sort(), [...storyIds].sort());
  for(const story of stories) {
    const details=missionDetails[story.id], model=modelCatalog[story.id];
    assert.ok(details && model, `${story.id}: missing content or model`);
    assert.equal(details.overview.length,2);
    assert.ok(details.sections.length>=2 && details.timeline.length>=3 && details.sources.length>=2);
    const prose=[...details.overview,...details.sections.flatMap(s=>s.paragraphs)].join(' ');
    assert.ok(prose.split(/\s+/).length>=200,`${story.id}: incomplete explanation`);
    for(const [,url] of details.sources) assert.match(new URL(url).hostname,/(^|\.)nasa\.gov$/);
    const html=renderToString(React.createElement(MissionPage,{story,completed:false,onComplete:()=>{}}));
    for(const id of ['overview','audio','discovery','evidence','hardware','timeline','comparison','legacy','sources']) assert.ok(html.includes(`id="${id}"`),`${story.id}: missing ${id}`);
    const evidence = html.match(/<section id="evidence".*?<\/section>/)?.[0] ?? '';
    assert.equal((evidence.match(/class="evidence-stage"/g) || []).length, 4, `${story.id}: incomplete evidence trail`);
    const source = evidence.match(/class="evidence-source" href="([^"]+)"/)?.[1];
    assert.ok(source, `${story.id}: missing evidence source`);
    assert.match(new URL(source).hostname, /(^|\.)nasa\.gov$/);
    assert.ok(html.includes(`href="#/mission/${story.id}?section=evidence"`), `${story.id}: missing evidence link`);
    const track = tracks[story.id];
    assert.ok(html.includes(`src="/audio/${story.id}.mp3?v=${track.audioSha256.slice(0, 12)}"`) && html.includes('Read transcript'));
    assert.equal((html.match(new RegExp(`href="#/mission/${story.id}\\?section=audio"`, 'g')) || []).length, 2,
      `${story.id}: missing audio navigation link`);
    for (const [link] of html.matchAll(/<a\b[^>]*\bhref="https:\/\/[^>]+>/g)) {
      assert.match(link, /\btarget="_blank"/);
      assert.match(link, /\brel="(?:noreferrer|noopener)"/);
    }
    assert.ok(html.includes('preload="none"') && !html.includes('autoPlay='));
    assert.ok(html.includes('AI-generated narration') && html.includes('aria-label="Narration position"'));
    for (const speed of ['0.85', '1', '1.15', '1.3']) assert.ok(html.includes(`value="${speed}"`));
    const audioFile = await readFile(`public/audio/${story.id}.mp3`);
    assert.equal(audioFile.toString('ascii', 0, 3), 'ID3');
    assert.equal(audioFile.length, track.bytes);
    assert.ok(track.bytes < 640_000, `${story.id}: audio exceeds 640 KB`);
    assert.ok(track.seconds >= 55 && track.seconds <= 102, `${story.id}: unexpected audio duration`);
    assert.equal(sha256(audioFile), track.audioSha256, `${story.id}: unexpected MP3`);
    assert.equal(sha256(audioStories[story.id]), track.transcriptSha256, `${story.id}: regenerate audio after changing its transcript`);
    assert.equal((html.match(/class="comparison-topic"/g) || []).length, 4, `${story.id}: incomplete comparison`);
    assert.ok(!html.includes('<dialog') && !html.includes('<canvas'), 'Mission must render as a page with opt-in 3D');
    assert.ok(html.includes('Explore the spacecraft in 3D'));
    assert.ok(html.includes('#/archive'));
    assert.ok(html.includes('Mission glossary') && html.includes('Explore related missions'), `${story.id}: missing visitor guidance`);
    await stat('public'+story.image);
    if(model.asset) {
      const data=await readFile(`public/models/${model.asset}.glb`);
      assert.equal(data.toString('ascii',0,4),'glTF');
      assert.equal(data.readUInt32LE(8),data.length);
      assert.equal(data.length,model.bytes);
      assert.ok(data.length<4_000_000,'Model exceeds individual asset budget');
      const json=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));
      assert.ok((json.buffers||[]).every(b=>!b.uri),'Model has an external buffer');
      assert.ok((json.images||[]).every(b=>!b.uri),'Model has an external texture');
    } else assert.equal(model.official,false,'Reconstruction must not claim NASA provenance');
  }
  for(const [hash,expected] of [['#/',4],['#/archive',17],['#archive',17]]) {
    globalThis.window={location:{hash}};
    const html=renderToString(React.createElement(App));
    assert.equal((html.match(/<article class="card /g)||[]).length,expected,`${hash}: incorrect story count`);
    if (hash === '#/') {
      assert.ok(!html.includes('<canvas') && !html.includes('<video'), 'The homepage hero must remain lightweight');
      const heroImages = ['/hero-earth.webp', '/hero-hubble-cutout.webp'];
      const heroBytes = await Promise.all(heroImages.map(async path => (await stat('public' + path)).size));
      assert.ok(heroBytes.reduce((sum, bytes) => sum + bytes, 0) < 250_000, 'Orbital hero exceeds its combined 250 KB image budget');
      for (const [route, title] of [['archive', 'story'], ['map', 'place'], ['timeline', 'time']]) {
        assert.ok(html.includes(`class="explore-choice" href="#/${route}"`) && html.includes(`Explore by ${title}`),
          `Homepage exploration link missing for ${route}`);
      }
      assert.equal((html.match(/class="explore-choice"/g) || []).length, 3);
      assert.ok(html.includes('href="#/activities"') && html.includes('Learn by doing.'));
      assert.ok(html.indexOf('id="explore"') < html.indexOf('class="catalog featured"'));
      assert.ok(html.indexOf('class="catalog featured"') < html.indexOf('id="activities"'));
    }
    assert.ok(!html.includes('<dialog'));
  }
  globalThis.window={location:{hash:'#/archive?world=Mars&q=Opportunity'}};
  const filteredArchive = renderToString(React.createElement(App));
  assert.equal((filteredArchive.match(/<article class="card /g) || []).length, 1);
  assert.match(filteredArchive, /<h2 class="card-title"><a[^>]*>Opportunity<\/a><\/h2>/);
  assert.ok(filteredArchive.includes('value="Opportunity"'));
  globalThis.window={location:{hash:'#/archive?world=Moon&q=Opportunity'}};
  assert.ok(renderToString(React.createElement(App)).includes('No missions found'));
  globalThis.window={location:{hash:'#/activities'}};
  const activitiesHtml = renderToString(React.createElement(App));
  assert.ok(activitiesHtml.includes('Activities.</h1>'));
  for (const route of ['scale', 'builder', 'classroom']) assert.ok(activitiesHtml.includes(`href="#/${route}"`));
  assert.equal((activitiesHtml.match(/class="explore-choice"/g) || []).length, 3);
  globalThis.window={location:{hash:'#/not-a-real-page'}};
  assert.ok(renderToString(React.createElement(App)).includes('Page not found.'));
  globalThis.window={location:{hash:'#/mission/not-a-real-mission'}};
  assert.ok(renderToString(React.createElement(App)).includes('Mission not found.'));
  assert.deepEqual(Object.keys(locationTypes).sort(), stories.map(story=>story.id).sort());
  const pinnedIds = surfaceSites.flatMap(site=>site.missions).sort();
  assert.equal(new Set(pinnedIds).size, pinnedIds.length, 'A story has more than one surface pin');
  for (const {world, lat, lon, missions} of surfaceSites) {
    const {west, east, north, south} = worldMaps[world].bounds;
    assert.ok(lon > west && lon < east && lat > south && lat < north);
    assert.ok(missions.every(id=>stories.find(story=>story.id===id).world===world));
  }
  for (const {image} of Object.values(worldMaps)) await stat('public'+image);
  const mapHtml = renderToString(React.createElement(MissionMap));
  assert.match(mapHtml.replaceAll('<!-- -->', ''), /browse all 17 stories/);
  assert.ok(mapHtml.includes('Tranquility Base, landing site') && mapHtml.includes('#/mission/eagle'));
  assert.ok(mapHtml.includes('Moon interactive globe') && mapHtml.includes('0.67416° N, 23.47314° E'));
  const marsMapHtml = renderToString(React.createElement(MissionMap,{initialWorld:'Mars'}));
  assert.ok(marsMapHtml.includes('Mars interactive globe') && marsMapHtml.includes('Endeavour region, regional reference'));
  const mapListHtml = renderToString(React.createElement(MissionMap,{initialWorld:'Mars',initialView:'list'}));
  assert.ok(!mapListHtml.includes('interactive globe') && mapListHtml.includes('Mars locations'));
  assert.ok(mapListHtml.includes('not Opportunity') && mapListHtml.includes('not Ingenuity'));
  for(const {heightImage} of Object.values(worldMaps)) if(heightImage) await stat('public'+heightImage);
  const focusedMap = renderToString(React.createElement(MissionMap,{missionId:'opportunity'}));
  assert.match(focusedMap, /<dd>Perseverance Valley · Meridiani Planum region, Mars<\/dd>/);
  assert.match(focusedMap.replaceAll('<!-- -->', ''), /Showing Opportunity/);
  globalThis.window={location:{hash:'#/map'}};
  assert.ok(renderToString(React.createElement(App)).includes('Mission map.'));
  globalThis.window={location:{hash:'#/timeline'}};
  assert.ok(renderToString(React.createElement(App)).includes('Mission timeline.'));
  const timelineHtml = renderToString(React.createElement(ArchiveTimeline));
  assert.match(timelineHtml.replaceAll('<!-- -->', ''), /milestones from all 17 stories/);
  const focusedTimeline = renderToString(React.createElement(ArchiveTimeline,{missionId:'opportunity'}));
  assert.match(focusedTimeline.replaceAll('<!-- -->', ''), /Showing Opportunity/);
  assert.equal((focusedTimeline.match(/<time /g) || []).length, missionDetails.opportunity.timeline.length);
  const timelineDates = [...timelineHtml.matchAll(/<time dateTime="([^"]+)"/g)].map(([,date])=>date);
  assert.equal(timelineDates.length, stories.reduce((count,story)=>count+missionDetails[story.id].timeline.length,0));
  const sortDate = date => date.length === 4 ? date+'-13-32' : date.length === 7 ? date+'-32' : date;
  assert.deepEqual(timelineDates.map(sortDate), timelineDates.map(sortDate).sort(), 'Milestones must be chronological');
  for (const {id} of stories) assert.ok(timelineHtml.includes(`#/mission/${id}?section=timeline`));
  const {timelineTitles}=await server.ssrLoadModule('/src/timelineTitles.js');
  for(const {id} of stories) assert.equal(timelineTitles[id].length,missionDetails[id].timeline.length,`${id}: timeline heading coverage`);
  assert.equal((timelineHtml.match(/<h3 id="milestone-/g)||[]).length,timelineDates.length);
  const searchedTimeline=renderToString(React.createElement(ArchiveTimeline,{initialSearch:'  OPPORTUNITY  '}));
  assert.equal((searchedTimeline.match(/<time /g)||[]).length,4,'Mission search must ignore case and surrounding spaces');
  assert.ok(searchedTimeline.includes('q=OPPORTUNITY')&&!searchedTimeline.includes('#/mission/eagle?section=timeline'));
  const launchFamily=renderToString(React.createElement(ArchiveTimeline,{initialSearch:'Apollo 15'}));
  assert.equal((launchFamily.match(/<time /g)||[]).length,10,'Search must match the parent mission as well as spacecraft names');
  const combinedTimeline=renderToString(React.createElement(ArchiveTimeline,{initialSearch:'Opportunity',initialDestination:'Mars',initialCategory:'Landing'}));
  assert.equal((combinedTimeline.match(/<time /g)||[]).length,1);
  const emptyTimeline=renderToString(React.createElement(ArchiveTimeline,{initialSearch:'not-a-mission'}));
  assert.ok(emptyTimeline.includes('No matching milestones')&&emptyTimeline.includes('Show all milestones'));
  assert.equal((emptyTimeline.match(/<time /g)||[]).length,0);
  globalThis.window={location:{hash:'#/remains'}};
  assert.ok(renderToString(React.createElement(App)).includes('What remains?'));
  const remainsHtml = renderToString(React.createElement(WhatRemains));
  const outcomeIds = [...remainsHtml.matchAll(/href="#\/mission\/([^?"]+)\?section=legacy"/g)].map(([, id])=>id);
  assert.deepEqual(outcomeIds.sort(), stories.map(story=>story.id).sort(), 'Every story must appear in one outcome group');
  const outcomeMapIds = [...remainsHtml.matchAll(/href="#\/map\?mission=([^"]+)"/g)].map(([, id])=>id);
  assert.deepEqual(outcomeMapIds.sort(), pinnedIds, 'Every mapped story must have a map link');
  for (const site of surfaceSites) {
    for (const missionId of site.missions) {
      const linkedMap = renderToString(React.createElement(MissionMap,{missionId}));
      assert.ok(linkedMap.includes(`id="selected-site-name" tabindex="-1">${site.name}</h2>`),
        `Map link for ${missionId} must select ${site.name}`);
      assert.match(linkedMap, /class="location-card" data-mission-focus="true"/);
    }
  }
  for (const {id} of stories) assert.ok(remainsHtml.includes(`#/timeline?mission=${id}`));
  const beyondOutcomes = renderToString(React.createElement(WhatRemains,{initialDestination:'Beyond'}));
  assert.ok(beyondOutcomes.includes('#/timeline?mission=pioneer') && !beyondOutcomes.includes('#/timeline?mission=opportunity'));
  assert.match(beyondOutcomes, /<dt>Last communication<\/dt><dd>January 23, 2003<\/dd>/);
  const marsOutcomes = renderToString(React.createElement(WhatRemains,{initialOutcome:'mars'}));
  assert.equal((marsOutcomes.match(/class="outcome-card"/g) || []).length, 5);
  assert.ok(marsOutcomes.includes('#/map?mission=opportunity') && !marsOutcomes.includes('#/mission/eagle'));
  for (const path of ['/scale', '/builder', '/classroom']) {
    globalThis.window = {location: {hash: '#' + path}};
    assert.ok(renderToString(React.createElement(App)).includes('Opening this page'));
  }
  const activity = (path, title) => {
    const html = renderToString(React.createElement(ExploreActivities, {path, title}));
    assert.ok(html.includes('href="#/activities">Activities</a>'));
    return html;
  };
  const scaleHtml = activity('/scale', 'Spacecraft scale comparison');
  for (const {id, source, meters} of scaleExamples) {
    assert.ok(storyIds.has(id) && meters > 0 && meters <= 20);
    assert.ok(scaleHtml.includes(source) && scaleHtml.includes('#/mission/' + id));
    assert.match(new URL(source).hostname, /(^|\.)nasa\.gov$/);
  }
  assert.equal((scaleHtml.match(/class="scale-track"/g) || []).length, scaleExamples.length);
  for (const label of ['Explore scale', 'Guess the size', 'Compare two spacecraft', 'Compare with a person', 'Fit selected dimensions', 'What is measured?']) assert.ok(scaleHtml.includes(label));
  const {GuessSize} = await server.ssrLoadModule('/src/ScaleComparison.jsx');
  const guessHtml = renderToString(React.createElement(GuessSize,{unit:'m'}));
  assert.ok(guessHtml.includes('Reveal the measurement') && guessHtml.includes('Schematic · not to scale'));
  assert.ok(!guessHtml.includes('1.2 m') && !guessHtml.includes('NASA dimensions'), 'Guess mode must hide the answer until reveal');
  const {toDisplayUnits,fromDisplayUnits,scaleMaximum,estimateResult} = await server.ssrLoadModule('/src/scaleMath.js');
  for(const item of scaleExamples){
    assert.ok(Math.abs(fromDisplayUnits(toDisplayUnits(item.meters,'ft'),'ft')-item.meters)<1e-10);
    for(const unit of ['m','ft']) assert.ok(scaleMaximum([item],unit,true,2.2)>=toDisplayUnits(Math.max(item.meters,2.2),unit),'Fitted ruler clips a dimension or reference');
  }
  assert.equal(toDisplayUnits(.3048,'ft'),1);
  assert.equal(scaleMaximum(scaleExamples.slice(0,2),'m',true),2);
  assert.equal(scaleMaximum(scaleExamples.slice(0,2),'m',true,2.2),5);
  assert.deepEqual(estimateResult(1.2,1.2),{difference:0,percent:0,direction:'equal'});
  assert.deepEqual(estimateResult(3,6),{difference:3,percent:50,direction:'under'});
  assert.deepEqual(estimateResult(9,6),{difference:3,percent:50,direction:'over'});
  const builderHtml = activity('/builder', 'Mission builder');
  assert.match(builderHtml, /<button class="primary" type="submit" disabled="">Review mission plan/);
  for (const {id, story} of challenges) {
    assert.ok(storyIds.has(story) && builderHtml.includes(`<option value="${id}"`));
  }
  const classroomHtml = activity('/classroom', 'Classroom mode');
  for (const {id, stories: lessonStories} of lessons) {
    assert.ok(classroomHtml.includes(`id="lesson-${id}"`));
    for (const story of lessonStories) assert.ok(storyIds.has(story) && classroomHtml.includes(`#/mission/${story}?section=evidence`));
  }
  const manifest=JSON.parse(await readFile('dist/.vite/manifest.json','utf8'));
  globalThis.window={location:{hash:'#/simulator'}};
  const simulatorRoute=renderToString(React.createElement(App));
  assert.ok(simulatorRoute.includes('href="#/simulator" aria-current="page"'), 'Simulator must be reachable in main navigation');
  assert.ok(simulatorRoute.includes('Moon &amp; Mars simulator.'), 'Simulator route must load lazily');
  const {default:MarsSimulator,LandingNotice}=await server.ssrLoadModule('/src/MarsSimulator.jsx');
  const marsHtml=renderToString(React.createElement(MarsSimulator));
  const landingHtml=renderToString(React.createElement(LandingNotice,{landing:{pad:'delta',verticalSpeed:.8,horizontalSpeed:0},onDismiss:()=>{}}));
  for(const text of ['Well done!', 'You landed safely at', 'Ancient delta', 'Dismiss landing message']) assert.ok(landingHtml.includes(text));
  assert.ok(!renderToString(React.createElement(MarsSimulator)).includes('Well done!'), 'No landing celebration on initial spawn');
  for(const text of ['Mars flight simulator', 'Find a new horizon.', 'Altitude assist', 'Your Mars field notebook', 'Preparing Martian terrain']) assert.ok(marsHtml.includes(text), `Mars simulator is missing ${text}`);
  assert.ok(simulatorRoute.includes('>Simulator</a>'), 'Navigation should use the shared Simulator label');
  const simulatorHtml=renderToString(React.createElement(LunarSimulator));
  for (const text of ['Take the wheel.', 'Preparing lunar terrain', 'Your field notebook', 'Controls &amp; simulation notes']) {
    assert.ok(simulatorHtml.includes(text), `Simulator is missing ${text}`);
  }
  const entry=Object.values(manifest).find(item=>item.isEntry);
  assert.ok(entry,'Missing built entry');
  const startupHtml = await readFile('dist/index.html', 'utf8');
  assert.ok(startupHtml.includes('id="boot-loader"') && startupHtml.includes('<svg class="boot-rocket"'), 'Startup needs an inline rocket loader before JavaScript');
  assert.ok(!/<link\b[^>]*rel="stylesheet"/.test(startupHtml), 'App styles must not block painting the startup loader');
  assert.ok(gzipSync(startupHtml).length < 6_000, 'Inline startup view exceeds 6 KB gzip');
  const bootstrap = (entry.dynamicImports || []).map(key => manifest[key]).find(chunk => chunk.name === 'bootstrap');
  assert.ok(bootstrap, 'App must load behind the inline startup view');
  const initial=new Set();
  function collect(chunk){if(initial.has(chunk.file))return;initial.add(chunk.file);for(const css of chunk.css||[])initial.add(css);for(const key of chunk.imports||[])collect(manifest[key]);}
  collect(entry);
  collect(bootstrap); // Count the actual app, not just the small startup entry.
  assert.ok([...initial].every(name=>!/(HardwareViewer|MissionPage|MissionMap|ArchiveTimeline|WhatRemains|ExploreActivities|Simulator|MarsSimulator|marsScene|LunarSimulator|lunarScene|three.module)/.test(name)),'Route or viewer code entered the initial bundle');
  let compressed=0;
  for(const file of initial) compressed+=gzipSync(await readFile('dist/'+file)).length;
  assert.ok(compressed<110_000,`Initial JS/CSS exceeds 110 KB gzip: ${compressed}`);
  assert.ok((await stat('public/inter-latin.woff2')).size<60_000);
  const builtFiles=await readdir('dist/assets');
  assert.ok(builtFiles.some(name=>name.startsWith('HardwareViewer')),'Missing lazy 3D chunk');
  console.log(`PASS: ${stories.length} mission pages and audio stories, activity routes, archive, map and timeline coverage, model integrity, and initial JS/CSS budget (${Math.round(compressed/1000)} KB gzip).`);
} finally { delete globalThis.window; await server.close(); }
