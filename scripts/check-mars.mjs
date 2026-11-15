import assert from 'node:assert/strict';
import {Euler,Vector3} from 'three';
import {MARS_GRAVITY,STEP,CEILING,RADIUS,HULL,pads,terrainHeight,groundSample,makeObstacles,createHopper,recoverHopper,stepHopper} from '../src/marsPhysics.js';
function run(s,seconds,input={},obstacles=[]){for(let n=0;n<Math.round(seconds/STEP);n++)stepHopper(s,input,STEP,obstacles);return s;}
const fresh=()=>createHopper();
const airborne=(alt=30)=>Object.assign(fresh(),{y:terrainHeight(0,0)+1.55+alt,holdY:terrainHeight(0,0)+1.55+alt,grounded:false,altitude:alt});
// Ballistic gravity and exhausted propellant must still act with assist selected.
for(const properties of [{assist:false},{fuel:0}]){const s=Object.assign(airborne(),properties),y=s.y;run(s,1);assert.ok(Math.abs(s.vy+MARS_GRAVITY)<.02);assert.ok(Math.abs(y-s.y-MARS_GRAVITY/2)<.03);assert.equal(s.thrust,0);}
const launch=fresh();run(launch,4,{lift:1});assert.ok(launch.altitude>20&&!launch.grounded&&!launch.crashed);assert.ok(launch.fuel<100);run(launch,12);assert.ok(Math.abs(launch.vy)<.05,'Assist should settle into a stable hover');
const drifting=airborne();run(drifting,4,{forward:1});const before=drifting.vz,z=drifting.z;run(drifting,2);assert.ok(drifting.z<z-10&&Math.abs(drifting.vz)>Math.abs(before)*.9,'Stick release must preserve momentum');run(drifting,10,{brake:true});assert.ok(Math.hypot(drifting.vx,drifting.vz)<.01,'Braking must stop drift');
const turn=airborne();run(turn,1,{yaw:1});assert.ok(turn.yaw>.8);run(turn,2,{forward:1});assert.ok(turn.x>1&&turn.z<0,'Translation must follow heading');
const ceiling=fresh();run(ceiling,60,{lift:1});assert.ok(ceiling.altitude<=CEILING+.5&&ceiling.altitude>100&&!ceiling.crashed,'Flight ceiling should arrest ascent');
const perimeter=airborne(50);let maxRadius=0;for(let i=0;i<120/STEP;i++){stepHopper(perimeter,{forward:1},STEP,[]);maxRadius=Math.max(maxRadius,Math.hypot(perimeter.x,perimeter.z));}assert.ok(maxRadius<RADIUS,`Perimeter guidance failed: ${maxRadius}`);
const landing=airborne(15);run(landing,14,{lift:-1,brake:true});assert.ok(landing.grounded&&!landing.crashed&&landing.pad==='base','Assisted descent should land safely');
assert.equal(fresh().lastLanding,null,'Loading at base is not a successful flight');
assert.equal(landing.lastLanding?.pad,'base');assert.equal(landing.landingCount,1);
run(landing,8);assert.equal(landing.landingCount,1,'Parked craft must not repeat the landing message');
run(landing,2,{lift:1});run(landing,12,{lift:-1,brake:true});assert.equal(landing.landingCount,2,'A new hop should produce a new touchdown message');
recoverHopper(landing);assert.equal(landing.lastLanding,null,'Recovery must not create a landing achievement');
// The spacecraft's up/thrust axis must lean toward acceleration at every heading.
for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2])for(const input of [{forward:1},{forward:-1},{side:1},{side:-1}]){
  const s=airborne(80);s.yaw=yaw;run(s,1,input);const up=new Vector3(0,1,0).applyEuler(new Euler(s.pitch,-s.yaw,s.roll,'YXZ'));
  assert.ok(up.x*s.vx+up.z*s.vz>.1,`Tilt opposes translation at heading ${yaw}`);
  run(s,.35,{brake:true});const brakingUp=new Vector3(0,1,0).applyEuler(new Euler(s.pitch,-s.yaw,s.roll,'YXZ'));
  assert.ok(brakingUp.x*s.vx+brakingUp.z*s.vz<0,'Braking should visibly lean against drift');
}
const fine=airborne(),normal=airborne();fine.precision=true;run(fine,2,{forward:1,lift:1,yaw:1});run(normal,2,{forward:1,lift:1,yaw:1});assert.ok(Math.hypot(fine.vx,fine.vz)<Math.hypot(normal.vx,normal.vz)*.5);assert.ok(fine.vy<normal.vy*.5&&fine.yaw<normal.yaw*.5,'Fine mode should reduce translation, climb and turn rates');
const diagonal=airborne(),straight=airborne();run(diagonal,1,{forward:1,side:1});run(straight,1,{forward:1});assert.ok(Math.abs(Math.hypot(diagonal.vx,diagonal.vz)-Math.hypot(straight.vx,straight.vz))<.01,'Diagonal movement must not accelerate faster');
const crash=Object.assign(airborne(15),{assist:false});run(crash,5);assert.ok(crash.crashed);const frozen={x:crash.x,y:crash.y};run(crash,1,{lift:1});assert.equal(crash.y,frozen.y);crash.visited=['delta'];recoverHopper(crash);assert.equal(crash.crashed,false);assert.deepEqual(crash.visited,['delta']);assert.equal(crash.fuel,100);
// Land at every field station; collecting while flying past must not count.
const expedition=fresh();for(const p of pads.slice(1)){Object.assign(expedition,{x:p.x,z:p.z,y:terrainHeight(p.x,p.z)+11.55,holdY:terrainHeight(p.x,p.z)+11.55,vx:0,vy:0,vz:0,grounded:false,fuel:50});run(expedition,1);assert.ok(!expedition.visited.includes(p.id));run(expedition,12,{lift:-1,brake:true});assert.ok(expedition.visited.includes(p.id)&&expedition.fuel>50,`Landing/refuel at ${p.id}`);assert.equal(expedition.lastLanding?.pad,p.id,`Correct landing popup at ${p.id}`);}
assert.equal(expedition.visited.length,3);
// The collision envelope must stop the hull from passing through rocks or base hardware.
for(const obstacle of makeObstacles().filter(o=>o.type!=='rock').concat([{x:0,y:20,z:0,rx:3,ry:2,rz:3,type:'rock'}]))for(const axis of ['x','z']){
  const s=airborne();s.x=obstacle.x;s.z=obstacle.z;s.y=obstacle.y;s.holdY=s.y;s[axis]=obstacle[axis]-(axis==='x'?obstacle.rx:obstacle.rz)-3;s[axis==='x'?'vx':'vz']=3;
  run(s,1.2,{},[obstacle]);const d=Math.hypot((s.x-obstacle.x)/(obstacle.rx+HULL.radius),(s.y+HULL.centerY-obstacle.y)/(obstacle.ry+HULL.halfHeight),(s.z-obstacle.z)/(obstacle.rz+HULL.radius));assert.ok(d>=1-1e-6,`${obstacle.type} penetration`);
}
const hard=airborne();Object.assign(hard,{x:-5,y:20,holdY:20,vx:14});run(hard,.5,{},[{x:0,y:20,z:0,rx:2,ry:2,rz:2}]);assert.ok(hard.crashed,'Fast obstacle impact should end the flight');
for(const [x,z] of [[0,0],[42,-62],[-100,-144],[258,198]])assert.equal(terrainHeight(x,z),groundSample(x,z));
for(let n=0;n<100;n++){const s=airborne(50);s.x=Math.sin(n*2)*170;s.z=Math.cos(n*3)*170;s.holdY=s.y;run(s,2,{forward:Math.sin(n),side:Math.cos(n),lift:n%3-1,yaw:.2},makeObstacles());for(const k of ['x','y','z','vx','vy','vz','pitch','roll','fuel'])assert.ok(Number.isFinite(s[k]),`Nonfinite ${k}`);assert.ok(s.y>=terrainHeight(s.x,s.z)+1.3);}
console.log('PASS: Mars gravity, fuel exhaustion, boost, hover, inertia, braking, heading, directional tilt, fine control, landing notifications, flight ceiling, perimeter guidance, soft/hard landings, science collection, refuelling, recovery, obstacle collision and terrain stability.');
