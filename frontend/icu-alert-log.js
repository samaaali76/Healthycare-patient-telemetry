/* Alert history for the synthetic ICU simulation, scoped to this browser session. */
window.ICUAlertLog = (() => {
  const mergeMs = 60000;
  const maxEntries = 200;
  let entries = [], storageKey = "", sessionId = "", language = "en", dialog;
  const words = {
    en: { title: "Alert history", open: "View full alert history", close: "Close", empty: "No alerts recorded yet.", pending: "Awaiting review", acknowledged: "Acknowledged", acknowledge: "Acknowledge", active: "Active", resolved: "Resolved", first: "First seen", last: "Last seen", count: "Readings", at: "Acknowledged at", watch: "Watch", attention: "Attention", message: "Synthetic monitoring status", note: "Simulation history for this browser session. Repeated alerts within 60 seconds are grouped." },
    ar: { title: "سجل الإنذارات", open: "عرض سجل الإنذارات بالكامل", close: "إغلاق", empty: "لا توجد إنذارات مسجلة بعد.", pending: "بانتظار المراجعة", acknowledged: "تم تأكيد الاستلام", acknowledge: "تأكيد الاستلام", active: "نشط", resolved: "انتهى", first: "أول ظهور", last: "آخر ظهور", count: "القراءات", at: "وقت تأكيد الاستلام", watch: "مراقبة", attention: "انتباه", message: "حالة المراقبة الاصطناعية", note: "سجل المحاكاة لهذه الجلسة في المتصفح. تُدمج الإنذارات المتكررة خلال ٦٠ ثانية." }
  };
  const escape = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[ch]));
  const text = () => words[language === "ar" ? "ar" : "en"];
  const date = value => new Date(value).toLocaleString(language === "ar" ? "ar-EG" : "en-US", { month:"short", day:"numeric", hour:"2-digit", minute:"2-digit", second:"2-digit" });
  function load(session) {
    const key = "nbda-icu-alert-log:" + session;
    if (key === storageKey) return;
    storageKey = key; sessionId = session;
    try { entries = JSON.parse(sessionStorage.getItem(key) || "[]"); } catch { entries = []; }
    if (!Array.isArray(entries)) entries = [];
  }
  function save() {
    entries = entries.slice(-maxEntries);
    try { sessionStorage.setItem(storageKey, JSON.stringify(entries)); } catch { /* Keep the current session in memory. */ }
  }
  function ingest(beds, session, lang) {
    load(session); language = lang;
    const now = Date.now();
    const current = new Map(beds.filter(b => b.status === "watch" || b.status === "attention").map(b => [b.id, b.status]));
    for (const entry of entries) {
      if (!entry.demo && entry.active && (current.get(entry.patient) !== entry.severity || now - entry.lastSeen > mergeMs)) entry.active = false;
    }
    for (const [patient, severity] of current) {
      let entry = entries.findLast(e => e.patient === patient && e.severity === severity && e.active);
      if (entry) {
        entry.lastSeen = now; entry.count++;
        continue;
      }
      entry = entries.findLast(e => e.patient === patient && e.severity === severity && now - e.lastSeen <= mergeMs);
      if (entry) {
        entry.active = true; entry.lastSeen = now; entry.count++; entry.acknowledgedAt = null;
        entry.reviewedAt = null;
      } else {
        entries.push({ key: globalThis.crypto?.randomUUID?.() || `${now}-${Math.random()}`, patient, severity, firstSeen: now, lastSeen: now, count: 1, active: true, acknowledgedAt: null });
      }
      window.WorkflowDemo?.record(session, "created", patient, "system");
    }
    save(); refreshDialog();
    return entries.slice().sort((a,b) => a.lastSeen - b.lastSeen);
  }
  function card(entry) {
    const t = text();
    return `<article class="icu-alert log-${escape(entry.severity)}"><i></i><div><span class="icu-alert-meta"><b>${escape(entry.patient)}</b><em>${escape(t[entry.severity])}</em></span><strong>${escape(t.message)} · ${escape(t[entry.severity])}</strong><small>${escape(t.first)} · ${escape(date(entry.firstSeen))}</small><small>${escape(t.last)} · ${escape(date(entry.lastSeen))} · ${escape(t.count)} ${entry.count}</small><span class="icu-log-state">${escape(entry.active ? t.active : t.resolved)} · ${escape(entry.acknowledgedAt ? t.acknowledged : t.pending)}</span>${entry.acknowledgedAt ? `<small>${escape(t.at)} · ${escape(date(entry.acknowledgedAt))}</small>` : `<button type="button" class="icu-log-ack" data-log-ack="${escape(entry.key)}">${escape(t.acknowledge)}</button>`}</div></article>`;
  }
  function refreshDialog() {
    if (!dialog?.open) return;
    const t = text();
    const focusedKey = dialog.contains(document.activeElement) ? document.activeElement.dataset.logAck : null;
    const scrollTop = dialog.scrollTop;
    dialog.innerHTML = `<header><div><h2>${escape(t.title)}</h2><p>${escape(t.note)}</p></div><button type="button" data-log-close>${escape(t.close)}</button></header><div class="icu-log-list">${entries.length ? entries.slice().sort((a,b) => b.lastSeen-a.lastSeen).map(card).join("") : `<p>${escape(t.empty)}</p>`}</div>`;
    if (focusedKey) Array.from(dialog.querySelectorAll("[data-log-ack]")).find(button => button.dataset.logAck === focusedKey)?.focus({ preventScroll: true });
    dialog.scrollTop = scrollTop;
  }
  function open() {
    if (!dialog) {
      dialog = document.createElement("dialog"); dialog.className = "icu-log-dialog";
      document.body.append(dialog);
    }
    dialog.showModal(); refreshDialog();
  }
  function changed() {
    save(); refreshDialog();
    document.dispatchEvent(new CustomEvent("icu-alert-log-changed", { detail: entries.slice().sort((a,b) => a.lastSeen - b.lastSeen) }));
    document.dispatchEvent(new CustomEvent("workflow-updated"));
  }
  function acknowledge(session, key) {
    load(session);
    const entry = entries.find(e => e.key === key);
    if (!entry || entry.acknowledgedAt) return;
    entry.acknowledgedAt = Date.now();
    window.WorkflowDemo?.record(session, "acknowledged", entry.patient, "nurse");
    changed();
  }
  function review(session, key) {
    load(session);
    const entry = entries.find(e => e.key === key);
    if (!entry?.acknowledgedAt || entry.reviewedAt) return;
    entry.reviewedAt = Date.now();
    if (entry.demo) entry.active = false;
    window.WorkflowDemo?.record(session, "reviewed", entry.patient, "doctor");
    changed();
  }
  function createDemo(session) {
    load(session);
    if (entries.some(e => e.demo && !e.reviewedAt)) return;
    const now = Date.now(), patient = "DEMO-001";
    entries.push({ key: globalThis.crypto?.randomUUID?.() || `${now}-${Math.random()}`, patient, severity:"attention", firstSeen:now, lastSeen:now, count:1, active:true, demo:true, acknowledgedAt:null, reviewedAt:null });
    window.WorkflowDemo?.record(session, "created", patient, "system");
    changed();
  }
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-log-open], [data-log-close], [data-log-ack]");
    if (!button) return;
    if (button.hasAttribute("data-log-open")) { open(); return; }
    if (button.hasAttribute("data-log-close")) { dialog?.close(); return; }
    acknowledge(sessionId, button.dataset.logAck);
  });
  return { ingest, card, acknowledge, review, createDemo, list: session => { load(session); return entries.slice(); }, openLabel: () => text().open };
})();
