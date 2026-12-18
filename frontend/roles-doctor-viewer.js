import * as THREE from "./three-local/three.module.js";
import { GLTFLoader } from "./three-local/GLTFLoader.js";

// Two independently rotatable, locally hosted clinical characters.
export function mountDoctor(host) {
  const canvas = host.querySelector("canvas");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let renderer, observer, frame=0, disposed=false, drag=null, lastInput=performance.now();
  let target=0, yaw=0;
  const scene=new THREE.Scene(), people=new THREE.Group();
  const camera=new THREE.PerspectiveCamera(34,1,.1,40);
  camera.position.set(0,.05,4.3); camera.lookAt(0,0,0);
  scene.add(people);
  function cleanup() {
    if(disposed)return;
    disposed=true; cancelAnimationFrame(frame); observer?.disconnect();
    for(const [name,fn] of listeners) canvas.removeEventListener(name,fn);
    scene.traverse(o=>{
      o.geometry?.dispose();
      if(o.material) for(const m of Array.isArray(o.material)?o.material:[o.material]){
        for(const v of Object.values(m))if(v?.isTexture)v.dispose();
        m.dispose();
      }
    });
    renderer?.dispose(); host.classList.remove("doctor-model-ready");
  }
  function down(e){drag={x:e.clientX,yaw:target};canvas.setPointerCapture(e.pointerId);lastInput=performance.now()}
  function move(e){if(drag){target=drag.yaw+(e.clientX-drag.x)*.012;lastInput=performance.now()}}
  function up(){drag=null;lastInput=performance.now()}
  function key(e){
    if(!["ArrowLeft","ArrowRight","Home"].includes(e.key))return;
    e.preventDefault();target=e.key==="Home"?0:target+(e.key==="ArrowRight"?.2:-.2);lastInput=performance.now();
  }
  const listeners=[["pointerdown",down],["pointermove",move],["pointerup",up],["pointercancel",up],["keydown",key]];
  try{
    renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
  }catch{return cleanup}
  scene.add(new THREE.HemisphereLight(0xe3efff,0x8495ba,2.2));
  function light(color,intensity,x,y,z){
    const l=new THREE.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l);
  }
  light(0xffffff,2.6,2,4,4);light(0x65c9ff,1.8,-3,2,-2);light(0xb49cff,1.3,3,1,-2);
  const platform=new THREE.Group();
  const base=new THREE.Mesh(new THREE.CylinderGeometry(1.03,1.08,.055,80),
    new THREE.MeshStandardMaterial({color:0x31528c,metalness:.5,roughness:.3}));
  base.scale.z=.55;platform.add(base);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.012,12,96),
    new THREE.MeshStandardMaterial({color:0x6cdbff,emissive:0x318ecd,emissiveIntensity:1.4}));
  ring.rotation.x=Math.PI/2;ring.scale.y=.55;ring.position.y=.03;platform.add(ring);
  platform.position.y=-1.18;scene.add(platform);
  function resize(){
    const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
    renderer.setSize(w,h,false);camera.aspect=w/h;
    camera.position.z=Math.max(4.3,2.35/(2*Math.tan(17*Math.PI/180)*camera.aspect));
    camera.updateProjectionMatrix();
  }
  observer=new ResizeObserver(resize);observer.observe(canvas);resize();
  const loader=new GLTFLoader();
  Promise.all(["roles-cartoon-doctor.glb","roles-female-doctor.glb"].map(name=>
    loader.loadAsync("/assets/"+name))).then(models=>{
    if(disposed)return;
    models.forEach((gltf,i)=>{
      const figure=gltf.scene, box=new THREE.Box3().setFromObject(figure);
      const size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
      figure.position.sub(center);
      const normalized=new THREE.Group();normalized.add(figure);
      normalized.scale.setScalar(2.23/Math.max(size.y,.001));
      const person=new THREE.Group();person.add(normalized);
      person.position.set(i===0?-.54:.54,-.02,0);
      people.add(person);
    });
    host.classList.add("doctor-model-ready");
  }).catch(()=>host.classList.remove("doctor-model-ready"));
  for(const [name,fn] of listeners)canvas.addEventListener(name,fn);
  function tick(now){
    if(disposed||!host.isConnected){cleanup();return}
    const idle=!reduced.matches&&!drag&&now-lastInput>2500;
    const angle=target+(idle?Math.sin(now/2200)*.12:0);
    yaw=reduced.matches?angle:yaw+(angle-yaw)*.12;
    people.children.forEach((p,i)=>{p.rotation.y=yaw+(i===0?.12:-.12)});
    renderer.render(scene,camera);frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
  return cleanup;
}
