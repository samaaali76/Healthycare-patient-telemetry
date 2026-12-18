/* Procedural, local WebGL hologram for the home page. */
window.HomeHologram = (() => {
  const V=(x,y,z)=>[x,y,z], add=(a,b)=>a.map((v,i)=>v+b[i]),
    sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,k)=>a.map(v=>v*k),
    cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
    unit=a=>mul(a,1/(Math.hypot(...a)||1));

  function geometry(){
    const positions=[],normals=[],colors=[],triangles=[],lines=[];
    function surface(rows,columns,point,color,flip=false){
      const start=positions.length/3;
      for(let i=0;i<=rows;i++)for(let j=0;j<=columns;j++){
        const u=i/rows,v=j/columns, p=point(u,v);
        const du=sub(point(Math.min(1,u+.001),v),point(Math.max(0,u-.001),v));
        const dv=sub(point(u,(v+.001)%1),point(u,(v+.999)%1));
        positions.push(...p); normals.push(...unit(flip?cross(du,dv):cross(dv,du))); colors.push(...color);
      }
      for(let i=0;i<rows;i++)for(let j=0;j<columns;j++){
        const a=start+i*(columns+1)+j,b=a+columns+1;
        triangles.push(a,a+1,b,a+1,b+1,b);
        if(i%2===0)lines.push(a,a+1);
        if(j%2===0)lines.push(a,b);
      }
    }
    function oval(center,r,color,rows=16,cols=28){
      surface(rows,cols,(u,v)=>{
        const a=Math.PI*(.001+.998*u),b=2*Math.PI*v;
        return add(center,[r[0]*Math.sin(a)*Math.cos(b),r[1]*Math.cos(a),r[2]*Math.sin(a)*Math.sin(b)]);
      },color);
    }
    function loft(a,b,profile,color,cols=20){
      const axis=unit(sub(b,a)), side=unit(cross(axis,[0,0,1])), front=unit(cross(side,axis));
      surface(profile.length-1,cols,(u,v)=>{
        const t=u*(profile.length-1),i=Math.min(profile.length-2,Math.floor(t)),f=t-i;
        const r=profile[i]*(1-f)+profile[i+1]*f,theta=v*Math.PI*2;
        return add(add(a,mul(sub(b,a),u)),add(mul(side,r*Math.cos(theta)),mul(front,r*.82*Math.sin(theta))));
      },color,true);
    }
    function body(){
      const c=[.10,.72,1.0];
      // Torso cross sections run from hips to shoulders and neck.
      const sections=[[-.13,.23,.15],[.02,.30,.18],[.19,.24,.15],[.40,.24,.15],[.62,.34,.18],[.78,.39,.16],[.88,.28,.13],[.94,.12,.10]];
      surface(28,32,(u,v)=>{
        const t=u*(sections.length-1),i=Math.min(sections.length-2,Math.floor(t)),f=t-i;
        const s=sections[i].map((x,k)=>x*(1-f)+sections[i+1][k]*f),a=v*2*Math.PI;
        return [s[1]*Math.cos(a),s[0],s[2]*Math.sin(a)];
      },c,true);
      loft([0,.87,0],[0,1.07,0],[.11,.10,.095,.10],c);
      oval([0,1.26,.015],[.205,.265,.19],c,20,32);
      oval([0,1.23,.185],[.055,.075,.065],c,10,16);
      for(const s of [-1,1]){
        oval([s*.20,1.25,0],[.038,.071,.045],c,8,12);
        oval([s*.082,1.29,.166],[.055,.022,.025],c,8,16);
        oval([s*.34,.74,0],[.13,.15,.14],c);
        loft([s*.37,.72,0],[s*.57,.27,.015],[.11,.13,.12,.085,.075],c);
        oval([s*.57,.27,.015],[.085,.09,.085],c,10,16);
        loft([s*.57,.27,.015],[s*.67,-.10,.045],[.073,.095,.085,.065,.05],c);
        oval([s*.69,-.19,.05],[.068,.13,.047],c,12,16);
        for(let j=0;j<4;j++)loft([s*(.65+j*.028),-.24,.05],[s*(.66+j*.031),-.36+(j===3?.035:0),.05],[.015,.016,.013,.008],c,8);
        loft([s*.64,-.17,.07],[s*.61,-.26,.09],[.025,.023,.018,.01],c,10);
        oval([s*.15,-.12,0],[.16,.20,.155],c);
        loft([s*.16,-.15,0],[s*.18,-.77,.025],[.15,.16,.14,.105,.085],c,24);
        oval([s*.18,-.77,.025],[.09,.105,.095],c,12,18);
        loft([s*.18,-.77,.025],[s*.20,-1.38,0],[.082,.105,.105,.075,.055],c,24);
        oval([s*.20,-1.43,.095],[.075,.075,.17],c,12,20);
      }
    }
    function organs(){
      const lung=[.14,.62,1],heart=[1,.28,.43];
      for(const s of [-1,1]){
        oval([s*.135,.57,.075],[.104,.215,.09],lung,14,20);
        loft([s*.04,.76,.09],[s*.13,.59,.13],[.022,.025,.017,.012],lung,12);
      }
      oval([.035,.45,.145],[.082,.113,.076],heart,16,20);
      loft([.035,.50,.14],[.02,.67,.13],[.045,.039,.025],heart,12);
      oval([-.09,.29,.105],[.16,.075,.072],[.78,.28,.34],14,22);
      oval([.11,.28,.11],[.072,.09,.06],[.88,.37,.43],14,18);
      const gut=[1,.42,.48];
      for(let row=0;row<4;row++){
        const y=.15-row*.065, points=[];
        for(let i=0;i<=12;i++){
          const t=i/12;
          points.push([-.145+.29*t,y+.022*Math.sin(t*Math.PI*4),.125+.014*Math.sin(t*Math.PI*2)]);
        }
        for(let i=0;i<points.length-1;i++)loft(points[i],points[i+1],[.021,.022,.021],gut,8);
      }
    }
    return {positions,normals,colors,triangles,lines,body,organs};
  }
  function rings(){
    const p=[],c=[];
    function circle(y,r,color,segments=96){
      for(let i=0;i<segments;i++)for(const t of [i,i+1]){
        const a=t/segments*Math.PI*2;p.push(r*Math.cos(a),y,r*.68*Math.sin(a));c.push(...color);
      }
    }
    circle(-1.56,.73,[.12,.82,1]);circle(-1.59,.82,[.08,.48,.78]);
    circle(-1.62,.66,[.09,.53,.8]);circle(-.4,.49,[.11,.63,.9]);
    circle(.75,.50,[.10,.56,.85]);circle(-1.55,.54,[.26,.92,1]);
    return {positions:p,colors:c};
  }
  async function loadHumanMesh(){
    const response=await fetch("/assets/human-anatomy.glb");
    if(!response.ok)throw Error("Human model unavailable");
    const data=await response.arrayBuffer(),view=new DataView(data);
    if(view.getUint32(0,true)!==0x46546c67)throw Error("Invalid model");
    const size=view.getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,size)));
    const start=20+size+8,primitive=doc.meshes[0].primitives[0];
    function read(index){
      const a=doc.accessors[index],b=doc.bufferViews[a.bufferView],count=a.count*(a.type==="VEC3"?3:a.type==="VEC2"?2:1);
      const Type=a.componentType===5126?Float32Array:a.componentType===5125?Uint32Array:Uint16Array;
      return Array.from(new Type(data,start+(b.byteOffset||0)+(a.byteOffset||0),count));
    }
    const positions=read(primitive.attributes.POSITION),normals=read(primitive.attributes.NORMAL);
    const triangles=read(primitive.indices),colors=[],lines=[],edges=new Set(),scale=2.95/1.9;
    for(let i=0;i<positions.length;i+=3){
      positions[i]*=scale;positions[i+1]=positions[i+1]*scale+.04;positions[i+2]*=scale;
      colors.push(.12,.74,1);
    }
    for(let i=0;i<triangles.length;i+=3){
      const [a,b,c]=triangles.slice(i,i+3);
      for(const [u,v] of [[a,b],[b,c],[c,a]]){
        const key=Math.min(u,v)+":"+Math.max(u,v);
        if(!edges.has(key)){edges.add(key);lines.push(u,v)}
      }
    }
    const uv=read(primitive.attributes.TEXCOORD_0);
    const material=doc.materials[primitive.material].pbrMetallicRoughness;
    let image=null;
    if(material?.baseColorTexture){
      const source=doc.images[doc.textures[material.baseColorTexture.index].source];
      if(source.bufferView!=null){
        const b=doc.bufferViews[source.bufferView];
        image=await createImageBitmap(new Blob([new Uint8Array(data,start+(b.byteOffset||0),b.byteLength)],{type:source.mimeType||"image/png"}));
      }
    }
    return {positions,normals,colors,triangles,lines,uv,image};
  }
  async function createRenderer(canvas){
    const gl=canvas.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:false});
    if(!gl)throw Error("WebGL unavailable");
    function compile(type,src){
      const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error("Shader compilation failed");
      return s;
    }
    const program=gl.createProgram();
    gl.attachShader(program,compile(gl.VERTEX_SHADER,`
      attribute vec3 position,normal,color; attribute vec2 uv; uniform float yaw,aspect,mode;
      varying mediump vec3 n,c,p; varying mediump vec2 texcoord;
      void main(){
        float s=sin(yaw), t=cos(yaw);
        mat3 rot=mat3(t,0.,-s, 0.,1.,0., s,0.,t);
        mat3 pitch=mat3(1.,0.,0., 0.,.985,-.173, 0.,.173,.985);
        p=pitch*rot*position;n=pitch*rot*normal;c=color;texcoord=uv;
        float scale=1.0/1.86;
        gl_Position=vec4(p.x*scale/aspect,p.y*scale, -p.z*.22,1.);
      }`));
    gl.attachShader(program,compile(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying mediump vec3 n,c,p; varying mediump vec2 texcoord;
      uniform float mode,opacity; uniform sampler2D surfaceTexture;
      void main(){
        if(mode>0.5 && mode<1.5){gl_FragColor=vec4(c,opacity);return;}
        vec3 N=normalize(n);
        float light=max(dot(N,normalize(vec3(-.5,.7,1.))),0.);
        if(mode>2.5){
          float rim=pow(1.-abs(N.z),1.35);
          float scan=pow(.5+.5*sin(p.y*180.),12.);
          vec2 cell=floor(p.xy*145.);
          float dots=step(.985,fract(sin(dot(cell,vec2(127.1,311.7)))*43758.5453));
          float lightBody=max(dot(N,normalize(vec3(-.5,.7,1.))),0.);
          vec3 glow=mix(vec3(.13,.55,.78),vec3(.55,.96,1.),rim);
          gl_FragColor=vec4(glow+vec3(.3,.85,1.)*dots, .48+rim*.48+lightBody*.13+scan*.08+dots*.3);
          return;
        }
        if(mode>1.5){
          vec3 skin=texture2D(surfaceTexture,texcoord).rgb;
          float spec=pow(max(dot(N,normalize(vec3(-.45,.65,1.8))),0.),32.);
          gl_FragColor=vec4(skin*(.45+.65*light)+vec3(.16,.12,.10)*spec,1.);
          return;
        }
        float rim=pow(1.-abs(N.z),2.3);
        float shine=pow(max(dot(N,normalize(vec3(-.45,.65,1.8))),0.),38.);
        float fill=max(dot(N,normalize(vec3(1.,.2,.5))),0.);
        float scan=.96+.04*sin(p.y*135.);
        vec3 col=c*(.20+.58*light+.12*fill)*scan+vec3(.13,.73,1.)*rim*.95+vec3(.45,.85,1.)*shine*.48;
        gl_FragColor=vec4(col, min(1.,opacity+rim*.32));
      }`));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error("Shader link failed");
    gl.useProgram(program);
    const attrs=Object.fromEntries(["position","normal","color","uv"].map(k=>[k,gl.getAttribLocation(program,k)]));
    const uniforms=Object.fromEntries(["yaw","aspect","mode","opacity"].map(k=>[k,gl.getUniformLocation(program,k)]));
    const buffer=(target,data,Type)=>{
      const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,new Type(data),gl.STATIC_DRAW);return b;
    };
    function upload(g){
      return {position:buffer(gl.ARRAY_BUFFER,g.positions,Float32Array),
        normal:buffer(gl.ARRAY_BUFFER,g.normals||g.positions.map(()=>0),Float32Array),
        color:buffer(gl.ARRAY_BUFFER,g.colors,Float32Array),
        uv:g.uv?buffer(gl.ARRAY_BUFFER,g.uv,Float32Array):null,
        triangles:buffer(gl.ELEMENT_ARRAY_BUFFER,g.triangles||[],Uint16Array),
        lines:buffer(gl.ELEMENT_ARRAY_BUFFER,g.lines||[],Uint16Array),
        triangleCount:g.triangles?.length||0,lineCount:g.lines?.length||0,vertices:g.positions.length/3};
    }
    const human=await loadHumanMesh(),bodyMesh=upload(human);
    const surfaceTexture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,surfaceTexture);
    if(human.image){
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,human.image);
      human.image.close();
    }else{
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([190,90,70,255]));
    }
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    const organ=geometry();organ.organs();const organMesh=upload(organ),ringMesh=upload(rings());
    function bind(m){
      for(const k of ["position","normal","color"]){
        gl.bindBuffer(gl.ARRAY_BUFFER,m[k]);gl.enableVertexAttribArray(attrs[k]);
        gl.vertexAttribPointer(attrs[k],3,gl.FLOAT,false,0,0);
      }
      if(m.uv){
        gl.bindBuffer(gl.ARRAY_BUFFER,m.uv);gl.enableVertexAttribArray(attrs.uv);
        gl.vertexAttribPointer(attrs.uv,2,gl.FLOAT,false,0,0);
      }else{gl.disableVertexAttribArray(attrs.uv);gl.vertexAttrib2f(attrs.uv,0,0)}
    }
    function solid(m,opacity){
      bind(m);gl.uniform1f(uniforms.mode,0);gl.uniform1f(uniforms.opacity,opacity);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.triangles);
      gl.drawElements(gl.TRIANGLES,m.triangleCount,gl.UNSIGNED_SHORT,0);
    }
    return yaw=>{
      const dpr=Math.min(devicePixelRatio||1,2),w=Math.max(1,Math.round(canvas.clientWidth*dpr)),h=Math.max(1,Math.round(canvas.clientHeight*dpr));
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
      gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.useProgram(program);gl.uniform1f(uniforms.yaw,yaw);gl.uniform1f(uniforms.aspect,w/h);
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);bind(bodyMesh);gl.uniform1f(uniforms.mode,3);
      gl.bindTexture(gl.TEXTURE_2D,surfaceTexture);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bodyMesh.triangles);
      gl.drawElements(gl.TRIANGLES,bodyMesh.triangleCount,gl.UNSIGNED_SHORT,0);
      gl.depthMask(false);
      gl.depthMask(true);
    };
  }

  function fallback(){
    return `<svg class="holo-fallback" viewBox="0 0 220 340" aria-hidden="true">
      <defs>
        <pattern id="holo-mesh" width="9" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 0H9V9" fill="none" stroke="#64dfff" stroke-width=".7"/>
        </pattern>
        <linearGradient id="holo-fill" x2="1" y2="1"><stop stop-color="#49d8ff" stop-opacity=".7"/><stop offset="1" stop-color="#1162b1" stop-opacity=".35"/></linearGradient>
      </defs>
      <path d="M91 58 Q82 48 86 29 Q89 9 110 9 Q131 9 134 29 Q138 48 129 58 L132 69
        Q153 71 162 84 L178 127 189 169 184 181 176 175 163 139 149 109
        Q148 135 140 159 L143 182 139 223 135 265 139 309 153 319 151 325 126 325 119 278 113 226
        L110 197 106 226 101 278 94 325 69 325 67 319 81 309 85 265 81 223 77 182 80 159
        Q72 135 71 109 L57 139 44 175 36 181 31 169 42 127 58 84 Q67 71 88 69 Z"
        fill="url(#holo-fill)" stroke="#72e4ff" stroke-width="1.5"/>
      <path d="M91 58 Q82 48 86 29 Q89 9 110 9 Q131 9 134 29 Q138 48 129 58 L132 69
        Q153 71 162 84 L178 127 189 169 184 181 176 175 163 139 149 109
        Q148 135 140 159 L143 182 139 223 135 265 139 309 153 319 151 325 126 325 119 278 113 226
        L110 197 106 226 101 278 94 325 69 325 67 319 81 309 85 265 81 223 77 182 80 159
        Q72 135 71 109 L57 139 44 175 36 181 31 169 42 127 58 84 Q67 71 88 69 Z" fill="url(#holo-mesh)" opacity=".8"/>
      <g fill="#3baeff" fill-opacity=".45" stroke="#83eaff" stroke-width="1">
        <ellipse cx="98" cy="100" rx="9" ry="17"/><ellipse cx="122" cy="100" rx="9" ry="17"/>
      </g><path d="M110 112 C98 104 104 96 110 101 C116 94 123 103 110 112" fill="#ff789b"/>
      <g fill="none" stroke="#49d8ff" opacity=".75"><ellipse cx="110" cy="326" rx="59" ry="8"/><ellipse cx="110" cy="330" rx="70" ry="10"/></g>
    </svg>`;
  }
  function markup(language){
    const ar=language==="ar";
    const labels=ar?["بيانات المرضى","العلامات الحيوية","نموذج الإنتان","تحليل البيانات","رسم تشريحي توضيحي","إعادة العرض","اختاري 3D للتدوير"]:
      ["Patient data","Vital signs","Sepsis model","Data analytics","Human hologram","Reset view","Select 3D to rotate"];
    const t=(en,arabic)=>ar?arabic:en;
    const icons=[
      '<circle cx="8" cy="6" r="3"/><path d="M2 15c0-4 12-4 12 0"/>',
      '<path d="M1 9h4l2-5 3 10 2-5h3"/>',
      '<path d="M8 2l6 3v4c0 3-3 5-6 7-3-2-6-4-6-7V5z"/><path d="M5 9l2 2 4-5"/>',
      '<path d="M2 14V9m4 5V6m4 8V3m4 11V7"/>'
    ];
    const spark='<svg class="holo-spark" viewBox="0 0 110 28" preserveAspectRatio="none" aria-hidden="true"><path d="M0 21h17l5-3 5 4 5-17 5 21 6-12 6 6h24l5-4 5 5 5-14 5 18 6-9 5 5h11"/></svg>';
    const content=[
      `<div class="holo-patient"><span class="holo-avatar">●</span><span><small>${t("Demo patient","مريض تجريبي")}</small><b>SIM-001</b></span></div>`,
      `<div class="holo-mini-grid"><span><small>HR</small><b>72 <em>bpm</em></b></span><span><small>SpO₂</small><b>98 <em>%</em></b></span></div>${spark}`,
      `<div class="holo-score"><span class="holo-dial"><b>28%</b></span><small>${t("Example score","درجة توضيحية")}</small></div>`,
      `<div class="holo-bars" aria-hidden="true"><i></i><i></i><i></i></div><small>${t("Illustrative trends","اتجاهات توضيحية")}</small>`
    ];
    const panel=(index)=>`<div class="holo-panel holo-panel-${index}">
      <span class="holo-panel-title"><svg class="holo-panel-icon" viewBox="0 0 16 18" aria-hidden="true">${icons[index]}</svg>${labels[index]}</span>
      ${content[index]}</div>`;
    return `<figure class="home-hologram" dir="ltr">
      <div class="holo-stage" tabindex="0" role="group" aria-label="${ar?"هولوجرام طبي ثلاثي الأبعاد، استخدمي الأسهم للتدوير":"3D medical hologram, use arrow keys to rotate"}">
        <div class="holo-stage-grid"></div><div class="holo-floor"></div>
        <div class="holo-model">
          <img class="holo-anatomy-poster" src="/assets/human-hologram-hero.webp" alt="${ar?"هولوجرام للجسم البشري":"Blue human hologram"}" width="1024" height="1536">
          ${fallback()}<canvas aria-hidden="true"></canvas>
        </div>
        <div class="holo-panels holo-left">${panel(0)}${panel(1)}</div>
        <div class="holo-panels holo-right">${panel(2)}${panel(3)}</div>
        <div class="holo-scan"></div>
        <button type="button" class="holo-reset" title="${labels[5]}" aria-label="${labels[5]}">↺</button>
        <button type="button" class="holo-view-toggle" hidden aria-pressed="false" data-poster-label="${ar?"الهولوجرام":"Hologram"}">3D</button>
      </div>
      <figcaption><span>${labels[4]} · ${t("Illustrative data","بيانات توضيحية")}</span><span class="holo-hint">${labels[6]}</span></figcaption>
    </figure>`;
  }
  async function mount(root){
    const stage=root.querySelector(".holo-stage");
    if(!stage||stage.dataset.mounted)return;
    stage.dataset.mounted="true";
    const canvas=stage.querySelector("canvas"), reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let draw;
    try{draw=await createRenderer(canvas);if(!stage.isConnected)return;stage.classList.add("holo-ready")}catch(error){return}
    const toggle=stage.querySelector(".holo-view-toggle");
    toggle.hidden=false;
    toggle.addEventListener("click",()=>{
      const active=stage.classList.toggle("show-model");
      toggle.setAttribute("aria-pressed",String(active));
      toggle.textContent=active?toggle.dataset.posterLabel:"3D";
    });
    const restingYaw=-.12;
    let yaw=restingYaw,target=restingYaw,drag=null,frame=0,visible=true,lastInteraction=performance.now();
    const clamp=x=>Math.max(-1.15,Math.min(1.15,x));
    const reset=()=>{target=restingYaw;if(reduced.matches){yaw=target;draw(yaw)}};
    stage.querySelector(".holo-reset").addEventListener("click",reset);
    stage.addEventListener("pointerdown",e=>{
      if(e.target.closest("button"))return;
      lastInteraction=performance.now();
      drag={x:e.clientX,yaw:target};stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener("pointermove",e=>{
      lastInteraction=performance.now();
      if(!reduced.matches&&!stage.classList.contains("show-model")&&e.pointerType==="mouse"){
        const box=stage.getBoundingClientRect();
        stage.style.setProperty("--poster-tilt",((e.clientX-box.left)/box.width-.5)*5+"deg");
      }
      if(drag)target=clamp(drag.yaw+(e.clientX-drag.x)*.009);
      else if(e.pointerType==="mouse"&&!reduced.matches){
        const b=stage.getBoundingClientRect();target=clamp((e.clientX-b.left-b.width/2)/b.width*.7);
      }
    });
    const release=()=>{drag=null};
    stage.addEventListener("pointerup",release);stage.addEventListener("pointercancel",release);
    stage.addEventListener("pointerleave",()=>{
      stage.style.removeProperty("--poster-tilt");
      if(!drag)target=restingYaw;
    });
    stage.addEventListener("keydown",e=>{
      if(e.target!==stage||!["ArrowLeft","ArrowRight","Home"].includes(e.key))return;
      lastInteraction=performance.now();
      e.preventDefault();target=e.key==="Home"?restingYaw:clamp(target+(e.key==="ArrowRight"?.18:-.18));
      if(reduced.matches){yaw=target;draw(yaw)}
    });
    canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();cancelAnimationFrame(frame);stage.classList.remove("holo-ready")});
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting});
    observer.observe(stage);
    function tick(now){
      if(!stage.isConnected){observer.disconnect();return}
      if(visible&&stage.classList.contains("show-model")){
        const idle=!reduced.matches&&!drag&&now-lastInteraction>2500;
        const angle=idle?target+Math.sin(now/1800)*.24:target;
        yaw=reduced.matches?angle:yaw+(angle-yaw)*.12;draw(yaw);
      }
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  return {markup,mount};
})();
