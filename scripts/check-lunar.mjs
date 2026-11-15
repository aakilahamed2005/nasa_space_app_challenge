import assert from 'node:assert/strict';
import {GRAVITY,STEP,LIMIT,RIDE_HEIGHT,createRover,stepRover,terrainHeight,makeRocks} from '../src/lunarPhysics.js';

const flat=()=>0;
function run(state,seconds,input={},height=flat,rocks=[]) {
  for(let i=0;i<Math.round(seconds/STEP);i++)stepRover(state,input,STEP,height,rocks);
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
const edge=createRover(0,-LIMIT+.1,flat);edge.vz=-2;
run(edge,3,{throttle:1});assert.ok(Math.hypot(edge.x,edge.z)<=LIMIT+.001,'Rover must remain within the traverse boundary');

const terrain=run(createRover(),180,{throttle:1,steer:.15},terrainHeight,makeRocks());
assert.ok(terrain.y>=terrainHeight(terrain.x,terrain.z)+.35,'Rover must not fall through terrain');
console.log('PASS: lunar gravity, suspension landing, acceleration, coasting, braking, reverse, steering, slopes, rock collision, boundary and terrain stability.');
