(function () {
  "use strict";

  window.Grade4Hub.registerSubject("elar", function (root) {
    root.innerHTML = `
      <nav class="lab-nav" role="tablist" aria-label="Grade 4 ELAR labs">
        <button class="lab-tab" data-lab-tab="wordlab" aria-selected="true"><span class="tab-se">4.3C · 4.2B</span><span class="tab-name">1. Word Lab</span></button>
        <button class="lab-tab" data-lab-tab="inference" aria-selected="false"><span class="tab-se">4.6F · 4.7C</span><span class="tab-name">2. Clue Detective</span></button>
        <button class="lab-tab" data-lab-tab="plot" aria-selected="false"><span class="tab-se">4.8C · 4.8A</span><span class="tab-name">3. Plot Mountain</span></button>
        <button class="lab-tab" data-lab-tab="craft" aria-selected="false"><span class="tab-se">4.10D · 4.10E</span><span class="tab-name">4. Craft Studio</span></button>
        <button class="lab-tab" data-lab-tab="mechanic" aria-selected="false"><span class="tab-se">4.11C · 4.11D</span><span class="tab-name">5. Sentence Mechanic</span></button>
      </nav>

      <section class="lab-panel is-active" data-lab-panel="wordlab">
        <div class="panel-head">
          <div><h2>Word Lab: Root &amp; Affix Snapper</h2><p>Snap prefixes, roots, and suffixes together to build real 4th-grade words.</p></div>
          <span class="se-pill">TEKS 4.3C · 4.2B(vi)</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p>Have your child say the meaning of each word part out loud before snapping (example: auto = self, graph = write).</p></details>
        <div class="workbench">
          <p id="el-wprompt" style="font-weight:700;margin:0 0 10px;"></p>
          <div class="tile-row" id="el-p1"></div>
          <div class="tile-row" id="el-p2"></div>
          <div class="tile-row">
            <button type="button" class="btn-primary" id="el-wcheck">Check Word</button>
            <button type="button" class="tile" id="el-wnext">Next Word</button>
          </div>
          <div id="el-wfb" class="feedback" role="status"></div>
        </div>
      </section>

      <section class="lab-panel" data-lab-panel="inference">
        <div class="panel-head">
          <div><h2>Highlight-the-Clue Inference Detective</h2><p>Tap the exact sentence in the passage that proves the inference.</p></div>
          <span class="se-pill">TEKS 4.6F · 4.3B · 4.7C</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p>Ask: "Which exact words prove that?" Good readers point right to text evidence instead of guessing.</p></details>
        <div class="workbench">
          <p id="el-iq" style="font-weight:700;margin:0 0 10px;"></p>
          <div id="el-ipassage" style="background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:14px;line-height:1.9;"></div>
          <div class="tile-row"><button type="button" class="tile" id="el-inext">Next Case</button></div>
          <div id="el-ifb" class="feedback" role="status"></div>
        </div>
      </section>

      <section class="lab-panel" data-lab-panel="plot">
        <div class="panel-head">
          <div><h2>Plot Mountain &amp; Theme Check</h2><p>Order the story's turning point and separate a 1-word topic from a full theme.</p></div>
          <span class="se-pill">TEKS 4.8C · 4.8A</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p>A topic is 1 word (teamwork); a theme is a full sentence life lesson supported by the story.</p></details>
        <div class="workbench">
          <h3>Pick the True Theme Sentence</h3>
          <div class="tile-row" id="el-theme-btns">
            <button type="button" class="tile" data-th="topic">Teamwork</button>
            <button type="button" class="tile" data-th="theme">Staying calm and combining strengths helps teammates overcome setbacks.</button>
            <button type="button" class="tile" data-th="detail">Maya used copper tape on a wire.</button>
          </div>
          <div id="el-pfb" class="feedback" role="status"></div>
        </div>
      </section>

      <section class="lab-panel" data-lab-panel="craft">
        <div class="panel-head">
          <div><h2>Author's Craft Studio: POV &amp; Figurative Language</h2><p>Flip point of view live and sort figurative language devices.</p></div>
          <span class="se-pill">TEKS 4.10D · 4.10E</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p>Watch how pronouns flip from I/my (first person) to she/her (third person) without changing the plot.</p></details>
        <div class="workbench">
          <div class="tile-row">
            <button type="button" class="chip-btn" id="el-pov1" aria-pressed="true">First-Person (I / my)</button>
            <button type="button" class="chip-btn" id="el-pov3" aria-pressed="false">Third-Person (she / her)</button>
          </div>
          <p id="el-povbox" style="background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:12px;margin:8px 0;"></p>
          <p id="el-craftq" style="font-weight:700;margin:12px 0 8px;"></p>
          <div class="tile-row" id="el-craftbtns">
            <button type="button" class="tile" data-dev="simile">Simile</button>
            <button type="button" class="tile" data-dev="metaphor">Metaphor</button>
            <button type="button" class="tile" data-dev="personification">Personification</button>
            <button type="button" class="tile" data-dev="alliteration">Alliteration</button>
          </div>
          <div id="el-cfb" class="feedback" role="status"></div>
        </div>
      </section>

      <section class="lab-panel" data-lab-panel="mechanic">
        <div class="panel-head">
          <div><h2>Sentence Mechanic Repair Bench</h2><p>Spot the grammar or punctuation bug and apply the exact fix.</p></div>
          <span class="se-pill">TEKS 4.11C · 4.11D</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p>Reading sentences aloud makes comma splices and irregular verbs jump out right away.</p></details>
        <div class="workbench">
          <div id="el-mbug" style="background:var(--surface);border:2px dashed var(--warn);border-radius:12px;padding:12px;font-weight:700;margin-bottom:10px;"></div>
          <div class="tile-row" id="el-mtools"></div>
          <div class="tile-row"><button type="button" class="tile" id="el-mnext">Next Repair</button></div>
          <div id="el-mfb" class="feedback" role="status"></div>
        </div>
      </section>

      <section class="lab-panel is-active">
        <div class="panel-head"><div><h2>Lead4ward ELAR Academic Vocabulary</h2><p>Tap any card to flip between term and meaning.</p></div><span class="se-pill">§110.6 Vocab</span></div>
        <div class="vocab-grid" id="el-vocab"></div>
      </section>
    `;

    // Wire sub-tabs
    const tabs = root.querySelectorAll(".lab-tab");
    const panels = root.querySelectorAll(".lab-panel[data-lab-panel]");
    tabs.forEach(function (t) {
      const k = t.getAttribute("data-lab-tab");
      if (window.Grade4Hub.isLabDone("elar", k)) t.classList.add("is-done");
      t.addEventListener("click", function () {
        tabs.forEach(function (x) { x.setAttribute("aria-selected", String(x === t)); });
        panels.forEach(function (p) { p.classList.toggle("is-active", p.getAttribute("data-lab-panel") === k); });
      });
    });

    // Lab 1 Word Lab
    const wList = [
      { prompt: 'Build a word meaning "a person\'s own written signature."', p1: "auto", p2: "graph", exp: "auto (self) + graph (write) = autograph." },
      { prompt: 'Build a word meaning "to put in the wrong place."', p1: "mis-", p2: "place", exp: "mis- (wrongly) + place = misplace." },
      { prompt: 'Build a word meaning "the feeling of enjoying something."', p1: "enjoy", p2: "-ment", exp: "enjoy + -ment = enjoyment." }
    ];
    let wi = 0, pick1 = "", pick2 = "";
    function drawWord() {
      pick1 = ""; pick2 = "";
      root.querySelector("#el-wprompt").textContent = wList[wi].prompt;
      root.querySelector("#el-wfb").className = "feedback";
      const p1w = root.querySelector("#el-p1"), p2w = root.querySelector("#el-p2");
      p1w.innerHTML = ""; p2w.innerHTML = "";
      ["auto", "mis-", "enjoy"].forEach(function (v) {
        const b = document.createElement("button"); b.type = "button"; b.className = "tile"; b.textContent = v;
        b.addEventListener("click", function () { pick1 = v; p1w.querySelectorAll(".tile").forEach(function (x) { x.classList.toggle("is-picked", x === b); }); });
        p1w.appendChild(b);
      });
      ["graph", "place", "-ment"].forEach(function (v) {
        const b = document.createElement("button"); b.type = "button"; b.className = "tile"; b.textContent = v;
        b.addEventListener("click", function () { pick2 = v; p2w.querySelectorAll(".tile").forEach(function (x) { x.classList.toggle("is-picked", x === b); }); });
        p2w.appendChild(b);
      });
    }
    root.querySelector("#el-wcheck").addEventListener("click", function () {
      const fb = root.querySelector("#el-wfb"), cur = wList[wi];
      if (pick1 === cur.p1 && pick2 === cur.p2) {
        fb.className = "feedback show ok"; fb.textContent = "Nice snap! " + cur.exp;
        window.Grade4Hub.completeLab("elar", "wordlab");
      } else {
        fb.className = "feedback show try"; fb.textContent = "Try matching the clue with a different prefix/root pair.";
      }
    });
    root.querySelector("#el-wnext").addEventListener("click", function () { wi = (wi + 1) % wList.length; drawWord(); });
    drawWord();

    // Lab 2 Inference
    const iList = [
      {
        q: "Tap the sentence that proves Leo was nervous before his piano recital.",
        s: [
          { t: "The auditorium lights dimmed as families took their seats.", ok: false },
          { t: "Backstage, Leo wiped his damp palms on his jeans and took three slow breaths.", ok: true },
          { t: "The black piano sat in the center of the stage.", ok: false }
        ],
        exp: "Spot on! Wiping damp palms and taking slow breaths is clear text evidence."
      },
      {
        q: "Tap the context-clue sentence that helps explain what 'arid' means.",
        s: [
          { t: "Our class studied West Texas geography.", ok: false },
          { t: "The arid desert receives only a few inches of rain all year, so cacti store water in their stems.", ok: true },
          { t: "Visitors enjoy hiking cool morning trails.", ok: false }
        ],
        exp: "Great work! 'Only a few inches of rain all year' proves arid means very dry."
      }
    ];
    let ii = 0;
    function drawInf() {
      const c = iList[ii], box = root.querySelector("#el-ipassage"), fb = root.querySelector("#el-ifb");
      root.querySelector("#el-iq").textContent = c.q;
      fb.className = "feedback"; box.innerHTML = "";
      c.s.forEach(function (item) {
        const b = document.createElement("button"); b.type = "button"; b.className = "tile"; b.style.margin = "4px";
        b.textContent = item.t;
        b.addEventListener("click", function () {
          if (item.ok) { b.classList.add("is-correct"); fb.className = "feedback show ok"; fb.textContent = c.exp; window.Grade4Hub.completeLab("elar", "inference"); }
          else { b.classList.add("is-wrong"); fb.className = "feedback show try"; fb.textContent = "That sentence is background. Look for the exact clue!"; }
        });
        box.appendChild(b);
      });
    }
    root.querySelector("#el-inext").addEventListener("click", function () { ii = (ii + 1) % iList.length; drawInf(); });
    drawInf();

    // Lab 3 Plot & Theme
    root.querySelectorAll("#el-theme-btns .tile").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const fb = root.querySelector("#el-pfb");
        if (btn.getAttribute("data-th") === "theme") {
          btn.classList.add("is-correct"); fb.className = "feedback show ok";
          fb.textContent = "Exact! A theme is a complete life lesson, not a 1-word topic or plot detail.";
          window.Grade4Hub.completeLab("elar", "plot");
        } else {
          btn.classList.add("is-wrong"); fb.className = "feedback show try";
          fb.textContent = "Look for the full sentence life lesson that applies beyond one story detail.";
        }
      });
    });

    // Lab 4 Craft
    function setPov(mode) {
      root.querySelector("#el-pov1").setAttribute("aria-pressed", String(mode === "1"));
      root.querySelector("#el-pov3").setAttribute("aria-pressed", String(mode === "3"));
      root.querySelector("#el-povbox").textContent = mode === "1"
        ? "I tightened my helmet strap and stared down the steep bike trail. My heart drummed fast, yet I pushed off anyway."
        : "Maya tightened her helmet strap and stared down the steep bike trail. Her heart drummed fast, yet she pushed off anyway.";
    }
    root.querySelector("#el-pov1").addEventListener("click", function () { setPov("1"); });
    root.querySelector("#el-pov3").addEventListener("click", function () { setPov("3"); });
    setPov("1");

    const cCards = [
      { t: '"The wind whispered secrets through the tall pine trees."', a: "personification", exp: "Personification gives human action (whispered) to wind." },
      { t: '"His backpack was as heavy as a sack of wet bricks."', a: "simile", exp: "Simile compares using 'as' or 'like'." },
      { t: '"Busy bees buzzed beside bright bluebonnets."', a: "alliteration", exp: "Alliteration repeats starting consonant sounds." }
    ];
    let ci = 0;
    function drawCraft() { root.querySelector("#el-craftq").textContent = "Identify the device: " + cCards[ci].t; }
    root.querySelectorAll("#el-craftbtns .tile").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const fb = root.querySelector("#el-cfb"), cur = cCards[ci];
        if (btn.getAttribute("data-dev") === cur.a) {
          fb.className = "feedback show ok"; fb.textContent = "Correct! " + cur.exp;
          window.Grade4Hub.completeLab("elar", "craft");
          ci = (ci + 1) % cCards.length; drawCraft();
        } else {
          fb.className = "feedback show try"; fb.textContent = "Check the clue: like/as (simile), human action (personification), repeated first sound (alliteration).";
        }
      });
    });
    drawCraft();

    // Lab 5 Mechanic
    const mList = [
      { broken: "The trail was muddy, we wore our rain boots.", fixed: "The trail was muddy, so we wore our rain boots.", tools: [{ t: "Add ', so' after muddy", ok: true, n: "A coordinating conjunction after the comma fixes the comma splice!" }, { t: "Remove the period", ok: false, n: "That would create a run-on." }] },
      { broken: "Elena bringed her field notebook to the garden.", fixed: "Elena brought her field notebook to the garden.", tools: [{ t: "Change 'bringed' to 'brought'", ok: true, n: "'Bring' is irregular; past tense is 'brought'." }, { t: "Delete 'field'", ok: false, n: "Check the past-tense verb." }] }
    ];
    let mi = 0;
    function drawMech() {
      const cur = mList[mi], box = root.querySelector("#el-mbug"), tw = root.querySelector("#el-mtools"), fb = root.querySelector("#el-mfb");
      box.textContent = cur.broken; box.style.borderColor = "var(--warn)"; fb.className = "feedback"; tw.innerHTML = "";
      cur.tools.forEach(function (tool) {
        const b = document.createElement("button"); b.type = "button"; b.className = "tile"; b.textContent = tool.t;
        b.addEventListener("click", function () {
          if (tool.ok) { box.textContent = cur.fixed; box.style.borderColor = "var(--success)"; fb.className = "feedback show ok"; fb.textContent = "Fixed! " + tool.n; window.Grade4Hub.completeLab("elar", "mechanic"); }
          else { fb.className = "feedback show try"; fb.textContent = tool.n; }
        });
        tw.appendChild(b);
      });
    }
    root.querySelector("#el-mnext").addEventListener("click", function () { mi = (mi + 1) % mList.length; drawMech(); });
    drawMech();

    // Vocab
    const vGrid = root.querySelector("#el-vocab");
    [
      { term: "Inference", se: "4.6F", def: "A smart conclusion combining text clues with background knowledge." },
      { term: "Text Evidence", se: "4.7C", def: "Exact words or details from a passage proving an answer." },
      { term: "Theme", se: "4.8A", def: "The central life lesson an author shares through a story." },
      { term: "Affix", se: "4.3C", def: "A word part added to the start (prefix) or end (suffix) of a base word." }
    ].forEach(function (v) {
      const b = document.createElement("button"); b.type = "button"; b.className = "vocab-card"; b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<div class="v-front"><span class="tab-se">' + v.se + '</span><div style="font-weight:800;margin-top:6px;">' + v.term + '</div><div style="font-size:0.78rem;color:var(--ink-muted);margin-top:8px;">Tap to flip</div></div><div class="v-back"><strong>' + v.term + ':</strong> ' + v.def + '</div>';
      b.addEventListener("click", function () { b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); });
      vGrid.appendChild(b);
    });
  });
})();
