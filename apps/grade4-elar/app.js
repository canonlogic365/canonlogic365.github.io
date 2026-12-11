(function () {
  "use strict";

  const STORAGE_KEY = "cl2_grade4_elar_v1";
  let state = {
    completed: {},
    checks: 0,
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
    state.checks += 1;
    saveState();
  }

  function renderProgress() {
    const keys = ["wordlab", "inference", "plot", "craft", "mechanic"];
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
    if (starsEl) starsEl.textContent = state.checks + " checks earned";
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
      state.checks = 0;
      saveState();
    });
  }

  /* Tab navigation */
  const tabs = document.querySelectorAll(".lab-tab");
  const panels = document.querySelectorAll(".lab-panel[role='tabpanel']");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      const target = tab.getAttribute("data-tab");
      tabs.forEach(function (t) { t.setAttribute("aria-selected", String(t === tab)); });
      panels.forEach(function (p) { p.classList.toggle("is-active", p.id === "panel-" + target); });
    });
  });

  /* LAB 1A: Root & Affix Builder */
  const wordChallenges = [
    { prompt: 'Build a word that means "a person\'s own written signature."', p1: "auto", p2: "graph", word: "autograph", explain: "auto (self) + graph (write) = autograph." },
    { prompt: 'Build a word that means "to put something in the wrong spot."', p1: "mis-", p2: "place", word: "misplace", explain: "mis- (wrongly) + place = misplace." },
    { prompt: 'Build a word that means "a device under the ground or water that measures."', p1: "sub-", p2: "meter", word: "submeter", explain: "sub- (under) + meter (measure) = submeter." },
    { prompt: 'Build a word that means "the feeling of enjoying something."', p1: "enjoy", p2: "-ment", word: "enjoyment", explain: "enjoy + -ment (state or result) = enjoyment." }
  ];
  let wordIdx = 0;
  let picked1 = "";
  let picked2 = "";

  function renderWordBuilder() {
    const ch = wordChallenges[wordIdx];
    picked1 = "";
    picked2 = "";
    document.getElementById("wordChallengePrompt").textContent = ch.prompt;
    document.getElementById("slotPart1").textContent = "Pick part 1";
    document.getElementById("slotPart2").textContent = "Pick part 2";
    document.getElementById("slotResult").textContent = "?";
    const fb = document.getElementById("wordFeedback");
    fb.className = "feedback";

    const p1Options = ["auto", "mis-", "sub-", "enjoy"];
    const p2Options = ["graph", "place", "meter", "-ment"];

    const p1Wrap = document.getElementById("part1Tiles");
    const p2Wrap = document.getElementById("part2Tiles");
    p1Wrap.innerHTML = "";
    p2Wrap.innerHTML = "";

    p1Options.forEach(function (val) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tile";
      b.textContent = val;
      b.addEventListener("click", function () {
        picked1 = val;
        document.getElementById("slotPart1").textContent = val;
        p1Wrap.querySelectorAll(".tile").forEach(function (t) { t.classList.toggle("is-picked", t === b); });
      });
      p1Wrap.appendChild(b);
    });

    p2Options.forEach(function (val) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tile";
      b.textContent = val;
      b.addEventListener("click", function () {
        picked2 = val;
        document.getElementById("slotPart2").textContent = val;
        p2Wrap.querySelectorAll(".tile").forEach(function (t) { t.classList.toggle("is-picked", t === b); });
      });
      p2Wrap.appendChild(b);
    });
  }

  document.getElementById("checkWordBuild").addEventListener("click", function () {
    const ch = wordChallenges[wordIdx];
    const fb = document.getElementById("wordFeedback");
    if (!picked1 || !picked2) {
      fb.className = "feedback show try";
      fb.textContent = "Tap one tile from row 1 and one tile from row 2 first.";
      return;
    }
    if (picked1 === ch.p1 && picked2 === ch.p2) {
      document.getElementById("slotResult").textContent = ch.word;
      fb.className = "feedback show ok";
      fb.textContent = "Nice snap! " + ch.explain;
      markLabDone("wordlab");
    } else {
      document.getElementById("slotResult").textContent = picked1.replace("-", "") + picked2.replace("-", "");
      fb.className = "feedback show try";
      fb.textContent = "Close! Look at the clue again and try a different pair.";
    }
  });

  document.getElementById("nextWordChallenge").addEventListener("click", function () {
    wordIdx = (wordIdx + 1) % wordChallenges.length;
    renderWordBuilder();
  });

  /* LAB 1B: Suffix Spelling Transformer */
  const suffixCases = [
    { label: "hope + ing", rule: "drop-e", result: "hoping", note: "Drop the silent final e before adding -ing: hope -> hoping." },
    { label: "carry + ed", rule: "y-to-i", result: "carried", note: "Change y to i after a consonant before adding -ed: carry -> carried." },
    { label: "run + ing", rule: "double", result: "running", note: "Double the final consonant (short vowel + single consonant): run -> running." },
    { label: "happy + ness", rule: "y-to-i", result: "happiness", note: "Change y to i before adding -ness: happy -> happiness." }
  ];
  let suffixIdx = 0;

  function renderSuffixPairs() {
    const wrap = document.getElementById("suffixPairs");
    wrap.innerHTML = "";
    suffixCases.forEach(function (sc, i) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tile" + (i === suffixIdx ? " is-picked" : "");
      b.textContent = sc.label;
      b.addEventListener("click", function () {
        suffixIdx = i;
        document.getElementById("suffixEquation").textContent = sc.label + " = ?";
        document.getElementById("suffixFeedback").className = "feedback";
        renderSuffixPairs();
      });
      wrap.appendChild(b);
    });
  }

  document.querySelectorAll("#suffixRuleBtns .tile").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const sc = suffixCases[suffixIdx];
      const fb = document.getElementById("suffixFeedback");
      if (btn.getAttribute("data-rule") === sc.rule) {
        document.getElementById("suffixEquation").textContent = sc.label + " = " + sc.result;
        fb.className = "feedback show ok";
        fb.textContent = "Exact rule! " + sc.note;
        markLabDone("wordlab");
      } else {
        fb.className = "feedback show try";
        fb.textContent = "Not that rule for " + sc.label + ". Look at the last letter of the base word.";
      }
    });
  });

  /* LAB 2: Inference Detective (Highlight-the-Clue) */
  const clueCases = [
    {
      label: "Case 1 of 3 (Inference 4.6F)",
      question: "Tap the exact sentence that proves Leo was nervous before his piano recital.",
      sentences: [
        { text: "The auditorium lights dimmed as families took their seats.", correct: false },
        { text: "Backstage, Leo wiped his damp palms on his jeans and took three slow breaths.", correct: true },
        { text: "The shiny black piano sat in the center of the stage.", correct: false },
        { text: "A poster near the door listed all twelve performers.", correct: false }
      ],
      okText: "Spot on! Wiping damp palms and taking slow breaths is strong text evidence that Leo felt nervous."
    },
    {
      label: "Case 2 of 3 (Inference 4.6F)",
      question: "Tap the exact sentence that shows the storm arrived suddenly.",
      sentences: [
        { text: "At noon, Mia and her dad spread a picnic blanket under the oak tree.", correct: false },
        { text: "They packed turkey sandwiches, apple slices, and cold water.", correct: false },
        { text: "Within minutes, the sunny sky turned slate gray and cold raindrops slapped the blanket.", correct: true },
        { text: "Later that evening, they played a board game inside.", correct: false }
      ],
      okText: "Great proof! 'Within minutes, the sunny sky turned slate gray' proves the storm hit fast."
    },
    {
      label: "Case 3 of 3 (Context Clues 4.3B)",
      question: "Tap the clue sentence that helps you figure out what 'arid' means.",
      sentences: [
        { text: "Our class studied the Mountains and Basins region of West Texas.", correct: false },
        { text: "The arid desert receives only a few inches of rain all year, so cacti store water inside their stems.", correct: true },
        { text: "Many visitors hike the rocky trails in cool morning air.", correct: false }
      ],
      okText: "Nice detective work! 'Only a few inches of rain all year' gives a clear context clue that arid means very dry."
    }
  ];

  function renderClueCase(idx) {
    const c = clueCases[idx];
    document.getElementById("caseLabel").textContent = c.label;
    document.getElementById("caseQuestion").textContent = c.question;
    const box = document.getElementById("passageBox");
    const fb = document.getElementById("clueFeedback");
    fb.className = "feedback";
    box.innerHTML = "";

    document.querySelectorAll("[data-case]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(Number(b.getAttribute("data-case")) === idx));
    });

    c.sentences.forEach(function (s) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "clue-span";
      btn.textContent = s.text + " ";
      btn.addEventListener("click", function () {
        box.querySelectorAll(".clue-span").forEach(function (el) {
          el.classList.remove("is-lit", "is-miss");
        });
        if (s.correct) {
          btn.classList.add("is-lit");
          fb.className = "feedback show ok";
          fb.textContent = c.okText;
          markLabDone("inference");
        } else {
          btn.classList.add("is-miss");
          fb.className = "feedback show try";
          fb.textContent = "That sentence gives background, not the proof. Tap the sentence with the exact clue.";
        }
      });
      box.appendChild(btn);
    });
  }

  document.querySelectorAll("[data-case]").forEach(function (b) {
    b.addEventListener("click", function () {
      renderClueCase(Number(b.getAttribute("data-case")));
    });
  });

  /* LAB 3: Plot Mountain Rollercoaster */
  const plotBeats = [
    { station: 0, text: "Maya and Sam's solar car stops moving every time a cloud passes, so they test new wheel angles." },
    { station: 1, text: "Right before judging begins, a wire snaps, and Sam quickly uses Maya's copper tape trick to reconnect the panel." },
    { station: 2, text: "The car zips cleanly down the gym track while the judges jot notes on their clipboards." },
    { station: 3, text: "Maya and Sam win Best Teamwork and agree to build an even faster model next year." }
  ];
  const stationCoords = [
    { x: 175, y: 118 },
    { x: 330, y: 24 },
    { x: 475, y: 122 },
    { x: 595, y: 176 }
  ];
  let selectedBeat = null;
  let placedStations = {};

  function renderBeats() {
    const wrap = document.getElementById("beatTiles");
    wrap.innerHTML = "";
    const order = [2, 0, 3, 1];
    order.forEach(function (idx) {
      const beat = plotBeats[idx];
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tile";
      if (placedStations[beat.station]) {
        b.classList.add("is-correct");
        b.disabled = true;
      } else if (selectedBeat === beat.station) {
        b.classList.add("is-picked");
      }
      b.textContent = beat.text;
      b.addEventListener("click", function () {
        selectedBeat = beat.station;
        renderBeats();
      });
      wrap.appendChild(b);
    });
  }

  document.querySelectorAll(".station-node").forEach(function (node) {
    function handleStation() {
      const st = Number(node.getAttribute("data-station"));
      const fb = document.getElementById("plotFeedback");
      if (selectedBeat === null) {
        fb.className = "feedback show try";
        fb.textContent = "Tap a story beat card below first, then tap its station on the mountain.";
        return;
      }
      if (selectedBeat === st) {
        placedStations[st] = true;
        selectedBeat = null;
        const circle = document.getElementById("node-" + st);
        if (circle) circle.setAttribute("fill", "var(--success-soft)");
        const marker = document.getElementById("climberMarker");
        if (marker) {
          marker.setAttribute("transform", "translate(" + stationCoords[st].x + ", " + stationCoords[st].y + ")");
        }
        fb.className = "feedback show ok";
        const count = Object.keys(placedStations).length;
        fb.textContent = count === 4
          ? "Mountain conquered! All 4 plot elements are locked in order."
          : "Locked into station " + (st + 1) + "! Keep climbing (" + count + " / 4 placed).";
        if (count === 4) markLabDone("plot");
        renderBeats();
      } else {
        fb.className = "feedback show try";
        fb.textContent = "Not quite that station. Think about whether the problem is building up, peaking (climax), wrapping up, or ending.";
      }
    }
    node.addEventListener("click", handleStation);
    node.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleStation();
      }
    });
  });

  document.querySelectorAll("#themeTiles .tile").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const fb = document.getElementById("themeFeedback");
      const choice = btn.getAttribute("data-theme-choice");
      if (choice === "theme") {
        btn.classList.add("is-correct");
        fb.className = "feedback show ok";
        fb.textContent = "Yes! A theme is a complete life lesson supported by the story, not a single word or detail.";
        markLabDone("plot");
      } else {
        btn.classList.add("is-wrong");
        fb.className = "feedback show try";
        fb.textContent = choice === "topic"
          ? "'Teamwork' is just a 1-word topic. Pick the sentence that states a full life lesson."
          : "That is a plot detail, not a life lesson. Try the full lesson statement.";
      }
    });
  });

  /* LAB 4: Author's Craft Studio */
  function renderPov(mode) {
    const firstBtn = document.getElementById("povFirst");
    const thirdBtn = document.getElementById("povThird");
    const display = document.getElementById("povDisplay");
    const explain = document.getElementById("povExplain");
    firstBtn.setAttribute("aria-pressed", String(mode === "first"));
    thirdBtn.setAttribute("aria-pressed", String(mode === "third"));
    if (mode === "first") {
      display.innerHTML = '<span class="pov-pronoun">I</span> tightened <span class="pov-pronoun">my</span> helmet strap and stared down the steep bike trail. <span class="pov-pronoun">My</span> heart drummed fast, yet <span class="pov-pronoun">I</span> pushed off the pedals anyway.';
      explain.textContent = "First-Person POV: The narrator is inside the scene using I and my.";
    } else {
      display.innerHTML = '<span class="pov-pronoun">Maya</span> tightened <span class="pov-pronoun">her</span> helmet strap and stared down the steep bike trail. <span class="pov-pronoun">Her</span> heart drummed fast, yet <span class="pov-pronoun">she</span> pushed off the pedals anyway.';
      explain.textContent = "Third-Person POV: An outside narrator tells about Maya using she and her.";
    }
  }
  document.getElementById("povFirst").addEventListener("click", function () { renderPov("first"); });
  document.getElementById("povThird").addEventListener("click", function () { renderPov("third"); markLabDone("craft"); });

  const craftCards = [
    { text: '"The wind whispered secrets through the tall pine trees."', answer: "personification", note: "Personification gives a human action (whispered) to the wind." },
    { text: '"His backpack was as heavy as a sack of wet bricks."', answer: "simile", note: "Simile compares two things using 'as' or 'like'." },
    { text: '"Busy bees buzzed beside the bright bluebonnets."', answer: "alliteration", note: "Alliteration repeats the same starting consonant sound (b)." },
    { text: '"The library is a quiet island in the middle of a noisy week."', answer: "metaphor", note: "Metaphor directly calls one thing another without using like or as." }
  ];
  let craftIdx = 0;

  function renderCraftCard() {
    document.getElementById("craftCardText").textContent = craftCards[craftIdx].text;
  }

  document.querySelectorAll("#craftBuckets .tile").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const card = craftCards[craftIdx];
      const fb = document.getElementById("craftFeedback");
      if (btn.getAttribute("data-device") === card.answer) {
        fb.className = "feedback show ok";
        fb.textContent = "Correct! " + card.note;
        markLabDone("craft");
        craftIdx = (craftIdx + 1) % craftCards.length;
        renderCraftCard();
      } else {
        fb.className = "feedback show try";
        fb.textContent = "Check the clue words: like/as (simile), direct comparison (metaphor), human action (personification), or repeated first sounds (alliteration).";
      }
    });
  });

  /* LAB 5: Sentence Mechanic */
  const repairs = [
    {
      label: "Repair 1 of 4 (Comma Splice 4.11D(i))",
      bug: "Two complete sentences are joined with only a comma.",
      broken: "The trail was muddy, we wore our rain boots.",
      fixed: "The trail was muddy, so we wore our rain boots.",
      tools: [
        { text: "Add ', so' after muddy", ok: true, note: "Adding a coordinating conjunction (so) after the comma fixes the comma splice!" },
        { text: "Remove the period", ok: false, note: "Removing the end period would create a run-on." },
        { text: "Capitalize 'boots'", ok: false, note: "Common nouns like boots stay lowercase." }
      ]
    },
    {
      label: "Repair 2 of 4 (Irregular Past Tense 4.11D(ii))",
      bug: "Check the past-tense verb form.",
      broken: "Elena bringed her field notebook to the science garden.",
      fixed: "Elena brought her field notebook to the science garden.",
      tools: [
        { text: "Change 'bringed' to 'brought'", ok: true, note: "'Bring' is an irregular verb; its past tense is 'brought'." },
        { text: "Change 'bringed' to 'brang'", ok: false, note: "'Brang' is not standard past tense; try 'brought'." },
        { text: "Delete 'field'", ok: false, note: "The bug is the verb 'bringed'." }
      ]
    },
    {
      label: "Repair 3 of 4 (Dialogue Quotation Marks 4.11D(x))",
      bug: "Spoken words need quotation marks around them.",
      broken: "Coach Ramirez called out, Great hustle today!",
      fixed: 'Coach Ramirez called out, "Great hustle today!"',
      tools: [
        { text: 'Wrap "Great hustle today!" in quotation marks', ok: true, note: "Exact spoken words go inside quotation marks with the exclamation mark inside." },
        { text: "Remove the comma after out", ok: false, note: "Keep the comma before the spoken quote." },
        { text: "Change 'called' to 'calling'", ok: false, note: "The verb tense is already fine." }
      ]
    },
    {
      label: "Repair 4 of 4 (Possessive Apostrophe 4.11D(x))",
      bug: "Show that the telescope belongs to Marcus.",
      broken: "We spotted Saturn through Marcus telescope.",
      fixed: "We spotted Saturn through Marcus's telescope.",
      tools: [
        { text: "Use possessive: Marcus's telescope", ok: true, note: "An apostrophe shows ownership (the telescope belongs to Marcus)." },
        { text: "Change 'spotted' to 'spot'", ok: false, note: "The sentence is already in past tense." },
        { text: "Add a comma after through", ok: false, note: "No comma belongs inside the prepositional phrase." }
      ]
    }
  ];
  let repairIdx = 0;

  function renderRepair() {
    const r = repairs[repairIdx];
    document.getElementById("repairLabel").textContent = r.label;
    document.getElementById("repairBug").textContent = "Bug spotted: " + r.bug;
    const box = document.getElementById("brokenSentence");
    box.className = "broken-sentence";
    box.textContent = r.broken;
    const fb = document.getElementById("repairFeedback");
    fb.className = "feedback";

    const toolsWrap = document.getElementById("repairTools");
    toolsWrap.innerHTML = "";
    r.tools.forEach(function (t) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tile";
      b.textContent = t.text;
      b.addEventListener("click", function () {
        if (t.ok) {
          box.className = "broken-sentence fixed";
          box.textContent = r.fixed;
          fb.className = "feedback show ok";
          fb.textContent = "Fixed! " + t.note;
          markLabDone("mechanic");
        } else {
          fb.className = "feedback show try";
          fb.textContent = t.note;
        }
      });
      toolsWrap.appendChild(b);
    });
  }

  document.getElementById("nextRepairBtn").addEventListener("click", function () {
    repairIdx = (repairIdx + 1) % repairs.length;
    renderRepair();
  });

  /* Lead4ward Academic Vocabulary Flip Deck */
  const vocabList = [
    { term: "Inference", se: "4.6F", def: "A smart conclusion made by combining clues in the text with what you already know." },
    { term: "Text Evidence", se: "4.7C", def: "Exact words or details from a passage that prove your answer." },
    { term: "Theme", se: "4.8A", def: "The central life lesson or message an author shares through a story." },
    { term: "Climax", se: "4.8C", def: "The turning point of a story where the main problem reaches its peak." },
    { term: "Affix", se: "4.3C", def: "A word part added to the beginning (prefix) or end (suffix) of a base word." },
    { term: "Homophone", se: "4.3D", def: "Words that sound the same but have different spellings and meanings (rain / reign)." },
    { term: "Central Idea", se: "4.9D", def: "The main point an informational text is teaching, backed up by key details." },
    { term: "Claim", se: "4.9E", def: "The author's main position or argument supported by facts." }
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
  renderWordBuilder();
  renderSuffixPairs();
  renderClueCase(0);
  renderBeats();
  renderPov("first");
  renderCraftCard();
  renderRepair();
})();
