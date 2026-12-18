/* Demonstration views only. Role selection does not grant access or permissions. */
window.RoleViews = (() => {
  const labels = {
    en: { title:"Hospital role views", intro:"Explore how each team uses the NBDA research dashboard.", note:"Demonstration role selector · no sign-in or access control", roles:["Doctor","Nurse","Administrator","Data engineer"], descriptions:["Review simulated patient telemetry and saved model results.","Review monitoring alerts and acknowledge them in Live ICU.","Inspect research sample coverage and pipeline progress.","Inspect batch processing and data quality in the replay."], beds:"Simulated beds", attention:"Beds requiring attention", high:"High model risk", pending:"Alerts awaiting review", acknowledged:"Acknowledged alerts", records:"Sample records", patients:"Sample patients", batch:"Sample batch records", quality:"Complete and valid", latency:"Batch processing time", openICU:"Open Live ICU", openModels:"Open model results", openPipeline:"Open Data Pipeline", loading:"Loading role summary…", error:"Could not load the role summary. Check that the application server is running.", retry:"Try again", snapshot:"Synthetic snapshot", sample:"Processed research sample" },
    ar: { title:"واجهات أدوار المستشفى", intro:"استكشفي طريقة استخدام كل فريق للوحة NBDA البحثية.", note:"اختيار دور للعرض التجريبي · دون تسجيل دخول أو صلاحيات فعلية", roles:["الطبيب","التمريض","المسؤول","مهندس البيانات"], descriptions:["مراجعة قياسات المرضى المحاكاة ونتائج النماذج المحفوظة.","متابعة الإنذارات وتأكيد استلامها في صفحة العناية.","متابعة حجم العينة البحثية وتقدم معالجة البيانات.","مراجعة معالجة الدفعات وجودة البيانات في صفحة الإعادة."], beds:"أسرة المحاكاة", attention:"أسرة تتطلب الانتباه", high:"مخاطر نموذج مرتفعة", pending:"إنذارات بانتظار المراجعة", acknowledged:"إنذارات تم تأكيدها", records:"سجلات العينة", patients:"مرضى العينة", batch:"سجلات الدفعة", quality:"مكتملة وصالحة", latency:"زمن معالجة الدفعة", openICU:"فتح العناية المباشرة", openModels:"فتح نتائج النماذج", openPipeline:"فتح خط البيانات", loading:"جارٍ تحميل ملخص الدور…", error:"تعذر تحميل الملخص. تأكدي من تشغيل سيرفر التطبيق.", retry:"إعادة المحاولة", snapshot:"لقطة اصطناعية", sample:"عينة البحث المعالجة" }
  };
  const roles = ["doctor", "nurse", "admin", "engineer"];
  let selected = "doctor", root = null, language = "en", session = "", tick = 0, bedCount = 6, generation = 0, disposeDoctor = null;
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const copy = () => labels[language === "ar" ? "ar" : "en"];
  const roleIcons = {
    doctor:'<path d="M5 3v6a5 5 0 0 0 10 0V3M5 3h3m4 0h3M10 14v3a4 4 0 0 0 8 0v-3"/><circle cx="18" cy="12" r="2"/>',
    nurse:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M12 8v9m-4-4.5h8"/>',
    admin:'<path d="M12 2l8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6zM8 12l3 3 5-6"/>',
    engineer:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v7c0 4 16 4 16 0V5M4 12v6c0 4 16 4 16 0v-6"/>'
  };
  const icon = role => `<svg viewBox="0 0 24 24" aria-hidden="true">${roleIcons[role]}</svg>`;
  const number = n => Number(n || 0).toLocaleString(language === "ar" ? "ar-EG" : "en-US", { maximumFractionDigits:1 });
  function unmount() { generation++; disposeDoctor?.(); disposeDoctor=null; if (root) root.onclick = null; root = null; }
  function mount(element, lang, icu) {
    unmount(); root = element; language = lang; session = icu.sessionId; tick = icu.tick; bedCount = icu.count;
    root.onclick = event => {
      const button = event.target.closest("[data-role-view], [data-role-retry]");
      if (!button) return;
      if (button.dataset.roleView) selected = button.dataset.roleView;
      render();
    };
    render();
  }
  function render() {
    if (!root) return;
    disposeDoctor?.(); disposeDoctor=null;
    const c = copy(), index = roles.indexOf(selected);
    root.innerHTML = `<section class="roles-page"><header class="roles-hero">
      <div class="roles-hero-copy"><span class="roles-tag">${esc(c.note)}</span><h1>${esc(c.title)}</h1><p>${esc(c.intro)}</p>
      <div class="roles-tabs" role="group" aria-label="${esc(c.title)}">${roles.map((role,i)=>`<button type="button" data-role-view="${role}" aria-pressed="${role===selected}">${icon(role)}<span>${esc(c.roles[i])}</span></button>`).join("")}</div></div>
      <div class="roles-hero-art roles-doctor-stage">
        <img src="/assets/roles-clinical-scene.webp" width="1120" height="611" alt="${language==="ar"?"طبيب وطبيبة يراجعان شاشة تحليل طبية":"Two clinicians reviewing a holographic medical display"}">
        <div class="roles-doctor-scene">
          <canvas tabindex="0" role="img" aria-label="${language==="ar"?"مجسم طبيب، استخدمي الأسهم للتدوير":"3D doctor, drag or use arrow keys to rotate"}"></canvas>
          <svg class="roles-holo-screen" viewBox="0 0 220 185" aria-hidden="true">
            <defs><linearGradient id="roles-screen-fill" x2="1" y2="1"><stop stop-color="#234c82"/><stop offset="1" stop-color="#182849"/></linearGradient></defs>
            <rect x="3" y="3" width="214" height="179" rx="15" fill="url(#roles-screen-fill)" stroke="#72dcff" stroke-width="2"/>
            <path d="M18 21h65m-65 7h38" stroke="#97dfff" stroke-width="3" stroke-linecap="round"/>
            <rect x="16" y="42" width="188" height="63" rx="8" fill="#173964" stroke="#4f95cb"/>
            <path d="M23 79h34l8-8 8 13 10-31 11 41 9-24 9 9h37l8-9 8 9h31" fill="none" stroke="#68edff" stroke-width="2.5" stroke-linejoin="round"/>
            <g fill="#65baff"><rect x="25" y="143" width="15" height="23" rx="3"/><rect x="49" y="132" width="15" height="34" rx="3"/><rect x="73" y="138" width="15" height="28" rx="3"/><rect x="97" y="120" width="15" height="46" rx="3"/></g>
            <circle cx="163" cy="143" r="21" fill="none" stroke="#6fdcff" stroke-width="5" stroke-dasharray="90 42"/>
          </svg>
        </div>
        <button type="button" class="roles-model-toggle" aria-pressed="false">${language==="ar"?"عرض 3D":"3D view"}</button>
      </div>
      </header><section class="roles-panel"><div class="roles-panel-heading"><span class="roles-emblem">${icon(selected)}</span><div><h2>${esc(c.roles[index])}</h2><p>${esc(c.descriptions[index])}</p></div></div><div data-role-summary><p role="status">${esc(c.loading)}</p></div></section><div data-role-workflow></div></section>`;
    const stage=root.querySelector(".roles-doctor-stage");
    const modelToggle=stage.querySelector(".roles-model-toggle");
    let loading=false;
    modelToggle.addEventListener("click",async()=>{
      if(loading)return;
      const show=stage.classList.toggle("show-doctor-model");
      modelToggle.setAttribute("aria-pressed",String(show));
      modelToggle.textContent=show?(language==="ar"?"الصورة":"Illustration"):(language==="ar"?"عرض 3D":"3D view");
      if(show&&!disposeDoctor){
        loading=true;
        try{
          const {mountDoctor}=await import("/assets/roles-doctor-viewer.js?v=3");
          if(stage.isConnected)disposeDoctor=mountDoctor(stage);
        }catch{
          stage.classList.remove("show-doctor-model");
          modelToggle.setAttribute("aria-pressed","false");
          modelToggle.textContent=language==="ar"?"عرض 3D":"3D view";
        }finally{loading=false}
      }
    });
    window.WorkflowDemo.mount(root.querySelector("[data-role-workflow]"), selected, session, language);
    load(++generation);
  }
  async function request(url, options) {
    const response = await fetch(url, options);
    if (!response.ok) throw Error("Request failed");
    return response.json();
  }
  async function load(run) {
    const role = selected, c = copy();
    try {
      let metrics = [], context = "", links = [];
      if (role === "doctor" || role === "nurse") {
        const data = await request("/api/icu/snapshot", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({count:bedCount,session_id:session,tick,previous:null}) });
        context = c.snapshot;
        metrics = [[c.beds,data.occupied],[c.attention,data.attention],[c.high,data.high_risk]];
        if (role === "nurse") {
          let log = [];
          try { log = JSON.parse(sessionStorage.getItem("nbda-icu-alert-log:"+session) || "[]"); } catch { /* No history yet. */ }
          metrics = [[c.attention,data.attention],[c.pending,log.filter(a=>!a.acknowledgedAt).length],[c.acknowledged,log.filter(a=>a.acknowledgedAt).length]];
          links = [["icu",c.openICU]];
        } else links = [["icu",c.openICU],["models",c.openModels]];
      } else if (role === "admin") {
        const data = await request("/api/overview");
        context = c.sample; metrics = [[c.patients,data.sample.patients],[c.records,data.sample.records],[c.beds,bedCount]];
        links = [["pipeline",c.openPipeline],["icu",c.openICU]];
      } else {
        const data = await request("/api/pipeline/replay?offset=0&batch_size=100");
        context = c.sample; metrics = [[c.batch,data.batch_records],[c.quality,data.quality_percent === null ? null : number(data.quality_percent)+"%"],[c.latency,number(data.processing_ms)+" ms"]];
        links = [["pipeline",c.openPipeline]];
      }
      if (run !== generation || !root) return;
      root.querySelector("[data-role-summary]").innerHTML = `<span class="roles-context">${esc(context)}</span><div class="roles-metrics">${metrics.map(([label,value])=>`<article><small>${esc(label)}</small><strong>${typeof value === "number" ? number(value) : esc(value ?? "—")}</strong></article>`).join("")}</div><div class="roles-links">${links.map(([page,label])=>`<a href="#${page}" data-hero-page="${page}">${esc(label)} →</a>`).join("")}</div>`;
    } catch {
      if (run !== generation || !root) return;
      root.querySelector("[data-role-summary]").innerHTML = `<p role="status">${esc(c.error)}</p><button type="button" data-role-retry>${esc(c.retry)}</button>`;
    }
  }
  return { mount, unmount };
})();
