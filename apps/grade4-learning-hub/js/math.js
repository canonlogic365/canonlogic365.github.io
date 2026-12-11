(function () {
  "use strict";

  window.Grade4Hub.registerSubject("math", function (root) {
    root.innerHTML = `
      <nav class="lab-nav" role="tablist" aria-label="Grade 4 Math labs">
        <button class="lab-tab" data-lab-tab="place" aria-selected="true"><span class="tab-se">4.2B · 4.2G</span><span class="tab-name">1. Decimal Grid</span></button>
        <button class="lab-tab" data-lab-tab="fractions" aria-selected="false"><span class="tab-se">4.3C · 4.3D</span><span class="tab-name">2. Fraction Bars</span></button>
        <button class="lab-tab" data-lab-tab="area" aria-selected="false"><span class="tab-se">4.4C · 4.5B</span><span class="tab-name">3. Area &amp; Rules</span></button>
        <button class="lab-tab" data-lab-tab="angles" aria-selected="false"><span class="tab-se">4.6D · 4.7C</span><span class="tab-name">4. Protractor Lab</span></button>
        <button class="lab-tab" data-lab-tab="profit" aria-selected="false"><span class="tab-se">4.5D · 4.10B</span><span class="tab-name">5. Area &amp; Profit</span></button>
      </nav>

      <!-- LAB 1: Place Value & Decimal 10x10 Grid -->
      <section class="lab-panel is-active" data-lab-panel="place">
        <div class="panel-head">
          <div><h2>Place-Value &amp; Decimal 10x10 Grid</h2><p>Adjust tenths and hundredths sliders to paint the 100-square grid and match the target decimal.</p></div>
          <span class="se-pill">TEKS 4.2B · 4.2F · 4.2G</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p><strong>Common 4th-grade mix-up:</strong> Thinking 0.4 is smaller than 0.35 because 4 &lt; 35. Remind your child that 0.4 = 40 hundredths (4 full columns), which is greater than 35 hundredths!</p></details>
        <div class="workbench">
          <p id="m-dec-target" style="font-weight:800;font-size:1.05rem;margin:0 0 12px;"></p>
          <div class="grid-2">
            <div style="background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:12px;">
              <svg id="m-dec-svg" viewBox="0 0 200 200" style="width:100%;max-width:220px;display:block;margin:0 auto;" role="img" aria-label="10 by 10 hundredths decimal grid"></svg>
            </div>
            <div>
              <label style="display:block;font-weight:700;margin-bottom:8px;">Tenths (columns of 10): <strong id="m-t-val">0</strong>
                <input id="m-t-slider" type="range" min="0" max="9" value="3" style="width:100%;margin-top:4px;">
              </label>
              <label style="display:block;font-weight:700;margin-bottom:10px;">Hundredths (single squares): <strong id="m-h-val">0</strong>
                <input id="m-h-slider" type="range" min="0" max="9" value="5" style="width:100%;margin-top:4px;">
              </label>
              <div id="m-dec-readout" style="background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:12px;font-weight:700;margin-bottom:10px;"></div>
              <div class="tile-row">
                <button type="button" class="btn-primary" id="m-dec-check">Check Decimal</button>
                <button type="button" class="tile" id="m-dec-next">Next Target</button>
              </div>
              <div id="m-dec-fb" class="feedback" role="status"></div>
            </div>
          </div>
        </div>
      </section>

      <!-- LAB 2: Fraction Bars & Comparison -->
      <section class="lab-panel" data-lab-panel="fractions">
        <div class="panel-head">
          <div><h2>Fraction Bars &amp; Benchmark Comparator</h2><p>Inspect two visual fraction bars side by side and pick the true symbol (&lt;, =, or &gt;).</p></div>
          <span class="se-pill">TEKS 4.3C · 4.3D · 4.3E</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p><strong>Common 4th-grade mix-up:</strong> Comparing only denominators (thinking 1/8 &gt; 1/4 because 8 &gt; 4). Visual bars show that cutting a whole into more pieces makes each piece smaller.</p></details>
        <div class="workbench">
          <div id="m-frac-bars" style="display:flex;flex-direction:column;gap:12px;margin-bottom:14px;"></div>
          <p id="m-frac-q" style="font-weight:800;margin:0 0 10px;"></p>
          <div class="tile-row" id="m-frac-btns">
            <button type="button" class="tile" data-sym="<">Less Than (&lt;)</button>
            <button type="button" class="tile" data-sym="=">Equivalent (=)</button>
            <button type="button" class="tile" data-sym=">">Greater Than (&gt;)</button>
          </div>
          <div id="m-frac-fb" class="feedback" role="status"></div>
        </div>
      </section>

      <!-- LAB 3: Area Model & Input-Output Rule Machine -->
      <section class="lab-panel" data-lab-panel="area">
        <div class="panel-head">
          <div><h2>Input-Output Rule Machine &amp; Area Model</h2><p>Find the numerical rule connecting Input to Output, then test your prediction.</p></div>
          <span class="se-pill">TEKS 4.4C · 4.4H · 4.5A · 4.5B</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p><strong>Key check:</strong> Always test a rule on at least two rows of the table! A rule like "+ 6" might work on Row 1 (2 -> 8) but fail on Row 2 (5 -> 20), which reveals the true rule is "x 4".</p></details>
        <div class="workbench">
          <div id="m-io-table" style="background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:12px;margin-bottom:12px;font-family:monospace;font-size:0.95rem;"></div>
          <p id="m-io-q" style="font-weight:700;margin:0 0 8px;"></p>
          <div class="tile-row" id="m-io-btns"></div>
          <div id="m-io-fb" class="feedback" role="status"></div>
        </div>
      </section>

      <!-- LAB 4: Interactive 180-Degree SVG Protractor & Angle Lab -->
      <section class="lab-panel" data-lab-panel="angles">
        <div class="panel-head">
          <div><h2>Interactive 180-Degree Protractor Lab</h2><p>Rotate the ray on the SVG protractor to build exact angles and classify acute, right, and obtuse.</p></div>
          <span class="se-pill">TEKS 4.6D · 4.7C · 4.7E</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p><strong>Common 4th-grade mix-up:</strong> Reading the wrong scale on a protractor (e.g., reading 130 degrees for a sharp acute angle). Always classify acute (&lt; 90), right (90), or obtuse (&gt; 90) first!</p></details>
        <div class="workbench">
          <p id="m-ang-target" style="font-weight:800;font-size:1.05rem;margin:0 0 10px;"></p>
          <div style="background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:12px;margin-bottom:12px;">
            <svg id="m-ang-svg" viewBox="0 0 320 185" style="width:100%;max-width:360px;display:block;margin:0 auto;" role="img" aria-label="Interactive 180-degree protractor"></svg>
          </div>
          <label style="display:block;font-weight:700;margin-bottom:10px;">Angle Measure: <strong id="m-ang-val">45°</strong> (<span id="m-ang-type">Acute</span>)
            <input id="m-ang-slider" type="range" min="10" max="170" step="5" value="45" style="width:100%;margin-top:6px;">
          </label>
          <div class="tile-row">
            <button type="button" class="btn-primary" id="m-ang-check">Lock Angle</button>
            <button type="button" class="tile" id="m-ang-next">Next Angle</button>
          </div>
          <div id="m-ang-fb" class="feedback" role="status"></div>
        </div>
      </section>

      <!-- LAB 5: Perimeter/Area & Lemonade Profit Stand -->
      <section class="lab-panel" data-lab-panel="profit">
        <div class="panel-head">
          <div><h2>Perimeter vs. Area &amp; Profit Stand</h2><p>Resize a garden rectangle to compare Area and Perimeter, then calculate real profit.</p></div>
          <span class="se-pill">TEKS 4.5D · 4.10A · 4.10B</span>
        </div>
        <details class="parent-box"><summary>Parent Helper Note</summary><p><strong>Memory trick:</strong> Perimeter is the <em>fence around</em> the yard (add all 4 sides). Area is the <em>grass inside</em> (length x width). Profit = Revenue minus Expenses.</p></details>
        <div class="workbench">
          <div class="grid-2">
            <div>
              <label style="display:block;font-weight:700;margin-bottom:8px;">Length (L): <strong id="m-len-val">6</strong> ft
                <input id="m-len-s" type="range" min="2" max="10" value="6" style="width:100%;">
              </label>
              <label style="display:block;font-weight:700;margin-bottom:8px;">Width (W): <strong id="m-wid-val">4</strong> ft
                <input id="m-wid-s" type="range" min="2" max="8" value="4" style="width:100%;">
              </label>
              <div id="m-ap-stats" style="background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:12px;font-weight:700;"></div>
            </div>
            <div>
              <p style="font-weight:800;margin:0 0 8px;">Lemonade Stand Profit Check (4.10B):</p>
              <p style="margin:0 0 10px;color:var(--ink-muted);">Maya spent <strong>$14</strong> on lemons and cups. She sold 18 cups for <strong>$36</strong> total. What is her profit?</p>
              <div class="tile-row" id="m-prof-btns">
                <button type="button" class="tile" data-p="50">$50</button>
                <button type="button" class="tile" data-p="22">$22</button>
                <button type="button" class="tile" data-p="18">$18</button>
              </div>
              <div id="m-prof-fb" class="feedback" role="status"></div>
            </div>
          </div>
        </div>
      </section>

      <section class="lab-panel is-active">
        <div class="panel-head"><div><h2>Lead4ward Math Academic Vocabulary</h2><p>Tap any card to flip between term and meaning.</p></div><span class="se-pill">§111.6 Vocab</span></div>
        <div class="vocab-grid" id="m-vocab"></div>
      </section>
    `;

    // Wire sub-tabs
    const tabs = root.querySelectorAll(".lab-tab");
    const panels = root.querySelectorAll(".lab-panel[data-lab-panel]");
    tabs.forEach(function (t) {
      const k = t.getAttribute("data-lab-tab");
      if (window.Grade4Hub.isLabDone("math", k)) t.classList.add("is-done");
      t.addEventListener("click", function () {
        tabs.forEach(function (x) { x.setAttribute("aria-selected", String(x === t)); });
        panels.forEach(function (p) { p.classList.toggle("is-active", p.getAttribute("data-lab-panel") === k); });
      });
    });

    // Lab 1: Decimal 10x10 Grid
    const decTargets = [
      { t: 4, h: 3, label: "0.43 (forty-three hundredths)" },
      { t: 7, h: 0, label: "0.7 or 0.70 (seven tenths)" },
      { t: 2, h: 8, label: "0.28 (twenty-eight hundredths)" }
    ];
    let di = 0;
    const tSlider = root.querySelector("#m-t-slider");
    const hSlider = root.querySelector("#m-h-slider");

    function drawDecGrid() {
      const t = Number(tSlider.value);
      const h = Number(hSlider.value);
      const total = t * 10 + h;
      root.querySelector("#m-t-val").textContent = t;
      root.querySelector("#m-h-val").textContent = h;
      const decStr = "0." + String(t) + String(h);
      root.querySelector("#m-dec-readout").innerHTML =
        "Decimal: <strong>" + decStr + "</strong> · Fraction: <strong>" + total + "/100</strong><br>" +
        "Expanded: (" + t + " × 0.1) + (" + h + " × 0.01)";
      const svg = root.querySelector("#m-dec-svg");
      let rects = "";
      for (let col = 0; col < 10; col++) {
        for (let row = 0; row < 10; row++) {
          const idx = col * 10 + row;
          const fill = idx < total ? (col < t ? "#6c46b5" : "#157a6e") : "#f1efe8";
          rects += '<rect x="' + (col * 20 + 1) + '" y="' + (row * 20 + 1) + '" width="18" height="18" rx="2" fill="' + fill + '" stroke="#dcd6c9" stroke-width="1"/>';
        }
      }
      svg.innerHTML = rects;
    }

    function loadDecTarget() {
      root.querySelector("#m-dec-target").textContent = "Target " + (di + 1) + " of 3: Paint " + decTargets[di].label;
      root.querySelector("#m-dec-fb").className = "feedback";
      drawDecGrid();
    }
    tSlider.addEventListener("input", drawDecGrid);
    hSlider.addEventListener("input", drawDecGrid);
    root.querySelector("#m-dec-check").addEventListener("click", function () {
      const cur = decTargets[di], fb = root.querySelector("#m-dec-fb");
      if (Number(tSlider.value) === cur.t && Number(hSlider.value) === cur.h) {
        fb.className = "feedback show ok"; fb.textContent = "Exact match! You painted " + cur.label + " on the 10x10 grid.";
        window.Grade4Hub.completeLab("math", "place");
      } else {
        fb.className = "feedback show try"; fb.textContent = "Check your tenths columns and hundredths squares and try again!";
      }
    });
    root.querySelector("#m-dec-next").addEventListener("click", function () { di = (di + 1) % decTargets.length; loadDecTarget(); });
    loadDecTarget();

    // Lab 2: Fraction Bars
    const fCases = [
      { n1: 2, d1: 4, n2: 3, d2: 6, sym: "=", note: "2/4 and 3/6 are both equivalent to 1/2!" },
      { n1: 3, d1: 4, n2: 5, d2: 8, sym: ">", note: "3/4 = 6/8, which is greater than 5/8." },
      { n1: 2, d1: 6, n2: 1, d2: 2, sym: "<", note: "2/6 is less than the benchmark 1/2 (3/6)." }
    ];
    let fi = 0;
    function makeBar(n, d, color) {
      let cells = "";
      for (let i = 0; i < d; i++) {
        cells += '<div style="flex:1;height:28px;border:1px solid #fff;background:' + (i < n ? color : "var(--surface)") + ';"></div>';
      }
      return '<div><div style="font-weight:800;margin-bottom:4px;">' + n + '/' + d + '</div><div style="display:flex;border:2px solid var(--border);border-radius:8px;overflow:hidden;">' + cells + '</div></div>';
    }
    function drawFrac() {
      const c = fCases[fi];
      root.querySelector("#m-frac-bars").innerHTML = makeBar(c.n1, c.d1, "#6c46b5") + makeBar(c.n2, c.d2, "#157a6e");
      root.querySelector("#m-frac-q").textContent = "Compare " + c.n1 + "/" + c.d1 + "  [ ? ]  " + c.n2 + "/" + c.d2;
    }
    root.querySelectorAll("#m-frac-btns .tile").forEach(function (b) {
      b.addEventListener("click", function () {
        const c = fCases[fi], fb = root.querySelector("#m-frac-fb");
        if (b.getAttribute("data-sym") === c.sym) {
          fb.className = "feedback show ok"; fb.textContent = "Correct! " + c.note;
          window.Grade4Hub.completeLab("math", "fractions");
          fi = (fi + 1) % fCases.length; drawFrac();
        } else {
          fb.className = "feedback show try"; fb.textContent = "Look at the shaded length of each bar and compare them to 1/2.";
        }
      });
    });
    drawFrac();

    // Lab 3: Input-Output Machine
    const ioCases = [
      { rows: [[2, 8], [5, 20], [7, 28], [9, "?"]], q: "Find the rule and the missing Output when Input = 9:", opts: [{ t: "Rule: × 4 → Output: 36", ok: true }, { t: "Rule: + 6 → Output: 15", ok: false }, { t: "Rule: × 3 → Output: 27", ok: false }] },
      { rows: [[3, 10], [6, 13], [11, 18], [15, "?"]], q: "Find the rule and the missing Output when Input = 15:", opts: [{ t: "Rule: + 7 → Output: 22", ok: true }, { t: "Rule: × 3 → Output: 45", ok: false }, { t: "Rule: + 6 → Output: 21", ok: false }] }
    ];
    let ioi = 0;
    function drawIO() {
      const c = ioCases[ioi];
      root.querySelector("#m-io-table").innerHTML = "<strong>Input → Output</strong><br>" + c.rows.map(function (r) { return r[0] + " → " + r[1]; }).join(" &nbsp;|&nbsp; ");
      root.querySelector("#m-io-q").textContent = c.q;
      const wrap = root.querySelector("#m-io-btns"), fb = root.querySelector("#m-io-fb");
      wrap.innerHTML = "";
      c.opts.forEach(function (o) {
        const b = document.createElement("button"); b.type = "button"; b.className = "tile"; b.textContent = o.t;
        b.addEventListener("click", function () {
          if (o.ok) {
            fb.className = "feedback show ok"; fb.textContent = "Rule locked! That rule works on every single row.";
            window.Grade4Hub.completeLab("math", "area");
            ioi = (ioi + 1) % ioCases.length; drawIO();
          } else {
            fb.className = "feedback show try"; fb.textContent = "Test that rule on Row 2 as well: it does not match every row!";
          }
        });
        wrap.appendChild(b);
      });
    }
    drawIO();

    // Lab 4: SVG Protractor
    const angTargets = [
      { deg: 90, label: "a Right Angle (90°)" },
      { deg: 45, label: "an Acute Angle of 45°" },
      { deg: 135, label: "an Obtuse Angle of 135°" }
    ];
    let angi = 0;
    const angSlider = root.querySelector("#m-ang-slider");
    function drawAngle() {
      const deg = Number(angSlider.value);
      const kind = deg < 90 ? "Acute (< 90°)" : (deg === 90 ? "Right (90°)" : "Obtuse (> 90°)");
      root.querySelector("#m-ang-val").textContent = deg + "°";
      root.querySelector("#m-ang-type").textContent = kind;
      const rad = (deg * Math.PI) / 180;
      const cx = 160, cy = 160, r = 120;
      const x2 = cx + r * Math.cos(rad);
      const y2 = cy - r * Math.sin(rad);
      root.querySelector("#m-ang-svg").innerHTML =
        '<path d="M 40 160 A 120 120 0 0 1 280 160 Z" fill="var(--math-soft)" stroke="var(--border)" stroke-width="2"/>' +
        '<line x1="160" y1="160" x2="280" y2="160" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="160" y1="160" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="var(--math)" stroke-width="5" stroke-linecap="round"/>' +
        '<circle cx="160" cy="160" r="6" fill="var(--ink)"/>' +
        '<text x="152" y="34" font-size="11" font-weight="800" fill="var(--ink-muted)">90°</text>' +
        '<text x="284" y="164" font-size="11" font-weight="800" fill="var(--ink-muted)">0°</text>' +
        '<text x="10" y="164" font-size="11" font-weight="800" fill="var(--ink-muted)">180°</text>';
    }
    function loadAngTarget() {
      root.querySelector("#m-ang-target").textContent = "Target " + (angi + 1) + " of 3: Dial " + angTargets[angi].label;
      root.querySelector("#m-ang-fb").className = "feedback";
      drawAngle();
    }
    angSlider.addEventListener("input", drawAngle);
    root.querySelector("#m-ang-check").addEventListener("click", function () {
      const fb = root.querySelector("#m-ang-fb"), cur = angTargets[angi];
      if (Number(angSlider.value) === cur.deg) {
        fb.className = "feedback show ok"; fb.textContent = "Dead on! You built " + cur.label + ".";
        window.Grade4Hub.completeLab("math", "angles");
      } else {
        fb.className = "feedback show try"; fb.textContent = "Slide the ray until the protractor hits " + cur.deg + "°.";
      }
    });
    root.querySelector("#m-ang-next").addEventListener("click", function () { angi = (angi + 1) % angTargets.length; loadAngTarget(); });
    loadAngTarget();

    // Lab 5: Area/Perimeter & Profit
    const lenS = root.querySelector("#m-len-s"), widS = root.querySelector("#m-wid-s");
    function drawAP() {
      const l = Number(lenS.value), w = Number(widS.value);
      root.querySelector("#m-len-val").textContent = l;
      root.querySelector("#m-wid-val").textContent = w;
      root.querySelector("#m-ap-stats").innerHTML =
        "Area (L × W): <strong>" + (l * w) + " sq ft</strong><br>" +
        "Perimeter (2L + 2W): <strong>" + (2 * l + 2 * w) + " ft</strong>";
    }
    lenS.addEventListener("input", drawAP);
    widS.addEventListener("input", drawAP);
    drawAP();

    root.querySelectorAll("#m-prof-btns .tile").forEach(function (b) {
      b.addEventListener("click", function () {
        const fb = root.querySelector("#m-prof-fb");
        if (b.getAttribute("data-p") === "22") {
          b.classList.add("is-correct"); fb.className = "feedback show ok";
          fb.textContent = "Exact! Profit = $36 revenue - $14 expenses = $22.";
          window.Grade4Hub.completeLab("math", "profit");
        } else {
          b.classList.add("is-wrong"); fb.className = "feedback show try";
          fb.textContent = "Remember: Profit = Money Earned ($36) minus Expenses ($14).";
        }
      });
    });

    // Vocab
    const vGrid = root.querySelector("#m-vocab");
    [
      { term: "Expanded Notation", se: "4.2B", def: "Writing a number as the sum of each digit times its place value, like (4 × 0.1) + (3 × 0.01)." },
      { term: "Equivalent Fractions", se: "4.3C", def: "Different fractions that represent the exact same part of a whole, like 2/4 and 3/6." },
      { term: "Protractor", se: "4.7C", def: "A geometric tool used to measure and draw angles in degrees from 0° to 180°." },
      { term: "Profit", se: "4.10B", def: "The money left over after subtracting total expenses from total sales revenue." }
    ].forEach(function (v) {
      const b = document.createElement("button"); b.type = "button"; b.className = "vocab-card"; b.setAttribute("aria-pressed", "false");
      b.innerHTML = '<div class="v-front"><span class="tab-se">' + v.se + '</span><div style="font-weight:800;margin-top:6px;">' + v.term + '</div><div style="font-size:0.78rem;color:var(--ink-muted);margin-top:8px;">Tap to flip</div></div><div class="v-back"><strong>' + v.term + ':</strong> ' + v.def + '</div>';
      b.addEventListener("click", function () { b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); });
      vGrid.appendChild(b);
    });
  });
})();
