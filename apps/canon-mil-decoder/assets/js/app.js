/* Canon MIL-DECODER v2.0: zero-build, offline-first, local-only. */
(function () {
'use strict';
var KEY = 'canon-mil-decoder-v1';
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var clamp = function (n, a, b) { return Math.max(a, Math.min(b, n)); };
var uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
function pad(n) { return (n < 10 ? '0' : '') + n; }
function dkey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function weekKey(d) { d = d ? new Date(d) : new Date(); var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); var wd = (x.getDay() + 6) % 7; x.setDate(x.getDate() - wd); return dkey(x); }
function toast(msg) { var t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2200); }

/* ---------- state ---------- */
function monthsAgoISO(m) { var d = new Date(); d.setMonth(d.getMonth() - m); return dkey(d); }
function defaults() {
  return {
    v: 1, theme: 'dark', bannerCompact: false, bannerGone: false,
    profile: { name: '', mos: '', dor: monthsAgoISO(18), pebd: monthsAgoISO(66), board: '', briefTime: '06:30', blc: true, alc: false, edited: false },
    day: dkey(), week: weekKey(),
    top3: [{ t: '', d: false }, { t: '', d: false }, { t: '', d: false }],
    blocks: { study: { goal: 60, done: 0 }, pt: { goal: 45, done: 0 }, admin: { goal: 30, done: 0 } },
    inbox: [], history: {}, weeklyLog: [],
    ppw: { wlevel: 0, aft: 400, aftPass: true, honor: 0, weeks: 0, dl: 0, hours: 0, degree: false, credMos: 0, credPd: 0, credPers: 0, dlpt: false, cutoff: 0, awards: {} },
    packet: {}, board: { log: [] }, bullets: [],
    edu: { clep: 0, dsst: 0, jst: 0, taCourses: 1, terms: 3, years: 1, taRate: 250, taCap: 4500, degree: false },
    officer: { tab: 'ocs', checks: {} }, rankSel: 'E-6', checkins: []
  };
}
function merge(base, over) {
  if (over === null || typeof over !== 'object' || Array.isArray(base) || Array.isArray(over)) return over === undefined ? base : over;
  var out = {}; Object.keys(base).forEach(function (k) { out[k] = base[k]; });
  Object.keys(over).forEach(function (k) { out[k] = (k in base && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) ? merge(base[k], over[k]) : over[k]; });
  return out;
}
var S;
function load() { try { var raw = localStorage.getItem(KEY); S = raw ? merge(defaults(), JSON.parse(raw)) : defaults(); } catch (e) { S = defaults(); } rollover(); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Could not save (storage full or blocked)'); } }
function getp(path) { return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, S); }
function setp(path, v) { var ks = path.split('.'), o = S; for (var i = 0; i < ks.length - 1; i++) { if (typeof o[ks[i]] !== 'object' || o[ks[i]] === null) o[ks[i]] = {}; o = o[ks[i]]; } o[ks[ks.length - 1]] = v; }
function rollover() {
  var today = dkey();
  if (S.day !== today) {
    S.top3.forEach(function (x) { x.d = false; });
    Object.keys(S.blocks).forEach(function (k) { S.blocks[k].done = 0; });
    S.day = today;
  }
  S.weekStale = S.week !== weekKey();
}
function logToday() {
  var p = S.top3.filter(function (x) { return x.d; }).length, m = 0;
  Object.keys(S.blocks).forEach(function (k) { m += S.blocks[k].done; });
  S.history[dkey()] = { p: p, m: m };
  var keys = Object.keys(S.history).sort(); while (keys.length > 60) delete S.history[keys.shift()];
}

/* ---------- date helpers ---------- */
function parseISO(s) { if (!s) return null; var p = s.split('-'); if (p.length !== 3) return null; return new Date(+p[0], +p[1] - 1, +p[2]); }
function monthsBetween(from, to) { if (!from) return null; var m = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth()); if (to.getDate() < from.getDate()) m--; return Math.max(0, m); }
function addMonths(d, m) { var x = new Date(d.getTime()); x.setMonth(x.getMonth() + m); return x; }
function fmtDate(d) { return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); }
function tig() { return monthsBetween(parseISO(S.profile.dor), new Date()); }
function tis() { return monthsBetween(parseISO(S.profile.pebd), new Date()); }

/* ---------- promotion points (planning estimate) ---------- */
var AWARDS = [
  ['bsmv', 'Bronze Star w/ V', 35, 5], ['sm', "Soldier's Medal or higher", 35, 3], ['bsm', 'Bronze Star Medal', 30, 5], ['ph', 'Purple Heart', 30, 5],
  ['msm', 'Meritorious Service Medal', 25, 5], ['arcomv', 'ARCOM w/ V', 25, 5], ['am', 'Air Medal', 20, 5], ['jscm', 'Joint Service Commendation', 20, 5],
  ['arcom', 'Army Commendation Medal', 20, 10], ['jsam', 'Joint Service Achievement', 10, 5], ['aam', 'Army Achievement Medal', 10, 10], ['gcm', 'Good Conduct Medal', 10, 5],
  ['afrm', 'Armed Forces Reserve Medal', 10, 3], ['movsm', 'Military Outstanding Volunteer Service', 10, 3], ['recr', 'Recruiting Ribbon', 10, 3],
  ['eib', 'EIB / EFMB / ESB', 60, 1], ['tab', 'Ranger / SF / Sapper tab', 40, 1], ['cib', 'CIB / CMB / CAB', 30, 1], ['aa', 'Air Assault Badge', 10, 1], ['pf', 'Pathfinder Badge', 10, 1],
  ['cert', 'Certificates of achievement (max 20)', 5, 4]
];
function aftPoints(s) { if (s < 300) return 0; if (s < 305) return 1; return Math.min(120, 3 * Math.floor((s - 300) / 5)); }
function ppwCalc(st) {
  var p = st.ppw, pr = st.profile;
  var wp = +p.wlevel || 0, ap = p.aftPass ? aftPoints(+p.aft || 0) : 0;
  var train = Math.min(230, Math.min(110, wp) + Math.min(120, ap));
  var aw = 0; AWARDS.forEach(function (a) { var n = clamp(+(p.awards[a[0]] || 0), 0, a[3]); aw += a[0] === 'cert' ? Math.min(20, n * 5) : n * a[2]; });
  aw = Math.min(165, aw);
  var med = Math.min(245, (pr.alc ? 150 : 0) + (pr.alc ? (+p.honor || 0) : 0) + Math.min(115, 4 * (+p.weeks || 0)) + Math.min(90, Math.floor((+p.dl || 0) / 5)));
  var cred = Math.min(50, 15 * (+p.credMos || 0) + 10 * (+p.credPd || 0) + 5 * (+p.credPers || 0));
  var civ = Math.min(160, 2 * (+p.hours || 0) + (p.degree ? 20 : 0) + cred + (p.dlpt ? 25 : 0));
  return { weapons: Math.min(110, wp), aft: Math.min(120, ap), train: train, awards: aw, med: med, civ: civ, total: Math.min(800, train + aw + med + civ) };
}

/* ---------- content ---------- */
var QUESTIONS = [
  ['Army Programs', 'What is SHARP and what are your responsibilities as an NCO?', ['SHARP = Sexual Harassment/Assault Response and Prevention. Goal: eliminate sexual harassment and assault.', 'NCO duties: model respect, intervene safely, never retaliate, report or support reporting per policy, know your SARC / Victim Advocate.', 'Restricted vs. unrestricted reporting; support the survivor and protect confidentiality.', 'Cite AR 600-20 as the governing policy and say you would verify the current version.']],
  ['Army Programs', 'Explain the Army Substance Abuse Program (ASAP) and what you do if a Soldier shows signs of a problem.', ['ASAP supports readiness through prevention, testing and treatment referral.', 'Do not diagnose; document observations factually, counsel, and notify the chain of command.', 'Refer to the Army Substance Abuse Counselor / behavioral health; treat the Soldier with dignity.', 'Cite AR 600-85.']],
  ['Army Programs', 'What is Army Emergency Relief (AER) and who may use it?', ['Private nonprofit that provides emergency financial assistance to Soldiers, retirees, and families.', 'Typically grants/no-interest loans for emergencies like travel, rent, utilities, vehicle repair.', 'Access is through your unit or installation AER office; leaders should know how to refer.']],
  ['Army Programs', 'What is Holistic Health and Fitness (H2F) and how do you use it with your team?', ['H2F is the Army system that builds readiness across physical, mental, spiritual, nutritional and sleep domains.', 'Use it to plan PT, recovery, nutrition education, and resilience.', 'Give an example from your own section, with a result you can measure (AFT scores, profiles reduced, etc.).']],
  ['Army Programs', 'What is the Army Fitness Test and how does it feed promotion points?', ['AFT is the record fitness test of record (replaced the ACFT); a passing score is required for promotion.', 'AFT score converts to promotion points: 1 point for 300-304 then 3 per 5-point band, up to 120.', 'A failed record test flags a Soldier and stops promotion until a passing retest.', 'Verify against AR 600-8-19 Table 3-4 and current fitness test guidance.']],
  ['Army Programs', 'What is the Army Sponsorship Program, and what does a good sponsor do?', ['Sponsorship helps new arrivals integrate quickly and reduces PCS stress.', 'Sponsor contacts the Soldier early, shares unit and area info, arranges reception and housing help, and follows up after arrival.', 'Mention the sponsor checklist and that sponsors are selected and trained by the command.']],
  ['Leadership / ADP 6-22', 'Describe the Army Leadership Requirements Model.', ['Attributes: Character, Presence, Intellect.', 'Competencies: Leads, Develops, Achieves.', 'Give one real example for each, showing you are growing as a leader.', 'Cite ADP 6-22, Army Leadership and the Profession.']],
  ['Leadership / ADP 6-22', 'Name the Army Values and give an example of one you enforced.', ['LDRSHIP: Loyalty, Duty, Respect, Selfless Service, Honor, Integrity, Personal Courage.', 'Pick one and tell a short, true story: situation, your action, result.', 'Show that you hold yourself to the standard first.']],
  ['Leadership / ADP 6-22', 'What are the levels of leadership?', ['Direct, organizational and strategic leadership.', 'As an NCO you lead directly; SSGs also influence teams and sections.', 'Tie it to your next responsibility as a squad or section leader.']],
  ['Leadership / ADP 6-22', 'Walk me through the developmental counseling process.', ['Identify the need, prepare, conduct the session, follow up (four stages).', 'Types: event-oriented, performance, professional growth. Use DA Form 4856.', 'Approaches: directive, nondirective, combined. Make it a two-way conversation.', 'Set a clear plan of action with dates, and follow up.']],
  ['Leadership / ADP 6-22', 'What is the difference between leader and manager?', ['Leaders influence people toward a purpose and direction; managers allocate resources and track processes.', 'NCOs do both: care for Soldiers and manage equipment, time, and training.', 'Give a short example.']],
  ['Leadership / ADP 6-22', 'What are your responsibilities to your Soldiers in garrison and in the field?', ['Two basic responsibilities from the NCO Creed: mission accomplishment and the welfare of Soldiers.', 'Know your Soldiers: goals, families, strengths, stressors; train to standard; take care of equipment; counsel and develop.', 'Tie it to a specific example.']],
  ['Uniforms & Appearance / AR 670-1', 'Which regulation governs wear and appearance of the Army uniform, and why does it matter?', ['AR 670-1, Wear and Appearance of Army Uniforms and Insignia (with DA Pam 670-1 as the guide).', 'Standards maintain discipline, uniformity, and public trust; leaders enforce and model them.', 'Say you would check the current version, since policy updates often.']],
  ['Uniforms & Appearance / AR 670-1', 'On the OCP uniform, where do the name tape, U.S. Army tape and rank insignia go?', ['Name tape over the right breast pocket; U.S. Army tape over the left breast pocket.', 'Rank insignia is worn centered on the chest tab/flap area as shown in AR 670-1 and DA Pam 670-1.', 'Verify exact placement and measurements in the current DA Pam 670-1.']],
  ['Uniforms & Appearance / AR 670-1', 'A Soldier in your section is out of regulation on grooming. What do you do?', ['Correct the standard at the lowest level, privately and respectfully, citing AR 670-1.', 'Give a clear timeline to fix; follow up and counsel if repeated.', 'Document if needed and involve the chain of command for repeated deficiencies.']],
  ['Uniforms & Appearance / AR 670-1', 'What are you checking in a pre-inspection of a Soldier in Class A / ASU?', ['Fit, serviceability, cleanliness; correct insignia, ribbons and badges placement, name plate, and grooming.', 'Use a checklist and DA Pam 670-1 as the reference; use a battle buddy check.', 'Show you lead by example with your own uniform.']],
  ['NCO Creed', 'Recite the NCO Creed (first stanza) and explain one line.', ['Know the full creed word for word; practice out loud.', 'Key ideas: no one is more professional; competence is my watchword; two basic responsibilities are accomplishment of the mission and welfare of Soldiers.', 'Explain one line using a real example from your leadership.']],
  ['NCO Creed', 'What does "I will strive to remain tactically and technically proficient" mean to you?', ['Keep learning: MOS skills, weapons, comms, first aid, and doctrine.', 'Give a concrete example: course, certification, training you led, or self-study.', 'Tie it to being a trusted trainer for your team.']],
  ['NCO Creed', 'Explain the line that officers should not have to accomplish an NCO\'s duties.', ['NCOs are the backbone: they own individual and small-unit training, standards, and Soldier care.', 'It means taking initiative and accepting responsibility without waiting to be told.', 'Give an example where you took ownership.']],
  ['Situational Judgment', 'One of your Soldiers arrives late to formation for the second time this week. What do you do?', ['Assess first: ask for the reason privately; look for hidden problems (family, transport, health).', 'Correct the standard: counsel on the expectation and consequences, record it on DA Form 4856.', 'Set a plan and follow up; inform the chain of command if it continues; avoid public humiliation.']],
  ['Situational Judgment', 'You see a peer cutting corners on a maintenance check. What do you do?', ['Stop the unsafe act if safety is at risk, then discuss privately and explain the standard.', 'Make sure the task is redone correctly and properly documented.', 'If it is not resolved or is repeated, notify your supervisor; integrity and safety come first.']],
  ['Situational Judgment', 'A Soldier discloses they feel hopeless and unsafe. What do you do?', ['Take it seriously; stay with the Soldier, listen without judgment, and do not leave them alone if at imminent risk.', 'Connect to help right away: 988 then press 1, chaplain, behavioral health, or emergency services; notify the chain of command per policy.', 'Follow your unit\'s suicide prevention procedures (ACE/ask, care, escort) and follow up afterward.']],
  ['Situational Judgment', 'A subordinate disagrees with an order you passed down. How do you respond?', ['Listen to the concern; clarify intent; explain the why when you can.', 'Lawful orders are carried out; if the concern is a safety or legality issue, take it up the chain.', 'Preserve respect and follow up after the task.']],
  ['Situational Judgment', 'You discover an alleged hazing incident in your section. What now?', ['Hazing is prohibited. Ensure the safety of the Soldier(s) first.', 'Stop it, report to the chain of command / appropriate authority; preserve facts and do not investigate on your own.', 'Support the affected Soldier and protect from reprisal. Reference AR 600-20.']],
  ['Situational Judgment', 'Your NCOER and awards are due and you have a heavy training schedule. How do you prioritize?', ['Use a suspense tracker; block time daily; start with facts and accomplishments gathered throughout the rating period.', 'Delegate what you can; communicate early with your rater about the timeline.', 'Quality and honesty over volume: accurate, verifiable bullets.']]
];
var CATS = ['Army Programs', 'Leadership / ADP 6-22', 'Uniforms & Appearance / AR 670-1', 'NCO Creed', 'Situational Judgment'];

var PACKET = [
  ['ppw', 'Reviewed promotion point worksheet / points in IPPS-A; errors raised with S1/PAC', 1],
  ['srb', 'Soldier Record Brief / ERB reviewed and corrected (MOS, awards, education, dates)', 1],
  ['aft', 'Passing record Army Fitness Test on file (no flag)', 1],
  ['wpn', 'Primary weapon assigned in DTMS and qualification recorded (within 24 months)', 1],
  ['pme', 'Requisite PME for next rank (ALC) completed, or constructive credit approved', 1],
  ['edu', 'College transcripts, JST/ACE credit, and certifications submitted and recorded', 0],
  ['awd', 'Awards and decorations orders/DA 638s are in iPERMS and in the record', 0],
  ['ncoer', 'Last NCOERs on file and error-free; no missing evaluation periods', 1],
  ['coun', 'Developmental counseling (DA 4856) current with your rater', 0],
  ['awt', 'Army Warrior Tasks proficiency recorded in the digital Job Book', 1],
  ['hs', 'High school diploma/GED verified in record', 0],
  ['photo', 'Current official photo in the correct uniform', 0],
  ['uni', 'Uniform inspected: fit, insignia, ribbons, grooming per AR 670-1', 0],
  ['cdr', 'Commander recommendation / board packet routed through your chain of command', 1],
  ['flag', 'No flags or adverse actions pending; reenlistment eligible', 1],
  ['board', 'Mock board practice completed (at least 20 answers logged in this app)', 0]
];
var RANKS = [
  ['E-1', 'Private (PV1)', 'Entry level after BCT. No PME gate.'],
  ['E-2', 'Private (PV2)', 'Typically 6 months TIS. Learn your MOS basics.'],
  ['E-3', 'Private First Class (PFC)', 'Build MOS skills; start college, CLEP and online courses early.'],
  ['E-4', 'Specialist (SPC) / Corporal (CPL)', 'SPC is a technical rank; CPL is an NCO rank. Needs BLC for CPL; work on SGT points.'],
  ['E-5', 'Sergeant (SGT)', 'First NCO rank for most. Semi-centralized promotion to SSG: board recommends, points + monthly HRC cutoff promote. Requires BLC.'],
  ['E-6', 'Staff Sergeant (SSG)', 'Requires ALC. Squad/section leader. Next gate: centralized selection board to SFC.'],
  ['E-7', 'Sergeant First Class (SFC)', 'Requires SLC. Platoon sergeant. Centralized HQDA board.'],
  ['E-8', 'Master Sergeant (MSG) / First Sergeant (1SG)', 'Requires MLC. Senior NCO. Centralized HQDA board.'],
  ['E-9', 'Sergeant Major (SGM) / Command Sergeant Major (CSM)', 'Requires Sergeants Major Course. Selected by HQDA board.']
];
var PME = [['BLC', 'Basic Leader Course', 'SPC/SGT to SGT'], ['ALC', 'Advanced Leader Course', 'SGT to SSG'], ['SLC', 'Senior Leader Course', 'SSG to SFC'], ['MLC', 'Master Leader Course', 'SFC to MSG/1SG'], ['SMC', 'Sergeants Major Course', 'MSG to SGM']];
var OFFICER = {
  ocs: ['OCS (Officer Candidate School)', 'Commission as a Second Lieutenant. Enlisted Soldiers can apply while serving.', [
    ['o1', 'Bachelor\'s degree complete or on track (verify current requirement)'], ['o2', 'Meet current age, citizenship, GT score and medical standards (verify)'], ['o3', 'Passing record fitness test, no flags'], ['o4', 'Commander and senior NCO letters of recommendation'], ['o5', 'Draft personal statement and rehearse the selection interview'], ['o6', 'Packet routed through the official channel (education center / retention NCO / chain of command)'], ['o7', 'Branch preferences researched (3 choices with reasons)']]],
  wocs: ['WOCS (Warrant Officer Candidate School)', 'Technical experts in a specific warrant MOS.', [
    ['w1', 'Pick a Warrant Officer MOS and read its specific prerequisites (rank, skill level, tech certs, clearance)'], ['w2', 'Meet GT score and high school/degree rules for that MOS (verify)'], ['w3', 'Medical and fitness standards verified'], ['w4', 'Letters of recommendation, ideally from a current warrant in that MOS'], ['w5', 'Packet and technical interview prepared'], ['w6', 'Understand service obligation (verify)']]],
  dc: ['Direct Commission', 'For professional fields (e.g. legal, chaplain, medical, some technical corps).', [
    ['d1', 'Professional credentials for the corps (license, degree, bar, endorsement, etc.)'], ['d2', 'Check the specific corps\' official accession page for requirements'], ['d3', 'Medical, age and fitness waivers identified if needed'], ['d4', 'References and professional portfolio'], ['d5', 'Understand how enlisted service transfers to the new role']]],
  g2g: ['Green to Gold (ROTC)', 'Army ROTC path for enlisted Soldiers to finish a degree and commission.', [
    ['g1', 'Choose a school with an Army ROTC program and a program you can finish'], ['g2', 'Check Green to Gold options (active duty, scholarship, non-scholarship) and the current eligibility'], ['g3', 'Transcripts, GPA and credit transfer (JST/CLEP) plan'], ['g4', 'Fitness and medical readiness'], ['g5', 'Command and education center counseling complete']]]
};
var NC_CATS = ['Character (Army Values, Empathy, Discipline)', 'Presence (Bearing, Fitness, Resilience)', 'Intellect (Judgment, Innovation, Expertise)', 'Leads (Builds Trust, Leads by Example)', 'Develops (Positive Environment, Develops Others)', 'Achieves (Gets Results)'];
var AW_CATS = ['Primary duty performance', 'Training and readiness', 'Maintenance and logistics', 'Leadership and mentorship', 'Community and volunteer service', 'Exercise or rotation support (no OPSEC details)'];

/* ---------- binding ---------- */
function syncInputs(except) {
  $$('[data-path]').forEach(function (el) {
    if (el === except) return;
    var v = getp(el.getAttribute('data-path'));
    if (el.type === 'checkbox') el.checked = !!v;
    else if (document.activeElement !== el) el.value = (el.getAttribute('data-path') === 'ppw.cutoff' && !v) ? '' : (v === undefined || v === null || v === 0 && el.type === 'date') ? '' : v;
  });
}
document.addEventListener('input', onBind); document.addEventListener('change', onBind);
function onBind(e) {
  var el = e.target; if (!el.getAttribute || !el.hasAttribute('data-path')) return;
  var v = el.type === 'checkbox' ? el.checked : el.value;
  if (el.hasAttribute('data-num')) v = el.value === '' ? 0 : +el.value;
  setp(el.getAttribute('data-path'), v);
  if (el.getAttribute('data-path').indexOf('profile.') === 0) S.profile.edited = true;
  save(); syncInputs(el); renderDerived();
}

/* ---------- tabs ---------- */
var TABS = ['mission', 'promo', 'board', 'bullets', 'edu', 'ready'];
function showTab(id, push) {
  TABS.forEach(function (t) {
    var on = t === id, b = $('#t-' + t), s = $('#tab-' + t);
    b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
    s.classList.toggle('on', on); s.hidden = !on;
  });
  if (push !== false) { try { history.replaceState(null, '', '#' + id); } catch (e) {} }
  window.scrollTo(0, 0); renderDerived();
}
$('#tablist').addEventListener('click', function (e) { var b = e.target.closest('button[role=tab]'); if (b) showTab(b.id.slice(2)); });
$('#tablist').addEventListener('keydown', function (e) {
  var i = TABS.indexOf(document.activeElement.id.slice(2)); if (i < 0) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var n = TABS[(i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length]; showTab(n); $('#t-' + n).focus(); e.preventDefault(); }
});

/* ---------- theme / banner / data dialog ---------- */
function applyTheme() { document.documentElement.setAttribute('data-theme', S.theme); var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = S.theme === 'light' ? '#f4f1ea' : '#0B1424'; }
$('#btnTheme').addEventListener('click', function () { S.theme = S.theme === 'dark' ? 'light' : 'dark'; save(); applyTheme(); });
function applyBanner() {
  var b = $('#opsec'); b.hidden = !!S.bannerGone; b.classList.toggle('compact', !!S.bannerCompact);
  $('#btnBannerMore').textContent = S.bannerCompact ? 'Details' : 'Compact'; $('#btnBannerMore').setAttribute('aria-expanded', String(!S.bannerCompact));
  var f = $('#opsec .full'), s = $('#opsec .short'); f.style.display = S.bannerCompact ? 'none' : ''; s.style.display = S.bannerCompact ? '' : 'none';
}
$('#btnBannerMore').addEventListener('click', function () { S.bannerCompact = !S.bannerCompact; save(); applyBanner(); });
$('#btnBannerClose').addEventListener('click', function () { S.bannerGone = true; save(); applyBanner(); toast('Notice hidden. It stays in the footer.'); });
$('#btnSupport').addEventListener('click', function () { showTab('ready'); setTimeout(function () { $('#support').scrollIntoView({ block: 'start' }); }, 30); });
var dlg = $('#dataDlg');
$('#btnData').addEventListener('click', function () { $('#dMsg').textContent = ''; if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); });
$('#dClose').addEventListener('click', function () { dlg.close ? dlg.close() : dlg.removeAttribute('open'); });
$('#dExport').addEventListener('click', function () {
  var blob = new Blob([JSON.stringify({ app: 'canon-mil-decoder', exported: new Date().toISOString(), data: S }, null, 2)], { type: 'application/json' });
  var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'mil-decoder-backup-' + dkey() + '.json'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); $('#dMsg').textContent = 'Backup downloaded.';
});
$('#dImport').addEventListener('change', function (e) {
  var f = e.target.files[0]; if (!f) return; var r = new FileReader();
  r.onload = function () {
    try { var o = JSON.parse(r.result); var d = o && o.data ? o.data : o; if (!d || typeof d !== 'object' || !d.profile || !d.ppw) throw new Error('bad'); S = merge(defaults(), d); rollover(); save(); applyTheme(); applyBanner(); renderAll(); $('#dMsg').textContent = 'Import complete.'; }
    catch (err) { $('#dMsg').textContent = 'That file is not a valid MIL-DECODER backup.'; }
  }; r.readAsText(f); e.target.value = '';
});
$('#dWipe').addEventListener('click', function () { if (confirm('Erase ALL MIL-DECODER data on this device? Export a backup first.')) { localStorage.removeItem(KEY); load(); applyTheme(); applyBanner(); renderAll(); $('#dMsg').textContent = 'All data erased.'; } });

/* ---------- 1. mission ---------- */
function renderTop3() {
  $('#top3').innerHTML = S.top3.map(function (x, i) {
    return '<li class="item' + (x.d ? ' done' : '') + '"><span class="pill-num">' + (i + 1) + '</span><input type="text" data-top="' + i + '" value="' + esc(x.t) + '" maxlength="90" placeholder="Priority ' + (i + 1) + '" aria-label="Priority ' + (i + 1) + '" autocomplete="off"><input type="checkbox" data-topdone="' + i + '"' + (x.d ? ' checked' : '') + ' aria-label="Priority ' + (i + 1) + ' done"></li>';
  }).join('');
}
$('#top3').addEventListener('input', function (e) { var i = e.target.getAttribute('data-top'); if (i !== null) { S.top3[+i].t = e.target.value; save(); } });
$('#top3').addEventListener('change', function (e) { var i = e.target.getAttribute('data-topdone'); if (i !== null) { S.top3[+i].d = e.target.checked; logToday(); save(); renderTop3(); renderRing(); } });
var BLK = { study: 'Study (promotion / education)', pt: 'PT / H2F', admin: 'Admin / packet' };
function renderBlocks() {
  $('#blocks').innerHTML = Object.keys(BLK).map(function (k) {
    var b = S.blocks[k], pct = clamp(Math.round(b.done / Math.max(1, b.goal) * 100), 0, 100);
    return '<div class="item" style="flex-wrap:wrap"><div style="flex:1;min-width:140px"><b>' + BLK[k] + '</b><div class="tiny mut">' + b.done + ' / ' + b.goal + ' min</div><div class="bar" aria-hidden="true"><i style="width:' + pct + '%"></i></div></div><div class="row"><button class="btn sm" data-blk="' + k + '" data-add="15" type="button" aria-label="Add 15 minutes to ' + BLK[k] + '">+15</button><button class="btn sm" data-blk="' + k + '" data-add="30" type="button" aria-label="Add 30 minutes to ' + BLK[k] + '">+30</button><button class="btn sm" data-blk="' + k + '" data-add="-15" type="button" aria-label="Remove 15 minutes from ' + BLK[k] + '">-15</button><label class="f" style="width:84px"><span class="sr">Goal minutes</span><input type="number" min="0" max="600" value="' + b.goal + '" data-goal="' + k + '" aria-label="Goal minutes for ' + BLK[k] + '"></label></div></div>';
  }).join('');
}
$('#blocks').addEventListener('click', function (e) { var b = e.target.closest('[data-blk]'); if (!b) return; var k = b.getAttribute('data-blk'); S.blocks[k].done = clamp(S.blocks[k].done + (+b.getAttribute('data-add')), 0, 1440); logToday(); save(); renderBlocks(); renderRing(); });
$('#blocks').addEventListener('change', function (e) { var k = e.target.getAttribute('data-goal'); if (k) { S.blocks[k].goal = clamp(+e.target.value || 0, 0, 600); save(); renderBlocks(); renderRing(); } });
function renderRing() {
  var done = 0, goal = 0; Object.keys(S.blocks).forEach(function (k) { done += Math.min(S.blocks[k].done, S.blocks[k].goal); goal += S.blocks[k].goal; });
  var raw = 0; Object.keys(S.blocks).forEach(function (k) { raw += S.blocks[k].done; });
  var pct = goal ? Math.round(done / goal * 100) : 0, C = 2 * Math.PI * 54;
  $('#ring').innerHTML = '<svg width="132" height="132" viewBox="0 0 132 132" aria-hidden="true"><circle class="bgc" cx="66" cy="66" r="54"></circle><circle class="fg" cx="66" cy="66" r="54" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - pct / 100)).toFixed(1) + '"></circle></svg><div class="c"><b style="font-size:1.8rem">' + pct + '%</b><span class="tiny mut">of goals</span></div>';
  $('#ring').setAttribute('aria-label', 'Daily focus progress ' + pct + ' percent');
  $('#blkTotal').textContent = raw + ' / ' + goal + ' min';
  $('#todayLbl').textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
  buildBrief();
}
function renderInbox() {
  var open = S.inbox.filter(function (x) { return !x.d; }).length;
  $('#inboxCount').textContent = open + ' open';
  $('#inbox').innerHTML = S.inbox.length ? S.inbox.map(function (x) {
    return '<li class="item' + (x.d ? ' done' : '') + '"><input type="checkbox" data-itd="' + x.id + '"' + (x.d ? ' checked' : '') + ' aria-label="Complete task"><span class="t">' + esc(x.t) + '</span><button class="btn sm" data-itx="' + x.id + '" type="button" aria-label="Delete task">&times;</button></li>';
  }).join('') : '<li class="mut small">Inbox empty. Capture anything that pops into your head.</li>';
  renderWeekly(); buildBrief();
}
$('#inboxForm').addEventListener('submit', function (e) { e.preventDefault(); var v = $('#inboxText').value.trim(); if (!v) return; S.inbox.unshift({ id: uid(), t: v.slice(0, 140), d: false }); $('#inboxText').value = ''; save(); renderInbox(); });
$('#inbox').addEventListener('change', function (e) { var id = e.target.getAttribute('data-itd'); if (!id) return; S.inbox.forEach(function (x) { if (x.id === id) x.d = e.target.checked; }); save(); renderInbox(); });
$('#inbox').addEventListener('click', function (e) { var b = e.target.closest('[data-itx]'); if (!b) return; var id = b.getAttribute('data-itx'); S.inbox = S.inbox.filter(function (x) { return x.id !== id; }); save(); renderInbox(); });
$('#inboxClear').addEventListener('click', function () { S.inbox = S.inbox.filter(function (x) { return !x.d; }); save(); renderInbox(); });
function weekStats() {
  var wk = weekKey(), p = 0, m = 0, days = 0; Object.keys(S.history).forEach(function (d) { if (weekKey(parseISO(d)) === wk) { p += S.history[d].p; m += S.history[d].m; days++; } });
  return { p: p, m: m, days: days, done: S.inbox.filter(function (x) { return x.d; }).length };
}
function renderWeekly() {
  var w = weekStats(), last = S.weeklyLog[0];
  $('#weekly').innerHTML = (S.weekStale ? '<div class="note warn">New week detected. Run the weekly reset when ready.</div>' : '') +
    '<div class="grid g3" style="margin-top:8px"><div class="kpi"><b>' + w.p + '</b><span>priorities done this week</span></div><div class="kpi"><b>' + w.m + '</b><span>focus minutes this week</span></div><div class="kpi"><b>' + w.done + '</b><span>inbox tasks completed</span></div></div>' +
    (last ? '<p class="small mut">Last reset: ' + esc(last) + '</p>' : '');
}
$('#weekReset').addEventListener('click', function () {
  var w = weekStats(); S.weeklyLog.unshift(dkey() + ': ' + w.p + ' priorities, ' + w.m + ' focus min, ' + w.done + ' tasks closed'); S.weeklyLog = S.weeklyLog.slice(0, 12);
  S.inbox = S.inbox.filter(function (x) { return !x.d; }); Object.keys(S.blocks).forEach(function (k) { S.blocks[k].done = 0; }); S.top3.forEach(function (x) { x.d = false; });
  S.week = weekKey(); S.weekStale = false; save(); renderMission(); toast('Weekly reset complete');
});
function boardDays() { var b = parseISO(S.profile.board); if (!b) return null; var t = new Date(); t = new Date(t.getFullYear(), t.getMonth(), t.getDate()); return Math.round((b - t) / 86400000); }
function nextMilestone() {
  var a = tis(), g = tig(); if (a === null || g === null) return 'Set your dates in the profile.';
  var Z = [['secondary zone', 46, 6], ['primary zone', 70, 16]];
  for (var i = 0; i < Z.length; i++) { var need = Math.max(Z[i][1] - a, Z[i][2] - g, 0); if (need > 0) return 'In ' + need + ' mo you reach SSG ' + Z[i][0] + ' (' + Z[i][1] + ' TIS / ' + Z[i][2] + ' TIG).'; }
  return 'You meet the SSG primary-zone time requirements. Stay recommended and keep points climbing.';
}
function buildBrief() {
  var pr = S.profile, t = new Date(), c = ppwCalc(S), L = [];
  L.push('MORNING BRIEF | ' + t.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) + (pr.name ? ' | ' + pr.name : ''));
  L.push('SGT' + (pr.mos ? ' (' + pr.mos + ')' : '') + ' | TIG ' + tig() + ' mo | TIS ' + tis() + ' mo');
  L.push('');
  L.push('TOP 3:');
  S.top3.forEach(function (x, i) { L.push((i + 1) + '. ' + (x.t || '(set a priority)') + (x.d ? ' [done]' : '')); });
  L.push('');
  L.push('BLOCKS: Study ' + S.blocks.study.goal + ' min | PT ' + S.blocks.pt.goal + ' min | Admin ' + S.blocks.admin.goal + ' min');
  var open = S.inbox.filter(function (x) { return !x.d; });
  L.push('INBOX: ' + open.length + ' open' + (open.length ? ' (next: ' + open[0].t + ')' : ''));
  L.push('PROMOTION: ~' + c.total + ' / 800 est. points' + (S.ppw.cutoff ? ' vs. cutoff ' + S.ppw.cutoff + ' (' + (c.total - S.ppw.cutoff >= 0 ? '+' : '') + (c.total - S.ppw.cutoff) + ')' : ''));
  var d = boardDays(); if (d !== null) L.push('BOARD: ' + (d > 0 ? d + ' days out' : d === 0 ? 'TODAY' : 'date passed'));
  L.push('NEXT MILESTONE: ' + nextMilestone());
  var ci = S.checkins[0]; if (ci) L.push('LAST CHECK-IN: mood ' + ci.mood + '/5, tempo ' + ci.tempo + '/5 (' + ci.date + ')');
  L.push('');
  L.push('Standard: do one thing today that moves the promotion packet forward.');
  $('#briefText').value = L.join('\n');
}
$('#briefBuild').addEventListener('click', function () { buildBrief(); toast('Brief rebuilt'); });
function copyText(txt, ok) {
  function fb() { var ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast(ok || 'Copied'); } catch (e) { toast('Copy failed'); } ta.remove(); }
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(function () { toast(ok || 'Copied'); }, fb); else fb();
}
$('#briefCopy').addEventListener('click', function () { buildBrief(); copyText($('#briefText').value, 'Brief copied'); });
function icsEsc(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
function icsFold(line) { var out = [], s = line; while (s.length > 74) { out.push(s.slice(0, 74)); s = ' ' + s.slice(74); } out.push(s); return out.join('\r\n'); }
function buildICS() {
  var tm = (S.profile.briefTime || '06:30').split(':'), now = new Date();
  var start = now.getFullYear() + pad(now.getMonth() + 1) + pad(now.getDate()) + 'T' + pad(+tm[0]) + pad(+tm[1]) + '00';
  var stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  var desc = $('#briefText').value || 'Open MIL-DECODER for your brief.';
  var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Canon Logic//MIL-DECODER v2.0//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    'UID:morning-brief-' + uid() + '@canon-mil-decoder', 'DTSTAMP:' + stamp, 'DTSTART:' + start, 'DURATION:PT15M', 'RRULE:FREQ=DAILY',
    'SUMMARY:' + icsEsc('Morning Brief (MIL-DECODER)'), 'DESCRIPTION:' + icsEsc(desc), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc('Morning Brief: open MIL-DECODER'), 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
  return lines.map(icsFold).join('\r\n') + '\r\n';
}
$('#briefIcs').addEventListener('click', function () {
  buildBrief(); var blob = new Blob([buildICS()], { type: 'text/calendar;charset=utf-8' });
  var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'morning-brief-daily.ics'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500); toast('Calendar file downloaded');
});
function renderMission() { renderTop3(); renderBlocks(); renderRing(); renderInbox(); }

/* ---------- profile bar ---------- */
function renderProfile() {
  var p = S.profile; $('#pfMos').textContent = 'MOS ' + (p.mos || '--'); $('#pfTime').textContent = 'TIG ' + tig() + ' mo / TIS ' + tis() + ' mo';
  var d = boardDays(); $('#pfBoard').textContent = d === null ? 'Board: not set' : d > 0 ? 'Board in ' + d + ' d' : d === 0 ? 'Board TODAY' : 'Board date passed';
  $('#pfRank').textContent = 'Army E-5 SGT' + (p.name ? ' | ' + p.name : '');
  $('#pfSample').textContent = p.edited ? '' : 'Dates shown are sample values. Enter your real date of rank and pay entry base date.';
}

/* ---------- 2. promotion ---------- */
function renderPPW() {
  var c = ppwCalc(S), cut = +S.ppw.cutoff || 0;
  $('#aftVal').textContent = S.ppw.aft + ' (' + (S.ppw.aftPass ? aftPoints(S.ppw.aft) : 0) + ' pts)'; $('#wkVal').textContent = S.ppw.weeks + ' wk'; $('#dlVal').textContent = S.ppw.dl + ' hrs'; $('#hrsVal').textContent = S.ppw.hours + ' hrs';
  $('#ppwTotal').textContent = c.total;
  var st = $('#ppwStatus'); if (cut) { var gap = c.total - cut; st.className = 'chip ' + (gap >= 0 ? 'ok' : 'bad'); st.textContent = gap >= 0 ? 'At or above cutoff' : 'Below cutoff'; $('#ppwGap').textContent = (gap >= 0 ? '+' : '') + gap; $('#ppwGapLbl').textContent = gap >= 0 ? 'points above your target cutoff' : 'points needed to reach cutoff'; }
  else { st.className = 'chip'; st.textContent = 'Set a cutoff'; $('#ppwGap').textContent = '--'; $('#ppwGapLbl').textContent = 'set a cutoff to see your gap'; }
  $('#ppwBar').style.width = Math.round(c.total / 8) + '%';
  var rows = [['Military training', c.train, 230], ['Awards & badges', c.awards, 165], ['Military education', c.med, 245], ['Civilian education', c.civ, 160]];
  $('#ppwTable').innerHTML = rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td><b>' + r[1] + '</b></td><td>' + r[2] + '</td><td>' + (r[2] - r[1]) + '</td></tr>'; }).join('');
  var best = rows.slice().sort(function (a, b) { return (b[2] - b[1]) - (a[2] - a[1]); })[0];
  var tips = [];
  if (!S.profile.alc) tips.push('ALC is worth 150 points and is needed for SSG: schedule it first.');
  if (c.weapons < 110) tips.push('Weapons: Expert is 110 vs. ' + c.weapons + ' now (+' + (110 - c.weapons) + ').');
  if (c.aft < 120) tips.push('Each 50 AFT points adds 30 promotion points.');
  tips.push('Largest headroom: ' + best[0] + ' (' + (best[2] - best[1]) + ' pts).');
  $('#ppwTip').innerHTML = '<b>Fastest gains:</b> ' + esc(tips.join(' '));
  $$('[data-award]').forEach(function (i) { if (document.activeElement !== i) i.value = clamp(+(S.ppw.awards[i.getAttribute('data-award')] || 0), 0, +i.max); });
  renderZone(); renderPacket();
}
function renderAwards() {
  $('#awards').innerHTML = AWARDS.map(function (a) { return '<div class="award"><span class="n">' + esc(a[1]) + '</span><span class="p">' + a[2] + ' ea</span><input type="number" min="0" max="' + a[3] + '" inputmode="numeric" data-award="' + a[0] + '" value="0" aria-label="' + esc(a[1]) + ' count"></div>'; }).join('');
}
document.addEventListener('input', function (e) { var id = e.target.getAttribute && e.target.getAttribute('data-award'); if (!id) return; S.ppw.awards[id] = clamp(+e.target.value || 0, 0, +e.target.max); save(); renderPPW(); });
function renderZone() {
  var a = tis(), g = tig(), Z = [['Secondary zone (ahead of peers)', 46, 6], ['Primary zone (expected ready)', 70, 16], ['Mandatory list integration', 82, 22]], h = '';
  var cur = a >= 82 && g >= 22 ? 'MLI' : a >= 70 && g >= 16 ? 'Primary zone' : a >= 46 && g >= 6 ? 'Secondary zone only' : 'Not yet eligible for recommendation';
  h += '<div class="row" style="margin-bottom:8px"><span class="chip gold">Now: TIS ' + a + ' mo, TIG ' + g + ' mo</span><span class="chip teal">' + cur + '</span></div>';
  Z.forEach(function (z) {
    var need = Math.max(z[1] - a, z[2] - g, 0), ok = need === 0, pct = Math.round(clamp(Math.min(a / z[1], g / z[2]), 0, 1) * 100);
    h += '<div style="margin-bottom:10px"><div class="row sb"><b>' + z[0] + '</b><span class="small ' + (ok ? '' : 'mut') + '">' + z[1] + ' mo TIS / ' + z[2] + ' mo TIG' + (ok ? ' &#10003; met' : ' &middot; ' + need + ' mo to go (about ' + fmtDate(addMonths(new Date(), need)) + ')') + '</span></div><div class="bar" aria-hidden="true"><i style="width:' + pct + '%"></i></div></div>';
  });
  h += '<p class="tiny mut">Table 3-1 recommendation criteria (AR 600-8-19, 6 Mar 2026). Pin-on needs 2 more months of TIS and TIG than recommendation (HRC posts it monthly). The March 2026 revision removed waivers of the secondary-zone minimums. Be recommended, then watch the monthly cutoff.</p>';
  $('#zoneBox').innerHTML = h;
  $('#pmeLadder').innerHTML = PME.map(function (p, i) { var done = (i === 0 && S.profile.blc) || (i === 1 && S.profile.alc); var nxt = !done && ((i === 1 && S.profile.blc) || (i === 0)); return '<span class="chip ' + (done ? 'ok' : nxt ? 'gold' : '') + '" title="' + esc(p[2]) + '">' + (done ? '&#10003; ' : nxt ? '&rarr; ' : '') + p[0] + ' <span class="tiny mut">' + esc(p[2]) + '</span></span>'; }).join('');
}
function packetState() { var total = PACKET.length, done = 0, gaps = []; PACKET.forEach(function (p) { if (S.packet[p[0]]) done++; else if (p[2]) gaps.push(p[1]); }); return { total: total, done: done, gaps: gaps }; }
function renderPacket() {
  var ps = packetState();
  $('#packet').innerHTML = PACKET.map(function (p) { var on = !!S.packet[p[0]]; return '<li class="item' + (on ? ' done' : '') + '"><input type="checkbox" data-pk="' + p[0] + '"' + (on ? ' checked' : '') + ' aria-label="' + esc(p[1]) + '"><span class="t">' + esc(p[1]) + '</span>' + (p[2] && !on ? '<span class="chip bad">common gap</span>' : '') + '</li>'; }).join('');
  var el = $('#packetScore'); el.textContent = ps.done + ' / ' + ps.total + ' ready'; el.className = 'chip ' + (ps.gaps.length ? 'bad' : 'ok');
}
$('#packet').addEventListener('change', function (e) { var k = e.target.getAttribute('data-pk'); if (!k) return; S.packet[k] = e.target.checked; save(); renderPacket(); buildBrief(); });
function packetText() { var L = ['PROMOTION PACKET CHECKLIST (SGT to SSG) | ' + dkey(), '']; PACKET.forEach(function (p) { L.push((S.packet[p[0]] ? '[x] ' : '[ ] ') + p[1] + (!S.packet[p[0]] && p[2] ? '  <-- COMMON GAP' : '')); }); L.push('', 'Planning aid only. Verify with S1/PAC and official guidance.'); return L.join('\n'); }
$('#packetCopy').addEventListener('click', function () { copyText(packetText(), 'Checklist copied'); });
$('#packetPrint').addEventListener('click', function () { document.body.classList.add('printing'); window.print(); setTimeout(function () { document.body.classList.remove('printing'); }, 500); });
$('#packetReset').addEventListener('click', function () { S.packet = {}; save(); renderPacket(); });

/* ---------- 3. mock board ---------- */
var bd = { q: null, t0: 0, tick: null, secs: 0, rate: { poise: 0, clarity: 0, reg: 0 }, running: false };
function fmtT(s) { return Math.floor(s / 60) + ':' + pad(s % 60); }
function initBoard() {
  $('#bdCat').innerHTML = '<option value="all">All categories</option>' + CATS.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('');
  var R = [['poise', 'Poise (bearing, voice, eye contact)'], ['clarity', 'Clarity (structure, concise)'], ['reg', 'Regulation citation / accuracy']];
  $('#bdRates').innerHTML = R.map(function (r) { return '<div><div class="small mut">' + r[1] + '</div><div class="rate" data-rate="' + r[0] + '">' + [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-v="' + n + '" aria-pressed="false" aria-label="' + r[1] + ' ' + n + '">' + n + '</button>'; }).join('') + '</div></div>'; }).join('');
}
function bdNext() {
  var cat = $('#bdCat').value, pool = QUESTIONS.filter(function (q) { return cat === 'all' || q[0] === cat; }), q;
  do { q = pool[Math.floor(Math.random() * pool.length)]; } while (pool.length > 1 && bd.q === q);
  bd.q = q; stopTimer(true); bd.secs = 0; bd.rate = { poise: 0, clarity: 0, reg: 0 };
  $('#bdQ').textContent = q[1]; $('#bdCatChip').textContent = q[0]; $('#bdTimer').textContent = '0:00'; $('#bdTimer').className = 'timer';
  $('#bdModel').hidden = true; $('#bdModel').innerHTML = '<b>Model talking points</b><ul>' + q[2].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
  $('#bdReveal').disabled = false; $('#bdSave').disabled = true; $('#bdMsg').textContent = ''; $('#bdStart').disabled = false; $('#bdStop').disabled = true;
  $$('#bdRates button').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
}
function tickTimer() { bd.secs = Math.round((Date.now() - bd.t0) / 1000); var t = $('#bdTimer'); t.textContent = fmtT(bd.secs); t.className = 'timer' + (bd.secs > 90 ? ' over' : bd.secs <= 60 ? ' good' : ''); }
function stopTimer(silent) { if (bd.tick) { clearInterval(bd.tick); bd.tick = null; } bd.running = false; if (!silent) { $('#bdStart').disabled = false; $('#bdStop').disabled = true; checkSave(); } }
$('#bdNext').addEventListener('click', bdNext);
$('#bdCat').addEventListener('change', bdNext);
$('#bdStart').addEventListener('click', function () { if (!bd.q) bdNext(); bd.t0 = Date.now(); bd.running = true; bd.tick = setInterval(tickTimer, 250); tickTimer(); $('#bdStart').disabled = true; $('#bdStop').disabled = false; });
$('#bdStop').addEventListener('click', function () { tickTimer(); stopTimer(); });
$('#bdReveal').addEventListener('click', function () { $('#bdModel').hidden = !$('#bdModel').hidden; });
$('#bdRates').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var k = b.parentNode.getAttribute('data-rate'); bd.rate[k] = +b.getAttribute('data-v'); $$('button', b.parentNode).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); checkSave(); });
function checkSave() { $('#bdSave').disabled = !(bd.q && bd.rate.poise && bd.rate.clarity && bd.rate.reg); }
$('#bdSave').addEventListener('click', function () {
  S.board.log.unshift({ c: bd.q[0], q: bd.q[1], s: bd.secs, p: bd.rate.poise, cl: bd.rate.clarity, r: bd.rate.reg, d: dkey() }); S.board.log = S.board.log.slice(0, 200); save();
  $('#bdMsg').textContent = 'Saved. Press Next question.'; $('#bdSave').disabled = true; renderBoard(); buildBrief(); renderPacketBoardHint();
});
function renderPacketBoardHint() { if (S.board.log.length >= 20 && !S.packet.board) { S.packet.board = true; save(); renderPacket(); } }
$('#bdClear').addEventListener('click', function () { if (confirm('Clear all mock board history?')) { S.board.log = []; save(); renderBoard(); } });
function renderBoard() {
  var L = S.board.log, last = L.slice(0, 20); function avg(a, f) { return a.length ? a.reduce(function (s, x) { return s + f(x); }, 0) / a.length : 0; }
  var score = last.length ? Math.round(avg(last, function (x) { return (x.p + x.cl + x.r) / 15; }) * 100) : null;
  $('#bdScore').textContent = score === null ? '--' : score + '%'; $('#bdCount').textContent = L.length; $('#bdAvgTime').textContent = L.length ? fmtT(Math.round(avg(L, function (x) { return x.s; }))) : '--';
  $('#bdTable').innerHTML = CATS.map(function (c) { var a = L.filter(function (x) { return x.c === c; }); return '<tr><td>' + esc(c) + '</td><td>' + a.length + '</td><td>' + (a.length ? avg(a, function (x) { return x.p; }).toFixed(1) : '--') + '</td><td>' + (a.length ? avg(a, function (x) { return x.cl; }).toFixed(1) : '--') + '</td><td>' + (a.length ? avg(a, function (x) { return x.r; }).toFixed(1) : '--') + '</td></tr>'; }).join('');
  $('#bdSpark').innerHTML = L.slice(0, 20).reverse().map(function (x) { var v = Math.round((x.p + x.cl + x.r) / 15 * 100); return '<i style="height:' + v + '%" title="' + v + '%"></i>'; }).join('') || '<span class="small mut">Answer a few questions to see your trend.</span>';
}

/* ---------- 4. bullets ---------- */
var FILLER = ['helped', 'assisted', 'responsible for', 'participated', 'worked on', 'tried', 'attended', 'very', 'really', 'stuff', 'things', 'great', 'good', 'hard worker', 'team player', 'went above and beyond', 'always', 'various', 'several', 'numerous', 'many', 'multiple', 'a lot', 'etc'];
var BRAG = ['best', '#1', 'number one', 'outstanding', 'exceptional', 'flawless', 'unmatched', 'perfect', 'never', 'every', 'all of', '100%', 'top '];
var STRONG = /^(led|ran|built|drove|taught|trained|coached|mentored|managed|saved|cut|reduced|rebuilt|created|developed|designed|executed|planned|organized|directed|improved|raised|earned|won|fixed|repaired|inspected|certified|qualified|operated|supervised|authored|streamlined|secured|identified|corrected|achieved|completed|delivered|launched|spearheaded|coordinated|prepared|validated|maintained|processed|resolved|established|implemented|increased|accelerated|trimmed|revamped|overhauled|set|met|exceeded|chaired|briefed|[a-z]+ed)\b/i;
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function trimEnd(s) { return s.trim().replace(/[.;,\s]+$/, ''); }
function initBullets() { setBulletCats(); }
function setBulletCats() { var t = $('#bType').value; $('#bCat').innerHTML = (t === 'ncoer' ? NC_CATS : AW_CATS).map(function (c) { return '<option>' + esc(c) + '</option>'; }).join(''); }
$('#bType').addEventListener('change', setBulletCats);
var lastBullet = '';
function gen() {
  var A = trimEnd($('#bAction').value), I = trimEnd($('#bImpact').value), R = trimEnd($('#bResult').value), type = $('#bType').value, cat = $('#bCat').value;
  if (!A || !I || !R) { $('#bOut').textContent = 'Please complete Action, Measurable Impact, and Result.'; $('#bFlags').innerHTML = ''; lastBullet = ''; return; }
  var out;
  if (type === 'ncoer') out = cap(A) + '; ' + I + '; ' + R;
  else { var verb = type === 'aam' ? 'achievement' : 'service', nm = type === 'aam' ? 'Army Achievement Medal' : 'Army Commendation Medal'; out = 'SGT [FULL NAME] distinguished [himself/herself] by meritorious ' + verb + ' while serving as [DUTY POSITION], [UNIT], during the period [DATES] (' + cat.toLowerCase() + '). ' + cap(A) + '. ' + cap(I) + ', ' + 'resulting in ' + R.charAt(0).toLowerCase() + R.slice(1) + '. SGT [LAST NAME]\'s performance of duty reflects credit upon [himself/herself], [UNIT], and the United States Army. (Format for the ' + nm + ' per AR 600-8-22; confirm with your S1.)'; }
  var flags = [], low = out.toLowerCase();
  FILLER.forEach(function (w) { var re = new RegExp('(^|[^a-z])' + w.replace(/[#.]/g, '\\$&') + '([^a-z]|$)', 'i'); if (re.test(low)) flags.push(['bad', 'Filler / vague: "' + w + '". Replace with a specific number or action.', w]); });
  BRAG.forEach(function (w) { var re2 = new RegExp('(^|[^a-z])' + w.trim().replace(/[#.%]/g, '\\$&') + '([^a-z]|$)', 'i'); if (re2.test(low)) flags.push(['warn', 'Unverified-claim risk: "' + w.trim() + '". Keep only if you can prove it with a record, score, or document.', w.trim()]); });
  if (!/\d/.test(I)) flags.push(['bad', 'Impact has no number. Add a quantity: %, hours, dollars, people, items, days.', null]);
  if (!STRONG.test(A)) flags.push(['warn', 'Start the Action with a strong past-tense verb (Led, Built, Cut, Trained).', null]);
  if (/(^|\s)(i|my|me)(\s|$)/i.test(A + ' ' + I + ' ' + R)) flags.push(['warn', 'Avoid first person; write it as the rater would.', null]);
  if (type === 'ncoer' && out.length > 220) flags.push(['warn', 'Long for one bullet (' + out.length + ' characters). Tighten so it reads in one or two lines.', null]);
  var html = esc(out); flags.forEach(function (f) { if (f[2]) html = html.replace(new RegExp('(' + f[2].replace(/[#.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark class="flag">$1</mark>'); });
  $('#bOut').innerHTML = html; lastBullet = out;
  var verified = $('#bVerify').checked;
  $('#bFlags').innerHTML = (flags.length ? flags.map(function (f) { return '<div class="note ' + f[0] + '" style="margin-top:6px">' + esc(f[1]) + '</div>'; }).join('') : '<div class="note ok">Honesty check passed: no filler found, impact is quantified.</div>') + (verified ? '' : '<div class="note warn" style="margin-top:6px">Check "I can verify every fact" before saving.</div>');
  return flags;
}
$('#bGen').addEventListener('click', gen);
$('#bVerify').addEventListener('change', function () { if (lastBullet) gen(); });
$('#bCopy').addEventListener('click', function () { if (!lastBullet) { toast('Generate a bullet first'); return; } copyText(lastBullet, 'Bullet copied'); });
$('#bSave').addEventListener('click', function () {
  if (!lastBullet) { toast('Generate a bullet first'); return; }
  if (!$('#bVerify').checked) { toast('Confirm you can verify every fact first'); return; }
  S.bullets.unshift({ id: uid(), type: $('#bType').value, cat: $('#bCat').value, text: lastBullet, d: dkey() }); S.bullets = S.bullets.slice(0, 100); save(); renderLib(); toast('Saved to your library');
});
function renderLib() {
  $('#libCount').textContent = S.bullets.length + ' saved';
  $('#lib').innerHTML = S.bullets.length ? S.bullets.map(function (b) { return '<li class="item" style="align-items:flex-start;flex-wrap:wrap"><div class="t"><span class="chip teal">' + esc(b.type.toUpperCase()) + '</span> <span class="tiny mut">' + esc(b.cat) + ' &middot; ' + b.d + '</span><div style="margin-top:4px">' + esc(b.text) + '</div></div><div class="row"><button class="btn sm" data-lcp="' + b.id + '" type="button">Copy</button><button class="btn sm" data-ldel="' + b.id + '" type="button" aria-label="Delete bullet">&times;</button></div></li>'; }).join('') : '<li class="mut small">No saved bullets yet.</li>';
}
$('#lib').addEventListener('click', function (e) {
  var c = e.target.closest('[data-lcp]'), d = e.target.closest('[data-ldel]');
  if (c) { var b = S.bullets.filter(function (x) { return x.id === c.getAttribute('data-lcp'); })[0]; if (b) copyText(b.text, 'Copied'); }
  if (d) { S.bullets = S.bullets.filter(function (x) { return x.id !== d.getAttribute('data-ldel'); }); save(); renderLib(); }
});

/* ---------- 5. education / career ---------- */
function renderEdu() {
  var e = S.edu, base = +S.ppw.hours || 0, add = (e.clep + e.dsst) * 3 + (+e.jst || 0) + e.taCourses * 3 * e.terms * e.years;
  add = Math.round(add);
  var cur = ppwCalc(S), sim = JSON.parse(JSON.stringify(S)); sim.ppw.hours = base + add; if (e.degree) sim.ppw.degree = true;
  var after = ppwCalc(sim), gain = after.civ - cur.civ;
  $('#eduBase').textContent = base; $('#eduAdd').textContent = add; $('#eduPts').textContent = '+' + gain;
  var annualHrs = e.taCourses * 3 * e.terms, annualCost = annualHrs * e.taRate, covered = Math.min(annualCost, e.taCap), oop = Math.max(0, annualCost - covered);
  var cut = +S.ppw.cutoff || 0, tot = after.total;
  $('#eduOut').innerHTML = '<div class="kpi"><b>' + tot + '</b><span>projected PPW total (was ' + cur.total + ')</span></div>' +
    '<div class="kpi"><b>' + (cut ? (tot - cut >= 0 ? '+' : '') + (tot - cut) : '--') + '</b><span>' + (cut ? 'vs. cutoff ' + cut : 'set a cutoff on E-5 to E-6 tab') + '</span></div>' +
    '<div class="kpi"><b>$' + oop.toLocaleString() + '</b><span>est. out-of-pocket per FY (TA covers $' + covered.toLocaleString() + ' of $' + annualCost.toLocaleString() + ')</span></div>' +
    '<div class="kpi"><b>' + (after.civ >= 160 ? 'Maxed' : (160 - after.civ)) + '</b><span>civilian-education headroom after plan</span></div>';
}
function renderRanks() {
  $('#rankMap').innerHTML = RANKS.map(function (r) { var cls = r[0] === 'E-5' ? 'cur' : r[0] === 'E-6' ? 'next' : ''; return '<button type="button" class="rank ' + cls + (S.rankSel === r[0] ? ' sel' : '') + '" data-rk="' + r[0] + '"><b>' + r[0] + (cls === 'cur' ? ' (you)' : cls === 'next' ? ' (target)' : '') + '</b>' + esc(r[1]) + '</button>'; }).join('');
  var r = RANKS.filter(function (x) { return x[0] === S.rankSel; })[0] || RANKS[5]; $('#rankInfo').innerHTML = '<b>' + r[0] + ' ' + esc(r[1]) + '.</b> ' + esc(r[2]);
}
$('#rankMap').addEventListener('click', function (e) { var b = e.target.closest('[data-rk]'); if (!b) return; S.rankSel = b.getAttribute('data-rk'); save(); renderRanks(); });
function renderOfficer() {
  $('#offTabs').innerHTML = Object.keys(OFFICER).map(function (k) { return '<button type="button" class="btn sm' + (S.officer.tab === k ? ' gold' : '') + '" data-ot="' + k + '">' + esc(OFFICER[k][0].split(' (')[0]) + '</button>'; }).join('');
  var o = OFFICER[S.officer.tab], done = o[2].filter(function (i) { return S.officer.checks[i[0]]; }).length;
  $('#offBody').innerHTML = '<h3>' + esc(o[0]) + '</h3><p class="small mut">' + esc(o[1]) + '</p><div class="bar" aria-hidden="true"><i style="width:' + Math.round(done / o[2].length * 100) + '%"></i></div><ul class="list" style="margin-top:10px">' + o[2].map(function (i) { var on = !!S.officer.checks[i[0]]; return '<li class="item' + (on ? ' done' : '') + '"><input type="checkbox" data-oc="' + i[0] + '"' + (on ? ' checked' : '') + ' aria-label="' + esc(i[1]) + '"><span class="t">' + esc(i[1]) + '</span></li>'; }).join('') + '</ul><div class="note" style="margin-top:10px"><b>Ethics gate:</b> Could you truthfully attest to every item in your packet? Would you be comfortable if your commander read every line? If not, fix it before you submit. Simulate it: write your leadership essay, a 60-second speech about why you want to commission, and ask a senior NCO or officer for a letter of recommendation (give them your bullets and 30 days).</div>';
}
$('#offTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-ot]'); if (!b) return; S.officer.tab = b.getAttribute('data-ot'); save(); renderOfficer(); });
$('#offBody').addEventListener('change', function (e) { var k = e.target.getAttribute('data-oc'); if (!k) return; S.officer.checks[k] = e.target.checked; save(); renderOfficer(); });

/* ---------- 6. readiness ---------- */
var ciTempo = $('#ciTempo'), ciMood = $('#ciMood');
function ciLbl() { $('#ciTempoV').textContent = ciTempo.value; $('#ciMoodV').textContent = ciMood.value; }
ciTempo.addEventListener('input', ciLbl); ciMood.addEventListener('input', ciLbl);
$('#ciSave').addEventListener('click', function () {
  var e = { id: uid(), date: dkey(), tempo: +ciTempo.value, mood: +ciMood.value, mentor: $('#ciMentor').value, wins: $('#ciWins').value.trim(), ask: $('#ciAsk').value.trim() };
  S.checkins = S.checkins.filter(function (x) { return x.date !== e.date; }); S.checkins.unshift(e); S.checkins = S.checkins.slice(0, 60); save();
  $('#ciMsg').textContent = 'Saved on this device.'; renderCheckins(); buildBrief();
  var low = S.checkins.slice(0, 3).length === 3 && S.checkins.slice(0, 3).every(function (x) { return x.mood <= 2; });
  var n = $('#ciNudge'); n.hidden = !(e.mood <= 2 || low); n.className = 'note bad'; n.innerHTML = '<b>Low mood logged.</b> Reaching out is a strength. Talk to a trusted battle buddy, your chaplain, or dial 988 then press 1 (or text 838255). Military OneSource: 800-342-9647.';
});
function renderCheckins() {
  var L = S.checkins; $('#ciSpark').innerHTML = L.slice(0, 14).reverse().map(function (x) { return '<i style="height:' + (x.mood * 20) + '%" title="' + x.date + ': mood ' + x.mood + '"></i>'; }).join('') || '<span class="small mut">No check-ins yet.</span>';
  $('#ciList').innerHTML = L.slice(0, 7).map(function (x) { return '<li class="item" style="align-items:flex-start;flex-direction:column"><div class="row"><b>' + x.date + '</b><span class="chip">Tempo ' + x.tempo + '/5</span><span class="chip">Mood ' + x.mood + '/5</span><span class="chip">' + esc(x.mentor) + '</span></div>' + (x.wins ? '<div class="small"><b>Wins:</b> ' + esc(x.wins) + '</div>' : '') + (x.ask ? '<div class="small"><b>Stressor / ask:</b> ' + esc(x.ask) + '</div>' : '') + '</li>'; }).join('');
  var t = L.filter(function (x) { return x.date === dkey(); })[0]; if (t) { ciTempo.value = t.tempo; ciMood.value = t.mood; $('#ciMentor').value = t.mentor; if (!$('#ciWins').value) $('#ciWins').value = t.wins; if (!$('#ciAsk').value) $('#ciAsk').value = t.ask; } ciLbl();
}
$('#ciClear').addEventListener('click', function () { if (confirm('Delete all check-ins?')) { S.checkins = []; save(); $('#ciWins').value = ''; $('#ciAsk').value = ''; renderCheckins(); } });

/* ---------- render orchestration ---------- */
function renderDerived() { renderProfile(); renderPPW(); renderEdu(); buildBrief(); }
function renderAll() { syncInputs(); renderMission(); renderProfile(); renderAwards(); renderPPW(); renderBoard(); renderLib(); renderEdu(); renderRanks(); renderOfficer(); renderCheckins(); }

/* ---------- boot ---------- */
load(); applyTheme(); applyBanner(); initBoard(); initBullets(); renderAwards();
renderAll(); syncInputs();
var h = (location.hash || '').slice(1); if (TABS.indexOf(h) >= 0) showTab(h, false); else showTab('mission', false);
window.addEventListener('pagehide', function () { if (bd.running) stopTimer(true); });
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) { navigator.serviceWorker.register('sw.js').catch(function () {}); }
window.__mil = { buildICS: buildICS, ppw: function () { return ppwCalc(S); }, aft: aftPoints };
})();
