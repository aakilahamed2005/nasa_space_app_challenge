// Metres, seconds and radians. An educational vehicle model, not flight software.
export const GRAVITY = 1.62;
export const STEP = 1 / 120;
export const LIMIT = 230;
export const RIDE_HEIGHT = .86;
export const WHEEL_RADIUS = .405;
export const SUSPENSION_DROOP = .68;
export const SUSPENSION_BUMP = .18;
export const WHEELS = [[-.92, -1.15], [.92, -1.15], [-.92, 1.15], [.92, 1.15]];
export const LANDER = {x:-7,z:8,bodyRadius:1.7,legRoot:1,footOffset:2.5,footRadius:.5};
const ROVER_HALF_WIDTH=1.16,ROVER_HALF_LENGTH=1.62;
export const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
export const sites = [
  {id:'base', name:'Tranquility outpost', x:0, z:7, number:'00', label:'BASE', description:'Your starting point. Return here after collecting all three field observations.'},
  {id:'regolith', name:'Regolith field', x:14, z:-38, number:'01', label:'SAMPLE', description:'Lunar soil is made of fragments broken down by impacts. With very little atmosphere and no wind to carry it, kicked-up dust follows ballistic arcs and falls back to the ground. Watch your wheels as you pull away.'},
  {id:'rim', name:'Crater overlook', x:-46, z:-95, number:'02', label:'SURVEY', description:'Impact craters have raised rims and excavated interiors. Approach slowly: low gravity reduces the force pressing your wheels into the surface, which limits traction. Brake before the slope, not halfway down it.'},
  {id:'ridge', name:'Highland station', x:66, z:-133, number:'03', label:'OBSERVE', description:'Lunar highlands preserve a long history of impacts. Apollo astronauts used a rover to reach more sampling sites. A careful route around rocks and steep slopes often beats a short, rough route.'},
];
export const craters = [
  {x:-40,z:-72,r:18,d:4.8}, {x:57,z:-79,r:26,d:6}, {x:-100,z:30,r:35,d:8},
  {x:116,z:-155,r:39,d:9}, {x:-118,z:-152,r:44,d:10}, {x:45,z:88,r:32,d:7},
  {x:145,z:25,r:27,d:6}, {x:-20,z:161,r:47,d:9}, {x:7,z:-182,r:22,d:5},
  {x:165,z:148,r:31,d:7}, {x:-170,z:140,r:36,d:8},
];
export function terrainHeight(x, z) {
  let h = 1.5 * Math.sin(x * .024) * Math.cos(z * .021)
    + .6 * Math.sin(x * .067 + z * .031) + .26 * Math.cos(z * .14 - x * .057)
    + .09 * Math.sin(x * .43) * Math.sin(z * .37);
  for (const c of craters) {
    const q = Math.hypot(x-c.x, z-c.z) / c.r;
    if (q > 1.65) continue;
    h += -c.d * Math.exp(-Math.pow(q / .73, 4)) + c.d * .24 * Math.exp(-Math.pow((q-1) / .16, 2));
  }
  // A gentle starting apron, blended into the surrounding surface.
  return h * clamp((Math.hypot(x, z) - 9) / 20, 0, 1);
}
export function seededRandom(seed = 8247) {
  return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
}
export function makeRocks() {
  const random = seededRandom();
  const rocks = [];
  for (let i=0; i<1000; i++) {
    const x = (random()-.5)*480, z = (random()-.5)*480;
    const radius = .12 + Math.pow(random(), 4)*1.7;
    const angle = random()*Math.PI*2;
    if (sites.some(s => Math.hypot(s.x-x, s.z-z) < 9) || Math.hypot(x,z)<14) continue;
    rocks.push({x,z,radius,angle});
  }
  return rocks;
}
export function createRover(x=0, z=0, height=terrainHeight) {
  return {x,z,y:height(x,z)+RIDE_HEIGHT, vx:0,vz:0,vy:0,yaw:0,steer:0,pitch:0,roll:0,
    pitchRate:0,rollRate:0,speed:0,distance:0,elapsed:0,slip:0,contacts:4,slope:0,
    wheelHeights:WHEELS.map(([wx,wz])=>height(x+wx,z+wz)),tipped:false,impact:0,boundary:false};
}
export function wheelPoint(state, [x,z]) {
  const c=Math.cos(state.yaw), s=Math.sin(state.yaw);
  return {x:state.x+c*x-s*z,z:state.z+s*x+c*z};
}
// Bake the same transformed triangles used to draw each rock. No simplified
// sphere collider: a wheel should meet the visible face of a rotated stone.
export function attachRockSurface(rock, vertices, matrix) {
  const world=[];
  for(let i=0;i<vertices.length;i+=3) {
    const x=vertices[i],y=vertices[i+1],z=vertices[i+2];
    world.push(matrix[0]*x+matrix[4]*y+matrix[8]*z+matrix[12],
      matrix[1]*x+matrix[5]*y+matrix[9]*z+matrix[13],
      matrix[2]*x+matrix[6]*y+matrix[10]*z+matrix[14]);
  }
  const triangles=[];
  rock.boundRadius=0;
  for(let i=0;i<world.length;i+=9) {
    const [ax,ay,az,bx,by,bz,cx,cy,cz]=world.slice(i,i+9);
    rock.boundRadius=Math.max(rock.boundRadius,Math.hypot(ax-rock.x,az-rock.z),Math.hypot(bx-rock.x,bz-rock.z),Math.hypot(cx-rock.x,cz-rock.z));
    const denominator=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);
    if(Math.abs(denominator)>1e-9)triangles.push(ax,az,bx,bz,cx,cz,ay,by,cy,1/denominator);
  }
  rock.surface=new Float64Array(triangles);
  return rock;
}
export function rockSurfaceHeight(x,z,rock) {
  let top=-Infinity;
  const faces=rock.surface;
  if(!faces)return top;
  for(let i=0;i<faces.length;i+=10) {
    const a=((faces[i+3]-faces[i+5])*(x-faces[i+4])+(faces[i+4]-faces[i+2])*(z-faces[i+5]))*faces[i+9];
    const b=((faces[i+5]-faces[i+1])*(x-faces[i+4])+(faces[i]-faces[i+4])*(z-faces[i+5]))*faces[i+9];
    if(a>=-1e-7&&b>=-1e-7&&a+b<=1+1e-7)top=Math.max(top,a*faces[i+6]+b*faces[i+7]+(1-a-b)*faces[i+8]);
  }
  return top;
}
const tireSamples=[-.38,-.28,-.14,0,.14,.28,.38].map(offset=>[offset,Math.sqrt(WHEEL_RADIUS**2-offset**2)-WHEEL_RADIUS]);
export function wheelSupportHeight(x,z,heading,height,rocks) {
  let support=height(x,z);
  const s=Math.sin(heading),c=Math.cos(heading);
  for(const rock of rocks) {
    const reach=(rock.boundRadius??rock.radius)+WHEEL_RADIUS+.115;
    if((x-rock.x)**2+(z-rock.z)**2>reach*reach)continue;
    // A finite tire footprint lets the leading edge start climbing before
    // its axle reaches the rock, and catches stones under either tire edge.
    for(const [along,arc] of tireSamples)for(const across of [-.1,0,.1]) {
      const top=rockSurfaceHeight(x+s*along+c*across,z-c*along+s*across,rock);
      support=Math.max(support,top+arc);
    }
  }
  return support;
}
export function wheelCenterHeight(state,index) {
  const [x,z]=WHEELS[index];
  const corner=state.y-z*Math.sin(state.pitch)+x*Math.sin(state.roll);
  return clamp(state.wheelHeights[index]+WHEEL_RADIUS,corner-SUSPENSION_DROOP,corner-SUSPENSION_BUMP);
}
export function makeLanderColliders(height=terrainHeight) {
  const ground=height(LANDER.x,LANDER.z);
  const polygon=(points,top)=>({points:points.map(([x,z])=>[x+LANDER.x,z+LANDER.z]),bottom:ground,top:ground+top,label:'Lander'});
  const body=Array.from({length:8},(_,i)=>[Math.sin(i*Math.PI/4)*LANDER.bodyRadius,Math.cos(i*Math.PI/4)*LANDER.bodyRadius]);
  const colliders=[polygon(body,4)];
  for(const x of [-1,1])for(const z of [-1,1]) {
    // Each leg's projected envelope connects its mounting strut to its footpad.
    // Keep the gaps between legs open rather than blocking a large square.
    const cx=x*LANDER.footOffset,cz=z*LANDER.footOffset,r=LANDER.footRadius;
    const points=[[x*LANDER.legRoot-z*.08,z*LANDER.legRoot+x*.08],
      ...Array.from({length:12},(_,i)=>[cx+Math.sin(i*Math.PI/6)*r,cz+Math.cos(i*Math.PI/6)*r]),
      [x*LANDER.legRoot+z*.08,z*LANDER.legRoot-x*.08]];
    const sorted=points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const half=items=>{const hull=[];for(const p of items){while(hull.length>1&&cross(hull.at(-2),hull.at(-1),p)<=0)hull.pop();hull.push(p);}return hull.slice(0,-1);};
    colliders.push(polygon([...half(sorted),...half([...sorted].reverse())],2.1));
  }
  return colliders;
}
function obstacleContact(state,obstacle) {
  if(state.y-.8>obstacle.top||state.y+1.4<obstacle.bottom)return null;
  const c=Math.cos(state.yaw),s=Math.sin(state.yaw),axes=[[c,s],[-s,c]];
  const points=obstacle.points;
  for(let i=0;i<points.length;i++) {
    const a=points[i],b=points[(i+1)%points.length],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    if(length>0)axes.push([-dz/length,dx/length]);
  }
  let contact=null;
  for(const [nx,nz] of axes) {
    let min=Infinity,max=-Infinity;
    for(const [x,z] of points){const p=x*nx+z*nz;min=Math.min(min,p);max=Math.max(max,p);}
    const center=state.x*nx+state.z*nz;
    const extent=ROVER_HALF_WIDTH*Math.abs(c*nx+s*nz)+ROVER_HALF_LENGTH*Math.abs(-s*nx+c*nz);
    if(center+extent<=min||center-extent>=max)return null;
    const positive=max-center+extent,negative=center+extent-min;
    const depth=Math.min(positive,negative),direction=positive<negative?1:-1;
    if(!contact||depth<contact.depth)contact={depth,nx:nx*direction,nz:nz*direction};
  }
  return contact;
}
export function stepRover(state, input, dt=STEP, height=terrainHeight, rocks=[],obstacles=[]) {
  const c=Math.cos(state.yaw), s=Math.sin(state.yaw);
  let forward=state.vx*s-state.vz*c, lateral=state.vx*c+state.vz*s;
  state.steer += (clamp(input.steer || 0,-1,1)*.48-state.steer)*Math.min(1,dt*4);
  const nearbyRocks=rocks.filter(r=>(state.x-r.x)**2+(state.z-r.z)**2<((r.boundRadius??r.radius)+2.5)**2);
  const sampleWheels=()=>WHEELS.map(w=>{
    const p=wheelPoint(state,w),heading=state.yaw+state.steer*(w[1]<0?1:-.65);
    return wheelSupportHeight(p.x,p.z,heading,height,nearbyRocks);
  });
  const heights=sampleWheels();
  state.wheelHeights=heights;
  let force=0, contacts=0;
  WHEELS.forEach(([wx,wz],i) => {
    const corner=state.y-wz*Math.sin(state.pitch)+wx*Math.sin(state.roll);
    const compression=heights[i]+RIDE_HEIGHT-corner;
    if (compression>-.22) {
      const velocity=state.vy-wz*state.pitchRate+wx*state.rollRate;
      const load=clamp(GRAVITY/4+compression*11-velocity*1.8,0,7);
      force+=load;
      if(load>.02) contacts++;
    }
  });
  state.contacts=contacts;
  const grounded=contacts>0;
  const pitchTarget=Math.atan2((heights[0]+heights[1]-heights[2]-heights[3])/2,2.3);
  const rollTarget=Math.atan2((heights[1]+heights[3]-heights[0]-heights[2])/2,1.84);
  state.slope=Math.hypot(pitchTarget,rollTarget)*180/Math.PI;
  const throttle=state.tipped ? 0 : clamp(input.throttle || 0,-1,1);
  const braking=!!input.brake || state.tipped;
  const traction=GRAVITY*.62*contacts/4;
  const motor=forward*throttle<0 ? throttle*.85 : throttle*.58*Math.max(0,1-Math.abs(forward)/(throttle<0?1.4:3.6));
  let acceleration=0;
  state.impact=Math.max(0,state.impact-dt);
  if(grounded) {
    const grade=-GRAVITY*Math.sin(pitchTarget);
    const desired=braking ? -forward/dt-grade : motor-.035*GRAVITY*Math.sign(forward);
    acceleration=clamp(desired,-traction,traction)+grade;
    forward+=acceleration*dt;
    const sideGravity=-GRAVITY*Math.sin(rollTarget);
    const grip=Math.sqrt(Math.max(0,traction*traction-Math.min(traction,Math.abs(acceleration-grade))**2));
    lateral+=clamp(-lateral/dt-sideGravity,-grip,grip)*dt+sideGravity*dt;
    // Four-wheel counter-steering, constrained by the available lateral grip.
    const wantedYaw=forward*Math.tan(state.steer)*1.65/2.3;
    const actualYaw=clamp(wantedYaw,-traction/Math.max(Math.abs(forward),.3),traction/Math.max(Math.abs(forward),.3));
    state.yaw+=actualYaw*dt;
    lateral-=actualYaw*forward*dt;
    state.slip=clamp(Math.abs(lateral)/Math.max(.6,Math.abs(forward)),0,1);
    const pitchAim=pitchTarget-acceleration*.035;
    const rollAim=rollTarget+actualYaw*forward*.045;
    state.pitchRate+=((pitchAim-state.pitch)*18-state.pitchRate*6)*dt;
    state.rollRate+=((rollAim-state.roll)*18-state.rollRate*6)*dt;
  } else {
    state.pitchRate*=Math.exp(-dt*.15);
    state.rollRate*=Math.exp(-dt*.15);
  }
  state.pitch+=state.pitchRate*dt;
  state.roll+=state.rollRate*dt;
  state.vy+=(force-GRAVITY)*dt;
  state.y+=state.vy*dt;
  const ns=Math.sin(state.yaw), nc=Math.cos(state.yaw);
  state.vx=forward*ns+lateral*nc;
  state.vz=-forward*nc+lateral*ns;
  const oldX=state.x,oldZ=state.z;
  state.x+=state.vx*dt; state.z+=state.vz*dt;
  for(const rock of rocks) {
    if(rock.radius<.55) continue;
    const dx=state.x-rock.x,dz=state.z-rock.z,d=Math.hypot(dx,dz), radius=rock.radius+.95;
    if(d<radius && state.y<height(rock.x,rock.z)+rock.radius*1.4+RIDE_HEIGHT) {
      const nx=d>.001?dx/d:1,nz=d>.001?dz/d:0;
      state.x=rock.x+nx*radius; state.z=rock.z+nz*radius;
      const normalVelocity=state.vx*nx+state.vz*nz;
      if(normalVelocity<0) { state.vx-=normalVelocity*nx;state.vz-=normalVelocity*nz;state.impact=1;state.impactKind='Rock'; }
    }
  }
  // Resolve the complete rover footprint, including its nose, rear and wheels.
  // Remove only inward velocity so a glancing hit can slide along the lander
  // and reversing always lets the driver get clear.
  for(let pass=0;pass<4;pass++) {
    let hit=false;
    for(const obstacle of obstacles) {
      const contact=obstacleContact(state,obstacle);
      if(!contact)continue;
      const {depth,nx,nz}=contact;hit=true;
      state.x+=nx*(depth+1e-6);state.z+=nz*(depth+1e-6);
      const inward=state.vx*nx+state.vz*nz;
      if(inward<0){state.vx-=inward*nx;state.vz-=inward*nz;}
      state.impact=1;state.impactKind=obstacle.label||'Obstacle';
    }
    if(!hit)break;
  }
  const radius=Math.hypot(state.x,state.z);
  state.boundary=radius>LIMIT-3;
  if(radius>LIMIT) {
    state.x*=LIMIT/radius;state.z*=LIMIT/radius;
    const outward=(state.vx*state.x+state.vz*state.z)/LIMIT;
    if(outward>0) { state.vx-=outward*state.x/LIMIT;state.vz-=outward*state.z/LIMIT; }
  }
  const floor=height(state.x,state.z)+.36;
  if(state.y<floor) { state.y=floor;state.vy=Math.max(0,-state.vy*.08);state.impact=1;state.impactKind='Ground'; }
  // Refresh after movement, and transfer full suspension compression to the
  // chassis instead of drawing a tire inside a stone at the bump stop.
  state.wheelHeights=sampleWheels();
  let bumpFloor=-Infinity;
  WHEELS.forEach(([wx,wz],i)=>{
    const cornerOffset=-wz*Math.sin(state.pitch)+wx*Math.sin(state.roll);
    bumpFloor=Math.max(bumpFloor,state.wheelHeights[i]+WHEEL_RADIUS+SUSPENSION_BUMP-cornerOffset);
  });
  if(state.y<bumpFloor){state.y=bumpFloor;state.vy=Math.max(0,state.vy);}
  if(Math.abs(state.roll)>.82 || Math.abs(state.pitch)>.95) state.tipped=true;
  state.speed=state.vx*Math.sin(state.yaw)-state.vz*Math.cos(state.yaw);
  state.distance+=Math.hypot(state.x-oldX,state.z-oldZ);
  state.elapsed+=dt;
  return state;
}
