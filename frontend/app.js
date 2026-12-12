(() => {

const NAV = ["overview", "explore", "vitals", "models", "about"];
const ICONS = {
  overview: '<svg viewBox="0 0 24 24"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z"/></svg>',
  explore: '<svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5M8 11h5M10.5 8.5v5"/></svg>',
  vitals: '<svg viewBox="0 0 24 24"><path d="M2 12h4l2.2-6 4.2 12 2.6-8 1.6 2H22"/></svg>',
  models: '<svg viewBox="0 0 24 24"><path d="M4 19V9m5 10V5m6 14v-7m5 7V3"/><path d="M2 21h20"/></svg>',
  about: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg>'
};
const IMAGES = {
  hero: "https://images.unsplash.com/photo-1688565631550-ff8aa569f71a?auto=format&fit=crop&w=1500&q=85",
  telemetry: "https://images.unsplash.com/photo-1770836037412-0dbb782e11e8?auto=format&fit=crop&w=1400&q=85",
  care: "https://images.unsplash.com/photo-1758691461973-553db5285280?auto=format&fit=crop&w=1200&q=85",
};
const I18N = {
  en: {
    nav: { overview: "Home", explore: "Data Exploration", vitals: "Vital Signs", models: "Models", about: "About" },
    cohort: "PhysioNet 2019 · Research cohort", language: "Language", loading: "Loading telemetry insights…", academic: "Academic project · Not for clinical diagnosis",
    heroTitle: "Healthcare Intelligence Dashboard", heroSubtitle: "Monitor patient telemetry and explore early sepsis prediction insights.",
    sample: "100-patient processed sample", fullCohort: "Full cohort · saved project summary", patients: "Total Patients", records: "Hourly Records", sepsisRecords: "Sepsis Records", sepsisPatients: "Sepsis Patients", researchDataset: "PhysioNet 2019 dataset",
    overview: "Overview", overviewHint: "The cohort KPIs come from the saved full-dataset summary. Patient-level charts use the available processed sample.",
    sepsisDistribution: "Sepsis vs Non-Sepsis", sepsisDistributionSub: "Hourly records in the available sample", patientAge: "Patient Age Distribution", patientAgeSub: "One age value per patient", datasetPipeline: "Dataset & Model Pipeline", pipelineText: "Hourly ICU telemetry is prepared with PySpark, split by patient, and used to compare Logistic Regression and Random Forest for a six-hour early-sepsis horizon.",
    dataExploration: "Explore the patient cohort", dataExplorationSub: "Use the filters to inspect demographics, completeness, and feature relationships.", filters: "Cohort filters", ageGroup: "Age group", gender: "Gender", sepsisStatus: "Sepsis status", all: "All", under40: "Under 40", age4059: "40–59", age6079: "60–79", age80: "80+", female: "Female", male: "Male", unknown: "Unknown", nonSepsis: "Non-Sepsis", sepsis: "Sepsis", showing: "Showing", patientsCount: "patients", ageDistribution: "Age distribution", genderDistribution: "Gender distribution", missingValues: "Missing values by feature", correlation: "Vital-sign correlation", sampleNote: "These charts use the processed 100-patient Parquet sample. The full cohort numbers above come from saved Spark outputs.",
    vitalMonitoring: "Patient vital signs", vitalMonitoringSub: "Choose a patient and vital sign to review hourly telemetry.", patient: "Patient", vital: "Vital sign", hr: "Heart rate", o2: "Oxygen saturation", sbp: "Systolic blood pressure", map: "Mean arterial pressure", dbp: "Diastolic blood pressure", resp: "Respiratory rate", temp: "Temperature", glucose: "Glucose", average: "Sample mean", median: "Sample median", missing: "Missing values", acrossSepsis: "Mean values by sepsis label", hourlyTrend: "Hourly patient trend", selectPatient: "Select a patient to view the time series", hour: "ICU hour", value: "Value",
    lastReading: "Latest reading", trendChange: "Change across stay", colorKey: "Vital sign color key", rise: "increase", fall: "decrease", stable: "little change", darkMode: "Dark", lightMode: "Light",
    modelsTitle: "Model evaluation", modelsSub: "Saved test-set evaluation results from the project notebook.", performance: "Performance", confusion: "Confusion matrices", featureImportance: "Feature importance", prediction: "Prediction demo", threshold: "Threshold analysis", logistic: "Logistic Regression", randomForest: "Random Forest", accuracy: "Accuracy", precision: "Precision", recall: "Recall", f1: "F1-score", prauc: "PR-AUC", rocauc: "ROC-AUC", model: "Model", metric: "Metric", compare: "Compare models", actual: "Actual", predicted: "Predicted", positive: "Positive", negative: "Negative", truePositive: "True positive", trueNegative: "True negative", falsePositive: "False positive", falseNegative: "False negative", testMatrixNote: "Confusion-matrix counts are saved notebook outputs from the test split.",
    featureTitle: "Random Forest feature importance", featureSubtitle: "Relative contribution scores for the trained model.", relativeImportance: "Relative importance", topFeatures: "Top 3 features", relianceWarning: "ICULOS has very high importance in this model. Feature importance shows model reliance; it does not establish a causal or clinical effect.",
    predictTitle: "Estimate a six-hour sepsis risk", predictSub: "Enter one hypothetical hourly observation and run the saved Spark Random Forest model.", educationalOnly: "Educational demonstration only. Do not enter real patient data or use this output for care decisions.", age: "Age", genderCode: "Gender code · 0 female / 1 male", hospitalTime: "Days since hospital admission", icuHours: "Hours in ICU", unit1: "Unit 1", unit2: "Unit 2", unitUnknown: "Unit unknown", thresholdLabel: "Classification threshold", runPrediction: "Estimate risk", calculating: "Calculating…", predictionLoading: "Starting the Spark model and calculating the estimate. Its first run can take a little longer.", predictionWorkerError: "Spark could not connect to its local Python worker. Restart the app and try again.", risk: "Estimated probability", modelOutput: "Model output", modelPositive: "Positive at selected threshold", modelNegative: "Negative at selected threshold", modelCallout: "A positive model output is not a diagnosis.", predictionFailed: "Prediction failed. Check that the Spark model is available.",
    thresholdTitle: "Threshold trade-off", thresholdSub: "Explore the saved Logistic Regression test-set results across decision thresholds.", chosenThreshold: "Selected threshold", predictedPositive: "Approx. predicted positive records", roundedMetrics: "Source metrics were rounded in the notebook, so the estimated positive count is approximate. Threshold values describe this saved test-set analysis.",
    aboutTitle: "About NBDA", aboutSub: "A research dashboard for healthcare telemetry and early sepsis modeling.", datasetTitle: "Dataset", datasetText: "PhysioNet 2019 Sepsis Challenge hourly ICU records. The current processed sample contains 100 patients; saved cohort KPIs describe 40,336 patients and 1,552,210 records.", pipelineTitle: "Processing & modeling", pipelineText2: "PySpark is used for data processing, patient-level train/test split, median imputation, feature scaling, and Spark ML models. The target represents sepsis within the next six ICU hours.", limitationTitle: "Limitations", limitationText: "Sepsis observations are rare and the saved precision is low. Results are for an academic demonstration, have not been clinically validated, and are not a medical device.", tech: "Python · PySpark · Spark MLlib · HTML · CSS · JavaScript",
    apiError: "Could not load project data. Start the app from the project folder using python app.py.", emptyTrend: "No rows for this patient and feature.", noSample: "Processed sample was not found. Run the notebook preprocessing step first.", noImportance: "Feature-importance data is missing.",
  },
  ar: {
    nav: { overview: "الرئيسية", explore: "استكشاف البيانات", vitals: "العلامات الحيوية", models: "النماذج", about: "عن NBDA" },
    cohort: "PhysioNet 2019 · مجموعة بحثية", language: "اللغة", loading: "جارٍ تحميل بيانات المرضى…", academic: "مشروع أكاديمي · ليس للتشخيص الطبي",
    heroTitle: "لوحة معلومات الرعاية الصحية", heroSubtitle: "تابعي قياسات المرضى واستكشفي نتائج التنبؤ المبكر بالإنتان.",
    sample: "عينة معالجة من 100 مريض", fullCohort: "المجموعة الكاملة · ملخص المشروع المحفوظ", patients: "إجمالي المرضى", records: "سجلات بالساعة", sepsisRecords: "سجلات الإنتان", sepsisPatients: "مرضى ظهر لديهم إنتان", researchDataset: "بيانات PhysioNet 2019",
    overview: "نظرة عامة", overviewHint: "مؤشرات المجموعة الكاملة من الملخص المحفوظ. رسوم المرضى مبنية على العينة المعالجة المتاحة.",
    sepsisDistribution: "الإنتان مقابل غير المصابين", sepsisDistributionSub: "سجلات بالساعة في العينة المتاحة", patientAge: "توزيع أعمار المرضى", patientAgeSub: "عمر واحد لكل مريض", datasetPipeline: "البيانات وخط النمذجة", pipelineText: "تُجهّز القياسات الحيوية بالساعة باستخدام PySpark، ويُقسّم التدريب على مستوى المريض، ثم تُقارن نماذج Logistic Regression وRandom Forest للتنبؤ خلال ست ساعات.",
    dataExploration: "استكشاف مجموعة المرضى", dataExplorationSub: "استخدمي عوامل التصفية لفحص الخصائص السكانية واكتمال البيانات والارتباطات.", filters: "عوامل التصفية", ageGroup: "الفئة العمرية", gender: "النوع", sepsisStatus: "حالة الإنتان", all: "الكل", under40: "أقل من 40", age4059: "40–59", age6079: "60–79", age80: "80+", female: "أنثى", male: "ذكر", unknown: "غير معروف", nonSepsis: "بدون إنتان", sepsis: "إنتان", showing: "يعرض", patientsCount: "مريضًا", ageDistribution: "توزيع الأعمار", genderDistribution: "توزيع النوع", missingValues: "القيم المفقودة حسب الخاصية", correlation: "ارتباط العلامات الحيوية", sampleNote: "الرسوم مبنية على عينة Parquet المعالجة (100 مريض). مؤشرات المجموعة الكاملة مأخوذة من مخرجات Spark المحفوظة.",
    vitalMonitoring: "العلامات الحيوية للمريض", vitalMonitoringSub: "اختاري مريضًا وعلامة حيوية لمراجعة القياسات بالساعة.", patient: "المريض", vital: "العلامة الحيوية", hr: "معدل ضربات القلب", o2: "تشبع الأكسجين", sbp: "ضغط الدم الانقباضي", map: "متوسط الضغط الشرياني", dbp: "ضغط الدم الانبساطي", resp: "معدل التنفس", temp: "درجة الحرارة", glucose: "الجلوكوز", average: "متوسط العينة", median: "وسيط العينة", missing: "القيم المفقودة", acrossSepsis: "متوسط القياسات حسب حالة الإنتان", hourlyTrend: "تغير القياس خلال الإقامة", selectPatient: "اختاري مريضًا لعرض السلسلة الزمنية", hour: "ساعة العناية", value: "القياس",
    lastReading: "آخر قراءة", trendChange: "التغير خلال الإقامة", colorKey: "دليل ألوان العلامات الحيوية", rise: "ارتفاع", fall: "انخفاض", stable: "تغير بسيط", darkMode: "داكن", lightMode: "فاتح",
    modelsTitle: "تقييم النماذج", modelsSub: "نتائج التقييم المحفوظة من تشغيل الـNotebook على مجموعة الاختبار.", performance: "الأداء", confusion: "مصفوفات الالتباس", featureImportance: "أهمية الخصائص", prediction: "تجربة التنبؤ", threshold: "تحليل العتبة", logistic: "Logistic Regression", randomForest: "Random Forest", accuracy: "الدقة", precision: "الإحكام", recall: "الاستدعاء", f1: "مقياس F1", prauc: "PR-AUC", rocauc: "ROC-AUC", model: "النموذج", metric: "المقياس", compare: "مقارنة النماذج", actual: "الحالة الفعلية", predicted: "التوقع", positive: "إيجابي", negative: "سلبي", truePositive: "إيجابي صحيح", trueNegative: "سلبي صحيح", falsePositive: "إيجابي كاذب", falseNegative: "سلبي كاذب", testMatrixNote: "أعداد مصفوفة الالتباس من مخرجات مجموعة الاختبار المحفوظة في الـNotebook.",
    featureTitle: "أهمية الخصائص في Random Forest", featureSubtitle: "درجات الاعتماد النسبي للنموذج المدرّب.", relativeImportance: "الأهمية النسبية", topFeatures: "أهم 3 خصائص", relianceWarning: "أهمية ICULOS مرتفعة جدًا في هذا النموذج. أهمية الخاصية توضّح اعتماد النموذج عليها ولا تثبت علاقة سببية أو تأثيرًا طبيًا.",
    predictTitle: "تقدير خطر الإنتان خلال ست ساعات", predictSub: "أدخلي قياسًا افتراضيًا بالساعة وشغّلي نموذج Random Forest المحفوظ بصيغة Spark.", educationalOnly: "للعرض الأكاديمي فقط. لا تدخلي بيانات مرضى حقيقية ولا تستخدمي النتيجة لاتخاذ قرار رعاية.", age: "العمر", genderCode: "النوع · 0 أنثى / 1 ذكر", hospitalTime: "الأيام منذ دخول المستشفى", icuHours: "ساعات العناية المركزة", unit1: "الوحدة 1", unit2: "الوحدة 2", unitUnknown: "الوحدة غير معروفة", thresholdLabel: "عتبة التصنيف", runPrediction: "احسبي الاحتمال", calculating: "جارٍ الحساب…", predictionLoading: "جارٍ تشغيل نموذج Spark وحساب التقدير. قد يستغرق التشغيل الأول وقتًا أطول قليلًا.", predictionWorkerError: "تعذر اتصال Spark بعامل Python المحلي. أعيدي تشغيل التطبيق ثم حاولي مرة أخرى.", risk: "الاحتمال المقدّر", modelOutput: "نتيجة النموذج", modelPositive: "إيجابي عند العتبة المحددة", modelNegative: "سلبي عند العتبة المحددة", modelCallout: "النتيجة الإيجابية للنموذج ليست تشخيصًا.", predictionFailed: "فشل التنبؤ. تحققي من توفر نموذج Spark.",
    thresholdTitle: "تأثير عتبة القرار", thresholdSub: "استكشفي نتائج Logistic Regression المحفوظة عند عتبات مختلفة.", chosenThreshold: "العتبة المحددة", predictedPositive: "عدد السجلات الإيجابية التقريبي", roundedMetrics: "المقاييس المصدرية مقربة في الـNotebook، لذلك عدد التوقعات الإيجابية تقريبي. النتائج تصف تحليل مجموعة الاختبار المحفوظة.",
    aboutTitle: "عن NBDA", aboutSub: "لوحة بحثية لقياسات الرعاية الصحية ونمذجة الإنتان المبكر.", datasetTitle: "البيانات", datasetText: "سجلات وحدات العناية المركزة بالساعة من تحدي PhysioNet 2019. العينة المعالجة الحالية تضم 100 مريض؛ أما مؤشرات المجموعة المحفوظة فتصف 40,336 مريضًا و1,552,210 سجلًا.", pipelineTitle: "المعالجة والنمذجة", pipelineText2: "يُستخدم PySpark لمعالجة البيانات وتقسيم المرضى بين التدريب والاختبار وتعويض القيم المفقودة وتقييس الخصائص وتدريب نماذج Spark ML. الهدف هو توقع الإنتان خلال الساعات الست التالية.", limitationTitle: "القيود", limitationText: "سجلات الإنتان نادرة والإحكام المحفوظ منخفض. النتائج أكاديمية ولم تخضع للتحقق السريري، والتطبيق ليس جهازًا طبيًا.", tech: "Python · PySpark · Spark MLlib · HTML · CSS · JavaScript",
    apiError: "تعذر تحميل بيانات المشروع. شغّلي التطبيق من مجلد المشروع بالأمر python app.py.", emptyTrend: "لا توجد قياسات لهذا المريض وهذه العلامة.", noSample: "لم يتم العثور على العينة المعالجة. شغّلي خطوة المعالجة في الـNotebook أولًا.", noImportance: "بيانات أهمية الخصائص غير متاحة.",
  },
};

const state = { language: localStorage.getItem("nbda-language") || "en", theme: localStorage.getItem("nbda-theme") || "light", page: "overview", modelTab: "performance", overview: null, models: null, vitalFeature: "HR", selectedPatient: "", filters: { age_group: "All", gender: "All", sepsis: "All" }, threshold: .5, prediction: null };
const app = document.getElementById("app");
const $ = (s, root = document) => root.querySelector(s);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
const number = (v) => new Intl.NumberFormat(state.language === "ar" ? "ar-EG" : "en-US").format(Number(v || 0));
const percent = (v, digits = 1) => `${(Number(v || 0) * 100).toFixed(digits)}%`;
const t = (key) => I18N[state.language][key] ?? key;
const endpoint = async (path) => { const response = await fetch(path); if (!response.ok) throw new Error(`${response.status} ${response.statusText}`); return response.json(); };

function setDocumentLanguage() {
  document.documentElement.lang = state.language;
  document.documentElement.dir = state.language === "ar" ? "rtl" : "ltr";
  $("#language-select").value = state.language;
  document.documentElement.dataset.theme = state.theme;
  const themeButton=$("#theme-toggle");themeButton.setAttribute("aria-pressed",String(state.theme==="dark"));themeButton.querySelector(".theme-icon").textContent=state.theme==="dark"?"☀":"☾";themeButton.querySelector(".theme-label").textContent=t(state.theme==="dark"?"lightMode":"darkMode");themeButton.setAttribute("aria-label",t(state.theme==="dark"?"lightMode":"darkMode"));
  document.querySelectorAll("[data-i18n]").forEach((node)=>{const key=node.dataset.i18n;if(I18N[state.language][key])node.textContent=I18N[state.language][key]});
}

function renderNavigation() {
  $("#navigation").innerHTML = NAV.map((id) => `<a class="nav-link ${id === state.page ? "active" : ""}" href="#${id}" data-page="${id}"><span class="nav-icon" aria-hidden="true">${ICONS[id]}</span><span>${t("nav")[id]}</span></a>`).join("");
}

function welcome(title, subtitle, meta = t("sample")) {
  return `<section class="welcome ${state.page==="overview"?"welcome-home":""}"><div class="welcome-copy"><div class="eyebrow">NBDA / ${NAV.indexOf(state.page) + 1 || 1} · ${esc(t("cohort"))}</div><h1>${esc(title)}</h1><p>${esc(subtitle)}</p></div>${state.page==="overview"?heroArtwork():""}<div class="welcome-meta">◷ &nbsp;${esc(meta)}</div></section>`;
}
function heroArtwork(){const credit=state.language==="ar"?"تصوير César Badilla · Unsplash":"Photo by César Badilla · Unsplash";const badge=state.language==="ar"?"تحليلات القياسات الحيوية":"TELEMETRY INSIGHTS";return `<figure class="hero-art"><img src="${IMAGES.hero}" alt="${state.language==="ar"?"طبيب يراجع شاشة لمراقبة العلامات الحيوية":"Clinician reviewing a patient vital-sign monitor"}" fetchpriority="high"><span class="hero-photo-wash"></span><svg class="hero-ecg" viewBox="0 0 520 130" aria-hidden="true"><path d="M8 69h105l24-4 22-44 37 93 35-69 24 26h78l24-3 22-39 30 72 27-36h99"/></svg><span class="hero-live"><i></i>${badge}</span><figcaption><a href="https://unsplash.com/photos/a-man-in-scrubs-and-a-stethoscope-looking-at-a-monitor-0Fv4M2hSZJU" target="_blank" rel="noreferrer">${credit}</a></figcaption></figure>`}
function section(title, subtitle = "") { return `<div class="section-heading"><div><h2>${esc(title)}</h2>${subtitle ? `<p>${esc(subtitle)}</p>` : ""}</div></div>`; }
function kpi(label, value, note, extra = "", icon = "✦") { return `<article class="kpi ${extra}"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon" aria-hidden="true">${icon}</span></div><div class="kpi-value" data-count-final="${esc(value)}">${esc(value)}</div><div class="kpi-foot">${esc(note)}</div></article>`; }
function card(title, content, subtitle = "", extra = "") { return `<article class="card ${extra}"><div class="card-head"><div><h3>${esc(title)}</h3>${subtitle ? `<p>${esc(subtitle)}</p>` : ""}</div></div>${content}</article>`; }
function formatCohort(value) { return Number(value) >= 1e6 ? `${(Number(value) / 1e6).toFixed(2)}M` : number(value); }

function barChart(data, options = {}) {
  const values = data?.values || [];
  const labels = data?.labels || [];
  if (!values.length) return `<div class="empty-note">${esc(t("noSample"))}</div>`;
  const max = Math.max(...values, 1);
  const palette=["#4f7fed","#5d8ff0","#64a5ed","#69b6df","#718fdf","#7b7de4","#8d72df","#a078dc"];
  const bars = values.map((value, i) => `<div class="chart-bar" title="${esc(labels[i])}: ${number(value)}" style="height:${Math.max(3, value / max * 100)}%;background:${options.color || `linear-gradient(180deg,${palette[i%palette.length]},${palette[(i+1)%palette.length]})`};animation-delay:${Math.min(i * 16, 220)}ms"></div>`).join("");
  return `<div class="chart-bars" role="img" aria-label="${esc(options.aria || "Distribution chart")}">${bars}</div><div class="chart-xlabels"><span>${esc(labels[0] || "")}</span><span>${esc(labels[Math.floor(labels.length / 2)] || "")}</span><span>${esc(labels.at(-1) || "")}</span></div>${options.caption ? `<div class="chart-caption">${esc(options.caption)}</div>` : ""}`;
}

function donutChart(counts, labels = [t("nonSepsis"), t("sepsis")], positiveColor = "#dc6877", baseColor = "#557fed") {
  const non = Number(counts["Non-Sepsis"] || 0), yes = Number(counts.Sepsis || 0), total = non + yes;
  const angle = total ? (yes / total * 360).toFixed(2) : 0;
  return `<div class="donut-wrap"><div class="donut" style="background:conic-gradient(${positiveColor} ${angle}deg,${baseColor} 0)"><div class="donut-center"><strong>${percent(total ? yes / total : 0, 1)}</strong><span>${esc(labels[1])}</span></div></div><div class="legend"><div class="legend-row"><i class="legend-dot" style="background:${baseColor}"></i><span>${esc(labels[0])}</span><strong>${number(non)}</strong></div><div class="legend-row"><i class="legend-dot" style="background:${positiveColor}"></i><span>${esc(labels[1])}</span><strong>${number(yes)}</strong></div></div></div>`;
}

async function renderOverview() {
  const data = state.overview || (state.overview = await endpoint("/api/overview"));
  const full = data.full_cohort || {}, sample = data.sample || {};
  app.innerHTML = `${welcome(t("heroTitle"), t("heroSubtitle"), t("researchDataset"))}${section(t("overview"), t("overviewHint"))}<div class="kpi-grid">${kpi(t("patients"), number(full.total_patients || sample.patients), t("fullCohort"), "", "♙")}${kpi(t("records"), formatCohort(full.total_records || sample.records), t("fullCohort"), "", "▤")}${kpi(t("sepsisRecords"), number(full.sepsis_records || sample.sepsis_records), t("fullCohort"), "sepsis", "⌁")}${kpi(t("sepsisPatients"), number(full.sepsis_patients || sample.sepsis_patients), t("fullCohort"), "sepsis", "♥")}</div><div class="card-grid overview-charts" style="margin-top:17px">${card(t("sepsisDistribution"), donutChart(sample.labels || {},undefined,"#dc6877","#557fed"), t("sepsisDistributionSub"))}${card(t("patientAge"), barChart(sample.age_histogram, {aria:t("patientAgeSub")}), t("patientAgeSub"))}<div class="summary-card" style="grid-column:1/-1"><h3>${esc(t("datasetPipeline"))}</h3><p>${esc(t("pipelineText"))}</p><div class="summary-points"><span>PhysioNet 2019</span><span>PySpark</span><span>Logistic Regression</span><span>Random Forest</span><span>6-hour horizon</span></div></div></div>`;
  animateKpis();
}
function animateKpis(){const locale=state.language==="ar"?"ar-EG":"en-US";app.querySelectorAll(".kpi-value[data-count-final]").forEach((node,index)=>{const final=node.dataset.countFinal;const ascii=final.replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[٬,]/g,"").replace(/٫/g,".");const target=parseFloat(ascii),suffix=/M$/i.test(ascii)?"M":"";if(!Number.isFinite(target))return;const precision=(ascii.match(/\.(\d+)/)||[])[1]?.length||0,start=performance.now(),delay=index*75,duration=850;const tick=now=>{const p=Math.min(1,Math.max(0,(now-start-delay)/duration)),ease=1-Math.pow(1-p,3);node.textContent=new Intl.NumberFormat(locale,{maximumFractionDigits:precision,minimumFractionDigits:precision}).format(target*ease)+suffix;if(p<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)})}

function exploreFilters() {
  return `<div class="toolbar"><div class="field"><label for="age-filter">${esc(t("ageGroup"))}</label><select id="age-filter">${[["All",t("all")],["Under 40",t("under40")],["40–59",t("age4059")],["60–79",t("age6079")],["80+",t("age80")]].map(([v,l])=>`<option value="${v}" ${state.filters.age_group===v?"selected":""}>${l}</option>`).join("")}</select></div><div class="field"><label for="gender-filter">${esc(t("gender"))}</label><select id="gender-filter">${[["All",t("all")],["Female",t("female")],["Male",t("male")],["Unknown",t("unknown")]].map(([v,l])=>`<option value="${v}" ${state.filters.gender===v?"selected":""}>${l}</option>`).join("")}</select></div><div class="field"><label for="sepsis-filter">${esc(t("sepsisStatus"))}</label><select id="sepsis-filter">${[["All",t("all")],["Non-Sepsis",t("nonSepsis")],["Sepsis",t("sepsis")]].map(([v,l])=>`<option value="${v}" ${state.filters.sepsis===v?"selected":""}>${l}</option>`).join("")}</select></div><p class="toolbar-note">${esc(t("sampleNote"))}</p></div>`;
}

async function renderExplore() {
  const params = new URLSearchParams(state.filters);
  const data = await endpoint(`/api/explore?${params}`);
  app.innerHTML = `${welcome(t("dataExploration"),t("dataExplorationSub"))}${section(t("filters"))}${exploreFilters()}<div class="section-heading"><p>${esc(t("showing"))} <strong>${number(data.patients)}</strong> ${esc(t("patientsCount"))} · ${number(data.records)} records</p></div><div class="card-grid">${card(t("ageDistribution"),barChart(data.age_histogram),t("patientAgeSub"))}${card(t("genderDistribution"),donutChart({"Non-Sepsis":data.gender_counts?.Female||0,Sepsis:data.gender_counts?.Male||0},[t("female"),t("male")],"#0e9992","#315f7c"),`${t("unknown")}: ${number(data.gender_counts?.Unknown||0)}`)}${card(t("missingValues"),`<div class="hbar-list missing-values-chart">${(data.missing||[]).map(x=>hbar(x.feature,x.percent,100,`${x.percent.toFixed(1)}%`,"#6882db")).join("")}</div>`,"", "wide")}${card(t("correlation"),heatmap(data.correlation),"", "wide")}</div>`;
  ["age-filter","gender-filter","sepsis-filter"].forEach((id)=>$(`#${id}`).addEventListener("change",(e)=>{state.filters[{"age-filter":"age_group","gender-filter":"gender","sepsis-filter":"sepsis"}[id]]=e.target.value;renderExplore().catch(showError);}));
}

function hbar(label, value, max, display = `${value}`, color = "#149b91") {
  const width = Math.max(0,Math.min(100,Number(value)/Math.max(1,max)*100));
  return `<div class="hbar-row"><span class="hbar-label" title="${esc(label)}">${esc(label)}</span><div class="hbar-track"><div class="hbar-fill" style="width:${width}%;background:${color}"></div></div><span class="hbar-value">${esc(display)}</span></div>`;
}

function heatmap(correlation) {
  if (!correlation?.features?.length) return "";
  const features=correlation.features, values=correlation.values, cols=features.length+1;
  const head=`<div class="heat-row" style="--cols:${cols}"><span class="heat-cell heat-label"></span>${features.map(x=>`<span class="heat-cell heat-label" title="${esc(x)}">${esc(x)}</span>`).join("")}</div>`;
  const rows=features.map((row,i)=>`<div class="heat-row" style="--cols:${cols}"><span class="heat-cell heat-label">${esc(row)}</span>${features.map((col,j)=>{const val=Number(values[i][j]||0),magnitude=Math.abs(val),a=Math.min(.78,magnitude*.76),bg=val>=0?`rgba(75,114,232,${a})`:`rgba(220,104,119,${a})`,text=state.theme==="dark"?(magnitude>.48?"#ffffff":"#d7e0fa"):(magnitude>.48?"#fff":"#293c68");return `<span class="heat-cell" style="background:${bg};color:${text}" title="${esc(row)} × ${esc(col)}: ${val.toFixed(2)}">${val.toFixed(2)}</span>`}).join("")}</div>`).join("");
  return `<div class="heat-grid" style="--cols:${cols}">${head}${rows}</div>`;
}

const VITAL_KEYS = ["HR","O2Sat","SBP","MAP","DBP","Resp","Temp","Glucose"];
const VITAL_NAMES = {HR:"hr",O2Sat:"o2",SBP:"sbp",MAP:"map",DBP:"dbp",Resp:"resp",Temp:"temp",Glucose:"glucose"};
const VITAL_COLORS={HR:"#5879e8",O2Sat:"#35a4dc",SBP:"#836be0",MAP:"#6574d9",DBP:"#9a70d8",Resp:"#3f9bc1",Temp:"#d87688",Glucose:"#6490d8"};
async function renderVitals() {
  const params=new URLSearchParams({feature:state.vitalFeature}); if(state.selectedPatient)params.set("patient_id",state.selectedPatient);
  const data=await endpoint(`/api/vitals?${params}`); const m=data.metadata||{};
  if(data.patients?.length&&(!state.selectedPatient||!data.patients.includes(state.selectedPatient))){state.selectedPatient=data.patients[0];return renderVitals()}
  const trend=data.trend||[],readings=trend.map(row=>Number(row[state.vitalFeature])).filter(Number.isFinite),first=readings[0],last=readings.at(-1),delta=last-first,deltaPct=first?delta/Math.abs(first)*100:0,trendLabel=Math.abs(deltaPct)<2?t("stable"):delta>0?t("rise"):t("fall"),color=VITAL_COLORS[state.vitalFeature]||"#5879e8",hasPatient=Boolean(state.selectedPatient);
  const latestValue=hasPatient&&Number.isFinite(last)?`${number(last)} ${m.unit}`:"—",deltaValue=hasPatient&&Number.isFinite(delta)?`${delta>0?"+":""}${number(delta)} ${m.unit} · ${trendLabel}`:"—";
  const legend=`<div class="vital-color-key"><strong>${esc(t("colorKey"))}</strong><div>${VITAL_KEYS.map(key=>`<span><i style="--key-color:${VITAL_COLORS[key]}"></i>${esc(t(VITAL_NAMES[key]))}</span>`).join("")}</div></div>`;
  app.innerHTML=`${welcome(t("vitalMonitoring"),t("vitalMonitoringSub"))}<div class="toolbar vital-toolbar"><div class="vital-display"><span class="vital-emblem" style="--vital-color:${color}">${vitalIcon(state.vitalFeature)}</span><span><strong>${esc(t(VITAL_NAMES[state.vitalFeature]))}</strong><small>${esc(m.label||state.vitalFeature)} · ${esc(m.unit||"")}</small></span></div><div class="field"><label for="patient-select">${esc(t("patient"))}</label><select id="patient-select"><option value="">${esc(t("selectPatient"))}</option>${data.patients.map(id=>`<option value="${esc(id)}" ${id===state.selectedPatient?"selected":""}>${esc(id)}</option>`).join("")}</select></div><div class="field"><label for="vital-select">${esc(t("vital"))}</label><select id="vital-select">${VITAL_KEYS.map(key=>`<option value="${key}" ${key===state.vitalFeature?"selected":""}>${esc(t(VITAL_NAMES[key]))} (${key})</option>`).join("")}</select></div><span class="filter-chip">${esc(m.unit||"")}</span></div><div class="vital-insights"><article class="vital-insight" style="--insight-color:${color}"><span>${esc(t("lastReading"))}</span><strong>${esc(latestValue)}</strong><small>${esc(state.selectedPatient)}</small></article><article class="vital-insight" style="--insight-color:${color}"><span>${esc(t("trendChange"))}</span><strong>${esc(deltaValue)}</strong><small>${esc(state.selectedPatient?`${number(readings.length)} ${t("hour")}`:"")}</small></article></div><div class="stat-row">${statCard(t("average"),`${data.mean} ${m.unit}`)}${statCard(t("median"),`${data.median} ${m.unit}`)}${statCard(t("missing"),`${data.missing_percent}%`)}</div><div class="card-grid">${card(t("hourlyTrend"),`${trend.length?lineChart(trend,"ICULOS",state.vitalFeature,color):`<div class="empty-note">${esc(state.selectedPatient?t("emptyTrend"):t("selectPatient"))}</div>`}${legend}`,`${state.selectedPatient?esc(state.selectedPatient):""} · ${esc(t(VITAL_NAMES[state.vitalFeature]))} (${esc(m.unit)})`)}${card(t("acrossSepsis"),`<div class="hbar-list">${Object.entries(data.means_by_sepsis||{}).map(([label,val])=>hbar(label,val,Math.max(...Object.values(data.means_by_sepsis||{})),`${val} ${m.unit}`,label==="Sepsis"?"#dc6877":color)).join("")}</div>`,`${esc(t(VITAL_NAMES[state.vitalFeature]))} (${esc(m.unit)})`)}</div>`;
  $("#patient-select").addEventListener("change",e=>{state.selectedPatient=e.target.value;renderVitals().catch(showError)});
  $("#vital-select").addEventListener("change",e=>{state.vitalFeature=e.target.value;renderVitals().catch(showError)});
}
function statCard(label,value){return `<div class="stat"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`}
function vitalIcon(feature){const paths={HR:'<path d="M2 12h4l2.5-6 4.3 12 3-8 2.2 2H22"/>',O2Sat:'<path d="M12 3s7 7.1 7 12a7 7 0 1 1-14 0c0-4.9 7-12 7-12Z"/><path d="M9 16c.5 1.2 1.5 1.8 3 2"/>',SBP:'<circle cx="12" cy="12" r="8"/><path d="M12 12 17 8M8 17h8"/>',MAP:'<path d="M4 18a8 8 0 1 1 16 0"/><path d="m12 13 4-4M7 18h10"/>',DBP:'<path d="M12 20s-8-4.7-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.3-8 10-8 10Z"/>',Resp:'<path d="M12 4v7m0-1c-2-4-6-4-7-1-2 5-1 9 3 10 3 0 4-3 4-7m0-2c2-4 6-4 7-1 2 5 1 9-3 10-3 0-4-3-4-7"/>',Temp:'<path d="M14 14.7V5a3 3 0 0 0-6 0v9.7a5 5 0 1 0 6 0Z"/><path d="M11 8v9"/>',Glucose:'<path d="M12 3s7 7.1 7 12a7 7 0 1 1-14 0c0-4.9 7-12 7-12Z"/><path d="M9 14h6"/>'};return `<svg viewBox="0 0 24 24" role="presentation">${paths[feature]||paths.HR}</svg>`}

function lineChart(rows,xKey,yKey,color="#5879e8") {
  if(!rows?.length)return `<div class="empty-note">${esc(t("emptyTrend"))}</div>`;
  const w=680,h=250,pad={l:38,r:18,t:12,b:30},xs=rows.map(r=>Number(r[xKey])),ys=rows.map(r=>Number(r[yKey])).filter(Number.isFinite);
  if(!ys.length)return `<div class="empty-note">${esc(t("emptyTrend"))}</div>`;
  const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys),yrange=Math.max(ymax-ymin,1);
  const coords=rows.filter(r=>Number.isFinite(Number(r[yKey]))).map(r=>({x:pad.l+(Number(r[xKey])-xmin)/Math.max(1,xmax-xmin)*(w-pad.l-pad.r),y:h-pad.b-(Number(r[yKey])-ymin)/yrange*(h-pad.t-pad.b),v:Number(r[yKey]),hour:Number(r[xKey])}));
  const points=coords.map(p=>`${p.x},${p.y}`).join(" "),first=coords[0],last=coords[coords.length-1];
  const area=coords.length?`${first.x},${h-pad.b} ${points} ${last.x},${h-pad.b}`:"";
  const yTicks=[0,.5,1].map(fr=>{const val=ymin+yrange*fr,y=h-pad.b-fr*(h-pad.t-pad.b);return `<line x1="${pad.l}" y1="${y}" x2="${w-pad.r}" y2="${y}" stroke="#dfe6f5" stroke-dasharray="4 6"/><text x="${pad.l-8}" y="${y+3}" text-anchor="end" fill="#65759a" font-size="10">${val.toFixed(0)}</text>`}).join("");
  const markers=coords.map(p=>`<circle class="vital-point" cx="${p.x}" cy="${p.y}" r="4.5" fill="white" stroke="${color}" stroke-width="2"><title>${esc(t("hour"))} ${p.hour}: ${p.v}</title></circle>`).join("");
  return `<svg class="line-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(t("hourlyTrend"))}"><defs><linearGradient id="vital-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="${color}" stop-opacity=".25"/><stop offset="100%" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>${yTicks}<polygon points="${area}" fill="url(#vital-area)"/><polyline class="vital-line" points="${points}" fill="none" stroke="${color}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>${markers}<text x="${pad.l}" y="${h-6}" fill="#6a7b99" font-size="10">${xmin} ${esc(t("hour"))}</text><text x="${w-pad.r}" y="${h-6}" text-anchor="end" fill="#6a7b99" font-size="10">${xmax}</text></svg>`;
}

async function renderModels() {
  const data=state.models||(state.models=await endpoint("/api/models"));
  const tabs=[["performance",t("performance")],["confusion",t("confusion")],["importance",t("featureImportance")],["prediction",t("prediction")],["threshold",t("threshold")]];
  app.innerHTML=`${welcome(t("modelsTitle"),t("modelsSub"))}<div class="model-tabs" role="tablist">${tabs.map(([id,label])=>`<button class="model-tab ${state.modelTab===id?"active":""}" data-model-tab="${id}" role="tab" aria-selected="${state.modelTab===id}">${esc(label)}</button>`).join("")}</div><div id="model-content"></div>`;
  $$("[data-model-tab]").forEach(btn=>btn.addEventListener("click",()=>{state.modelTab=btn.dataset.modelTab;renderModels().catch(showError)}));
  const target=$("#model-content");
  if(state.modelTab==="performance") target.innerHTML=renderPerformance(data);
  else if(state.modelTab==="confusion")target.innerHTML=renderConfusion(data);
  else if(state.modelTab==="importance")target.innerHTML=renderImportance(data);
  else if(state.modelTab==="prediction")renderPrediction(target);
  else renderThreshold(target);
}
function $$(selector,root=document){return [...root.querySelectorAll(selector)]}
function renderPerformance(data){
  const names={Accuracy:t("accuracy"),Precision:t("precision"),Recall:t("recall"),F1_Score:t("f1"),PR_AUC:t("prauc"),ROC_AUC:t("rocauc")};
  const cards=(data.comparison||[]).map(model=>`<article class="model-card"><h3>${esc(model.Model)}</h3><div class="metric-list">${Object.entries(names).map(([key,label])=>`<div class="metric-item ${["Recall","F1_Score","PR_AUC"].includes(key)?"metric-priority":""}"><span>${esc(label)}</span><strong>${percent(model[key],2)}</strong></div>`).join("")}</div></article>`).join("");
  return `${section(t("compare"),t("modelsSub"))}<div class="model-cards">${cards}</div>${card(t("testMatrixNote"),`<div class="notice">${esc(t("testMatrixNote"))}</div>`)}`;
}
function renderConfusion(data){
  return `<div class="card-grid">${Object.entries(data.confusion_matrices||{}).map(([name,m])=>card(name,`<table class="matrix"><thead><tr><th></th><th>${esc(t("predicted"))}<br>${esc(t("negative"))}</th><th>${esc(t("predicted"))}<br>${esc(t("positive"))}</th></tr></thead><tbody><tr><th>${esc(t("actual"))}<br>${esc(t("negative"))}</th><td class="tn">${number(m.tn)}</td><td class="fp">${number(m.fp)}</td></tr><tr><th>${esc(t("actual"))}<br>${esc(t("positive"))}</th><td class="fn">${number(m.fn)}</td><td class="tp">${number(m.tp)}</td></tr></tbody></table>`,`${esc(t("trueNegative"))} · ${esc(t("falsePositive"))} · ${esc(t("falseNegative"))} · ${esc(t("truePositive"))}`)).join("")}</div><p class="chart-caption">${esc(t("testMatrixNote"))}</p>`;
}
function renderImportance(data){
  const list=data.feature_importance||[]; if(!list.length)return `<div class="empty-note">${esc(t("noImportance"))}</div>`;
  const max=Math.max(...list.map(x=>x.Importance)); const sorted=[...list].sort((a,b)=>b.Importance-a);
  return `${section(t("topFeatures"))}<div class="model-cards">${sorted.slice(0,3).map(x=>`<div class="top-feature"><span>${esc(x.Feature)}</span><strong>${percent(x.Importance,2)}</strong></div>`).join("")}</div>${card(t("featureTitle"),`<div class="hbar-list">${sorted.map(x=>hbar(x.Feature,x.Importance,max,percent(x.Importance,2))).join("")}</div>`,t("relativeImportance"))}<div class="notice" style="margin-top:14px">${esc(t("relianceWarning"))}</div>`;
}

const PREDICT_FIELDS = [
  ["HR","hr",85,0,300,1],["O2Sat","o2",97,0,100,1],["SBP","sbp",120,0,350,1],["MAP","map",80,0,250,1],["DBP","dbp",65,0,220,1],["Resp","resp",18,0,100,1],["Age","age",60,0,120,1],["Gender","genderCode",0,0,1,1],["HospAdmTime","hospitalTime",-1,-3650,0,1],["ICULOS","icuHours",24,1,300,1],["Unit1","unit1",0,0,1,1],["Unit2","unit2",0,0,1,1],["Unit_Unknown","unitUnknown",1,0,1,1],
];
function renderPrediction(target){
  const fields=PREDICT_FIELDS.map(([key,label,value,min,max,step])=>`<div class="field"><label for="p-${key}">${esc(t(label))} <span class="ltr">${key}</span></label><input id="p-${key}" name="${key}" type="number" min="${min}" max="${max}" step="${step}" value="${value}" required></div>`).join("");
  const visualCopy=state.language==="ar"?"من إشارات المريض إلى تقدير بحثي للست ساعات التالية":"From patient signals to a six-hour research estimate";
  const photoCredit=state.language==="ar"?"الصورة: Vitaly Gariev · Unsplash":"Photo: Vitaly Gariev · Unsplash";
  target.innerHTML=`${section(t("predictTitle"),t("predictSub"))}<div class="notice">${esc(t("educationalOnly"))}</div><div class="prediction-layout"><aside class="prediction-visual"><img src="${IMAGES.care}" alt="${state.language==="ar"?"طبيب ومريضة يراجعان معلومات على جهاز لوحي":"Clinician and patient reviewing information on a tablet"}" loading="lazy"><span class="prediction-wash"></span><div class="prediction-visual-copy"><span class="prediction-orbit">${aboutIcon("prediction")}</span><strong>${esc(visualCopy)}</strong><small>${esc(photoCredit)}</small></div></aside><div class="prediction-form-panel">${card(t("prediction"),`<form id="prediction-form"><div class="form-grid">${fields}<div class="field"><label for="p-threshold">${esc(t("thresholdLabel"))}</label><input id="p-threshold" type="number" min=".05" max=".95" step=".01" value=".50" required></div></div><div class="prediction-status" id="prediction-status" role="status" aria-live="polite" hidden></div><div style="margin-top:15px"><button class="primary-btn" type="submit">${esc(t("runPrediction"))}</button></div></form><div id="prediction-result"></div>`,"Random Forest · Spark MLlib")}</div></div>`;
  $("#prediction-form",target).addEventListener("submit",async e=>{
    e.preventDefault();const form=new FormData(e.currentTarget),body={};
    for(const [key] of PREDICT_FIELDS)body[key]=Number(form.get(key));body.threshold=Number($("#p-threshold").value);
    const button=$("button[type=submit]",e.currentTarget),status=$("#prediction-status",target);button.disabled=true;button.textContent=t("calculating");status.hidden=false;status.className="prediction-status is-loading";status.textContent=t("predictionLoading");
    try{const res=await fetch("/api/predict",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const result=await res.json();if(!res.ok)throw new Error(result.detail||`HTTP ${res.status}`);state.prediction=result;const yes=result.predicted_positive;$("#prediction-result").innerHTML=`<div class="risk-result ${yes?"positive":""}"><div><div class="kpi-label">${esc(t("risk"))} · ${result.horizon_hours}h</div><div class="risk-meter"><span style="width:${Math.max(0,Math.min(100,result.probability*100))}%"></span></div><p class="chart-caption">${esc(t("modelCallout"))}</p></div><div style="text-align:end"><div class="risk-score">${percent(result.probability,1)}</div><span class="filter-chip">${esc(yes?t("modelPositive"):t("modelNegative"))}</span></div></div>`;status.hidden=true;status.textContent=""}
    catch(err){const detail=String(err.message||err),workerFailure=detail.includes("Python worker failed to connect back"),shortDetail=workerFailure?t("predictionWorkerError"):detail.slice(0,240);status.className="prediction-status is-error";status.textContent=`${t("predictionFailed")} ${shortDetail}`}
    finally{button.disabled=false;button.textContent=t("runPrediction")}
  });
}

async function renderThreshold(target){
  const response=await endpoint("/api/threshold"),points=response.points;const selected=state.threshold;
  const p=interpolate(points,"precision",selected),r=interpolate(points,"recall",selected),f=interpolate(points,"f1",selected),positiveCount=Math.round((r*2779)/Math.max(p,.0001));
  target.innerHTML=`${section(t("thresholdTitle"),t("thresholdSub"))}<div class="toolbar"><div class="field" style="max-width:340px"><label for="threshold-range">${esc(t("chosenThreshold"))}: <strong id="threshold-value">${Math.round(selected*100)}%</strong></label><input id="threshold-range" type="range" min=".1" max=".9" step=".01" value="${selected}"></div></div><div class="threshold-stats">${thresholdStat(t("precision"),percent(p,2))}${thresholdStat(t("recall"),percent(r,2))}${thresholdStat(t("f1"),percent(f,2))}${thresholdStat(t("predictedPositive"),`~${number(positiveCount)}`)}</div>${card("Logistic Regression",thresholdChart(points,selected),t("metric"))}<div class="notice" style="margin-top:14px">${esc(t("roundedMetrics"))}</div>`;
  $("#threshold-range",target).addEventListener("change",e=>{state.threshold=Number(e.target.value);renderThreshold(target).catch(showError)});
}
function thresholdStat(label,value){return `<div class="threshold-stat"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`}
function interpolate(points,key,x){let i=points.findIndex(p=>p.threshold>=x);if(i<=0)return points[0][key];const a=points[i-1],b=points[i],ratio=(x-a.threshold)/(b.threshold-a.threshold);return a[key]+ratio*(b[key]-a[key]);}
function thresholdChart(points,current){
  const w=720,h=260,p={l:42,r:22,t:15,b:35},colors={precision:"#557fed",recall:"#37a8d8",f1:"#dc6877"},series=["precision","recall","f1"];
  const lines=series.map(key=>{const d=points.map((pt,i)=>`${i?"L":"M"} ${p.l+(pt.threshold-.1)/.8*(w-p.l-p.r)} ${h-p.b-pt[key]*(h-p.t-p.b)}`).join(" ");return `<path d="${d}" fill="none" stroke="${colors[key]}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`}).join("");
  const ygrid=[0,.25,.5,.75,1].map(v=>{const y=h-p.b-v*(h-p.t-p.b);return `<line x1="${p.l}" x2="${w-p.r}" y1="${y}" y2="${y}" stroke="#dfe6f5"/><text x="${p.l-8}" y="${y+3}" text-anchor="end" fill="#65759a" font-size="10">${Math.round(v*100)}%</text>`}).join("");
  const xlabels=points.map(pt=>`<text x="${p.l+(pt.threshold-.1)/.8*(w-p.l-p.r)}" y="${h-10}" text-anchor="middle" fill="#73899a" font-size="9">${pt.threshold.toFixed(1)}</text>`).join("");const x=p.l+(current-.1)/.8*(w-p.l-p.r);
  return `<svg class="threshold-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Threshold precision recall and F1 chart">${ygrid}${lines}<line x1="${x}" x2="${x}" y1="${p.t}" y2="${h-p.b}" stroke="#63749b" stroke-dasharray="4 4"/>${xlabels}<text x="${p.l}" y="12" fill="#557fed" font-size="10">● ${esc(t("precision"))}</text><text x="${p.l+120}" y="12" fill="#37a8d8" font-size="10">● ${esc(t("recall"))}</text><text x="${p.l+235}" y="12" fill="#dc6877" font-size="10">● ${esc(t("f1"))}</text></svg>`;
}

function renderAbout(){const flow=state.language==="ar"?["قياسات حيوية","تجهيز البيانات","نموذج ML","توقع ٦ ساعات"]:["Vital signals","Data prep","ML model","6-hour outlook"];app.innerHTML=`${welcome(t("aboutTitle"),t("aboutSub"))}<div class="about-grid"><article class="about-card"><span class="about-icon">${aboutIcon("dataset")}</span><h3>${esc(t("datasetTitle"))}</h3><p>${esc(t("datasetText"))}</p></article><article class="about-card"><span class="about-icon">${aboutIcon("pipeline")}</span><h3>${esc(t("pipelineTitle"))}</h3><p>${esc(t("pipelineText2"))}</p></article><article class="about-card"><span class="about-icon">${aboutIcon("limits")}</span><h3>${esc(t("limitationTitle"))}</h3><p>${esc(t("limitationText"))}</p></article></div><figure class="about-photo"><img src="${IMAGES.telemetry}" alt="${state.language==="ar"?"متخصص صحي يضبط شاشة مراقبة طبية":"Healthcare professional adjusting a clinical monitor"}" loading="lazy"><span class="about-photo-wash"></span><figcaption><strong>${state.language==="ar"?"القياسات الحيوية في سياقها الطبي":"Patient telemetry in a clinical setting"}</strong><a href="https://unsplash.com/photos/a-person-adjusts-a-medical-monitor-in-a-tiled-room-Scr5C6EGz9I" target="_blank" rel="noreferrer">${state.language==="ar"?"الصورة: Alexander Mass · Unsplash":"Photo: Alexander Mass · Unsplash"}</a></figcaption></figure><section class="pipeline-card"><div class="pipeline-copy"><span class="eyebrow">NBDA · WORKFLOW</span><h2>${esc(t("pipelineTitle"))}</h2><p>${esc(t("pipelineText"))}</p></div><div class="pipeline-flow" dir="${state.language==="ar"?"rtl":"ltr"}">${flow.map((label,i)=>`<div class="pipeline-node"><span>${aboutIcon(["dataset","pipeline","model","prediction"][i])}</span><strong>${esc(label)}</strong></div>${i<3?'<i class="pipeline-link" aria-hidden="true"></i>':""}`).join("")}</div></section><div class="summary-card tech-card" style="margin-top:15px"><h3>${esc(t("tech"))}</h3><p>Python API · PySpark · Spark MLlib · Responsive NBDA interface</p><div class="summary-points"><span>PhysioNet 2019</span><span>PySpark</span><span>Logistic Regression</span><span>Random Forest</span></div></div>`;}
function aboutIcon(name){const paths={dataset:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>',pipeline:'<path d="M4 12h4l2-5 4 10 2-5h4"/>',limits:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',model:'<path d="M5 19V9m7 10V5m7 14v-7M3 21h18"/>',prediction:'<path d="M4 16 9 11l4 3 7-8"/><path d="M15 6h5v5"/>'};return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]||paths.dataset}</svg>`}

async function render(){
  setDocumentLanguage();renderNavigation();
  try{
    if(state.page==="overview")await renderOverview();
    else if(state.page==="explore")await renderExplore();
    else if(state.page==="vitals")await renderVitals();
    else if(state.page==="models")await renderModels();
    else renderAbout();
  }catch(error){showError(error)}
}
function showToast(message){const toast=$("#toast");toast.textContent=message;toast.classList.add("show");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove("show"),5000)}
function showError(error){app.innerHTML=`<div class="welcome"><div><div class="eyebrow">NBDA / API</div><h1>${esc(t("apiError"))}</h1><p class="ltr">${esc(error.message||error)}</p></div></div>`;}

$("#language-select").addEventListener("change",e=>{state.language=e.target.value;localStorage.setItem("nbda-language",state.language);render()});
$("#theme-toggle").addEventListener("click",()=>{state.theme=state.theme==="dark"?"light":"dark";localStorage.setItem("nbda-theme",state.theme);setDocumentLanguage()});
$("#navigation").addEventListener("click",event=>{const link=event.target.closest("a[data-page]");if(link){event.preventDefault();state.page=link.dataset.page;const update=()=>render();if(document.startViewTransition&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){document.startViewTransition(update).finished.catch(()=>{});}else{update().catch(showError)}window.scrollTo({top:0,behavior:"smooth"})}});
setDocumentLanguage();
render().catch(showError);
})();