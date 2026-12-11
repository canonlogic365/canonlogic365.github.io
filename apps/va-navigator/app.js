(function () {
  "use strict";

  const STORAGE_KEY = "cl2_va_nav_v1";
  const DEFAULT_CHECKLIST = [
    "Verified VA.gov sign-in works via Login.gov or ID.me",
    "Recorded an Intent to File (VA Form 21-0966) if still gathering evidence",
    "Located DD214 or military separation documents",
    "Gathered VA and private medical records for each claimed condition",
    "Drafted truthful personal notes for VA Form 21-4138 (and optional 21-10210 buddy statements)",
    "Reviewed public DBQs and 38 CFR Part 4 terminology for educational awareness",
    "Confirmed whether a free VA-accredited VSO will review the packet before submission"
  ];

  let catalog = null;
  let selectedDoorId = "intent";
  let state = {
    theme: "light",
    privateMode: false,
    checks: {},
    statement: { condition: "", event: "", frequency: "", impact: "" }
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved && typeof saved === "object") {
      state = Object.assign(state, saved);
    }
  } catch (e) {}

  function saveState() {
    if (state.privateMode) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function applyPrefs() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const tBtn = document.getElementById("themeToggle");
    const pBtn = document.getElementById("privateToggle");
    if (tBtn) {
      tBtn.setAttribute("aria-pressed", String(state.theme === "dark"));
      tBtn.textContent = state.theme === "dark" ? "Light Mode" : "Dark Mode";
    }
    if (pBtn) {
      pBtn.setAttribute("aria-pressed", String(Boolean(state.privateMode)));
      pBtn.textContent = state.privateMode ? "Private Session: ON" : "Private Session";
    }
  }

  /* Tab navigation */
  const tabs = document.querySelectorAll(".nav-tab");
  const panels = document.querySelectorAll(".panel");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      const target = tab.getAttribute("data-tab");
      tabs.forEach(function (t) { t.setAttribute("aria-selected", String(t === tab)); });
      panels.forEach(function (p) { p.classList.toggle("is-active", p.id === "panel-" + target); });
    });
  });

  /* Header tools */
  document.getElementById("themeToggle").addEventListener("click", function () {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyPrefs();
    saveState();
  });

  document.getElementById("privateToggle").addEventListener("click", function () {
    state.privateMode = !state.privateMode;
    if (state.privateMode) {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    } else {
      saveState();
    }
    applyPrefs();
  });

  document.getElementById("clearDataBtn").addEventListener("click", function () {
    state.checks = {};
    state.statement = { condition: "", event: "", frequency: "", impact: "" };
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    renderChecklist();
    loadStatementFields();
    renderStatementPreview();
  });

  /* Router */
  function renderDoors() {
    if (!catalog) return;
    const grid = document.getElementById("doorGrid");
    grid.innerHTML = "";
    catalog.doors.forEach(function (d) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "door-btn";
      btn.setAttribute("aria-pressed", String(d.id === selectedDoorId));
      btn.innerHTML =
        '<span class="pill">' + d.badge + '</span>' +
        '<strong style="font-size:0.98rem;">' + d.title + '</strong>' +
        '<span style="font-size:0.84rem;color:var(--ink-muted);">' + d.formId + '</span>';
      btn.addEventListener("click", function () {
        selectedDoorId = d.id;
        renderDoors();
        renderRouteDetail(d);
      });
      grid.appendChild(btn);
    });
    const active = catalog.doors.find(function (x) { return x.id === selectedDoorId; }) || catalog.doors[0];
    renderRouteDetail(active);
  }

  function renderRouteDetail(d) {
    const el = document.getElementById("routeDetail");
    const docsHtml = d.docs.map(function (item) { return "<li>" + item + "</li>"; }).join("");
    const stepsHtml = d.steps.map(function (item) { return "<li>" + item + "</li>"; }).join("");
    const extraBtn = d.extraLink
      ? '<a class="btn-secondary" href="' + d.extraLink.url + '" target="_blank" rel="noopener noreferrer">' + d.extraLink.label + '</a>'
      : "";
    el.innerHTML =
      '<span class="pill">' + d.formId + ' · Est. ' + d.prepTime + '</span>' +
      '<h3 style="margin:10px 0 6px;font-size:1.2rem;">' + d.title + '</h3>' +
      '<p style="margin:0 0 12px;color:var(--ink-muted);">' + d.summary + '</p>' +
      '<div class="action-row">' +
      '<a class="btn-primary" href="' + d.primaryUrl + '" target="_blank" rel="noopener noreferrer">' + d.primaryLabel + '</a>' +
      '<a class="btn-secondary" href="' + d.formUrl + '" target="_blank" rel="noopener noreferrer">Official Form Page (' + d.formId + ')</a>' +
      extraBtn +
      '<a class="btn-secondary" href="https://www.va.gov/get-help-from-accredited-representative/" target="_blank" rel="noopener noreferrer">Find a Free Accredited VSO</a>' +
      '</div>' +
      '<h4>Documents to Gather First</h4><ul style="margin:6px 0 14px;padding-left:20px;">' + docsHtml + '</ul>' +
      '<h4>Step-by-Step Path</h4><ol style="margin:6px 0 0;padding-left:20px;">' + stepsHtml + '</ol>';
  }

  /* Checklist */
  function renderChecklist() {
    const wrap = document.getElementById("checklistItems");
    wrap.innerHTML = "";
    DEFAULT_CHECKLIST.forEach(function (label, idx) {
      const key = "c" + idx;
      const row = document.createElement("label");
      row.className = "check-item";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = Boolean(state.checks[key]);
      cb.addEventListener("change", function () {
        state.checks[key] = cb.checked;
        saveState();
      });
      const span = document.createElement("span");
      span.textContent = label;
      row.appendChild(cb);
      row.appendChild(span);
      wrap.appendChild(row);
    });
  }
  document.getElementById("printChecklistBtn").addEventListener("click", function () { window.print(); });

  /* Statement Prep */
  const fCond = document.getElementById("stCondition");
  const fEvent = document.getElementById("stEvent");
  const fFreq = document.getElementById("stFrequency");
  const fImpact = document.getElementById("stImpact");

  function loadStatementFields() {
    fCond.value = state.statement.condition || "";
    fEvent.value = state.statement.event || "";
    fFreq.value = state.statement.frequency || "";
    fImpact.value = state.statement.impact || "";
  }

  function renderStatementPreview() {
    const s = state.statement;
    const text =
      "PERSONAL STATEMENT OUTLINE (FOR VA FORM 21-4138 PREP)\n" +
      "Condition / Topic: " + (s.condition || "[Enter condition]") + "\n\n" +
      "1. In-Service Event / Onset Timeline:\n" + (s.event || "[Describe factual dates and onset]") + "\n\n" +
      "2. Current Symptoms, Frequency & Severity:\n" + (s.frequency || "[Describe how often and how severe symptoms are]") + "\n\n" +
      "3. Daily Life & Work Functional Impact:\n" + (s.impact || "[Describe how symptoms affect daily tasks and work]") + "\n\n" +
      "Note: Transfer to official VA Form 21-4138 or review with a free VA-accredited VSO before filing.";
    document.getElementById("statementPreview").textContent = text;
    return text;
  }

  [
    [fCond, "condition"],
    [fEvent, "event"],
    [fFreq, "frequency"],
    [fImpact, "impact"]
  ].forEach(function (pair) {
    pair[0].addEventListener("input", function () {
      state.statement[pair[1]] = pair[0].value;
      saveState();
      renderStatementPreview();
    });
  });

  document.getElementById("copyStatementBtn").addEventListener("click", function () {
    const txt = renderStatementPreview();
    const st = document.getElementById("copyStatus");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () {
        st.textContent = "Draft copied to clipboard locally.";
      }).catch(function () {
        st.textContent = "Select and copy the preview box below.";
      });
    } else {
      st.textContent = "Select and copy the preview box below.";
    }
  });

  document.getElementById("printStatementBtn").addEventListener("click", function () { window.print(); });

  /* Glossary & VSO */
  function renderGlossary(filter) {
    if (!catalog) return;
    const q = (filter || "").toLowerCase().trim();
    const grid = document.getElementById("glossGrid");
    grid.innerHTML = "";
    catalog.glossary.filter(function (g) {
      return !q || g.term.toLowerCase().includes(q) || g.plain.toLowerCase().includes(q) || g.category.toLowerCase().includes(q);
    }).forEach(function (g) {
      const card = document.createElement("article");
      card.className = "gloss-card";
      card.innerHTML =
        '<span class="pill">' + g.category + '</span>' +
        '<h3 style="margin:0;font-size:1rem;">' + g.term + '</h3>' +
        '<p style="margin:0;font-size:0.9rem;color:var(--ink-muted);">' + g.plain + '</p>' +
        '<a href="' + g.url + '" target="_blank" rel="noopener noreferrer">Read official source</a>';
      grid.appendChild(card);
    });
  }

  document.getElementById("glossFilter").addEventListener("input", function (e) {
    renderGlossary(e.target.value);
  });

  function renderVso() {
    if (!catalog) return;
    const grid = document.getElementById("vsoGrid");
    grid.innerHTML = "";
    catalog.vsoLinks.forEach(function (v) {
      const card = document.createElement("article");
      card.className = "gloss-card";
      card.innerHTML =
        '<span class="pill">Official VA.gov</span>' +
        '<h3 style="margin:0;font-size:1rem;">' + v.title + '</h3>' +
        '<p style="margin:0;font-size:0.9rem;color:var(--ink-muted);">' + v.desc + '</p>' +
        '<a class="btn-primary" style="margin-top:auto;" href="' + v.url + '" target="_blank" rel="noopener noreferrer">Open Official Link</a>';
      grid.appendChild(card);
    });
  }

  /* Init */
  applyPrefs();
  renderChecklist();
  loadStatementFields();
  renderStatementPreview();

  fetch("./data/catalog.json")
    .then(function (r) { return r.json(); })
    .then(function (data) {
      catalog = data;
      renderDoors();
      renderGlossary("");
      renderVso();
    })
    .catch(function () {
      document.getElementById("routeDetail").innerHTML = "<p>Unable to load ./data/catalog.json. Serve this folder over HTTP or GitHub Pages.</p>";
    });
})();
