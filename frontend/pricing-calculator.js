(function () {
  "use strict";

  var MIN_STUDENTS = 5;
  var MAX_STUDENTS = 500;
  var ANNUAL_DISCOUNT = 0.2;

  function getBaseMonthlyRate(count) {
    if (count >= 200) {
      return 109;
    }
    if (count >= 50) {
      return 129;
    }
    return 149;
  }

  function formatTRY(amount) {
    return (
      Math.round(amount)
        .toString()
        .replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " TL"
    );
  }

  function clampStudents(value) {
    var num = parseInt(value, 10);
    if (isNaN(num)) {
      return MIN_STUDENTS;
    }
    if (num < MIN_STUDENTS) {
      return MIN_STUDENTS;
    }
    if (num > MAX_STUDENTS) {
      return MAX_STUDENTS;
    }
    return num;
  }

  function injectStyles() {
    if (document.getElementById("ap-pricing-calc-styles")) {
      return;
    }
    var style = document.createElement("style");
    style.id = "ap-pricing-calc-styles";
    style.textContent = [
      ".ap-calc-section { max-width: 100%; box-sizing: border-box; margin: 2.5rem auto; padding: 0 1rem; }",
      ".ap-calc-section *, .ap-calc-section *::before, .ap-calc-section *::after { box-sizing: border-box; }",
      ".ap-calc-card { max-width: 960px; width: 100%; margin: 0 auto; background: var(--ap-surface, #ffffff); color: var(--ap-ink, #1f2937); border: 1px solid var(--ap-border, #e7e5e4); border-radius: var(--ap-radius-lg, 18px); box-shadow: var(--ap-shadow-sm, 0 1px 3px rgba(0, 0, 0, 0.08)); padding: 1.5rem; overflow-wrap: break-word; }",
      ".ap-calc-header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 1rem; margin-bottom: 1.25rem; }",
      ".ap-calc-title { margin: 0 0 0.25rem 0; font-size: 1.375rem; font-weight: 700; color: var(--ap-ink, #1f2937); }",
      ".ap-calc-subtitle { margin: 0; font-size: 0.9375rem; color: var(--ap-muted, #57534e); }",
      ".ap-calc-controls { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.25rem; margin-bottom: 1.5rem; }",
      ".ap-calc-field { background: var(--ap-surface-2, #f5f5f4); border: 1px solid var(--ap-border, #e7e5e4); border-radius: var(--ap-radius-md, 13px); padding: 1rem; min-width: 0; }",
      ".ap-calc-label-row { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.75rem; }",
      ".ap-calc-label { font-size: 0.9375rem; font-weight: 600; color: var(--ap-ink, #1f2937); }",
      ".ap-calc-number { width: 5.5rem; max-width: 100%; padding: 0.375rem 0.5rem; font-size: 1rem; font-weight: 600; text-align: right; color: var(--ap-ink, #1f2937); background: var(--ap-surface, #ffffff); border: 1px solid var(--ap-border, #d6d3d1); border-radius: var(--ap-radius-sm, 9px); }",
      ".ap-calc-range { width: 100%; accent-color: var(--ap-brand, #0d7a5f); cursor: pointer; }",
      ".ap-calc-range-hints { display: flex; justify-content: space-between; font-size: 0.8125rem; color: #4b5563; margin-top: 0.375rem; }",
      "html.dark .ap-calc-range-hints, body.dark .ap-calc-range-hints { color: var(--ap-muted, #94a3b8); }",
      ".ap-calc-toggle-group { display: flex; flex-wrap: wrap; gap: 0.5rem; }",
      ".ap-calc-toggle-btn { flex: 1 1 120px; padding: 0.625rem 0.875rem; font-size: 0.9375rem; font-weight: 600; border-radius: var(--ap-radius-sm, 9px); border: 1px solid var(--ap-border, #d6d3d1); background: var(--ap-surface, #ffffff); color: var(--ap-ink, #1f2937); cursor: pointer; text-align: center; }",
      ".ap-calc-toggle-btn[aria-pressed='true'] { background: var(--ap-brand, #0d7a5f); color: #ffffff; border-color: var(--ap-brand, #0d7a5f); }",
      ".ap-calc-results { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 0.875rem; margin-bottom: 1.5rem; }",
      ".ap-calc-stat { background: var(--ap-surface-2, #f5f5f4); border: 1px solid var(--ap-border, #e7e5e4); border-radius: var(--ap-radius-md, 13px); padding: 1rem; min-width: 0; }",
      ".ap-calc-stat-label { font-size: 0.8125rem; font-weight: 600; color: #4b5563; margin-bottom: 0.375rem; }",
      "html.dark .ap-calc-stat-label, body.dark .ap-calc-stat-label { color: var(--ap-muted, #94a3b8); }",
      ".ap-calc-stat-value { font-size: 1.25rem; font-weight: 700; color: var(--ap-ink, #1f2937); }",
      ".ap-calc-stat-savings { color: #065f46; }",
      "html.dark .ap-calc-stat-savings, body.dark .ap-calc-stat-savings { color: #34d399; }",
      ".ap-calc-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; }",
      ".ap-calc-btn-primary { display: inline-flex; align-items: center; justify-content: center; padding: 0.75rem 1.25rem; font-size: 0.9375rem; font-weight: 600; border-radius: var(--ap-radius-sm, 9px); background: var(--ap-brand, #0d7a5f); color: #ffffff; text-decoration: none; border: 1px solid var(--ap-brand, #0d7a5f); cursor: pointer; max-width: 100%; }",
      ".ap-calc-btn-primary:hover { background: var(--ap-brand-hover, #065f46); border-color: var(--ap-brand-hover, #065f46); }",
      ".ap-calc-btn-secondary { display: inline-flex; align-items: center; justify-content: center; padding: 0.75rem 1.25rem; font-size: 0.9375rem; font-weight: 600; border-radius: var(--ap-radius-sm, 9px); background: var(--ap-surface, #ffffff); color: var(--ap-ink, #1f2937); border: 1px solid var(--ap-border, #d6d3d1); cursor: pointer; max-width: 100%; }",
      ".ap-calc-btn-secondary:hover { background: var(--ap-surface-2, #f5f5f4); }",
      ".ap-calc-status { font-size: 0.875rem; font-weight: 500; color: #065f46; margin: 0; }",
      "html.dark .ap-calc-status, body.dark .ap-calc-status { color: #34d399; }",
      "@media (max-width: 640px) { .ap-calc-card { padding: 1rem; } .ap-calc-btn-primary, .ap-calc-btn-secondary { width: 100%; } }"
    ].join("\n");
    document.head.appendChild(style);
  }

  function createEl(tag, className, text) {
    var el = document.createElement(tag);
    if (className) {
      el.className = className;
    }
    if (typeof text === "string") {
      el.textContent = text;
    }
    return el;
  }

  function initCalculator() {
    if (document.getElementById("ap-pricing-calculator-section")) {
      return;
    }

    injectStyles();

    var state = {
      students: 50,
      billing: "annual"
    };

    var section = createEl("section", "ap-calc-section");
    section.id = "ap-pricing-calculator-section";

    var card = createEl("div", "ap-calc-card");

    var header = createEl("div", "ap-calc-header");
    var headerText = createEl("div");
    var title = createEl("h2", "ap-calc-title", "Paket & Kurum Maliyet Hesaplayıcı");
    var subtitle = createEl(
      "p",
      "ap-calc-subtitle",
      "Öğrenci sayınıza ve fatura döneminize göre tahmini kurum maliyetinizi ve yıllık tasarrufunuzu hesaplayın."
    );
    headerText.appendChild(title);
    headerText.appendChild(subtitle);
    header.appendChild(headerText);
    card.appendChild(header);

    var controls = createEl("div", "ap-calc-controls");

    var studentField = createEl("div", "ap-calc-field");
    var labelRow = createEl("div", "ap-calc-label-row");
    var studentLabel = createEl("label", "ap-calc-label", "Öğrenci Sayısı (5–500)");
    studentLabel.setAttribute("for", "ap-calc-student-input");

    var numberInput = createEl("input", "ap-calc-number");
    numberInput.type = "number";
    numberInput.id = "ap-calc-student-input";
    numberInput.min = String(MIN_STUDENTS);
    numberInput.max = String(MAX_STUDENTS);
    numberInput.value = String(state.students);

    labelRow.appendChild(studentLabel);
    labelRow.appendChild(numberInput);
    studentField.appendChild(labelRow);

    var rangeInput = createEl("input", "ap-calc-range");
    rangeInput.type = "range";
    rangeInput.id = "ap-calc-student-range";
    rangeInput.min = String(MIN_STUDENTS);
    rangeInput.max = String(MAX_STUDENTS);
    rangeInput.value = String(state.students);
    rangeInput.setAttribute("aria-label", "Öğrenci sayısı kaydırıcısı");
    studentField.appendChild(rangeInput);

    var hints = createEl("div", "ap-calc-range-hints");
    hints.appendChild(createEl("span", "", "5 öğrenci"));
    hints.appendChild(createEl("span", "", "500 öğrenci"));
    studentField.appendChild(hints);

    controls.appendChild(studentField);

    var billingField = createEl("div", "ap-calc-field");
    var billingLabelRow = createEl("div", "ap-calc-label-row");
    var billingLabel = createEl("span", "ap-calc-label", "Fatura Dönemi");
    billingLabelRow.appendChild(billingLabel);
    billingField.appendChild(billingLabelRow);

    var toggleGroup = createEl("div", "ap-calc-toggle-group");
    toggleGroup.setAttribute("role", "group");
    toggleGroup.setAttribute("aria-label", "Fatura dönemi seçimi");

    var monthlyBtn = createEl("button", "ap-calc-toggle-btn", "Aylık");
    monthlyBtn.type = "button";
    monthlyBtn.setAttribute("aria-pressed", "false");

    var annualBtn = createEl("button", "ap-calc-toggle-btn", "Yıllık %20 İndirimli");
    annualBtn.type = "button";
    annualBtn.setAttribute("aria-pressed", "true");

    toggleGroup.appendChild(monthlyBtn);
    toggleGroup.appendChild(annualBtn);
    billingField.appendChild(toggleGroup);
    controls.appendChild(billingField);

    card.appendChild(controls);

    var results = createEl("div", "ap-calc-results");

    var monthlyStat = createEl("div", "ap-calc-stat");
    monthlyStat.appendChild(createEl("div", "ap-calc-stat-label", "Tahmini Aylık Toplam"));
    var monthlyValue = createEl("div", "ap-calc-stat-value");
    monthlyStat.appendChild(monthlyValue);

    var annualStat = createEl("div", "ap-calc-stat");
    annualStat.appendChild(createEl("div", "ap-calc-stat-label", "Tahmini Yıllık Toplam"));
    var annualValue = createEl("div", "ap-calc-stat-value");
    annualStat.appendChild(annualValue);

    var perStudentStat = createEl("div", "ap-calc-stat");
    perStudentStat.appendChild(createEl("div", "ap-calc-stat-label", "Öğrenci Başı Maliyet / Ay"));
    var perStudentValue = createEl("div", "ap-calc-stat-value");
    perStudentStat.appendChild(perStudentValue);

    var savingsStat = createEl("div", "ap-calc-stat");
    var savingsLabel = createEl("div", "ap-calc-stat-label", "Yıllık Tasarruf");
    var savingsValue = createEl("div", "ap-calc-stat-value ap-calc-stat-savings");
    savingsStat.appendChild(savingsLabel);
    savingsStat.appendChild(savingsValue);

    results.appendChild(monthlyStat);
    results.appendChild(annualStat);
    results.appendChild(perStudentStat);
    results.appendChild(savingsStat);
    card.appendChild(results);

    var actions = createEl("div", "ap-calc-actions");

    var applyLink = createEl("a", "ap-calc-btn-primary", "Kurum Başvurusuna Geç");
    applyLink.href = "./kurum-basvuru.html";

    var copyBtn = createEl("button", "ap-calc-btn-secondary", "Özeti Kopyala");
    copyBtn.type = "button";

    var statusText = createEl("p", "ap-calc-status", "");
    statusText.setAttribute("aria-live", "polite");

    actions.appendChild(applyLink);
    actions.appendChild(copyBtn);
    actions.appendChild(statusText);
    card.appendChild(actions);

    section.appendChild(card);

    function getSummaryValues() {
      var baseRate = getBaseMonthlyRate(state.students);
      var isAnnual = state.billing === "annual";
      var perStudent = isAnnual ? baseRate * (1 - ANNUAL_DISCOUNT) : baseRate;
      var monthlyTotal = state.students * perStudent;
      var annualTotal = monthlyTotal * 12;
      var fullAnnual = state.students * baseRate * 12;
      var savings = isAnnual ? fullAnnual - annualTotal : 0;
      return {
        perStudent: perStudent,
        monthlyTotal: monthlyTotal,
        annualTotal: annualTotal,
        savings: savings,
        potentialSavings: fullAnnual * ANNUAL_DISCOUNT,
        isAnnual: isAnnual
      };
    }

    function render() {
      var data = getSummaryValues();
      monthlyBtn.setAttribute("aria-pressed", data.isAnnual ? "false" : "true");
      annualBtn.setAttribute("aria-pressed", data.isAnnual ? "true" : "false");

      monthlyValue.textContent = formatTRY(data.monthlyTotal);
      annualValue.textContent = formatTRY(data.annualTotal);
      perStudentValue.textContent = formatTRY(data.perStudent);

      if (data.isAnnual) {
        savingsLabel.textContent = "Yıllık Tasarruf (%20 İndirim)";
        savingsValue.textContent = formatTRY(data.savings);
      } else {
        savingsLabel.textContent = "Yıllık Planda Tasarruf";
        savingsValue.textContent = formatTRY(data.potentialSavings);
      }
    }

    rangeInput.addEventListener("input", function () {
      state.students = clampStudents(rangeInput.value);
      numberInput.value = String(state.students);
      statusText.textContent = "";
      render();
    });

    numberInput.addEventListener("input", function () {
      if (numberInput.value === "") {
        return;
      }
      state.students = clampStudents(numberInput.value);
      rangeInput.value = String(state.students);
      statusText.textContent = "";
      render();
    });

    numberInput.addEventListener("change", function () {
      state.students = clampStudents(numberInput.value);
      numberInput.value = String(state.students);
      rangeInput.value = String(state.students);
      render();
    });

    monthlyBtn.addEventListener("click", function () {
      state.billing = "monthly";
      statusText.textContent = "";
      render();
    });

    annualBtn.addEventListener("click", function () {
      state.billing = "annual";
      statusText.textContent = "";
      render();
    });

    copyBtn.addEventListener("click", function () {
      var data = getSummaryValues();
      var periodLabel = data.isAnnual ? "Yıllık (%20 İndirimli)" : "Aylık";
      var summary = [
        "AdımPlan Kurum Maliyet Özeti",
        "Öğrenci Sayısı: " + state.students,
        "Fatura Dönemi: " + periodLabel,
        "Öğrenci Başı Aylık Maliyet: " + formatTRY(data.perStudent),
        "Tahmini Aylık Toplam: " + formatTRY(data.monthlyTotal),
        "Tahmini Yıllık Toplam: " + formatTRY(data.annualTotal),
        data.isAnnual
          ? "Yıllık Tasarruf: " + formatTRY(data.savings)
          : "Yıllık Planda Tasarruf Potansiyeli: " + formatTRY(data.potentialSavings)
      ].join("\n");

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(summary)
          .then(function () {
            statusText.textContent = "Özet panoya kopyalandı.";
          })
          .catch(function () {
            statusText.textContent = "Panoya kopyalanamadı.";
          });
      } else {
        statusText.textContent = "Tarayıcı pano kopyalamayı desteklemiyor.";
      }
    });

    render();

    var anchor = document.getElementById("fiyatlandirma");
    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(section, anchor.nextSibling);
    } else {
      var main = document.querySelector("main") || document.body;
      main.appendChild(section);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCalculator);
  } else {
    initCalculator();
  }
})();
