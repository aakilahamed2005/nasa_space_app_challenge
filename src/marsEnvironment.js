import * as T from 'three';
import {groundSample,terrainHeight,terrainNoise} from './marsPhysics';

export function buildMarsEnvironment(scene,renderer){
  // Fine regolith and pitted bedrock grain, generated locally (no remote textures).
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(512,512);let seed=813;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let z=0;z<512;z++)for(let x=0;x<512;x++){const n=terrainNoise(x/42,z/42),grit=random(),i=(z*512+x)*4,value=150+n*65+grit*40-(grit<.04?75:0);pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=value;pixels.data[i+3]=255;}
  ctx.putImageData(pixels,0,0);const grain=new T.CanvasTexture(canvas);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(75,75);grain.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const geometry=new T.BufferGeometry(),positions=[],colors=[],uvs=[],indices=[],color=new T.Color(),segments=300;
  function tint(x,y,z){const n=terrainNoise(x*.035,z*.035),basalt=terrainNoise(x*.009+7,z*.009+13),strata=.5+.5*Math.sin(y*3.4+terrainNoise(x*.018,z*.018)*2);color.setHSL(.026,basalt>.7?.32:.62,.22+n*.045+strata*.018);return color;}
  for(let j=0;j<=segments;j++)for(let i=0;i<=segments;i++){const x=i*2-300,z=j*2-300,y=groundSample(x,z);positions.push(x,y,z);uvs.push(i/segments,j/segments);tint(x,y,z);colors.push(color.r,color.g,color.b);}
  for(let j=0;j<segments;j++)for(let i=0;i<segments;i++){const a=j*(segments+1)+i,b=a+1,c=a+segments+1,d=c+1;indices.push(a,c,b,b,c,d);}
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();
  const terrainMat=new T.MeshStandardMaterial({vertexColors:true,map:grain,bumpMap:grain,bumpScale:.12,roughness:1});const terrain=new T.Mesh(geometry,terrainMat);terrain.receiveShadow=true;scene.add(terrain);
  // A continuous, broken impact-basin rim replaces the evenly spaced desert mesas.
  const rimPos=[],rimColors=[],rimUV=[],rimIndices=[],rings=[300,350,410,485,650,1000],sides=220;
  for(let j=0;j<rings.length;j++)for(let i=0;i<=sides;i++){
    const a=i/sides*Math.PI*2,r=rings[j],x=Math.sin(a)*r,z=Math.cos(a)*r;
    const peak=35+terrainNoise(Math.sin(a)*4+11,Math.cos(a)*4+8)*95+Math.sin(a*11)**2*18;
    const profile=[0,.32,1,.77,.33,.1][j],y=groundSample(x,z)+peak*profile;
    rimPos.push(x,y,z);rimUV.push(x/600+.5,z/600+.5);tint(x,y,z);color.multiplyScalar(.84+(Math.sin(y*1.2)*.5+.5)*.16);rimColors.push(color.r,color.g,color.b);
  }
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<sides;i++){const a=j*(sides+1)+i,b=a+1,c=a+sides+1,d=c+1;rimIndices.push(a,b,c,b,d,c);}
  const rimGeo=new T.BufferGeometry();rimGeo.setAttribute('position',new T.Float32BufferAttribute(rimPos,3));rimGeo.setAttribute('color',new T.Float32BufferAttribute(rimColors,3));rimGeo.setAttribute('uv',new T.Float32BufferAttribute(rimUV,2));rimGeo.setIndex(rimIndices);rimGeo.computeVertexNormals();const rim=new T.Mesh(rimGeo,new T.MeshStandardMaterial({vertexColors:true,map:grain,roughness:1,side:T.DoubleSide}));rim.receiveShadow=true;scene.add(rim);
  const sky=new T.Mesh(new T.SphereGeometry(1400,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{zenith:{value:new T.Color('#695660')},horizon:{value:new T.Color('#c29b86')}},vertexShader:'varying vec3 direction; void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform vec3 zenith;uniform vec3 horizon;varying vec3 direction;void main(){float h=pow(max(0.0,normalize(direction).y),0.45);gl_FragColor=vec4(mix(horizon,zenith,h),1.0);#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));sky.material.fragmentShader=sky.material.fragmentShader.replace(';#include',';\n#include');scene.add(sky);
  // Low relief regolith chips stay below the landing foot clearance.
  const chips=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:'#4e403a',roughness:1}),2600),dummy=new T.Object3D();
  for(let i=0;i<2600;i++){const x=(random()-.5)*550,z=(random()-.5)*550,scale=.025+random()*.09;dummy.position.set(x,terrainHeight(x,z),z);dummy.scale.set(scale,scale*.4,scale*1.6);dummy.rotation.y=random()*Math.PI;dummy.updateMatrix();chips.setMatrixAt(i,dummy.matrix);}scene.add(chips);
}
