(function () {
  "use strict";

  const STORAGE_KEY = "cl2_grade4_ss_v1";
  let state = {
    completed: {},
    stamps: 0,
    theme: "light",
    focus: false
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved && typeof saved === "object") {
      state = Object.assign(state, saved);
    }
  } catch (e) {}

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
    renderProgress();
  }

  function markLabDone(labKey) {
    if (!state.completed[labKey]) {
      state.completed[labKey] = true;
    }
    state.stamps += 1;
    saveState();
  }

  function renderProgress() {
    const keys = ["regions", "tribes", "timeline", "chains", "gov"];
    let doneCount = 0;
    keys.forEach(function (k) {
      const tab = document.getElementById("tab-" + k);
      const isDone = Boolean(state.completed[k]);
      if (isDone) doneCount += 1;
      if (tab) tab.classList.toggle("is-done", isDone);
    });
    const pct = Math.round((doneCount / keys.length) * 100);
    const bar = document.getElementById("progressBar");
    const countEl = document.getElementById("progressCount");
    const starsEl = document.getElementById("starsEarned");
    if (bar) bar.style.width = pct + "%";
    if (countEl) countEl.textContent = doneCount + " / 5 labs completed";
    if (starsEl) starsEl.textContent = state.stamps + " stamps earned";
  }

  /* Header toggles */
  const themeBtn = document.getElementById("themeToggle");
  const focusBtn = document.getElementById("focusToggle");
  const resetBtn = document.getElementById("resetProgress");

  function applyPrefs() {
    document.documentElement.setAttribute("data-theme", state.theme);
    document.body.classList.toggle("focus-mode", Boolean(state.focus));
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(state.theme === "dark"));
      themeBtn.textContent = state.theme === "dark" ? "Light Mode" : "Dark Mode";
    }
    if (focusBtn) {
      focusBtn.setAttribute("aria-pressed", String(Boolean(state.focus)));
    }
  }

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
      state.completed = {};
      state.stamps = 0;
      saveState();
    });
  }

  /* Tab switching */
  const tabs = document.querySelectorAll(".lab-tab");
  const panels = document.querySelectorAll(".lab-panel[role='tabpanel']");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      const target = tab.getAttribute("data-tab");
      tabs.forEach(function (t) { t.setAttribute("aria-selected", String(t === tab)); });
      panels.forEach(function (p) { p.classList.toggle("is-active", p.id === "panel-" + target); });
    });
  });

  /* LAB 1A: 4-Regions Texas SVG Map */
  const regionsData = {
    coastal: {
      badge: "Coastal Plains",
      title: "Coastal Plains",
      desc: "The largest and most populated region in Texas, stretching from the Piney Woods to the Gulf of Mexico.",
      facts: [
        "Landforms: Flat coastal plains, bays, barrier islands, and rich river deltas.",
        "Climate: Warm and humid with the highest annual rainfall in Texas.",
        "Major Cities & Economy: Houston, Dallas, Austin, San Antonio; shipping ports, energy, timber, and farming."
      ]
    },
    north: {
      badge: "North Central Plains",
      title: "North Central Plains",
      desc: "Rolling hills, grasslands, and wooded belts sitting between the Coastal Plains and the Great Plains.",
      facts: [
        "Landforms: Rolling prairies, limestone hills, and the Cross Timbers.",
        "Climate: Hot summers, cool winters, and moderate rainfall.",
        "Major Cities & Economy: Fort Worth, Abilene, Wichita Falls; cattle ranching, agribusiness, and manufacturing."
      ]
    },
    great: {
      badge: "Great Plains",
      title: "Great Plains",
      desc: "High flat plateaus and dramatic canyons stretching across the Texas Panhandle and the Edwards Plateau.",
      facts: [
        "Landforms: High Plains, Palo Duro Canyon, and Caprock Escarpment.",
        "Climate: Dry and windy with cooler winters and occasional dust storms.",
        "Major Cities & Economy: Amarillo, Lubbock, Midland; wheat and cotton farming, wind turbines, oil, and ranching."
      ]
    },
    mountains: {
      badge: "Mountains and Basins",
      title: "Mountains and Basins",
      desc: "Far West Texas, home to the state's highest mountain peak and driest desert landscapes.",
      facts: [
        "Landforms: Guadalupe Peak (highest point in Texas), Chihuahuan Desert, and the Rio Grande.",
        "Climate: Arid desert climate with very little yearly rainfall.",
        "Major Cities & Economy: El Paso; international trade, tourism (Big Bend), and irrigated farming near rivers."
      ]
    }
  };

  function selectRegion(key) {
    const r = regionsData[key];
    if (!r) return;
    document.querySelectorAll(".tx-region").forEach(function (el) {
      el.classList.toggle("is-selected", el.getAttribute("data-region") === key);
    });
    document.getElementById("regionBadge").textContent = r.badge;
    document.getElementById("regionTitle").textContent = r.title;
    document.getElementById("regionDesc").textContent = r.desc;
    const list = document.getElementById("regionFacts");
    list.innerHTML = "";
    r.facts.forEach(function (f) {
      const li = document.createElement("li");
      li.textContent = f;
      list.appendChild(li);
    });
  }

  document.querySelectorAll(".tx-region").forEach(function (poly) {
    function openRegion() {
      selectRegion(poly.getAttribute("data-region"));
    }
    poly.addEventListener("click", openRegion);
    poly.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openRegion();
      }
    });
  });

  /* LAB 1B: Adapt or Modify */
  const adaptCases = [
    { text: "Early Gulf Coast families built lightweight shelters and wore cool clothing during humid summers.", answer: "adapt", note: "Adapting means adjusting your own clothing, shelter, or habits to fit the climate." },
    { text: "Engineers built dams across Texas rivers to create reservoirs for drinking water and flood control.", answer: "modify", note: "Modifying means physically changing the land or waterways." },
    { text: "West Texas farmers pumped underground aquifer water through irrigation pipes to grow crops in dry soil.", answer: "modify", note: "Adding irrigation systems modifies the environment to support farming." },
    { text: "Plains tribes followed seasonal bison herds across the open grasslands.", answer: "adapt", note: "Moving with seasonal resources is adapting to the environment." }
  ];
  let adaptIdx = 0;

  function renderAdapt() {
    document.getElementById("adaptPrompt").textContent = "Scenario " + (adaptIdx + 1) + " of " + adaptCases.length + ": " + adaptCases[adaptIdx].text;
  }

  function checkAdapt(choice) {
    const c = adaptCases[adaptIdx];
    const fb = document.getElementById("adaptFeedback");
    if (choice === c.answer) {
      fb.className = "feedback show ok";
      fb.textContent = "Correct! " + c.note;
      markLabDone("regions");
      adaptIdx = (adaptIdx + 1) % adaptCases.length;
      renderAdapt();
    } else {
      fb.className = "feedback show try";
      fb.textContent = "Think: Did people change themselves (adapt), or physically change the land (modify)? Try again!";
    }
  }
  document.getElementById("btnAdapt").addEventListener("click", function () { checkAdapt("adapt"); });
  document.getElementById("btnModify").addEventListener("click", function () { checkAdapt("modify"); });

  /* LAB 2: First Texans Explorer */
  const tribePairs = [
    { id: "caddo", clue: "Southeastern farmers in East Texas who built tall grass dome houses and traded along rivers.", target: "Caddo" },
    { id: "karankawa", clue: "Gulf Coast fishers and gatherers who used dugout canoes and moved with the seasons.", target: "Karankawa" },
    { id: "comanche", clue: "Skilled Plains riders and hunters who followed bison herds in portable teepees.", target: "Comanche / Lipan Apache" },
    { id: "jumano", clue: "Puebloan traders of West Texas who built adobe brick homes near the Rio Grande.", target: "Jumano" }
  ];
  let pickedTribeClue = null;
  let matchedTribes = {};

  function renderTribes() {
    const clueCol = document.getElementById("tribeClues");
    const targetCol = document.getElementById("tribeTargets");
    clueCol.innerHTML = "";
    targetCol.innerHTML = "";

    tribePairs.forEach(function (tp) {
      const cb = document.createElement("button");
      cb.type = "button";
      cb.className = "tile";
      if (matchedTribes[tp.id]) {
        cb.classList.add("is-correct");
        cb.disabled = true;
      } else if (pickedTribeClue === tp.id) {
        cb.classList.add("is-picked");
      }
      cb.textContent = tp.clue;
      cb.addEventListener("click", function () {
        pickedTribeClue = tp.id;
        renderTribes();
      });
      clueCol.appendChild(cb);
    });

    const shuffledTargets = [tribePairs[2], tribePairs[0], tribePairs[3], tribePairs[1]];
    shuffledTargets.forEach(function (tp) {
      const tb = document.createElement("button");
      tb.type = "button";
      tb.className = "tile";
      if (matchedTribes[tp.id]) {
        tb.classList.add("is-correct");
        tb.disabled = true;
      }
      tb.textContent = tp.target;
      tb.addEventListener("click", function () {
        const fb = document.getElementById("tribeFeedback");
        if (!pickedTribeClue) {
          fb.className = "feedback show try";
          fb.textContent = "Tap a culture clue on the left first, then tap its matching tribe.";
          return;
        }
        if (pickedTribeClue === tp.id) {
          matchedTribes[tp.id] = true;
          pickedTribeClue = null;
          const total = Object.keys(matchedTribes).length;
          fb.className = "feedback show ok";
          fb.textContent = total === 4
            ? "All 4 First Texans groups matched! Geography shaped every way of life."
            : "Matched " + tp.target + "! (" + total + " / 4 complete)";
          if (total === 4) markLabDone("tribes");
          renderTribes();
        } else {
          fb.className = "feedback show try";
          fb.textContent = "Not a match for " + tp.target + ". Check the region and food/shelter clue.";
        }
      });
      targetCol.appendChild(tb);
    });
  }

  let todayCorrectCount = 0;
  document.querySelectorAll("#todayTribes .tile").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const fb = document.getElementById("todayFeedback");
      if (btn.getAttribute("data-today") === "yes") {
        if (!btn.classList.contains("is-correct")) {
          btn.classList.add("is-correct");
          todayCorrectCount += 1;
        }
        fb.className = "feedback show ok";
        fb.textContent = todayCorrectCount === 3
          ? "You found all 3 tribes remaining in Texas today: Ysleta Del Sur Pueblo, Alabama-Coushatta, and Kickapoo!"
          : "Correct! (" + todayCorrectCount + " / 3 Texas tribes found)";
        if (todayCorrectCount === 3) markLabDone("tribes");
      } else {
        btn.classList.add("is-wrong");
        fb.className = "feedback show try";
        fb.textContent = "That nation is from outside Texas. Look for the three Texas-based tribes.";
      }
    });
  });

  /* LAB 3: Clickable Texas History Timeline */
  const eras = [
    { label: "Early People", span: "Before 1500s", title: "American Indians in Texas", summary: "Diverse cultures including the Caddo, Karankawa, Comanche, Lipan Apache, and Jumano adapted to Texas's four natural regions." },
    { label: "Exploration", span: "1519 - 1700s", title: "European Exploration & Spanish Missions", summary: "Spanish explorers mapped the Texas coast and built missions and presidios; French explorer La Salle built Fort St. Louis." },
    { label: "Empresarios", span: "1821 - 1835", title: "Mexican Texas & Empresario Settlements", summary: "After Mexico won independence from Spain, empresarios like Stephen F. Austin brought settlers to Texas." },
    { label: "Revolution", span: "1835 - 1845", title: "Texas Revolution & Republic of Texas", summary: "Texans fought for independence at the Alamo and San Jacinto in 1836, then governed the Republic of Texas until U.S. annexation in 1845." },
    { label: "Civil War", span: "1861 - 1876", title: "Civil War, Juneteenth & Reconstruction", summary: "On June 19, 1865 (Juneteenth), news of freedom for enslaved people reached Galveston, followed by rebuilding and cattle drives." },
    { label: "Modern TX", span: "1901 - Today", title: "Spindletop Oil Boom & Modern Texas", summary: "The 1901 Spindletop gusher launched the oil industry, followed by urbanization, aerospace (NASA), and global technology." }
  ];

  function renderEra(idx) {
    const e = eras[idx];
    document.getElementById("eraSpan").textContent = e.span;
    document.getElementById("eraTitle").textContent = e.title;
    document.getElementById("eraSummary").textContent = e.summary;
    document.querySelectorAll(".era-btn").forEach(function (b, i) {
      b.setAttribute("aria-pressed", String(i === idx));
    });
  }

  const eraStrip = document.getElementById("eraStrip");
  eras.forEach(function (e, i) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "era-btn";
    b.textContent = e.label;
    b.setAttribute("aria-pressed", String(i === 0));
    b.addEventListener("click", function () { renderEra(i); });
    eraStrip.appendChild(b);
  });

  const yearChallenges = [
    { prompt: "In what year did Texans win independence at the Battle of San Jacinto?", year: "1836", note: "1836 is Texas Independence year (Alamo, Declaration, San Jacinto)." },
    { prompt: "In what year did Texas join the United States as the 28th state (Annexation)?", year: "1845", note: "Texas was annexed to the United States in 1845." },
    { prompt: "In what year was Juneteenth announced in Galveston, Texas?", year: "1865", note: "June 19, 1865 marks Juneteenth in Galveston." },
    { prompt: "In what year did the Spindletop oil gusher erupt near Beaumont?", year: "1901", note: "The 1901 Spindletop discovery sparked the Texas oil boom." }
  ];
  let yearIdx = 0;

  function renderYearChallenge() {
    document.getElementById("yearChallengePrompt").textContent = "Question " + (yearIdx + 1) + " of 4: " + yearChallenges[yearIdx].prompt;
  }

  document.querySelectorAll("#yearTiles .tile").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const ch = yearChallenges[yearIdx];
      const fb = document.getElementById("yearFeedback");
      if (btn.getAttribute("data-year") === ch.year) {
        fb.className = "feedback show ok";
        fb.textContent = "Spot on! " + ch.note;
        markLabDone("timeline");
        yearIdx = (yearIdx + 1) % yearChallenges.length;
        renderYearChallenge();
      } else {
        fb.className = "feedback show try";
        fb.textContent = "Not that year. Tap the eras above for a quick clue, then try again!";
      }
    });
  });

  /* LAB 4: Cause & Effect Chain Builder */
  const chainPairs = [
    { id: "oil", cause: "Oil gushes at Spindletop in 1901.", effect: "Boomtowns grow fast and Texas builds a huge energy economy." },
    { id: "rail", cause: "Railroads expand across Texas after the Civil War.", effect: "Ranchers and farmers ship cattle and crops faster, and new towns grow along tracks." },
    { id: "juneteenth", cause: "General Granger announces emancipation in Galveston on June 19, 1865.", effect: "Enslaved Texans learn of their freedom, starting the Juneteenth celebration." },
    { id: "supply", cause: "Many buyers want fresh strawberries during a short dry harvest.", effect: "Low supply and high demand cause strawberry prices to rise." }
  ];
  let pickedCause = null;
  let matchedChains = {};

  function renderChains() {
    const cCol = document.getElementById("causeCol");
    const eCol = document.getElementById("effectCol");
    cCol.innerHTML = "";
    eCol.innerHTML = "";

    chainPairs.forEach(function (cp) {
      const cb = document.createElement("button");
      cb.type = "button";
      cb.className = "tile";
      if (matchedChains[cp.id]) {
        cb.classList.add("is-correct");
        cb.disabled = true;
      } else if (pickedCause === cp.id) {
        cb.classList.add("is-picked");
      }
      cb.textContent = "CAUSE: " + cp.cause;
      cb.addEventListener("click", function () {
        pickedCause = cp.id;
        renderChains();
      });
      cCol.appendChild(cb);
    });

    const effectOrder = [chainPairs[3], chainPairs[1], chainPairs[0], chainPairs[2]];
    effectOrder.forEach(function (cp) {
      const eb = document.createElement("button");
      eb.type = "button";
      eb.className = "tile";
      if (matchedChains[cp.id]) {
        eb.classList.add("is-correct");
        eb.disabled = true;
      }
      eb.textContent = "EFFECT: " + cp.effect;
      eb.addEventListener("click", function () {
        const fb = document.getElementById("chainFeedback");
        if (!pickedCause) {
          fb.className = "feedback show try";
          fb.textContent = "Tap a CAUSE card on the left first, then tap its EFFECT on the right.";
          return;
        }
        if (pickedCause === cp.id) {
          matchedChains[cp.id] = true;
          pickedCause = null;
          const total = Object.keys(matchedChains).length;
          fb.className = "feedback show ok";
          fb.textContent = total === 4
            ? "All 4 Cause & Effect chains snapped together!"
            : "Nice connection! (" + total + " / 4 chains built)";
          if (total === 4) markLabDone("chains");
          renderChains();
        } else {
          fb.className = "feedback show try";
          fb.textContent = "That effect belongs to a different cause. Check the keywords and try again!";
        }
      });
      eCol.appendChild(eb);
    });
  }

  /* LAB 5A: 3-Branch Capitol Board */
  const branchCards = [
    { text: "Texas Senators and Representatives debate and vote on a new school safety bill.", branch: "legislative", note: "The Legislative Branch writes and votes on laws." },
    { text: "The Governor of Texas signs a bill into law and leads state emergency agencies.", branch: "executive", note: "The Executive Branch (led by the Governor) carries out and enforces laws." },
    { text: "Judges on the Texas Supreme Court decide whether a law follows the Texas Constitution.", branch: "judicial", note: "The Judicial Branch (courts and judges) interprets laws." }
  ];
  let branchIdx = 0;

  function renderBranchCard() {
    document.getElementById("branchCardText").textContent = "Duty " + (branchIdx + 1) + " of 3: " + branchCards[branchIdx].text;
  }

  document.querySelectorAll("[data-branch]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const c = branchCards[branchIdx];
      const fb = document.getElementById("branchFeedback");
      if (btn.getAttribute("data-branch") === c.branch) {
        fb.className = "feedback show ok";
        fb.textContent = "Correct! " + c.note;
        markLabDone("gov");
        branchIdx = (branchIdx + 1) % branchCards.length;
        renderBranchCard();
      } else {
        fb.className = "feedback show try";
        fb.textContent = "Hint: Legislative = makes laws, Executive = Governor carries out laws, Judicial = courts interpret laws.";
      }
    });
  });

  /* LAB 5B: Primary vs. Secondary Source Sorter */
  const sourceCards = [
    { text: "William B. Travis's 1836 letter written from inside the Alamo.", type: "primary", note: "Primary source! It was written during the 1836 siege by someone who was there." },
    { text: "A 2024 Grade 4 Texas History textbook chapter about the Alamo.", type: "secondary", note: "Secondary source! Historians wrote it many years later using earlier records." },
    { text: "A 1901 black-and-white photograph of the Spindletop oil gusher.", type: "primary", note: "Primary source! Photographs captured during an event are original eyewitness records." },
    { text: "An online encyclopedia article summarizing the life of Sam Houston.", type: "secondary", note: "Secondary source! Encyclopedias summarize historical research written later." }
  ];
  let sourceIdx = 0;

  function renderSourceCard() {
    document.getElementById("sourceCardText").textContent = "Artifact " + (sourceIdx + 1) + " of 4: " + sourceCards[sourceIdx].text;
  }

  document.querySelectorAll("[data-source]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const s = sourceCards[sourceIdx];
      const fb = document.getElementById("sourceFeedback");
      if (btn.getAttribute("data-source") === s.type) {
        fb.className = "feedback show ok";
        fb.textContent = "Exact match! " + s.note;
        markLabDone("gov");
        sourceIdx = (sourceIdx + 1) % sourceCards.length;
        renderSourceCard();
      } else {
        fb.className = "feedback show try";
        fb.textContent = "Ask: Was this created during the event by an eyewitness (Primary), or written later (Secondary)?";
      }
    });
  });

  /* Lead4ward Academic Vocabulary Flip Deck */
  const vocabList = [
    { term: "Region", se: "4.6A", def: "An area of land that shares similar physical features, climate, or ways of life." },
    { term: "Adapt", se: "4.8A", def: "To adjust your clothing, shelter, or habits to fit the natural environment." },
    { term: "Modify", se: "4.8B", def: "To physically change the environment, such as building dams, roads, or irrigation." },
    { term: "Empresario", se: "4.2E", def: "A land agent who brought settlers to Mexican Texas in the 1820s and 1830s." },
    { term: "Annexation", se: "4.3E", def: "Adding a territory or republic to an existing nation, as Texas joined the U.S. in 1845." },
    { term: "Juneteenth", se: "4.4A", def: "June 19, 1865, when enslaved people in Galveston, Texas learned they were free." },
    { term: "Free Enterprise", se: "4.10B", def: "An economic system where people can start businesses and choose what to buy and sell." },
    { term: "Primary Source", se: "4.19A", def: "An original record created during a historical event, such as a letter, diary, or photo." }
  ];

  const vGrid = document.getElementById("vocabGrid");
  vocabList.forEach(function (v) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "vocab-card";
    btn.setAttribute("aria-pressed", "false");
    btn.innerHTML =
      '<div class="v-front"><span class="tab-se">' + v.se + '</span><div style="font-size:1.05rem;font-weight:800;margin-top:6px;">' + v.term + '</div><div style="font-size:0.78rem;color:var(--ink-muted);margin-top:10px;">Tap to flip</div></div>' +
      '<div class="v-back"><strong style="color:var(--ink);">' + v.term + ':</strong> ' + v.def + '</div>';
    btn.addEventListener("click", function () {
      const pressed = btn.getAttribute("aria-pressed") === "true";
      btn.setAttribute("aria-pressed", String(!pressed));
    });
    vGrid.appendChild(btn);
  });

  /* Init */
  applyPrefs();
  renderProgress();
  selectRegion("coastal");
  renderAdapt();
  renderTribes();
  renderEra(0);
  renderYearChallenge();
  renderChains();
  renderBranchCard();
  renderSourceCard();
})();
