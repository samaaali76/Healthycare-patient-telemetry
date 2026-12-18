/* Data Exploration's illustrative, interactive medical hologram. */
class ExplorationHologram extends HTMLElement {
  connectedCallback() {
    this.active=true;
    this.start().catch(()=>{ /* Keep the reference illustration as fallback. */ });
  }
  disconnectedCallback() { this.active=false; this.disposeScene?.(); }
  async start() {
    const THREE=await import("./three-local/three.module.js");
    const {GLTFLoader}=await import("./three-local/GLTFLoader.js");
    if(!this.active)return;
    const canvas=this.querySelector("canvas");
    const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.localClippingEnabled=true;
    const scene=new THREE.Scene(), group=new THREE.Group(); scene.add(group);
    const camera=new THREE.PerspectiveCamera(34,1,.1,50);
    camera.position.set(0,.30,7.8); camera.lookAt(0,-.03,0);
    scene.add(new THREE.HemisphereLight(0xc7eaff,0x4268ad,2.4));
    const light=new THREE.DirectionalLight(0x7ce7ff,3);
    light.position.set(2,4,3);scene.add(light);
    const rim=new THREE.PointLight(0x697dff,18);rim.position.set(-2,1,-1);scene.add(rim);
    const basic=(color,opacity=1)=>new THREE.MeshStandardMaterial({
      color,emissive:color,emissiveIntensity:.35,transparent:opacity<1,opacity,
      side:THREE.DoubleSide,roughness:.28,metalness:.28
    });
    function mesh(geometry,material,parent=group){
      const o=new THREE.Mesh(geometry,material);parent.add(o);return o;
    }
    function ring(radius,tube,y,color,scaleZ=1){
      const o=mesh(new THREE.TorusGeometry(radius,tube,12,100),basic(color));
      o.rotation.x=Math.PI/2;o.scale.y=scaleZ;o.position.y=y;return o;
    }
    const platform=mesh(new THREE.CylinderGeometry(1.05,1.09,.055,96),basic(0x3956a2));
    platform.position.y=-1.62;platform.scale.z=.58;
    ring(1.03,.012,-1.58,0x7adfff,.58);
    // Compact clinical analytics panels frame the anatomical model.
    function panelTexture(kind){
      const c=document.createElement("canvas");c.width=384;c.height=260;
      const ctx=c.getContext("2d");
      const grad=ctx.createLinearGradient(0,0,384,260);
      grad.addColorStop(0,"#16477d");grad.addColorStop(1,"#102651");
      ctx.fillStyle=grad;ctx.fillRect(0,0,384,260);
      ctx.strokeStyle="#64bbec25";ctx.lineWidth=1;
      for(let x=0;x<384;x+=24){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,260);ctx.stroke()}
      for(let y=0;y<260;y+=24){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(384,y);ctx.stroke()}
      ctx.strokeStyle="#74e4ff";ctx.lineWidth=4;ctx.lineJoin="round";
      if(kind===0){
        ctx.beginPath();ctx.moveTo(20,113);ctx.lineTo(87,113);ctx.lineTo(105,98);
        ctx.lineTo(119,125);ctx.lineTo(138,54);ctx.lineTo(156,154);
        ctx.lineTo(173,97);ctx.lineTo(191,113);ctx.lineTo(360,113);ctx.stroke();
        for(let j=0;j<3;j++){
          ctx.beginPath();for(let x=22;x<363;x+=3){
            const y=170+j*25+7*Math.sin(x/17+j);x===22?ctx.moveTo(x,y):ctx.lineTo(x,y)
          }ctx.stroke()
        }
      } else if(kind===1){
        [45,79,63,112,98,146,170].forEach((h,i)=>{
          ctx.fillStyle=i%2?"#56b9ff":"#70ddff";ctx.fillRect(28+i*47,225-h,25,h)
        });
        ctx.beginPath();ctx.moveTo(30,160);
        [[75,130],[120,143],[165,89],[210,102],[255,68],[300,48],[350,27]].forEach(p=>ctx.lineTo(...p));ctx.stroke();
      }else{
        ctx.lineWidth=24;["#58d8ff","#5088ff","#ae80ff"].forEach((col,i)=>{
          ctx.strokeStyle=col;ctx.beginPath();ctx.arc(117,130,72,i*2.09+.05,(i+1)*2.09);ctx.stroke()
        });
        ctx.fillStyle="#70baff";for(let i=0;i<5;i++)ctx.fillRect(222,67+i*30,125-i*12,7)
      }
      const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return tex;
    }
    function panel(x,y,z,w,h,kind,angle){
      const p=new THREE.Group();group.add(p);p.position.set(x,y,z);p.rotation.y=angle;
      mesh(new THREE.BoxGeometry(w+.035,h+.035,.045),basic(0x459dd9),p);
      const face=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:panelTexture(kind)}),p);
      face.position.z=.026;
    }
    panel(-1.02,.47,-.28,.9,.66,0,.22);
    panel(1.01,.76,-.32,.82,.58,1,-.22);
    panel(1.01,.02,-.28,.82,.54,2,-.22);
    for(const y of [-.35,.10,.56]){
      const o=ring(.77,.006,y,0x6bdcff,.52);o.rotation.z=.06;
    }
    const heartMaterial=new THREE.MeshPhysicalMaterial({
      color:0xee82ff,emissive:0xaa2cff,emissiveIntensity:1.7,
      transparent:true,opacity:.88,roughness:.22,metalness:.12
    });
    const humanMaterial=new THREE.MeshPhysicalMaterial({
      color:0x56bbff,emissive:0x1769dd,emissiveIntensity:.55,
      transparent:true,opacity:.48,roughness:.2,metalness:.14,
      side:THREE.DoubleSide,depthWrite:false
    });
    new GLTFLoader().load("/assets/human-anatomy.glb",gltf=>{
      if(!this.active)return;
      const figure=gltf.scene;
      const box=new THREE.Box3().setFromObject(figure);
      const size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3());
      figure.position.sub(center);
      const scaled=new THREE.Group();scaled.add(figure);
      scaled.scale.setScalar(3.15/Math.max(size.y,.001));
      scaled.position.y=-.02;
      scaled.traverse(o=>{
        if(!o.isMesh)return;
        const name=(o.name+" "+(o.material?.name||"")).toLowerCase();
        if(/heart|cardiac/.test(name)){
          o.material=heartMaterial;o.renderOrder=4;
        }else if(/lung|pulmon/.test(name)){
          o.material=new THREE.MeshPhysicalMaterial({
            color:0x7dcbff,emissive:0x286fc0,emissiveIntensity:.6,
            transparent:true,opacity:.62,roughness:.32,side:THREE.DoubleSide
          });o.renderOrder=3;
        }else{
          o.material=humanMaterial;o.renderOrder=2;
        }
      });
      group.add(scaled);
      this.classList.add("hologram-ready");
    },undefined,()=>this.classList.remove("hologram-ready"));
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let target=0,yaw=0,drag=null,frame=0;
    const down=e=>{drag={x:e.clientX,yaw:target};canvas.setPointerCapture(e.pointerId)};
    const move=e=>{if(drag)target=THREE.MathUtils.clamp(drag.yaw+(e.clientX-drag.x)*.008,-.7,.7)};
    const up=()=>{drag=null};
    const key=e=>{
      if(!["ArrowLeft","ArrowRight","Home"].includes(e.key))return;
      e.preventDefault();target=e.key==="Home"?0:THREE.MathUtils.clamp(target+(e.key==="ArrowRight"?.12:-.12),-.7,.7);
    };
    canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);
    canvas.addEventListener("pointerup",up);canvas.addEventListener("pointercancel",up);canvas.addEventListener("keydown",key);
    const resize=()=>{
      const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
      renderer.setSize(w,h,false);camera.aspect=w/h;
      camera.position.z=Math.max(7.5,4.4/(2*Math.tan(17*Math.PI/180)*camera.aspect));
      camera.updateProjectionMatrix();
    };
    const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
    const tick=now=>{
      if(!this.active)return;
      yaw=reduced.matches?target:yaw+(target-yaw)*.1;
      group.rotation.y=yaw+(reduced.matches?0:Math.sin(now/2600)*.035);
      renderer.render(scene,camera);frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    this.disposeScene=()=>{
      cancelAnimationFrame(frame);observer.disconnect();
      canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointermove",move);
      canvas.removeEventListener("pointerup",up);canvas.removeEventListener("pointercancel",up);canvas.removeEventListener("keydown",key);
      scene.traverse(o=>{
        o.geometry?.dispose();
        if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material]){m.map?.dispose();m.dispose()}
      });
      humanMaterial.dispose();renderer.dispose();this.classList.remove("hologram-ready");
    };
  }
}
customElements.define("exploration-hologram",ExplorationHologram);
