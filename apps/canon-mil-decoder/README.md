# Canon MIL-DECODER v3.1

Personal **Army SGT (E-5) to SSG (E-6)** advancement and **NCO personal operations** companion, oriented to MOS 88M (Motor Transport Operator). Zero-build, offline-first, installable PWA. Everything stays in your browser (`localStorage`) with one-tap `.json` backup, restore, and erase.

> **OPSEC: Personal & Offline-First.** Never enter classified information, CUI, sensitive PII, names of other Soldiers, or unit missions, locations, or movements. Educational planning tool, not affiliated with the DoD or U.S. Army. It does not certify training, assume authority, or replace official systems.

## Trust & Verification Labels

Every module marks content as **Verified Regulation** (a publication listed Active on the Army Publishing Directorate, with number, title, date, and link), **AI Recommendation**, **Proposed Workflow**, or **Needs Leadership Confirmation**.

**Conditional hold:** workflows tied to actual assigned missions, recurring taskings, and completion requirements are not built in. Everything is an adaptable framework until confirmed with leadership.

## Modules (v1 scope plus AMEDD Pathway)

1. **Daily Hub (home):** Morning Brief lists (Top 3, Admin Actions & Suspenses, Training & PD, Leadership Clarification, Personal Readiness), End-of-Day Assessment (Completed / Outstanding / Deferred, deferred items roll into tomorrow), daily reflection, Weekly Review rollup, `.ics` daily alert, and iPhone Shortcuts setup.
2. **Admin:** AR 25-50 Memo Builder (copy, print, saved drafts), correspondence templates (suspense extension, BLUF status update, training request), Admin Action and LELI packet prep checklists.
3. **Regulations:** searchable library of 28 publications checked on APD on 11 Dec 2026, citation verification workflow, and a regulation question log.
4. **Promotion:** AR 600-8-19 (6 Mar 2026) promotion point simulator, SSG zone tracker, PME ladder, 88M milestones, packet checklist, education and officer bridge.
5. **Leadership:** 32-question mock board trainer (includes 88M / Motor Transport), Counseling Prep Worksheet (DA Form 4856 structure per ATP 6-22.1), 5 situational leadership drills, mentorship resources.
6. **NCOER & Bullets:** Action-Impact-Result builder tagged by NCOER competency, measurable-impact prompts, honesty check, accomplishments log with filter, copy, and `.txt` export.
7. **Training:** personal tracker with completion and expiration dates, Current / Due Soon / Overdue badges, `.ics` expiration reminders. Personal tracker only: verify in DTMS / ATIS / IPPS-A.

8. **AMEDD Pathway:** enlisted-to-AMEDD-officer planner for IPAP (Physician Assistant, Fort Sam Houston, San Antonio) and AECP (BSN and Army Nurse Corps). Editable 31 to 60 credit tracker, prerequisite matrix with live recalculation, IPAP vs AECP switcher and side-by-side compare (FY27 requirements checked against official Army pages on 11 Dec 2026), grade and GPA estimator, semester-by-semester sequencing with an ArmyIgnitED TA planner, standout packet checklist, and "Add to Daily Hub" buttons that push AMEDD next steps into the Morning Brief. Anything that varies by university or by each year's MILPER message is marked **Needs Official Recruiter or Education Center Confirmation**.

Plus **Readiness & Support** (988 then press 1, Military OneSource, private check-in), light/dark theme, and backup.

## Run it

No build step. `python3 -m http.server 8080` and open `http://localhost:8080`. Install: iPhone Safari, Share, Add to Home Screen.

## Files

`index.html`, `manifest.json`, `sw.js`, `favicon.svg`, `assets/css/styles.css`, `assets/js/app.js`.

&copy; Canon Logic. Not affiliated with the Department of Defense or the U.S. Army. AI-assisted build; verify all figures.
