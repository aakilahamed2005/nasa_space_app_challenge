import * as T from 'three';
import {buildMarsVehicle} from './marsVehicle';
import {buildMarsEnvironment} from './marsEnvironment';
import {STEP,pads,terrainHeight,makeObstacles,createHopper,recoverHopper,stepHopper} from './marsPhysics';

export function createMarsScene(container,{onTelemetry,onError,quality='balanced'}){
  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,quality==='high'?2:1.35));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;container.appendChild(renderer.domElement);
  const scene=new T.Scene();scene.background=new T.Color('#b38c78');scene.fog=new T.FogExp2('#b38c78',.0015);
  scene.add(new T.HemisphereLight('#d3c5c5','#49302c',2));
  const fill=new T.DirectionalLight('#d1c5c5',1.1);fill.position.set(40,30,60);scene.add(fill);
  const sun=new T.DirectionalLight('#ffe6d6',3);sun.castShadow=true;sun.shadow.mapSize.setScalar(quality==='high'?2048:1024);Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:1,far:220});sun.shadow.normalBias=.04;scene.add(sun,sun.target);
  const camera=new T.PerspectiveCamera(57,1,.1,1800);
  const mat=(color,metalness=0,roughness=.8)=>new T.MeshStandardMaterial({color,metalness,roughness});
  function mesh(parent,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
  buildMarsEnvironment(scene,renderer);
  const obstacles=makeObstacles(),rockGeo=new T.IcosahedronGeometry(1,1),rockMat=mat('#624337');
  const rockVertices=rockGeo.attributes.position;for(let i=0;i<rockVertices.count;i++){const x=rockVertices.getX(i),y=rockVertices.getY(i),z=rockVertices.getZ(i),scale=.83+.16*Math.sin(x*13+y*7+z*19)**2;rockVertices.setXYZ(i,x*scale,y*scale,z*scale);}rockGeo.computeVertexNormals();
  const rocks=obstacles.filter(o=>o.type==='rock'),instanced=new T.InstancedMesh(rockGeo,rockMat,rocks.length),dummy=new T.Object3D();
  rocks.forEach((o,i)=>{dummy.position.set(o.x,o.y,o.z);dummy.scale.set(o.rx,o.ry,o.rz);dummy.updateMatrix();instanced.setMatrixAt(i,dummy.matrix);});instanced.castShadow=true;instanced.receiveShadow=true;scene.add(instanced);
  for(const o of obstacles.filter(o=>o.type!=='rock')){
    const base=new T.Group();base.position.set(o.x,o.y,o.z);scene.add(base);
    if(o.type==='habitat'){
      const hull=mesh(base,new T.CapsuleGeometry(2.9,4,8,24),mat('#c2b9a2',.3));hull.rotation.x=Math.PI/2;hull.scale.x=1.25;
      for(const z of [-2,0,2]){const rib=mesh(base,new T.TorusGeometry(2.94,.06,8,32),mat('#777a71',.6),0,0,z);rib.scale.x=1.25;}
      const door=mesh(base,new T.CircleGeometry(.95,32),mat('#253c44',.65,.25),0,0,-4.85);door.rotation.y=Math.PI;
    }else{
      mesh(base,new T.CylinderGeometry(.7,1.4,6,12),mat('#a7a593',.65),0,-1,0);
      const dish=mesh(base,new T.SphereGeometry(2.3,24,12,0,Math.PI*2,0,Math.PI/3),new T.MeshStandardMaterial({color:'#ded8be',metalness:.5,roughness:.5,side:T.DoubleSide}),0,1.5,0);dish.rotation.x=-.8;dish.scale.y=.4;
      mesh(base,new T.CylinderGeometry(.04,.04,2.3,8),mat('#555b58',.7),0,2.4,0);
    }
  }
  const padObjects=[];
  for(const p of pads){const y=terrainHeight(p.x,p.z);mesh(scene,new T.CylinderGeometry(6,6,.08,64),mat('#4a4540',.25),p.x,y+.03,p.z);
    const ring=mesh(scene,new T.TorusGeometry(5.5,.075,8,64),new T.MeshBasicMaterial({color:'#ffd39a'}),p.x,y+.1,p.z);ring.rotation.x=-Math.PI/2;padObjects.push({id:p.id,ring});
    const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#172026';ctx.fillRect(0,0,256,128);ctx.strokeStyle='#e8ab6b';ctx.strokeRect(4,4,248,120);ctx.fillStyle='#ffe5c1';ctx.textAlign='center';ctx.font='bold 46px sans-serif';ctx.fillText(p.n,128,61);ctx.font='18px sans-serif';ctx.fillText(p.name.toUpperCase(),128,99);
    mesh(scene,new T.CylinderGeometry(.06,.06,3,8),mat('#aaa79a',.5),p.x+7,y+1.5,p.z);
    const sign=mesh(scene,new T.PlaneGeometry(3,1.5),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),side:T.DoubleSide}),p.x+7,y+3.2,p.z);sign.rotation.y=.25;
    const beam=mesh(scene,new T.CylinderGeometry(.07,.07,18,8),new T.MeshBasicMaterial({color:'#f5be7b',transparent:true,opacity:.4,depthWrite:false}),p.x,y+9,p.z);beam.castShadow=false;
  }
  const vehicle=buildMarsVehicle(scene),root=vehicle.root;
  const dustSprite=document.createElement('canvas');dustSprite.width=dustSprite.height=32;const dustContext=dustSprite.getContext('2d'),falloff=dustContext.createRadialGradient(16,16,0,16,16,16);falloff.addColorStop(0,'rgba(255,255,255,.7)');falloff.addColorStop(.35,'rgba(255,255,255,.3)');falloff.addColorStop(1,'rgba(255,255,255,0)');dustContext.fillStyle=falloff;dustContext.fillRect(0,0,32,32);
  const dustPositions=new Float32Array(240*3).fill(-1000),dustGeo=new T.BufferGeometry();dustGeo.setAttribute('position',new T.BufferAttribute(dustPositions,3));const dust=new T.Points(dustGeo,new T.PointsMaterial({color:'#bf8466',map:new T.CanvasTexture(dustSprite),size:.32,transparent:true,opacity:.3,depthWrite:false}));dust.frustumCulled=false;scene.add(dust);
  const state=createHopper(),input={forward:0,side:0,lift:0,yaw:0,brake:false};let running=false,disposed=false,frame,last=0,acc=0,reportTime=0,view='chase',snap=true;
  const desired=new T.Vector3(),look=new T.Vector3(),smoothLook=new T.Vector3();
  const report=()=>onTelemetry({...state,visited:[...state.visited],controls:{...input},view,running});
  const resize=()=>{const {width,height}=container.getBoundingClientRect();renderer.setSize(Math.max(1,width),Math.max(1,height));camera.aspect=width/Math.max(1,height);camera.updateProjectionMatrix();};const observer=new ResizeObserver(resize);observer.observe(container);resize();
  const lost=e=>{e.preventDefault();running=false;onError('Graphics were interrupted. Reload the flight deck to continue.');};renderer.domElement.addEventListener('webglcontextlost',lost);
  function draw(now){if(disposed)return;frame=requestAnimationFrame(draw);const dt=Math.min((now-last)/1000||0,.05);last=now;
    if(running){acc+=dt;while(acc>=STEP){stepHopper(state,input,STEP,obstacles);acc-=STEP;}}
    vehicle.update(state,terrainHeight);
    for(let i=0;i<240;i++){const a=i*2.399+state.elapsed*.4,r=((i/240+state.elapsed*.35)%1)*12;if(state.thrust>.1&&state.altitude<14&&!state.crashed){dustPositions[i*3]=state.x+Math.cos(a)*r;dustPositions[i*3+2]=state.z+Math.sin(a)*r;dustPositions[i*3+1]=terrainHeight(dustPositions[i*3],dustPositions[i*3+2])+.15+(r/12)*1.8;}else dustPositions[i*3+1]=-1000;}dustGeo.attributes.position.needsUpdate=true;
    const s=Math.sin(state.yaw),c=Math.cos(state.yaw);if(view==='cockpit'){desired.set(state.x+s*1.3,state.y+.65,state.z-c*1.3);look.set(state.x+s*25,state.y+.5,state.z-c*25);root.visible=false;}else{root.visible=true;const d=view==='survey'?28:8.8;desired.set(state.x-s*d+(view==='survey'?12:2.5),state.y+(view==='survey'?23:3.2),state.z+c*d);look.set(state.x+s*2,state.y+.8,state.z-c*2);}
    desired.y=Math.max(desired.y,terrainHeight(desired.x,desired.z)+2);const blend=snap?1:1-Math.exp(-dt*5);camera.position.lerp(desired,blend);smoothLook.lerp(look,blend);camera.lookAt(smoothLook);snap=false;
    sun.position.set(state.x-65,state.y+90,state.z-65);sun.target.position.copy(root.position);sun.target.updateMatrixWorld();padObjects.forEach(p=>p.ring.material.color.set(state.visited.includes(p.id)?'#b9ebc7':'#ffd39a'));
    renderer.render(scene,camera);if(now-reportTime>100){report();reportTime=now;}
  }
  frame=requestAnimationFrame(draw);report();
  return {input,setRunning(v){running=v;acc=0;if(!v)Object.assign(input,{forward:0,side:0,lift:0,yaw:0,brake:false});report();},precision(){state.precision=!state.precision;report();},camera(){view=view==='chase'?'cockpit':view==='cockpit'?'survey':'chase';snap=true;report();},assist(){state.assist=!state.assist;state.holdY=state.y;report();},recover(){recoverHopper(state);Object.assign(input,{forward:0,side:0,lift:0,yaw:0,brake:false});snap=true;report();},dispose(){disposed=true;cancelAnimationFrame(frame);observer.disconnect();renderer.domElement.removeEventListener('webglcontextlost',lost);const geos=new Set(),mats=new Set(),textures=new Set();scene.traverse(o=>{if(o.geometry)geos.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[])mats.add(m);});mats.forEach(m=>{Object.values(m).forEach(v=>{if(v?.isTexture)textures.add(v);});m.dispose();});textures.forEach(t=>t.dispose());geos.forEach(g=>g.dispose());sun.shadow.map?.dispose();renderer.dispose();renderer.domElement.remove();}};
}
