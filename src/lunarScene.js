import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {GRAVITY, STEP, WHEEL_RADIUS, WHEELS, LANDER, clamp, createRover, makeRocks, seededRandom, sites, terrainHeight, wheelPoint, stepRover, attachRockSurface, wheelCenterHeight, makeLanderColliders} from './lunarPhysics';

const material = (color, metalness=0, roughness=.85) => new T.MeshStandardMaterial({color,metalness,roughness});
function mesh(parent, geometry, mat, x=0,y=0,z=0) {
  const item=new T.Mesh(geometry,mat);item.position.set(x,y,z);item.castShadow=true;item.receiveShadow=true;parent.add(item);return item;
}
const box=(p,m,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z);
// Keep the detailed frame and wire wheels inexpensive on mobile GPUs.
function batchStaticParts(parent) {
  const groups=new Map();
  for(const part of [...parent.children]) {
    if(!part.isMesh)continue;
    part.updateMatrix();
    const baked=part.geometry.clone().applyMatrix4(part.matrix);
    if(!groups.has(part.material))groups.set(part.material,[]);
    groups.get(part.material).push(baked);part.geometry.dispose();parent.remove(part);
  }
  for(const [mat,geometries] of groups) {
    const combined=mergeGeometries(geometries,false);
    mesh(parent,combined,mat);geometries.forEach(g=>g.dispose());
  }
}
function rod(parent, mat, a,b,r=.025) {
  const from=new T.Vector3(...a),to=new T.Vector3(...b),delta=to.clone().sub(from);
  const item=mesh(parent,new T.CylinderGeometry(r,r,delta.length(),7),mat);
  item.position.copy(from.add(to).multiplyScalar(.5));item.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return item;
}
function makeRover(scene) {
  const root=new T.Group();scene.add(root);
  const silver=material('#b9b9ac',.65,.42),gold=material('#b89143',.58,.48),white=material('#d4cfc0'),dark=material('#25262a',.2),tire=material('#4c4d4b',.55,.85);
  const body=new T.Group();body.rotation.order='YXZ';root.add(body);
  box(body,silver,0,0,0,1.48,.12,2.65);
  box(body,gold,0,.2,-1.05,1.35,.3,.54);
  for(let i=0;i<9;i++) box(body,silver,-.6+i*.15,.365,-1.05,.025,.016,.5);
  for(const x of [-.66,.66]) {
    rod(body,silver,[x,.03,1.15],[x,.03,-1.48],.04);
    rod(body,silver,[x,.04,-.75],[x,.55,-1.1],.025);
    rod(body,silver,[x,.55,-1.1],[x,.75,-.65],.025);
    box(body,white,x*.65,.22,.35,.56,.12,.62);
    const back=box(body,white,x*.65,.55,.65,.56,.65,.07);back.rotation.x=-.12;
    rod(body,silver,[x,.18,.6],[x,.85,.75]);
    rod(body,silver,[x,.85,.75],[x*.35,.85,.75]);
  }
  box(body,dark,0,.35,-.46,.25,.12,.24);
  rod(body,silver,[0,.3,-.45],[0,.7,-.5]);
  rod(body,dark,[-.12,.7,-.5],[.12,.7,-.5],.035);
  box(body,gold,0,.29,1.07,1.2,.45,.48);
  for(let i=0;i<5;i++) box(body,dark,-.48+i*.24,.54,1.07,.03,.02,.46);
  rod(body,silver,[.64,.12,-1.1],[.64,1.68,-1.1],.024);
  const dish=mesh(body,new T.SphereGeometry(.31,20,10,0,Math.PI*2,0,.8),gold,.64,1.72,-1.1);
  dish.rotation.x=.8;
  rod(body,silver,[-.64,.1,1.15],[-.64,2.05,1.15],.012);
  // A suited driver gives the vehicle a recognisable human scale.
  const driver=new T.Group();body.add(driver);
  box(driver,white,-.43,.69,.27,.43,.62,.33);
  box(driver,white,-.43,.72,.53,.34,.48,.24);
  mesh(driver,new T.SphereGeometry(.235,20,14),white,-.43,1.16,.22);
  const visor=mesh(driver,new T.SphereGeometry(.211,20,12,0,Math.PI*2,0,Math.PI/2),material('#b99245',.92,.15),-.43,1.17,.17);
  visor.rotation.x=-Math.PI/2;
  for(const x of [-.57,-.29]) {
    rod(driver,white,[x,.38,.27],[x,.25,-.24],.095);
    rod(driver,white,[x,.25,-.24],[x,.05,-.48],.085);
    box(driver,white,x,.035,-.57,.18,.14,.3);
  }
  rod(driver,white,[-.67,.87,.2],[-.7,.59,-.25],.085);
  rod(driver,white,[-.2,.87,.2],[-.05,.66,-.45],.085);
  const wheels=WHEELS.map(([x,z])=>{
    const pivot=new T.Group();root.add(pivot);
    const spin=new T.Group();pivot.add(spin);
    const wheel=mesh(spin,new T.CylinderGeometry(.405,.405,.23,28,1,true),tire);wheel.rotation.z=Math.PI/2;
    for(const side of [-1,1]) {
      const rim=mesh(spin,new T.TorusGeometry(.385,.018,5,28),silver,side*.115,0,0);rim.rotation.y=Math.PI/2;
      for(let i=0;i<12;i++) {
        const a=i*Math.PI/6;
        rod(spin,silver,[side*.12,0,0],[side*.12,Math.sin(a)*.375,Math.cos(a)*.375],.008);
      }
    }
    const hub=mesh(spin,new T.CylinderGeometry(.09,.09,.29,12),silver);hub.rotation.z=Math.PI/2;
    for(let i=0;i<20;i++) {
      const angle=i*Math.PI/10;
      const tread=box(spin,silver,0,Math.sin(angle)*.405,Math.cos(angle)*.405,.24,.022,.025);tread.rotation.x=-angle;
    }
    batchStaticParts(spin);
    const arm=rod(root,silver,[x*.5,.7,z],[x,.4,z],.045);
    return {pivot,spin,arm,x,z};
  });
  batchStaticParts(body);batchStaticParts(driver);
  return {root,body,wheels,driver};
}
function surfaceTexture() {
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(512,512),random=seededRandom(52);
  for(let i=0;i<pixels.data.length;i+=4) {
    const v=135+random()*80;pixels.data[i]=v;pixels.data[i+1]=v;pixels.data[i+2]=v;pixels.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  const texture=new T.CanvasTexture(canvas);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(100,100);texture.colorSpace=T.SRGBColorSpace;return texture;
}
function buildTerrain(scene, renderer, quality) {
  const segments=quality==='high'?350:240;
  const geometry=new T.PlaneGeometry(560,560,segments,segments);geometry.rotateX(-Math.PI/2);
  const positions=geometry.attributes.position,colors=[];
  for(let i=0;i<positions.count;i++) {
    const x=positions.getX(i),z=positions.getZ(i),h=terrainHeight(x,z);positions.setY(i,h);
    const variation=.53+.055*Math.sin(x*.13+z*.1)+.025*Math.sin(z*.81)+clamp(h*.008,-.05,.05);
    colors.push(variation*1.04,variation*1.02,variation);
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();
  const texture=surfaceTexture();texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const mat=new T.MeshStandardMaterial({map:texture,bumpMap:texture,bumpScale:.09,vertexColors:true,roughness:1});
  const ground=mesh(scene,geometry,mat);ground.castShadow=false;
  // A separate, distant ring gives the airless horizon depth without atmospheric fog.
  const ring=new T.PlaneGeometry(3200,3200,100,100);ring.rotateX(-Math.PI/2);
  for(let i=0;i<ring.attributes.position.count;i++) {
    const x=ring.attributes.position.getX(i),z=ring.attributes.position.getZ(i),r=Math.hypot(x,z);
    const blend=clamp((r-270)/270,0,1);
    ring.attributes.position.setY(i,-10+blend*(25+35*Math.sin(x*.004)*Math.cos(z*.006)+17*Math.sin(x*.015+z*.011)));
  }
  ring.computeVertexNormals();const mountains=mesh(scene,ring,material('#74736f'));mountains.castShadow=false;
}
function label(scene,text,x,y,z) {
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=100;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#171a1f';ctx.fillRect(0,0,256,100);
  ctx.strokeStyle='#c89761';ctx.lineWidth=5;ctx.strokeRect(3,3,250,94);
  ctx.fillStyle='#ffe1b1';ctx.font='bold 32px Arial';ctx.textAlign='center';ctx.fillText(text,128,62);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const sprite=new T.Sprite(new T.SpriteMaterial({map,depthTest:true}));sprite.position.set(x,y,z);sprite.scale.set(3.2,1.25,1);scene.add(sprite);return sprite;
}
function buildLandmarks(scene) {
  const white=material('#d0cbc1'),gold=material('#ac8143',.5),metal=material('#999c9c',.6);
  sites.slice(1).forEach(site=>{
    const h=terrainHeight(site.x,site.z);
    rod(scene,metal,[site.x,h,site.z],[site.x,h+3,site.z],.035);
    box(scene,gold,site.x+.4,h+2.5,site.z,.8,.45,.025);
    box(scene,white,site.x,h+.3,site.z,.7,.6,.55);
    label(scene,site.number+' / '+site.label,site.x,h+4,site.z);
  });
  const base=new T.Group();base.position.set(LANDER.x,terrainHeight(LANDER.x,LANDER.z),LANDER.z);scene.add(base);
  mesh(base,new T.CylinderGeometry(1.5,LANDER.bodyRadius,1.4,8),gold,0,1.55,0);
  mesh(base,new T.CylinderGeometry(.9,1.2,1.4,6),metal,0,2.95,0);
  box(base,white,0,3.8,0,1.5,.3,1.4);
  box(base,material('#121920'),0,3.1,-1,.7,.4,.08);
  for(const x of [-1,1]) for(const z of [-1,1]) {
    rod(base,metal,[x*LANDER.legRoot,2,z*LANDER.legRoot],[x*LANDER.footOffset,.15,z*LANDER.footOffset],.075);
    rod(base,metal,[x*LANDER.legRoot,1,z*LANDER.legRoot],[x*LANDER.footOffset,.15,z*LANDER.footOffset],.045);
    mesh(base,new T.CylinderGeometry(.45,LANDER.footRadius,.13,12),gold,x*LANDER.footOffset,.1,z*LANDER.footOffset);
  }
  rod(base,metal,[.5,3.7,0],[.5,4.8,0]);
  label(scene,'00 / BASE',LANDER.x,5.5,LANDER.z);
  const earthMat=material('#2a6097',.1,.9);
  const earth=mesh(scene,new T.SphereGeometry(13,40,24),earthMat,270,200,-760);earth.castShadow=false;
  // Procedural ocean, land and cloud albedo. This is an illustration, not a satellite image.
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(512,256);
  for(let y=0;y<256;y++) for(let x=0;x<512;x++) {
    const a=x/512*Math.PI*2,b=y/256*Math.PI;
    const field=Math.sin(a*3+Math.sin(b*4))*Math.cos(b*5)+.4*Math.sin(a*7-b*3);
    const cloud=Math.sin(a*12+b*19+Math.sin(a*5))*Math.sin(b*18-a*3)>.52;
    const polar=y<18||y>238;
    const color=cloud||polar?[205,215,213]:field>.35?[73,98,73]:[23,65,100];
    const i=(y*512+x)*4;pixels.data.set([...color,255],i);
  }
  ctx.putImageData(pixels,0,0);earthMat.map=new T.CanvasTexture(canvas);earthMat.map.colorSpace=T.SRGBColorSpace;
}

export function createLunarScene(container,{onTelemetry,onError,onCollect,quality='high'}) {
  let renderer;
  try { renderer=new T.WebGLRenderer({antialias:quality==='high',powerPreference:'high-performance'}); }
  catch { throw new Error('This device could not start WebGL. Try another browser with hardware acceleration enabled.'); }
  renderer.setPixelRatio(Math.min(devicePixelRatio,quality==='high'?1.75:1.15));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.3;
  renderer.domElement.setAttribute('aria-label','3D lunar terrain and rover');
  container.appendChild(renderer.domElement);
  const scene=new T.Scene();scene.background=new T.Color('#030508');
  scene.add(new T.AmbientLight('#b5bdcc',.42));
  const sun=new T.DirectionalLight('#fff4de',3.2);sun.position.set(-70,75,-100);sun.castShadow=true;
  sun.shadow.mapSize.set(quality==='high'?2048:1024,quality==='high'?2048:1024);
  Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:220});
  sun.shadow.bias=-.0003;sun.shadow.normalBias=.035;scene.add(sun,sun.target);
  const camera=new T.PerspectiveCamera(55,1,.08,2600);
  buildTerrain(scene,renderer,quality);buildLandmarks(scene);
  const obstacles=makeLanderColliders();
  const rocks=makeRocks();
  const rockMesh=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),material('#777671'),rocks.length);
  const dummy=new T.Object3D();
  rocks.forEach((r,i)=>{
    dummy.position.set(r.x,terrainHeight(r.x,r.z)+r.radius*.28,r.z);dummy.rotation.set(r.angle*.4,r.angle,r.angle*.2);dummy.scale.set(r.radius,r.radius*.7,r.radius*.85);dummy.updateMatrix();rockMesh.setMatrixAt(i,dummy.matrix);
    attachRockSurface(r,rockMesh.geometry.attributes.position.array,dummy.matrix.elements);
  });
  rockMesh.castShadow=true;rockMesh.receiveShadow=true;scene.add(rockMesh);
  const rover=makeRover(scene);
  const trackCount=1600,trackMesh=new T.InstancedMesh(new T.PlaneGeometry(.24,.26),new T.MeshBasicMaterial({color:'#353431',transparent:true,opacity:.26,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}),trackCount);
  trackMesh.count=0;trackMesh.frustumCulled=false;scene.add(trackMesh);
  let trackIndex=0,lastTrackDistance=0;
  const dustCount=140,dustPositions=new Float32Array(dustCount*3),dust=[];
  dustPositions.fill(-1000);
  const dustGeometry=new T.BufferGeometry();dustGeometry.setAttribute('position',new T.BufferAttribute(dustPositions,3));
  const dustCloud=new T.Points(dustGeometry,new T.PointsMaterial({color:'#b5afa1',size:.055,transparent:true,opacity:.55,depthWrite:false}));dustCloud.frustumCulled=false;scene.add(dustCloud);
  let state=createRover(),running=false,frame=0,last=0,accumulator=0,lastTelemetry=0,view='chase',disposed=false,dustIndex=0,wheelAngle=0;
  const input={throttle:0,steer:0,brake:false};const collected=new Set();
  const desiredCamera=new T.Vector3(),lookAt=new T.Vector3(),smoothLook=new T.Vector3();
  let cameraSnap=true;
  function report() {
    const nearest=sites.slice(1).find(s=>!collected.has(s.id)&&Math.hypot(s.x-state.x,s.z-state.z)<7);
    onTelemetry({...state,wheelHeights:undefined,braking:input.brake,nearest:nearest?.id,collected:[...collected],view,
      atBase:Math.hypot(state.x,state.z)<11,canCollect:!!nearest&&Math.hypot(state.vx,state.vz)<.25&&state.contacts>=3});
  }
  function resize() {const {width,height}=container.getBoundingClientRect();renderer.setSize(Math.max(1,width),Math.max(1,height));camera.aspect=width/Math.max(1,height);camera.updateProjectionMatrix();}
  const observer=new ResizeObserver(resize);observer.observe(container);resize();
  const lost=event=>{event.preventDefault();running=false;onError('The 3D graphics connection was interrupted. Reload the simulator to continue.');};
  renderer.domElement.addEventListener('webglcontextlost',lost);
  function draw(now) {
    if(disposed) return;
    frame=requestAnimationFrame(draw);
    const dt=Math.min((now-last)/1000||0,.05);last=now;
    if(running) {
      accumulator+=dt;
      while(accumulator>=STEP) {stepRover(state,input,STEP,terrainHeight,rocks,obstacles);accumulator-=STEP;}
      wheelAngle-=state.speed*dt/WHEEL_RADIUS;
      if(state.contacts>0&&state.distance-lastTrackDistance>.22) {
        for(const w of WHEELS.slice(2)) {
          const p=wheelPoint(state,w);dummy.position.set(p.x,terrainHeight(p.x,p.z)+.025,p.z);
          dummy.rotation.set(-Math.PI/2+state.pitch,0,-state.yaw,'XYZ');dummy.scale.set(1,1,1);dummy.updateMatrix();trackMesh.setMatrixAt(trackIndex,dummy.matrix);trackIndex=(trackIndex+1)%trackCount;trackMesh.count=Math.min(trackCount,trackMesh.count+1);
        }
        trackMesh.instanceMatrix.needsUpdate=true;lastTrackDistance=state.distance;
        if(Math.abs(state.speed)>.4) for(const w of WHEELS.slice(2)) {
          const p=wheelPoint(state,w),speed=Math.abs(state.speed);
          dust[dustIndex]={x:p.x,y:terrainHeight(p.x,p.z)+.1,z:p.z,vx:-state.vx*.25+(Math.random()-.5)*.4,vy:.25+speed*.15,vz:-state.vz*.25+(Math.random()-.5)*.4,life:0};dustIndex=(dustIndex+1)%dustCount;
        }
      }
      dust.forEach((p,i)=>{
        if(!p) return;p.vy-=GRAVITY*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.life+=dt;
        if(p.life>2||p.y<terrainHeight(p.x,p.z)) {dust[i]=null;dustPositions[i*3+1]=-1000;}
        else {dustPositions[i*3]=p.x;dustPositions[i*3+1]=p.y;dustPositions[i*3+2]=p.z;}
      });dustGeometry.attributes.position.needsUpdate=true;
    }
    rover.root.position.set(state.x,0,state.z);rover.root.rotation.y=-state.yaw;
    rover.body.position.y=state.y;rover.body.rotation.set(state.pitch,0,state.roll,'YXZ');
    rover.wheels.forEach((wheel,i)=>{
      const corner=state.y-wheel.z*Math.sin(state.pitch)+wheel.x*Math.sin(state.roll);
      const wheelY=wheelCenterHeight(state,i);
      wheel.pivot.position.set(wheel.x,wheelY,wheel.z);wheel.pivot.rotation.y=-state.steer*(wheel.z<0?1:-.65);wheel.spin.rotation.x=wheelAngle;
      const start=new T.Vector3(wheel.x*.55,corner-.06,wheel.z),end=new T.Vector3(wheel.x,wheelY,wheel.z),delta=end.clone().sub(start);
      const armLength=delta.length();
      wheel.arm.position.copy(start.add(end).multiplyScalar(.5));wheel.arm.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
      wheel.arm.scale.y=armLength/wheel.arm.geometry.parameters.height;
    });
    const s=Math.sin(state.yaw),c=Math.cos(state.yaw);
    if(view==='driver') {
      desiredCamera.set(state.x-.42*c-s*.36,state.y+1.14,state.z-.42*s+c*.36);
      lookAt.set(state.x+s*15,state.y+.5+Math.sin(state.pitch)*8,state.z-c*15);rover.driver.visible=false;
    } else {
      const distance=view==='survey'?17:7.8;
      desiredCamera.set(state.x-s*distance+(view==='survey'?c*8:0),state.y+(view==='survey'?13:3.8),state.z+c*distance+(view==='survey'?s*8:0));
      desiredCamera.y=Math.max(desiredCamera.y,terrainHeight(desiredCamera.x,desiredCamera.z)+1.5);
      lookAt.set(state.x+s*2,state.y+.55,state.z-c*2);rover.driver.visible=true;
    }
    const blend=cameraSnap?1:1-Math.exp(-dt*(view==='driver'?18:5));camera.position.lerp(desiredCamera,blend);smoothLook.lerp(lookAt,blend);camera.lookAt(smoothLook);cameraSnap=false;
    sun.position.set(state.x-70,state.y+75,state.z-100);sun.target.position.set(state.x,state.y,state.z);sun.target.updateMatrixWorld();
    renderer.render(scene,camera);
    if(now-lastTelemetry>120) {report();lastTelemetry=now;}
  }
  frame=requestAnimationFrame(draw);report();
  return {
    input,
    setRunning(value) {running=value;accumulator=0;if(!value) Object.assign(input,{throttle:0,steer:0,brake:false});},
    camera() {view=view==='chase'?'driver':view==='driver'?'survey':'chase';cameraSnap=true;report();},
    recover() {const distance=state.distance,elapsed=state.elapsed;state=createRover();state.distance=distance;state.elapsed=elapsed;lastTrackDistance=distance;cameraSnap=true;Object.assign(input,{throttle:0,steer:0,brake:false});report();},
    collect() {
      if(!running||Math.hypot(state.vx,state.vz)>.25||state.contacts<3) return false;
      const site=sites.slice(1).find(s=>!collected.has(s.id)&&Math.hypot(s.x-state.x,s.z-state.z)<7);
      if(!site) return false;collected.add(site.id);onCollect(site);report();return true;
    },
    dispose() {
      disposed=true;cancelAnimationFrame(frame);observer.disconnect();renderer.domElement.removeEventListener('webglcontextlost',lost);
      const geometries=new Set(),materials=new Set(),textures=new Set();
      scene.traverse(object=>{if(object.geometry) geometries.add(object.geometry);for(const m of (Array.isArray(object.material)?object.material:object.material?[object.material]:[])) materials.add(m);});
      materials.forEach(m=>{for(const value of Object.values(m)) if(value?.isTexture) textures.add(value);m.dispose();});
      textures.forEach(t=>t.dispose());geometries.forEach(g=>g.dispose());sun.shadow.map?.dispose();renderer.dispose();renderer.domElement.remove();
    },
  };
}
