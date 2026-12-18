window.AlertEvaluation = (() => {
  const words = {
    en: { tab:"Alert reduction", title:"Alert reduction lab", intro:"Compare threshold, repeated alert grouping and consecutive high scores on the historical sample.", threshold:"Score threshold", dedup:"Group alerts within", hours:"hours", persistence:"Consecutive hours", apply:"Compare policies", loading:"Calculating sample scores…", error:"Could not evaluate the sample.", outdated:"The running server lacks this endpoint. Stop it with Ctrl+C and restart python app.py, then refresh.", offline:"Cannot reach the server. Start python app.py and retry.", failed:"The server could not evaluate the sample. Check the application terminal for the error.", reference:"Reference · 50%", raw:"Selected threshold · raw", filtered:"Selected policy", alerts:"Alerts", precision:"Alert precision", recall:"Patient recall", lead:"Mean lead to first label", matched:"Matched patients", reduction:"Alert reduction vs raw", sample:"Scored records", patients:"Scored patients", note:"Exploratory results on the processed sample, which may overlap training data. An alert matches at most one patient when it occurs within six hours before or at the first positive dataset label. Precision is matched alerts divided by all alerts. Recall is matched patients divided by positive patients. Lead time is measured to the first positive label, which may precede clinical onset. Grouping joins candidates separated by at most the selected hours. Persistence requires consecutive hourly scores above the threshold.", none:"—", min:"h" },
    ar: { tab:"تقليل الإنذارات", title:"تجربة تقليل الإنذارات", intro:"قارني العتبة ودمج الإنذارات المتكررة واشتراط استمرار الدرجة المرتفعة على العينة التاريخية.", threshold:"عتبة الدرجة", dedup:"دمج الإنذارات خلال", hours:"ساعة", persistence:"ساعات متتالية", apply:"مقارنة السياسات", loading:"جارٍ حساب درجات العينة…", error:"تعذر تقييم العينة.", outdated:"السيرفر الحالي لا يحتوي على مسار التقييم. أوقفيه بـ Ctrl+C وشغّلي python app.py ثم حدّثي الصفحة.", offline:"تعذر الوصول للسيرفر. شغّلي python app.py وحاولي مجددًا.", failed:"تعذرت معالجة العينة. راجعي رسالة الخطأ في نافذة تشغيل التطبيق.", reference:"المرجع · ٥٠٪", raw:"العتبة المختارة · دون دمج", filtered:"السياسة المختارة", alerts:"الإنذارات", precision:"إحكام الإنذارات", recall:"استدعاء المرضى", lead:"متوسط السبق لأول وسم", matched:"المرضى المطابقون", reduction:"انخفاض الإنذارات مقارنة بغير المدمجة", sample:"السجلات المقيمة", patients:"المرضى المقيمون", note:"نتائج استكشافية على العينة المعالجة وقد تتداخل مع بيانات التدريب. يطابق الإنذار مريضًا واحدًا كحد أقصى إذا ظهر خلال ست ساعات قبل أول وسم إيجابي أو عنده. الإحكام هو الإنذارات المطابقة من إجمالي الإنذارات، والاستدعاء هو المرضى المطابقون من المرضى الإيجابيين. يُقاس السبق إلى أول وسم إيجابي وقد يسبق بداية الحالة السريرية. يدمج الخيار الإنذارات التي تفصلها مدة لا تتجاوز الساعات المحددة. يتطلب الاستمرار درجات متتالية بالساعة فوق العتبة.", none:"—", min:"س" }
  };
  let settings = { threshold:.5, dedup:6, persistence:2 }, serial = 0;
  function mount(root, language) {
    const t = words[language === "ar" ? "ar" : "en"];
    const number = n => Number(n).toLocaleString(language === "ar" ? "ar-EG" : "en-US", { maximumFractionDigits:1 });
    const pct = n => n == null ? t.none : `${number(n*100)}%`;
    root.innerHTML = `<section class="alert-eval"><header><span class="pipeline-tag">Random Forest</span><h2>${t.title}</h2><p>${t.intro}</p></header><form class="alert-eval-controls"><label>${t.threshold}<input name="threshold" type="range" min=".05" max=".95" step=".05" value="${settings.threshold}"><output>${pct(settings.threshold)}</output></label><label>${t.dedup}<select name="dedup">${[0,1,3,6,12,24].map(n=>`<option value="${n}" ${n===settings.dedup?"selected":""}>${number(n)} ${t.hours}</option>`).join("")}</select></label><label>${t.persistence}<select name="persistence">${[1,2,3,4,5,6].map(n=>`<option value="${n}" ${n===settings.persistence?"selected":""}>${number(n)}</option>`).join("")}</select></label><button type="submit">${t.apply}</button></form><div data-eval-results aria-live="polite"></div><p class="pipeline-note">${t.note}</p></section>`;
    const form = root.querySelector("form"), results = root.querySelector("[data-eval-results]");
    form.elements.threshold.addEventListener("input", () => form.querySelector("output").textContent = pct(Number(form.elements.threshold.value)));
    async function run() {
      settings = { threshold:Number(form.elements.threshold.value), dedup:Number(form.elements.dedup.value), persistence:Number(form.elements.persistence.value) };
      const request = ++serial;
      results.innerHTML = `<p role="status">${t.loading}</p>`;
      try {
        const response = await fetch(`/api/alert-evaluation?threshold=${settings.threshold}&dedup_hours=${settings.dedup}&persistence=${settings.persistence}`);
        if (!response.ok) throw Error(response.status === 404 ? "outdated" : "failed");
        const data = await response.json();
        if (request !== serial || !root.isConnected) return;
        const rows = [[t.reference,data.reference],[t.raw,data.raw],[t.filtered,data.filtered]];
        const max = Math.max(1,...rows.map(([,m])=>m.alerts));
        results.innerHTML = `<div class="alert-eval-summary"><article><small>${t.reduction}</small><strong>${pct(data.reduction)}</strong></article><article><small>${t.sample}</small><strong>${number(data.scored_records)} / ${number(data.source_records)}</strong></article><article><small>${t.patients}</small><strong>${number(data.scored_patients)}</strong></article></div><div class="alert-eval-rows">${rows.map(([label,m])=>`<article><h3>${label}</h3><div class="alert-eval-bar"><span style="width:${m.alerts/max*100}%"></span></div><dl><div><dt>${t.alerts}</dt><dd>${number(m.alerts)}</dd></div><div><dt>${t.precision}</dt><dd>${pct(m.precision)}</dd></div><div><dt>${t.recall}</dt><dd>${pct(m.recall)}</dd></div><div><dt>${t.lead}</dt><dd>${m.mean_lead_hours == null ? t.none : number(m.mean_lead_hours)+" "+t.min}</dd></div><div><dt>${t.matched}</dt><dd>${number(m.matched)} / ${number(m.positive_patients)}</dd></div></dl></article>`).join("")}</div>`;
      } catch (error) {
        if (request === serial && root.isConnected) results.innerHTML = `<p role="status">${t[error.message] || t.offline || t.error}</p>`;
      }
    }
    form.addEventListener("submit", event => { event.preventDefault(); run(); });
    run();
  }
  return { mount, tab: language => words[language === "ar" ? "ar" : "en"].tab };
})();
