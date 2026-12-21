(function () {
  "use strict";

  const rootPath = document.body.getAttribute("data-root") || "./";
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.documentElement.classList.add("js-ready");

  function isPlaceholder(val) {
    if (!val || typeof val !== "string") return true;
    const trimmed = val.trim();
    if (!trimmed) return true;
    return /^(CONTACT_EMAIL|FORMSPREE_ID|CALENDLY_URL|YOUTUBE_CHANNEL_URL|LIVE_URL)$/.test(trimmed);
  }

  /* 1. Theme toggle */
  const themeBtn = document.querySelector("[data-theme-toggle]");
  const savedTheme = localStorage.getItem("canon-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    document.documentElement.setAttribute("data-theme", savedTheme);
  }

  function updateThemeButton() {
    if (!themeBtn) return;
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    themeBtn.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
    themeBtn.setAttribute("title", isLight ? "Switch to dark theme" : "Switch to light theme");
    themeBtn.innerHTML = isLight
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>';
  }
  updateThemeButton();

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("canon-theme", next);
      updateThemeButton();
    });
  }

  /* 2. Mobile menu drawer */
  const menuBtn = document.querySelector("[data-menu-toggle]");
  const navList = document.querySelector("[data-nav-links]");
  if (menuBtn && navList) {
    menuBtn.addEventListener("click", function () {
      const open = navList.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navList.classList.contains("is-open")) {
        navList.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.focus();
      }
    });
  }

  /* 3. Ambient hero node canvas (pauses off-screen, disabled on reduced motion) */
  const heroCanvas = document.querySelector(".hero-canvas");
  if (heroCanvas && !reducedMotion && heroCanvas.getContext) {
    const ctx = heroCanvas.getContext("2d");
    let animId = null;
    let running = false;
    let width = 0;
    let height = 0;
    const nodes = [];
    const nodeCount = 26;

    function resize() {
      const rect = heroCanvas.parentElement.getBoundingClientRect();
      width = heroCanvas.width = Math.max(320, Math.floor(rect.width));
      height = heroCanvas.height = Math.max(320, Math.floor(rect.height));
      if (!nodes.length) {
        for (let i = 0; i < nodeCount; i++) {
          nodes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35,
            r: 1.8 + Math.random() * 1.8,
            gold: i % 3 === 0
          });
        }
      }
    }

    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);
      const isLight = document.documentElement.getAttribute("data-theme") === "light";
      const lineBase = isLight ? "15, 23, 42" : "238, 241, 247";

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 150) {
            ctx.strokeStyle = "rgba(" + lineBase + ", " + ((1 - dist / 150) * 0.14).toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = n.gold ? "#E8B54A" : "#3FC1B0";
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
      animId = window.requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            if (!running) {
              running = true;
              draw();
            }
          } else {
            running = false;
            if (animId) window.cancelAnimationFrame(animId);
          }
        });
      });
      obs.observe(heroCanvas);
    } else {
      running = true;
      draw();
    }
  }

  /* 4. Interactive Hero "Run a Canon" workflow demo */
  const heroDemo = document.querySelector("[data-canon-demo]");
  if (heroDemo) {
    const scenarios = {
      "plan-week": {
        step1: "Goal: Organize a busy small-business week with 3 client tasks and bills due Friday.",
        step2: "Canon Logic OS sorts tasks into morning focus blocks, flags Friday bills, and drafts 2 client check-in notes.",
        step3: "Result: One printable weekly plan plus 2 draft emails waiting for your review before anything is sent."
      },
      "homework": {
        step1: "Goal: Practice Grade 3 fractions at home without setting up student logins.",
        step2: "TEKS Home Learning Lab builds a 10-minute lesson sheet, 8 practice problems, and a separate parent answer key.",
        step3: "Result: Ready to print on paper. You pace the session and keep progress in your own browser."
      },
      "clean-writing": {
        step1: "Goal: Rewrite a stiff AI-drafted customer update so it sounds like a real person.",
        step2: "Verba Detect highlights repetitive filler phrases and runs a rule-based Quick Clean in Plain voice.",
        step3: "Result: Shorter, clearer message with a transparent note explaining which phrases were changed and why."
      }
    };

    const buttons = heroDemo.querySelectorAll("[data-need]");
    const stepEls = heroDemo.querySelectorAll("[data-step-text]");
    const stepCards = heroDemo.querySelectorAll(".canon-step");
    let stepTimer = null;

    function runScenario(key) {
      const data = scenarios[key] || scenarios["plan-week"];
      buttons.forEach(function (btn) {
        btn.setAttribute("aria-pressed", String(btn.getAttribute("data-need") === key));
      });
      const texts = [data.step1, data.step2, data.step3];
      stepEls.forEach(function (el, idx) {
        el.textContent = texts[idx];
      });

      if (stepTimer) clearInterval(stepTimer);
      if (reducedMotion) {
        stepCards.forEach(function (c) { c.classList.add("is-active"); });
        return;
      }

      let activeIdx = 0;
      function highlight(idx) {
        stepCards.forEach(function (card, i) {
          card.classList.toggle("is-active", i === idx);
        });
      }
      highlight(0);
      stepTimer = setInterval(function () {
        activeIdx = (activeIdx + 1) % stepCards.length;
        highlight(activeIdx);
      }, 2200);
    }

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        runScenario(btn.getAttribute("data-need"));
      });
    });
    runScenario("plan-week");
  }

  /* 5. Flip Cards ("The fear, named") */
  document.querySelectorAll("[data-flip-card]").forEach(function (card) {
    card.addEventListener("click", function () {
      const pressed = card.getAttribute("aria-pressed") === "true";
      card.setAttribute("aria-pressed", String(!pressed));
    });
  });

  /* 6. "Choose your door" / Audience Filter */
  const filterContainers = document.querySelectorAll("[data-filter-group]");
  filterContainers.forEach(function (container) {
    const triggers = container.querySelectorAll("[data-filter]");
    const targetSelector = container.getAttribute("data-filter-target");
    const items = targetSelector ? document.querySelectorAll(targetSelector) : [];
    const statusEl = container.querySelector("[data-filter-status]");

    function applyFilter(filterKey) {
      let shown = 0;
      triggers.forEach(function (btn) {
        const isMatch = btn.getAttribute("data-filter") === filterKey;
        btn.setAttribute("aria-pressed", String(isMatch));
        btn.classList.toggle("active", isMatch);
      });
      items.forEach(function (item) {
        const tags = (item.getAttribute("data-audiences") || "").split(/\s+/);
        const visible = filterKey === "all" || tags.indexOf(filterKey) !== -1;
        item.classList.toggle("is-hidden", !visible);
        if (visible) shown += 1;
      });
      if (statusEl) {
        const labels = {
          "all": "Showing all " + shown + " items",
          "learning-ai": "Showing " + shown + " tools for adults learning AI",
          "parents": "Showing " + shown + " tools for parents and homeschoolers",
          "small-business": "Showing " + shown + " tools for small business owners"
        };
        statusEl.textContent = labels[filterKey] || ("Showing " + shown + " items");
      }
    }

    triggers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyFilter(btn.getAttribute("data-filter"));
      });
    });
  });

  /* 7. Click-to-load YouTube (youtube-nocookie) facades */
  document.querySelectorAll("[data-youtube-id]").forEach(function (facade) {
    const id = facade.getAttribute("data-youtube-id");
    const title = facade.getAttribute("data-youtube-title") || "Workflow video";
    if (!id) return;

    function loadPlayer() {
      const iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1&rel=0";
      iframe.title = title;
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      facade.innerHTML = "";
      facade.appendChild(iframe);
    }

    facade.addEventListener("click", loadPlayer);
    facade.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        loadPlayer();
      }
    });
  });

  /* 8. Masterclass interactive stepper */
  const stepper = document.querySelector("[data-masterclass-stepper]");
  if (stepper) {
    const steps = {
      brief: {
        title: "1. Short Brief",
        body: "Start from trusted source notes. You get one clear concept in plain English before any jargon shows up."
      },
      rep: {
        title: "2. Guided Rep",
        body: "You try one real question or scenario right away instead of passively reading ten pages."
      },
      graded: {
        title: "3. Honest Grading",
        body: "Your answer is checked against the source. If you missed a step, the tool explains why and gives one fresh rep."
      },
      notes: {
        title: "4. Clean Notes",
        body: "Once you pass the section, it saves a short, clean summary you can print or review before moving on."
      }
    };
    const tabs = stepper.querySelectorAll("[data-step-key]");
    const outTitle = stepper.querySelector("[data-step-title]");
    const outBody = stepper.querySelector("[data-step-body]");

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        const key = tab.getAttribute("data-step-key");
        const data = steps[key];
        if (!data) return;
        tabs.forEach(function (t) {
          t.setAttribute("aria-pressed", String(t === tab));
        });
        if (outTitle) outTitle.textContent = data.title;
        if (outBody) outBody.textContent = data.body;
      });
    });
  }

  /* 9. Verba Detect scripted preview */
  const verbaDemo = document.querySelector("[data-verba-demo]");
  if (verbaDemo) {
    const samples = {
      client: {
        flaggedHtml: "In today's fast-paced landscape, <span class=\"highlight-flag\">it is worth noting that</span> our team is <span class=\"highlight-flag\">thrilled to delve into</span> your upcoming quarterly planning <span class=\"highlight-flag\">to ensure optimal outcomes</span>.",
        cleanText: "We are ready to look at your quarterly plan and map out the next three steps together.",
        reason: "Scripted preview: flagged 3 generic filler phrases common in unedited AI drafts and replaced them with one direct sentence."
      },
      parent: {
        flaggedHtml: "<span class=\"highlight-flag\">Moreover, it is important to remember that</span> consistent home practice <span class=\"highlight-flag\">plays a pivotal role in fostering</span> strong Grade 3 reading skills.",
        cleanText: "Short, regular practice at home helps third graders build steady reading habits.",
        reason: "Scripted preview: removed throat-clearing transitions and inflated verbs for a plain human tone."
      }
    };
    const btns = verbaDemo.querySelectorAll("[data-verba-sample]");
    const flaggedEl = verbaDemo.querySelector("[data-verba-flagged]");
    const cleanEl = verbaDemo.querySelector("[data-verba-clean]");
    const reasonEl = verbaDemo.querySelector("[data-verba-reason]");

    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-verba-sample");
        const s = samples[key];
        if (!s) return;
        btns.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        if (flaggedEl) flaggedEl.innerHTML = s.flaggedHtml;
        if (cleanEl) cleanEl.textContent = s.cleanText;
        if (reasonEl) reasonEl.textContent = s.reason;
      });
    });
  }

  /* 10. Tax Guide interactive step preview */
  const taxDemo = document.querySelector("[data-tax-demo]");
  if (taxDemo) {
    const steps = {
      status: {
        title: "Step 1: Filing status and basics",
        body: "Walks through filing status and dependents in plain English, explaining what changes standard deduction amounts. Never asks for Social Security numbers."
      },
      income: {
        title: "Step 2: Common income forms",
        body: "Covers W-2, 1099-INT, 1099-DIV, 1099-G, 1099-R, SSA-1099, and simplified Schedule C. If a number is unknown, the tool holds it open instead of silently entering zero."
      },
      events: {
        title: "Step 3: Your year check",
        body: "15 plain life-event questions flag topics outside the tool's scope (like Schedule E rentals, crypto, or state returns) so you know when to talk to a tax pro."
      },
      sources: {
        title: "Step 4: Line-by-line source trail",
        body: "Every calculated line shows the exact IRS form and line it came from. Everything stays on your device in the browser."
      }
    };
    const tabs = taxDemo.querySelectorAll("[data-tax-step]");
    const outTitle = taxDemo.querySelector("[data-tax-title]");
    const outBody = taxDemo.querySelector("[data-tax-body]");

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        const key = tab.getAttribute("data-tax-step");
        const data = steps[key];
        if (!data) return;
        tabs.forEach(function (t) { t.setAttribute("aria-pressed", String(t === tab)); });
        if (outTitle) outTitle.textContent = data.title;
        if (outBody) outBody.textContent = data.body;
      });
    });
  }

  /* 11. Hydrate data/site.json and data/products.json (checkout slots + honesty switcher + contact form) */
  Promise.all([
    fetch(rootPath + "data/site.json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
    fetch(rootPath + "data/products.json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
  ]).then(function (results) {
    const site = results[0];
    const products = results[1];

    if (site) {
      document.querySelectorAll("[data-site-email]").forEach(function (el) {
        if (!isPlaceholder(site.contactEmail)) {
          el.textContent = site.contactEmail;
          if (el.tagName === "A") el.href = "mailto:" + site.contactEmail;
        }
      });
      document.querySelectorAll("[data-site-youtube]").forEach(function (el) {
        if (!isPlaceholder(site.youtubeChannelUrl)) {
          el.href = site.youtubeChannelUrl;
        }
      });
      if (!isPlaceholder(site.logoUrl)) {
        document.querySelectorAll(".brand-mark").forEach(function (mark) {
          mark.innerHTML = '<img src="' + site.logoUrl + '" alt="Canon Logic logo" width="34" height="34" style="border-radius:8px;object-fit:cover;">';
        });
      }

      /* Calendly embed on Contact page */
      const calWrap = document.querySelector("[data-calendly-wrap]");
      if (calWrap) {
        if (!isPlaceholder(site.calendlyUrl)) {
          calWrap.hidden = false;
          const calFrame = calWrap.querySelector("[data-calendly-frame]");
          if (calFrame && calFrame.getAttribute("src") !== site.calendlyUrl) {
            calFrame.src = site.calendlyUrl;
          }
          const calLink = calWrap.querySelector("[data-calendly-link]");
          if (calLink) calLink.href = site.calendlyUrl;
        } else {
          calWrap.hidden = true;
        }
      }

      /* Contact form pre-selection and Formspree endpoint sync (submission handled by @formspree/ajax CDN) */
      const contactForm = document.querySelector("[data-contact-form]");
      if (contactForm) {
        if (!isPlaceholder(site.formspreeId)) {
          contactForm.action = "https://formspree.io/f/" + encodeURIComponent(site.formspreeId);
        }
        const params = new URLSearchParams(window.location.search);
        const preProduct = params.get("product");
        const selectEl = contactForm.querySelector('select[name="product"]');
        if (preProduct && selectEl) {
          Array.from(selectEl.options).forEach(function (opt) {
            if (opt.value === preProduct) selectEl.value = preProduct;
          });
        }
        /* Ready-made Claude app links pass ?app=<id>: name it in the message */
        const preApp = params.get("app");
        const msgEl = contactForm.querySelector('textarea[name="message"]');
        if (preApp && msgEl && !msgEl.value) {
          const appNames = {
            "canon-fitness-pro": "Canon Fitness Pro",
            "foodspace": "FoodSpace",
            "verba-studio": "Verba Studio",
            "canon-logic-os": "Canon Logic OS",
            "ai-masterclass": "AI Masterclass"
          };
          if (appNames[preApp]) msgEl.value = "I'd like the Claude version of " + appNames[preApp] + ".";
        }
      }
    }

    if (Array.isArray(products)) {
      const bySlug = {};
      products.forEach(function (p) { bySlug[p.slug] = p; });

      /* Inject gated checkout button ONLY if checkoutUrl is configured */
      document.querySelectorAll("[data-checkout-slot]").forEach(function (slot) {
        const slug = slot.getAttribute("data-checkout-slot");
        const prod = bySlug[slug];
        if (!prod || isPlaceholder(prod.checkoutUrl)) {
          slot.hidden = true;
          return;
        }
        const label = prod.checkoutLabel || "Buy access";
        const price = prod.priceLabel ? " (" + prod.priceLabel + ")" : "";
        slot.hidden = false;
        slot.innerHTML = '<a class="btn btn-teal btn-sm" href="' + prod.checkoutUrl + '" target="_blank" rel="noopener noreferrer">' + label + price + '</a>';
      });

      /* Interactive Honesty block on Home */
      const honestyBox = document.querySelector("[data-honesty-switcher]");
      if (honestyBox) {
        const pills = honestyBox.querySelectorAll("[data-honesty-slug]");
        const doesList = honestyBox.querySelector("[data-honesty-does]");
        const doesntList = honestyBox.querySelector("[data-honesty-doesnt]");

        function renderHonesty(slug) {
          const prod = bySlug[slug];
          if (!prod) return;
          pills.forEach(function (p) {
            p.setAttribute("aria-pressed", String(p.getAttribute("data-honesty-slug") === slug));
          });
          if (doesList) {
            doesList.innerHTML = prod.whatItDoes.map(function (item) { return "<li>" + item + "</li>"; }).join("");
          }
          if (doesntList) {
            doesntList.innerHTML = prod.whatItDoesnt.map(function (item) { return "<li>" + item + "</li>"; }).join("");
          }
        }

        pills.forEach(function (pill) {
          pill.addEventListener("click", function () {
            renderHonesty(pill.getAttribute("data-honesty-slug"));
          });
        });
        renderHonesty("canon-os");
      }
    }
  });

  /* 12. Scroll reveal */
  if (!reducedMotion && "IntersectionObserver" in window) {
    const revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll(".reveal").forEach(function (el) {
      revObs.observe(el);
    });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("is-visible");
    });
  }
})();

/* 13. URL ?door= filter sync and click-to-load sandboxed phone previews in Canon Lab */
(function () {
  "use strict";
  const params = new URLSearchParams(window.location.search);
  const door = params.get("door");
  if (door) {
    const map = {
      "learning": "learning-ai",
      "learning-ai": "learning-ai",
      "families": "parents",
      "parents": "parents",
      "business": "small-business",
      "small-business": "small-business"
    };
    const key = map[door.toLowerCase()];
    if (key) {
      const btn = document.querySelector('[data-filter="' + key + '"]');
      if (btn) btn.click();
    }
  }

  document.querySelectorAll("[data-live-preview-btn]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const url = btn.getAttribute("data-live-preview-url");
      const title = btn.getAttribute("data-live-preview-title") || "App preview";
      const targetId = btn.getAttribute("data-live-preview-target");
      const slot = targetId ? document.getElementById(targetId) : null;
      if (!url || !slot) return;

      if (slot.getAttribute("data-loaded") === "true") {
        slot.hidden = !slot.hidden;
        btn.textContent = slot.hidden ? "Try live here" : "Hide preview";
        return;
      }

      slot.hidden = false;
      slot.setAttribute("data-loaded", "true");
      slot.innerHTML =
        '<div style="margin-top:14px;border-radius:16px;overflow:hidden;border:1px solid var(--border-strong);background:#0b1020;">' +
        '<iframe src="' + url + '" title="' + title + '" loading="lazy" sandbox="allow-scripts allow-same-origin allow-forms" style="width:100%;height:460px;border:0;display:block;"></iframe>' +
        "</div>";
      btn.textContent = "Hide preview";
    });
  });
})();

/* 14. Show mobile floating CTA only after scrolling past hero / initial fold */
(function () {
  "use strict";
  const fab = document.querySelector(".mobile-fab");
  if (!fab) return;
  const hero = document.querySelector(".hero");
  if (hero && "IntersectionObserver" in window) {
    const obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        fab.classList.toggle("is-visible", !entry.isIntersecting);
      });
    }, { threshold: 0.15 });
    obs.observe(hero);
  } else {
    function onScroll() {
      fab.classList.toggle("is-visible", window.scrollY > 280);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* 12. Workflow checklist (saved in localStorage, with reset and print) */
  document.querySelectorAll("[data-checklist]").forEach(function (box) {
    const key = box.getAttribute("data-checklist-key") || "canon-checklist";
    const items = Array.prototype.slice.call(box.querySelectorAll("[data-checklist-item]"));
    const progress = box.querySelector("[data-checklist-progress]");
    const bar = box.querySelector("[data-checklist-bar]");
    const resetBtn = box.querySelector("[data-checklist-reset]");
    const printBtn = box.querySelector("[data-checklist-print]");
    if (!items.length) return;

    function readSaved() {
      try {
        const raw = localStorage.getItem(key);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === "object" ? parsed : {};
      } catch (e) {
        return {};
      }
    }

    function save() {
      const state = {};
      items.forEach(function (input) {
        state[input.getAttribute("data-checklist-item")] = input.checked;
      });
      try {
        localStorage.setItem(key, JSON.stringify(state));
      } catch (e) {
        /* Storage unavailable (private mode); ticks still work for this visit. */
      }
    }

    function updateProgress() {
      const done = items.filter(function (input) { return input.checked; }).length;
      if (progress) {
        progress.textContent = done === items.length
          ? "All " + items.length + " steps checked. Nice work."
          : done + " of " + items.length + " steps checked";
      }
      if (bar) bar.style.width = Math.round((done / items.length) * 100) + "%";
    }

    const saved = readSaved();
    items.forEach(function (input) {
      input.checked = saved[input.getAttribute("data-checklist-item")] === true;
      input.addEventListener("change", function () {
        save();
        updateProgress();
      });
    });
    updateProgress();

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        items.forEach(function (input) { input.checked = false; });
        try { localStorage.removeItem(key); } catch (e) { /* ignore */ }
        updateProgress();
        items[0].focus();
      });
    }

    if (printBtn) {
      printBtn.addEventListener("click", function () {
        window.print();
      });
    }
  });
})();
