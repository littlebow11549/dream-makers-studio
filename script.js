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

  if (contactConfig.email || contactConfig.lineUrl) {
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
