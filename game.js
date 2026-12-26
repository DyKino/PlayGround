import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const host=document.getElementById('game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x6f9cad); scene.fog=new THREE.FogExp2(0x83a8b5,.00048);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,5000);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=.95; host.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xbfe6ff,0x27351f,2));
const sun=new THREE.DirectionalLight(0xffe7b5,3); sun.position.set(-300,500,-200); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=sun.shadow.camera.bottom=-700; sun.shadow.camera.right=sun.shadow.camera.top=700; scene.add(sun);

// World: an ocean with a broad archipelago.
const ocean=new THREE.Mesh(new THREE.PlaneGeometry(7000,7000,1,1),new THREE.MeshStandardMaterial({color:0x246b80,roughness:.28,metalness:.15})); ocean.rotation.x=-Math.PI/2;ocean.position.y=-12;scene.add(ocean);
const islands=[]; const rng=(s=>{let t=s;return()=>{t=(t*1664525+1013904223)>>>0;return t/4294967296}})(814);
function island(x,z,r,h=18){const g=new THREE.Group();const geo=new THREE.SphereGeometry(r,32,14);geo.scale(1,.12,.78);const mat=new THREE.MeshStandardMaterial({color:0x55754a,roughness:.9});const m=new THREE.Mesh(geo,mat);m.position.y=h-r*.12;m.castShadow=m.receiveShadow=true;g.add(m);const shore=new THREE.Mesh(new THREE.CylinderGeometry(r*1.02,r*1.12,3,32),new THREE.MeshStandardMaterial({color:0xd1bd86,roughness:1}));shore.position.y=-1;g.add(shore);g.position.set(x,h,z);scene.add(g);islands.push(g);}
island(-520,-420,210,2); island(520,-470,260,4); island(40,390,330,8); island(-650,430,180,3); island(720,200,150,5); island(-180,-620,130,2); island(850,-150,120,2);

// Grid of 200 refuel locations (mostly subtle lights and a few visible depots).
const depots=[];
const depotGeo=new THREE.BoxGeometry(16,5,16), depotMat=new THREE.MeshStandardMaterial({color:0xe9ece8,roughness:.5});
for(let i=0;i<200;i++){
  let x=((i*137)%1300)-650, z=((i*293)%1300)-650; if(rng()<.18)x+=rng()*80;
  if(i%5===0){const d=new THREE.Mesh(depotGeo,depotMat);d.position.set(x,-8,z);d.castShadow=true;scene.add(d);const beacon=new THREE.Mesh(new THREE.CylinderGeometry(1,1,12,8),new THREE.MeshStandardMaterial({color:0xffbd3e,emissive:0xff8a00,emissiveIntensity:.8}));beacon.position.set(x,2,z);scene.add(beacon);depots.push(d)}
}

// Aircraft: a recognizable relief transport plane.
const plane=new THREE.Group();
const bodyMat=new THREE.MeshStandardMaterial({color:0xe8ece8,roughness:.38,metalness:.2});
const body=new THREE.Mesh(new THREE.CapsuleGeometry(16,70,8,16),bodyMat);body.rotation.z=Math.PI/2;body.scale.set(.7,1,1);body.castShadow=true;plane.add(body);
const nose=new THREE.Mesh(new THREE.SphereGeometry(16,20,10),new THREE.MeshStandardMaterial({color:0x9fb8c1,metalness:.5,roughness:.22}));nose.position.x=44;nose.scale.set(1,.72,.72);plane.add(nose);
const wing=new THREE.Mesh(new THREE.BoxGeometry(70,3,150),bodyMat);wing.position.x=-8;wing.castShadow=true;plane.add(wing);
const tail=new THREE.Mesh(new THREE.BoxGeometry(45,3,45),bodyMat);tail.position.x=-55;plane.add(tail);
const fin=new THREE.Mesh(new THREE.BoxGeometry(3,30,38),bodyMat);fin.position.set(-48,15,0);plane.add(fin);
for(const z of [-75,75]){const engine=new THREE.Mesh(new THREE.CapsuleGeometry(7,18,5,10),new THREE.MeshStandardMaterial({color:0x263842,metalness:.6}));engine.rotation.z=Math.PI/2;engine.position.set(5,-8,z);plane.add(engine)}
plane.position.set(-520,120,-420);scene.add(plane);

// Supply and delivery markers.
const colors={food:0xffc54a,medicine:0x61d8ff,water:0xa9dd8b};
const markers=[];
function marker(type,x,z,delivery=false){const g=new THREE.Group();const col=colors[type]||0xffbd3e;const base=new THREE.Mesh(new THREE.CylinderGeometry(delivery?28:18,delivery?28:18,3,18),new THREE.MeshStandardMaterial({color:delivery?0x16475a:col,emissive:col,emissiveIntensity:delivery?.45:.15}));g.add(base);const ring=new THREE.Mesh(new THREE.TorusGeometry(delivery?34:24,1.4,8,32),new THREE.MeshBasicMaterial({color:col}));ring.rotation.x=Math.PI/2;ring.position.y=5;g.add(ring);g.position.set(x,-7,z);g.userData={type,delivery,active:true};scene.add(g);markers.push(g);return g}
const home=marker('food',-520,-420,false);home.userData.active=false;
marker('food',-650,430,true); marker('medicine',520,-470,true); marker('water',40,390,true);
marker('food',-520,-420,false); marker('medicine',-180,-620,false); marker('water',850,-150,false); marker('food',720,200,false);

// Clouds.
for(let i=0;i<36;i++){const g=new THREE.Group();for(let j=0;j<3;j++){const c=new THREE.Mesh(new THREE.SphereGeometry(28+rng()*24,10,7),new THREE.MeshLambertMaterial({color:0xeaf3f4,transparent:true,opacity:.55}));c.position.set(j*32+rng()*20,rng()*12,rng()*20);g.add(c)}g.position.set((rng()*2-1)*1300,220+rng()*240,(rng()*2-1)*1300);scene.add(g)}

let keys={}, started=false, fuel=100, cargo=[], deliveries=0, speed=240, pitch=0, yaw=-.35;
plane.position.set(-520,150,-420);
function useMarker(){const p=plane.position;let nearest=null,dist=999;for(const m of markers){if(!m.userData.active)continue;const d=m.position.distanceTo(p);if(d<dist&&d<90){nearest=m;dist=d}}if(!nearest)return; if(nearest.userData.delivery){if(cargo.length>0){cargo=[];deliveries++;nearest.userData.active=false;showPrompt('DELIVERY COMPLETE',false);updateHUD()} }else{if(cargo.length<6){cargo.push(nearest.userData.type);nearest.userData.active=false;showPrompt(nearest.userData.type.toUpperCase()+' LOADED',false);updateHUD()}}}
window.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE')useMarker();if(e.code==='Escape')document.exitPointerLock?.()});window.addEventListener('keyup',e=>keys[e.code]=false);
renderer.domElement.addEventListener('click',()=>{if(started&&matchMedia('(pointer:fine)').matches)renderer.domElement.requestPointerLock?.()});document.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.002;pitch=Math.max(-.55,Math.min(.55,pitch-e.movementY*.0018))}});

const prompt=document.getElementById('prompt');
let promptTimer;
function showPrompt(text,on=true){promptText.textContent=text;prompt.classList.toggle('show',on);clearTimeout(promptTimer);if(!on)promptTimer=setTimeout(()=>prompt.classList.remove('show'),1400)}
function updateHUD(){fuelEl.textContent=Math.max(0,Math.ceil(fuel));cargoCount.textContent=cargo.length+' / 6';cargoItems.innerHTML=cargo.map(t=>'<i>'+({food:'F',medicine:'+',water:'W'}[t])+'</i>').join('');missionProgress.style.width=Math.min(100,deliveries/3*100)+'%';missionText.textContent='Deliver relief to 3 outposts · '+deliveries+' / 3';}
const fuelEl=document.getElementById('fuel'),cargoCount=document.getElementById('cargoCount'),cargoItems=document.getElementById('cargoItems'),missionProgress=document.getElementById('missionProgress'),missionText=document.getElementById('missionText'),promptText=document.getElementById('promptText');
updateHUD();

document.getElementById('start').onclick=()=>{document.getElementById('intro').classList.add('hidden');started=true;renderer.domElement.requestPointerLock?.()};

// Touch steering.
let touchX=0,touchY=0;
const stick=document.getElementById('stick');stick.addEventListener('pointerdown',e=>{stick.setPointerCapture(e.pointerId)});stick.addEventListener('pointermove',e=>{if(!stick.hasPointerCapture(e.pointerId))return;const r=stick.getBoundingRect?.()||stick.getBoundingClientRect();touchX=(e.clientX-r.left-r.width/2)/(r.width/2);touchY=(e.clientY-r.top-r.height/2)/(r.height/2)});stick.addEventListener('pointerup',()=>{touchX=touchY=0});document.getElementById('touchAction').onclick=useMarker;

const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.033);let turn=0;let elev=0;if(started&&fuel>0){turn=(keys.KeyA||keys.ArrowLeft?-1:0)+(keys.KeyD||keys.ArrowRight?1:0)+touchX;elev=(keys.KeyW||keys.ArrowUp?-1:0)+(keys.KeyS||keys.ArrowDown?1:0)+touchY;yaw-=turn*dt*.55;pitch=Math.max(-.45,Math.min(.42,pitch-elev*dt*.32));}
  const forward=new THREE.Vector3(Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.sin(yaw)*Math.cos(pitch));
  if(started&&fuel>0){plane.position.addScaledVector(forward,speed*dt*.72);plane.position.y=Math.max(35,plane.position.y);fuel-=dt*.38;if(plane.position.x<-1350||plane.position.x>1350||plane.position.z<-1350||plane.position.z>1350){plane.position.x=Math.max(-1250,Math.min(1250,plane.position.x));plane.position.z=Math.max(-1250,Math.min(1250,plane.position.z))}}
  plane.rotation.set(pitch,-yaw,turn*-0.28||0);speed+=( (keys.ShiftLeft?290:240)-speed)*dt*.8;
  const camTarget=plane.position.clone().add(forward.clone().multiplyScalar(-180)).add(new THREE.Vector3(0,72,0));camera.position.lerp(camTarget,1-Math.pow(.02,dt));camera.lookAt(plane.position.clone().add(forward.clone().multiplyScalar(150)).add(new THREE.Vector3(0,20,0)));
  markers.forEach(m=>{if(m.userData.active){m.rotation.y+=dt*.8;m.children[1].scale.setScalar(1+Math.sin(clock.elapsedTime*3)*.08)}});
  for(const d of depots){if(d.position.distanceTo(plane.position)<100&&started){if(keys.KeyE){} if(fuel<100&&d.position.distanceTo(plane.position)<70){fuel=Math.min(100,fuel+dt*18)}}}
  let nearest=null,nearestD=90;if(started)for(const m of markers){if(!m.userData.active)continue;const d=m.position.distanceTo(plane.position);if(d<nearestD){nearestD=d;nearest=m}}if(nearest)showPrompt((nearest.userData.delivery?'DELIVER RELIEF':'COLLECT '+nearest.userData.type.toUpperCase()),true);else prompt.classList.remove('show');
  document.getElementById('speed').textContent=Math.round(speed);document.getElementById('altitude').textContent=Math.round(Math.max(35,plane.position.y)*12).toLocaleString()+' M';fuelEl.textContent=Math.max(0,Math.ceil(fuel));
  renderer.render(scene,camera);
}
animate();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
