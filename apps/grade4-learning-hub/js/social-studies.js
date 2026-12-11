(function () {
  "use strict";

  window.Grade4Hub.registerSubject("social-studies", function (root) {
    root.innerHTML = `
      <nav class="lab-nav" role="tablist" aria-label="Grade 4 Social Studies labs">
        <button class="lab-tab" data-lab-tab="regions" aria-selected="true"><span class="tab-se">4.6A · 4.8</span><span class="tab-name">1. 4-Regions Map</span></button>
        <button class="lab-tab" data-lab-tab="tribes" aria-selected="false"><span class="tab-se">4.1B–D</span><span class="tab-name">2. First Texans</span></button>
        <button class="lab-tab" data-lab-tab="timeline" aria-selected="false"><span class="tab-se">4.2 – 4.5</span><span class="tab-name">3. TX Timeline</span></button>
        <button class="lab-tab" data-lab-tab="chains" aria-selected="false"><span class="tab-se">4.5B · 4.10</span><span class="tab-name">4. Cause &amp; Effect</span></button>
        <button class="lab-tab" data-lab-tab="gov" aria-selected="false"><span class="tab-se">4.13B · 4.19A</span><span class="tab-name">5. Gov &amp; Sources</span></button>
      </nav>

      <section class="lab-panel is-active" data-lab-panel="regions">
        <div class="panel-head">
          <div><h2>Interactive 4-Regions Texas Map</h2><p>Tap each natural region on the map and solve the Adapt vs. Modify sort.</p></div>
          <span class="se-pill">TEKS 4.6A–B · 4.7A · 4.8A–B</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p>Adapting means changing your habits/clothes/shelter; modifying means physically changing the land (dams, irrigation, highways).</p></details>
        <div class="workbench">
          <div class="grid-2">
            <div style="background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:12px;">
              <svg viewBox="0 0 460 400" style="width:100%;height:auto;display:block;" role="img" aria-label="Interactive map of the four regions of Texas">
                <polygon class="tx-reg" data-reg="mountains" tabindex="0" role="button" aria-label="Mountains and Basins" points="24,158 118,158 142,208 134,274 96,258 64,218" fill="#C97B5D" stroke="#fff" stroke-width="3" style="cursor:pointer;"/>
                <polygon class="tx-reg" data-reg="great" tabindex="0" role="button" aria-label="Great Plains" points="146,24 238,24 238,98 206,138 232,206 184,262 134,274 142,208 118,158 146,158" fill="#E3B258" stroke="#fff" stroke-width="3" style="cursor:pointer;"/>
                <polygon class="tx-reg" data-reg="north" tabindex="0" role="button" aria-label="North Central Plains" points="238,98 312,114 316,192 268,214 232,206 206,138" fill="#5A9A78" stroke="#fff" stroke-width="3" style="cursor:pointer;"/>
                <polygon class="tx-reg" data-reg="coastal" tabindex="0" role="button" aria-label="Coastal Plains" points="312,114 408,130 426,210 388,268 316,328 296,372 246,358 184,262 232,206 268,214 316,192" fill="#3D7EA6" stroke="#fff" stroke-width="3" style="cursor:pointer;"/>
                <text x="58" y="212" fill="#fff" font-size="11" font-weight="800">Mountains</text>
                <text x="155" y="110" fill="#1b2436" font-size="12" font-weight="800">Great Plains</text>
                <text x="234" y="160" fill="#fff" font-size="11" font-weight="800">North Central</text>
                <text x="305" y="252" fill="#fff" font-size="13" font-weight="800">Coastal Plains</text>
              </svg>
            </div>
            <div style="background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:14px;">
              <span class="se-pill" id="ss-rbadge">Coastal Plains</span>
              <h4 id="ss-rtitle" style="margin:8px 0 6px;">Coastal Plains</h4>
              <p id="ss-rdesc" style="margin:0;color:var(--ink-muted);"></p>
            </div>
          </div>
          <p id="ss-aprompt" style="font-weight:700;margin:14px 0 8px;"></p>
          <div class="tile-row">
            <button type="button" class="tile" id="ss-adapt">Adapt to Environment</button>
            <button type="button" class="tile" id="ss-modify">Modify Environment</button>
          </div>
          <div id="ss-rfb" class="feedback" role="status"></div>
        </div>
      </section>

      <section class="lab-panel" data-lab-panel="tribes">
        <div class="panel-head">
          <div><h2>First Texans Explorer</h2><p>Identify the 3 American Indian tribes remaining in Texas today (4.1D).</p></div>
          <span class="se-pill">TEKS 4.1B–D · 4.9A</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p>Geography shaped every early Texas culture, from Caddo farmers in East Texas to Plains riders and Gulf fishers.</p></details>
        <div class="workbench">
          <p style="font-weight:700;margin:0 0 8px;">Tap all 3 tribes remaining in Texas today:</p>
          <div class="tile-row" id="ss-today">
            <button type="button" class="tile" data-ok="yes">Ysleta Del Sur Pueblo</button>
            <button type="button" class="tile" data-ok="no">Iroquois Confederacy</button>
            <button type="button" class="tile" data-ok="yes">Alabama-Coushatta Tribe</button>
            <button type="button" class="tile" data-ok="yes">Kickapoo Traditional Tribe</button>
          </div>
          <div id="ss-tfb" class="feedback" role="status"></div>
        </div>
      </section>

      <section class="lab-panel" data-lab-panel="timeline">
        <div class="panel-head">
          <div><h2>Texas History Turning-Point Years</h2><p>Lock four major Texas history years to their events.</p></div>
          <span class="se-pill">TEKS 4.2 · 4.3 · 4.4 · 4.5</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p>Key anchors: 1836 Independence, 1845 Annexation, 1865 Juneteenth, and 1901 Spindletop.</p></details>
        <div class="workbench">
          <p id="ss-yq" style="font-weight:700;margin:0 0 10px;"></p>
          <div class="tile-row" id="ss-ybtns">
            <button type="button" class="tile" data-yr="1836">1836</button>
            <button type="button" class="tile" data-yr="1845">1845</button>
            <button type="button" class="tile" data-yr="1865">1865</button>
            <button type="button" class="tile" data-yr="1901">1901</button>
          </div>
          <div id="ss-yfb" class="feedback" role="status"></div>
        </div>
      </section>

      <section class="lab-panel" data-lab-panel="chains">
        <div class="panel-head">
          <div><h2>Cause &amp; Effect Chain Builder</h2><p>Tap a Texas history Cause, then tap its matching Effect.</p></div>
          <span class="se-pill">TEKS 4.3A · 4.5B · 4.10A</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p>Ask "What happened first?" (cause) and "What changed because of it?" (effect).</p></details>
        <div class="workbench">
          <div class="grid-2">
            <div id="ss-causes" style="display:flex;flex-direction:column;gap:8px;"></div>
            <div id="ss-effects" style="display:flex;flex-direction:column;gap:8px;"></div>
          </div>
          <div id="ss-cfb" class="feedback" role="status"></div>
        </div>
      </section>

      <section class="lab-panel" data-lab-panel="gov">
        <div class="panel-head">
          <div><h2>3-Branch Capitol &amp; Source Detective</h2><p>Sort Texas government duties and classify Primary vs. Secondary sources.</p></div>
          <span class="se-pill">TEKS 4.13B · 4.19A</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p>Primary sources come from eyewitnesses during the event; secondary sources are written later by researchers.</p></details>
        <div class="workbench">
          <p id="ss-sq" style="font-weight:700;margin:0 0 10px;"></p>
          <div class="tile-row">
            <button type="button" class="tile" data-src="primary">Primary Source</button>
            <button type="button" class="tile" data-src="secondary">Secondary Source</button>
          </div>
          <div id="ss-gfb" class="feedback" role="status"></div>
        </div>
      </section>

      <section class="lab-panel is-active">
        <div class="panel-head"><div><h2>Lead4ward Social Studies Academic Vocabulary</h2><p>Tap any card to flip between term and meaning.</p></div><span class="se-pill">§113.15 Vocab</span></div>
        <div class="vocab-grid" id="ss-vocab"></div>
      </section>
    `;

    // Wire sub-tabs
    const tabs = root.querySelectorAll(".lab-tab");
    const panels = root.querySelectorAll(".lab-panel[data-lab-panel]");
    tabs.forEach(function (t) {
      const k = t.getAttribute("data-lab-tab");
      if (window.Grade4Hub.isLabDone("social-studies", k)) t.classList.add("is-done");
      t.addEventListener("click", function () {
        tabs.forEach(function (x) { x.setAttribute("aria-selected", String(x === t)); });
        panels.forEach(function (p) { p.classList.toggle("is-active", p.getAttribute("data-lab-panel") === k); });
      });
    });

    // Regions Map
    const rInfo = {
      coastal: { t: "Coastal Plains", d: "Largest and most populated Texas region: Gulf Coast bays, Piney Woods, Houston, Dallas, Austin, San Antonio." },
      north: { t: "North Central Plains", d: "Rolling prairies and limestone hills (Fort Worth, Abilene); cattle ranching and agribusiness." },
      great: { t: "Great Plains", d: "High flat plateaus and Palo Duro Canyon (Amarillo, Lubbock); wheat, cotton, wind energy, oil." },
      mountains: { t: "Mountains and Basins", d: "Far West Texas desert and Guadalupe Peak (El Paso, Big Bend); arid climate and international trade." }
    };
    function showReg(k) {
      root.querySelector("#ss-rbadge").textContent = rInfo[k].t;
      root.querySelector("#ss-rtitle").textContent = rInfo[k].t;
      root.querySelector("#ss-rdesc").textContent = rInfo[k].d;
    }
    root.querySelectorAll(".tx-reg").forEach(function (el) {
      el.addEventListener("click", function () { showReg(el.getAttribute("data-reg")); });
    });
    showReg("coastal");

    const aList = [
      { t: "Engineers built dams across Texas rivers to create reservoirs.", a: "modify", n: "Building dams physically changes the land (modify)." },
      { t: "Plains tribes followed seasonal bison herds across the grasslands.", a: "adapt", n: "Adjusting movement to nature is adapting." }
    ];
    let ai = 0;
    function drawAdapt() { root.querySelector("#ss-aprompt").textContent = "Adapt or Modify? " + aList[ai].t; }
    function chkAdapt(choice) {
      const fb = root.querySelector("#ss-rfb"), cur = aList[ai];
      if (choice === cur.a) {
        fb.className = "feedback show ok"; fb.textContent = "Correct! " + cur.n;
        window.Grade4Hub.completeLab("social-studies", "regions");
        ai = (ai + 1) % aList.length; drawAdapt();
      } else {
        fb.className = "feedback show try"; fb.textContent = "Think: did people change themselves (adapt) or change the land (modify)?";
      }
    }
    root.querySelector("#ss-adapt").addEventListener("click", function () { chkAdapt("adapt"); });
    root.querySelector("#ss-modify").addEventListener("click", function () { chkAdapt("modify"); });
    drawAdapt();

    // Tribes
    let tFound = 0;
    root.querySelectorAll("#ss-today .tile").forEach(function (b) {
      b.addEventListener("click", function () {
        const fb = root.querySelector("#ss-tfb");
        if (b.getAttribute("data-ok") === "yes") {
          if (!b.classList.contains("is-correct")) { b.classList.add("is-correct"); tFound += 1; }
          fb.className = "feedback show ok";
          fb.textContent = tFound === 3 ? "All 3 Texas tribes found!" : "Correct! (" + tFound + " / 3 found)";
          if (tFound === 3) window.Grade4Hub.completeLab("social-studies", "tribes");
        } else {
          b.classList.add("is-wrong"); fb.className = "feedback show try"; fb.textContent = "That group is from outside Texas.";
        }
      });
    });

    // Timeline
    const yList = [
      { q: "Year Texans won independence at San Jacinto:", y: "1836", n: "1836 is Texas Independence year." },
      { q: "Year Texas joined the U.S. (Annexation):", y: "1845", n: "Texas was annexed in 1845." },
      { q: "Year Juneteenth was announced in Galveston:", y: "1865", n: "June 19, 1865 marks Juneteenth." },
      { q: "Year the Spindletop oil gusher erupted:", y: "1901", n: "Spindletop erupted in 1901." }
    ];
    let yi = 0;
    function drawYr() { root.querySelector("#ss-yq").textContent = yList[yi].q; }
    root.querySelectorAll("#ss-ybtns .tile").forEach(function (b) {
      b.addEventListener("click", function () {
        const fb = root.querySelector("#ss-yfb"), cur = yList[yi];
        if (b.getAttribute("data-yr") === cur.y) {
          fb.className = "feedback show ok"; fb.textContent = "Spot on! " + cur.n;
          window.Grade4Hub.completeLab("social-studies", "timeline");
          yi = (yi + 1) % yList.length; drawYr();
        } else {
          fb.className = "feedback show try"; fb.textContent = "Try another turning-point year!";
        }
      });
    });
    drawYr();

    // Cause & Effect
    const chPairs = [
      { id: "oil", c: "Oil gushes at Spindletop in 1901.", e: "Boomtowns grow and Texas builds a major energy economy." },
      { id: "rail", c: "Railroads expand across Texas.", e: "Cattle and crops ship faster and new towns grow along tracks." }
    ];
    let pCause = null, mChains = {};
    function drawChains() {
      const cc = root.querySelector("#ss-causes"), ec = root.querySelector("#ss-effects");
      cc.innerHTML = ""; ec.innerHTML = "";
      chPairs.forEach(function (p) {
        const b = document.createElement("button"); b.type = "button"; b.className = "tile";
        if (mChains[p.id]) { b.classList.add("is-correct"); b.disabled = true; }
        else if (pCause === p.id) b.classList.add("is-picked");
        b.textContent = "CAUSE: " + p.c;
        b.addEventListener("click", function () { pCause = p.id; drawChains(); });
        cc.appendChild(b);
      });
      [chPairs[1], chPairs[0]].forEach(function (p) {
        const b = document.createElement("button"); b.type = "button"; b.className = "tile";
        if (mChains[p.id]) { b.classList.add("is-correct"); b.disabled = true; }
        b.textContent = "EFFECT: " + p.e;
        b.addEventListener("click", function () {
          const fb = root.querySelector("#ss-cfb");
          if (pCause === p.id) {
            mChains[p.id] = true; pCause = null; fb.className = "feedback show ok";
            fb.textContent = Object.keys(mChains).length === 2 ? "All Cause & Effect chains built!" : "Nice connection! Match the next one.";
            if (Object.keys(mChains).length === 2) window.Grade4Hub.completeLab("social-studies", "chains");
            drawChains();
          } else {
            fb.className = "feedback show try"; fb.textContent = "Tap a cause on the left first, then its matching effect.";
          }
        });
        ec.appendChild(b);
      });
    }
    drawChains();

    // Source Detective
    const sList = [
      { t: "William B. Travis's 1836 letter written from inside the Alamo.", a: "primary", n: "Primary source: written during the event by an eyewitness." },
      { t: "A 2024 Grade 4 Texas History textbook chapter.", a: "secondary", n: "Secondary source: written years later by researchers." }
    ];
    let si = 0;
    function drawSrc() { root.querySelector("#ss-sq").textContent = "Classify this artifact: " + sList[si].t; }
    root.querySelectorAll("[data-src]").forEach(function (b) {
      b.addEventListener("click", function () {
        const fb = root.querySelector("#ss-gfb"), cur = sList[si];
        if (b.getAttribute("data-src") === cur.a) {
          fb.className = "feedback show ok"; fb.textContent = "Correct! " + cur.n;
          window.Grade4Hub.completeLab("social-studies", "gov");
          si = (si + 1) % sList.length; drawSrc();
        } else {
          fb.className = "feedback show try"; fb.textContent = "Ask: created during the event (Primary) or written later (Secondary)?";
        }
      });
    });
    drawSrc();

    // Vocab
    const vGrid = root.querySelector("#ss-vocab");
    [
      { term: "Region", se: "4.6A", def: "An area of land sharing similar landforms, climate, or ways of life." },
      { term: "Adapt", se: "4.8A", def: "Adjusting clothing, shelter, or habits to fit the natural environment." },
      { term: "Modify", se: "4.8B", def: "Physically changing the environment (dams, roads, irrigation)." },
      { term: "Annexation", se: "4.3E", def: "Adding a territory or republic to a nation, as Texas joined the U.S. in 1845." }
    ].forEach(function (v) {
      const b = document.createElement("button"); b.type = "button"; b.className = "vocab-card"; b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<div class="v-front"><span class="tab-se">' + v.se + '</span><div style="font-weight:800;margin-top:6px;">' + v.term + '</div><div style="font-size:0.78rem;color:var(--ink-muted);margin-top:8px;">Tap to flip</div></div><div class="v-back"><strong>' + v.term + ':</strong> ' + v.def + '</div>';
      b.addEventListener("click", function () { b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); });
      vGrid.appendChild(b);
    });
  });
})();
