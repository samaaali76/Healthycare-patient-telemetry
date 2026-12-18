/* Local WebGL viewer for the NBDA glTF emblem. */
(() => {
  let dialog, canvas, gl, program, meshes = [], frame = 0, loaded = false, yaw = -.16, pitch = .06, distance = 5.1;
  let dragging = null;
  const arabic = () => document.documentElement.lang === "ar";
  function labels() {
    return arabic() ? {title:"نموذج شعار NBDA ثلاثي الأبعاد", hint:"اسحبي لتدوير النموذج واستخدمي أزرار التكبير.", close:"إغلاق", reset:"إعادة ضبط", download:"تنزيل النموذج", fallback:"تعذر عرض 3D في هذا المتصفح."} : {title:"NBDA 3D emblem", hint:"Drag to rotate the model or use the zoom controls.", close:"Close", reset:"Reset", download:"Download model", fallback:"3D viewing is unavailable in this browser."};
  }
  function shader(type, source) {
    const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
    return s;
  }
  function initialize() {
    gl = canvas.getContext("webgl2", {alpha:true, antialias:true});
    if (!gl) throw Error("WebGL 2 unavailable");
    const vertex = shader(gl.VERTEX_SHADER, `#version 300 es
      in vec3 aPosition; in vec3 aNormal;
      uniform mat4 uModel; uniform mat4 uProjection; uniform float uDistance;
      out vec3 vNormal; out vec3 vPosition;
      void main(){vec4 p=uModel*vec4(aPosition,1.0);vNormal=mat3(uModel)*aNormal;vPosition=p.xyz;gl_Position=uProjection*vec4(p.xy,p.z-uDistance,1.0);}`);
    const fragment = shader(gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float; in vec3 vNormal; in vec3 vPosition; uniform vec4 uColor; uniform float uMetal; out vec4 outColor;
      void main(){vec3 n=normalize(vNormal);if(!gl_FrontFacing)n=-n;
      vec3 l=normalize(vec3(-.7,1.1,1.6));vec3 fill=normalize(vec3(1.,.3,.7));
      float d=max(dot(n,l),0.);float f=max(dot(n,fill),0.);
      vec3 eye=normalize(vec3(0.,0.,5.)-vPosition);float spec=pow(max(dot(n,normalize(l+eye)),0.),mix(28.,95.,uMetal));
      vec3 c=uColor.rgb*(.30+.60*d+.24*f)+vec3(1.)*spec*(.25+.65*uMetal);
      outColor=vec4(pow(max(c,vec3(0.)),vec3(1./2.2)),1.);}`);
    program = gl.createProgram(); gl.attachShader(program,vertex); gl.attachShader(program,fragment); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error("Shader link failed");
    gl.useProgram(program); gl.enable(gl.DEPTH_TEST); gl.clearColor(0,0,0,0);
  }
  async function load() {
    if (loaded) return;
    if (!gl) initialize();
    const response = await fetch("/assets/nbda-medical-logo.glb");
    if (!response.ok) throw Error("Model unavailable");
    const data = await response.arrayBuffer(), view = new DataView(data);
    if (view.getUint32(0,true)!==0x46546c67) throw Error("Invalid model");
    const jsonSize=view.getUint32(12,true), json=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,jsonSize)));
    const binaryStart=20+jsonSize+8;
    function buffer(accessorIndex, target, ArrayType) {
      const a=json.accessors[accessorIndex], b=json.bufferViews[a.bufferView];
      const count=a.count*(a.type==="VEC3"?3:1), offset=binaryStart+(b.byteOffset||0)+(a.byteOffset||0);
      const handle=gl.createBuffer(); gl.bindBuffer(target,handle); gl.bufferData(target,new ArrayType(data,offset,count),gl.STATIC_DRAW); return handle;
    }
    meshes=json.meshes.flatMap(mesh=>mesh.primitives.map(p=>({position:buffer(p.attributes.POSITION,gl.ARRAY_BUFFER,Float32Array),normal:buffer(p.attributes.NORMAL,gl.ARRAY_BUFFER,Float32Array),indices:buffer(p.indices,gl.ELEMENT_ARRAY_BUFFER,Uint32Array),count:json.accessors[p.indices].count,color:json.materials[p.material].pbrMetallicRoughness.baseColorFactor,metal:json.materials[p.material].pbrMetallicRoughness.metallicFactor})));
    loaded=true;
  }
  function draw() {
    if (!dialog?.open || !loaded) return;
    const dpr=Math.min(devicePixelRatio||1,2), w=Math.max(1,Math.round(canvas.clientWidth*dpr)), h=Math.max(1,Math.round(canvas.clientHeight*dpr));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
    const model=new Float32Array([cy,0,-sy,0,sy*sx,cx,cy*sx,0,sy*cx,-sx,cy*cx,0,0,0,0,1]);
    const f=1/Math.tan(Math.PI/8), aspect=w/h, near=.1, far=100;
    const projection=new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0]);
    gl.uniformMatrix4fv(gl.getUniformLocation(program,"uModel"),false,model);gl.uniformMatrix4fv(gl.getUniformLocation(program,"uProjection"),false,projection);gl.uniform1f(gl.getUniformLocation(program,"uDistance"),distance);
    const pos=gl.getAttribLocation(program,"aPosition"),norm=gl.getAttribLocation(program,"aNormal");
    for(const m of meshes){gl.bindBuffer(gl.ARRAY_BUFFER,m.position);gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,m.normal);gl.enableVertexAttribArray(norm);gl.vertexAttribPointer(norm,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.indices);gl.uniform4fv(gl.getUniformLocation(program,"uColor"),m.color);gl.uniform1f(gl.getUniformLocation(program,"uMetal"),m.metal);gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0)}
  }
  function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
  async function open() {
    const t=labels();
    if(!dialog){dialog=document.createElement("dialog");dialog.className="medical-logo-dialog";document.body.append(dialog)}
    dialog.innerHTML=`<header><div><h2>${t.title}</h2><p>${t.hint}</p></div><button type="button" data-logo-close>${t.close}</button></header><div class="medical-logo-stage"><canvas tabindex="0" aria-label="${t.title}"></canvas><div hidden data-logo-fallback><img src="/assets/nbda-medical-logo-preview.png" alt="${t.title}"><p>${t.fallback}</p></div></div><footer><button type="button" data-logo-zoom="out" aria-label="Zoom out">−</button><button type="button" data-logo-zoom="in" aria-label="Zoom in">+</button><button type="button" data-logo-reset>${t.reset}</button><a href="/assets/nbda-medical-logo.glb" download>${t.download}</a></footer>`;
    canvas=dialog.querySelector("canvas");dialog.showModal();
    canvas.addEventListener("pointerdown",e=>{dragging=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)});
    canvas.addEventListener("pointermove",e=>{if(!dragging)return;yaw+=(e.clientX-dragging[0])*.012;pitch=Math.max(-1.2,Math.min(1.2,pitch+(e.clientY-dragging[1])*.012));dragging=[e.clientX,e.clientY];schedule()});
    canvas.addEventListener("pointerup",()=>dragging=null);canvas.addEventListener("pointercancel",()=>dragging=null);
    canvas.addEventListener("keydown",e=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;e.preventDefault();yaw+=e.key==="ArrowLeft"?-.15:e.key==="ArrowRight"?.15:0;pitch=Math.max(-1.2,Math.min(1.2,pitch+(e.key==="ArrowUp"?-.15:e.key==="ArrowDown"?.15:0)));schedule()});
    try{await load();schedule()}catch{gl=null;loaded=false;canvas.hidden=true;dialog.querySelector("[data-logo-fallback]").hidden=false}
  }
  document.addEventListener("click",e=>{
    const b=e.target.closest("[data-open-logo-model],[data-logo-close],[data-logo-zoom],[data-logo-reset]");if(!b)return;
    if(b.hasAttribute("data-open-logo-model")){open();return}
    if(b.hasAttribute("data-logo-close")){dialog.close();return}
    if(b.hasAttribute("data-logo-reset")){yaw=-.16;pitch=.06;distance=5.1}
    if(b.dataset.logoZoom)distance=Math.max(3.4,Math.min(9,distance+(b.dataset.logoZoom==="in"?-.45:.45)));
    schedule();
  });
  window.addEventListener("resize",schedule);
})();
