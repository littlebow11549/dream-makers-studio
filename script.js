const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-links");

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(open));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });
}

const startupForm = document.querySelector("#startup-form");
const result = document.querySelector("#form-result");
const summary = document.querySelector("#summary");
const copyButton = document.querySelector("#copy-summary");
const copyStatus = document.querySelector("#copy-status");

startupForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const content = [
    "【夢想成真創業所｜創業諮詢需求】",
    `目前階段：${document.querySelector("#stage").value}`,
    `創業項目：${document.querySelector("#idea").value.trim()}`,
    `最大困難：${document.querySelector("#challenge").value.trim()}`,
    `希望協助：${document.querySelector("#service").value}`,
    "",
    "希望進一步了解適合我的合作方式，謝謝。"
  ].join("\n");

  summary.textContent = content;
  result.hidden = false;
  result.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

copyButton?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(summary.textContent);
    copyStatus.textContent = "已複製，可以貼到 LINE 或 Email";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(summary);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = "請手動複製反白內容";
  }
});

const subscribeForm = document.querySelector("#subscribe-form");
const subscribeStatus = document.querySelector("#subscribe-status");

subscribeForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.querySelector("#subscriber-email").value.trim();
  localStorage.setItem("dream-makers-subscriber", email);
  subscribeStatus.textContent = "已在這台裝置記錄。正式上線時可串接電子報服務。";
  subscribeForm.reset();
});

const diagnosisQuestionnaire = document.querySelector("#diagnosis-questionnaire");
const questionnaireResult = document.querySelector("#questionnaire-result");
const questionnaireSummary = document.querySelector("#questionnaire-summary");
const questionnaireStatus = document.querySelector("#questionnaire-status");

const questionnaireValue = (selector) =>
  document.querySelector(selector)?.value.trim() || "未填寫";

diagnosisQuestionnaire?.addEventListener("submit", (event) => {
  event.preventDefault();

  const content = [
    "【夢想成真創業所｜90 分鐘創業診斷會前摘要】",
    "",
    "一、基本資料",
    `姓名／稱呼：${questionnaireValue("#q-name")}`,
    `聯絡方式：${questionnaireValue("#q-contact")}`,
    `目前身份：${questionnaireValue("#q-role")}`,
    "",
    "二、創業現況",
    `目前階段：${questionnaireValue("#q-stage")}`,
    `發展項目：${questionnaireValue("#q-idea")}`,
    `創業動機：${questionnaireValue("#q-motivation")}`,
    "",
    "三、客群與商品",
    `目標客群假設：${questionnaireValue("#q-customer")}`,
    `商品／服務與價格：${questionnaireValue("#q-offer")}`,
    `已有的市場證據：${questionnaireValue("#q-evidence")}`,
    "",
    "四、資源與限制",
    `已有資源：${questionnaireValue("#q-resources")}`,
    `每週可投入時間：${questionnaireValue("#q-time")}`,
    `可投入預算：${questionnaireValue("#q-budget")}`,
    `主要限制：${questionnaireValue("#q-limit")}`,
    "",
    "五、本次診斷目標",
    `最想解決的核心問題：${questionnaireValue("#q-core")}`,
    `希望 30 天內完成：${questionnaireValue("#q-goal")}`,
    `補充背景：${questionnaireValue("#q-note")}`,
    "",
    "聲明：已了解創業診斷為方向整理與行動建議，不保證營收或創業成果。"
  ].join("\n");

  questionnaireSummary.textContent = content;
  questionnaireResult.hidden = false;
  questionnaireResult.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.querySelector("#copy-questionnaire")?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(questionnaireSummary.textContent);
    questionnaireStatus.textContent = "摘要已複製，可以貼到 LINE、Email 或備忘錄。";
  } catch {
    questionnaireStatus.textContent = "瀏覽器無法自動複製，請手動選取上方內容。";
  }
});

document.querySelector("#print-questionnaire")?.addEventListener("click", () => {
  window.print();
});

const reportFields = document.querySelectorAll("#diagnosis-report [data-field]");
const reportSaveStatus = document.querySelector("#report-save-status");
const reportStorageKey = "dream-makers-diagnosis-report";

if (reportFields.length) {
  const savedReport = JSON.parse(localStorage.getItem(reportStorageKey) || "{}");
  reportFields.forEach((field) => {
    if (savedReport[field.dataset.field]) {
      field.innerHTML = savedReport[field.dataset.field];
    }
  });

  const saveReport = () => {
    const reportData = {};
    reportFields.forEach((field) => {
      reportData[field.dataset.field] = field.innerHTML;
    });
    localStorage.setItem(reportStorageKey, JSON.stringify(reportData));
    reportSaveStatus.textContent = "已自動儲存";
  };

  document.querySelector("#diagnosis-report")?.addEventListener("input", () => {
    reportSaveStatus.textContent = "儲存中…";
    window.clearTimeout(window.reportSaveTimer);
    window.reportSaveTimer = window.setTimeout(saveReport, 350);
  });
}

document.querySelector("#print-report")?.addEventListener("click", () => window.print());

document.querySelector("#copy-report")?.addEventListener("click", async () => {
  const reportText = document.querySelector("#diagnosis-report")?.innerText || "";
  try {
    await navigator.clipboard.writeText(reportText);
    reportSaveStatus.textContent = "文字版報告已複製";
  } catch {
    reportSaveStatus.textContent = "無法自動複製，請手動選取報告內容";
  }
});

document.querySelector("#reset-report")?.addEventListener("click", () => {
  const confirmed = window.confirm("確定要清除目前儲存的報告內容嗎？");
  if (!confirmed) return;
  localStorage.removeItem(reportStorageKey);
  window.location.reload();
});

const bookingForm = document.querySelector("#booking-form");
const bookingResult = document.querySelector("#booking-result");
const bookingSummary = document.querySelector("#booking-summary");
const bookingStatus = document.querySelector("#booking-status");
const contactConfig = window.DREAM_MAKERS_CONTACT || {};

document.querySelectorAll('#booking-form input[type="date"]').forEach((input) => {
  input.min = new Date().toISOString().split("T")[0];
});

if (bookingForm) {
  const requestedService = new URLSearchParams(window.location.search).get("service");
  if (requestedService) {
    const serviceSelect = document.querySelector("#booking-service");
    const matchingOption = Array.from(serviceSelect.options).find(
      (option) => option.value === requestedService
    );
    if (matchingOption) serviceSelect.value = requestedService;
  }
}

bookingForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const content = [
    "【夢想成真創業所｜預約申請】",
    `姓名／稱呼：${questionnaireValue("#booking-name")}`,
    `聯絡方式：${questionnaireValue("#booking-contact")}`,
    `希望服務：${questionnaireValue("#booking-service")}`,
    "",
    "希望時段：",
    `第一選擇：${questionnaireValue("#booking-date-1")}｜${questionnaireValue("#booking-time-1")}`,
    `第二選擇：${questionnaireValue("#booking-date-2")}｜${questionnaireValue("#booking-time-2")}`,
    "",
    `目前最想解決的問題：${questionnaireValue("#booking-challenge")}`,
    `補充事項：${questionnaireValue("#booking-note")}`,
    "",
    "我了解此訊息為預約申請，仍需等待時間、服務內容與付款方式確認。"
  ].join("\n");

  bookingSummary.textContent = content;
  bookingResult.hidden = false;

  const emailAction = document.querySelector("#email-booking");
  const lineAction = document.querySelector("#line-booking");
  const contactPending = document.querySelector("#contact-pending");

  if (contactConfig.email) {
    emailAction.href = `mailto:${contactConfig.email}?subject=${encodeURIComponent("夢想成真創業所｜預約申請")}&body=${encodeURIComponent(content)}`;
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

  bookingResult.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.querySelector("#copy-booking")?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(bookingSummary.textContent);
    bookingStatus.textContent = "預約訊息已複製，現在可以貼到 LINE 或 Email。";
  } catch {
    bookingStatus.textContent = "無法自動複製，請手動選取上方內容。";
  }
});

const workshopForm = document.querySelector("#workshop-form");
const workshopResult = document.querySelector("#workshop-result");
const workshopSummary = document.querySelector("#workshop-summary");
const workshopStatusMessage = document.querySelector("#workshop-status-message");

workshopForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const content = [
    "【夢想成真創業所｜免費創業健檢工作坊意願登記】",
    `姓名／稱呼：${questionnaireValue("#workshop-name")}`,
    `聯絡方式：${questionnaireValue("#workshop-contact")}`,
    `目前階段：${questionnaireValue("#workshop-stage")}`,
    `偏好形式：${questionnaireValue("#workshop-format")}`,
    `偏好時段：${questionnaireValue("#workshop-time")}`,
    `希望解決的問題：${questionnaireValue("#workshop-challenge")}`,
    "",
    "我了解此表單為活動意願登記，正式場次與名額仍需等待通知。"
  ].join("\n");

  workshopSummary.textContent = content;
  workshopResult.hidden = false;
  localStorage.setItem("dream-makers-workshop-interest", content);
  workshopResult.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.querySelector("#copy-workshop")?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(workshopSummary.textContent);
    workshopStatusMessage.textContent = "登記內容已複製，可以貼到 LINE、Email 或備忘錄。";
  } catch {
    workshopStatusMessage.textContent = "無法自動複製，請手動選取上方內容。";
  }
});
