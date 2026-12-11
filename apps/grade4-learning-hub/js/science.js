(function () {
  "use strict";

  window.Grade4Hub.registerSubject("science", function (root) {
    root.innerHTML = `
      <nav class="lab-nav" role="tablist" aria-label="Grade 4 Science labs">
        <button class="lab-tab" data-lab-tab="matter" aria-selected="true"><span class="tab-se">4.6A–C</span><span class="tab-name">1. Matter &amp; Mass</span></button>
        <button class="lab-tab" data-lab-tab="circuits" aria-selected="false"><span class="tab-se">4.8A–C</span><span class="tab-name">2. Circuit Bench</span></button>
        <button class="lab-tab" data-lab-tab="moon" aria-selected="false"><span class="tab-se">4.9B · 4.10C</span><span class="tab-name">3. Moon &amp; Weather</span></button>
        <button class="lab-tab" data-lab-tab="wed" aria-selected="false"><span class="tab-se">4.10B · 4.11A</span><span class="tab-name">4. W.E.D. &amp; Earth</span></button>
        <button class="lab-tab" data-lab-tab="ecosys" aria-selected="false"><span class="tab-se">4.12 · 4.13</span><span class="tab-name">5. Food Web &amp; Traits</span></button>
      </nav>

      <!-- LAB 1: Matter & Conservation of Mass -->
      <section class="lab-panel is-active" data-lab-panel="matter">
        <div class="panel-head">
          <div><h2>Matter Tank &amp; Conservation of Mass</h2><p>Test sink/float properties and prove that dissolving salt still conserves total mass.</p></div>
          <span class="se-pill">TEKS 4.6A · 4.6B · 4.6C</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p><strong>Common 4th-grade mix-up:</strong> Thinking salt "disappears" when dissolved in water. Conservation of matter (4.6C) means the salt's mass is still inside the solution: 25 g salt + 100 g water = 125 g!</p></details>
        <div class="workbench">
          <h3>Conservation of Matter Balance Scale (4.6C)</h3>
          <p style="margin:0 0 10px;">A beaker holds <strong>100 g of warm water</strong>. You stir in <strong>25 g of salt</strong> until it completely dissolves into a clear solution. What will the digital scale read?</p>
          <div class="tile-row" id="sc-mass-btns">
            <button type="button" class="tile" data-m="100">100 g (salt vanished)</button>
            <button type="button" class="tile" data-m="125">125 g (mass is conserved)</button>
            <button type="button" class="tile" data-m="75">75 g (water got lighter)</button>
          </div>
          <div id="sc-mfb" class="feedback" role="status"></div>
        </div>
      </section>

      <!-- LAB 2: Closed-Circuit & Conductor Workbench -->
      <section class="lab-panel" data-lab-panel="circuits">
        <div class="panel-head">
          <div><h2>Closed-Circuit &amp; Conductor Workbench</h2><p>Swap materials into the circuit gap and flip the switch to see which conductors light the bulb.</p></div>
          <span class="se-pill">TEKS 4.8A · 4.8B · 4.8C</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p><strong>Key concept:</strong> Electricity needs two things to light the bulb: a completely <em>closed</em> loop AND a <em>conductor</em> (usually metal like copper, iron, or aluminum) bridging any gap.</p></details>
        <div class="workbench">
          <div style="background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:14px;margin-bottom:12px;">
            <svg id="sc-cir-svg" viewBox="0 0 360 150" style="width:100%;max-width:420px;display:block;margin:0 auto;" role="img" aria-label="Interactive electrical circuit diagram"></svg>
          </div>
          <div class="tile-row">
            <button type="button" class="chip-btn" id="sc-sw-btn" aria-pressed="false">Switch: OPEN</button>
          </div>
          <p style="font-weight:700;margin:8px 0 6px;">Insert a test material into the gap:</p>
          <div class="tile-row" id="sc-mat-btns">
            <button type="button" class="tile" data-cond="yes" data-name="Copper Wire">Copper Wire</button>
            <button type="button" class="tile" data-cond="no" data-name="Rubber Eraser">Rubber Eraser</button>
            <button type="button" class="tile" data-cond="yes" data-name="Aluminum Foil">Aluminum Foil</button>
            <button type="button" class="tile" data-cond="no" data-name="Plastic Straw">Plastic Straw</button>
          </div>
          <div id="sc-cfb" class="feedback" role="status"></div>
        </div>
      </section>

      <!-- LAB 3: Lunar Phase Scrubber & Weather vs. Climate -->
      <section class="lab-panel" data-lab-panel="moon">
        <div class="panel-head">
          <div><h2>Lunar Phase Scrubber &amp; Weather vs. Climate</h2><p>Scrub across the 29.5-day lunar cycle, then separate daily weather from long-term climate.</p></div>
          <span class="se-pill">TEKS 4.9B · 4.10A · 4.10C</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p><strong>Memory trick:</strong> Weather is what you wear <em>today</em> (short-term). Climate is what fills your whole <em>closet</em> over decades (long-term average).</p></details>
        <div class="workbench">
          <h3>A. 8-Phase Moon Scrubber (4.9B)</h3>
          <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:10px;">
            <svg id="sc-moon-svg" viewBox="0 0 80 80" width="76" height="76" role="img" aria-label="Moon phase visualization"></svg>
            <div>
              <div id="sc-moon-name" style="font-weight:800;font-size:1.05rem;">New Moon</div>
              <div id="sc-moon-day" style="font-size:0.86rem;color:var(--ink-muted);">Day 1 of ~29.5-day cycle</div>
            </div>
          </div>
          <input id="sc-moon-s" type="range" min="0" max="7" value="0" style="width:100%;margin-bottom:14px;">

          <h3>B. Weather or Climate? (4.10C)</h3>
          <p id="sc-wc-q" style="font-weight:700;margin:0 0 8px;"></p>
          <div class="tile-row">
            <button type="button" class="tile" data-wc="weather">Weather (Short-Term)</button>
            <button type="button" class="tile" data-wc="climate">Climate (Long-Term Average)</button>
          </div>
          <div id="sc-wcfb" class="feedback" role="status"></div>
        </div>
      </section>

      <!-- LAB 4: W.E.D. & Natural Resources -->
      <section class="lab-panel" data-lab-panel="wed">
        <div class="panel-head">
          <div><h2>Weathering, Erosion &amp; Deposition (W.E.D.) Lab</h2><p>Classify slow Earth-surface changes into Weathering (break), Erosion (move), or Deposition (drop).</p></div>
          <span class="se-pill">TEKS 4.10B · 4.11A</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p><strong>Easy chant:</strong> Weathering <em>breaks</em> it, Erosion <em>takes</em> it, Deposition <em>drops</em> it (like sand forming a river delta).</p></details>
        <div class="workbench">
          <p id="sc-wed-q" style="font-weight:800;margin:0 0 10px;"></p>
          <div class="tile-row" id="sc-wed-btns">
            <button type="button" class="tile" data-wed="weathering">Weathering (Breaks Rock)</button>
            <button type="button" class="tile" data-wed="erosion">Erosion (Moves Sediment)</button>
            <button type="button" class="tile" data-wed="deposition">Deposition (Drops Sediment)</button>
          </div>
          <div id="sc-wedfb" class="feedback" role="status"></div>
        </div>
      </section>

      <!-- LAB 5: Texas Food Web & Traits Detective -->
      <section class="lab-panel" data-lab-panel="ecosys">
        <div class="panel-head">
          <div><h2>Texas Prairie Food Web &amp; Traits Detective</h2><p>Trace energy flow from the Sun and separate inherited traits from acquired behaviors.</p></div>
          <span class="se-pill">TEKS 4.12A–C · 4.13A–B</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p><strong>Food web arrow rule:</strong> Arrows always point in the direction energy flows (from the organism being eaten toward the organism that eats it), starting with the Sun!</p></details>
        <div class="workbench">
          <h3>Inherited Trait or Learned Behavior? (4.13B)</h3>
          <p id="sc-tr-q" style="font-weight:800;margin:0 0 10px;"></p>
          <div class="tile-row">
            <button type="button" class="tile" data-tr="inherited">Inherited Trait (Born With It)</button>
            <button type="button" class="tile" data-tr="learned">Learned / Acquired Behavior</button>
          </div>
          <div id="sc-trfb" class="feedback" role="status"></div>
        </div>
      </section>

      <section class="lab-panel is-active">
        <div class="panel-head"><div><h2>Lead4ward Science Academic Vocabulary</h2><p>Tap any card to flip between term and meaning.</p></div><span class="se-pill">§112.6 Vocab</span></div>
        <div class="vocab-grid" id="sc-vocab"></div>
      </section>
    `;

    // Wire sub-tabs
    const tabs = root.querySelectorAll(".lab-tab");
    const panels = root.querySelectorAll(".lab-panel[data-lab-panel]");
    tabs.forEach(function (t) {
      const k = t.getAttribute("data-lab-tab");
      if (window.Grade4Hub.isLabDone("science", k)) t.classList.add("is-done");
      t.addEventListener("click", function () {
        tabs.forEach(function (x) { x.setAttribute("aria-selected", String(x === t)); });
        panels.forEach(function (p) { p.classList.toggle("is-active", p.getAttribute("data-lab-panel") === k); });
      });
    });

    // Lab 1: Conservation of Mass
    root.querySelectorAll("#sc-mass-btns .tile").forEach(function (b) {
      b.addEventListener("click", function () {
        const fb = root.querySelector("#sc-mfb");
        if (b.getAttribute("data-m") === "125") {
          b.classList.add("is-correct"); fb.className = "feedback show ok";
          fb.textContent = "Exact! Matter is conserved even when salt dissolves: 100 g + 25 g = 125 g.";
          window.Grade4Hub.completeLab("science", "matter");
        } else {
          b.classList.add("is-wrong"); fb.className = "feedback show try";
          fb.textContent = "Dissolving hides salt crystals from sight, but its 25 g of mass is still in the beaker!";
        }
      });
    });

    // Lab 2: Interactive SVG Circuit Bench
    let swClosed = false, matCond = false, matName = "Empty Gap";
    function drawCircuit() {
      const lit = swClosed && matCond;
      const bulbFill = lit ? "#f0bc4d" : "#e2e8f0";
      const wireCol = lit ? "#157a6e" : "#64748b";
      root.querySelector("#sc-cir-svg").innerHTML =
        '<rect x="20" y="55" width="44" height="40" rx="6" fill="#1d4e6b"/><text x="27" y="80" fill="#fff" font-size="11" font-weight="800">9V</text>' +
        '<line x1="64" y1="75" x2="130" y2="75" stroke="' + wireCol + '" stroke-width="4"/>' +
        '<line x1="130" y1="75" x2="180" y2="' + (swClosed ? "75" : "48") + '" stroke="' + wireCol + '" stroke-width="4"/>' +
        '<line x1="180" y1="75" x2="275" y2="75" stroke="' + wireCol + '" stroke-width="4"/>' +
        '<line x1="275" y1="75" x2="275" y2="120" stroke="' + wireCol + '" stroke-width="4"/>' +
        '<line x1="275" y1="120" x2="210" y2="120" stroke="' + wireCol + '" stroke-width="4"/>' +
        '<rect x="145" y="108" width="65" height="24" rx="6" fill="' + (matCond ? "#e1f6ec" : "#fdecea") + '" stroke="' + wireCol + '" stroke-width="2"/>' +
        '<text x="150" y="124" font-size="9" font-weight="800" fill="#1b2436">' + matName.slice(0, 11) + '</text>' +
        '<line x1="145" y1="120" x2="42" y2="120" stroke="' + wireCol + '" stroke-width="4"/>' +
        '<line x1="42" y1="120" x2="42" y2="95" stroke="' + wireCol + '" stroke-width="4"/>' +
        '<circle cx="275" cy="45" r="22" fill="' + bulbFill + '" stroke="#1b2436" stroke-width="3"/>' +
        '<text x="255" y="49" font-size="10" font-weight="800" fill="#1b2436">' + (lit ? "LIT!" : "OFF") + '</text>';
    }
    const swBtn = root.querySelector("#sc-sw-btn");
    swBtn.addEventListener("click", function () {
      swClosed = !swClosed;
      swBtn.setAttribute("aria-pressed", String(swClosed));
      swBtn.textContent = swClosed ? "Switch: CLOSED" : "Switch: OPEN";
      drawCircuit();
      if (swClosed && matCond) {
        const fb = root.querySelector("#sc-cfb");
        fb.className = "feedback show ok";
        fb.textContent = "Bulb is LIT! " + matName + " is a conductor and the switch closed the complete loop.";
        window.Grade4Hub.completeLab("science", "circuits");
      }
    });
    root.querySelectorAll("#sc-mat-btns .tile").forEach(function (b) {
      b.addEventListener("click", function () {
        matCond = b.getAttribute("data-cond") === "yes";
        matName = b.getAttribute("data-name");
        drawCircuit();
        const fb = root.querySelector("#sc-cfb");
        if (matCond && swClosed) {
          fb.className = "feedback show ok";
          fb.textContent = "Bulb is LIT! " + matName + " conducts electricity through the closed circuit.";
          window.Grade4Hub.completeLab("science", "circuits");
        } else if (!matCond) {
          fb.className = "feedback show try";
          fb.textContent = matName + " is an insulator: electricity cannot flow through it. Try a metal conductor!";
        } else {
          fb.className = "feedback show try";
          fb.textContent = matName + " is a conductor! Now tap the Switch button to close the loop.";
        }
      });
    });
    drawCircuit();

    // Lab 3: Moon Phases & Weather vs Climate
    const phases = [
      { n: "New Moon", d: "Day 1", lit: 0 },
      { n: "Waxing Crescent", d: "Day 4", lit: 25 },
      { n: "First Quarter", d: "Day 7", lit: 50 },
      { n: "Waxing Gibbous", d: "Day 11", lit: 75 },
      { n: "Full Moon", d: "Day 15", lit: 100 },
      { n: "Waning Gibbous", d: "Day 19", lit: 75 },
      { n: "Third Quarter", d: "Day 22", lit: 50 },
      { n: "Waning Crescent", d: "Day 26", lit: 25 }
    ];
    function drawMoon(idx) {
      const p = phases[idx];
      root.querySelector("#sc-moon-name").textContent = p.n;
      root.querySelector("#sc-moon-day").textContent = p.d + " of ~29.5-day lunar cycle";
      const fill = p.lit === 0 ? "#1e293b" : (p.lit === 100 ? "#f8fafc" : "#cbd5e1");
      root.querySelector("#sc-moon-svg").innerHTML =
        '<circle cx="40" cy="40" r="34" fill="#1e293b" stroke="#64748b" stroke-width="2"/>' +
        (p.lit > 0 ? '<circle cx="40" cy="40" r="' + Math.round(34 * (p.lit / 100)) + '" fill="' + fill + '"/>' : "");
    }
    root.querySelector("#sc-moon-s").addEventListener("input", function (e) { drawMoon(Number(e.target.value)); });
    drawMoon(0);

    const wcList = [
      { q: '"A thunderstorm dropped 2 inches of rain in Austin this afternoon."', a: "weather", n: "Weather describes short-term, day-to-day conditions." },
      { q: '"West Texas deserts stay hot and dry most summers over the past 30 years."', a: "climate", n: "Climate describes long-term average patterns over many years." }
    ];
    let wci = 0;
    function drawWC() { root.querySelector("#sc-wc-q").textContent = wcList[wci].q; }
    root.querySelectorAll("[data-wc]").forEach(function (b) {
      b.addEventListener("click", function () {
        const fb = root.querySelector("#sc-wcfb"), cur = wcList[wci];
        if (b.getAttribute("data-wc") === cur.a) {
          fb.className = "feedback show ok"; fb.textContent = "Correct! " + cur.n;
          window.Grade4Hub.completeLab("science", "moon");
          wci = (wci + 1) % wcList.length; drawWC();
        } else {
          fb.className = "feedback show try"; fb.textContent = "Check the time frame: today/this week = weather; decades/average = climate.";
        }
      });
    });
    drawWC();

    // Lab 4: W.E.D.
    const wedList = [
      { q: "Freezing water expands inside cracks and splits a limestone boulder apart.", a: "weathering", n: "Weathering breaks rock into smaller pieces." },
      { q: "Fast-moving river water carries sand and pebbles downstream through a canyon.", a: "erosion", n: "Erosion moves sediment from one place to another." },
      { q: "A slow river drops layers of silt at its mouth, building up a delta.", a: "deposition", n: "Deposition drops sediment to build new landforms like deltas." }
    ];
    let wedi = 0;
    function drawWed() { root.querySelector("#sc-wed-q").textContent = "Classify this process: " + wedList[wedi].q; }
    root.querySelectorAll("#sc-wed-btns .tile").forEach(function (b) {
      b.addEventListener("click", function () {
        const fb = root.querySelector("#sc-wedfb"), cur = wedList[wedi];
        if (b.getAttribute("data-wed") === cur.a) {
          fb.className = "feedback show ok"; fb.textContent = "Exact! " + cur.n;
          window.Grade4Hub.completeLab("science", "wed");
          wedi = (wedi + 1) % wedList.length; drawWed();
        } else {
          fb.className = "feedback show try"; fb.textContent = "Remember: Weathering breaks, Erosion moves, Deposition drops!";
        }
      });
    });
    drawWed();

    // Lab 5: Traits
    const trList = [
      { q: "A cactus grows sharp spines that help protect it from desert animals.", a: "inherited", n: "Spines are an inherited physical structure passed from parent plants." },
      { q: "A border collie learns to sit and shake hands when its owner whistles.", a: "learned", n: "Tricks taught through practice are learned (acquired) behaviors." }
    ];
    let tri = 0;
    function drawTr() { root.querySelector("#sc-tr-q").textContent = trList[tri].q; }
    root.querySelectorAll("[data-tr]").forEach(function (b) {
      b.addEventListener("click", function () {
        const fb = root.querySelector("#sc-trfb"), cur = trList[tri];
        if (b.getAttribute("data-tr") === cur.a) {
          fb.className = "feedback show ok"; fb.textContent = "Correct! " + cur.n;
          window.Grade4Hub.completeLab("science", "ecosys");
          tri = (tri + 1) % trList.length; drawTr();
        } else {
          fb.className = "feedback show try"; fb.textContent = "Ask: was the organism born with it (inherited) or did it learn it after birth (learned)?";
        }
      });
    });
    drawTr();

    // Vocab
    const vGrid = root.querySelector("#sc-vocab");
    [
      { term: "Conservation of Matter", se: "4.6C", def: "Matter is neither created nor destroyed in a mixture or solution; total mass stays the same." },
      { term: "Conductor", se: "4.8C", def: "A material (like copper or aluminum) that lets electrical or thermal energy flow easily." },
      { term: "Deposition", se: "4.10B", def: "The dropping of weathered sediment in a new location, forming deltas or sand dunes." },
      { term: "Producer", se: "4.12A", def: "A green plant that makes its own food using sunlight, water, and carbon dioxide." }
    ].forEach(function (v) {
      const b = document.createElement("button"); b.type = "button"; b.className = "vocab-card"; b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<div class="v-front"><span class="tab-se">' + v.se + '</span><div style="font-weight:800;margin-top:6px;">' + v.term + '</div><div style="font-size:0.78rem;color:var(--ink-muted);margin-top:8px;">Tap to flip</div></div><div class="v-back"><strong>' + v.term + ':</strong> ' + v.def + '</div>';
      b.addEventListener("click", function () { b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); });
      vGrid.appendChild(b);
    });
  });
})();
