# Canon MIL-DECODER v2.0

Personal **Army E-5 (SGT) to E-6 (SSG)** advancement and daily mission companion. Zero-build, offline-first, installable PWA. Everything stays in your browser (`localStorage`) with one-tap `.json` backup and restore.

> **100% Personal & Offline-First.** Never enter CUI, classified info, SSNs, or unit operational movements. Educational planning tool, not affiliated with the DoD or U.S. Army. Always confirm final actions with your leadership, IPPS-A, and official Army publications.

## Modules

1. **Mission (home):** Top 3 priorities, study/PT/admin focus blocks with a progress ring, quick-capture inbox, weekly reset, and a **Morning Brief Builder** with a one-tap `.ics` file that creates a recurring daily alert (works offline on iPhone and Android).
2. **E-5 to E-6:** Live promotion point worksheet simulator (military training, awards, military education, civilian education) against an editable cutoff; SGT-to-SSG primary/secondary zone tracker; PME ladder; printable/copyable packet checklist that flags common gaps.
3. **Mock Board:** 25 Army NCO board questions (Army Programs, Leadership/ADP 6-22, Uniforms/AR 670-1, NCO Creed, Situational Judgment) with answer timer, model talking points, poise/clarity/regulation self-rating, and a readiness score.
4. **Bullets:** Action, Impact, Result builder for NCOER bullets and AAM/ARCOM narratives with an honesty/no-fluff check and a local library.
5. **Education & Career:** CLEP/DANTES/JST/TA credit simulator tied to promotion points, E-1 to E-9 progression map, and Officer Transition Bridge (OCS, WOCS, Direct Commission, Green to Gold) with an ethics gate.
6. **Readiness:** Private tempo/mentor/grounding check-in plus 24/7 support: **988 then press 1**, text **838255**, Military OneSource **800-342-9647** ([militaryonesource.mil](https://www.militaryonesource.mil/)), DoD Safe Helpline **877-995-5247**, SHARP/EO guidance.

## Accuracy notes (please verify)

- Point values, category caps (230 / 165 / 245 / 160 of 800), AFT conversion (Table 3-4), and time-in-service/grade criteria (Table 3-1: SSG secondary 46 TIS / 6 TIG, primary 70 / 16, MLI 82 / 22) follow **AR 600-8-19 (6 March 2026)** as published, with some award and education values taken from public secondary summaries. Board points no longer exist; the board only recommends.
- This is a **planning estimate**. Official points come from IPPS-A and cutoffs are posted monthly by HRC per MOS.
- The Army Fitness Test (AFT) replaced the ACFT as the record test; this app uses AFT.
- Tuition Assistance rate/cap defaults are editable; confirm with your Army Education Center / ArmyIgnitED.
- The original concept called for auto-filling official PDFs (DA 3355), a "Base Promo Velocity Index," and a "Toxic Leader Flag." Those were intentionally replaced with a transparent checklist, a private tempo/mentor check-in, and verifiable tools, because forms and data sources change and no public data supports those scores.
- Not legal, financial, medical or command advice. AI-assisted build.

## Run it

No build step. Serve the folder over HTTPS (or `localhost`) so the service worker and install prompt work:

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

Install: iPhone Safari, Share, Add to Home Screen. Android Chrome, menu, Install app.

## Files

`index.html`, `manifest.json`, `sw.js`, `favicon.svg`, `assets/css/styles.css`, `assets/js/app.js`. The app icon is the SVG favicon (add PNG icons later if you want a custom iOS home-screen icon).

## Data & privacy

All data lives under the `canon-mil-decoder-v1` key in your browser's `localStorage`. Nothing is sent anywhere. No analytics, no third-party scripts, no accounts. Use **Backup** (top right) to export or import a `.json`. Clearing site data erases everything.

## Hosting on GitHub Pages

Repo Settings, Pages, Deploy from branch `main`, folder `/ (root)`. Live URL: `https://canonlogic365.github.io/canon-mil-decoder/`.

&copy; Canon Logic. Not affiliated with the Department of Defense or the U.S. Army.
