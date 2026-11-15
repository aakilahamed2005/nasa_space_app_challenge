import React, {useEffect, useRef, useState} from 'react';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {animate} from 'animejs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';

const mat = (color, metalness = 0.15) => new T.MeshStandardMaterial({color, metalness, roughness: 0.54});
function shape(parent, geometry, material, x, y, z) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function box(parent, material, x, y, z, w, h, d) {
  return shape(parent, new T.BoxGeometry(w,h,d), material, x,y,z);
}
function cyl(parent, material, x,y,z,r1,r2,h, segments = 24) {
  return shape(parent, new T.CylinderGeometry(r1,r2,h,segments),material,x,y,z);
}
function rod(parent, material, a, b, radius = 0.035) {
  const start = new T.Vector3(...a);
  const end = new T.Vector3(...b);
  const delta = end.clone().sub(start);
  const center = start.lerp(end, 0.5);
  const obj = cyl(parent,material,center.x,center.y,center.z,radius,radius,delta.length(),10);
  obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
  return obj;
}

function model(id) {
  const frame = new T.Group();
  const steel = mat('#bac3c3',.3);
  const gold = mat('#dc971f',.42);
  const charcoal = mat('#28292f');
  const solar = mat('#273c67',.3);
  const white = mat('#e9e9e5');
  const copper = mat('#8e5724');
  const parts = [[],[],[]];
  const tracked = {};
  if (id === 'alsep') {
    const foil = mat('#c2a05a', .3);
    const cable = mat('#554434');
    const station = box(frame,steel,-.57,.115,.14,.58,.21,.44);
    box(frame,foil,-.57,.229,.14,.56,.025,.42);
    for (let i=0;i<6;i++) box(frame,charcoal,-.80 + .09*i,.127,.366,.048,.11,.012);
    rod(frame,steel,[-.56,.23,.18],[-.56,.85,.18],.014);
    const antenna = cyl(frame,white,-.56,.88,.18,.026,.089,.165,9);
    parts[0].push(station,antenna);
    const sensor = shape(frame,new T.SphereGeometry(.21,32,16,0,Math.PI*2,0,Math.PI/2),white,.48,.095,.59);
    sensor.scale.y=.45;
    parts[1].push(sensor,cyl(frame,foil,.48,.06,.59,.225,.23,.036));
    parts[2].push(box(frame,steel,.53,.105,-.55,.32,.17,.25));
    box(frame,foil,.53,.195,-.55,.31,.014,.24);
    for (const z of [-.47,-.91]) {
      parts[2].push(cyl(frame,steel,.97,.083,z,.029,.029,.12));
      cyl(frame,charcoal,.97,.021,z,.045,.045,.025);
    }
    const generator = cyl(frame,charcoal,-1.06,.12,-.57,.14,.14,.2,20);
    generator.rotation.z = Math.PI/2;
    for(let i=0;i<7;i++) {
      const fin=cyl(frame,steel,-1.18+i*.04,.12,-.57,.154,.154,.012,20);
      fin.rotation.z=Math.PI/2;
    }
    for (const points of [
      [[-.34,.03,.18],[-.1,.029,.44],[.16,.028,.43],[.42,.032,.59]],
      [[-.55,.019,-.075],[-.33,.024,-.39],[-.04,.018,-.47],[.39,.034,-.55]],
      [[-.66,.025,-.075],[-.84,.022,-.25],[-1.07,.02,-.49]],
      [[.65,.025,-.55],[.84,.024,-.66],[.96,.025,-.91]]
    ]) {
      const route=new T.CatmullRomCurve3(points.map(point=>new T.Vector3(...point)));
      shape(frame,new T.TubeGeometry(route,30,.012,7,false),cable,0,0,0);
    }
  } else if (id === 'eagle') {
    cyl(frame,gold,0,.7,0,.86,1,.42,8);
    parts[1].push(cyl(frame,copper,0,.37,0,.15,.28,.32));
    for (const x of [-1,1]) for (const z of [-1,1]) {
      parts[0].push(rod(frame,steel,[x*.58,.81,z*.58],[x*1.23,.12,z*1.23],.052));
      rod(frame,copper,[x*.45,.53,z*.45],[x*1.23,.12,z*1.23],.027);
      parts[0].push(cyl(frame,gold,x*1.23,.08,z*1.23,.17,.21,.10));
    }
    const ascent = new T.Group(); ascent.position.y = .94; frame.add(ascent);
    parts[2].push(cyl(ascent,steel,0,.39,0,.59,.72,.73,6),box(ascent,white,0,.79,0,.85,.19,.78));
    box(ascent,charcoal,-.24,.53,.61,.22,.16,.08).rotation.z = -.17;
    box(ascent,charcoal,.24,.53,.61,.22,.16,.08).rotation.z = .17;
    rod(ascent,steel,[.3,.78,-.22],[.67,1.4,-.28],.024);
    tracked.ascent = ascent;
  } else if (id === 'ingenuity') {
    box(frame,gold,0,.46,0,.45,.4,.4);
    box(frame,charcoal,0,.65,0,.50,.07,.44);
    for (const x of [-1,1]) for (const z of [-1,1]) {
      rod(frame,steel,[x*.19,.42,z*.18],[x*.47,.06,z*.45],.024);
      cyl(frame,charcoal,x*.47,.06,z*.45,.075,.09,.035);
    }
    parts[2].push(box(frame,charcoal,0,.24,.025,.14,.065,.13));
    cyl(frame,steel,0,.98,0,.038,.038,.67);
    tracked.rotors = [0,1].map((index) => {
      const rotor = new T.Group(); rotor.position.y = .91 + .17*index; rotor.rotation.y = Math.PI/2*index; frame.add(rotor);
      parts[0].push(box(rotor,charcoal,0,0,0,2.35,.036,.135));
      box(rotor,white,1.1,0,0,.14,.04,.14); box(rotor,white,-1.1,0,0,.14,.04,.14);
      return rotor;
    });
    parts[1].push(box(frame,solar,0,1.34,0,.64,.045,.37));
    for (let i=-2;i<=2;i++) box(frame,steel,i*.117,1.365,0,.008,.002,.34);
  } else {
    const lunar = id === 'lunar-rover';
    box(frame,lunar ? steel : gold,0,.53,0,1.65,.22,1.02);
    tracked.wheels = [];
    const wheelPositions = lunar ? [-.67,.67] : [-.75,0,.75];
    for (const x of wheelPositions) for (const z of [-1,1]) {
      const wheel = new T.Group(); wheel.position.set(x,.295,z*.67); frame.add(wheel);
      const tire = cyl(wheel,lunar ? mat('#7d8283',.42) : charcoal,0,0,0,.275,.275,.17);
      if (lunar) {
        const lattice = new T.WireframeGeometry(new T.CylinderGeometry(.281,.281,.177,40,5,true));
        const wires = new T.LineSegments(lattice,new T.LineBasicMaterial({color:'#cbd2d1',transparent:true,opacity:.68}));
        wires.rotation.x=Math.PI/2;
        wheel.add(wires);
      }
      tire.rotation.x = Math.PI/2;
      const hub = cyl(wheel,lunar ? steel : copper,0,0,z*.1,.123,.123,.036);
      hub.rotation.x = Math.PI/2;
      for (let i=0;i<(lunar ? 32 : 18);i++) {
        const angle = i / (lunar ? 32 : 18) * Math.PI * 2;
        const tread = box(wheel,lunar ? steel : charcoal,.274*Math.cos(angle),.274*Math.sin(angle),0,lunar ? .023 : .054,.019,.174);
        tread.rotation.z = angle;
      }
      if (lunar) parts[0].push(tire,hub);
      tracked.wheels.push(wheel);
      rod(frame,steel,[x,.52,z*.42],[x,.34,z*.61],.038);
    }
    if (lunar) {
      for (const z of [-.27,.27]) {
        parts[1].push(box(frame,white,-.25,.75,z,.41,.08,.32));
        parts[1].push(box(frame,white,-.47,1,z,.08,.44,.32));
      }
      rod(frame,steel,[.65,.6,.28],[.65,1.34,.28],.028);
      const dish = shape(frame,new T.SphereGeometry(.37,22,12,0,Math.PI*2,0,1.16),new T.MeshStandardMaterial({color:'#dfb45f',roughness:.5,side:T.DoubleSide}),.65,1.36,.28);
      dish.rotation.x = Math.PI * .72;
      parts[2].push(dish);
      box(frame,charcoal,.65,.85,-.32,.22,.23,.22);
      for (const z of [-.51,.51]) {
        rod(frame,steel,[-.83,.59,z],[.83,.59,z],.026);
        rod(frame,steel,[-.67,.59,z],[.62,.64,z],.017);
      }
      for(const z of [-.27,.27]) {
        rod(frame,steel,[-.53,.68,z-.16],[-.53,1.21,z-.16],.017);
        rod(frame,steel,[-.53,.68,z+.16],[-.53,1.21,z+.16],.017);
        for(let i=0;i<6;i++) box(frame,mat('#a8ab93'),-.427,.824+i*.057,z,.012,.023,.31);
      }
      rod(frame,steel,[.26,.66,.01],[.43,1.02,.01],.024);
      box(frame,charcoal,.45,1.045,.01,.12,.037,.075);
      box(frame,white,.84,.63,.0,.12,.13,.56);
      box(frame,steel,-.82,.63,0,.13,.14,.63);
    } else {
      for (const z of [-.63,.63]) {
        parts[2].push(box(frame,solar,-.3,.72,z,1.22,.047,.47));
        for(let i=0;i<8;i++) box(frame,steel,-.82+i*.151,.745,z,.008,.003,.44);
      }
      rod(frame,steel,[.49,.6,-.18],[.49,1.55,-.18],.045);
      parts[0].push(box(frame,steel,.49,1.56,-.18,.25,.18,.45));
      for(const z of [-.32,-.04]) box(frame,charcoal,.624,1.56,z,.035,.08,.08);
      const arm = new T.Group(); arm.position.set(.8,.56,.24); frame.add(arm);
      parts[1].push(rod(arm,steel,[0,0,0],[.48,-.18,.08],.055),rod(arm,steel,[.48,-.18,.08],[.63,-.37,.08],.048),box(arm,gold,.65,-.37,.08,.19,.1,.14));
      tracked.arm = arm;
    }
  }
  for (const group of parts) for (const part of group) part.material = part.material.clone();
  return {frame, parts, tracked};
}

export default function HardwareViewer({id, world, action, selectedPart, asset, onFallback}) {
  const mount = useRef(null);
  const sceneState = useRef(null);
  const lastAction = useRef(action);
  const [status, setStatus] = useState(asset ? 'loading' : 'ready');
  const adjustView = (command) => {
    const current = sceneState.current;
    if (!current) return;
    const {camera,controls} = current;
    if (command === 'reset') { controls.reset(); current.frame.rotation.y = 0; }
    else {
      const offset = camera.position.clone().sub(controls.target);
      const orbit = new T.Spherical().setFromVector3(offset);
      if (command === 'left') orbit.theta -= Math.PI / 12;
      if (command === 'right') orbit.theta += Math.PI / 12;
      if (command === 'in') orbit.radius = Math.max(controls.minDistance, orbit.radius * .85);
      if (command === 'out') orbit.radius = Math.min(controls.maxDistance, orbit.radius * 1.18);
      camera.position.copy(controls.target).add(new T.Vector3().setFromSpherical(orbit));
      controls.update();
    }
    current.render();
  };
  useEffect(() => {
    const container = mount.current;
    const scene = new T.Scene();
    const isMars = world === 'Mars';
    const surface = world === 'Moon' || ['opportunity','ingenuity','viking1','viking2','insight'].includes(id);
    scene.background = new T.Color(getComputedStyle(mount.current).getPropertyValue('--surface-deep').trim() || '#101421');
    let renderer;
    try {
      renderer = new T.WebGLRenderer({antialias: true});
    } catch {
      setStatus('webgl');
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);
    renderer.domElement.tabIndex = 0;
    renderer.domElement.setAttribute('role','img');
    renderer.domElement.setAttribute('aria-label','Interactive spacecraft model. Drag to orbit; use left and right arrow keys to rotate, plus and minus to zoom, or the controls below.');
    const keyboard = event => {
      const command = {ArrowLeft:'left',ArrowRight:'right','+':'in','=':'in','-':'out',Home:'reset'}[event.key];
      if (command) {event.preventDefault();adjustView(command);}
    };
    renderer.domElement.addEventListener('keydown', keyboard);
    const camera = new T.PerspectiveCamera(37,1,.1,65);
    camera.position.set(3.8,2.6,4.5);
    const controls = new OrbitControls(camera,renderer.domElement);
    controls.target.set(0,.65,0);
    controls.enablePan = false;
    controls.minDistance = 2.8;
    controls.maxDistance = 8;
    controls.maxPolarAngle = Math.PI * .49;
    controls.update();
    controls.saveState();
    const sun = new T.DirectionalLight('#fff0db',3.1);
    sun.position.set(-3,6,4); sun.castShadow = true;
    sun.shadow.mapSize.set(1024,1024);
    sun.shadow.bias = -.001;
    scene.add(sun,new T.HemisphereLight('#e9e6ff','#645448',2.35));
    if (surface) {
    const floor = cyl(scene,mat(isMars ? '#9d624b' : '#777c9a'),0,-.12,0,2.35,2.38,.2,72);
    floor.castShadow = false;
    const rockMat = mat(isMars ? '#884d38' : '#6a6f87');
    for(let i=0;i<27;i++) {
      const angle = i * 2.39996, radius = 1.52 + (i % 8) * .107;
      const pebble = shape(scene,new T.DodecahedronGeometry(.035+i%4*.011),rockMat,Math.cos(angle)*radius,.015,Math.sin(angle)*radius);
      pebble.scale.y = .45;
      pebble.rotation.y = i;
    }
    }
    const assembled = asset ? {frame:new T.Group(),parts:[[],[],[]],tracked:{}} : model(id);
    scene.add(assembled.frame);
    const draco = asset ? new DRACOLoader().setDecoderPath('/draco/').setWorkerLimit(1) : null;
    let alive = true;
    const loadingTimeout = asset ? setTimeout(() => { if (alive) setStatus('failed'); }, 25000) : null;
    function dispose(root) {
      const resources = new Set();
      root.traverse(node => {
        if (node.geometry) resources.add(node.geometry);
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        for (const material of materials) {
          if (!material) continue;
          resources.add(material);
          for (const value of Object.values(material)) if (value?.isTexture) resources.add(value);
        }
      });
      for (const resource of resources) resource.dispose();
    }
    if (draco) {
      new GLTFLoader().setDRACOLoader(draco).load('/models/' + asset + '.glb', (gltf) => {
        clearTimeout(loadingTimeout);
        if (!alive) { dispose(gltf.scene); return; }
        const original = gltf.scene;
        const bounds = new T.Box3().setFromObject(original);
        const size = bounds.getSize(new T.Vector3());
        const center = bounds.getCenter(new T.Vector3());
        const scale = 2.6 / Math.max(size.x,size.y,size.z);
        const fit = new T.Group();
        fit.scale.setScalar(scale);
        original.position.set(-center.x,surface ? -bounds.min.y : -center.y + .65 / scale,-center.z);
        fit.add(original);
        if (asset === 'ingenuity') {
          assembled.tracked.rotors = [original.getObjectByName('rotors_01'),original.getObjectByName('rotors_02')].filter(Boolean);
          assembled.tracked.rotorBases = assembled.tracked.rotors.map(rotor => rotor.rotation.y);
        }
        original.traverse(node => {
          if (node.isMesh) { node.castShadow = true; node.receiveShadow = true; }
        });
        assembled.frame.add(fit);
        setStatus('ready');
        render();
      }, undefined, () => { clearTimeout(loadingTimeout); if (alive) setStatus('failed'); });
    }
    const render = () => renderer.render(scene,camera);
    controls.addEventListener('change',render);
    const resize = () => {
      const {clientWidth,clientHeight} = container;
      if (!clientWidth || !clientHeight) return;
      renderer.setSize(clientWidth,clientHeight);
      camera.aspect = clientWidth/clientHeight;
      camera.updateProjectionMatrix();
      render();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    sceneState.current = {...assembled,render,camera,controls,motion:null};
    resize();
    return () => {
      alive = false;
      clearTimeout(loadingTimeout);
      sceneState.current?.motion?.cancel();
      sceneState.current = null;
      observer.disconnect();
      controls.dispose();
      dispose(scene);
      draco?.dispose();
      renderer.dispose();
      renderer.domElement.removeEventListener('keydown', keyboard);
      renderer.domElement.remove();
    };
  }, [id,world,asset]);

  useEffect(() => {
    const current = sceneState.current;
    if (!current) return;
    current.parts.forEach((items,i) => items.forEach(item => item.material.emissive.set(i === selectedPart ? '#63390d' : '#000000')));
    current.render();
  }, [id,selectedPart]);

  useEffect(() => {
    const current = sceneState.current;
    if (!current || status !== 'ready' || action === lastAction.current) return;
    lastAction.current = action;
    current.motion?.cancel();
    const phase = {value:0};
    const show = (value) => {
      const lift = Math.sin(Math.PI*value);
      const {rotors,rotorBases,wheels} = current.tracked;
      if (!wheels && !rotors) current.frame.rotation.y = value * Math.PI * 2;
      if (rotors) {
        current.frame.position.y = lift * .64;
        rotors.forEach((rotor,i) => {rotor.rotation.y = rotorBases[i] + (i ? -1 : 1)*value*Math.PI*14;});
      }
      if (wheels) wheels.forEach(wheel => {wheel.rotation.z = -value*Math.PI*4;});
      current.render();
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      current.pose = !current.pose;
      show(current.pose ? .36 : 0);
      return;
    }
    current.motion = animate(phase,{value:1,duration:1600,ease:'linear',onUpdate:() => show(phase.value)});
  }, [action,status]);

  return <div className="model" ref={mount} data-model-status={status}>
    {status === 'ready' && <><p className="model-help">Drag to orbit · scroll to zoom</p><div className="model-controls" aria-label="3D camera controls">
      <button aria-label="Rotate model left" onClick={()=>adjustView('left')}>←</button><button aria-label="Rotate model right" onClick={()=>adjustView('right')}>→</button>
      <button aria-label="Zoom in" onClick={()=>adjustView('in')}>+</button><button aria-label="Zoom out" onClick={()=>adjustView('out')}>−</button><button onClick={()=>adjustView('reset')}>Reset view</button>
    </div></>}
    {status !== 'ready' && <div className="loading"><div>
      <div role="status">{status === 'loading' ? 'Loading NASA’s 3D model…' : status === 'webgl' ? '3D is unavailable on this device. You can still view the archive image.' : 'The 3D model could not be loaded. You can still view the archive image.'}</div>
      {status !== 'loading' && <div><button className="primary compact" onClick={onFallback}>Open archive image</button></div>}
    </div></div>}
  </div>;
}

