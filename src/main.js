import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const stage=document.querySelector('#stage'), loading=document.querySelector('#loading'), errorBox=document.querySelector('#error');
const qualityLabel=document.querySelector('#quality'), info=document.querySelector('#info'), infoTitle=document.querySelector('#infoTitle'), infoText=document.querySelector('#infoText');
const mobile=/iPhone|iPod|Android/i.test(navigator.userAgent);
let quality=mobile?'LOW':'BALANCED', autoOrbit=false, inspectMode=false;
try {
 const scene=new THREE.Scene(); scene.background=new THREE.Color(0x03050a); scene.fog=new THREE.FogExp2(0x03050a,.012);
 const camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,150); camera.position.set(3.6,2,6.2);
 const renderer=new THREE.WebGLRenderer({antialias:!mobile,powerPreference:'high-performance',stencil:false});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.35:1.8)); renderer.setSize(innerWidth,innerHeight);
 renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.18; stage.appendChild(renderer.domElement);
 const controls=new OrbitControls(camera,renderer.domElement); controls.enableDamping=true; controls.dampingFactor=.055; controls.minDistance=2.7; controls.maxDistance=12; controls.rotateSpeed=.55; controls.zoomSpeed=.7; controls.panSpeed=.55;
 scene.add(new THREE.HemisphereLight(0x9eafc4,0x202630,1.55));
 const key=new THREE.DirectionalLight(0xdce8f5,2.5); key.position.set(4,5,6); scene.add(key);
 const rim=new THREE.DirectionalLight(0x7897ba,1.4); rim.position.set(-5,-1,-4); scene.add(rim);
 const fill=new THREE.PointLight(0x7d8fa5,18,18); fill.position.set(-4,2,4); scene.add(fill);
 const station=new THREE.Group(); scene.add(station); const R=2.05;
 const hull=new THREE.MeshStandardMaterial({color:0x777d83,roughness:.88,metalness:.38});
 const plateMat=new THREE.MeshStandardMaterial({color:0x969a9d,roughness:.82,metalness:.32});
 const dark=new THREE.MeshStandardMaterial({color:0x252b31,roughness:.95,metalness:.25});
 const edge=new THREE.MeshStandardMaterial({color:0x555d65,roughness:.75,metalness:.55});
 const sphere=new THREE.Mesh(new THREE.SphereGeometry(R,mobile?48:72,mobile?32:48),hull); station.add(sphere);

 // Superlaser assembly is mounted to the sphere's upper-front surface.
 const laser=new THREE.Group(); const laserNormal=new THREE.Vector3(0,.205,1).normalize();
 laser.position.copy(laserNormal.clone().multiplyScalar(R+.012));
 laser.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),laserNormal); station.add(laser);
 const dish=new THREE.Mesh(new THREE.CircleGeometry(.64,48),dark); dish.position.z=.012; laser.add(dish);
 const rimMesh=new THREE.Mesh(new THREE.TorusGeometry(.66,.055,8,64),edge); rimMesh.position.z=.035; laser.add(rimMesh);
 for(let i=0;i<5;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.13+i*.105,.013,6,40),i%2?plateMat:edge);ring.position.z=.045+i*.003;laser.add(ring);}
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(.075,.11,.12,16),plateMat);hub.rotation.x=Math.PI/2;hub.position.z=.07;laser.add(hub);
 const spokes=mobile?16:28;
 for(let i=0;i<spokes;i++){const a=i/spokes*Math.PI*2;const beam=new THREE.Mesh(new THREE.BoxGeometry(.018,.46,.025),edge);beam.position.set(Math.cos(a)*.37,Math.sin(a)*.37,.05);beam.rotation.z=a;laser.add(beam);}

 // Equatorial structural trench.
 const trench=new THREE.Group(); station.add(trench);
 const band=new THREE.Mesh(new THREE.TorusGeometry(R*.999,.075,8,128),dark);band.rotation.x=Math.PI/2;trench.add(band);
 const rail=new THREE.Mesh(new THREE.TorusGeometry(R*.999,.022,6,128),edge);rail.rotation.x=Math.PI/2;rail.position.y=.07;trench.add(rail);
 const count=mobile?64:112, segment=new THREE.InstancedMesh(new THREE.BoxGeometry(.09,.055,.09),plateMat,count), dummy=new THREE.Object3D();
 for(let i=0;i<count;i++){const a=i/count*Math.PI*2;dummy.position.set(Math.cos(a)*R,0,Math.sin(a)*R);dummy.rotation.set(0,-a,0);dummy.updateMatrix();segment.setMatrixAt(i,dummy.matrix);} trench.add(segment);

 // Efficient instanced hull plating distributed across a Fibonacci sphere.
 const panelCount=mobile?760:1700, plates=new THREE.InstancedMesh(new THREE.BoxGeometry(.075,.018,.052),plateMat,panelCount);
 let made=0;const golden=Math.PI*(3-Math.sqrt(5));
 for(let i=0;i<panelCount*1.8&&made<panelCount;i++){
  const y=1-2*i/(panelCount*1.8-1), rr=Math.sqrt(1-y*y), a=golden*i, x=Math.cos(a)*rr, z=Math.sin(a)*rr;
  const p=new THREE.Vector3(x,y,z);
  if(Math.abs(y)<.065||p.distanceTo(laserNormal)<.34)continue;
  const n=p.clone().normalize(), tangent=new THREE.Vector3(0,1,0).cross(n);
  if(tangent.length()<.01)tangent.set(1,0,0); tangent.normalize();
  const bitangent=n.clone().cross(tangent).normalize();
  const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(tangent,n,bitangent));
  dummy.position.copy(p.multiplyScalar(R+.009)); dummy.quaternion.copy(q); dummy.scale.set(.72+(i%5)*.09,1,.75+(i%3)*.12); dummy.updateMatrix(); plates.setMatrixAt(made++,dummy.matrix);
 }
 plates.count=made; station.add(plates);
 const towerCount=mobile?30:64, towers=new THREE.InstancedMesh(new THREE.CylinderGeometry(.018,.035,.13,6),edge,towerCount);
 for(let i=0;i<towerCount;i++){const y=1-2*(i+.5)/towerCount, rr=Math.sqrt(1-y*y), a=i*2.39996, n=new THREE.Vector3(Math.cos(a)*rr,y,Math.sin(a)*rr).normalize();dummy.position.copy(n.clone().multiplyScalar(R+.035));dummy.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),n);dummy.updateMatrix();towers.setMatrixAt(i,dummy.matrix);} station.add(towers);

 const starN=mobile?380:900, positions=new Float32Array(starN*3);
 for(let i=0;i<starN;i++){const v=new THREE.Vector3(Math.random()*2-1,Math.random()*2-1,Math.random()*2-1).normalize().multiplyScalar(28+Math.random()*28);positions.set([v.x,v.y,v.z],i*3);}
 const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));scene.add(new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xcbd8e8,size:.075,sizeAttenuation:true})));

 function showInfo(title,description){infoTitle.textContent=title;infoText.textContent=description;info.classList.add('show');}
 function setView(which){
  laser.visible=which==='laser'||which==='all'; trench.visible=which==='trench'||which==='all'; plates.visible=which==='all'; towers.visible=which==='all';
  if(which==='laser'){showInfo('Superlaser dish','A recessed-looking dish assembly with concentric focusing rings, radial support members and a central emitter. Procedural visual study; not a dimensionally verified production asset.');}
  else if(which==='trench'){showInfo('Equatorial trench','A circumferential dark structural band, perimeter rails and repeated armor segments wrap around the station.');}
  else{showInfo('Surface architecture','Instanced armor plates and communication towers cover the spherical hull while keeping mobile draw calls manageable.');}
 }
 function focusLaser(){const target=laser.position.clone();camera.position.set(1.1,1.0,5.1);controls.target.copy(target);controls.update();}
 document.querySelector('#laser').addEventListener('click',()=>{setView('laser');focusLaser();});
 document.querySelector('#trench').addEventListener('click',()=>setView('trench'));
 document.querySelector('#orbit').addEventListener('click',e=>{autoOrbit=!autoOrbit;e.currentTarget.classList.toggle('active',autoOrbit);});
 document.querySelector('#reset').addEventListener('click',()=>{camera.position.set(3.6,2,6.2);controls.target.set(0,0,0);controls.update();setView('all');});
 document.querySelector('#inspect').addEventListener('click',e=>{inspectMode=!inspectMode;e.currentTarget.classList.toggle('active',inspectMode);setView('all');});
 document.querySelector('#qualityBtn').addEventListener('click',e=>{quality=quality==='LOW'?'BALANCED':quality==='BALANCED'?'HIGH':'LOW';qualityLabel.textContent='MOBILE · '+quality;renderer.setPixelRatio(Math.min(devicePixelRatio||1,quality==='LOW'?1:quality==='BALANCED'?1.5:1.8));e.currentTarget.textContent='Quality: '+quality;});
 document.querySelector('#closeInfo').addEventListener('click',()=>info.classList.remove('show'));
 const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
 renderer.domElement.addEventListener('pointerup',e=>{
  if(!inspectMode)return;const rect=renderer.domElement.getBoundingClientRect();
  pointer.x=(e.clientX-rect.left)/rect.width*2-1;pointer.y=-(e.clientY-rect.top)/rect.height*2+1;
  raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects([laser,trench,plates,towers],true);
  if(hits.length){let obj=hits[0].object;while(obj.parent&&obj.parent!==station)obj=obj.parent;setView(obj===laser?'laser':obj===trench?'trench':'all');}
 });
 function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio||1,quality==='LOW'?1:quality==='BALANCED'?1.5:1.8));}
 addEventListener('resize',resize);
 let last=0;function animate(t){requestAnimationFrame(animate);const dt=Math.min((t-last)/1000,.05);last=t;if(autoOrbit)station.rotation.y+=dt*.12;controls.update();renderer.render(scene,camera);}
 requestAnimationFrame(animate);qualityLabel.textContent='MOBILE · '+quality;loading.classList.add('done');
} catch(err) { loading.classList.add('done'); errorBox.style.display='block'; errorBox.textContent='3D viewport could not initialize: '+err.message+'. Try reloading in Safari with WebGL enabled.'; console.error(err); }
