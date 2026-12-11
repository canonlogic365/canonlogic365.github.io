/* Canon MIL-DECODER v3.1: zero-build, offline-first, local-only. */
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
    v: 4, theme: 'dark', bannerCompact: false, bannerGone: false,
    profile: { name: '', mos: '88M', dor: monthsAgoISO(18), pebd: monthsAgoISO(66), board: '', briefTime: '06:30', blc: true, alc: false, edited: false },
    day: dkey(), week: weekKey(),
    items: [
      { id: 'r1', cat: 'ready', t: 'Check the Training Tracker for anything Due Soon', due: '', st: 'open', rolled: 0 },
      { id: 'r2', cat: 'ready', t: 'Uniform, ID card, and gear ready for tomorrow', due: '', st: 'open', rolled: 0 },
      { id: 'r3', cat: 'ready', t: 'PT, nutrition, and sleep plan set (H2F)', due: '', st: 'open', rolled: 0 },
      { id: 'r4', cat: 'ready', t: 'Personal appointments and finances checked', due: '', st: 'open', rolled: 0 }
    ],
    days: {}, reflDraft: '',
    memo: { org: '', addr1: '', addr2: '', sym: '', date: '', forWho: 'RECORD', thru: '', subj: '', body: '', poc: '', name: '', rank: 'SGT, USA', title: '', encl: '' },
    memos: [], tpl: {}, checks: {}, cites: [], counsel: { cur: {}, saved: [] }, drills: {}, training: defTraining(), trainWin: 30,
    ppw: { wlevel: 0, aft: 400, aftPass: true, honor: 0, weeks: 0, dl: 0, hours: 0, degree: false, credMos: 0, credPd: 0, credPers: 0, dlpt: false, cutoff: 0, awards: {} },
    packet: {}, board: { log: [] }, bullets: [],
    edu: { clep: 0, dsst: 0, jst: 0, taCourses: 1, terms: 3, years: 1, taRate: 250, taCap: 4500, degree: false },
    officer: { tab: 'ocs', checks: {} }, rankSel: 'E-6', checkins: [], amedd: amDefaults()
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
  if (S.top3 && !S.migrated3) { S.top3.forEach(function (x) { if (x && x.t) S.items.push({ id: uid(), cat: 'top', t: x.t, due: '', st: 'open', rolled: 0 }); }); S.migrated3 = true; }
  if (!Array.isArray(S.training) || !S.training.length) S.training = defTraining();
  S.day = dkey(); S.week = weekKey();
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
var TABS = ['home', 'admin', 'regs', 'promo', 'lead', 'perf', 'train', 'amedd', 'ready'];
function showTab(id, push) {
  TABS.forEach(function (t) {
    var on = t === id, b = $('#t-' + t), s = $('#tab-' + t);
    b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1;
    s.classList.toggle('on', on); s.hidden = !on;
  });
  if (push !== false) { try { history.replaceState(null, '', '#' + id); } catch (e) {} }
  window.scrollTo(0, 0); renderDerived(); if (id === 'amedd') renderAmedd();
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

/* ---------- shared brief / calendar helpers ---------- */
function boardDays() { var b = parseISO(S.profile.board); if (!b) return null; var t = new Date(); t = new Date(t.getFullYear(), t.getMonth(), t.getDate()); return Math.round((b - t) / 86400000); }
function nextMilestone() {
  var a = tis(), g = tig(); if (a === null || g === null) return 'Set your dates in the profile.';
  var Z = [['secondary zone', 46, 6], ['primary zone', 70, 16]];
  for (var i = 0; i < Z.length; i++) { var need = Math.max(Z[i][1] - a, Z[i][2] - g, 0); if (need > 0) return 'In ' + need + ' mo you reach SSG ' + Z[i][0] + ' (' + Z[i][1] + ' TIS / ' + Z[i][2] + ' TIG).'; }
  return 'You meet the SSG primary-zone time requirements. Stay recommended and keep points climbing.';
}
function copyText(txt, ok) {
  function fb() { var ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast(ok || 'Copied'); } catch (e) { toast('Copy failed'); } ta.remove(); }
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(function () { toast(ok || 'Copied'); }, fb); else fb();
}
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
/* ---------- 7. Training & Certification Tracker ---------- */
function defTraining() {
  return [['OPSEC Level I', 'Security'], ['Cyber Awareness Challenge', 'Security'], ['SHARP training', 'Mandatory'], ['Equal Opportunity training', 'Mandatory'], ['Suicide prevention training', 'Mandatory'],
    ['Weapon qualification (primary weapon)', 'Readiness'], ['Army Fitness Test (record)', 'Readiness'], ['Body composition', 'Readiness'],
    ['Military driver license / operator qualification (88M)', '88M / Licensing'], ['Additional vehicle qualifications', '88M / Licensing'], ['Combat Lifesaver (CLS)', 'Skills'], ['Annual medical / dental readiness', 'Readiness']]
    .map(function (x) { return { id: uid(), n: x[0], c: x[1], done: '', exp: '', mo: 0 }; });
}
function trExp(t) { if (t.exp) return t.exp; if (t.done && +t.mo > 0) return dkey(addMonths(parseISO(t.done), +t.mo)); return ''; }
function trStatus(t) {
  var e = trExp(t); if (!e) return ['none', 'Not set'];
  var n = daysTo(e); if (n < 0) return ['over', 'Overdue']; if (n <= (+S.trainWin || 30)) return ['soon', 'Due Soon']; return ['cur', 'Current'];
}
function trainCounts() { var r = { over: 0, soon: 0, cur: 0, none: 0 }; S.training.forEach(function (t) { r[trStatus(t)[0]]++; }); return r; }
function trainSummaryLine() { var c = trainCounts(); if (!c.over && !c.soon) return ''; return '<p class="small"><span class="chip bad">' + c.over + ' overdue</span> <span class="chip gold">' + c.soon + ' due soon</span> <span class="mut">from your Training Tracker</span></p>'; }
function renderTraining() {
  var c = trainCounts();
  $('#trKpi').innerHTML = '<div class="kpi"><b class="st-over">' + c.over + '</b><span>Overdue</span></div><div class="kpi"><b class="st-soon">' + c.soon + '</b><span>Due Soon (' + (+S.trainWin || 30) + ' days)</span></div><div class="kpi"><b class="st-cur">' + c.cur + '</b><span>Current</span></div><div class="kpi"><b>' + c.none + '</b><span>No dates yet</span></div>';
  var order = { over: 0, soon: 1, none: 2, cur: 3 };
  var L = S.training.slice().sort(function (a, b) { return order[trStatus(a)[0]] - order[trStatus(b)[0]]; });
  $('#trList').innerHTML = L.map(function (t) {
    var s = trStatus(t), e = trExp(t);
    return '<div class="tr" data-tid="' + t.id + '"><div class="row sb"><b class="t">' + esc(t.n) + ' <span class="tiny mut">' + esc(t.c) + '</span></b><span class="badge st-' + s[0] + '">' + s[1] + (e ? ' &middot; ' + e : '') + '</span></div>' +
      '<div class="grid g3 trf"><label class="f">Completed<input type="date" data-tf="done" value="' + esc(t.done) + '"></label><label class="f">Expires / renew by<input type="date" data-tf="exp" value="' + esc(t.exp) + '"></label><label class="f">Or renew every (months, your requirement)<input type="number" min="0" max="120" inputmode="numeric" data-tf="mo" value="' + (+t.mo || '') + '" placeholder="e.g. 12"></label></div>' +
      '<div class="row" style="justify-content:flex-end"><button class="btn sm" type="button" data-tadd="' + t.id + '">Add to Daily Hub</button><button class="btn sm danger" type="button" data-tdel="' + t.id + '" aria-label="Remove ' + esc(t.n) + '">Remove</button></div></div>';
  }).join('') || '<p class="small mut">No items. Add one below.</p>';
}
$('#trList').addEventListener('change', function (e) {
  var f = e.target.getAttribute('data-tf'), row = e.target.closest('[data-tid]'); if (!f || !row) return;
  S.training.forEach(function (t) { if (t.id === row.getAttribute('data-tid')) t[f] = f === 'mo' ? (+e.target.value || 0) : e.target.value; });
  save(); renderTraining(); renderQueues(); buildBrief();
});
$('#trList').addEventListener('click', function (e) {
  var d = e.target.closest('[data-tdel]'), a = e.target.closest('[data-tadd]');
  if (d) { if (!confirm('Remove this item from your tracker?')) return; S.training = S.training.filter(function (t) { return t.id !== d.getAttribute('data-tdel'); }); save(); renderTraining(); renderQueues(); }
  if (a) { var t = S.training.filter(function (x) { return x.id === a.getAttribute('data-tadd'); })[0]; if (t) { S.items.push({ id: uid(), cat: 'train', t: 'Complete or renew: ' + t.n, due: trExp(t), st: 'open', rolled: 0, added: dkey() }); save(); renderQueues(); buildBrief(); toast('Added to Training & PD Objectives'); } }
});
$('#trAddForm').addEventListener('submit', function (e) { e.preventDefault(); var n = $('#trName').value.trim(); if (!n) return; S.training.push({ id: uid(), n: n, c: $('#trCat').value, done: '', exp: '', mo: 0 }); $('#trName').value = ''; save(); renderTraining(); toast('Added'); });
$('#trWin').addEventListener('change', function () { S.trainWin = clamp(+$('#trWin').value || 30, 1, 180); save(); renderTraining(); renderQueues(); buildBrief(); });
$('#trIcs').addEventListener('click', function () {
  var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''), ev = [];
  S.training.forEach(function (t) { var e = trExp(t); if (!e) return; var d = e.replace(/-/g, ''); var dd = parseISO(e); dd.setDate(dd.getDate() + 1); var end = dkey(dd).replace(/-/g, '');
    ev.push('BEGIN:VEVENT', 'UID:tr-' + t.id + '@canon-mil-decoder', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + end, 'SUMMARY:' + icsEsc('Expires: ' + t.n), 'DESCRIPTION:' + icsEsc('Personal tracker reminder. Verify status in DTMS / ATIS / IPPS-A.'), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(t.n + ' expires in ' + (+S.trainWin || 30) + ' days'), 'TRIGGER:-P' + (+S.trainWin || 30) + 'D', 'END:VALARM', 'END:VEVENT'); });
  if (!ev.length) { toast('Add expiration dates first'); return; }
  var txt = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Canon Logic//MIL-DECODER//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'].concat(ev).concat(['END:VCALENDAR']).map(icsFold).join('\r\n') + '\r\n';
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/calendar;charset=utf-8' })); a.download = 'training-expirations.ics'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500); toast('Expiration reminders downloaded');
});
$('#trReset').addEventListener('click', function () { if (confirm('Restore the default training list? Your dates on removed items will be lost.')) { S.training = defTraining(); save(); renderTraining(); renderQueues(); } });

/* ---------- trust labels ---------- */
var LBL = { v: ['lbl-v', 'Verified Regulation'], ai: ['lbl-ai', 'AI Recommendation'], pw: ['lbl-pw', 'Proposed Workflow'], nlc: ['lbl-nlc', 'Needs Leadership Confirmation'] };
function tag(k) { var l = LBL[k]; return '<span class="lbl ' + l[0] + '">' + l[1] + '</span>'; }
function fillTags() { $$('[data-tags]').forEach(function (el) { el.innerHTML = el.getAttribute('data-tags').split(' ').map(tag).join(''); }); }

/* ---------- 1. Daily Mission & Accountability Hub ---------- */
var QCATS = [
  ['top', 'Top 3 Daily Priorities', 'What must get done today? Keep it to three.', 'pw'],
  ['admin', 'Outstanding Admin Actions &amp; Suspenses', 'Admin actions and personal deadlines. Add a suspense date.', 'pw'],
  ['train', 'Training &amp; PD Objectives', 'Training, study, licensing, and professional development goals.', 'pw'],
  ['clarify', 'Leadership Clarification &amp; Follow-up', 'Questions or items to confirm with your first-line leader.', 'nlc'],
  ['ready', 'Personal Readiness &amp; Accountability', 'Recurring personal reminders. These stay on the list each day.', 'ai']
];
function itemsOf(cat) { return S.items.filter(function (x) { return x.cat === cat; }); }
function todayDate() { var t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }
function daysTo(iso) { var d = parseISO(iso); if (!d) return null; return Math.round((d - todayDate()) / 86400000); }
function dueChip(iso) {
  var n = daysTo(iso); if (n === null) return '';
  var cls = n < 0 ? 'bad' : n <= 2 ? 'gold' : '', txt = n < 0 ? 'overdue ' + (-n) + ' d' : n === 0 ? 'due today' : 'due in ' + n + ' d';
  return '<span class="chip ' + cls + '">' + txt + '</span>';
}
function stChip(st) { return st === 'done' ? '<span class="chip ok">Completed</span>' : st === 'deferred' ? '<span class="chip gold">Deferred</span>' : ''; }
function renderQueues() {
  $('#todayLbl').textContent = new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  $('#queues').innerHTML = QCATS.map(function (c) {
    var list = itemsOf(c[0]).slice().sort(function (a, b) { return (a.due || '9999') < (b.due || '9999') ? -1 : 1; });
    var open = list.filter(function (x) { return x.st !== 'done'; }).length;
    var full = c[0] === 'top' && list.length >= 3;
    var extra = c[0] === 'train' ? trainSummaryLine() : '';
    return '<div class="card q" data-q="' + c[0] + '"><div class="row sb"><h3>' + c[1] + '</h3><span class="chip">' + open + ' open</span></div>' +
      '<div class="tags">' + tag(c[3]) + '</div><p class="tiny mut">' + c[2] + '</p>' + extra +
      '<ul class="list">' + (list.length ? list.map(function (x) {
        return '<li class="item' + (x.st === 'done' ? ' done' : '') + '"><input type="checkbox" data-qdone="' + x.id + '"' + (x.st === 'done' ? ' checked' : '') + ' aria-label="Mark complete: ' + esc(x.t) + '"><span class="t">' + esc(x.t) +
          (x.rolled ? ' <span class="chip teal" title="Rolled forward from a deferred day">rolled x' + x.rolled + '</span>' : '') + ' ' + dueChip(x.due) + ' ' + stChip(x.st) + '</span><button class="btn sm" type="button" data-qdel="' + x.id + '" aria-label="Remove item">&times;</button></li>';
      }).join('') : '<li class="small mut">Nothing here yet.</li>') + '</ul>' +
      (full ? '<p class="tiny mut" style="margin-top:8px">Top 3 is full. Finish, defer, or remove one to add another.</p>' :
        '<form class="row qadd" data-qadd="' + c[0] + '" style="margin-top:8px"><input type="text" maxlength="140" placeholder="Add item (no CUI, PII, or mission details)" aria-label="New item for ' + c[1].replace(/&amp;/g, 'and') + '" autocomplete="off" style="flex:2;min-width:150px">' +
        (c[0] === 'admin' || c[0] === 'train' || c[0] === 'clarify' ? '<input type="date" aria-label="Suspense or due date" style="flex:1;min-width:130px">' : '') + '<button class="btn gold sm" type="submit">Add</button></form>') + '</div>';
  }).join('');
  renderEOD(); renderWeekReview();
}
$('#queues').addEventListener('submit', function (e) {
  var f = e.target.closest('[data-qadd]'); if (!f) return; e.preventDefault();
  var t = f.querySelector('input[type=text]').value.trim(); if (!t) return;
  var d = f.querySelector('input[type=date]');
  S.items.push({ id: uid(), cat: f.getAttribute('data-qadd'), t: t, due: d ? d.value : '', st: 'open', rolled: 0, added: dkey() });
  save(); renderQueues(); buildBrief();
  var nf = $('[data-qadd="' + f.getAttribute('data-qadd') + '"] input[type=text]'); if (nf) nf.focus();
});
$('#queues').addEventListener('change', function (e) {
  var id = e.target.getAttribute('data-qdone'); if (!id) return;
  S.items.forEach(function (x) { if (x.id === id) x.st = e.target.checked ? 'done' : 'open'; }); save(); renderQueues(); buildBrief();
});
$('#queues').addEventListener('click', function (e) {
  var b = e.target.closest('[data-qdel]'); if (!b) return;
  S.items = S.items.filter(function (x) { return x.id !== b.getAttribute('data-qdel'); }); save(); renderQueues(); buildBrief();
});

/* end-of-day assessment */
function renderEOD() {
  var act = S.items.filter(function (x) { return x.cat !== 'ready'; });
  var closed = S.days[dkey()];
  $('#eodStatus').className = 'chip ' + (closed ? 'ok' : ''); $('#eodStatus').textContent = closed ? 'Closed out ' + closed.at : 'Not closed out';
  $('#eodList').innerHTML = act.length ? act.map(function (x) {
    var cat = QCATS.filter(function (c) { return c[0] === x.cat; })[0];
    return '<li class="item eod"><span class="t">' + esc(x.t) + ' <span class="tiny mut">' + cat[1].replace(/&amp;/g, '&amp;') + '</span></span><span class="seg" role="group" aria-label="Status for ' + esc(x.t) + '">' +
      [['done', 'Completed'], ['open', 'Outstanding'], ['deferred', 'Deferred']].map(function (s) { return '<button type="button" data-eod="' + x.id + '" data-st="' + s[0] + '" aria-pressed="' + (x.st === s[0]) + '">' + s[1] + '</button>'; }).join('') + '</span></li>';
  }).join('') : '<li class="small mut">Add items to the Morning Brief lists to assess them here.</li>';
  var c = act.filter(function (x) { return x.st === 'done'; }).length, o = act.filter(function (x) { return x.st === 'open'; }).length, d = act.filter(function (x) { return x.st === 'deferred'; }).length;
  $('#eodCounts').innerHTML = '<span class="chip ok">' + c + ' completed</span><span class="chip">' + o + ' outstanding</span><span class="chip gold">' + d + ' deferred</span>';
  if (document.activeElement !== $('#eodRefl')) $('#eodRefl').value = S.reflDraft || (closed ? closed.r : '');
}
$('#eodList').addEventListener('click', function (e) {
  var b = e.target.closest('[data-eod]'); if (!b) return;
  var id = b.getAttribute('data-eod'), st = b.getAttribute('data-st');
  S.items.forEach(function (x) { if (x.id === id) x.st = st; }); save(); renderQueues(); buildBrief();
});
$('#eodRefl').addEventListener('input', function () { S.reflDraft = $('#eodRefl').value; save(); });
$('#eodClose').addEventListener('click', function () {
  var act = S.items.filter(function (x) { return x.cat !== 'ready'; });
  var rec = { at: new Date().toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }), c: [], o: [], d: [], r: ($('#eodRefl').value || '').trim() };
  act.forEach(function (x) { (x.st === 'done' ? rec.c : x.st === 'deferred' ? rec.d : rec.o).push(x.t); });
  S.days[dkey()] = rec;
  S.items = S.items.filter(function (x) { return x.cat === 'ready' || x.st !== 'done'; });
  S.items.forEach(function (x) { if (x.cat === 'ready') x.st = 'open'; else if (x.st === 'deferred') { x.st = 'open'; x.rolled = (x.rolled || 0) + 1; } });
  var keys = Object.keys(S.days).sort(); while (keys.length > 120) delete S.days[keys.shift()];
  S.reflDraft = ''; save(); renderQueues(); buildBrief();
  toast('Day closed: ' + rec.c.length + ' done, ' + rec.d.length + ' deferred into tomorrow');
});
function weekDays() {
  var start = parseISO(weekKey()), out = [];
  for (var i = 0; i < 7; i++) { var d = new Date(start.getTime()); d.setDate(d.getDate() + i); var k = dkey(d); if (S.days[k]) out.push([k, S.days[k]]); }
  return out;
}
function renderWeekReview() {
  var W = weekDays(), c = 0, o = 0, d = 0;
  W.forEach(function (x) { c += x[1].c.length; o += x[1].o.length; d += x[1].d.length; });
  var tot = c + o + d, rate = tot ? Math.round(c / tot * 100) : null;
  var stuck = S.items.filter(function (x) { return (x.rolled || 0) >= 2; });
  $('#wkReview').innerHTML = '<div class="grid g3"><div class="kpi"><b>' + W.length + '</b><span>days closed out this week</span></div><div class="kpi"><b>' + c + '</b><span>items completed</span></div><div class="kpi"><b>' + (rate === null ? '--' : rate + '%') + '</b><span>completion rate (' + d + ' deferred)</span></div></div>' +
    (stuck.length ? '<div class="note warn" style="margin-top:10px"><b>Deferred 2+ times:</b> ' + stuck.map(function (x) { return esc(x.t); }).join('; ') + '. Decide, delegate, or ask your leader for clarification.</div>' : '') +
    '<ul class="list" style="margin-top:10px">' + (W.length ? W.map(function (x) { return '<li class="item"><span class="t"><b>' + x[0] + '</b> ' + x[1].c.length + ' done, ' + x[1].o.length + ' outstanding, ' + x[1].d.length + ' deferred' + (x[1].r ? '<br><span class="small mut">' + esc(x[1].r) + '</span>' : '') + '</span></li>'; }).join('') : '<li class="small mut">Close out a day to start the weekly rollup.</li>') + '</ul>';
}
function weekText() {
  var W = weekDays(), L = ['WEEKLY REVIEW | week of ' + weekKey(), ''];
  W.forEach(function (x) { L.push(x[0] + ': ' + x[1].c.length + ' completed, ' + x[1].o.length + ' outstanding, ' + x[1].d.length + ' deferred'); if (x[1].c.length) L.push('  Done: ' + x[1].c.join('; ')); if (x[1].r) L.push('  Reflection: ' + x[1].r); });
  var open = S.items.filter(function (x) { return x.cat !== 'ready'; });
  L.push('', 'CARRYING INTO NEXT WEEK:'); open.forEach(function (x) { L.push('- ' + x.t + (x.due ? ' (suspense ' + x.due + ')' : '') + (x.rolled ? ' [rolled x' + x.rolled + ']' : '')); });
  L.push('', 'Questions for my leader:'); itemsOf('clarify').forEach(function (x) { L.push('- ' + x.t); });
  return L.join('\n');
}
$('#wkCopy').addEventListener('click', function () { copyText(weekText(), 'Weekly review copied'); });

function buildBrief() {
  var pr = S.profile, t = new Date(), c = ppwCalc(S), L = [];
  L.push('MORNING BRIEF | ' + t.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }));
  L.push('SGT' + (pr.mos ? ' (' + pr.mos + ')' : '') + ' | TIG ' + tig() + ' mo | TIS ' + tis() + ' mo');
  QCATS.forEach(function (q) {
    var list = itemsOf(q[0]).filter(function (x) { return x.st !== 'done'; });
    L.push(''); L.push(q[1].replace(/&amp;/g, '&').toUpperCase() + ':');
    if (!list.length) L.push('- (none)');
    list.forEach(function (x, i) { L.push((q[0] === 'top' ? (i + 1) + '. ' : '- ') + x.t + (x.due ? ' (suspense ' + x.due + ')' : '') + (x.rolled ? ' [rolled]' : '')); });
    if (q[0] === 'train') { var ts = trainCounts(); if (ts.over || ts.soon) L.push('- Tracker: ' + ts.over + ' overdue, ' + ts.soon + ' due soon'); }
  });
  L.push('');
  L.push('PROMOTION: ~' + c.total + ' / 800 est. points' + (S.ppw.cutoff ? ' vs. cutoff ' + S.ppw.cutoff : ''));
  var d = boardDays(); if (d !== null) L.push('BOARD: ' + (d > 0 ? d + ' days out' : d === 0 ? 'TODAY' : 'date passed'));
  L.push('NEXT MILESTONE: ' + nextMilestone());
  L.push('');
  L.push('Tonight: run the End-of-Day Assessment (Completed / Outstanding / Deferred).');
  var el = $('#briefText'); if (el) el.value = L.join('\n');
}
$('#briefBuild').addEventListener('click', function () { buildBrief(); toast('Brief rebuilt'); });
$('#briefCopy').addEventListener('click', function () { buildBrief(); copyText($('#briefText').value, 'Brief copied'); });
function appURL() { return location.href.split('#')[0] + '#home'; }
function renderShortcut() { $('#scUrl').value = appURL(); }
$('#scCopy').addEventListener('click', function () { copyText(appURL(), 'App link copied'); });

/* ---------- 2. Military Administrative Assistant ---------- */
var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function memoDate(iso) { var d = parseISO(iso) || new Date(); return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }
function padTo(s, n) { while (s.length < n) s += ' '; return s; }
function memoParas(raw) {
  var out = [], n = 0, sub = 0, letters = 'abcdefghijklmnopqrstuvwxyz';
  String(raw || '').split(/\n/).forEach(function (line) {
    var l = line.trim(); if (!l) return;
    if (/^[-*]\s+/.test(l)) { if (!n) { n = 1; out.push('1. (Main paragraph)'); } out.push('    ' + letters[sub % 26] + '. ' + l.replace(/^[-*]\s+/, '')); sub++; }
    else { n++; sub = 0; out.push((out.length ? '\n' : '') + n + '. ' + l); }
  });
  return { text: out.join('\n'), n: n };
}
function buildMemo() {
  var m = S.memo, W = 66, L = [];
  function center(s) { var p = Math.max(0, Math.floor((W - s.length) / 2)); return padTo('', p) + s; }
  L.push(center('DEPARTMENT OF THE ARMY'));
  if (m.org) L.push(center(m.org.toUpperCase()));
  if (m.addr1) L.push(center(m.addr1.toUpperCase()));
  if (m.addr2) L.push(center(m.addr2.toUpperCase()));
  L.push('');
  var sym = m.sym || '[OFFICE SYMBOL]', dt = memoDate(m.date);
  L.push(padTo(sym, Math.max(sym.length + 2, W - dt.length)) + dt);
  L.push('');
  if (m.thru) { L.push('MEMORANDUM THRU ' + m.thru); L.push(''); }
  L.push(m.forWho && m.forWho.toUpperCase() !== 'RECORD' ? 'MEMORANDUM FOR ' + m.forWho : 'MEMORANDUM FOR RECORD');
  L.push('');
  L.push('SUBJECT: ' + (m.subj || '[Subject]'));
  L.push('');
  var p = memoParas(m.body), body = p.text || '1. [State the purpose and main point first.]', n = p.n || 1;
  L.push(body);
  if (m.poc) { L.push(''); L.push((n + 1) + '. The point of contact for this memorandum is the undersigned at ' + m.poc + '.'); }
  L.push(''); L.push(''); L.push(''); L.push('');
  var ind = padTo('', 33);
  L.push(ind + (m.name || '[FIRST M. LAST]').toUpperCase());
  L.push(ind + (m.rank || 'SGT, USA'));
  if (m.title) L.push(ind + m.title);
  var enc = String(m.encl || '').split(/\n/).map(function (x) { return x.trim(); }).filter(Boolean);
  if (enc.length) { L.push(''); L.push(enc.length > 1 ? enc.length + ' Encls' : 'Encl'); enc.forEach(function (e, i) { L.push(enc.length > 1 ? (i + 1) + '. ' + e : e); }); }
  return L.join('\n');
}
function renderMemo() { $('#memoOut').textContent = buildMemo(); }
$('#memoForm').addEventListener('input', function () { $$('#memoForm [data-m]').forEach(function (el) { S.memo[el.getAttribute('data-m')] = el.value; }); save(); renderMemo(); });
function syncMemo() { $$('#memoForm [data-m]').forEach(function (el) { var v = S.memo[el.getAttribute('data-m')]; el.value = v == null ? '' : v; }); renderMemo(); }
$('#memoCopy').addEventListener('click', function () { copyText(buildMemo(), 'Memo copied'); });
$('#memoPrint').addEventListener('click', function () { document.body.classList.add('printing'); window.print(); setTimeout(function () { document.body.classList.remove('printing'); }, 500); });
$('#memoSave').addEventListener('click', function () { S.memos.unshift({ id: uid(), d: dkey(), subj: S.memo.subj || '(no subject)', m: JSON.parse(JSON.stringify(S.memo)) }); S.memos = S.memos.slice(0, 30); save(); renderMemoDrafts(); toast('Draft saved on this device'); });
$('#memoClear').addEventListener('click', function () { var keep = { name: S.memo.name, rank: S.memo.rank, title: S.memo.title, org: S.memo.org, sym: S.memo.sym }; S.memo = merge(defaults().memo, keep); save(); syncMemo(); });
function renderMemoDrafts() {
  $('#memoDrafts').innerHTML = S.memos.length ? S.memos.map(function (x) { return '<li class="item"><span class="t">' + esc(x.subj) + ' <span class="tiny mut">' + x.d + '</span></span><button class="btn sm" type="button" data-mload="' + x.id + '">Load</button><button class="btn sm" type="button" data-mdel="' + x.id + '" aria-label="Delete draft">&times;</button></li>'; }).join('') : '<li class="small mut">No saved drafts.</li>';
}
$('#memoDrafts').addEventListener('click', function (e) {
  var l = e.target.closest('[data-mload]'), d = e.target.closest('[data-mdel]');
  if (l) { var x = S.memos.filter(function (m) { return m.id === l.getAttribute('data-mload'); })[0]; if (x) { S.memo = merge(defaults().memo, x.m); save(); syncMemo(); toast('Draft loaded'); } }
  if (d) { S.memos = S.memos.filter(function (m) { return m.id !== d.getAttribute('data-mdel'); }); save(); renderMemoDrafts(); }
});

var TEMPLATES = {
  ext: ['Suspense extension request', [['task', 'Task or action'], ['due', 'Current suspense'], ['newdue', 'Requested new suspense'], ['reason', 'Reason (non-sensitive)'], ['status', 'Current progress']],
    function (f) { return 'Sergeant/Sir/Ma\'am,\n\nI respectfully request an extension of the suspense for ' + f.task + ' from ' + f.due + ' to ' + f.newdue + '.\n\nCurrent status: ' + f.status + '.\nReason: ' + f.reason + '.\n\nIf approved, I will provide a progress update before the new suspense. If the extension cannot be approved, please advise which portion you need first and I will prioritize it.\n\nV/R,\nSGT [Last Name]'; }],
  status: ['Status update (BLUF)', [['task', 'Task or action'], ['pct', 'Percent complete'], ['done', 'What is complete'], ['next', 'Next steps'], ['need', 'What I need from leadership (or "nothing")'], ['eta', 'Expected completion']],
    function (f) { return 'BLUF: ' + f.task + ' is ' + f.pct + ' complete and on track for ' + f.eta + '.\n\nCompleted: ' + f.done + '.\nNext steps: ' + f.next + '.\nRequest: ' + f.need + '.\n\nI will send the next update by [date/time].\n\nV/R,\nSGT [Last Name]'; }],
  train: ['Training or school request', [['course', 'Course, class, or certification'], ['dates', 'Dates or class number'], ['why', 'How it supports the section or my development'], ['cover', 'Plan to cover my duties while away'], ['prereq', 'Prerequisites status']],
    function (f) { return 'Sergeant/Sir/Ma\'am,\n\nI request approval to attend ' + f.course + ' (' + f.dates + ').\n\nPurpose: ' + f.why + '.\nPrerequisites: ' + f.prereq + '.\nDuty coverage: ' + f.cover + '.\n\nI can provide the course details or a memorandum if needed. Thank you for considering this request.\n\nV/R,\nSGT [Last Name]'; }]
};
function renderTpl() {
  var k = $('#tplSel').value, t = TEMPLATES[k], vals = S.tpl[k] || {};
  $('#tplFields').innerHTML = t[1].map(function (f) { return '<label class="f">' + esc(f[1]) + '<input type="text" maxlength="160" data-tf="' + f[0] + '" value="' + esc(vals[f[0]] || '') + '" placeholder="[' + esc(f[1]) + ']"></label>'; }).join('');
  renderTplOut();
}
function tplText() { var k = $('#tplSel').value, t = TEMPLATES[k], vals = S.tpl[k] || {}, f = {}; t[1].forEach(function (x) { f[x[0]] = (vals[x[0]] || '').trim() || '[' + x[1] + ']'; }); return t[2](f); }
function renderTplOut() { $('#tplOut').textContent = tplText(); }
$('#tplSel').addEventListener('change', renderTpl);
$('#tplFields').addEventListener('input', function (e) { var k = $('#tplSel').value, f = e.target.getAttribute('data-tf'); if (!f) return; S.tpl[k] = S.tpl[k] || {}; S.tpl[k][f] = e.target.value; save(); renderTplOut(); });
$('#tplCopy').addEventListener('click', function () { copyText(tplText(), 'Template copied'); });

var CHECKS = {
  admin: ['Admin Action Prep', 'pw', [
    ['a1', 'Confirm the requirement, format, and suspense in writing with the person who assigned it', 'nlc'],
    ['a2', 'Identify the governing regulation or form and confirm it is current on the Army Publishing Directorate (APD)', 'pw'],
    ['a3', 'Gather supporting documents (keep sensitive personnel data on official systems, not here)', 'pw'],
    ['a4', 'Draft the action; for memorandums use the AR 25-50 Memo Builder above', 'pw'],
    ['a5', 'Self-check: spelling, dates, signature block, enclosures, page numbers', 'pw'],
    ['a6', 'Peer or first-line leader review before routing', 'nlc'],
    ['a7', 'Route through the correct channel and note the date submitted', 'pw'],
    ['a8', 'Add a follow-up item to the Daily Hub suspense list', 'pw'],
    ['a9', 'Keep a personal copy of what you are authorized to keep; file the official copy as directed', 'nlc']]],
  leli: ['LELI Packet Prep (framework)', 'nlc', [
    ['l1', 'Confirm with leadership exactly what the LELI packet must contain, who approves it, and the suspense', 'nlc'],
    ['l2', 'Get the current official checklist or memo of instruction from your leadership or S1', 'nlc'],
    ['l3', 'List every required form and verify each is the current version on APD', 'pw'],
    ['l4', 'Gather supporting documents and records (on official systems only)', 'pw'],
    ['l5', 'Draft any required memorandum with the AR 25-50 Memo Builder', 'pw'],
    ['l6', 'Complete a line-by-line accuracy review against the official checklist', 'pw'],
    ['l7', 'First-line leader review and corrections', 'nlc'],
    ['l8', 'Submit through the chain of command; record the date and expected response', 'pw'],
    ['l9', 'Set a follow-up reminder in the Daily Hub', 'pw']]]
};
function renderChecks() {
  $('#checklists').innerHTML = Object.keys(CHECKS).map(function (k) {
    var c = CHECKS[k], done = c[2].filter(function (i) { return S.checks[i[0]]; }).length;
    return '<div class="card"><div class="row sb"><h3>' + c[0] + '</h3><span class="chip ' + (done === c[2].length ? 'ok' : '') + '">' + done + ' / ' + c[2].length + '</span></div><div class="tags">' + tag(c[1]) + (k === 'leli' ? tag('pw') : tag('nlc')) + '</div>' +
      (k === 'leli' ? '<div class="note warn" style="margin:8px 0">Conditional hold: the specific contents of this packet depend on your leadership. These are adaptable prep steps until confirmed.</div>' : '') +
      '<div class="bar" aria-hidden="true" style="margin:8px 0"><i style="width:' + Math.round(done / c[2].length * 100) + '%"></i></div><ul class="list">' + c[2].map(function (i) { var on = !!S.checks[i[0]]; return '<li class="item' + (on ? ' done' : '') + '"><input type="checkbox" data-ck="' + i[0] + '"' + (on ? ' checked' : '') + ' aria-label="' + esc(i[1]) + '"><span class="t">' + esc(i[1]) + (i[2] === 'nlc' ? ' <span class="lbl lbl-nlc sm">Confirm</span>' : '') + '</span></li>'; }).join('') + '</ul>' +
      '<div class="row" style="margin-top:8px"><button class="btn sm" type="button" data-ckcopy="' + k + '">Copy</button><button class="btn sm" type="button" data-ckreset="' + k + '">Uncheck all</button></div></div>';
  }).join('');
}
$('#checklists').addEventListener('change', function (e) { var k = e.target.getAttribute('data-ck'); if (!k) return; S.checks[k] = e.target.checked; save(); renderChecks(); });
$('#checklists').addEventListener('click', function (e) {
  var c = e.target.closest('[data-ckcopy]'), r = e.target.closest('[data-ckreset]');
  if (c) { var x = CHECKS[c.getAttribute('data-ckcopy')]; copyText([x[0].toUpperCase() + ' | ' + dkey(), ''].concat(x[2].map(function (i) { return (S.checks[i[0]] ? '[x] ' : '[ ] ') + i[1]; })).concat(['', 'Planning aid only. Confirm requirements with leadership.']).join('\n'), 'Checklist copied'); }
  if (r) { CHECKS[r.getAttribute('data-ckreset')][2].forEach(function (i) { delete S.checks[i[0]]; }); save(); renderChecks(); }
});

/* ---------- 3. Regulatory Intelligence & Verification ---------- */
var APD = 'https://armypubs.army.mil/ProductMaps/PubForm/Details.aspx?PUB_ID=';
var REG_CHECKED = '11 Dec 2026';
/* [number, title (as listed on APD), APD publication date, PUB_ID, category, why it matters to an E-5 88M] */
var REGS = [
  ['AR 600-8-19', 'Enlisted Promotions and Demotions', '6 Mar 2026', '1030986', 'Promotion & Personnel', 'Promotion eligibility, SSG recommendation zones, and the promotion point worksheet categories.'],
  ['AR 600-8-22', 'Military Awards', '11 May 2026', '1032924', 'Promotion & Personnel', 'Award criteria and processing; awards feed promotion points.'],
  ['AR 600-8-2', 'Suspension of Favorable Personnel Actions (FLAG)', '5 Apr 2021', '1021012', 'Promotion & Personnel', 'What a flag is and how it stops promotion, schools, and awards.'],
  ['AR 623-3', 'Evaluation Reporting System', '14 Feb 2025', '1030520', 'Performance & Evaluations', 'NCOER policy: rating chains, counseling requirements, report types.'],
  ['DA PAM 623-3', 'Evaluation Reporting System', '12 Feb 2025', '1030524', 'Performance & Evaluations', 'Procedures and how-to for preparing NCOERs.'],
  ['AR 25-50', 'Preparing and Managing Correspondence', '10 Oct 2020', '1020633', 'Admin & Correspondence', 'Army memorandum format, office symbols, dates, signature blocks.'],
  ['DA PAM 25-403', 'Army Guide to Recordkeeping', '10 Nov 2022', '1025985', 'Admin & Correspondence', 'How records are kept and filed.'],
  ['AR 600-20', 'Army Command Policy', '15 Apr 2026', '1032815', 'Leadership & Counseling', 'Chain of command, NCO support channel, SHARP, EO, hazing and bullying policy.'],
  ['ADP 6-22', 'Army Leadership and the Profession', '31 Jul 2019', '1007609', 'Leadership & Counseling', 'Leadership Requirements Model: attributes and competencies used in NCOERs and boards.'],
  ['FM 6-22', 'Developing Leaders', '1 Nov 2022', '1025933', 'Leadership & Counseling', 'How leaders develop themselves and their Soldiers.'],
  ['ATP 6-22.1', 'Providing Feedback: Counseling, Coaching, Mentoring', '13 Feb 2024', '1028389', 'Leadership & Counseling', 'Counseling process and DA Form 4856 use.'],
  ['TC 7-22.7', 'The Noncommissioned Officer Guide', '19 Aug 2025', '1031676', 'Leadership & Counseling', 'NCO duties, responsibilities, and authority.'],
  ['DA PAM 600-25', 'U.S. Army Noncommissioned Officer Professional Development Guide', '11 Sep 2023', '1027321', 'Leadership & Counseling', 'NCO career maps and PME by career field.'],
  ['AR 350-1', 'Army Training and Leader Development', '1 Jun 2025', '1030846', 'Training & Readiness', 'Mandatory training requirements and NCO PME.'],
  ['FM 7-22', 'Holistic Health and Fitness', '1 Oct 2020', '1020968', 'Training & Readiness', 'H2F system: physical, mental, nutritional, sleep, and spiritual readiness.'],
  ['AR 600-9', 'The Army Body Composition Program', '16 Jul 2019', '1004922', 'Training & Readiness', 'Body composition standards that can affect promotion eligibility.'],
  ['AR 670-1', 'Wear and Appearance of Army Uniforms and Insignia', '26 Jan 2021', '1020639', 'Training & Readiness', 'Uniform and grooming standards (with DA PAM 670-1).'],
  ['ATP 4-11', 'Army Motor Transport Operations', '16 Mar 2026', '1032677', 'Motor Transport & Maintenance', 'Motor transport doctrine for 88M units and leaders.'],
  ['TC 21-305-20', 'Manual for the Wheeled Vehicle Operator', '12 Jan 2016', '85563', 'Motor Transport & Maintenance', 'Wheeled vehicle operator training and driving fundamentals.'],
  ['AR 600-55', 'The Army Driver and Operator Standardization Program (Selection, Training, Testing, and Licensing)', '25 Apr 2025', '1029308', 'Motor Transport & Maintenance', 'Driver selection, training, testing, and licensing policy.'],
  ['ATP 4-01.45', 'Multi-Service Tactics, Techniques, and Procedures for Tactical Convoy Operations', '5 Jun 2026', '1033203', 'Motor Transport & Maintenance', 'Convoy planning and execution techniques.'],
  ['AR 750-1', 'Army Materiel Maintenance Policy', '29 Apr 2026', '1032239', 'Motor Transport & Maintenance', 'Maintenance policy, including operator PMCS responsibilities.'],
  ['ATP 5-19', 'Risk Management', '9 Nov 2021', '1024101', 'Safety & Security', 'Five-step risk management process for missions and training.'],
  ['AR 385-10', 'The Army Safety and Occupational Health Program', '24 Jul 2023', '1024611', 'Safety & Security', 'Army safety program, including motor vehicle safety.'],
  ['AR 530-1', 'Operations Security', '26 Sep 2014', '3324', 'Safety & Security', 'OPSEC program and individual responsibilities.'],
  ['AR 25-2', 'Army Cybersecurity', '4 Apr 2019', '1002626', 'Safety & Security', 'Cybersecurity rules for Army information and systems.'],
  ['AR 380-5', 'Army Information Security Program', '25 Mar 2022', '1021668', 'Safety & Security', 'Classified information and CUI handling.'],
  ['AR 600-85', 'The Army Substance Abuse Program', '4 Oct 2024', '1029227', 'Safety & Security', 'ASAP policy, prevention, and leader responsibilities.']
];
var REG_CATS = ['All'].concat(REGS.map(function (r) { return r[4]; }).filter(function (c, i, a) { return a.indexOf(c) === i; }));
var regCat = 'All';
function renderRegs() {
  $('#regCats').innerHTML = REG_CATS.map(function (c) { return '<button type="button" class="btn sm' + (c === regCat ? ' gold' : '') + '" data-rc="' + esc(c) + '" aria-pressed="' + (c === regCat) + '">' + esc(c) + '</button>'; }).join('');
  var q = ($('#regQ').value || '').toLowerCase().trim();
  var list = REGS.filter(function (r) { return (regCat === 'All' || r[4] === regCat) && (!q || (r[0] + ' ' + r[1] + ' ' + r[5] + ' ' + r[4]).toLowerCase().indexOf(q) >= 0); });
  $('#regCount').textContent = list.length + ' of ' + REGS.length;
  $('#regList').innerHTML = list.length ? list.map(function (r) {
    return '<article class="reg"><div class="row sb"><b class="pub">' + esc(r[0]) + '</b>' + tag('v') + '</div><div class="ttl">' + esc(r[1]) + '</div><p class="small mut">' + esc(r[5]) + '</p>' +
      '<div class="row sb"><span class="tiny mut">APD publication date: ' + esc(r[2]) + ' &middot; listed Active on APD ' + REG_CHECKED + '</span><a class="btn sm" href="' + APD + r[3] + '" target="_blank" rel="noopener">Open on APD</a></div></article>';
  }).join('') : '<p class="small mut">No match. Search the full library at <a href="https://armypubs.army.mil/" target="_blank" rel="noopener">armypubs.army.mil</a>.</p>';
}
$('#regQ').addEventListener('input', renderRegs);
$('#regCats').addEventListener('click', function (e) { var b = e.target.closest('[data-rc]'); if (!b) return; regCat = b.getAttribute('data-rc'); renderRegs(); });

function renderCiteLog() {
  $('#citeList').innerHTML = S.cites.length ? S.cites.map(function (c) {
    return '<li class="item" style="flex-wrap:wrap"><span class="t"><b>' + esc(c.pub) + (c.para ? ', para ' + esc(c.para) : '') + '</b> ' + tag(c.st) + '<br><span class="small">' + esc(c.q) + '</span><br><span class="tiny mut">Checked ' + esc(c.d) + '</span></span><button class="btn sm" type="button" data-cdel="' + c.id + '" aria-label="Delete">&times;</button></li>';
  }).join('') : '<li class="small mut">No questions logged yet.</li>';
}
$('#citeForm').addEventListener('submit', function (e) {
  e.preventDefault(); var q = $('#citeQ').value.trim(), pub = $('#citePub').value.trim(); if (!q || !pub) { toast('Add a question and a publication'); return; }
  S.cites.unshift({ id: uid(), q: q, pub: pub, para: $('#citePara').value.trim(), st: $('#citeSt').value, d: dkey() }); S.cites = S.cites.slice(0, 100); save();
  $('#citeQ').value = ''; $('#citePara').value = ''; renderCiteLog(); toast('Logged');
});
$('#citeList').addEventListener('click', function (e) { var b = e.target.closest('[data-cdel]'); if (!b) return; S.cites = S.cites.filter(function (c) { return c.id !== b.getAttribute('data-cdel'); }); save(); renderCiteLog(); });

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
  var tq = $('#bdTotalQ'); if (tq) tq.textContent = QUESTIONS.length + ' questions';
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

/* ---------- 5. NCO Leadership Development (additions) ---------- */
var Q88 = [
  ['88M / Motor Transport', 'Which publications govern Army driver selection, training, testing, and licensing, and how do you keep your Soldiers licensed?', ['AR 600-55, The Army Driver and Operator Standardization Program, sets licensing policy; TC 21-305-20 is the Manual for the Wheeled Vehicle Operator.', 'Track each Soldier\'s license and vehicle qualifications, plan training before they are needed, and never dispatch an unlicensed operator.', 'Say you would confirm your unit\'s current licensing process with the driver program manager.']],
  ['88M / Motor Transport', 'What is PMCS and why does it matter to you as an NCO?', ['Preventive Maintenance Checks and Services: before, during, and after operation checks done with the operator manual for that vehicle.', 'Faults are recorded and reported through the maintenance system so the vehicle is fixed or deadlined correctly.', 'NCOs enforce PMCS to standard, spot-check it, and lead by example. Maintenance policy: AR 750-1.']],
  ['88M / Motor Transport', 'Walk the board through how you prepare your Soldiers and vehicles for a convoy.', ['Receive the mission and timeline, then plan with risk management (ATP 5-19): identify hazards, assess, develop controls, implement, supervise.', 'Vehicle readiness: PMCS, load securing, fuel, recovery plan. Soldier readiness: licenses, rest, briefing, rehearsals, comms checks.', 'Reference ATP 4-11 for motor transport operations and ATP 4-01.45 for convoy techniques. Keep real mission details off personal devices.']],
  ['88M / Motor Transport', 'One of your drivers looks exhausted before a long movement. What do you do?', ['Fatigue is a hazard: talk to the Soldier, assess fitness to drive, and do not let mission pressure override safety.', 'Adjust: swap drivers, plan rest stops, use the assistant driver, and update the risk assessment.', 'Inform your leader of the change and the reason. Safety program: AR 385-10.']],
  ['88M / Motor Transport', 'A vehicle is involved in an accident during an operation. What are your first actions?', ['Safety first: secure the scene, render aid, and call for medical help as needed.', 'Report immediately through the chain of command and follow unit and installation reporting procedures.', 'Preserve facts, do not speculate, and support the Soldiers involved. Follow AR 385-10 and your unit SOP.']],
  ['88M / Motor Transport', 'How do you build an 88M Soldier into a future NCO?', ['Counsel monthly with clear goals (ATP 6-22.1), give them chances to lead PMCS, briefs, and small teams.', 'Push military and civilian education and licensing on more vehicle types.', 'Connect them with the NCO Professional Development Guide (DA PAM 600-25) for the career map.']],
  ['Situational Judgment', 'Two leaders give you conflicting suspenses for the same day. What do you do?', ['Do not quietly drop one. Inform both, and ask your first-line leader to set priority.', 'Offer a plan: what you can finish, by when, and what needs more time.', 'Confirm the decision in writing and update your suspense tracker.']]
];
QUESTIONS = QUESTIONS.concat(Q88);
CATS = CATS.concat(['88M / Motor Transport']);

/* counseling prep worksheet */
var CTYPES = ['Event-oriented', 'Performance', 'Professional growth'];
function renderCounsel() {
  $$('#coForm [data-co]').forEach(function (el) { if (document.activeElement !== el) el.value = S.counsel.cur[el.getAttribute('data-co')] || (el.tagName === 'SELECT' ? el.options[0].value : ''); });
  $('#coList').innerHTML = S.counsel.saved.length ? S.counsel.saved.map(function (c) { return '<li class="item"><span class="t">' + esc(c.type) + ': ' + esc(c.purpose || '(no purpose)') + ' <span class="tiny mut">' + c.d + (c.fu ? ' &middot; follow-up ' + esc(c.fu) : '') + '</span></span><button class="btn sm" type="button" data-coload="' + c.id + '">Load</button><button class="btn sm" type="button" data-codel="' + c.id + '" aria-label="Delete">&times;</button></li>'; }).join('') : '<li class="small mut">No saved prep sheets.</li>';
}
function counselText() {
  var c = S.counsel.cur;
  return ['COUNSELING PREP (personal notes, not an official record) | ' + dkey(), 'Type: ' + (c.type || CTYPES[0]), '', 'PURPOSE:', c.purpose || '', '', 'KEY POINTS OF DISCUSSION:', c.key || '', '', 'PLAN OF ACTION:', c.plan || '', '', 'LEADER RESPONSIBILITIES:', c.leader || '', '', 'ASSESSMENT (after the session):', c.assess || '', '', 'Follow-up date: ' + (c.fu || '(set one)'), '', 'Record the official session on DA Form 4856 through your chain of command (see ATP 6-22.1).'].join('\n');
}
$('#coForm').addEventListener('input', function (e) { var k = e.target.getAttribute('data-co'); if (!k) return; S.counsel.cur[k] = e.target.value; save(); });
$('#coForm').addEventListener('change', function (e) { var k = e.target.getAttribute('data-co'); if (!k) return; S.counsel.cur[k] = e.target.value; save(); });
$('#coCopy').addEventListener('click', function () { copyText(counselText(), 'Prep sheet copied'); });
$('#coSave').addEventListener('click', function () { var c = JSON.parse(JSON.stringify(S.counsel.cur)); c.id = uid(); c.d = dkey(); c.type = c.type || CTYPES[0]; S.counsel.saved.unshift(c); S.counsel.saved = S.counsel.saved.slice(0, 40); save(); renderCounsel(); toast('Prep sheet saved'); });
$('#coNew').addEventListener('click', function () { S.counsel.cur = {}; save(); renderCounsel(); });
$('#coFollow').addEventListener('click', function () { var c = S.counsel.cur; if (!c.fu) { toast('Set a follow-up date first'); return; } S.items.push({ id: uid(), cat: 'clarify', t: 'Counseling follow-up: ' + (c.purpose || c.type || 'session'), due: c.fu, st: 'open', rolled: 0, added: dkey() }); save(); renderQueues(); buildBrief(); toast('Follow-up added to the Daily Hub'); });
$('#coList').addEventListener('click', function (e) {
  var l = e.target.closest('[data-coload]'), d = e.target.closest('[data-codel]');
  if (l) { var x = S.counsel.saved.filter(function (c) { return c.id === l.getAttribute('data-coload'); })[0]; if (x) { S.counsel.cur = JSON.parse(JSON.stringify(x)); save(); renderCounsel(); } }
  if (d) { S.counsel.saved = S.counsel.saved.filter(function (c) { return c.id !== d.getAttribute('data-codel'); }); save(); renderCounsel(); }
});

/* situational leadership drills */
var DRILLS = [
  ['Dispatch under time pressure', 'Your section must roll in 20 minutes. During before-operation PMCS, one of your operators finds a fault that may be a deadline fault. A leader asks if you can "just go."', ['Stop and check the operator manual to confirm whether the fault is a deadline fault; do not guess.', 'Report it to your leader and maintenance with the facts, and offer options: a replacement vehicle, a short delay, or adjusted load plan.', 'Record the fault through the maintenance system so it is tracked.', 'Grounding: AR 750-1 (maintenance policy) and ATP 5-19 (risk management). Safety does not get traded for a timeline without a leader making an informed risk decision.']],
  ['Tired driver, long haul', 'Before a long movement, one of your drivers tells you they slept about three hours because of a family issue.', ['Thank them for telling you; that is the behavior you want.', 'Treat fatigue as a hazard: swap or pair drivers, plan rest halts, and update the risk assessment.', 'Inform your leader of the change. Check on the family issue privately afterward and point to support resources if needed.', 'Grounding: ATP 5-19 (risk management) and AR 385-10 (safety program).']],
  ['Expired license', 'You discover that a Soldier assigned to drive tomorrow has an expired operator qualification.', ['Do not dispatch an unqualified operator. Reassign the driving task now.', 'Tell your leader and the unit driver program manager, and get the Soldier scheduled to requalify.', 'Fix the system, not just the case: add license expiration dates to your tracker for every Soldier you lead (on official systems).', 'Grounding: AR 600-55 (driver and operator standardization and licensing).']],
  ['Conflicting priorities', 'Your platoon leadership gives you one suspense and another NCO in your chain gives you a different task due the same time. You cannot finish both.', ['Do not silently choose. Inform both leaders early and ask your first-line leader to set the priority.', 'Bring a recommendation: what you can finish, by when, and what can move.', 'Confirm the decision in writing and update your Daily Hub suspense list.', 'Grounding: AR 600-20 (chain of command and NCO support channel). This is a Needs Leadership Confirmation item by design.']],
  ['Slipping performance', 'A strong Soldier in your section has been late twice this week and seems withdrawn.', ['Talk privately first. Ask open questions and listen; look for causes like family, finances, health, or transport.', 'Counsel on the standard with a plan of action and follow-up date; prepare with the Counseling Prep Worksheet.', 'If you see warning signs of crisis, stay with the Soldier and connect them to help (988 then press 1, chaplain, behavioral health) and notify your chain of command.', 'Grounding: ATP 6-22.1 (counseling) and AR 600-20 (command policy).']]
];
function renderDrills() {
  $('#drills').innerHTML = DRILLS.map(function (d, i) {
    var st = S.drills[i] || {};
    return '<div class="card drill"><div class="row sb"><h3>' + (i + 1) + '. ' + esc(d[0]) + '</h3>' + (st.r ? '<span class="chip ok">revealed</span>' : '') + '</div><p>' + esc(d[1]) + '</p>' +
      '<label class="f">Think first: what would you do, in order, and why?<textarea rows="3" maxlength="800" data-dr="' + i + '">' + esc(st.t || '') + '</textarea></label>' +
      '<div class="row" style="margin-top:8px"><button class="btn teal sm" type="button" data-drv="' + i + '">' + (st.r ? 'Hide' : 'Reveal') + ' doctrine-grounded options</button></div>' +
      (st.r ? '<div class="reveal" style="margin-top:8px"><div class="tags">' + tag('ai') + tag('nlc') + '</div><ul>' + d[2].map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><p class="tiny mut">Compare with your answer. Your unit SOP and leadership guidance control.</p></div>' : '') + '</div>';
  }).join('');
}
$('#drills').addEventListener('input', function (e) { var i = e.target.getAttribute('data-dr'); if (i === null) return; S.drills[i] = S.drills[i] || {}; S.drills[i].t = e.target.value; save(); });
$('#drills').addEventListener('click', function (e) {
  var b = e.target.closest('[data-drv]'); if (!b) return; var i = b.getAttribute('data-drv'); S.drills[i] = S.drills[i] || {};
  if (!S.drills[i].r && !(S.drills[i].t || '').trim()) { toast('Write your answer first, then reveal'); return; }
  S.drills[i].r = !S.drills[i].r; save(); renderDrills();
});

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
$('#lib').addEventListener('click', function (e) {
  var c = e.target.closest('[data-lcp]'), d = e.target.closest('[data-ldel]');
  if (c) { var b = S.bullets.filter(function (x) { return x.id === c.getAttribute('data-lcp'); })[0]; if (b) copyText(b.text, 'Copied'); }
  if (d) { S.bullets = S.bullets.filter(function (x) { return x.id !== d.getAttribute('data-ldel'); }); save(); renderLib(); }
});

var IMPACT_PROMPTS = ['[#] miles driven with zero accidents', '[#] vehicles kept fully mission capable', '[#] Soldiers trained or licensed', '[#] hours saved per week', '[#]% readiness increase', '$[#] in equipment accounted for', '[#] PMCS faults found and fixed', '[#] dispatches with zero errors'];
function renderPrompts() { $('#bPrompts').innerHTML = IMPACT_PROMPTS.map(function (p, i) { return '<button type="button" class="btn sm" data-bp="' + i + '">' + esc(p) + '</button>'; }).join(''); }
$('#bPrompts').addEventListener('click', function (e) { var b = e.target.closest('[data-bp]'); if (!b) return; var el = $('#bImpact'); el.value = (el.value ? trimEnd(el.value) + ', ' : '') + IMPACT_PROMPTS[+b.getAttribute('data-bp')]; el.focus(); toast('Replace [#] with your real number'); });
var libFilter = 'All';
function libList() { return S.bullets.filter(function (b) { return libFilter === 'All' || b.cat === libFilter; }); }
function renderLib() {
  $('#libCount').textContent = S.bullets.length + ' saved';
  $('#libFilter').innerHTML = ['All'].concat(NC_CATS).concat(AW_CATS).filter(function (c) { return c === 'All' || S.bullets.some(function (b) { return b.cat === c; }); }).map(function (c) { return '<option' + (c === libFilter ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('');
  var L = libList();
  $('#lib').innerHTML = L.length ? L.map(function (b) { return '<li class="item" style="align-items:flex-start;flex-wrap:wrap"><div class="t"><span class="chip teal">' + esc(b.type.toUpperCase()) + '</span> <span class="tiny mut">' + esc(b.cat) + ' &middot; ' + b.d + '</span><div style="margin-top:4px">' + esc(b.text) + '</div></div><div class="row"><button class="btn sm" data-lcp="' + b.id + '" type="button">Copy</button><button class="btn sm" data-ldel="' + b.id + '" type="button" aria-label="Delete bullet">&times;</button></div></li>'; }).join('') : '<li class="mut small">No saved accomplishments yet.</li>';
}
$('#libFilter').addEventListener('change', function () { libFilter = $('#libFilter').value; renderLib(); });
function libText() { var L = ['ACCOMPLISHMENTS LOG | exported ' + dkey(), '']; libList().forEach(function (b) { L.push('[' + b.d + '] ' + b.cat); L.push('- ' + b.text); L.push(''); }); L.push('Verify every fact before it goes into an NCOER or award. See AR 623-3 and DA PAM 623-3.'); return L.join('\n'); }
$('#libCopy').addEventListener('click', function () { if (!S.bullets.length) { toast('Save a bullet first'); return; } copyText(libText(), 'Log copied'); });
$('#libExport').addEventListener('click', function () {
  if (!S.bullets.length) { toast('Save a bullet first'); return; }
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([libText()], { type: 'text/plain;charset=utf-8' })); a.download = 'accomplishments-log-' + dkey() + '.txt'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500); toast('Log downloaded');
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

/*AMEDD*/
/* ---------- AMEDD Pathway (enlisted to AMEDD officer: IPAP and AECP) ---------- */
var AM_VERIFIED = '11 Dec 2026';
LBL.vp = ['lbl-v', 'Verified Program Requirement'];
LBL.nrc = ['lbl-nlc', 'Needs Official Recruiter or Education Center Confirmation'];
var AM_A = [
  ['eng1', 'English Composition I', 3], ['eng2', 'English Composition II', 3],
  ['math', 'Basic math (developmental or intro level)', 3], ['sci', 'Basic science (survey or non-majors)', 4]
];
/* id, name, default SH, science GPA course, IPAP requirement note, AECP note, IPAP preset, AECP preset */
var AM_B = [
  ['ap1', 'Anatomy & Physiology I (with lab)', 4, 1, 'Counts as the 3 SH Human Anatomy requirement. If you take a combined A&P, ALL A&P courses must be combined.', 'Commonly required by BSN programs. School decides.', 1, 1],
  ['ap2', 'Anatomy & Physiology II (with lab)', 4, 1, 'Counts as the 3 SH Human Physiology requirement.', 'Commonly required by BSN programs. School decides.', 1, 1],
  ['chem1', 'General Chemistry I (with lab)', 4, 1, 'Required. Introduction to Chemistry will NOT count. Lab not required but highly recommended.', 'Often required. School decides.', 1, 1],
  ['chem2', 'General Chemistry II (with lab)', 4, 1, 'Required: Gen Chem I AND II (or higher), two courses. 6 SH total.', 'Some schools need only one chemistry. School decides.', 1, 0],
  ['micro', 'Microbiology (with lab)', 4, 1, 'Not a listed IPAP prerequisite. Check the official science course list to see if it counts toward science GPA.', 'Commonly required by BSN programs. School decides.', 0, 1],
  ['stat', 'Statistics', 3, 0, 'Does NOT satisfy the IPAP College Algebra or higher requirement.', 'Commonly required by BSN programs. School decides.', 0, 1],
  ['alg', 'College Algebra (or higher)', 3, 0, 'Required (3 SH). Statistics, intro or intermediate algebra will NOT count. CLEP and AP are authorized.', 'School decides.', 1, 0],
  ['psy', 'Introductory Psychology', 3, 0, 'Required (3 SH). Introductory courses count.', 'Commonly required (psychology or human development). School decides.', 1, 1],
  ['hum1', 'Humanities or social science I', 3, 0, 'Required (6 SH total): government, history, foreign language, art, social science, or religion.', 'School decides.', 1, 0],
  ['hum2', 'Humanities or social science II', 3, 0, 'Required (6 SH total). See humanities list above.', 'School decides.', 1, 0],
  ['mt', 'Medical Terminology', 3, 0, 'Required within 5 years (Spring 2023 and after). Can be taken on ATIS (search Basic Medical Technology). Set hours to 0 if it awards no semester hours.', 'Not listed on the AECP page.', 1, 0],
  ['nut', 'Nutrition', 3, 0, 'Not a listed IPAP prerequisite.', 'Commonly required by BSN programs. School decides.', 0, 1],
  ['hgd', 'Human Growth & Development (lifespan)', 3, 0, 'Not a listed IPAP prerequisite.', 'Commonly required by BSN programs. School decides.', 0, 1]
];
var AM_GR = [['', 'Grade'], ['A', 'A'], ['A-', 'A-'], ['B+', 'B+'], ['B', 'B'], ['B-', 'B-'], ['C+', 'C+'], ['C', 'C'], ['C-', 'C-'], ['D', 'D'], ['F', 'F']];
var AM_PTS = { 'A': 4, 'A-': 3.7, 'B+': 3.3, 'B': 3, 'B-': 2.7, 'C+': 2.3, 'C': 2, 'C-': 1.7, 'D': 1, 'F': 0 };
function amPreset(prog) {
  var r = {}; AM_A.forEach(function (a) { r[a[0]] = { st: 'done' }; });
  AM_B.forEach(function (c) { r[c[0]] = { st: (prog === 'aecp' ? c[7] : c[6]) ? 'plan' : 'none', g: '' }; });
  return r;
}
function amNextMonth() { var d = new Date(); d = new Date(d.getFullYear(), d.getMonth() + 1, 1); return dkey(d); }
function amDefaults() {
  return { view: 'ipap', start: 31, target: 60, mathCA: false, hrsA: {}, rows: amPreset('ipap'), shA: {}, gpa: { cum: '', cumHrs: 0, sci: '', sciHrs: 0 },
    plan: { start: amNextMonth(), tpy: 3, sci: 1, light: 1, tuition: 250, shCap: 18 }, packet: {}, due: '' };
}

/* program comparison: [topic, IPAP cell, AECP cell]; cell = [text, [label keys]] */
var AM_TOPICS = [
  ['What you become', ['Physician Assistant training. Enlisted Soldiers are commissioned to 2LT before starting IPAP.', ['vp']], ['BSN, RN license, then commission as a 2LT in the Regular Army Army Nurse Corps (66H). Four-year Regular Army service obligation, then BOLC.', ['vp']]],
  ['San Antonio and JBSA Fort Sam Houston', ['The class reports to Fort Sam Houston, TX. (The January 2028 class reports in December 2027.)', ['vp']],
    ['You pick an accredited BSN school. While in school you are administratively assigned to a student detachment at Fort Sam Houston, with physical duty at the nursing school. BOLC is TDY at Fort Sam Houston. San Antonio area programs to research (not verified as AECP-eligible): UT Health San Antonio, UIW, UTSA. Check accreditation, program length, and tuition limit first.', ['vp', 'nrc']]],
  ['Minimum college credit', ['60 semester hours (SH). 30 SH can be any classes or military training credit (such as JST). The other 30 SH must be specific courses taken in residence at an accredited school (online counts; Sophia Learning does not), letter grade C or better.', ['vp']],
    ['No Army-wide 60 SH minimum or Army course list is published on the current AECP page. Each nursing school evaluates your transcripts and sets the prerequisites for an unconditional or conditional acceptance letter. Unconditional letters must state all prerequisites are complete.', ['vp', 'nrc']]],
  ['Required courses', ['English 6 SH (3 SH composition; CLEP and AP authorized). Humanities 6 SH. Psychology 3 SH. Chemistry 6 SH (General Chemistry I and II or higher). Human Anatomy 3 SH. Human Physiology 3 SH. College Algebra or higher 3 SH (CLEP and AP authorized). Medical Terminology within 5 years. No waivers for these courses.', ['vp']],
    ['Set by the nursing school you choose. Ask each school for a written prerequisite memo. The matrix on this tab marks commonly seen BSN prerequisites (A&P I and II with lab, microbiology, chemistry, statistics, psychology or human development, nutrition) as a starting guess only.', ['nrc']]],
  ['How recent courses must be', ['Science courses accepted within 10 years of the start of IPAP (Spring 2018 and after); within 5 years recommended. Medical Terminology within 5 years (Spring 2023 and after).', ['vp']],
    ['Recency rules vary by school. A science GPA of 3.5 or higher in the last 5 years may support a GPA waiver.', ['vp', 'nrc']]],
  ['GPA', ['Cumulative GPA 2.5 minimum and science GPA 3.0 minimum. No waiver. No grade replacement for FY27. GPA must be met by 1 Mar 2027; coursework after that date does not count toward GPA.', ['vp']],
    ['Minimum 3.0 from all college-level transcripts (waiverable). Science GPA of 3.5 or higher in the last 5 years may support a waiver.', ['vp']]],
  ['GT score', ['110 or higher. No waiver.', ['vp']], ['110 or higher. Non-waiverable.', ['vp']]],
  ['Tests', ['SAT within 5 years (no FY27 minimum, but the board preferences higher scores; Army code 3994; last FY27 date 6 Mar 2027). PA-CAT by 1 Mar 2027 (no minimum, scores are preferenced). Current Basic Life Support card (MEDCoE).', ['vp']],
    ['No Army entrance exam is listed on the AECP page. Your nursing school may require its own admission test.', ['vp', 'nrc']]],
  ['Eligibility and experience', ['At least 40 hours of shadowing a PA (USAREC Form 601-37.11, no expiration date, more recommended). Conditional release (PAR in IPPS-A) approved before the deadline. Under age 42 at commissioning (MEDCoE). Enlisted must have 36 months service remaining after projected graduation (MILPER 26-232). Time in service and age waivers exist: see MILPER 26-311.', ['vp', 'nrc']],
    ['E-4 or above and MOS qualified. BLC complete by 1 Jun 2027 (non-waiverable). Regular Army Soldiers need an initiated PAR in IPPS-A. 4 to 12 years time in service and age 37.5 or younger at the board (waiverable). Secret clearance or higher. Approved commissioning physical.', ['vp']]],
  ['FY27 timeline', ['Application window 1 Oct 2026 to 1 Mar 2027 (Army packet AND the University of Nebraska UNICAS application). Board 7 to 11 Jun 2027. Results July 2027. Classes start Jan, Apr, Aug 2028. FY28 dates: not published yet.', ['vp', 'nrc']],
    ['Packet deadline 1 Jun 2027. Selection board 13 to 16 Sep 2027. School start window May to Sep 2028. FY28 dates: not published yet.', ['vp', 'nrc']]],
  ['If courses are still pending', ['Academic Delay: you may apply with up to 3 prerequisite classes pending, and must finish them by 1 Oct 2027. Not available to National Guard or ROTC applicants.', ['vp']],
    ['A conditional acceptance letter must clearly list the remaining conditions. Unconditional letters need all prerequisites complete.', ['vp']]],
  ['How to submit', ['Digital packet emailed to the USAREC IPAP mailbox on the official page, plus the UNICAS application and official transcripts (and JST) from ALL schools sent to the University of Nebraska processing center.', ['vp']],
    ['Submit directly to the AECP management team (address on the official AECP page). Packets are no longer submitted through an AMEDD recruiter.', ['vp']]],
  ['Pay and school terms', ['Verify pay and obligations in the current MILPER and with an AMEDD recruiter.', ['nrc']],
    ['Full pay and benefits in your current grade, promotion eligibility, $1,000 per academic year book stipend. Acceptance letter must show tuition of $15k per year or less and NCLEX pass rates for the last 3 years.', ['vp']]]
];
var AM_LINKS = {
  ipap: [['Army PA / IPAP page (recruiting.army.mil)', 'https://recruiting.army.mil/armypa/'], ['MEDCoE IPAP page', 'https://medcoe.army.mil/ipap/'], ['IPAP UNICAS application (University of Nebraska)', 'https://ipap.liaisoncas.com'], ['AR 601-20 (dated 2009, background only; use the current MILPER)', 'https://armypubs.army.mil/epubs/DR_pubs/DR_a/pdf/web/r601_20.pdf'], ['IPAP selection results MILPER 26-232', 'https://www.armyng.com/milper/26-232']],
  aecp: [['AECP page (recruiting.army.mil)', 'https://recruiting.army.mil/aecp/'], ['ACEN nursing accreditation lookup', 'https://www.acenursing.org/'], ['CCNE accredited programs', 'https://www.aacnnursing.org/CCNE']]
};
var AM_SOURCES = [
  ['IPAP FY27 requirements', 'https://recruiting.army.mil/armypa/', 'Page text updated for FY27 (documents dated after 25 Aug 2026).'],
  ['IPAP prospective students (MEDCoE)', 'https://medcoe.army.mil/ipap-prospective-student-students/', 'Age, BLS, and 60 SH statements.'],
  ['AECP FY27 requirements', 'https://recruiting.army.mil/aecp/', 'Dates, non-waiverable and waiverable requirements, packet contents.'],
  ['AECP FY25 guidelines (expired text, background only)', 'https://recruiting.army.mil/Portals/15/USAREC%20Guidelines%20FY25%20Army%20Enlisted%20Commissioning%20Program%20%28AECP%29.pdf', 'Nursing school sets prerequisites; accreditation, 24 month program, 100 mile MTF rule. Confirm current.'],
  ['ArmyIgnitED portal', 'https://armyignited.cce.af.mil/', 'TA and CA requests.'],
  ['TA basics: $4,500, 18 SH, $250 per SH (Education Services brochure, Feb 2026)', 'https://home.army.mil/riley/9817/7248/7020/Ed_Services_Brochure_17FEB26.pdf', 'Matches the Sep 2026 installation TA checklist.'],
  ['TA checklist (Sep 2026)', 'https://home.army.mil/hood/5017/9424/3858/TA_CHECKLIST_SEP_26.pdf', 'Limits, GPA, and recoupment for D or F.'],
  ['Army TA increase announcement (Dec 2024)', 'https://www.army.mil/article/281853/army_approves_tuition_assistance_increase_adjusts_credentialing_program', 'Cap increased from $4,000 and 16 SH.'],
  ['Joint Services Transcript (JST)', 'https://jst.doded.mil/', 'Request official JST sent to your school.'],
  ['CLEP military benefits', 'https://clep.collegeboard.org/clep-military-benefits', 'Funding eligibility and school credit policy search.']
];
/* packet: id, text, programs, labels, task (Daily Hub), cat */
var AM_PACKET = [
  ['sgpa', 'Science GPA well above the minimum (IPAP needs 3.0; AECP waiver case is 3.5 or higher in the last 5 years)', 'Both', ['vp'], 'AMEDD: protect science GPA (study plan for lab science course)', 'train'],
  ['shadow', 'Clinical shadowing: at least 40 hours with a PA (IPAP). Get actual hours stated by the recommender. More is recommended.', 'IPAP', ['vp'], 'AMEDD: line up 40+ hours of PA shadowing (USAREC Form 601-37.11)', 'train'],
  ['vol', 'Volunteer or clinical exposure hours (hospital, clinic, EMS, CLS) with a supervisor who can write about them', 'Both', ['ai'], 'AMEDD: start documented clinical or volunteer hours', 'train'],
  ['sat', 'SAT taken, official score sent with code 3994 (IPAP). Board preferences higher scores.', 'IPAP', ['vp'], 'AMEDD: book SAT date (send scores to code 3994)', 'train'],
  ['pacat', 'PA-CAT taken by the application deadline (IPAP). No minimum, scores are preferenced.', 'IPAP', ['vp'], 'AMEDD: register for the PA-CAT before the deadline', 'train'],
  ['gt', 'GT score of 110 or higher confirmed on your record (non-waiverable for both programs)', 'Both', ['vp'], 'AMEDD: confirm GT score 110+ on my record brief', 'clarify'],
  ['aft', 'Current passing Army Fitness Test scorecard with body composition (WHtR) documentation if required', 'Both', ['vp'], 'AMEDD: schedule record AFT and confirm scorecard is current', 'admin'],
  ['ncoer', 'Strong NCOERs and a clean record (use the NCOER and Bullets tab to build measurable impact)', 'Both', ['pw'], 'AMEDD: update accomplishments log for packet bullets', 'admin'],
  ['lor', 'Letters of recommendation (commander, first-line supervisor, and a PA or nurse leader). One page recommended for IPAP.', 'Both', ['vp'], 'AMEDD: ask recommenders for packet letters (give them 4+ weeks)', 'admin'],
  ['loi', 'Personal statement or letter of intent (one page recommended). Say why PA or nursing, and what you did to prepare.', 'Both', ['vp'], 'AMEDD: draft one page letter of intent', 'admin'],
  ['edp', 'Education Center degree plan or Evaluated Degree Plan, JST reviewed, TA requests set', 'Both', ['pw'], 'AMEDD: Education Center visit, JST and degree plan review', 'admin'],
  ['trans', 'Official transcripts from ALL schools (and JST for IPAP) sent to the processing center', 'Both', ['vp'], 'AMEDD: order official transcripts and JST for packet', 'admin'],
  ['par', 'Conditional release or branch release started (PAR in IPPS-A)', 'Both', ['vp', 'nrc'], 'AMEDD: ask S1 or career manager about PAR in IPPS-A', 'clarify'],
  ['phys', 'Commissioning physical scheduled (documents must be dated within 12 months of the board for IPAP)', 'Both', ['vp'], 'AMEDD: ask clinic about commissioning physical timeline', 'admin'],
  ['bls', 'Current Basic Life Support card (IPAP)', 'IPAP', ['vp'], 'AMEDD: renew or get a current BLS card', 'train'],
  ['rec', 'Contact made with an AMEDD recruiter (IPAP) or the AECP management team (AECP)', 'Both', ['vp'], 'AMEDD: contact AMEDD recruiter or AECP team to confirm current requirements', 'clarify']
];
var AM_NEXT = [
  ['Schedule Education Center visit: JST and degree plan review', 'AMEDD: schedule Education Center JST and degree plan review', 'admin', ['pw']],
  ['Verify A&P I with lab enrollment through ArmyIgnitED', 'AMEDD: verify A&P I with lab enrollment through ArmyIgnitED', 'admin', ['pw']],
  ['Contact an AMEDD recruiter or the AECP team to confirm this cycle', 'AMEDD: contact AMEDD recruiter or AECP team to confirm requirements', 'clarify', ['vp']],
  ['Ask San Antonio area nursing schools for a written prerequisite memo', 'AMEDD: request written prerequisite memo from BSN schools', 'admin', ['nrc']],
  ['Ask the school if lab sciences transfer before you enroll', 'AMEDD: confirm lab science transfer rules with receiving school', 'clarify', ['nrc']],
  ['Request official JST sent to your target school', 'AMEDD: request official JST sent to school', 'admin', ['pw']],
  ['Block weekly science study hours', 'AMEDD: weekly study block for lab science course', 'train', ['ai']]
];

/* ---------- calculations ---------- */
function amRow(id) { var r = S.amedd.rows[id]; if (!r) { r = S.amedd.rows[id] = { st: 'none', g: '' }; } return r; }
function amSH(c) { var o = S.amedd.shA[c[0]]; return o === undefined || o === '' || o === null ? c[2] : Math.max(0, +o || 0); }
function amSHA(a) { var o = S.amedd.hrsA[a[0]]; return o === undefined || o === '' || o === null ? a[2] : Math.max(0, +o || 0); }
function amCalc() {
  var A = S.amedd, aHrs = 0, doneB = 0, planB = 0, sciPts = 0, sciHrs = 0, cumPts = 0, cumHrs = 0, bad = [];
  AM_A.forEach(function (a) { if (amRow(a[0]).st === 'done') aHrs += amSHA(a); });
  AM_B.forEach(function (c) {
    var r = amRow(c[0]), sh = amSH(c), on = r.st === 'done' || r.st === 'plan';
    if (r.st === 'done') doneB += sh; if (r.st === 'plan') planB += sh;
    if (on && r.g && AM_PTS[r.g] !== undefined && sh > 0) {
      cumPts += AM_PTS[r.g] * sh; cumHrs += sh; if (c[3]) { sciPts += AM_PTS[r.g] * sh; sciHrs += sh; }
      if (/^(C-|D|F)$/.test(r.g)) bad.push(c[1] + ' (' + r.g + ')');
    }
  });
  var start = Math.max(0, +A.start || 0), target = Math.max(1, +A.target || 60);
  var lpd = Math.max(0, start - aHrs);
  var completed = start + doneB, gap = Math.max(0, target - completed), flex = Math.max(0, gap - planB);
  var g = A.gpa, cg = parseFloat(g.cum), ch = Math.max(0, +g.cumHrs || 0), sg = parseFloat(g.sci), sh0 = Math.max(0, +g.sciHrs || 0);
  var cumProj = null, sciProj = null;
  var cN = (isNaN(cg) ? 0 : cg * ch) + cumPts, cD = (isNaN(cg) ? 0 : ch) + cumHrs; if (cD > 0 && (!isNaN(cg) || cumHrs > 0)) cumProj = cN / cD;
  var sN = (isNaN(sg) ? 0 : sg * sh0) + sciPts, sD = (isNaN(sg) ? 0 : sh0) + sciHrs; if (sD > 0 && (!isNaN(sg) || sciHrs > 0)) sciProj = sN / sD;
  return { aHrs: aHrs, lpd: lpd, doneB: doneB, planB: planB, start: start, target: target, completed: completed, gap: gap, flex: flex, planned: Math.min(target, completed + planB), cum: cumProj, sci: sciProj, bad: bad, haveGrades: cumHrs > 0 };
}
function amIpapReqs() {
  var st = function (id) { return amRow(id).st; };
  var q = function (ids) { var all = ids.every(function (i) { return st(i) === 'done'; }), some = ids.every(function (i) { return st(i) === 'done' || st(i) === 'plan'; }); return all ? 'done' : some ? 'plan' : 'open'; };
  var alg = S.amedd.mathCA ? 'done' : q(['alg']);
  return [
    ['English 6 SH (3 SH composition)', q(['eng1', 'eng2'])], ['Humanities 6 SH', q(['hum1', 'hum2'])], ['Psychology 3 SH', q(['psy'])],
    ['Chemistry 6 SH (Gen Chem I and II)', q(['chem1', 'chem2'])], ['Human Anatomy 3 SH', q(['ap1'])], ['Human Physiology 3 SH', q(['ap2'])],
    ['College Algebra or higher 3 SH', alg], ['Medical Terminology (within 5 years)', q(['mt'])]
  ];
}
function amAecpTypical() { var ids = AM_B.filter(function (c) { return c[7]; }); var done = ids.filter(function (c) { return amRow(c[0]).st === 'done'; }).length; return [done, ids.length]; }
function amPlan() {
  var P = S.amedd.plan, rate = +S.edu.taRate || 250, cap = +S.edu.taCap || 4500, shCap = Math.max(1, +P.shCap || 18), tuit = Math.max(0, +P.tuition || 0);
  var sciQ = [], lightQ = [];
  ['ap1', 'ap2', 'chem1', 'chem2', 'micro'].forEach(function (id) { var c = AM_B.filter(function (x) { return x[0] === id; })[0]; if (amRow(id).st === 'plan') sciQ.push(c); });
  ['alg', 'psy', 'hum1', 'hum2', 'mt', 'stat', 'nut', 'hgd'].forEach(function (id) { var c = AM_B.filter(function (x) { return x[0] === id; })[0]; if (amRow(id).st === 'plan') lightQ.push(c); });
  var tpy = [2, 3, 4].indexOf(+P.tpy) >= 0 ? +P.tpy : 3, mo = 12 / tpy, sp = clamp(+P.sci || 1, 0, 2), lp = clamp(+P.light || 1, 0, 3);
  var startD = parseISO(P.start) || parseISO(amNextMonth()), terms = [], used = {}, n = 0;
  while ((sciQ.length || lightQ.length) && n < 14) {
    n++;
    var take = [], i;
    for (i = 0; i < sp && sciQ.length; i++) take.push(sciQ.shift());
    for (i = 0; i < lp && lightQ.length; i++) take.push(lightQ.shift());
    if (!take.length) { if (sciQ.length) take.push(sciQ.shift()); else if (lightQ.length) take.push(lightQ.shift()); }
    var d = addMonths(startD, (n - 1) * mo), fy = d.getFullYear() + (d.getMonth() >= 9 ? 1 : 0);
    var sh = take.reduce(function (a, c) { return a + amSH(c); }, 0), u = used[fy] || (used[fy] = { sh: 0, usd: 0 });
    var elig = Math.min(sh, Math.max(0, shCap - u.sh)), perSh = Math.min(tuit, rate), covered = Math.min(elig * perSh, Math.max(0, cap - u.usd));
    u.sh += elig; u.usd += covered;
    terms.push({ n: n, d: d, end: addMonths(d, mo), fy: fy, courses: take, sh: sh, cost: sh * tuit, covered: covered, oop: Math.max(0, sh * tuit - covered), sci: take.filter(function (c) { return c[3]; }).length });
  }
  return { terms: terms, rate: rate, cap: cap, shCap: shCap, mo: mo };
}

/* ---------- rendering ---------- */
function amLbls(keys) { return keys.map(tag).join(''); }
function amUrl(u) { return esc(u); }
function amChipFor(s) { return s === 'done' ? '<span class="chip ok">Complete</span>' : s === 'plan' ? '<span class="chip gold">Planned</span>' : '<span class="chip bad">Open</span>'; }
function amFmtGpa(v) { return v === null ? '--' : v.toFixed(2); }
function amNum(id, label, val, extra) { return '<label class="f">' + label + '<input type="number" inputmode="decimal" data-aid="' + id + '" value="' + esc(val) + '" ' + (extra || '') + '></label>'; }

function renderAmProgress(c) {
  var A = S.amedd, pctD = Math.min(100, c.completed / c.target * 100), pctP = Math.min(100, c.planned / c.target * 100);
  var ip = amIpapReqs(), ipDone = ip.filter(function (x) { return x[1] === 'done'; }).length, ae = amAecpTypical();
  $('#amProgress').innerHTML = '<div class="row sb"><h3>31 to 60 Credit Progress Tracker</h3><span class="chip gold">' + c.completed + ' of ' + c.target + ' credits</span></div>' +
    '<div class="tags">' + amLbls(['pw']) + '</div>' +
    '<div class="grid g3" style="margin-top:8px">' +
    amNum('start', 'Credits completed today (editable)', A.start, 'min="0" max="200" data-am="start"') + amNum('target', 'Credit target (60 for IPAP)', A.target, 'min="1" max="200" data-am="target"') +
    '<div class="kpi"><b>' + c.gap + '</b><span>credits still needed to reach ' + c.target + '</span></div></div>' +
    '<div class="bar two" style="margin-top:10px" role="img" aria-label="' + c.completed + ' completed, ' + c.planned + ' including planned, of ' + c.target + ' credits"><i class="pl" style="width:' + pctP + '%"></i><i class="dn" style="width:' + pctD + '%"></i></div>' +
    '<p class="tiny mut">Solid bar: completed. Light bar: completed plus planned courses.</p>' +
    '<div class="grid g3" style="margin-top:8px">' +
    '<div class="kpi"><b>' + c.doneB + '</b><span>new credits finished from the matrix</span></div>' +
    '<div class="kpi"><b>' + c.planB + '</b><span>credits planned in the matrix</span></div>' +
    '<div class="kpi"><b>' + c.flex + '</b><span>credits still unplanned (electives, JST, or any approved coursework)</span></div></div>' +
    '<div class="row" style="margin-top:8px"><span class="chip ' + (ipDone === ip.length ? 'ok' : 'gold') + '">IPAP required courses: ' + ipDone + ' of ' + ip.length + ' complete</span><span class="chip">Typical BSN prerequisites: ' + ae[0] + ' of ' + ae[1] + ' complete (school decides)</span></div>';
}
function amCell(c) { return '<div class="amcell"><div class="tags">' + amLbls(c[1]) + '</div><p class="small">' + esc(c[0]) + '</p></div>'; }
function renderAmProgram() {
  var v = S.amedd.view, mk = function (k, t) { return '<button type="button" class="btn sm' + (v === k ? ' gold' : '') + '" data-amview="' + k + '" aria-pressed="' + (v === k) + '">' + t + '</button>'; };
  var h = '<div class="row sb"><h3>Program Switcher: IPAP vs AECP</h3></div>' +
    '<div class="row" role="group" aria-label="Choose program view">' + mk('ipap', 'IPAP (PA, Fort Sam Houston)') + mk('aecp', 'AECP (Nursing / BSN)') + mk('both', 'Compare side by side') + '</div>' +
    '<p class="small mut" style="margin-top:8px">Checked against official Army pages on ' + AM_VERIFIED + ' (FY27 cycle). Dates and numbers change every year: confirm with an AMEDD recruiter, the AECP team, or your Education Center before you rely on them.</p>';
  if (v === 'ipap' || v === 'aecp') {
    var i = v === 'ipap' ? 1 : 2;
    h += '<div class="amtopics">' + AM_TOPICS.map(function (t) { return '<div class="amtopic"><h4>' + esc(t[0]) + '</h4>' + amCell(t[i]) + '</div>'; }).join('') + '</div>';
    h += '<h4 style="margin-top:12px">Official links</h4><ul class="list">' + AM_LINKS[v].map(function (l) { return '<li class="item"><span class="t"><a href="' + amUrl(l[1]) + '" target="_blank" rel="noopener">' + esc(l[0]) + '</a></span></li>'; }).join('') + '</ul>';
  } else {
    h += '<div class="amtopics">' + AM_TOPICS.map(function (t) { return '<div class="amtopic"><h4>' + esc(t[0]) + '</h4><div class="grid g2"><div><b class="small">IPAP</b>' + amCell(t[1]) + '</div><div><b class="small">AECP</b>' + amCell(t[2]) + '</div></div></div>'; }).join('') + '</div>';
  }
  $('#amProgram').innerHTML = h;
}
function amRowHtml(c, isA) {
  var r = amRow(c[0]), sh = isA ? amSHA(c) : amSH(c), id = c[0];
  var sel = isA ? '<select data-aid="st-' + id + '" data-amst="' + id + '" aria-label="Status for ' + esc(c[1]) + '"><option value="done"' + (r.st === 'done' ? ' selected' : '') + '>Completed</option><option value="none"' + (r.st !== 'done' ? ' selected' : '') + '>Not completed</option></select>'
    : '<select data-aid="st-' + id + '" data-amst="' + id + '" aria-label="Status for ' + esc(c[1]) + '"><option value="none"' + (r.st === 'none' ? ' selected' : '') + '>Not planned</option><option value="plan"' + (r.st === 'plan' ? ' selected' : '') + '>Planned</option><option value="done"' + (r.st === 'done' ? ' selected' : '') + '>Completed</option></select>';
  var gr = isA ? '' : '<select data-aid="g-' + id + '" data-amg="' + id + '" aria-label="Grade or target grade for ' + esc(c[1]) + '">' + AM_GR.map(function (g) { return '<option value="' + g[0] + '"' + (r.g === g[0] ? ' selected' : '') + '>' + g[1] + '</option>'; }).join('') + '</select>';
  var note = isA ? (id === 'math' ? 'IPAP needs College Algebra or higher. Statistics, intro or intermediate algebra will NOT count.' : id === 'sci' ? 'Survey science usually does not meet A&P or Chemistry requirements. Introduction to Chemistry will NOT count for IPAP.' : 'Included in your starting credits.') : (S.amedd.view === 'aecp' ? c[5] : c[4]);
  return '<div class="amc' + (r.st === 'done' ? ' fin' : '') + '"><div class="amn"><b>' + esc(c[1]) + '</b>' + (!isA && c[3] ? ' <span class="chip teal" style="font-size:.7rem;padding:0 7px">Science GPA</span>' : '') + '<div class="tiny mut">' + esc(note) + '</div></div>' +
    '<label class="amh">SH<input type="number" min="0" max="12" inputmode="numeric" data-aid="sh-' + id + '" data-amsh="' + id + (isA ? '" data-a="1' : '') + '" value="' + sh + '" aria-label="Credit hours for ' + esc(c[1]) + '"></label>' + sel + gr + '</div>';
}
function renderAmMatrix(c) {
  var A = S.amedd, ip = amIpapReqs();
  var h = '<div class="row sb"><h3>Prerequisite Matrix</h3><span class="chip">' + c.completed + ' completed, ' + c.planned + ' with planned</span></div><div class="tags">' + amLbls(['vp', 'nrc']) + '</div>' +
    '<p class="small mut">Set each course to Planned or Completed, pick a grade (actual, or the grade you are aiming for), and your totals recalculate. Use the preset buttons to start from a program, then adjust. Hours default to the lab version of each course.</p>' +
    '<div class="row"><button class="btn sm" type="button" data-ampreset="ipap">Preset: IPAP prerequisites</button><button class="btn sm" type="button" data-ampreset="aecp">Preset: typical BSN prerequisites</button></div>' +
    '<h4 style="margin-top:12px">Completed Gen-Ed (already inside your ' + c.start + ' starting credits)</h4>' +
    '<div class="amlist">' + AM_A.map(function (a) { return amRowHtml(a, true); }).join('') +
    '<div class="amc fin"><div class="amn"><b>Leadership, professional development, and other credits</b><div class="tiny mut">Balance of your starting credits (' + c.start + ' minus the rows above). Includes JST or ACE credit if that is how you earned them. JST credit only counts toward the 30 flexible IPAP hours, not the 30 required in-residence hours.</div></div><span class="chip">' + c.lpd + ' SH</span></div></div>' +
    '<label class="f" style="flex-direction:row;align-items:center;gap:10px;min-height:44px;margin-top:8px"><input type="checkbox" data-aid="mathCA" data-ammath="1"' + (A.mathCA ? ' checked' : '') + '> My completed math is College Algebra or higher (with C or better)</label>' +
    '<h4 style="margin-top:12px">Remaining Required Science and Core Prerequisites</h4>' +
    '<div class="amlist">' + AM_B.map(function (b) { return amRowHtml(b, false); }).join('') + '</div>' +
    '<h4 style="margin-top:12px">IPAP required course check</h4><div class="amreq">' + ip.map(function (x) { return '<div class="item"><span class="t">' + esc(x[0]) + '</span>' + amChipFor(x[1]) + '</div>'; }).join('') + '</div>' +
    '<p class="tiny mut">IPAP rule: letter grade C or better (C- or lower does not count), no waiver for these courses, and courses on the mandatory list must be taken in residence at an accredited school (online counts). <a href="https://recruiting.army.mil/armypa/" target="_blank" rel="noopener">Official IPAP page</a></p>';
  $('#amMatrix').innerHTML = h;
}
function renderAmGpa(c) {
  var g = S.amedd.gpa, chip = function (v, min, name, src) { if (v === null) return '<span class="chip">' + name + ': enter grades</span>'; return '<span class="chip ' + (v >= min ? 'ok' : 'bad') + '">' + name + ' ' + v.toFixed(2) + (v >= min ? ' meets ' : ' below ') + min.toFixed(1) + ' (' + src + ')</span>'; };
  $('#amGpa').innerHTML = '<div class="row sb"><h3>Grade and GPA Estimator</h3></div><div class="tags">' + amLbls(['vp', 'ai']) + '</div>' +
    '<p class="small mut">Science GPA makes or breaks an AMEDD board. Enter your current numbers (optional) and the grades above. This is an estimate: the University of Nebraska calculates the official IPAP GPA, and the nursing school calculates the AECP GPA.</p>' +
    '<div class="grid g2">' + amNum('gcum', 'Current cumulative GPA (all colleges)', g.cum, 'step="0.01" min="0" max="4"') + amNum('gcumHrs', 'Graded credit hours behind that GPA', g.cumHrs, 'min="0" max="200"') +
    amNum('gsci', 'Current science GPA (last 10 years)', g.sci, 'step="0.01" min="0" max="4"') + amNum('gsciHrs', 'Science credit hours behind that GPA', g.sciHrs, 'min="0" max="200"') + '</div>' +
    '<div class="grid g3" style="margin-top:10px"><div class="kpi"><b>' + amFmtGpa(c.cum) + '</b><span>projected cumulative GPA</span></div><div class="kpi"><b>' + amFmtGpa(c.sci) + '</b><span>projected science GPA</span></div><div class="kpi"><b>' + (c.haveGrades ? 'Live' : 'Waiting') + '</b><span>' + (c.haveGrades ? 'includes your matrix grades' : 'pick grades in the matrix') + '</span></div></div>' +
    '<div class="row" style="margin-top:8px">' + chip(c.cum, 2.5, 'IPAP cumulative', 'IPAP min') + chip(c.sci, 3.0, 'IPAP science', 'IPAP min') + chip(c.cum, 3.0, 'AECP cumulative', 'AECP min, waiverable') + '</div>' +
    (c.bad.length ? '<div class="note warn" style="margin-top:8px"><b>Grade warning:</b> ' + esc(c.bad.join(', ')) + '. For IPAP, C- or lower does not count toward the required courses. A D or F on a TA course is recouped (you repay the tuition).</div>' : '');
}
function amFmtD(d) { return d.toLocaleDateString(undefined, { month: 'short', year: 'numeric' }); }
function renderAmPlan() {
  var P = S.amedd.plan, pl = amPlan(), A = S.amedd, T = pl.terms, rate = pl.rate;
  var opt = function (v, cur, lab) { return '<option value="' + v + '"' + (+cur === v ? ' selected' : '') + '>' + lab + '</option>'; };
  var rows = T.length ? T.map(function (t) {
    return '<div class="amc"><div class="amn"><b>Term ' + t.n + ': ' + amFmtD(t.d) + ' (FY' + String(t.fy).slice(2) + ')</b><div class="tiny mut">' + t.courses.map(function (c) { return esc(c[1]); }).join(' + ') + '</div></div><span class="chip">' + t.sh + ' SH</span><span class="chip ok">TA ~$' + Math.round(t.covered).toLocaleString() + '</span>' + (t.oop > 0 ? '<span class="chip bad">You ~$' + Math.round(t.oop).toLocaleString() + '</span>' : '') + (t.sci > 1 ? '<span class="chip gold">2 lab sciences</span>' : '') + '</div>';
  }).join('') : '<p class="small mut">Mark courses as Planned in the matrix to build a term-by-term plan.</p>';
  var last = T.length ? T[T.length - 1] : null, mar1 = new Date(2027, 2, 1), oct1 = new Date(2027, 9, 1), pending = T.filter(function (t) { return t.end > mar1; }).reduce(function (a, t) { return a + t.courses.length; }, 0);
  var msg = '';
  if (last) {
    if (last.end <= mar1) msg = '<span class="chip ok">Estimated finish ' + amFmtD(last.end) + ': before the FY27 IPAP deadline (1 Mar 2027)</span>';
    else if (pending <= 3 && last.end <= oct1) msg = '<span class="chip gold">Estimated finish ' + amFmtD(last.end) + ': FY27 IPAP only through Academic Delay (3 or fewer classes pending, done by 1 Oct 2027). Coursework after 1 Mar 2027 does not count toward GPA.</span>';
    else msg = '<span class="chip bad">Estimated finish ' + amFmtD(last.end) + ': plan for the next cycle (FY28 dates not published yet)</span>';
  }
  var totTA = T.reduce(function (a, t) { return a + t.covered; }, 0), totOop = T.reduce(function (a, t) { return a + t.oop; }, 0);
  $('#amPlan').innerHTML = '<div class="row sb"><h3>Semester Sequencing and ArmyIgnitED TA Planner</h3></div><div class="tags">' + amLbls(['pw', 'vp', 'nrc']) + '</div>' +
    '<p class="small mut">Pairs one lab science with one lighter course per term so science GPA stays protected, then estimates TA by fiscal year (1 Oct to 30 Sep). TA is $' + rate + ' per SH, up to $' + pl.cap.toLocaleString() + ' and ' + pl.shCap + ' SH per FY, tuition only (no fees), no rollover. Verified in Army Education Services material (Feb and Sep 2026); confirm the current FY limits with your Education Center.</p>' +
    '<div class="grid g3">' + '<label class="f">First term starts<input type="date" data-aid="pstart" data-amp="start" value="' + esc(P.start) + '"></label>' +
    '<label class="f">Terms per year<select data-aid="ptpy" data-amp="tpy">' + opt(2, P.tpy, '2 (semesters)') + opt(3, P.tpy, '3 (fall, spring, summer)') + opt(4, P.tpy, '4 (quarters or 8-week blocks)') + '</select></label>' +
    '<label class="f">Lab sciences per term<select data-aid="psci" data-amp="sci">' + opt(1, P.sci, '1 (recommended)') + opt(2, P.sci, '2 (heavier)') + '</select></label>' +
    '<label class="f">Lighter courses per term<select data-aid="plight" data-amp="light">' + opt(1, P.light, '1') + opt(2, P.light, '2') + opt(0, P.light, '0') + '</select></label>' +
    amNum('ptuit', 'School tuition per SH ($, set to your school)', P.tuition, 'min="0" data-ampn="tuition"') + amNum('pcap', 'TA semester hour cap per FY', P.shCap, 'min="1" max="60" data-ampn="shCap"') + '</div>' +
    '<p class="tiny mut">TA rate and dollar cap per FY come from the Education tools on the Promotion tab (currently $' + rate + ' per SH and $' + pl.cap.toLocaleString() + ').</p>' +
    '<div class="amlist" style="margin-top:10px">' + rows + '</div>' +
    (last ? '<div class="grid g3" style="margin-top:10px"><div class="kpi"><b>' + T.length + '</b><span>terms to finish planned courses</span></div><div class="kpi"><b>$' + Math.round(totTA).toLocaleString() + '</b><span>estimated TA covered</span></div><div class="kpi"><b>$' + Math.round(totOop).toLocaleString() + '</b><span>estimated out of pocket</span></div></div><div class="row" style="margin-top:8px">' + msg + '</div>' : '') +
    '<h4 style="margin-top:14px">Before you enroll in any prerequisite</h4><ul class="small amul">' +
    '<li>Check JST transfer credit at the Education Center first, and request an official JST to your school (free, jst.doded.mil). JST credit helps with the 30 flexible IPAP hours, not the 30 required in-residence hours. <span class="lbl lbl-v">Verified Program Requirement</span></li>' +
    '<li>Lab sciences (A&amp;P, Chemistry): plan on accredited college courses with letter grades, not CLEP or DSST. The IPAP page authorizes CLEP and AP only for English and College Algebra. For AECP, the nursing school decides what it accepts. <span class="lbl lbl-v">Verified Program Requirement</span> <span class="lbl lbl-nlc">Needs Official Recruiter or Education Center Confirmation</span></li>' +
    '<li>Get the receiving school to confirm in writing that your lab course transfers before you pay or request TA. <span class="lbl lbl-nlc">Needs Official Recruiter or Education Center Confirmation</span></li>' +
    '<li>Use an accredited school that participates in ArmyIgnitED. TA pays only for courses on your degree plan (prerequisites can count). An evaluated degree plan is required after requesting TA for two classes. Submit each TA request ahead of the start date (installation guidance cites 8 business days). <span class="lbl lbl-nlc">Needs Official Recruiter or Education Center Confirmation</span></li>' +
    '<li>Undergraduate TA grades below C- are recouped, so a failed science course costs you money and GPA. Withdraw within the school and TA deadlines if you are failing. <span class="lbl lbl-v">Verified Program Requirement</span></li>' +
    '<li>For AECP, bring a written prerequisite memo from the nursing school to the Education Center to fund prerequisites. <span class="lbl lbl-nlc">Needs Official Recruiter or Education Center Confirmation</span></li></ul>' +
    '<p class="tiny mut"><a href="https://armyignited.cce.af.mil/" target="_blank" rel="noopener">ArmyIgnitED portal</a> | <a href="https://jst.doded.mil/" target="_blank" rel="noopener">Request JST</a> | <a href="https://clep.collegeboard.org/clep-military-benefits" target="_blank" rel="noopener">CLEP military benefits</a></p>';
}
function amTrim(t) { return t.length > 140 ? t.slice(0, 137) + '...' : t; }
function amAddHub(cat, text, due) {
  text = amTrim(text);
  var dup = S.items.some(function (x) { return x.cat === cat && x.t === text && x.st !== 'done'; });
  if (dup) { toast('Already on your Daily Hub'); return; }
  S.items.push({ id: uid(), cat: cat, t: text, due: due || '', st: 'open', rolled: 0, added: dkey() });
  save(); renderQueues(); buildBrief(); renderAmQuick();
  toast('Added to Daily Hub: ' + ({ admin: 'Admin Actions', train: 'Training and PD', clarify: 'Clarification' }[cat] || 'Brief'));
}
function amOnHub(cat, text) { text = amTrim(text); return S.items.some(function (x) { return x.cat === cat && x.t === text && x.st !== 'done'; }); }
function renderAmPacket() {
  var pk = S.amedd.packet, n = AM_PACKET.filter(function (p) { return pk[p[0]]; }).length, hubBtn = function (cat, text) { return '<button class="btn sm" type="button" data-amhub="' + esc(text) + '" data-amcat="' + cat + '">' + (amOnHub(cat, text) ? 'On Daily Hub' : 'Add to Daily Hub') + '</button>'; };
  $('#amPacket').innerHTML = '<div class="row sb"><h3>Standout Packet Checklist</h3><span class="chip gold">' + n + ' of ' + AM_PACKET.length + ' done</span></div><div class="tags">' + amLbls(['vp', 'ai', 'pw']) + '</div>' +
    '<p class="small mut">Both boards are competitive. Items marked Verified are on the official pages. The IPAP page says the board gives preference to higher SAT and PA-CAT scores. Check items off as you finish them, or push them to your Daily Hub Morning Brief.</p>' +
    '<div class="bar" aria-hidden="true"><i style="width:' + Math.round(n / AM_PACKET.length * 100) + '%"></i></div>' +
    '<label class="f" style="max-width:240px;margin-top:10px">Due date for tasks you add (optional)<input type="date" data-aid="amdue" data-amdue="1" value="' + esc(S.amedd.due || '') + '"></label>' +
    '<ul class="list" style="margin-top:10px">' + AM_PACKET.map(function (p) {
      var on = !!pk[p[0]]; return '<li class="item amp' + (on ? ' done' : '') + '"><input type="checkbox" data-aid="pk-' + p[0] + '" data-ampk="' + p[0] + '"' + (on ? ' checked' : '') + ' aria-label="Mark done: ' + esc(p[1]) + '"><span class="t">' + esc(p[1]) + ' <span class="chip">' + p[2] + '</span> ' + amLbls(p[3]) + '</span>' + hubBtn(p[5], p[4]) + '</li>';
    }).join('') + '</ul>';
}
function renderAmNext() {
  var hub = function (cat, text) { return '<button class="btn gold sm" type="button" data-amhub="' + esc(text) + '" data-amcat="' + cat + '">' + (amOnHub(cat, text) ? 'On Daily Hub' : 'Add to Daily Hub') + '</button>'; };
  $('#amNext').innerHTML = '<div class="row sb"><h3>Key Next Steps</h3><button class="btn sm" type="button" data-amall="1">Add all to Daily Hub</button></div><div class="tags">' + amLbls(['pw']) + '</div>' +
    '<p class="small mut">Push these straight into your Daily Hub Morning Brief. They land in Admin Actions, Training and PD, or Leadership Clarification so they roll forward until done.</p>' +
    '<ul class="list">' + AM_NEXT.map(function (n) { return '<li class="item"><span class="t">' + esc(n[0]) + ' ' + amLbls(n[3]) + '</span>' + hub(n[2], n[1]) + '</li>'; }).join('') + '</ul>';
}
function renderAmSources() {
  $('#amSources').innerHTML = '<h3>Sources and Verification</h3><div class="tags">' + amLbls(['vp', 'nrc']) + '</div>' +
    '<p class="small mut">Checked ' + AM_VERIFIED + ' against the official pages below. Anything that changes by university or by each year\'s MILPER message is marked for confirmation. When this tab and an official page disagree, the official page wins. FY28 cycle dates were not published when this was checked.</p>' +
    '<ul class="list">' + AM_SOURCES.map(function (s) { return '<li class="item"><span class="t"><a href="' + amUrl(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + '</a><div class="tiny mut">' + esc(s[2]) + '</div></span></li>'; }).join('') + '</ul>' +
    '<p class="tiny mut">Planning aid only. Not affiliated with the Army, MEDCoE, USAREC, or any school. Do not enter SSNs, DOD ID numbers, medical details, or transcripts here.</p>';
}
function renderAmQuick() {
  var el = $('#amQuick'); if (!el || !S.amedd) return;
  var c = amCalc(), ip = amIpapReqs(), d = ip.filter(function (x) { return x[1] === 'done'; }).length;
  el.innerHTML = '<div class="row sb"><h3>AMEDD Pathway</h3><span class="chip gold">' + c.completed + ' of ' + c.target + ' credits</span></div><div class="tags">' + amLbls(['pw', 'vp']) + '</div>' +
    '<p class="small mut">' + c.gap + ' credits to go for a competitive IPAP or AECP packet. IPAP required courses: ' + d + ' of ' + ip.length + ' complete.</p>' +
    '<div class="bar two" aria-hidden="true"><i class="pl" style="width:' + Math.min(100, c.planned / c.target * 100) + '%"></i><i class="dn" style="width:' + Math.min(100, c.completed / c.target * 100) + '%"></i></div>' +
    '<div class="row" style="margin-top:10px"><button class="btn gold" type="button" data-goto="amedd">Open AMEDD Pathway</button></div>';
}
function renderAmedd() {
  if (!S.amedd) return;
  var ae = document.activeElement, aid = ae && ae.getAttribute ? ae.getAttribute('data-aid') : null, c = amCalc();
  renderAmProgress(c); renderAmProgram(); renderAmMatrix(c); renderAmGpa(c); renderAmPlan(); renderAmPacket(); renderAmNext(); renderAmSources(); renderAmQuick();
  if (aid) { var n = $('#tab-amedd [data-aid="' + aid + '"]'); if (n) n.focus(); }
}
(function amWire() {
  var root = $('#tab-amedd');
  root.addEventListener('change', function (e) {
    var t = e.target, A = S.amedd, v;
    if (t.hasAttribute('data-am')) { var k = t.getAttribute('data-am'); A[k] = Math.max(0, +t.value || 0); }
    else if (t.hasAttribute('data-amst')) { amRow(t.getAttribute('data-amst')).st = t.value; }
    else if (t.hasAttribute('data-amg')) { amRow(t.getAttribute('data-amg')).g = t.value; }
    else if (t.hasAttribute('data-amsh')) { v = t.value === '' ? '' : Math.max(0, +t.value || 0); if (t.hasAttribute('data-a')) A.hrsA[t.getAttribute('data-amsh')] = v; else A.shA[t.getAttribute('data-amsh')] = v; }
    else if (t.hasAttribute('data-ammath')) { A.mathCA = t.checked; if (t.checked && amRow('alg').st === 'plan') amRow('alg').st = 'none'; }
    else if (t.getAttribute('data-aid') === 'gcum') A.gpa.cum = t.value;
    else if (t.getAttribute('data-aid') === 'gcumHrs') A.gpa.cumHrs = +t.value || 0;
    else if (t.getAttribute('data-aid') === 'gsci') A.gpa.sci = t.value;
    else if (t.getAttribute('data-aid') === 'gsciHrs') A.gpa.sciHrs = +t.value || 0;
    else if (t.hasAttribute('data-amp')) { A.plan[t.getAttribute('data-amp')] = t.type === 'date' ? t.value : +t.value; }
    else if (t.hasAttribute('data-ampn')) { A.plan[t.getAttribute('data-ampn')] = Math.max(0, +t.value || 0); }
    else if (t.hasAttribute('data-ampk')) { A.packet[t.getAttribute('data-ampk')] = t.checked; }
    else if (t.hasAttribute('data-amdue')) { A.due = t.value; }
    else return;
    save(); renderAmedd(); buildBrief();
  });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var A = S.amedd;
    if (b.hasAttribute('data-amview')) { A.view = b.getAttribute('data-amview'); save(); renderAmedd(); }
    else if (b.hasAttribute('data-ampreset')) { var prog = b.getAttribute('data-ampreset'), keep = A.rows; A.rows = amPreset(prog); AM_B.forEach(function (c) { if (keep[c[0]] && keep[c[0]].st === 'done') A.rows[c[0]].st = 'done'; if (keep[c[0]] && keep[c[0]].g) A.rows[c[0]].g = keep[c[0]].g; }); AM_A.forEach(function (a) { if (keep[a[0]]) A.rows[a[0]].st = keep[a[0]].st; }); A.view = prog; save(); renderAmedd(); toast('Preset applied. Completed courses and grades were kept.'); }
    else if (b.hasAttribute('data-amhub')) { amAddHub(b.getAttribute('data-amcat'), b.getAttribute('data-amhub'), A.due); renderAmedd(); }
    else if (b.hasAttribute('data-amall')) { var added = 0; AM_NEXT.forEach(function (n) { if (!amOnHub(n[2], n[1])) { S.items.push({ id: uid(), cat: n[2], t: amTrim(n[1]), due: A.due || '', st: 'open', rolled: 0, added: dkey() }); added++; } }); save(); renderQueues(); buildBrief(); renderAmedd(); toast(added ? added + ' steps added to Daily Hub' : 'All steps are already on your Daily Hub'); }
  });
  document.addEventListener('click', function (e) { var g = e.target.closest('[data-goto]'); if (g) { showTab(g.getAttribute('data-goto')); } });
})();

/* ---------- render orchestration ---------- */
function renderDerived() { renderProfile(); renderPPW(); renderEdu(); buildBrief(); renderAmQuick(); }
function renderAll() { syncInputs(); renderProfile(); renderQueues(); syncMemo(); renderMemoDrafts(); renderTpl(); renderChecks(); renderRegs(); renderCiteLog(); renderAwards(); renderPPW(); renderBoard(); renderCounsel(); renderDrills(); renderLib(); renderTraining(); renderEdu(); renderRanks(); renderOfficer(); renderCheckins(); renderAmedd(); buildBrief(); renderShortcut(); }

/* ---------- boot ---------- */
load(); applyTheme(); applyBanner(); fillTags(); initBoard(); initBullets(); renderPrompts(); renderAwards();
$('#trWin').value = S.trainWin || 30;
renderAll(); syncInputs();
var h = (location.hash || '').slice(1); if (h === 'mission') h = 'home'; if (TABS.indexOf(h) >= 0) showTab(h, false); else showTab('home', false);
window.addEventListener('pagehide', function () { if (bd.running) stopTimer(true); });
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) { navigator.serviceWorker.register('sw.js').catch(function () {}); }
window.__mil = { buildICS: buildICS, ppw: function () { return ppwCalc(S); }, aft: aftPoints, memo: buildMemo, trainCounts: trainCounts, amedd: function () { return { calc: amCalc(), plan: amPlan(), ipap: amIpapReqs() }; } };
})();
