(function () {
  "use strict";

  const STORAGE_KEY = "cl2_grade4_hub_v1";
  const SUBJECTS = ["elar", "math", "science", "social-studies"];
  const registry = {};

  let state = {
    completed: {
      elar: {},
      math: {},
      science: {},
      "social-studies": {}
    },
    theme: "light",
    focus: false
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved && typeof saved === "object") {
      state.theme = saved.theme || "light";
      state.focus = Boolean(saved.focus);
      if (saved.completed && typeof saved.completed === "object") {
        SUBJECTS.forEach(function (s) {
          if (saved.completed[s]) state.completed[s] = saved.completed[s];
        });
      }
    }
  } catch (e) {}

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
    renderDashboard();
  }

  function renderDashboard() {
    let totalDone = 0;
    SUBJECTS.forEach(function (s) {
      const done = Object.keys(state.completed[s] || {}).length;
      totalDone += done;
      const countEl = document.getElementById("dash-" + s + "-count");
      const barEl = document.getElementById("dash-" + s + "-bar");
      if (countEl) countEl.textContent = done + " / 5 labs completed";
      if (barEl) barEl.style.width = Math.min(100, Math.round((done / 5) * 100)) + "%";
    });
    const ovCount = document.getElementById("overallCount");
    const ovBar = document.getElementById("overallBar");
    if (ovCount) ovCount.textContent = totalDone + " / 20 labs completed";
    if (ovBar) ovBar.style.width = Math.min(100, Math.round((totalDone / 20) * 100)) + "%";
  }

  function applyPrefs() {
    document.documentElement.setAttribute("data-theme", state.theme);
    document.body.classList.toggle("focus-mode", Boolean(state.focus));
    const themeBtn = document.getElementById("themeToggle");
    const focusBtn = document.getElementById("focusToggle");
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(state.theme === "dark"));
      themeBtn.textContent = state.theme === "dark" ? "Light Mode" : "Dark Mode";
    }
    if (focusBtn) {
      focusBtn.setAttribute("aria-pressed", String(Boolean(state.focus)));
    }
  }

  function switchSubject(subjectId) {
    document.querySelectorAll(".subj-btn").forEach(function (btn) {
      btn.setAttribute("aria-selected", String(btn.getAttribute("data-subject") === subjectId));
    });
    document.querySelectorAll(".view-section").forEach(function (sec) {
      sec.classList.toggle("is-active", sec.id === "view-" + subjectId);
    });
    if (subjectId !== "home" && registry[subjectId] && !registry[subjectId].mounted) {
      const mountEl = document.getElementById("view-" + subjectId);
      if (mountEl) {
        registry[subjectId].render(mountEl);
        registry[subjectId].mounted = true;
      }
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  window.Grade4Hub = {
    registerSubject: function (subjectId, renderFn) {
      registry[subjectId] = { render: renderFn, mounted: false };
    },
    completeLab: function (subjectId, labId) {
      if (!state.completed[subjectId]) state.completed[subjectId] = {};
      state.completed[subjectId][labId] = true;
      const tab = document.querySelector('#view-' + subjectId + ' [data-lab-tab="' + labId + '"]');
      if (tab) tab.classList.add("is-done");
      saveState();
    },
    isLabDone: function (subjectId, labId) {
      return Boolean(state.completed[subjectId] && state.completed[subjectId][labId]);
    }
  };

  document.addEventListener("DOMContentLoaded", function () {
    applyPrefs();
    renderDashboard();

    document.querySelectorAll(".subj-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchSubject(btn.getAttribute("data-subject"));
      });
    });

    document.querySelectorAll("[data-jump]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchSubject(btn.getAttribute("data-jump"));
      });
    });

    const themeBtn = document.getElementById("themeToggle");
    const focusBtn = document.getElementById("focusToggle");
    const resetBtn = document.getElementById("resetProgress");

    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        state.theme = state.theme === "dark" ? "light" : "dark";
        applyPrefs();
        saveState();
      });
    }
    if (focusBtn) {
      focusBtn.addEventListener("click", function () {
        state.focus = !state.focus;
        applyPrefs();
        saveState();
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        SUBJECTS.forEach(function (s) { state.completed[s] = {}; });
        document.querySelectorAll(".lab-tab.is-done").forEach(function (t) { t.classList.remove("is-done"); });
        saveState();
      });
    }
  });
})();
