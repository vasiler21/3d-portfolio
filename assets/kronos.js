import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const canvas=document.querySelector('#kronos'),scene=new THREE.Scene();scene.background=new THREE.Color('#0b0d0f');
const camera=new THREE.PerspectiveCamera(35,1,.1,100);camera.position.set(1.05,1.1,7.1);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;pmrem.dispose();
scene.add(new THREE.HemisphereLight(0xdcecff,0x111619,2));const key=new THREE.DirectionalLight(0xe7f5ff,3);key.position.set(-4,5,5);scene.add(key);const rimLight=new THREE.PointLight(0x75e1d0,18,9);rimLight.position.set(3,2,-3);scene.add(rimLight);
const root=new THREE.Group();root.position.x=.42;scene.add(root);const headphones=new THREE.Group();root.add(headphones);
const mats={shell:new THREE.MeshPhysicalMaterial({color:'#171a1c',metalness:.34,roughness:.25,clearcoat:1,clearcoatRoughness:.16}),metal:new THREE.MeshPhysicalMaterial({color:'#afb9bd',metalness:.88,roughness:.2,clearcoat:.7}),pad:new THREE.MeshPhysicalMaterial({color:'#101314',metalness:.08,roughness:.72}),led:new THREE.MeshStandardMaterial({color:'#9df8dc',emissive:'#39d9ae',emissiveIntensity:2.4,metalness:.45,roughness:.2})};
const sphere=(parent,mat,pos,scale,seg=48)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,seg,32),mat);m.position.set(...pos);m.scale.set(...scale);parent.add(m);return m};
const parts=[];
// The headband is a straight, symmetric arc whose ends align exactly with the cup pivots.
const archPts=[];for(let i=0;i<=64;i++){const x=-1.15+2.3*i/64;const y=-.35+1.6*Math.sqrt(Math.max(0,1-(x/1.15)**2));archPts.push(new THREE.Vector3(x,y,0))}
const arch=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPts),160,.09,16,false),mats.shell);headphones.add(arch);const innerPts=archPts.map(p=>new THREE.Vector3(p.x,p.y-.12,.015));headphones.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(innerPts),160,.045,12,false),mats.pad));
for(const s of [-1,1]){
 const pivot=new THREE.Group();pivot.position.set(s*1.15,-.35,0);headphones.add(pivot);
 // Yoke forks remain attached at the arc endpoint and cradle the floating ear cup.
 const fork=new THREE.Group();pivot.add(fork);parts.push({g:fork,x:s*.12,y:0,z:0});
 const forkPts=[new THREE.Vector3(0,.12,-.02),new THREE.Vector3(s*.07,-.12,.02),new THREE.Vector3(s*.12,-.3,.06)];fork.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(forkPts),40,.035,12),mats.metal));sphere(fork,mats.metal,[s*.12,-.3,.06],[.07,.09,.07]);
 // Separate radial layers for a readable exploded view.
 const cup=new THREE.Group();pivot.add(cup);parts.push({g:cup,x:s*.16,y:0,z:0});
 const body=sphere(cup,mats.shell,[s*.12,-.31,0],[.37,.48,.28]);body.rotation.z=-s*.1;
 const cover=new THREE.Group();cup.add(cover);parts.push({g:cover,x:s*.35,y:0,z:.02});
 sphere(cover,mats.shell,[s*.12,-.31,.235],[.34,.44,.085]);
 const bezel=new THREE.Mesh(new THREE.TorusGeometry(.32,.025,12,80),mats.metal);bezel.scale.set(1,1.28,1);bezel.position.set(s*.12,-.31,.305);cover.add(bezel);
 const ledGroup=new THREE.Group();cup.add(ledGroup);parts.push({g:ledGroup,x:s*.4,y:0,z:.05});
 const led=new THREE.Mesh(new THREE.TorusGeometry(.285,.018,12,80),mats.led);led.scale.set(1,1.28,1);led.position.set(s*.12,-.31,.34);ledGroup.add(led);
 const pad=new THREE.Group();cup.add(pad);parts.push({g:pad,x:s*.3,y:0,z:-.22});
 const cushion=sphere(pad,mats.pad,[s*.12,-.31,.27],[.32,.43,.18]);cushion.rotation.z=-s*.1;
 const inner=sphere(pad,mats.pad,[s*.12,-.31,.4],[.24,.34,.05]);inner.rotation.z=-s*.1;
 // Four metal fasteners around the cup face.
 for(let i=0;i<4;i++){const bolt=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.018,16),mats.metal);bolt.rotation.x=Math.PI/2;const a=i*Math.PI/2;bolt.position.set(s*.12+Math.cos(a)*.3,-.31+Math.sin(a)*.38,.33);cover.add(bolt)}
 const badge=new THREE.Mesh(new THREE.CircleGeometry(.12,40),new THREE.MeshStandardMaterial({color:'#111819',metalness:.7,roughness:.3}));badge.position.set(s*.12,-.31,.33);cover.add(badge);
}
const floor=new THREE.Mesh(new THREE.CircleGeometry(4,80),new THREE.MeshBasicMaterial({color:'#151a1d',transparent:true,opacity:.35}));floor.rotation.x=-Math.PI/2;floor.position.y=-1.48;scene.add(floor);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.target.set(.4,.05,0);controls.minDistance=4;controls.maxDistance=9;
let explode=0,explodeTarget=0;const views={hero:[1.05,1.1,7.1],side:[5.2,.7,0],detail:[1.7,.2,3.3],explode:[1.05,1.3,7.8]};document.querySelectorAll('.view').forEach(b=>b.onclick=()=>{document.querySelectorAll('.view').forEach(x=>x.classList.remove('active'));b.classList.add('active');explodeTarget=b.dataset.view==='explode'?1:0;camera.position.set(...views[b.dataset.view]);controls.target.set(.4,.05,0);controls.update()});
document.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{document.querySelectorAll('.chip').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.querySelector('#finish-name').textContent=b.textContent.trim().toUpperCase();const color=new THREE.Color(b.dataset.color);mats.shell.color.copy(color);mats.metal.color.copy(color).lerp(new THREE.Color('#e5f1f0'),.35)});
const modal=document.querySelector('#modal');document.querySelector('#preorder').onclick=()=>modal.classList.add('open');document.querySelector('.close').onclick=()=>modal.classList.remove('open');modal.onclick=e=>{if(e.target===modal)modal.classList.remove('open')};modal.querySelector('form').onsubmit=e=>{e.preventDefault();document.querySelector('#thanks').style.display='block'};
function resize(){const r=canvas.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix()}new ResizeObserver(resize).observe(canvas);resize();const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();headphones.rotation.y=Math.sin(t*.25)*.08;headphones.position.y=Math.sin(t*.65)*.035;explode+=(explodeTarget-explode)*.055;for(const p of parts){p.g.position.x+=(p.x*explode-p.g.position.x)*.08;p.g.position.y+=(p.y*explode-p.g.position.y)*.08;p.g.position.z+=(p.z*explode-p.g.position.z)*.08}controls.update();renderer.render(scene,camera)}animate();
