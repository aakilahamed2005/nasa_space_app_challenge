// Metres, seconds, kilograms. Fictional training vehicle; Mars surface gravity.
export const MARS_GRAVITY=3.71, STEP=1/120, CEILING=120, RADIUS=260;
// Includes the rebuilt rocket's footpads and antenna, measured from its body origin.
export const HULL={radius:1.6,halfHeight:2,centerY:.43};
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const pads=[
  {id:'base',name:'Ares base',x:0,z:0,n:'H',note:'Home base. Propellant is replenished while safely parked.'},
  {id:'delta',name:'Ancient delta',x:65,z:-90,n:'01',note:'Layers in ancient Martian deltas record sediment carried by flowing water.'},
  {id:'ridge',name:'Basalt ridge',x:-100,z:-145,n:'02',note:'Basalt is a volcanic rock. Much of the Martian surface records a long volcanic history.'},
  {id:'dunes',name:'Dune observatory',x:-115,z:65,n:'03',note:'Even the thin Martian atmosphere can move fine sand and reshape dunes over time.'},
];
export const impactCraters=[{x:95,z:55,r:36,depth:8},{x:-65,z:-48,r:23,depth:5},{x:160,z:-157,r:48,depth:12},{x:-190,z:145,r:40,depth:9}];
function hash(x,z){const n=Math.sin(x*127.1+z*311.7)*43758.5453;return n-Math.floor(n);}
export function terrainNoise(x,z){const ix=Math.floor(x),iz=Math.floor(z),u=x-ix,v=z-iz,a=u*u*(3-2*u),b=v*v*(3-2*v);return (hash(ix,iz)*(1-a)+hash(ix+1,iz)*a)*(1-b)+(hash(ix,iz+1)*(1-a)+hash(ix+1,iz+1)*a)*b;}
function rawHeight(x,z){
  let h=(terrainNoise(x*.012,z*.012)-.5)*11+(terrainNoise(x*.045,z*.045)-.5)*2.8+(terrainNoise(x*.19,z*.19)-.5)*.35;
  // Eroded delta scarp and several impact bowls, not a repeating dune field.
  const ridge=Math.exp(-(((x+z*.35-135)/33)**2))*Math.exp(-(((z+85)/190)**4));
  h+=ridge*(13+terrainNoise(x*.035,z*.035)*5);
  for(const c of impactCraters){const d=Math.hypot(x-c.x,z-c.z)/c.r;h+=c.depth*(.42*Math.exp(-(((d-1)/.15)**2))-Math.max(0,1-d*d)**2);}
  return h;
}
export function groundSample(x,z){
  let y=rawHeight(x,z);
  for(const p of pads){const d=Math.hypot(x-p.x,z-p.z);if(d>=21)continue;const t=clamp((d-9)/12,0,1);y=padHeights[p.id]*(1-t*t*(3-2*t))+y*t*t*(3-2*t);}
  return y;
}
const padHeights=Object.fromEntries(pads.map(p=>[p.id,rawHeight(p.x,p.z)]));
// The renderer uses this exact two-metre triangle grid, including its diagonal.
export function terrainHeight(x,z){
  const a=Math.floor(x/2)*2,b=Math.floor(z/2)*2,u=(x-a)/2,v=(z-b)/2;
  const h00=groundSample(a,b),h10=groundSample(a+2,b),h01=groundSample(a,b+2),h11=groundSample(a+2,b+2);
  return u+v<=1?h00+(h10-h00)*u+(h01-h00)*v:h11+(h01-h11)*(1-u)+(h10-h11)*(1-v);
}
export function makeObstacles(){
  let seed=73;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  const obstacles=[];
  for(let i=0;i<240;i++){const x=(rand()-.5)*530,z=(rand()-.5)*530,r=.6+rand()*2.7;if(pads.some(p=>Math.hypot(x-p.x,z-p.z)<14))continue;obstacles.push({x,z,y:terrainHeight(x,z)+r*.28,rx:r,ry:r*.78,rz:r*.85,type:'rock'});}
  obstacles.push({x:15,z:5,y:terrainHeight(15,5)+3,rx:4,ry:3,rz:5,type:'habitat'});
  obstacles.push({x:-17,z:-9,y:terrainHeight(-17,-9)+4,rx:2.5,ry:4,rz:2.5,type:'tower'});
  return obstacles;
}
export function createHopper(){return {x:0,y:terrainHeight(0,0)+1.55,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:0,roll:0,fuel:100,thrust:0,verticalThrust:0,localAx:0,localAz:0,altitude:0,holdY:terrainHeight(0,0)+1.55,grounded:true,crashed:false,impact:0,elapsed:0,compression:0,assist:true,precision:false,visited:[],pad:'base',ceiling:false,boundary:false,lastLift:0,landingArmed:false,landingPending:null,landingCount:0,lastLanding:null};}
export function recoverHopper(s){const visited=s.visited;Object.assign(s,createHopper(),{visited});}
export function stepHopper(s,input,dt=STEP,obstacles=[]){
  if(s.crashed){s.thrust=s.verticalThrust=0;return;}
  const wasGrounded=s.grounded;
  s.elapsed+=dt;s.impact=Math.max(0,s.impact-dt);s.yaw+=(input.yaw||0)*(s.precision?.35:.85)*dt;
  const up=clamp(input.lift||0,-1,1);let forward=clamp(input.forward||0,-1,1),side=clamp(input.side||0,-1,1);
  const stickLength=Math.hypot(forward,side);if(stickLength>1){forward/=stickLength;side/=stickLength;}
  const ground=terrainHeight(s.x,s.z),alt=Math.max(0,s.y-ground-1.55);
  if(up||input.brake)s.holdY=s.y;
  else if(s.lastLift)s.holdY=s.y+s.vy*Math.abs(s.vy)/(2*3.2);
  s.lastLift=up;
  let desiredV=up>0?(s.precision?2.5:8)*up:up<0?(s.precision?1:Math.min(3,Math.max(.8,alt*.35)))*up:clamp((s.holdY-s.y)*1.2,-3,4);
  desiredV=Math.min(desiredV,Math.max(-3,(CEILING-alt)*.65));
  let ay=s.assist?MARS_GRAVITY+(desiredV-s.vy)*2:up>0?9.5:0;
  if(alt>CEILING-8)ay=Math.min(ay,MARS_GRAVITY+(Math.min(0,(CEILING-alt)*.65)-s.vy)*2);
  if(s.grounded&&up<=0)ay=0;
  const sin=Math.sin(s.yaw),cos=Math.cos(s.yaw);
  const authority=s.precision?.9:2.8;
  let ax=(side*cos+forward*sin)*authority,az=(side*sin-forward*cos)*authority;
  if(input.brake){ax=-s.vx*1.5;az=-s.vz*1.5;}
  const speed=Math.hypot(s.vx,s.vz);
  if(speed>14){const outward=(ax*s.vx+az*s.vz)/speed;if(outward>0){ax-=outward*s.vx/speed;az-=outward*s.vz/speed;}}
  const radial=Math.hypot(s.x,s.z),radialV=radial?(s.vx*s.x+s.vz*s.z)/radial:0;
  const stoppingDistance=Math.max(0,radialV)**2/5+20;s.boundary=radial>RADIUS-Math.max(25,stoppingDistance);
  if(s.boundary){const correction=Math.max(0,radialV*1.5+(radial-(RADIUS-20))*.4);ax-=s.x/Math.max(1,radial)*correction;az-=s.z/Math.max(1,radial)*correction;}
  const horizontal=Math.hypot(ax,az);if(horizontal>4){ax*=4/horizontal;az*=4/horizontal;}
  ay=clamp(ay,0,10);
  const mass=650+s.fuel*1.8,maxAcceleration=7200/mass,total=Math.hypot(ax,ay,az),factor=Math.min(1,maxAcceleration/Math.max(.01,total));
  if(s.fuel<=0){ax=ay=az=0;}else{ax*=factor;ay*=factor;az*=factor;}
  if(s.grounded&&ay<MARS_GRAVITY){ax=az=0;}
  s.thrust=Math.hypot(ax,ay,az)/maxAcceleration;s.verticalThrust=ay/maxAcceleration;s.localAx=ax*cos+az*sin;s.localAz=-ax*sin+az*cos;s.braking=!!input.brake;s.fuel=Math.max(0,s.fuel-s.thrust*.42*dt);
  // Thin-air quadratic drag; no artificial horizontal stop on stick release.
  s.vx+=(ax-.0009*s.vx*Math.abs(s.vx))*dt;s.vz+=(az-.0009*s.vz*Math.abs(s.vz))*dt;s.vy+=(ay-MARS_GRAVITY-.0005*s.vy*Math.abs(s.vy))*dt;
  s.x+=s.vx*dt;s.z+=s.vz*dt;s.y+=s.vy*dt;
  // Expanded ellipsoids bound rocks; boxes bound the habitat and antenna hardware.
  for(const o of obstacles){const rx=o.rx+HULL.radius,ry=o.ry+HULL.halfHeight,rz=o.rz+HULL.radius,dx=s.x-o.x,dy=s.y+HULL.centerY-o.y,dz=s.z-o.z;
    if(o.type==='habitat'||o.type==='tower'){
      if(Math.abs(dx)>=rx||Math.abs(dy)>=ry||Math.abs(dz)>=rz)continue;
      const depths=[rx-Math.abs(dx),ry-Math.abs(dy),rz-Math.abs(dz)],index=depths.indexOf(Math.min(...depths)),axis=['x','y','z'][index],velocity=['vx','vy','vz'][index],sign=Math.sign([dx,dy,dz][index])||1;
      s[axis]=o[axis]+[rx,ry,rz][index]*sign-(axis==='y'?HULL.centerY:0);if(s[velocity]*sign<0){if(Math.abs(s[velocity])>5)s.crashed=true;s[velocity]=0;}s.impact=1;continue;
    }
    const d=Math.hypot(dx/rx,dy/ry,dz/rz);if(d>=1)continue;
    const k=1/Math.max(d,.001);s.x=o.x+dx*k;s.y=o.y+dy*k-HULL.centerY;s.z=o.z+dz*k;
    let nx=dx/(rx*rx),ny=dy/(ry*ry),nz=dz/(rz*rz),length=Math.hypot(nx,ny,nz);if(length<1e-8){nx=1;ny=nz=0;length=1;s.x=o.x+rx;}
    nx/=length;ny/=length;nz/=length;const v=s.vx*nx+s.vy*ny+s.vz*nz;
    if(v<0){if(-v>5)s.crashed=true;s.vx-=v*nx;s.vy-=v*ny;s.vz-=v*nz;}s.impact=1;
  }
  const feet=[[-1.25,-1.25],[1.25,-1.25],[-1.25,1.25],[1.25,1.25]].map(([x,z])=>terrainHeight(s.x+x*cos-z*sin,s.z+x*sin+z*cos));
  const floor=Math.max(...feet)+1.55,slope=Math.max(...feet)-Math.min(...feet);
  s.grounded=s.y<=floor;
  if(s.grounded){const impact=Math.max(0,-s.vy);if(impact>4||Math.hypot(s.vx,s.vz)>5||slope>.9)s.crashed=true;
    if(!wasGrounded){s.touchdownVertical=impact;s.touchdownHorizontal=Math.hypot(s.vx,s.vz);s.landingPending=s.landingArmed&&!s.crashed?pads.find(p=>Math.hypot(s.x-p.x,s.z-p.z)<6)?.id:null;s.landingArmed=false;}
    s.y=floor;s.compression=Math.max(s.compression*Math.exp(-7*dt),Math.min(.28,impact*.06));s.vy=0;s.vx*=Math.exp(-5*dt);s.vz*=Math.exp(-5*dt);s.holdY=s.y;}
  else s.compression*=Math.exp(-8*dt);
  // Three.js +X pitch leans +Y toward +Z; forward travel is local -Z.
  const pitch=s.grounded?Math.atan2((feet[0]+feet[1]-feet[2]-feet[3])/2,2.5):clamp(Math.atan2(s.localAz,Math.max(ay,3.71)),-.5,.5);
  const roll=s.grounded?Math.atan2((feet[1]+feet[3]-feet[0]-feet[2])/2,2.5):clamp(-Math.atan2(s.localAx,Math.max(ay,3.71)),-.5,.5);
  s.pitch+=(pitch-s.pitch)*(1-Math.exp(-4*dt));s.roll+=(roll-s.roll)*(1-Math.exp(-4*dt));
  s.altitude=Math.max(0,s.y-terrainHeight(s.x,s.z)-1.55);s.ceiling=s.altitude>CEILING-10;if(s.altitude>1)s.landingArmed=true;
  const pad=pads.find(p=>Math.hypot(s.x-p.x,s.z-p.z)<6);
  s.pad=s.grounded&&!s.crashed&&Math.hypot(s.vx,s.vz)<.3?pad?.id:null;
  if(s.pad){s.fuel=Math.min(100,s.fuel+9*dt);if(s.pad!=='base'&&!s.visited.includes(s.pad))s.visited.push(s.pad);
    if(s.landingPending===s.pad){s.lastLanding={serial:++s.landingCount,pad:s.pad,verticalSpeed:s.touchdownVertical,horizontalSpeed:s.touchdownHorizontal};s.landingPending=null;}}
  if(s.crashed)s.thrust=s.verticalThrust=0;
}
