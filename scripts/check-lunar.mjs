import assert from 'node:assert/strict';
import {DodecahedronGeometry, Object3D, Mesh, MeshBasicMaterial, DoubleSide, Raycaster, Vector3} from 'three';
import {GRAVITY,STEP,LIMIT,RIDE_HEIGHT,WHEEL_RADIUS,LANDER,createRover,stepRover,terrainHeight,makeRocks,attachRockSurface,rockSurfaceHeight,wheelSupportHeight,wheelCenterHeight,makeLanderColliders} from '../src/lunarPhysics.js';

const flat=()=>0;
const rockGeometry=new DodecahedronGeometry(1,0);
function prepareRock(rock,height=flat) {
  const transform=new Object3D(),angle=rock.angle??0;
  transform.position.set(rock.x,height(rock.x,rock.z)+rock.radius*.28,rock.z);
  transform.rotation.set(angle*.4,angle,angle*.2);transform.scale.set(rock.radius,rock.radius*.7,rock.radius*.85);transform.updateMatrix();
  return attachRockSurface(rock,rockGeometry.attributes.position.array,transform.matrix.elements);
}
function run(state,seconds,input={},height=flat,rocks=[],obstacles=[]) {
  for(let i=0;i<Math.round(seconds/STEP);i++)stepRover(state,input,STEP,height,rocks,obstacles);
  for(const key of ['x','y','z','vx','vy','vz','pitch','roll','speed'])assert.ok(Number.isFinite(state[key]),`${key} must remain finite`);
  return state;
}
const parked=run(createRover(0,0,flat),10);
assert.ok(Math.abs(parked.y-RIDE_HEIGHT)<.001,'Suspension should support a stationary rover');
assert.equal(parked.contacts,4);
assert.ok(parked.distance<.001,'A parked rover should not creep on level ground');

const falling=createRover(0,0,flat);falling.y=10;
run(falling,1,{throttle:1,steer:1});
assert.ok(Math.abs(falling.vy+GRAVITY)<.001,'Airborne acceleration must use lunar gravity');
assert.ok(Math.abs(falling.y-(10-GRAVITY*.5))<.02,'Ballistic fall must follow lunar gravity');
assert.equal(falling.contacts,0);
assert.equal(falling.distance,0,'Wheels cannot propel an airborne rover');
run(falling,8,{brake:true});
assert.ok(Math.abs(falling.y-RIDE_HEIGHT)<.02,'Suspension must settle after landing');

const driven=run(createRover(0,0,flat),20,{throttle:1});
assert.ok(driven.speed>2.5&&driven.speed<3.6,'Rover should accelerate gradually to an Apollo-like speed');
assert.ok(driven.z<-35,'Forward must move north');
const coast={...driven};run(coast,2);
assert.ok(coast.speed>driven.speed*.8,'Releasing throttle should coast, not stop instantly');
const reversing={...driven};run(reversing,6,{throttle:-1});
assert.ok(reversing.speed<0,'Reverse input must brake a fast forward traverse before reversing');
const start=driven.distance;run(driven,6,{brake:true});
assert.ok(Math.abs(driven.speed)<.001,'Brakes must stop the rover');
assert.ok(driven.distance-start>2,'Low-gravity braking must take distance');
run(driven,8,{throttle:-1});
assert.ok(driven.speed<-.5&&driven.speed>-1.5,'Reverse should be slow and controllable');

const turning=run(createRover(0,0,flat),8,{throttle:1,steer:1});
assert.ok(turning.x>1&&turning.yaw>.1,'Right steering must turn right');
assert.ok(turning.slip>=0&&turning.slip<=1);
const slope=(x,z)=>-z*.12;
const rolling=run(createRover(0,0,slope),12,{},slope);
assert.ok(rolling.z>1,'Unbraked rover must roll downhill');
const held=run(createRover(0,0,slope),12,{brake:true},slope);
assert.ok(Math.hypot(held.x,held.z)<.15,'Brakes should hold a moderate slope');

const obstacle={x:0,z:-8,radius:1};
const stopped=run(createRover(0,0,flat),15,{throttle:1},flat,[obstacle]);
assert.ok(stopped.z>=-6.06,'Rover must not drive through large rocks');

const lander=makeLanderColliders(flat);
for(let side=0;side<8;side++) {
  const yaw=side*Math.PI/4;
  const approaching=createRover(LANDER.x-Math.sin(yaw)*10,LANDER.z+Math.cos(yaw)*10,flat);
  approaching.yaw=yaw;
  run(approaching,25,{throttle:1},flat,[],lander);
  const range=Math.hypot(approaching.x-LANDER.x,approaching.z-LANDER.z);
  assert.ok(range>3.2,'The rover nose and wheels must remain outside the lander from every approach');
  assert.ok(Math.hypot(approaching.vx,approaching.vz)<.02,'Sustained throttle must not pass through the lander');
  assert.equal(approaching.impactKind,'Lander');
  run(approaching,6,{throttle:-1},flat,[],lander);
  assert.ok(Math.hypot(approaching.x-LANDER.x,approaching.z-LANDER.z)>range+2,'Reversing must release the rover from lander contact');
}
for(const x of [-1,1])for(const z of [-1,1]) {
  const footApproach=createRover(LANDER.x+x*LANDER.footOffset,LANDER.z+z*(LANDER.footOffset+8),flat);
  footApproach.yaw=z>0?0:Math.PI;
  run(footApproach,20,{throttle:1},flat,[],lander);
  assert.ok(z*(footApproach.z-LANDER.z)>=LANDER.footOffset+LANDER.footRadius+1.6,'Each landing pad must stop the rover before its front wheels enter');
}
const reversingIntoLander=createRover(LANDER.x,LANDER.z+10,flat);reversingIntoLander.yaw=Math.PI;
run(reversingIntoLander,25,{throttle:-1},flat,[],lander);
assert.ok(reversingIntoLander.z>LANDER.z+3.2,'The rear of the rover must also collide when backing toward the lander');
const passing=createRover(LANDER.x+4.5,LANDER.z+10,flat);
run(passing,12,{throttle:1},flat,[],lander);
assert.ok(passing.z<LANDER.z-8,'Clear ground alongside the lander must remain driveable');
const wall=[{points:[[-1,-10],[1,-10],[1,10],[-1,10]],bottom:0,top:4,label:'Lander'}];
const glance=createRover(2.62,0,flat);glance.yaw=-Math.PI/2;glance.vx=-1;glance.vz=-.5;
stepRover(glance,{},STEP,flat,[],wall);
assert.ok(Math.abs(glance.vx)<.001&&glance.vz<-.45,'A glancing collision must remove inward velocity while preserving sideways motion');

// Compare collision heights to the real, rotated display mesh, not another
// approximation of the collision algorithm.
const stone=prepareRock({x:-.92,z:-5,radius:.35,angle:1.3});
const visibleRock=new Mesh(rockGeometry,new MeshBasicMaterial({side:DoubleSide}));
visibleRock.position.set(stone.x,stone.radius*.28,stone.z);
visibleRock.rotation.set(stone.angle*.4,stone.angle,stone.angle*.2);
visibleRock.scale.set(stone.radius,stone.radius*.7,stone.radius*.85);visibleRock.updateMatrixWorld(true);
for(const [dx,dz] of [[0,0],[.07,-.04],[-.09,.1]]) {
  const ray=new Raycaster(new Vector3(stone.x+dx,5,stone.z+dz),new Vector3(0,-1,0));
  const hit=ray.intersectObject(visibleRock)[0];assert.ok(hit);
  assert.ok(Math.abs(rockSurfaceHeight(stone.x+dx,stone.z+dz,stone)-hit.point.y)<1e-6,'Wheel support must match the visible rock surface');
}
assert.ok(wheelSupportHeight(stone.x,stone.z+.38,0,flat,[stone])>.02,'The leading tire edge should climb before its axle reaches a stone');
assert.equal(wheelSupportHeight(3,stone.z,0,flat,[stone]),0,'Nearby stones outside a tire footprint must not lift that wheel');

const crossing=createRover(0,0,flat);
let frontLiftAt=null,rearLiftAt=null,maxWheelLift=0,maxBodyLift=0,maxRoll=0;
for(let i=0;i<120*14;i++) {
  stepRover(crossing,{throttle:i<120*8?1:0,brake:i>=120*8},STEP,flat,[stone]);
  if(crossing.wheelHeights[0]>.1&&frontLiftAt===null)frontLiftAt=i;
  if(crossing.wheelHeights[2]>.1&&rearLiftAt===null)rearLiftAt=i;
  maxWheelLift=Math.max(maxWheelLift,wheelCenterHeight(crossing,0)-WHEEL_RADIUS);
  maxBodyLift=Math.max(maxBodyLift,crossing.y-RIDE_HEIGHT);maxRoll=Math.max(maxRoll,Math.abs(crossing.roll));
  assert.ok(crossing.wheelHeights[1]<.001&&crossing.wheelHeights[3]<.001,'A left-side stone should not become a ground contact for right wheels');
  for(let wheel=0;wheel<4;wheel++)assert.ok(wheelCenterHeight(crossing,wheel)>=crossing.wheelHeights[wheel]+WHEEL_RADIUS-1e-6,'Tires must not clip through the supporting surface at full compression');
}
assert.ok(frontLiftAt!==null&&rearLiftAt>frontLiftAt,'Front and rear wheels must climb the same stone in order');
assert.ok(maxWheelLift>.15&&maxBodyLift>.02&&maxRoll>.03,'Stone traversal must visibly lift a wheel and move the chassis');
assert.ok(crossing.z<-8&&!crossing.tipped,'Small stones should be traversable');
assert.ok(Math.abs(crossing.y-RIDE_HEIGHT)<.02&&Math.abs(crossing.roll)<.01,'Suspension should settle after leaving the stone');
const edge=createRover(0,-LIMIT+.1,flat);edge.vz=-2;
run(edge,3,{throttle:1});assert.ok(Math.hypot(edge.x,edge.z)<=LIMIT+.001,'Rover must remain within the traverse boundary');

const terrain=run(createRover(),180,{throttle:1,steer:.15},terrainHeight,makeRocks().map(r=>prepareRock(r,terrainHeight)));
assert.ok(terrain.y>=terrainHeight(terrain.x,terrain.z)+.35,'Rover must not fall through terrain');
visibleRock.material.dispose();rockGeometry.dispose();
console.log('PASS: lunar gravity, suspension landing, acceleration, coasting, braking, reverse, steering, slopes, lander body and footpad collision, collision escape/sliding, mesh-matched rock contacts, independent wheel lift, obstacle traversal, boundary and terrain stability.');
