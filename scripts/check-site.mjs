import assert from 'node:assert/strict';
import {readFile, stat, readdir} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {createServer} from 'vite';
import React from 'react';
import {renderToString} from 'react-dom/server';

// Render the actual pages without a browser, then check content coverage and asset budgets.
const server = await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'});
try {
  const {stories} = await server.ssrLoadModule('/src/stories.js');
  const {missionDetails} = await server.ssrLoadModule('/src/missionDetails.js');
  const {modelCatalog} = await server.ssrLoadModule('/src/modelCatalog.js');
  const {default:MissionPage} = await server.ssrLoadModule('/src/MissionPage.jsx');
  const {default:MissionMap} = await server.ssrLoadModule('/src/MissionMap.jsx');
  const {locationTypes, surfaceSites, worldMaps} = await server.ssrLoadModule('/src/missionLocations.js');
  const {default:App} = await server.ssrLoadModule('/src/App.jsx');
  assert.equal(stories.length,17);
  for(const story of stories) {
    const details=missionDetails[story.id], model=modelCatalog[story.id];
    assert.ok(details && model, `${story.id}: missing content or model`);
    assert.equal(details.overview.length,2);
    assert.ok(details.sections.length>=2 && details.timeline.length>=3 && details.sources.length>=2);
    const prose=[...details.overview,...details.sections.flatMap(s=>s.paragraphs)].join(' ');
    assert.ok(prose.split(/\s+/).length>=200,`${story.id}: incomplete explanation`);
    for(const [,url] of details.sources) assert.match(new URL(url).hostname,/(^|\.)nasa\.gov$/);
    const html=renderToString(React.createElement(MissionPage,{story,completed:false,onComplete:()=>{}}));
    for(const id of ['overview','discovery','hardware','timeline','legacy','sources']) assert.ok(html.includes(`id="${id}"`),`${story.id}: missing ${id}`);
    assert.ok(!html.includes('<dialog') && !html.includes('<canvas'), 'Mission must render as a page with opt-in 3D');
    assert.ok(html.includes('Explore the spacecraft in 3D'));
    assert.ok(html.includes('#/archive'));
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
    assert.ok(!html.includes('<dialog'));
  }
  globalThis.window={location:{hash:'#/not-a-real-page'}};
  assert.ok(renderToString(React.createElement(App)).includes('Mission not found.'));
<<<<<<< Updated upstream
=======
  for(const id of ['mgs','magellan','galileo','spitzer']) {
    globalThis.window={location:{hash:`#/mission/${id}`}};
    assert.ok(renderToString(React.createElement(App)).includes('Mission not found.'),`${id}: unreviewed story still accessible`);
  }
  assert.equal(stories.find(s=>s.id==='near').world,'Near-Earth space');
  assert.deepEqual(Object.keys(locationTypes).sort(), [...expectedIds].sort());
  const pinnedIds = surfaceSites.flatMap(site=>site.missions).sort();
  assert.deepEqual(pinnedIds, stories.filter(story=>worldMaps[story.world]).map(story=>story.id).sort());
  for (const {world, lat, lon, missions} of surfaceSites) {
    const {west, east, north, south} = worldMaps[world].bounds;
    assert.ok(lon > west && lon < east && lat > south && lat < north);
    assert.ok(missions.every(id=>stories.find(story=>story.id===id).world===world));
  }
  for (const {image} of Object.values(worldMaps)) await stat('public'+image);
  const mapHtml = renderToString(React.createElement(MissionMap));
  assert.ok(mapHtml.includes('Tranquility Base, landing site') && mapHtml.includes('#/mission/eagle'));
  globalThis.window={location:{hash:'#/map'}};
  assert.ok(renderToString(React.createElement(App)).includes('Mission map.'));
>>>>>>> Stashed changes
  const manifest=JSON.parse(await readFile('dist/.vite/manifest.json','utf8'));
  const entry=Object.values(manifest).find(item=>item.isEntry);
  assert.ok(entry,'Missing built entry');
  const initial=new Set();
  function collect(chunk){initial.add(chunk.file);for(const css of chunk.css||[])initial.add(css);for(const key of chunk.imports||[])collect(manifest[key]);}
  collect(entry);
  assert.ok([...initial].every(name=>!name.includes('HardwareViewer')&&!name.includes('MissionPage')&&!name.includes('MissionMap')),'Route or viewer code entered the initial bundle');
  let compressed=0;
  for(const file of initial) compressed+=gzipSync(await readFile('dist/'+file)).length;
  assert.ok(compressed<110_000,`Initial JS/CSS exceeds 110 KB gzip: ${compressed}`);
  assert.ok((await stat('public/inter-latin.woff2')).size<60_000);
  const builtFiles=await readdir('dist/assets');
  assert.ok(builtFiles.some(name=>name.startsWith('HardwareViewer')),'Missing lazy 3D chunk');
<<<<<<< Updated upstream
  console.log(`PASS: 17 mission pages, source/model coverage, homepage/archive routes, and initial JS/CSS budget (${Math.round(compressed/1000)} KB gzip).`);
=======
  console.log(`PASS: 13 mission pages, mission map coverage, supplied-source boundary, section citations, withheld routes, model coverage, and initial JS/CSS budget (${Math.round(compressed/1000)} KB gzip). Automated checks do not verify scientific truth.`);
>>>>>>> Stashed changes
} finally { delete globalThis.window; await server.close(); }
