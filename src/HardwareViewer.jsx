import React, {useEffect, useRef, useState} from 'react';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {animate} from 'animejs';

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
  if (id === 'eagle') {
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
      const tire = cyl(wheel,charcoal,0,0,0,.275,.275,.17);
      tire.rotation.x = Math.PI/2;
      const hub = cyl(wheel,lunar ? steel : copper,0,0,z*.1,.123,.123,.036);
      hub.rotation.x = Math.PI/2;
      for (let i=0;i<18;i++) {
        const angle = i / 18 * Math.PI * 2;
        const tread = box(wheel,lunar ? steel : charcoal,.257*Math.cos(angle),.257*Math.sin(angle),0,.054,.05,.174);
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

export default function HardwareViewer({id, world, action, selectedPart}) {
  const mount = useRef(null);
  const sceneState = useRef(null);
  const lastAction = useRef(action);
  const [error, setError] = useState(false);
  useEffect(() => {
    const container = mount.current;
    const scene = new T.Scene();
    const isMars = world === 'Mars';
    scene.background = new T.Color(isMars ? '#362522' : '#292c3e');
    let renderer;
    try {
      renderer = new T.WebGLRenderer({antialias: true});
    } catch {
      setError(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputColorSpace = T.SRGBColorSpace;
    container.appendChild(renderer.domElement);
    renderer.domElement.setAttribute('aria-hidden','true');
    const camera = new T.PerspectiveCamera(37,1,.1,65);
    camera.position.set(3.8,2.6,4.5);
    const controls = new OrbitControls(camera,renderer.domElement);
    controls.target.set(0,.65,0);
    controls.enablePan = false;
    controls.minDistance = 2.8;
    controls.maxDistance = 8;
    controls.maxPolarAngle = Math.PI * .49;
    controls.update();
    const sun = new T.DirectionalLight('#fff0db',3.1);
    sun.position.set(-3,6,4); sun.castShadow = true;
    sun.shadow.mapSize.set(1024,1024);
    sun.shadow.bias = -.001;
    scene.add(sun,new T.HemisphereLight('#e9e6ff','#645448',2.35));
    const floor = cyl(scene,mat(isMars ? '#9d624b' : '#777c9a'),0,-.12,0,2.35,2.38,.2,72);
    floor.castShadow = false;
    const rockMat = mat(isMars ? '#884d38' : '#6a6f87');
    for(let i=0;i<27;i++) {
      const angle = i * 2.39996, radius = 1.52 + (i % 8) * .107;
      const pebble = shape(scene,new T.DodecahedronGeometry(.035+i%4*.011),rockMat,Math.cos(angle)*radius,.015,Math.sin(angle)*radius);
      pebble.scale.y = .45;
      pebble.rotation.y = i;
    }
    const assembled = model(id);
    scene.add(assembled.frame);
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
    sceneState.current = {...assembled,render,motion:null};
    resize();
    return () => {
      sceneState.current.motion?.cancel();
      sceneState.current = null;
      observer.disconnect();
      controls.dispose();
      const materials = new Set();
      scene.traverse(node => {
        node.geometry?.dispose();
        if(node.material) materials.add(node.material);
      });
      for (const material of materials) material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [id,world]);

  useEffect(() => {
    const current = sceneState.current;
    if (!current) return;
    current.parts.forEach((items,i) => items.forEach(item => item.material.emissive.set(i === selectedPart ? '#63390d' : '#000000')));
    current.render();
  }, [id,selectedPart]);

  useEffect(() => {
    const current = sceneState.current;
    if (!current || action === lastAction.current) return;
    lastAction.current = action;
    current.motion?.cancel();
    const phase = {value:0};
    const show = (value) => {
      const lift = Math.sin(Math.PI*value);
      const {ascent,rotors,wheels,arm} = current.tracked;
      if (ascent) ascent.position.y = .94 + lift * 1.06;
      if (rotors) {
        current.frame.position.y = lift * .64;
        rotors.forEach((rotor,i) => {rotor.rotation.y = i * Math.PI/2 + (i ? -1 : 1)*value*Math.PI*14;});
      }
      if (wheels && !arm) wheels.forEach(wheel => {wheel.rotation.z = -value*Math.PI*4;});
      if (arm) arm.rotation.y = lift * -.8;
      current.render();
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      current.pose = !current.pose;
      show(current.pose ? .36 : 0);
      return;
    }
    current.motion = animate(phase,{value:1,duration:1600,ease:'linear',onUpdate:() => show(phase.value)});
  }, [action]);

  return <div className="model" ref={mount}>{error && <p className="loading">3D needs WebGL. Open the archive image or read the hardware descriptions below.</p>}</div>;
}

