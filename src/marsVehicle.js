import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// All static detail is merged by material so the extra hardware stays cheap on phones.
export function buildMarsVehicle(scene){
  const root=new T.Group(),body=new T.Group();root.add(body);scene.add(root);
  const material=(color,metalness=0,roughness=.6)=>new T.MeshStandardMaterial({color,metalness,roughness});
  const ceramic=material('#d1d4cf',.25,.42),dark=material('#252c32',.6,.5),steel=material('#89969a',.8,.28),foil=material('#b99650',.7,.46),copper=material('#9f5944',.7,.45),orange=material('#ad492c',.35,.6),glass=material('#122f42',.75,.17);
  function mesh(p,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;}
  const box=(p,m,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z);
  function rod(p,a,b,r,m){const delta=b.clone().sub(a),o=mesh(p,new T.CylinderGeometry(r,r,delta.length(),8),m);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return o;}
  function ring(p,r,t,y,m,x=0,z=0){const o=mesh(p,new T.TorusGeometry(r,t,6,32),m,x,y,z);o.rotation.x=Math.PI/2;return o;}
  function batch(parent){const groups=new Map();for(const o of [...parent.children]){if(!o.isMesh||o.userData.dynamic)continue;o.updateMatrix();const g=o.geometry.clone().applyMatrix4(o.matrix);if(!groups.has(o.material))groups.set(o.material,[]);groups.get(o.material).push(g);o.geometry.dispose();parent.remove(o);}for(const [m,gs] of groups){const merged=mergeGeometries(gs,false);gs.forEach(g=>g.dispose());mesh(parent,merged,m);}}
  // Faceted pressure cabin, heat shield, avionics bay and a clear forward window.
  mesh(body,new T.CylinderGeometry(.72,.91,1.65,12),ceramic,0,.37,0);
  mesh(body,new T.CylinderGeometry(.31,.72,.65,12),ceramic,0,1.52,0);
  mesh(body,new T.SphereGeometry(.31,16,8,0,Math.PI*2,0,Math.PI/2),ceramic,0,1.845,0);
  mesh(body,new T.CylinderGeometry(.94,1.02,.2,24),dark,0,-.52,0);
  for(const y of [-.4,.48,1.17])ring(body,y>1?.74:.86,.025,y,steel);
  box(body,dark,0,.76,-.723,1.08,.49,.09);box(body,glass,0,.77,-.78,.91,.33,.05);
  for(const x of [-.49,0,.49])box(body,steel,x,.77,-.82,.025,.39,.025);
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;rod(body,new T.Vector3(Math.sin(a)*.89,-.35,Math.cos(a)*.89),new T.Vector3(Math.sin(a)*.73,1.13,Math.cos(a)*.73),.012,steel);for(const y of [-.32,.4,1.1])mesh(body,new T.SphereGeometry(.027,6,4),dark,Math.sin(a)*(.86-(y+.3)*.07),y,Math.cos(a)*(.86-(y+.3)*.07));}
  // Rear radiator panels make the direction of travel easy to recognize.
  for(const x of [-.4,.4]){box(body,dark,x,.35,.87,.58,.88,.065);for(let i=0;i<8;i++)box(body,steel,x,-.02+i*.1,.92,.52,.017,.025);}
  const label=document.createElement('canvas');label.width=512;label.height=256;const ctx=label.getContext('2d');ctx.fillStyle='#ccd0cb';ctx.fillRect(0,0,512,256);ctx.fillStyle='#24313a';ctx.font='bold 90px sans-serif';ctx.textAlign='center';ctx.fillText('ARES 01',256,115);ctx.fillStyle='#a63f28';ctx.fillRect(20,153,472,12);ctx.font='30px sans-serif';ctx.fillText('MARS RESEARCH • ↑ FWD',256,219);
  const badge=mesh(body,new T.PlaneGeometry(.85,.42),new T.MeshStandardMaterial({map:new T.CanvasTexture(label),roughness:.7}),0,-.05,-.91);badge.rotation.y=Math.PI;
  rod(body,new T.Vector3(.35,1.55,.1),new T.Vector3(.35,2.35,.1),.018,steel);mesh(body,new T.SphereGeometry(.05,8,6),copper,.35,2.36,.1);
  const plumes=[],legs=[],jets=[];
  const plumeMat=new T.MeshBasicMaterial({color:'#a5ceff',transparent:true,opacity:.32,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
  const coreMat=new T.MeshBasicMaterial({color:'#f2e8ff',transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending});
  for(const x of [-1,1])for(const z of [-1,1]){
    const px=x*.86,pz=z*.77;
    // Four independent booster pods: tank, retaining straps, feed lines and bell nozzle.
    mesh(body,new T.CapsuleGeometry(.26,.92,5,16),foil,px,.22,pz);
    for(const y of [-.12,.52])ring(body,.27,.025,y,steel,px,pz);
    box(body,orange,px,.7,pz,.21,.09,.3);
    rod(body,new T.Vector3(px,.8,pz),new T.Vector3(px*1.18,-.5,pz),.025,copper);
    rod(body,new T.Vector3(px*1.18,-.5,pz),new T.Vector3(px,-.68,pz),.025,copper);
    rod(body,new T.Vector3(px*.7,.36,pz*.7),new T.Vector3(px,.36,pz),.07,steel);
    mesh(body,new T.CylinderGeometry(.13,.2,.22,16),steel,px,-.51,pz);
    const profile=[[.12,0],[.11,-.09],[.14,-.22],[.23,-.38],[.29,-.48]].map(([r,y])=>new T.Vector2(r,y));
    mesh(body,new T.LatheGeometry(profile,24),new T.MeshStandardMaterial({color:'#47505a',metalness:.8,roughness:.35,side:T.DoubleSide}),px,-.57,pz);
    for(let j=0;j<6;j++)ring(body,.13+j*.027,.012,-.68-j*.065,copper,px,pz);
    ring(body,.29,.025,-1.05,steel,px,pz);
    const plume=new T.Group();plume.position.set(px,-1.06,pz);body.add(plume);
    // Wide at the exit, tapering down to a point. The old cone pointed the wrong way.
    const outer=mesh(plume,new T.CylinderGeometry(.24,.035,1.7,16,1,true),plumeMat,0,-.85,0);outer.castShadow=false;
    const core=mesh(plume,new T.CylinderGeometry(.13,.015,1.1,12,1,true),coreMat,0,-.55,0);core.castShadow=false;
    for(let j=0;j<4;j++){const diamond=mesh(plume,new T.OctahedronGeometry(.08-j*.012),coreMat,0,-.25-j*.27,0);diamond.scale.y=1.7;diamond.castShadow=false;}
    plumes.push(plume);
    const leg=new T.Group();root.add(leg);
    rod(leg,new T.Vector3(x*.62,-.25,z*.57),new T.Vector3(x*1.25,-1.4,z*1.25),.055,steel);
    rod(leg,new T.Vector3(x*.63,-.33,z*.58),new T.Vector3(x*.98,-1.02,z*.97),.085,dark);
    rod(leg,new T.Vector3(x*.82,-.6,z*.2),new T.Vector3(x*1.22,-1.34,z*1.22),.027,copper);
    mesh(leg,new T.SphereGeometry(.1,10,6),steel,x*.63,-.32,z*.58);
    mesh(leg,new T.CylinderGeometry(.24,.32,.11,12),dark,x*1.25,-1.49,z*1.25);
    for(let j=0;j<3;j++)box(leg,steel,x*1.25,-1.42,z*1.25+(j-1)*.11,.42,.016,.025);
    batch(leg);legs.push({leg,x,z});
  }
  // Small reaction-control jets fire opposite the requested horizontal acceleration.
  for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const pivot=new T.Group();pivot.position.set(x*.94,.85,z*.94);pivot.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),new T.Vector3(x,0,z));body.add(pivot);
    mesh(pivot,new T.CylinderGeometry(.065,.11,.16,12),dark,0,-.08,0);
    const jet=mesh(pivot,new T.CylinderGeometry(.075,0,.55,10,1,true),coreMat,0,-.42,0);jet.castShadow=false;jets.push({jet,x,z});
  }
  batch(body);
  return {root,body,legs,update(s,heightAt){
    root.position.set(s.x,s.y,s.z);root.rotation.y=-s.yaw;body.rotation.set(s.pitch,0,s.roll);body.position.y=-s.compression;
    for(const {leg,x,z} of legs){const fx=s.x+x*1.25*Math.cos(s.yaw)-z*1.25*Math.sin(s.yaw),fz=s.z+x*1.25*Math.sin(s.yaw)+z*1.25*Math.cos(s.yaw);leg.position.y=s.grounded?heightAt(fx,fz)-(s.y-1.55):0;leg.rotation.set(s.grounded?0:s.pitch,0,s.grounded?0:s.roll);}
    plumes.forEach((p,i)=>{p.visible=s.verticalThrust>.02&&!s.crashed;p.scale.y=.35+s.verticalThrust*(1.7+.08*Math.sin(s.elapsed*65+i));});
    jets.forEach(({jet,x,z})=>{const intensity=Math.max(0,-s.localAx*x-s.localAz*z);jet.visible=intensity>.15&&!s.crashed;jet.scale.y=Math.min(1.4,intensity*.3);});
  }};
}
