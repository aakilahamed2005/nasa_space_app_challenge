import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {worldMaps} from './missionLocations';
import {surfacePoint, pointCoordinates, coordinateLabel} from './globeCoordinates';

export function createGlobe({host, world, sites, pins, selected, grid, readout, onStatus}) {
  const renderer = new T.WebGLRenderer({antialias:true, alpha:true, powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = T.SRGBColorSpace;
  host.prepend(renderer.domElement);
  renderer.domElement.setAttribute('aria-hidden','true');
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(38,1,.05,50);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan=false; controls.enableDamping=true; controls.dampingFactor=.12;
  controls.minDistance=1.5; controls.maxDistance=5; controls.rotateSpeed=.65;
  controls.minPolarAngle=.025; controls.maxPolarAngle=Math.PI-.025;
  // Page scrolling stays native; zoom uses buttons or a two-finger pinch.
  const allowWheel = event => event.stopImmediatePropagation();
  renderer.domElement.addEventListener('wheel',allowWheel,{capture:true,passive:true});
  const material = new T.MeshStandardMaterial({roughness:1, metalness:0});
  const sphere = new T.Mesh(new T.SphereGeometry(1,128,64),material); scene.add(sphere);
  sphere.visible=false;
  scene.add(new T.AmbientLight(0xffffff,.65));
  const light = new T.DirectionalLight(0xfff4e6,2.4); scene.add(light);
  const gridGroup = new T.Group(); scene.add(gridGroup); gridGroup.visible=grid;
  const gridMaterial = new T.LineBasicMaterial({color:0xf3e0bd,transparent:true,opacity:.2});
  const primeMaterial = new T.LineBasicMaterial({color:0xf3ad66,transparent:true,opacity:.45});
  function line(points, prime=false){const geometry=new T.BufferGeometry().setFromPoints(points.map(point=>new T.Vector3(...point)));gridGroup.add(new T.Line(geometry,prime?primeMaterial:gridMaterial));}
  for(let lat=-60;lat<=60;lat+=30)line(Array.from({length:181},(_,i)=>surfacePoint(lat,i*2-180,1.002)),lat===0);
  for(let lon=-180;lon<180;lon+=30)line(Array.from({length:91},(_,i)=>surfacePoint(i*2-90,lon,1.002)),lon===0);
  const markers=sites.map(site=>({site,position:new T.Vector3(...surfacePoint(site.lat,site.lon,1.006))}));
  let disposed=false, frame=0, tween=null, width=1, height=1, ready=false, fitDistance=3.35;
  let active=selected;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const vector=new T.Vector3(), cameraDirection=new T.Vector3(), up=new T.Vector3(0,1,0), side=new T.Vector3();
  function render(time){
    frame=0;if(disposed||document.hidden)return;
    if(tween){const progress=Math.min((time-tween.start)/650,1),ease=1-(1-progress)**3;
      const rotation=new T.Quaternion().slerpQuaternions(new T.Quaternion(),tween.rotation,ease);
      camera.position.copy(tween.from).applyQuaternion(rotation).multiplyScalar(tween.distance);
      if(progress===1)tween=null;
    }
    const moving=controls.update();
    cameraDirection.copy(camera.position).normalize();side.crossVectors(cameraDirection,up).normalize();
    light.position.copy(cameraDirection).multiplyScalar(3.35).addScaledVector(side,-3.4).addScaledVector(up,2.5);
    camera.updateMatrixWorld();
    for(const {site,position} of markers){const pin=pins.get(site.name);if(!pin)continue;
      const visible=ready&&position.dot(camera.position.clone().sub(position))>0;
      vector.copy(position).project(camera);
      const x=(vector.x*.5+.5)*width,y=(-vector.y*.5+.5)*height;
      const onScreen=visible&&x>16&&x<width-16&&y>16&&y<height-16;
      pin.style.visibility=onScreen?'visible':'hidden'; pin.tabIndex=onScreen?0:-1;
      pin.style.left=x+'px';pin.style.top=y+'px';pin.dataset.align=x>width*.62?'left':'right';
    }
    const coordinates=pointCoordinates(camera.position.toArray());
    readout.textContent=coordinateLabel(coordinates.lat,coordinates.lon);
    renderer.render(scene,camera);
    if(tween||moving)invalidate();
  }
  function invalidate(){if(!disposed&&!frame&&!document.hidden)frame=requestAnimationFrame(render);}
  function stopTween(){tween=null;}
  controls.addEventListener('change',invalidate);controls.addEventListener('start',stopTween);
  function select(site,immediate=false){active=site;const direction=new T.Vector3(...surfacePoint(site.lat,site.lon));
    controls.update();const distance=fitDistance;
    if(immediate||reduced.matches){camera.position.copy(direction).multiplyScalar(distance);tween=null;controls.update();}
    else tween={start:performance.now(),from:camera.position.clone().normalize(),rotation:new T.Quaternion().setFromUnitVectors(camera.position.clone().normalize(),direction),distance};
    invalidate();
  }
  function zoom(factor){tween=null;camera.position.setLength(T.MathUtils.clamp(camera.position.length()*factor,controls.minDistance,controls.maxDistance));controls.update();invalidate();}
  function key(key){if(['+','=','-','_'].includes(key)){zoom(key==='+'||key==='='?.8:1.25);return true;}if(key==='Home'){select(active);return true;}
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(key))return false;
    tween=null;const spherical=new T.Spherical().setFromVector3(camera.position);
    spherical.theta+=key==='ArrowLeft'?-.12:key==='ArrowRight'?.12:0;
    spherical.phi=T.MathUtils.clamp(spherical.phi+(key==='ArrowUp'?-.12:key==='ArrowDown'?.12:0),.025,Math.PI-.025);
    camera.position.setFromSpherical(spherical);controls.update();invalidate();return true;
  }
  function resize(){
    width=host.clientWidth;height=host.clientHeight;if(!width||!height)return;
    renderer.setSize(width,height);camera.aspect=width/height;camera.updateProjectionMatrix();
    // Fit the complete sphere to the shorter viewport dimension on phones.
    const nextFit=1.08/Math.sin(Math.atan(Math.tan(T.MathUtils.degToRad(camera.fov/2))*Math.min(1,camera.aspect)));
    camera.position.multiplyScalar(nextFit/fitDistance);fitDistance=nextFit;
    controls.maxDistance=Math.max(5,fitDistance*1.4);if(tween)tween.distance=fitDistance;
    controls.update();invalidate();
  }
  const observer=new ResizeObserver(resize);observer.observe(host);
  const textures=[];const loader=new T.TextureLoader();
  const color=loader.load(worldMaps[world].image,texture=>{if(disposed){texture.dispose();return;}texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());material.map=texture;material.needsUpdate=true;sphere.visible=true;ready=true;onStatus('ready');invalidate();},undefined,()=>{if(!disposed)onStatus('texture-failed');});textures.push(color);
  if(worldMaps[world].heightImage){textures.push(loader.load(worldMaps[world].heightImage,texture=>{if(disposed){texture.dispose();return;}material.bumpMap=texture;material.bumpScale=.025;material.needsUpdate=true;invalidate();}));}
  function contextLost(event){event.preventDefault();onStatus('failed');ready=false;for(const pin of pins.values())pin.style.visibility='hidden';}
  renderer.domElement.addEventListener('webglcontextlost',contextLost);
  document.addEventListener('visibilitychange',invalidate);
  camera.position.set(3.35,0,0);select(selected,true);resize();
  return {select,zoom,key,showGrid(value){gridGroup.visible=value;invalidate();},dispose(){disposed=true;cancelAnimationFrame(frame);observer.disconnect();controls.dispose();document.removeEventListener('visibilitychange',invalidate);renderer.domElement.removeEventListener('webglcontextlost',contextLost);renderer.domElement.removeEventListener('wheel',allowWheel,true);scene.traverse(object=>object.geometry?.dispose());material.dispose();gridMaterial.dispose();primeMaterial.dispose();textures.forEach(texture=>texture.dispose());renderer.dispose();renderer.domElement.remove();}};
}
