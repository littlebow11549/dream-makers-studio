const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [
  ...scope.querySelectorAll(selector),
];

const getFieldValue = (selector) => {
  const field = $(selector);
  if (!field) return "未填寫";

  if (field instanceof HTMLSelectElement) {
    return field.selectedOptions[0]?.textContent.trim() || "未填寫";
  }

  return field.value.trim() || "未填寫";
};

const showSummary = (container, output, content, block = "start") => {
  if (!container || !output) return;

  output.textContent = content;
  container.hidden = false;
  container.scrollIntoView({ behavior: "smooth", block });
};

const copyText = async ({
  text,
  status,
  successMessage,
  failureMessage,
  fallbackElement,
}) => {
  try {
    await navigator.clipboard.writeText(text);
    if (status) status.textContent = successMessage;
  } catch {
    if (fallbackElement) {
      const range = document.createRange();
      const selection = window.getSelection();

      range.selectNodeContents(fallbackElement);
      selection.removeAllRanges();
      selection.addRange(range);
    }

    if (status) status.textContent = failureMessage;
  }
};

// Mobile navigation
const menuButton = $(".menu-toggle");
const navigation = $(".nav-links");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  $$("a", navigation).forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });
}

// Homepage consultation summary
const startupForm = $("#startup-form");
const startupResult = $("#form-result");
const startupSummary = $("#summary");
const startupCopyStatus = $("#copy-status");

startupForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const content = [
    "【夢想成真創業所｜創業諮詢需求】",
    `目前階段：${getFieldValue("#stage")}`,
    `創業項目：${getFieldValue("#idea")}`,
    `最大困難：${getFieldValue("#challenge")}`,
    `希望協助：${getFieldValue("#service")}`,
    "",
    "希望進一步了解適合我的合作方式，謝謝。",
  ].join("\n");

  showSummary(startupResult, startupSummary, content, "nearest");
});

$("#copy-summary")?.addEventListener("click", () => {
  copyText({
    text: startupSummary?.textContent || "",
    status: startupCopyStatus,
    successMessage: "已複製，可以貼到 LINE 或 Email",
    failureMessage: "請手動複製反白內容",
    fallbackElement: startupSummary,
  });
});

// Newsletter interest
const subscribeForm = $("#subscribe-form");
const subscribeStatus = $("#subscribe-status");

subscribeForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  localStorage.setItem(
    "dream-makers-subscriber",
    getFieldValue("#subscriber-email"),
  );
  subscribeStatus.textContent =
    "已在這台裝置記錄。正式上線時可串接電子報服務。";
  subscribeForm.reset();
});

// Diagnosis questionnaire
const questionnaireForm = $("#diagnosis-questionnaire");
const questionnaireResult = $("#questionnaire-result");
const questionnaireSummary = $("#questionnaire-summary");
const questionnaireStatus = $("#questionnaire-status");

questionnaireForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const content = [
    "【夢想成真創業所｜90 分鐘創業診斷會前摘要】",
    "",
    "一、基本資料",
    `姓名／稱呼：${getFieldValue("#q-name")}`,
    `聯絡方式：${getFieldValue("#q-contact")}`,
    `目前身份：${getFieldValue("#q-role")}`,
    "",
    "二、創業現況",
    `目前階段：${getFieldValue("#q-stage")}`,
    `發展項目：${getFieldValue("#q-idea")}`,
    `創業動機：${getFieldValue("#q-motivation")}`,
    "",
    "三、客群與商品",
    `目標客群假設：${getFieldValue("#q-customer")}`,
    `商品／服務與價格：${getFieldValue("#q-offer")}`,
    `已有的市場證據：${getFieldValue("#q-evidence")}`,
    "",
    "四、資源與限制",
    `已有資源：${getFieldValue("#q-resources")}`,
    `每週可投入時間：${getFieldValue("#q-time")}`,
    `可投入預算：${getFieldValue("#q-budget")}`,
    `主要限制：${getFieldValue("#q-limit")}`,
    "",
    "五、本次診斷目標",
    `最想解決的核心問題：${getFieldValue("#q-core")}`,
    `希望 30 天內完成：${getFieldValue("#q-goal")}`,
    `補充背景：${getFieldValue("#q-note")}`,
    "",
    "聲明：已了解創業診斷為方向整理與行動建議，不保證營收或創業成果。",
  ].join("\n");

  showSummary(questionnaireResult, questionnaireSummary, content);
});

$("#copy-questionnaire")?.addEventListener("click", () => {
  copyText({
    text: questionnaireSummary?.textContent || "",
    status: questionnaireStatus,
    successMessage: "摘要已複製，可以貼到 LINE、Email 或備忘錄。",
    failureMessage: "瀏覽器無法自動複製，請手動選取上方內容。",
    fallbackElement: questionnaireSummary,
  });
});

$("#print-questionnaire")?.addEventListener("click", () => window.print());

// Editable diagnosis report
const report = $("#diagnosis-report");
const reportFields = $$("[data-field]", report || document);
const reportSaveStatus = $("#report-save-status");
const reportStorageKey = "dream-makers-diagnosis-report";
let reportSaveTimer;

const readStoredReport = () => {
  try {
    return JSON.parse(localStorage.getItem(reportStorageKey) || "{}");
  } catch {
    return {};
  }
};

if (report && reportFields.length) {
  const savedReport = readStoredReport();

  reportFields.forEach((field) => {
    const savedValue = savedReport[field.dataset.field];
    if (savedValue) field.innerHTML = savedValue;
  });

  const saveReport = () => {
    const reportData = Object.fromEntries(
      reportFields.map((field) => [field.dataset.field, field.innerHTML]),
    );

    localStorage.setItem(reportStorageKey, JSON.stringify(reportData));
    reportSaveStatus.textContent = "已自動儲存";
  };

  report.addEventListener("input", () => {
    reportSaveStatus.textContent = "儲存中…";
    window.clearTimeout(reportSaveTimer);
    reportSaveTimer = window.setTimeout(saveReport, 350);
  });
}

$("#print-report")?.addEventListener("click", () => window.print());

$("#copy-report")?.addEventListener("click", () => {
  copyText({
    text: report?.innerText || "",
    status: reportSaveStatus,
    successMessage: "文字版報告已複製",
    failureMessage: "無法自動複製，請手動選取報告內容",
    fallbackElement: report,
  });
});

$("#reset-report")?.addEventListener("click", () => {
  const confirmed = window.confirm("確定要清除目前儲存的報告內容嗎？");
  if (!confirmed) return;

  localStorage.removeItem(reportStorageKey);
  window.location.reload();
});

// Booking form
const bookingForm = $("#booking-form");
const bookingResult = $("#booking-result");
const bookingSummary = $("#booking-summary");
const bookingStatus = $("#booking-status");
const contactConfig = window.DREAM_MAKERS_CONTACT || {};

$$('#booking-form input[type="date"]').forEach((input) => {
  input.min = new Date().toISOString().split("T")[0];
});

if (bookingForm) {
  const requestedService = new URLSearchParams(window.location.search).get(
    "service",
  );
  const serviceSelect = $("#booking-service");
  const matchingOption = [...serviceSelect.options].find(
    (option) => option.value === requestedService,
  );

  if (matchingOption) serviceSelect.value = requestedService;
}

bookingForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const content = [
    "【夢想成真創業所｜預約申請】",
    `姓名／稱呼：${getFieldValue("#booking-name")}`,
    `聯絡方式：${getFieldValue("#booking-contact")}`,
    `希望服務：${getFieldValue("#booking-service")}`,
    "",
    "希望時段：",
    `第一選擇：${getFieldValue("#booking-date-1")}｜${getFieldValue("#booking-time-1")}`,
    `第二選擇：${getFieldValue("#booking-date-2")}｜${getFieldValue("#booking-time-2")}`,
    "",
    `目前最想解決的問題：${getFieldValue("#booking-challenge")}`,
    `補充事項：${getFieldValue("#booking-note")}`,
    "",
    "我了解此訊息為預約申請，仍需等待時間、服務內容與付款方式確認。",
  ].join("\n");

  showSummary(bookingResult, bookingSummary, content);

  const emailAction = $("#email-booking");
  const lineAction = $("#line-booking");
  const phoneAction = $("#phone-booking");
  const contactPending = $("#contact-pending");

  if (contactConfig.email) {
    const subject = encodeURIComponent("夢想成真創業所｜預約申請");
    const body = encodeURIComponent(content);

    emailAction.href = `mailto:${contactConfig.email}?subject=${subject}&body=${body}`;
    emailAction.hidden = false;
  }

  if (contactConfig.lineUrl) {
    lineAction.href = contactConfig.lineUrl;
    lineAction.textContent = `開啟 ${contactConfig.lineLabel || "LINE"}`;
    lineAction.hidden = false;
  }

  if (contactConfig.phone) {
    phoneAction.href = `tel:${contactConfig.phone}`;
    phoneAction.textContent = `撥打 ${contactConfig.phoneLabel || contactConfig.phone}`;
    phoneAction.hidden = false;
  }

  if (contactConfig.email || contactConfig.lineUrl || contactConfig.phone) {
    contactPending.hidden = true;
  }
});

$("#copy-booking")?.addEventListener("click", () => {
  copyText({
    text: bookingSummary?.textContent || "",
    status: bookingStatus,
    successMessage: "預約訊息已複製，現在可以貼到 LINE 或 Email。",
    failureMessage: "無法自動複製，請手動選取上方內容。",
    fallbackElement: bookingSummary,
  });
});

// Workshop interest form
const workshopForm = $("#workshop-form");
const workshopResult = $("#workshop-result");
const workshopSummary = $("#workshop-summary");
const workshopStatus = $("#workshop-status-message");

workshopForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const content = [
    "【夢想成真創業所｜免費創業健檢工作坊意願登記】",
    `姓名／稱呼：${getFieldValue("#workshop-name")}`,
    `聯絡方式：${getFieldValue("#workshop-contact")}`,
    `目前階段：${getFieldValue("#workshop-stage")}`,
    `偏好形式：${getFieldValue("#workshop-format")}`,
    `偏好時段：${getFieldValue("#workshop-time")}`,
    `希望解決的問題：${getFieldValue("#workshop-challenge")}`,
    "",
    "我了解此表單為活動意願登記，正式場次與名額仍需等待通知。",
  ].join("\n");

  showSummary(workshopResult, workshopSummary, content);
  localStorage.setItem("dream-makers-workshop-interest", content);
});

$("#copy-workshop")?.addEventListener("click", () => {
  copyText({
    text: workshopSummary?.textContent || "",
    status: workshopStatus,
    successMessage: "登記內容已複製，可以貼到 LINE、Email 或備忘錄。",
    failureMessage: "無法自動複製，請手動選取上方內容。",
    fallbackElement: workshopSummary,
  });
});

// Startup readiness assessment
$$(".score-options").forEach((container) => {
  const question = container.dataset.question;
  container.innerHTML = [0, 1, 2, 3, 4]
    .map((score) => `
      <label>
        <input type="radio" name="${question}" value="${score}" required>
        <span>${score}</span>
      </label>
    `)
    .join("");
});

const readinessCategories = {
  direction: {
    label: "方向與動機",
    questions: ["q1", "q2", "q3"],
    advice: "先寫出創業原因、理想工作方式，以及第一階段唯一要專注的方向。",
    actions: ["寫下一句創業動機", "選定一個主要方向", "列出暫時不做的三件事"],
  },
  customer: {
    label: "客群與需求",
    questions: ["q4", "q5", "q6"],
    advice: "停止猜測所有人的需求，先選一群能實際接觸的人並完成至少三次訪談。",
    actions: ["描述一位理想客戶", "列出他的三個困難", "約三位潛在客戶訪談"],
  },
  offer: {
    label: "商品與價格",
    questions: ["q7", "q8", "q9"],
    advice: "把能力縮小成一個明確成果，完成內容、範圍、價格與服務界線。",
    actions: ["寫出服務成果", "列出交付內容與限制", "估算工時成本並設定測試價"],
  },
  resources: {
    label: "資源與承擔",
    questions: ["q10", "q11", "q12"],
    advice: "確認能投入的時間、預算與合作缺口，避免用超出承受範圍的方式開始。",
    actions: ["安排每週固定創業時段", "設定預算上限", "區分自做與委外項目"],
  },
  action: {
    label: "行動與市場測試",
    questions: ["q13", "q14", "q15"],
    advice: "停止只在內部準備，做出簡單介紹版本並讓真實顧客看見。",
    actions: ["完成一頁服務介紹", "主動聯絡五位潛在顧客", "記錄每次回應與修正方向"],
  },
};

const readinessForm = $("#readiness-form");
const readinessResult = $("#readiness-result");
let readinessResultText = "";

readinessForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(readinessForm);
  const answered = [...formData.keys()].length;
  const formStatus = $("#readiness-form-status");

  if (answered < 15) {
    formStatus.textContent = `還有 ${15 - answered} 題尚未回答。`;
    return;
  }
  formStatus.textContent = "";

  const categoryScores = {};
  Object.entries(readinessCategories).forEach(([key, category]) => {
    categoryScores[key] = category.questions.reduce(
      (sum, question) => sum + Number(formData.get(question)),
      0,
    );
  });

  const total = Object.values(categoryScores).reduce((sum, score) => sum + score, 0);
  const weakestKey = Object.keys(categoryScores).reduce((weakest, key) =>
    categoryScores[key] < categoryScores[weakest] ? key : weakest,
  );
  const weakest = readinessCategories[weakestKey];

  let level;
  if (total <= 15) {
    level = ["Level 1｜想法探索期", "目前最重要的是釐清方向與資源，不建議急著投入大量製作費用。", "先參加免費創業健檢", "透過工作坊完成基本盤點，再判斷是否需要一對一診斷。", "workshop.html"];
  } else if (total <= 30) {
    level = ["Level 2｜方向整理期", "你已有部分基礎，但關鍵假設仍不夠清楚，容易同時做太多事情。", "進行 90 分鐘創業診斷", "聚焦客群、商品與優先路線，帶走可執行的行動建議。", "startup-diagnosis.html"];
  } else if (total <= 45) {
    level = ["Level 3｜啟動準備期", "你已具備開始條件，接下來要把方案做出來並建立測試節奏。", "申請 30 天創業啟動", "用四週完成定位、商品、推廣內容與第一次市場測試。", "startup-30days.html"];
  } else {
    level = ["Level 4｜市場驗證期", "你已具備良好基礎，重點應轉向數據、成交與流程優化。", "預約成長需求討論", "檢視目前瓶頸，評估品牌升級或長期陪跑。", "booking.html"];
  }

  $("#readiness-score").textContent = total;
  $("#readiness-level").textContent = level[0];
  $("#readiness-description").textContent = level[1];
  $("#readiness-weakest").textContent = weakest.label;
  $("#readiness-weakest-advice").textContent = weakest.advice;
  $("#readiness-actions").innerHTML = weakest.actions.map((action) => `<li>${action}</li>`).join("");
  $("#readiness-recommendation").textContent = level[2];
  $("#readiness-recommendation-copy").textContent = level[3];
  $("#readiness-cta").href = level[4];
  $("#readiness-cta").textContent = level[2];

  $("#readiness-bars").innerHTML = Object.entries(readinessCategories)
    .map(([key, category]) => `
      <div class="readiness-bar">
        <span>${category.label}</span>
        <div class="readiness-bar-track"><div class="readiness-bar-fill" style="width:${categoryScores[key] / 12 * 100}%"></div></div>
        <strong>${categoryScores[key]}/12</strong>
      </div>
    `)
    .join("");

  readinessResultText = [
    "【夢想成真創業所｜創業準備度檢測結果】",
    `總分：${total} / 60`,
    `目前階段：${level[0]}`,
    "",
    ...Object.entries(readinessCategories).map(([key, category]) => `${category.label}：${categoryScores[key]} / 12`),
    "",
    `最需要加強：${weakest.label}`,
    `建議：${weakest.advice}`,
    "",
    "未來七天優先任務：",
    ...weakest.actions.map((action, index) => `${index + 1}. ${action}`),
    "",
    `建議下一步：${level[2]}`,
  ].join("\n");

  localStorage.setItem("dream-makers-readiness-result", readinessResultText);
  readinessResult.hidden = false;
  readinessResult.scrollIntoView({ behavior: "smooth", block: "start" });
});

$("#copy-readiness")?.addEventListener("click", () => {
  copyText({
    text: readinessResultText,
    status: $("#readiness-copy-status"),
    successMessage: "檢測結果已複製。",
    failureMessage: "無法自動複製，請手動保存結果。",
    fallbackElement: readinessResult,
  });
});

$("#restart-readiness")?.addEventListener("click", () => {
  readinessForm.reset();
  readinessResult.hidden = true;
  readinessForm.scrollIntoView({ behavior: "smooth", block: "start" });
});

// Startup resource inventory
$$(".resource-status").forEach((container, index) => {
  const name = `resource-status-${index + 1}`;
  const options = [
    ["ready", "可立即使用"],
    ["build", "需要補強"],
    ["outsource", "適合委外"],
  ];
  container.innerHTML = options
    .map(([value, label]) => `
      <label>
        <input type="radio" name="${name}" value="${value}" required>
        <span>${label}</span>
      </label>
    `)
    .join("");
});

const inventoryForm = $("#resource-inventory-form");
const inventoryResult = $("#inventory-result");
let inventoryResultText = "";

inventoryForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const statusInputs = $$(".resource-status input:checked");
  const formStatus = $("#inventory-form-status");
  if (statusInputs.length < 7) {
    formStatus.textContent = `還有 ${7 - statusInputs.length} 類資源尚未選擇狀態。`;
    return;
  }
  formStatus.textContent = "";

  const noteIds = [
    "resource-skills-note",
    "resource-proof-note",
    "resource-network-note",
    "resource-tools-note",
    "resource-partners-note",
    "resource-time-note",
    "resource-money-note",
  ];
  const groups = { ready: [], build: [], outsource: [] };
  const records = $$(".resource-status").map((container, index) => {
    const label = container.dataset.resource;
    const status = container.querySelector("input:checked").value;
    const note = getFieldValue(`#${noteIds[index]}`);
    groups[status].push(label);
    return { label, status, note };
  });

  const fillList = (selector, items) => {
    $(selector).innerHTML = items.length
      ? items.map((item) => `<li>${item}</li>`).join("")
      : "<li>目前沒有</li>";
  };
  fillList("#inventory-ready-list", groups.ready);
  fillList("#inventory-build-list", groups.build);
  fillList("#inventory-outsource-list", groups.outsource);
  $("#inventory-ready-count").textContent = groups.ready.length;

  const strongest = records.find((record) => record.status === "ready")
    || records.find((record) => record.status === "build")
    || records[0];
  $("#inventory-strongest").textContent = strongest.label;
  $("#inventory-strongest-note").textContent = strongest.note;
  $("#inventory-action-copy").textContent = getFieldValue("#resource-next-action");

  let recommendation;
  if (groups.ready.length <= 2) {
    recommendation = [
      "先完成創業準備度檢測",
      "目前可直接使用的資源較少，先確認方向與投入條件，再決定需要補強什麼。",
      "readiness-check.html",
    ];
  } else if (groups.ready.length <= 4) {
    recommendation = [
      "進行 90 分鐘創業診斷",
      "你已有部分基礎，適合進一步組合資源、聚焦客群與第一個服務方案。",
      "startup-diagnosis.html",
    ];
  } else {
    recommendation = [
      "開始設計第一個商品",
      "你已具備足夠啟動資源，下一步應把優勢整理成可測試的商品或服務。",
      "startup-30days.html",
    ];
  }
  $("#inventory-recommendation").textContent = recommendation[0];
  $("#inventory-recommendation-copy").textContent = recommendation[1];
  $("#inventory-cta").textContent = recommendation[0];
  $("#inventory-cta").href = recommendation[2];

  const statusLabels = {
    ready: "可立即使用",
    build: "需要補強",
    outsource: "適合委外",
  };
  inventoryResultText = [
    "【夢想成真創業所｜創業資源盤點結果】",
    "",
    ...records.map((record) =>
      `${record.label}｜${statusLabels[record.status]}\n${record.note}`,
    ),
    "",
    `優先運用的資源：${getFieldValue("#resource-priority")}`,
    `適合委外或暫緩：${getFieldValue("#resource-delegate")}`,
    `未來七天行動：${getFieldValue("#resource-next-action")}`,
    "",
    `建議下一步：${recommendation[0]}`,
  ].join("\n\n");

  $("#inventory-summary-text").textContent = inventoryResultText;
  localStorage.setItem("dream-makers-resource-inventory", inventoryResultText);
  inventoryResult.hidden = false;
  inventoryResult.scrollIntoView({ behavior: "smooth", block: "start" });
});

$("#copy-inventory")?.addEventListener("click", () => {
  copyText({
    text: inventoryResultText,
    status: $("#inventory-copy-status"),
    successMessage: "資源盤點結果已複製。",
    failureMessage: "無法自動複製，請手動保存結果。",
    fallbackElement: $("#inventory-summary-text"),
  });
});

$("#print-inventory")?.addEventListener("click", () => window.print());

$("#restart-inventory")?.addEventListener("click", () => {
  inventoryForm.reset();
  inventoryResult.hidden = true;
  inventoryForm.scrollIntoView({ behavior: "smooth", block: "start" });
});

// First product planner
const productForm = $("#product-planner-form");
const productResult = $("#product-result");
const money = (value) => `NT$ ${Math.round(Number(value) || 0).toLocaleString("zh-TW")}`;

const calculateProductPrice = () => {
  const hours = Number($("#product-hours")?.value) || 0;
  const hourlyCost = Number($("#product-hourly-cost")?.value) || 0;
  const directCost = Number($("#product-direct-cost")?.value) || 0;
  const margin = Math.min(Number($("#product-margin")?.value) || 0, 80);
  const cost = hours * hourlyCost + directCost;
  const rawPrice = margin < 100 ? cost / (1 - margin / 100) : cost;
  const suggestedPrice = Math.ceil(rawPrice / 100) * 100;

  if ($("#product-cost-preview")) $("#product-cost-preview").textContent = money(cost);
  if ($("#product-price-preview")) $("#product-price-preview").textContent = money(suggestedPrice);
  return { cost, suggestedPrice };
};

["#product-hours", "#product-hourly-cost", "#product-direct-cost", "#product-margin"]
  .forEach((selector) => $(selector)?.addEventListener("input", calculateProductPrice));

const productDeadline = $("#product-test-deadline");
if (productDeadline) productDeadline.min = new Date().toISOString().split("T")[0];

let productResultText = "";
productForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const { cost, suggestedPrice } = calculateProductPrice();
  const testPrice = Number($("#product-test-price").value);
  const name = getFieldValue("#product-name");
  const customer = getFieldValue("#product-customer");
  const problem = getFieldValue("#product-problem");
  const outcome = getFieldValue("#product-outcome");

  $("#product-result-name").textContent = name;
  $("#product-result-price").textContent = money(testPrice);
  $("#product-positioning").textContent = `我協助${customer}，解決${problem}，讓他們能夠${outcome}。`;
  $("#product-result-customer").textContent = customer;
  $("#product-result-problem").textContent = problem;
  $("#product-result-outcome").textContent = outcome;

  productResultText = [
    "【夢想成真創業所｜第一版商品方案】",
    `商品名稱：${name}`,
    `一句話定位：我協助${customer}，解決${problem}，讓他們能夠${outcome}。`,
    "",
    "一、商品內容",
    `包含內容：\n${getFieldValue("#product-includes")}`,
    `進行方式：\n${getFieldValue("#product-process")}`,
    `交付成果：\n${getFieldValue("#product-deliverables")}`,
    "",
    "二、服務界線",
    `修改／回覆：${getFieldValue("#product-revisions")}`,
    `完成時間：${getFieldValue("#product-duration")}`,
    `不包含項目：\n${getFieldValue("#product-excludes")}`,
    `不適合對象：\n${getFieldValue("#product-not-for")}`,
    "",
    "三、成本與價格",
    `估算總成本：${money(cost)}`,
    `建議最低售價：${money(suggestedPrice)}`,
    `市場測試價：${money(testPrice)}`,
    "",
    "四、第一波市場測試",
    `測試對象／管道：\n${getFieldValue("#product-test-audience")}`,
    `測試名額：${getFieldValue("#product-test-slots")} 位`,
    `測試期限：${getFieldValue("#product-test-deadline")}`,
    `觀察訊號：\n${getFieldValue("#product-signals")}`,
    "",
    "提醒：價格試算未包含稅務、授權及特殊專案風險，正式報價前仍需確認工作範圍。",
  ].join("\n");

  $("#product-summary-text").textContent = productResultText;
  localStorage.setItem("dream-makers-first-offer", productResultText);
  productResult.hidden = false;
  productResult.scrollIntoView({ behavior: "smooth", block: "start" });
});

$("#copy-product")?.addEventListener("click", () => {
  copyText({
    text: productResultText,
    status: $("#product-copy-status"),
    successMessage: "商品方案已複製。",
    failureMessage: "無法自動複製，請手動保存方案。",
    fallbackElement: $("#product-summary-text"),
  });
});

$("#print-product")?.addEventListener("click", () => window.print());

$("#restart-product")?.addEventListener("click", () => {
  productForm.reset();
  calculateProductPrice();
  productResult.hidden = true;
  productForm.scrollIntoView({ behavior: "smooth", block: "start" });
});

// Free toolkit access and follow-up
const toolAccessForm = $("#tool-access-form");
const toolAccessResult = $("#tool-access-result");
const toolAccessSummary = $("#tool-access-summary");
let toolAccessText = "";

const toolkitSteps = [
  {
    number: "01",
    title: "創業準備度檢測",
    copy: "先判斷目前階段與最需要補強的面向。",
    href: "readiness-check.html",
  },
  {
    number: "02",
    title: "創業資源盤點表",
    copy: "整理能立即使用、需要補強與適合委外的資源。",
    href: "resource-inventory.html",
  },
  {
    number: "03",
    title: "第一個商品規劃表",
    copy: "完成客群、成果、內容、價格與市場測試版本。",
    href: "product-planner.html",
  },
];

toolAccessForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const stage = $("#tool-user-stage").value;
  const paths = {
    idea: {
      intro: "你目前適合從第一步完整開始，先確認方向，再整理資源與商品。",
      order: toolkitSteps,
      followUp: ["完成免費創業健檢工作坊", "如果工具仍無法幫你聚焦，可以先透過免費工作坊整理問題。", "workshop.html"],
    },
    direction: {
      intro: "你已有初步方向，建議先盤點資源，再用檢測確認缺口，最後設計商品。",
      order: [toolkitSteps[1], toolkitSteps[0], toolkitSteps[2]],
      followUp: ["預約 90 分鐘創業診斷", "完成三個工具後，可帶著結果進行一對一診斷，縮短釐清時間。", "startup-diagnosis.html"],
    },
    offer: {
      intro: "你已準備進入商品設計，先完成商品規劃，再用資源盤點確認交付能力。",
      order: [toolkitSteps[2], toolkitSteps[1], toolkitSteps[0]],
      followUp: ["申請 30 天創業啟動", "若需要把商品、介紹頁與市場測試一起完成，可進入 30 天陪跑。", "startup-30days.html"],
    },
    testing: {
      intro: "你已進入市場測試階段，建議快速檢查商品與資源後，直接安排真實顧客測試。",
      order: [toolkitSteps[2], toolkitSteps[0], toolkitSteps[1]],
      followUp: ["預約成長需求討論", "將工具結果與市場回饋整理後，可討論品牌、網站或長期陪跑需求。", "booking.html"],
    },
  };
  const selected = paths[stage];

  $("#tool-path-intro").textContent = selected.intro;
  $("#tool-path-cards").innerHTML = selected.order.map((step) => `
    <article>
      <span>STEP ${step.number}</span>
      <h3>${step.title}</h3>
      <p>${step.copy}</p>
      <a href="${step.href}">開啟工具 →</a>
    </article>
  `).join("");
  $("#tool-follow-up-title").textContent = selected.followUp[0];
  $("#tool-follow-up-copy").textContent = selected.followUp[1];
  $("#tool-follow-up-cta").textContent = selected.followUp[0];
  $("#tool-follow-up-cta").href = selected.followUp[2];

  toolAccessText = [
    "【夢想成真創業所｜免費創業工具使用清單】",
    `姓名／稱呼：${getFieldValue("#tool-user-name")}`,
    `聯絡方式：${getFieldValue("#tool-user-contact")}`,
    `目前階段：${getFieldValue("#tool-user-stage")}`,
    `最大困難：${getFieldValue("#tool-user-challenge")}`,
    "",
    "建議使用順序：",
    ...selected.order.map((step, index) => `${index + 1}. ${step.title}｜${step.copy}`),
    "",
    `完成後建議：${selected.followUp[0]}`,
    selected.followUp[1],
  ].join("\n");

  toolAccessSummary.textContent = toolAccessText;
  localStorage.setItem("dream-makers-toolkit-access", toolAccessText);
  toolAccessResult.hidden = false;
  toolAccessResult.scrollIntoView({ behavior: "smooth", block: "start" });
});

$("#copy-tool-access")?.addEventListener("click", () => {
  copyText({
    text: toolAccessText,
    status: $("#tool-access-status"),
    successMessage: "工具使用清單已複製。",
    failureMessage: "無法自動複製，請手動保存清單。",
    fallbackElement: toolAccessSummary,
  });
});
