/* Session-scoped demonstration of alert acknowledgement and review. */
window.WorkflowDemo = (() => {
  const words = {
    en: { title:"Alert workflow", intro:"Run a synthetic alert through nursing acknowledgement and doctor review.", start:"Start example scenario", next:"Next step", ack:"Acknowledge alert", review:"Record doctor review", created:"Alert created", acknowledged:"Acknowledged", reviewed:"Reviewed", pending:"Awaiting acknowledgement", ready:"Awaiting doctor review", done:"Review recorded", activity:"Activity log", empty:"No activity recorded yet.", noAlerts:"No alerts awaiting action for this role.", system:"Simulation", nurse:"Nurse", doctor:"Doctor", admin:"Administrator", engineer:"Data engineer", switchNurse:"Switch to nurse", switchDoctor:"Switch to doctor", switchAdmin:"View as administrator", note:"Actions are saved in this browser session for the demonstration." },
    ar: { title:"سير مراجعة الإنذارات", intro:"جرّبي إنذارًا اصطناعيًا من تأكيد التمريض إلى مراجعة الطبيب.", start:"بدء سيناريو تجريبي", next:"الخطوة التالية", ack:"تأكيد استلام الإنذار", review:"تسجيل مراجعة الطبيب", created:"ظهر الإنذار", acknowledged:"تم تأكيد الاستلام", reviewed:"تم تسجيل المراجعة", pending:"بانتظار تأكيد الاستلام", ready:"بانتظار مراجعة الطبيب", done:"سُجلت المراجعة", activity:"سجل النشاط", empty:"لا توجد أنشطة مسجلة بعد.", noAlerts:"لا توجد إنذارات تنتظر إجراء هذا الدور.", system:"المحاكاة", nurse:"التمريض", doctor:"الطبيب", admin:"المسؤول", engineer:"مهندس البيانات", switchNurse:"التبديل للتمريض", switchDoctor:"التبديل للطبيب", switchAdmin:"العرض كمسؤول", note:"تُحفظ الإجراءات في جلسة المتصفح الحالية للعرض التجريبي." }
  };
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const key = session => "nbda-workflow:" + session;
  let container = null, config = null;
  function events(session) {
    try { const items = JSON.parse(sessionStorage.getItem(key(session)) || "[]"); return Array.isArray(items) ? items : []; } catch { return []; }
  }
  function record(session, type, patient, actor) {
    const items = events(session);
    items.push({ type, patient, actor, time:Date.now() });
    try { sessionStorage.setItem(key(session), JSON.stringify(items.slice(-100))); } catch { /* Storage may be disabled. */ }
    document.dispatchEvent(new CustomEvent("workflow-updated"));
  }
  function mount(element, role, session, language) {
    container = element; config = { role, session, language };
    container.onclick = event => {
      const button = event.target.closest("[data-work-action]");
      if (!button) return;
      const action = button.dataset.workAction;
      if (action === "start") window.ICUAlertLog.createDemo(session);
      if (action === "ack" && role === "nurse") window.ICUAlertLog.acknowledge(session, button.dataset.alertKey);
      if (action === "review" && role === "doctor") window.ICUAlertLog.review(session, button.dataset.alertKey);
      render();
    };
    render();
  }
  function render() {
    if (!container?.isConnected || !config) return;
    const { role, session, language } = config, t = words[language === "ar" ? "ar" : "en"];
    const alerts = window.ICUAlertLog.list(session).sort((a,b) => b.firstSeen-a.firstSeen);
    const demo = alerts.find(a => a.demo && !a.reviewedAt);
    const actionable = alerts.filter(a => role === "nurse" ? !a.acknowledgedAt : role === "doctor" ? a.acknowledgedAt && !a.reviewedAt : false).slice(0, 8);
    const history = events(session).slice().reverse();
    const step = demo ? (demo.acknowledgedAt ? 2 : 1) : alerts.some(a=>a.demo && a.reviewedAt) ? 3 : 0;
    const phase = step === 1 ? t.pending : step === 2 ? t.ready : step === 3 ? t.done : "";
    const nextRole = step === 1 ? ["nurse",t.switchNurse] : step === 2 ? ["doctor",t.switchDoctor] : step === 3 ? ["admin",t.switchAdmin] : null;
    container.innerHTML = `<section class="workflow-panel"><h2>${esc(t.title)}</h2><p>${esc(t.intro)}</p><div class="workflow-controls"><button type="button" data-work-action="start" ${demo ? "disabled" : ""}>${esc(t.start)}</button>${phase ? `<span class="workflow-phase">${esc(phase)}</span>` : ""}${nextRole && role !== nextRole[0] ? `<button type="button" data-role-view="${nextRole[0]}">${esc(nextRole[1])}</button>` : ""}</div>${role === "nurse" || role === "doctor" ? `<div class="workflow-queue">${actionable.length ? actionable.map(a=>`<article><div><strong>${esc(a.patient)}</strong><small>${esc(role === "nurse" ? t.pending : t.ready)}</small></div><button type="button" data-work-action="${role === "nurse" ? "ack" : "review"}" data-alert-key="${esc(a.key)}">${esc(role === "nurse" ? t.ack : t.review)}</button></article>`).join("") : `<p>${esc(t.noAlerts)}</p>`}</div>` : ""}</section><section class="workflow-panel"><h2>${esc(t.activity)}</h2><p>${esc(t.note)}</p><div class="workflow-timeline">${history.length ? history.map(e=>`<article><i></i><div><strong>${esc(t[e.type] || e.type)} · ${esc(e.patient)}</strong><small>${esc(t[e.actor] || e.actor)} · ${esc(new Date(e.time).toLocaleString(language === "ar" ? "ar-EG" : "en-US"))}</small></div></article>`).join("") : `<p>${esc(t.empty)}</p>`}</div></section>`;
  }
  document.addEventListener("workflow-updated", render);
  return { mount, record };
})();
