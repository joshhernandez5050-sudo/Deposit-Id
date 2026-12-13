(() => {
  'use strict';

  /* ---------- Logic (pure) ---------- */
  const SEQ = ['hexane', 'xylene', 'water', 'hcl', 'converter'];
  const ORDER = ['hexane', 'xylene', 'water', 'hcl', 'fizz', 'h2s', 'converter'];
  const TESTS = {
    hexane: { act: 'Add hexane to the sample.', n: 1, title: 'Hexane',
      before: 'Waxy, soft or greasy solid, often white to tan or oil-coated. Wax crystals can look like plates, needles or a smooth paste.',
      pos: 'The solid softens, dissolves or breaks down into the solvent. The liquid darkens if oil came with the sample.' },
    xylene: { act: 'Pour off the liquid, then add xylene.', n: 2, title: 'Xylene',
      before: 'Dark brown to black, brittle, friable solid. It can look like shiny black particles and has no clear melting point.',
      pos: 'Dissolves in xylene to give a dark solution. It does not dissolve in hexane, so it passes test 1.' },
    water: { act: 'Pour off the liquid, then add fresh water.', n: 3, title: 'Fresh water',
      before: 'White or clear crystals, or a salty crust. Typical appearance from general knowledge; not source-checked.',
      pos: 'Crystals disappear into the water and the liquid stays clear. If the solid is still oil-coated, water may not reach it, so a "no change" can be the coating.' },
    hcl: { act: 'Pour off the liquid, then add 15% hydrochloric acid.', n: 4, title: 'Hydrochloric acid', hazard: true,
      before: 'White to off-white scale or gritty powder (calcium carbonate), tan to brown crystals (iron carbonate), or black, fine, powdery or flaky solid (iron sulfide).',
      pos: 'Dissolves. Calcium carbonate fizzes steadily as CO2 is released. Iron carbonate may bubble only weakly or slowly in cold acid. Iron sulfide releases H2S as it dissolves, and the solution can turn yellow.' },
    converter: { act: 'Pour off the liquid, add 1:1 converter:water, and let it soak 4 to 6 hours.', n: 5, title: 'Converter soak (1:1 converter:water, 4 to 6 hours)',
      before: 'Hard white, gray or off-white scale. Slowly formed scale can be dense.',
      pos: 'The solid reacts and fluffs or swells. If nothing changes, examine the remaining solid.' }
  };

  function nextTest(a, more, stop) {
    if (stop) return null;
    for (const id of SEQ) {
      const v = a[id];
      if (v === undefined) return id;
      if (id === 'hcl' && (v === 'yes' || v === 'partial')) {
        if (a.fizz === undefined) return 'fizz';
        if (a.h2s === undefined) return 'h2s';
      }
      if (v === 'yes' && !more) return null;
    }
    return null;
  }

  function findings(a) {
    const out = [], lvl = v => v === 'partial' ? 'partly dissolved' : 'dissolved';
    if (a.hexane === 'yes' || a.hexane === 'partial') out.push(['Paraffin / wax', lvl(a.hexane)]);
    if (a.xylene === 'yes' || a.xylene === 'partial') out.push(['Asphaltene', lvl(a.xylene)]);
    if (a.water === 'yes' || a.water === 'partial') out.push(['Water-soluble salt (likely NaCl)', lvl(a.water)]);
    if ((a.hcl === 'yes' || a.hcl === 'partial') && a.fizz && a.h2s) {
      const l = lvl(a.hcl);
      if (a.h2s === 'yes') {
        out.push(['FeS (iron sulfide)', l]);
        if (a.fizz === 'strong') out.push(['CaCO3 (calcium carbonate), possible', 'strong fizzing also seen, so a mixed deposit is likely']);
      } else if (a.fizz === 'strong') out.push(['CaCO3 (calcium carbonate)', l]);
      else if (a.fizz === 'weak') out.push(['FeCO3 (iron carbonate)', l]);
      else out.push(['Acid-soluble solid, no fizz and no H2S', 'possibly iron oxide or another solid; confirm with a lab']);
    }
    if (a.converter === 'yes' || a.converter === 'partial') out.push(['CaSO4 (calcium sulfate)', a.converter === 'partial' ? 'partial reaction' : 'reacted / fluffed']);
    if (a.converter === 'no') out.push(['Remaining solid: appears to be sand or clay', 'examine solid before calling it']);
    return out;
  }

  const NOTE = {
    'Paraffin / wax': 'Wax that came out of the oil, often in cold spots.',
    'Asphaltene': 'Heavy oil fraction that dropped out of the oil.',
    'Water-soluble salt (likely NaCl)': 'Salt from produced water. Other soluble salts would also dissolve.',
    'CaCO3 (calcium carbonate)': 'Common mineral scale. It forms when CO2 leaves the water and the pH rises, often at chokes, heaters and treaters.',
    'CaCO3 (calcium carbonate), possible': 'Common mineral scale. It forms when CO2 leaves the water and the pH rises, often at chokes, heaters and treaters.',
    'FeS (iron sulfide)': 'Corrosion and H2S by-product. It can ignite when dry, so keep it wet and keep acid away outside the lab.',
    'FeCO3 (iron carbonate)': 'Corrosion product, often linked to CO2 corrosion. It reacts more slowly with acid than calcium carbonate.',
    'CaSO4 (calcium sulfate)': 'Hard mineral scale (gypsum or anhydrite type).'
  };
  const isDone = (a, more, stop) => nextTest(a, more, stop) === null && SEQ.some(id => a[id] !== undefined);
  const canContinue = (a, more, stop) => isDone(a, more, stop) && !more && SEQ.some(id => a[id] === 'yes' || a[id] === 'partial') && SEQ.some(id => a[id] === undefined);
  const clearAfter = (a, id) => { ORDER.slice(ORDER.indexOf(id) + 1).forEach(k => delete a[k]); };
  const LABEL = { yes: 'Dissolved / reacted', partial: 'Partly', no: 'No change', strong: 'Strong fizzing', weak: 'Weak or slow bubbling', none: 'No fizzing' };

  const KC = { 'Paraffin / wax': '#b08a4a', 'Asphaltene': '#6b4a35', 'Water-soluble salt (likely NaCl)': '#3b7ea1', 'CaCO3 (calcium carbonate)': '#6b7fa8', 'CaCO3 (calcium carbonate), possible': '#6b7fa8', 'CaSO4 (calcium sulfate)': '#8a6bb0', 'FeCO3 (iron carbonate)': '#b5532f', 'FeS (iron sulfide)': '#a2322a' };
  const lc = s => String(LABEL[s] || '').toLowerCase();
  function why(name, a) {
    const acid = () => `HCl: ${lc(a.hcl)}; ${lc(a.fizz)}; H2S ${a.h2s === 'yes' ? 'detected' : 'not detected'}`;
    if (name === 'Paraffin / wax') return `Hexane: ${lc(a.hexane)}.`;
    if (name === 'Asphaltene') return `Xylene: ${lc(a.xylene)}${a.hexane ? '; hexane: ' + lc(a.hexane) : ''}.`;
    if (name.startsWith('Water-soluble')) return `Fresh water: ${lc(a.water)}.`;
    if (name.startsWith('FeS') || name.startsWith('CaCO3') || name.startsWith('FeCO3')) return acid() + '.';
    if (name.startsWith('CaSO4')) return `Converter soak: ${lc(a.converter)}.`;
    if (name.startsWith('Acid-soluble')) return acid() + '.';
    if (name.startsWith('Remaining')) return 'Converter soak: no change after the earlier tests.';
    return '';
  }

  if (typeof module !== 'undefined') module.exports = { ORDER, SEQ, nextTest, findings, isDone, canContinue, clearAfter, why, LABEL };
  if (typeof document === 'undefined') return;

  /* ---------- State ---------- */
  const KEY = 'depositId.v2';
  const stamp = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const today = () => stamp().slice(0, 10);
  const nextSample = () => { let n = 0; try { n = (+localStorage.getItem('depositId.seq') || 0) + 1; localStorage.setItem('depositId.seq', n); } catch (_) {} return 'DEP-' + String(n).padStart(4, '0'); };
  const blank = (numbered) => ({ id: uid(), open: '', sample: numbered ? nextSample() : '', source: '', date: numbered ? today() : '', basis: 'bench', a: {}, notes: '', more: false, stop: false, ppe: false, ppm: '', timer: null });
  let S = null;
  try { const r = JSON.parse(localStorage.getItem(KEY) || 'null'); if (r && r.a) { S = Object.assign(blank(), r); if (!S.id) S.id = uid(); } } catch (_) {}
  if (!S) S = blank(true);
  const HK = 'depositId.history';
  const loadH = () => { try { return JSON.parse(localStorage.getItem(HK) || '[]'); } catch (_) { return []; } };
  const saveH = h => { try { localStorage.setItem(HK, JSON.stringify(h.slice(0, 100))); } catch (_) {} };
  function upsertHistory() {
    if (!isDone(S.a, S.more, S.stop)) return;
    const h = loadH().filter(x => x.id !== S.id);
    h.unshift(Object.assign({}, S, { saved: stamp() })); saveH(h);
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const app = document.getElementById('app');

  /* ---------- Sample photos (IndexedDB) ---------- */
  const idb = () => new Promise((res, rej) => { const r = indexedDB.open('depositId', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'k' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const idbDo = (mode, fn) => idb().then(db => new Promise((res, rej) => { const tx = db.transaction('photos', mode), st = tx.objectStore('photos'), rq = fn(st); tx.oncomplete = () => res(rq && rq.result); tx.onerror = () => rej(tx.error); }));
  const shrink = file => new Promise((res, rej) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => { const m = 900, k = Math.min(1, m / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', 0.8)); };
    img.onerror = rej; img.src = u;
  });
  const addPhoto = async file => { const d = await shrink(file); await idbDo('readwrite', s => s.put({ k: S.id + ':' + Date.now(), sid: S.id, d })); showPhotos(); };
  const delPhoto = k => idbDo('readwrite', s => s.delete(k)).then(showPhotos);
  const getPhotos = sid => idbDo('readonly', s => s.getAll()).then(a => (a || []).filter(p => p.sid === sid));
  function showPhotos() {
    const box = document.getElementById('attached'); if (!box) return;
    getPhotos(S.id).then(ps => { box.innerHTML = ps.map(p => `<div class="thumb"><img src="${p.d}" alt="Sample photo"><button type="button" data-delphoto="${esc(p.k)}" aria-label="Remove photo">×</button></div>`).join(''); }).catch(() => {});
  }

  /* ---------- Views ---------- */
  function progress() {
    const cur = nextTest(S.a, S.more, S.stop), done = isDone(S.a, S.more, S.stop);
    const segs = SEQ.map((id, i) => {
      const answered = S.a[id] !== undefined;
      const here = id === cur || ((cur === 'h2s' || cur === 'fizz') && id === 'hcl');
      const cls = here ? 'cur' : answered ? 'ans' : done ? 'skip' : '';
      return `<li class="${cls}"><span>${i + 1}</span></li>`;
    }).join('');
    const label = done ? 'Done' : (cur === 'h2s' || cur === 'fizz') ? `Acid reaction (test 4 of ${SEQ.length})` : `Test ${TESTS[cur].n} of ${SEQ.length}`;
    return `<ol class="steps" aria-label="Progress">${segs}</ol><p class="stepnum" id="stepnum">${label}</p>`;
  }

  function photos(id, t) {
    const fig = (kind, label) => `<figure><img src="photos/${id}-${kind}.jpg" alt="Example photo: ${esc(t.title)} test, ${label.toLowerCase()}" loading="lazy" onerror="this.closest('figure').remove()"><figcaption>${label}</figcaption></figure>`;
    return `<div class="photos">${fig('before', 'Before')}${fig('after', 'After (positive)')}</div>`;
  }

  const REVIEW = 'not yet reviewed by a lab chemist. Bench screen only.';
  const HOUR = 3600000;
  const hm = ms => { const m = Math.max(0, Math.floor(ms / 60000)); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };
  const clock = t => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  function timerBlock() {
    if (!S.timer) return '<div class="timer"><button class="btn ghost sm" type="button" data-act="timer">Start soak timer (4 to 6 h)</button><p class="small muted">Saved on this device. Add it to your calendar for an alarm that works with the app closed.</p></div>';
    return `<div class="timer"><b id="tleft" role="status"></b><div class="btns"><button class="btn ghost sm" type="button" data-act="ics">Add to calendar</button><button class="btn ghost sm" type="button" data-act="timerstop">Cancel timer</button></div></div>`;
  }
  function timerText() {
    if (!S.timer) return '';
    const el = Date.now() - S.timer.start;
    if (el < 4 * HOUR) return `Soaking ${hm(el)}. Check from ${clock(S.timer.start + 4 * HOUR)}, latest ${clock(S.timer.start + 6 * HOUR)}.`;
    if (el < 6 * HOUR) return `Ready to check. Soaked ${hm(el)}; 6 h at ${clock(S.timer.start + 6 * HOUR)}.`;
    return `Soak window passed (${hm(el)}). Check the sample now.`;
  }
  function tick() {
    const t = document.getElementById('tleft'); if (t) t.textContent = timerText();
    if (S.timer && !S.timer.notified && Date.now() - S.timer.start >= 4 * HOUR) {
      S.timer.notified = true; save();
      const msg = 'Converter soak reached 4 h. Check the sample' + (S.sample ? ' ' + S.sample : '') + '.';
      try { if ('Notification' in window && Notification.permission === 'granted') { navigator.serviceWorker && navigator.serviceWorker.ready ? navigator.serviceWorker.ready.then(r => r.showNotification('Deposit ID', { body: msg, icon: 'icons/icon-192.png', tag: 'soak' })) : new Notification('Deposit ID', { body: msg }); } } catch (_) {}
      toast(msg);
    }
  }
  setInterval(tick, 30000);
  const icsStamp = t => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  function icsText() {
    const s = S.timer.start + 4 * HOUR, e = S.timer.start + 6 * HOUR, n = S.sample || 'sample';
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Deposit ID//EN', 'BEGIN:VEVENT', `UID:${S.id}@deposit-id`, `DTSTAMP:${icsStamp(Date.now())}`, `DTSTART:${icsStamp(s)}`, `DTEND:${icsStamp(e)}`, `SUMMARY:Check converter soak (${n})`, 'DESCRIPTION:Converter soak reached 4 h. Examine the solid.', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Check converter soak', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }
  function getFile(name, type, text) { return new File([text], name, { type }); }
  function saveBlob(name, type, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }

  /* ---------- CSV backup ---------- */
  const COLS = ['id', 'saved', 'sample', 'source', 'date', 'basis', 'findings', 'h2s_ppm', 'notes', 'answers_json'];
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  function toCSV(list) {
    return [COLS.join(',')].concat(list.map(x => [x.id, x.saved || '', x.sample, x.source, x.date, x.basis, findings(x.a).map(y => `${y[0]} (${y[1]})`).join('; '), x.ppm, x.notes, JSON.stringify({ a: x.a, more: !!x.more, stop: !!x.stop })].map(q).join(','))).join('\r\n');
  }
  function parseCSV(t) {
    const rows = []; let r = [], c = '', inq = false;
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (inq) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else inq = false; } else c += ch; }
      else if (ch === '"') inq = true;
      else if (ch === ',') { r.push(c); c = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; r.push(c); c = ''; if (r.length > 1 || r[0] !== '') rows.push(r); r = []; }
      else c += ch;
    }
    if (c || r.length) { r.push(c); rows.push(r); }
    return rows;
  }
  function importCSV(text) {
    const rows = parseCSV(text.replace(/^\uFEFF/, '')); if (rows.length < 2) return 0;
    const head = rows[0], idx = k => head.indexOf(k); let n = 0; const h = loadH(), ids = new Set(h.map(x => x.id));
    rows.slice(1).forEach(r => {
      try {
        const ans = JSON.parse(r[idx('answers_json')] || '{}'); if (!ans.a) return;
        const id = r[idx('id')] || uid(); if (ids.has(id)) return;
        h.push(Object.assign(blank(), { id, saved: r[idx('saved')], sample: r[idx('sample')], source: r[idx('source')], date: r[idx('date')], basis: r[idx('basis')] === 'lab' ? 'lab' : 'bench', ppm: r[idx('h2s_ppm')], notes: r[idx('notes')] }, ans)); ids.add(id); n++;
      } catch (_) {}
    });
    h.sort((a, b) => String(b.saved).localeCompare(String(a.saved))); saveH(h); return n;
  }

  function currentCard() {
    const id = nextTest(S.a, S.more, S.stop);
    if (id === null) return '';
    if (id === 'hcl' && !S.ppe) return `<section class="card big"><h1 id="head" tabindex="-1">Before the acid test</h1>
      <div class="banner"><b>Lab or fume hood only</b>Acid can release gas and cause burns. Not for the lease.</div>
      <ul class="checks">${['Eye, hand and body protection on (goggles, chemical gloves, apron or coat)', 'Working in a fume hood or well ventilated lab', 'SDS reviewed; eyewash and neutralizer within reach', 'Calibrated H2S monitor is on and reading'].map(t => `<li><label><input type="checkbox" data-ppe><span class="t"><b>${t}</b></span></label></li>`).join('')}</ul>
      <div class="btns"><button class="btn primary" type="button" id="ppego" data-act="ppeok" disabled>Continue to acid test</button></div></section>`;
    if (id === 'fizz') return `<section class="card big"><h1 id="head" tabindex="-1">How did it react in the acid?</h1>
      <div class="banner"><b>Lab or fume hood only</b>Acid can release gas and cause burns. Follow the lab procedure, SDS and PPE. Not for the lease.</div>
      <p class="lede">Watch the solid as it dissolves. Calcium carbonate fizzes steadily. Iron carbonate can be slow, and cold dilute acid may show little.</p>
      <div class="choices three"><button class="choice" type="button" data-fizz="strong"><b><i class="k">1 · </i>Strong fizzing</b><span>Steady bubbles right away</span></button>
      <button class="choice" type="button" data-fizz="weak"><b><i class="k">2 · </i>Weak or slow</b><span>Few bubbles, may need warming</span></button>
      <button class="choice" type="button" data-fizz="none"><b><i class="k">3 · </i>No bubbles</b><span>Dissolves quietly</span></button></div></section>`;
    if (id === 'h2s') return `<section class="card big"><h1 id="head" tabindex="-1">Was H2S detected?</h1>
      <p class="lede">Read your calibrated gas monitor. Do not use smell.</p>
      <label class="f ppm">Monitor reading, ppm (optional)<input id="ppm" type="number" inputmode="decimal" min="0" step="any" value="${esc(S.ppm)}" autocomplete="off"></label>
      <div class="choices"><button class="choice" type="button" data-h2s="yes"><b><i class="k">1 · </i>H2S detected</b><span>Iron sulfide (FeS)</span></button>
      <button class="choice" type="button" data-h2s="no"><b><i class="k">2 · </i>Not detected</b><span>Iron carbonate (FeCO3)</span></button></div></section>`;
    const t = TESTS[id];
    return `<section class="card big"><h1 id="head" tabindex="-1">${esc(t.act)}</h1>
      ${t.hazard ? '<div class="banner"><b>Lab or fume hood only</b>Acid can release gas and cause burns. Follow the lab procedure, SDS and PPE. Not for the lease.</div>' : ''}
      <p class="q">What happened to the solid?</p>
      <div class="choices three"><button class="choice" type="button" data-ans="${id}:yes"><b><i class="k">1 · </i>Dissolved</b><span>All gone, or reacted</span></button>
      <button class="choice" type="button" data-ans="${id}:partial"><b><i class="k">2 · </i>Partly</b><span>Some solid left</span></button>
      <button class="choice" type="button" data-ans="${id}:no"><b><i class="k">3 · </i>No change</b><span>Next test</span></button></div>
      ${id === 'converter' ? timerBlock() : ''}
      <details class="look"><summary>What should I see?</summary><div class="kv"><div><b>Before</b>${esc(t.before)}</div><div><b>If positive</b>${esc(t.pos)}</div></div>${photos(id, t)}</details></section>`;
  }

  function reviewCard() {
    const rows = ORDER.filter(id => S.a[id] !== undefined).map(id => {
      const name = id === 'h2s' ? 'H2S check' : id === 'fizz' ? 'Fizzing in acid' : TESTS[id].title;
      const val = id === 'h2s' ? (S.a.h2s === 'yes' ? 'Detected' : 'Not detected') : LABEL[S.a[id]];
      return `<div class="hist"><span><b>${esc(name)}</b> · ${val}</span><button class="btn ghost sm" type="button" data-redo="${id}">Change</button></div>`;
    }).join('');
    if (!rows) return '';
    return `<details class="card review"${S.open === 'review' ? ' open' : ''} data-d="review"><summary>Review answers</summary>${rows}</details>`;
  }

  function resultCard() {
    if (!isDone(S.a, S.more, S.stop)) return '';
    const f = findings(S.a);
    const top = f.length ? f.map(x => `<div class="res" style="--kc:${KC[x[0]] || '#7d776a'}"><b>${esc(x[0])}</b> <span class="tag2">${esc(x[1])}</span>${NOTE[x[0]] ? `<p class="small muted">${esc(NOTE[x[0]])}</p>` : ''}<p class="small why"><b>Why:</b> ${esc(why(x[0], S.a))}</p></div>`).join('') : '<p>No test showed a reaction. Examine the solid and send it to the lab.</p>';
    const mixed = f.length > 1 ? '<p class="small">More than one type may be present. This order is a screening result, not a composition.</p>' : '';
    const skipped = SEQ.filter(id => S.a[id] === undefined).length;
    const more = canContinue(S.a, S.more, S.stop) ? `<div class="alert"><div><b>Possible mixed deposit</b>Testing stopped at a positive result, so ${skipped} test${skipped > 1 ? 's were' : ' was'} not run. Mixed deposits are common.<div class="btns"><button class="btn primary sm" type="button" data-act="more">Keep testing</button></div></div></div>` : '';
    const share = navigator.share ? '<button class="btn primary" type="button" data-act="share">Share</button><button class="btn ghost" type="button" data-act="copy">Copy summary</button>' : '<button class="btn primary" type="button" data-act="copy">Copy summary</button>';
    return `<section class="card big result"><p class="stepnum">Result</p><h1 id="head" tabindex="-1">${f.length === 1 ? 'Most consistent with' : 'Findings'}</h1>${top}${mixed}${more}
      <p class="small"><b>Next:</b> send the sample to a lab to confirm before choosing a treatment.</p>
      <p class="small muted">Review status: ${REVIEW}</p>
      <div class="btns">${share}<button class="btn ghost" type="button" data-act="report">Report / PDF</button><span id="toast" role="status"></span></div>
      <details class="menu"><summary>More export options</summary><div class="btns"><button class="btn ghost sm" type="button" data-act="row">Copy as spreadsheet row</button><button class="btn ghost sm" type="button" data-act="download">Download .txt</button></div></details></section>`;
  }

  function sampleCard(done) {
    const open = S.open === 'sample' || (done && !S.sample && S.open !== 'closed');
    return `<details class="card review"${open ? ' open' : ''} data-d="sample"><summary>Sample details${S.sample ? ': ' + esc(S.sample) : ' (optional)'}</summary><div class="grid2">
        <label class="f">Sample ID / tank<input id="sample" value="${esc(S.sample)}" autocomplete="off"></label>
        <label class="f">Lease / source point<input id="source" value="${esc(S.source)}" autocomplete="off"></label>
        <label class="f">Date collected<input id="date" type="date" value="${esc(S.date)}"></label>
        <label class="f">Result basis<select id="basis"><option value="bench"${S.basis === 'bench' ? ' selected' : ''}>Bench screening</option><option value="lab"${S.basis === 'lab' ? ' selected' : ''}>Lab confirmed</option></select></label>
        <label class="f" style="grid-column:1/-1">Notes (color, oil coating, amount dissolved)<textarea id="notes" rows="2">${esc(S.notes)}</textarea></label></div>
        <div class="attach" id="attached"></div>
        <div class="btns"><label class="btn ghost sm filebtn"><input type="file" id="photo" accept="image/*" capture="environment">Add sample photo</label></div></details>`;
  }

  let HQ = '', HR = '';
  function histRows() {
    const now = Date.now(), lim = HR ? now - Number(HR) * 86400000 : 0, qq = HQ.trim().toLowerCase();
    const h = loadH().filter(x => x.id !== S.id).filter(x => {
      if (lim && new Date(String(x.saved || x.date || '').replace(' ', 'T')).getTime() < lim) return false;
      if (!qq) return true;
      return [x.sample, x.source, x.notes, x.date, findings(x.a).map(y => y[0]).join(' ')].join(' ').toLowerCase().includes(qq);
    });
    if (!h.length) return '<p class="small muted">No saved samples match.</p>';
    return h.slice(0, 50).map(x => { const f = findings(x.a).map(y => y[0].replace(/ \(.*$/, '')).join(', ') || 'No reaction';
      return `<div class="hist"><span><b>${esc(x.sample || 'Unnamed sample')}</b>${x.source ? ' · ' + esc(x.source) : ''}<br><span class="muted">${esc(x.saved || '')} · ${esc(f)}</span></span><span class="btns" style="margin:0"><button class="btn ghost sm" type="button" data-open="${esc(x.id)}">Open</button><button class="btn ghost sm" type="button" data-delh="${esc(x.id)}" aria-label="Delete">Delete</button></span></div>`; }).join('');
  }
  function historyCard() {
    const n = loadH().length;
    return `<details class="card review" data-d="history"${S.open === 'history' ? ' open' : ''}><summary>Saved samples (${n})</summary>
      <div class="grid2"><label class="f">Search<input id="hq" type="text" value="${esc(HQ)}" placeholder="Sample, lease, notes, deposit" autocomplete="off"></label>
      <label class="f">Saved<select id="hr"><option value="">Any time</option><option value="7"${HR === '7' ? ' selected' : ''}>Last 7 days</option><option value="30"${HR === '30' ? ' selected' : ''}>Last 30 days</option><option value="90"${HR === '90' ? ' selected' : ''}>Last 90 days</option></select></label></div>
      <div id="hlist">${histRows()}</div>
      <p class="small muted">Tap Open to view or edit a saved sample.</p>
      <div class="btns"><button class="btn ghost sm" type="button" data-act="exportall"${n ? '' : ' disabled'}>Export all (CSV)</button><label class="btn ghost sm filebtn"><input type="file" id="csvin" accept=".csv,text/csv">Import CSV</label></div></details>`;
  }

  function render(focusHead) {
    document.getElementById('ctx').innerHTML = (S.sample ? `<span class="pill">${esc(S.sample)}</span>` : '') + (S.timer ? '<span class="pill">Soak running</span>' : '');
    const focusId = document.activeElement && document.activeElement.id;
    const done = isDone(S.a, S.more, S.stop), started = Object.keys(S.a).length > 0;
    app.innerHTML = `
      <div class="banner slim"><b>Screening tool only.</b> Follow your lab procedure and SDS. Use a calibrated monitor for H2S. Keep suspect iron sulfide wet.</div>
      ${progress()}${currentCard()}${resultCard()}
      ${reviewCard()}${sampleCard(done)}${historyCard()}
      <div class="btns"><button class="btn ghost sm" type="button" data-act="new">Start new sample</button></div>
      ${started && !done ? `<div class="nav"><button class="btn ghost" type="button" data-act="back">Back</button>${S.more && started ? '<button class="btn primary" type="button" data-act="stop">Show result</button>' : ''}</div>` : ''}`;
    document.body.classList.toggle('has-nav', started && !done);
    showPhotos(); tick();
    if (focusHead) { const h = document.getElementById('head'); if (h) h.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }
    else if (focusId) { const el = document.getElementById(focusId); if (el) { el.focus(); if (el.setSelectionRange && el.type === 'text') el.setSelectionRange(el.value.length, el.value.length); } }
    upsertHistory();
    save();
  }

  /* ---------- Output ---------- */
  const clean = v => String(v ?? '').replace(/[\t\r\n]+/g, ' ').trim();
  function summaryText() {
    const f = findings(S.a);
    return ['DEPOSIT SCREENING SUMMARY', `Date logged: ${stamp()}`, `Sample ID / tank: ${S.sample || '-'}`, `Lease / source: ${S.source || '-'}`, `Date collected: ${S.date || '-'}`, `Result basis: ${S.basis === 'lab' ? 'Lab confirmed' : 'Bench screening'}`, '',
      'Tests:', ...SEQ.filter(id => S.a[id] !== undefined).map(id => `${TESTS[id].n}. ${TESTS[id].title}: ${LABEL[S.a[id]]}${id === 'hcl' ? `${S.a.fizz ? '; ' + LABEL[S.a.fizz].toLowerCase() : ''}${S.a.h2s ? '; H2S ' + (S.a.h2s === 'yes' ? 'detected' : 'not detected') + (S.ppm !== '' && S.ppm != null ? ' (' + S.ppm + ' ppm on monitor)' : '') : ''}` : ''}`), '',
      'Findings:', ...(f.length ? f.map(x => `- ${x[0]} (${x[1]}). ${why(x[0], S.a)}`) : ['- None; examine solid and confirm with a lab']), '', `Notes: ${S.notes || '-'}`, '',
      `Review status: ${REVIEW}`, 'Bench screen only. Confirm with a lab. Not a treatment recommendation.'].join('\n');
  }
  const summaryRow = () => [stamp(), S.sample, S.source, S.date, S.basis === 'lab' ? 'Lab confirmed' : 'Bench screening', findings(S.a).map(x => `${x[0]} (${x[1]})`).join('; '), S.notes].map(clean).join('\t');
  function toast(m) { const t = document.getElementById('toast'); if (t) { t.textContent = m; setTimeout(() => { t.textContent = ''; }, 2000); } }
  function copy(txt) {
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Copied'), () => {
      const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast('Copied'); } catch (_) { toast('Copy failed'); } ta.remove();
    });
  }

  async function shareFull() {
    const ps = await getPhotos(S.id).catch(() => []);
    const files = ps.slice(0, 4).map((p, i) => { const b = atob(p.d.split(',')[1]), u = new Uint8Array(b.length); for (let k = 0; k < b.length; k++) u[k] = b.charCodeAt(k); return new File([u], `${(S.sample || 'sample').replace(/[^\w-]+/g, '_')}-${i + 1}.jpg`, { type: 'image/jpeg' }); });
    const data = { title: 'Deposit screening ' + (S.sample || ''), text: summaryText() };
    if (files.length && navigator.canShare && navigator.canShare({ files })) data.files = files;
    try { await navigator.share(data); } catch (_) {}
  }
  async function report() {
    const f = findings(S.a), ps = await getPhotos(S.id).catch(() => []);
    const old = document.getElementById('report'); if (old) old.remove();
    const d = document.createElement('div'); d.id = 'report';
    d.innerHTML = `<h1>Deposit screening report</h1><p class="rmeta">Logged ${esc(stamp())}</p>
      <table class="rt"><tr><th>Sample ID / tank</th><td>${esc(S.sample || '-')}</td><th>Lease / source</th><td>${esc(S.source || '-')}</td></tr>
      <tr><th>Date collected</th><td>${esc(S.date || '-')}</td><th>Result basis</th><td>${S.basis === 'lab' ? 'Lab confirmed' : 'Bench screening'}</td></tr></table>
      <h2>Tests</h2><table class="rt">${SEQ.filter(id => S.a[id] !== undefined).map(id => `<tr><th>${TESTS[id].n}. ${esc(TESTS[id].title)}</th><td>${esc(LABEL[S.a[id]])}${id === 'hcl' ? esc((S.a.fizz ? '; ' + lc(S.a.fizz) : '') + (S.a.h2s ? '; H2S ' + (S.a.h2s === 'yes' ? 'detected' : 'not detected') + (S.ppm !== '' && S.ppm != null ? ' (' + S.ppm + ' ppm)' : '') : '')) : ''}</td></tr>`).join('')}</table>
      <h2>Findings</h2>${f.length ? f.map(x => `<div class="rf" style="border-left-color:${KC[x[0]] || '#777'}"><b>${esc(x[0])}</b> (${esc(x[1])})<br><small>${esc(why(x[0], S.a))}</small></div>`).join('') : '<p>None. Examine the solid and confirm with a lab.</p>'}
      <h2>Notes</h2><p>${esc(S.notes || '-')}</p>
      ${ps.length ? `<h2>Photos</h2><div class="rp">${ps.map(p => `<img src="${p.d}" alt="Sample photo">`).join('')}</div>` : ''}
      <p class="rmeta">Review status: ${esc(REVIEW)} Confirm with a lab. Not a treatment recommendation.</p>`;
    document.body.appendChild(d); document.body.classList.add('printing');
    const done = () => { document.body.classList.remove('printing'); d.remove(); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done); window.print();
  }

  /* ---------- Events ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if ((t.dataset.ans || t.dataset.fizz || t.dataset.h2s) && navigator.vibrate) navigator.vibrate(15);
    if (t.dataset.delphoto) { delPhoto(t.dataset.delphoto); return; }
    if (t.dataset.open) { const x = loadH().find(y => y.id === t.dataset.open); if (x) { S = Object.assign(blank(), x); render(true); } return; }
    if (t.dataset.delh) { if (confirm('Delete this saved sample?')) { saveH(loadH().filter(y => y.id !== t.dataset.delh)); render(); } return; }
    if (t.dataset.act === 'share') { shareFull(); return; }
    if (t.dataset.act === 'report') { report(); return; }
    if (t.dataset.act === 'ppeok') { S.ppe = true; render(true); return; }
    if (t.dataset.act === 'more') { S.more = true; S.stop = false; render(true); return; }
    if (t.dataset.act === 'stop') { S.stop = true; render(true); return; }
    if (t.dataset.act === 'timer') { S.timer = { start: Date.now() }; try { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); } catch (_) {} render(); return; }
    if (t.dataset.act === 'timerstop') { S.timer = null; render(); return; }
    if (t.dataset.act === 'ics') { const n = 'converter-soak.ics', txt = icsText(), f = getFile(n, 'text/calendar', txt); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: 'Converter soak' }).catch(() => {}); else saveBlob(n, 'text/calendar', txt); return; }
    if (t.dataset.act === 'exportall') { saveBlob(`deposit-samples-${today()}.csv`, 'text/csv', '\uFEFF' + toCSV(loadH())); return; }
    if (t.dataset.ans) { const [id, v] = t.dataset.ans.split(':'); clearAfter(S.a, id); S.a[id] = v; S.stop = false; if (id === 'converter') S.timer = null; render(true); }
    else if (t.dataset.fizz) { clearAfter(S.a, 'fizz'); S.a.fizz = t.dataset.fizz; render(true); }
    else if (t.dataset.h2s) { clearAfter(S.a, 'h2s'); S.a.h2s = t.dataset.h2s; render(true); }
    else if (t.dataset.redo) { const id = t.dataset.redo; S.stop = false; delete S.a[id]; clearAfter(S.a, id); render(true); }
    else if (t.dataset.act === 'back') { const last = ORDER.filter(k => S.a[k] !== undefined).pop(); S.stop = false; if (last) { delete S.a[last]; render(true); } else { S.ppe = false; render(true); } }
    else if (t.dataset.act === 'copy') copy(summaryText());
    else if (t.dataset.act === 'row') copy(summaryRow());
    else if (t.dataset.act === 'download') {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([summaryText()], { type: 'text/plain' }));
      a.download = `deposit-screening-${(S.sample || 'sample').replace(/[^\w-]+/g, '_')}.txt`; a.click(); URL.revokeObjectURL(a.href);
    }
    else if (t.dataset.act === 'new') { if (!isDone(S.a, S.more, S.stop) && Object.keys(S.a).length && !confirm('This sample is unfinished and will not be saved. Start a new one?')) return; S = blank(true); render(true); }
  });
  document.addEventListener('input', e => {
    const k = e.target.id;
    if (['sample', 'source', 'date', 'notes'].includes(k)) { S[k] = e.target.value; upsertHistory(); save(); document.getElementById('ctx').innerHTML = (S.sample ? `<span class="pill">${esc(S.sample)}</span>` : '') + (S.timer ? '<span class="pill">Soak running</span>' : ''); }
    else if (k === 'ppm') { S.ppm = e.target.value; save(); }
    else if (k === 'hq') { HQ = e.target.value; document.getElementById('hlist').innerHTML = histRows(); }
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'hr') { HR = e.target.value; document.getElementById('hlist').innerHTML = histRows(); return; }
    if (e.target.hasAttribute && e.target.hasAttribute('data-ppe')) { const all = [...document.querySelectorAll('[data-ppe]')].every(c => c.checked); document.getElementById('ppego').disabled = !all; return; }
    if (e.target.id === 'csvin' && e.target.files[0]) { e.target.files[0].text().then(t => { const n = importCSV(t); render(); toast(n ? `Imported ${n}` : 'Nothing new to import'); alert(n ? `Imported ${n} sample${n > 1 ? 's' : ''}.` : 'Nothing new to import.'); }); e.target.value = ''; return; }
    if (e.target.id === 'photo' && e.target.files[0]) { addPhoto(e.target.files[0]).catch(() => toast('Photo failed')); e.target.value = ''; return; } if (e.target.id === 'basis') { S.basis = e.target.value; render(); } });
  document.addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.d) { S.open = d.open ? d.dataset.d : 'closed'; save(); } }, true);
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (!['1', '2', '3'].includes(e.key)) return;
    const b = [...document.querySelectorAll('[data-ans],[data-h2s],[data-fizz]')][Number(e.key) - 1]; if (b) b.click();
  });
  render();
})();
