/* Historical batch replay. Metrics are measured by the local Python API. */
window.PipelineReplay = (() => {
  const copy = {
    en: { title:"Data Pipeline", sub:"Replay the processed research sample and inspect each batch as it moves through validation.", mode:"Historical replay · local processing", start:"Start replay", pause:"Pause", reset:"Reset", batch:"Batch size", speed:"Replay speed", normal:"Normal", fast:"2×", faster:"4×", processed:"Processed records", throughput:"Batch throughput", latency:"Processing latency", quality:"Complete and valid", source:"Source records", missing:"Missing records", invalid:"Invalid records", progress:"Replay progress", flow:"Processing stages", input:"Read batch", validate:"Validate fields", output:"Report metrics", trend:"Recent batch throughput", waiting:"Start replay to collect measurements.", complete:"Replay complete", paused:"Paused", running:"Running", ready:"Ready", note:"This replay reads the local Parquet sample in batches using Python. Throughput measures batch processing time and excludes dataset loading and network time. Kafka and Spark Streaming are not connected.", qualityNote:"A record is complete and valid when all five monitored fields are present and within numeric bounds. Missing and invalid counts can overlap.", error:"Could not load the replay batch.", unit:"events/s", ms:"ms", retry:"Try again", loading:"Loading the first batch…", outdated:"The server does not have the replay endpoint. Restart python app.py, then retry.", failed:"The server could not process the batch. Check the application terminal for the error.", offline:"Cannot reach the application server. Check that python app.py is running." },
    ar: { title:"خط معالجة البيانات", sub:"أعيدي تشغيل عينة البيانات البحثية وتابعي فحص كل دفعة أثناء المعالجة.", mode:"إعادة تشغيل تاريخية · معالجة محلية", start:"بدء التشغيل", pause:"إيقاف مؤقت", reset:"إعادة ضبط", batch:"حجم الدفعة", speed:"سرعة التشغيل", normal:"عادية", fast:"٢×", faster:"٤×", processed:"السجلات المعالجة", throughput:"معدل معالجة الدفعة", latency:"زمن المعالجة", quality:"سجلات مكتملة وصالحة", source:"سجلات المصدر", missing:"سجلات بها نقص", invalid:"سجلات غير صالحة", progress:"تقدم التشغيل", flow:"مراحل المعالجة", input:"قراءة الدفعة", validate:"فحص الحقول", output:"عرض المؤشرات", trend:"معدل معالجة الدفعات الأخيرة", waiting:"ابدئي التشغيل لعرض القياسات.", complete:"اكتملت الإعادة", paused:"متوقف مؤقتًا", running:"يعمل", ready:"جاهز", note:"تقرأ المحاكاة عينة Parquet المحلية على دفعات باستخدام Python. يقيس المعدل زمن معالجة الدفعة دون تحميل البيانات أو زمن الشبكة. لا يوجد اتصال بـ Kafka أو Spark Streaming.", qualityNote:"يكون السجل مكتملًا وصالحًا عند توفر الحقول الخمسة ضمن الحدود الرقمية. قد يتداخل عدد السجلات الناقصة وغير الصالحة.", error:"تعذر تحميل دفعة البيانات.", unit:"حدث/ث", ms:"مللي ثانية", retry:"إعادة المحاولة" }
  };
  Object.assign(copy.ar, { loading:"جارٍ تحميل الدفعة الأولى…", outdated:"مسار الإعادة غير موجود في السيرفر. أعيدي تشغيل python app.py وحاولي مجددًا.", failed:"تعذرت معالجة الدفعة. راجعي رسالة الخطأ في نافذة تشغيل التطبيق.", offline:"تعذر الوصول للسيرفر. تأكدي من تشغيل python app.py." });
  const initial = () => ({ offset:0, total:0, clean:0, missing:0, invalid:0, last:null, rates:[], running:false, done:false, error:"", batch:100, speed:1 });
  let state = initial(), root = null, lang = "en", timer = null, generation = 0;
  const t = () => copy[lang === "ar" ? "ar" : "en"];
  const num = value => Number(value || 0).toLocaleString(lang === "ar" ? "ar-EG" : "en-US", { maximumFractionDigits: 1 });
  function stop() { state.running = false; clearTimeout(timer); timer = null; generation++; }
  function unmount() { stop(); if (root) { root.onclick = null; root.onchange = null; } root = null; }
  function mount(element, language) {
    unmount(); root = element; lang = language;
    const c = t();
    root.innerHTML = `<section class="pipeline-page"><header class="pipeline-hero"><span class="pipeline-tag">● ${c.mode}</span><h1>${c.title}</h1><p>${c.sub}</p></header><div class="pipeline-controls"><button type="button" data-pipe="toggle" class="pipeline-primary"></button><button type="button" data-pipe="reset">${c.reset}</button><label>${c.batch}<select data-pipe="batch">${[100,500,1000].map(n=>`<option value="${n}" ${n===state.batch?"selected":""}>${num(n)}</option>`).join("")}</select></label><label>${c.speed}<select data-pipe="speed">${[[1,c.normal],[2,c.fast],[4,c.faster]].map(([n,s])=>`<option value="${n}" ${n===state.speed?"selected":""}>${s}</option>`).join("")}</select></label></div><div data-pipe-view></div><p class="pipeline-note">ⓘ ${c.note}</p><p class="pipeline-note">${c.qualityNote}</p></section>`;
    root.onclick = event => {
      const action = event.target.closest("[data-pipe]")?.dataset.pipe;
      if (action === "toggle") {
        if (state.running) stop();
        else { if (state.done) reset(); state.running = true; state.error = ""; step(++generation); }
        paint();
      } else if (action === "reset") { reset(); paint(); }
    };
    root.onchange = event => {
      if (event.target.dataset.pipe === "batch") state.batch = Number(event.target.value);
      if (event.target.dataset.pipe === "speed") state.speed = Number(event.target.value);
    };
    paint();
  }
  function reset() { const { batch, speed } = state; stop(); state = { ...initial(), batch, speed }; }
  async function step(run) {
    try {
      const response = await fetch(`/api/pipeline/replay?offset=${state.offset}&batch_size=${state.batch}`);
      if (!response.ok) throw Error(response.status === 404 ? "outdated" : "failed");
      const data = await response.json();
      if (run !== generation || !state.running) return;
      state.last = data; state.total = data.source_records; state.offset = data.next_offset;
      state.clean += data.clean_records; state.missing += data.missing_records; state.invalid += data.invalid_records;
      state.rates = [...state.rates, data.events_per_second].slice(-30);
      state.done = data.complete;
      if (state.done) stop();
      paint();
      if (state.running) timer = setTimeout(() => step(run), 1500 / state.speed);
    } catch (error) {
      if (run !== generation) return;
      stop(); state.error = t()[error.message] || t().offline || t().error; paint();
    }
  }
  function paint() {
    if (!root) return;
    const c = t(), toggle = root.querySelector('[data-pipe="toggle"]');
    toggle.textContent = state.running ? c.pause : state.error ? c.retry : c.start;
    const percent = state.total ? Math.min(100, state.offset / state.total * 100) : 0;
    const quality = state.offset ? state.clean / state.offset * 100 : null;
    const metrics = [[c.processed,num(state.offset)], [c.throughput,state.last ? `${num(state.last.events_per_second)} ${c.unit}` : "—"], [c.latency,state.last ? `${num(state.last.processing_ms)} ${c.ms}` : "—"], [c.quality,quality === null ? "—" : `${num(quality)}%`], [c.source,num(state.total)], [c.missing,num(state.missing)], [c.invalid,num(state.invalid)]];
    const max = Math.max(1, ...state.rates), points = state.rates.map((v,i)=>`${i*300/(state.rates.length-1||1)},${65-v/max*58}`).join(" ");
    root.querySelector("[data-pipe-view]").innerHTML = `<section class="pipeline-progress"><div><strong>${c.progress}</strong><span>${state.done?c.complete:state.running?c.running:state.offset?c.paused:c.ready} · ${num(percent)}%</span></div><progress max="100" value="${percent}"></progress></section><div class="pipeline-metrics">${metrics.map(([label,value])=>`<article><small>${label}</small><strong>${value}</strong></article>`).join("")}</div><section class="pipeline-flow"><h2>${c.flow}</h2><div>${[c.input,c.validate,c.output].map((s,i)=>`<span><b>${i+1}</b> ${s}</span>`).join("")}</div></section><section class="pipeline-chart"><h2>${c.trend}</h2>${points ? `<svg viewBox="0 0 300 72" role="img" aria-label="${c.trend}"><polyline points="${points}"/></svg>` : `<p>${state.running && !state.last ? (c.loading || c.waiting) : c.waiting}</p>`}</section>${state.error?`<p role="status">${state.error}</p>`:""}`;
  }
  return { mount, unmount };
})();
