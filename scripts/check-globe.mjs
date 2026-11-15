import assert from 'node:assert/strict';
import {SphereGeometry, Vector3} from 'three';
import {surfacePoint, pointCoordinates, coordinateLabel} from '../src/globeCoordinates.js';
import {surfaceSites} from '../src/missionLocations.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,`${a} differs from ${b}`);
for(const [lat,lon,expected] of [[0,0,[1,0,0]],[0,90,[0,0,-1]],[0,-90,[0,0,1]],[90,0,[0,1,0]],[-90,0,[0,-1,0]]]){
  surfacePoint(lat,lon).forEach((value,index)=>near(value,expected[index]));
}
// Verify alignment against the actual Three.js geometry used by the renderer.
const sphere=new SphereGeometry(1,72,36),positions=sphere.attributes.position,uv=sphere.attributes.uv;
for(let index=0;index<positions.count;index++){
  const latitude=uv.getY(index)*180-90,longitude=uv.getX(index)*360-180;
  const expected=new Vector3(...surfacePoint(latitude,longitude));
  near(expected.distanceTo(new Vector3().fromBufferAttribute(positions,index)),0);
}
sphere.dispose();
for(const site of surfaceSites){
  const roundTrip=pointCoordinates(surfacePoint(site.lat,site.lon));near(roundTrip.lat,site.lat);near(roundTrip.lon,site.lon);
  assert.ok(site.precision>=2&&site.referenceFrame&&new URL(site.source).protocol==='https:');
  if(site.kind==='Approximate location'){
    assert.match(site.coordinateLabel,/Crater centre · regional reference/);
    assert.match(site.note,/not .*final position/);
    assert.match(site.coordinatesSource,/planetarynames.wr.usgs.gov/);
  }
}
const viking1=surfaceSites.find(site=>site.missions.includes('viking1')),viking2=surfaceSites.find(site=>site.missions.includes('viking2'));
assert.deepEqual([viking1.lat,viking1.lon,viking2.lat,viking2.lon],[22.270,-48.264,47.669,133.968]);
assert.equal(coordinateLabel(-2.28,-5.2),'2.28° S, 5.20° W');
console.log('PASS: globe cardinal directions, north-up/east-positive texture alignment, coordinate round trips, PDS Viking positions and regional uncertainty labels.');
