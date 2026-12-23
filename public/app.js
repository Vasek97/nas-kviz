{
'use strict';
const $ = s => document.querySelector(s);
const app = $('#app'), modal = $('#modal'), topInfo = $('#topInfo');
const AV = ['🐶','🐱','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🦉','🦄','🐙','🦋','🐢','🐬','🦖','🐝','🐞','🦔'];
const SH = [
  '<svg viewBox="0 0 24 24"><path fill="#fff" d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z"/></svg>',
  '<svg viewBox="0 0 24 24"><path fill="#fff" d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/></svg>',
  '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#fff"/></svg>',
  '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="#fff"/></svg>',
];
const LETTER = ['A', 'B', 'C', 'D'];
const TYPES = {
  oblibene: { name: 'Moje nej…', desc: 'Hádejte moje oblíbené jídlo, barvu nebo zvíře.', n: 4,
    ex: ['Jaké je moje oblíbené jídlo?', 'Jaká je moje oblíbená barva?', 'Jaké je moje oblíbené zvíře?', 'Jaký je můj oblíbený předmět ve škole?', 'Jaká je moje oblíbená pohádka?', 'Jaký sport mě baví nejvíc?'],
    ph: ['Pizza', 'Palačinky', 'Svíčková', 'Špagety'] },
  pravda: { name: 'Pravda, nebo lež?', desc: 'Napiš něco o sobě. Ostatní hádají, jestli to je pravda.', fixed: ['Pravda', 'Lež'],
    ex: ['Už jsem někdy jel/a na koni.', 'Umím stát na hlavě.', 'Bojím se pavouků.', 'Byl/a jsem u moře.', 'Mám doma zvíře.', 'Umím pískat na prsty.'] },
  radsi: { name: 'Co bych radši?', desc: 'Dvě možnosti. Uhodnou ostatní, co si vybereš ty?', n: 2,
    ex: ['Co bych si radši vybral/a?', 'Radši bych uměl/a létat, nebo být neviditelný/á?', 'Radši léto, nebo zima?', 'Radši pes, nebo kočka?', 'Radši hory, nebo moře?'],
    ph: ['Létat', 'Být neviditelný/á'] },
  kdo: { name: 'Kdo z nás…?', desc: 'Odpověďmi jsou jména hráčů. Kdo to je?', n: 4, names: true,
    ex: ['Kdo z nás nejdéle spí?', 'Kdo z nás nejvíc mluví?', 'Kdo z nás umí nejlíp tancovat?', 'Kdo z nás má nejradši čokoládu?', 'Kdo z nás se nejvíc směje?'],
    ph: ['Jméno', 'Jméno', 'Jméno', 'Jméno'] },
  hadej: { name: 'Hádej číslo', desc: 'Kolik? Kdy? Tipni si správné číslo.', n: 4,
    ex: ['Kolik mám doma plyšáků?', 'Kolik mi bylo, když jsem se naučil/a jezdit na kole?', 'Kolik knížek jsem letos přečetl/a?', 'Kolik mám sourozenců a bratranců dohromady?'],
    ph: ['3', '7', '12', '20'] },
  vlastni: { name: 'Vlastní otázka', desc: 'Vymysli cokoli. Klidně přidej fotku.', n: 4, ex: [''], ph: ['Odpověď A', 'Odpověď B', 'Odpověď C', 'Odpověď D'] },
};
// firemní verze: stejné typy, jen s pracovními příklady, a navíc „Z mého pracoviště“
const TYPES_FIRMA = {
  pracoviste: { name: 'Z mého pracoviště', desc: 'Otázka o tvém oddělení, kanceláři, provozu nebo práci, kterou děláš.', n: 4,
    ex: ['Kolik lidí pracuje v našem oddělení?', 'Co mám na pracovním stole nejdéle?', 'Kdy jsem nastoupil/a do firmy?', 'Jaký program používám v práci nejvíc?', 'Co u nás v oddělení nejčastěji nefunguje?', 'Na kterém patře / v které hale pracuji?', 'Co je první věc, kterou ráno v práci udělám?'],
    ph: ['5', '12', '20', '35'] },
  oblibene: { name: 'Moje nej…', desc: 'Hádejte, co mám v práci nejradši (nebo nejmíň).', n: 4,
    ex: ['Co si nejradši dám k obědu v práci?', 'Jaká pracovní činnost mě baví nejvíc?', 'Jaký den v týdnu mám v práci nejradši?', 'Jaká firemní akce se mi zatím líbila nejvíc?', 'Kam jsem nejradši jel/a na služební cestu?', 'Co mě v práci nejvíc otravuje?'],
    ph: ['Řízek', 'Polévka', 'Salát', 'Nic, nestíhám'] },
  firma: { name: 'Znáš naši firmu?', desc: 'Otázka o firmě: historie, čísla, výrobky, zákazníci, zajímavosti.', n: 4,
    ex: ['V kterém roce byla naše firma založena?', 'Kolik nás ve firmě pracuje?', 'Co jsme vyráběli / prodávali jako první?', 'Ve kterých městech máme pobočky?', 'Kdo z vedení je ve firmě nejdéle?', 'Kolik zákazníků obsloužíme za rok?'],
    ph: ['1995', '2001', '2008', '2014'] },
  vlastni: { name: 'Vlastní otázka', desc: 'Cokoli dalšího. Klidně přidej fotku.', n: 4, ex: [''], ph: ['Odpověď A', 'Odpověď B', 'Odpověď C', 'Odpověď D'] },
};
const firma = () => S.st && S.st.theme === 'firma';
const typesNow = () => firma() ? TYPES_FIRMA : TYPES;

const otazek = n => n === 1 ? 'otázku' : n < 5 ? 'otázky' : 'otázek';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const S = { view: 'home', sess: null, st: null, es: null, offset: 0, base: location.origin, joinCode: '', confettiFor: null };

// ---------- úložiště ----------
function sessions() { try { return JSON.parse(localStorage.getItem('nk_sessions') || '[]'); } catch { return []; } }
function putSession(s) {
  const list = sessions().filter(x => !(x.code === s.code && x.role === s.role));
  list.unshift({ ...s, at: Date.now() });
  try { localStorage.setItem('nk_sessions', JSON.stringify(list.slice(0, 8))); } catch {}
}
function dropSession(code, role) {
  try { localStorage.setItem('nk_sessions', JSON.stringify(sessions().filter(x => !(x.code === code && (!role || x.role === role))))); } catch {}
}
function pref(k, v) { try { if (v === undefined) return localStorage.getItem('nk_' + k); localStorage.setItem('nk_' + k, v); } catch { return null; } }

// ---------- síť ----------
async function api(url, body) {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  let j = {}; try { j = await r.json(); } catch {}
  if (!r.ok) throw new Error(j.error || 'Spojení se serverem selhalo.');
  return j;
}
function authBody() { return S.sess.role === 'admin' ? { code: S.sess.code, admin: S.sess.token } : { code: S.sess.code, pid: S.sess.token }; }
async function act(name, extra) {
  try { await api('/api/act', { ...authBody(), act: name, ...(extra || {}) }); return true; }
  catch (e) { toast(e.message); return false; }
}
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3200); }

function openGame(sess) {
  closeStream();
  S.sess = sess; S.st = null; S.view = 'game';
  if (location.hash !== '#hra') history.pushState(null, '', location.pathname + '#hra');
  render();
  const q = new URLSearchParams({ code: sess.code, [sess.role === 'admin' ? 'admin' : 'pid']: sess.token });
  const es = S.es = new EventSource('/api/stream?' + q);
  es.onmessage = ev => {
    const st = JSON.parse(ev.data);
    S.offset = st.serverNow - Date.now();
    S.st = st;
    putSession({ ...sess, name: st.name });
    render();
  };
  es.addEventListener('kicked', () => { toast('Administrátor tě z hry odebral.'); dropSession(sess.code, 'player'); goHome(); });
  es.onerror = async () => {
    if (es.readyState !== EventSource.CLOSED || S.es !== es) return;
    try {
      const r = await fetch('/api/check?code=' + sess.code);
      if (r.status === 404) { toast('Tahle hra už neexistuje.'); dropSession(sess.code); return goHome(); }
      if (r.ok && S.st == null) { toast('Do této hry už nejsi přihlášen/a.'); dropSession(sess.code, sess.role); return goHome(); }
    } catch {}
    setTimeout(() => { if (S.es === es && S.view === 'game') openGame(sess); }, 2500);
  };
}
function closeStream() { if (S.es) { S.es.close(); S.es = null; } }
function goHome(push = true) {
  closeStream(); closeModal();
  S.view = 'home'; S.st = null; S.sess = null;
  if (push && location.hash) history.replaceState(null, '', location.pathname);
  render();
  scrollTo(0, 0);
}
addEventListener('popstate', () => { if (S.view !== 'home') goHome(false); });
$('#homeBtn').onclick = () => goHome();
$('#homeLink').onclick = e => { e.preventDefault(); goHome(); };

// ---------- vykreslení ----------
function render() {
  if (S.spinning) { S.pendingRender = true; return; }
  const v = S.view;
  $('#homeBtn').hidden = v === 'home';
  topInfo.textContent = '';
  if (v === 'home') return renderHome();
  if (v === 'create') return renderCreate();
  if (v === 'join') return renderJoin();
  if (v === 'game') {
    if (!S.st) { app.innerHTML = '<p class="loading">Připojuji se ke hře…</p>'; return; }
    const st = S.st;
    if (st.role === 'admin') {
      const am = st.adminPid && st.players.find(p => p.id === st.adminPid);
      topInfo.textContent = am ? `${AV[am.avatar]} ${am.name} · ${am.score} b. · administrátor` : `Kód ${st.code} · administrátor`;
      renderAdmin(st);
    }
    else {
      const me = st.players.find(p => p.id === st.me);
      topInfo.textContent = me ? `${AV[me.avatar]} ${me.name} · ${me.score} b.` : `Kód ${st.code}`;
      renderPlayer(st, me);
    }
    if (st.phase === 'end' && S.confettiFor !== st.code + st.total) { S.confettiFor = st.code + st.total; confetti(); }
    if (st.phase !== 'end') S.confettiFor = null;
    tick();
  }
}

const ART = `<svg class="art" viewBox="0 0 400 340" role="img" aria-label="Kvízová kartička s otazníkem a barevnými žetony">
  <g stroke="var(--line)" stroke-width="5" stroke-linejoin="round">
    <rect x="96" y="40" width="220" height="250" rx="30" fill="var(--b)" transform="rotate(8 206 165)"/>
    <rect x="80" y="30" width="220" height="250" rx="30" fill="var(--card)" transform="rotate(-6 190 155)"/>
    <circle cx="70" cy="250" r="38" fill="var(--a)"/><circle cx="340" cy="80" r="30" fill="var(--c)"/>
    <rect x="300" y="230" width="62" height="62" rx="14" fill="var(--d)" transform="rotate(12 331 261)"/>
    <path d="M52 70l9 19 21 3-15 14 4 21-19-10-19 10 4-21-15-14 21-3z" fill="#FFCF3F"/>
  </g>
  <text x="190" y="205" text-anchor="middle" font-family="Baloo 2, sans-serif" font-weight="800" font-size="170" fill="var(--a)" stroke="var(--line)" stroke-width="5" transform="rotate(-6 190 155)">?</text>
</svg>`;

function renderHome() {
  const list = sessions();
  app.innerHTML = `
  <section class="hero">
    <div>
      <h1>Náš <span>Kvíz</span></h1>
      <p class="lead">Kvíz pro celou partu na mobilu i počítači. Zadej kód hry, nebo naskenuj QR kód z obrazovky administrátora.</p>
      <form class="joinbox" id="joinForm" autocomplete="off">
        <input id="code" inputmode="numeric" pattern="[0-9]*" maxlength="5" placeholder="Kód hry" aria-label="Kód hry" value="${esc(S.joinCode)}">
        <button class="btn primary big" type="submit">Hrát!</button>
      </form>
      <div class="row" style="margin-top:16px"><span class="hint">nebo</span>
        <button class="btn blue" id="createBtn" type="button">Vytvořit novou hru</button></div>
      ${list.length ? `<div class="resume"><h3>Rozehrané hry</h3><ul>${list.map((s, i) => `
        <li><span class="t"><b>${esc(s.name || 'Hra')}</b> · kód ${esc(s.code)} · ${s.role === 'admin' ? 'administrátor' : 'hráč'}</span>
        <button class="btn small green" data-resume="${i}">Pokračovat</button>
        <button class="iconbtn" data-forget="${i}" aria-label="Zapomenout hru">×</button></li>`).join('')}</ul></div>` : ''}
    </div>
    ${ART}
  </section>
  <section class="steps">
    <div class="card"><b>1. Admin vytvoří hru</b>Připraví otázky sám, nebo je nechá vymyslet hráče. Nastaví čas na odpověď.</div>
    <div class="card"><b>2. Hráči se připojí</b>Stačí napsat čtyřmístný kód nebo naskenovat QR kód telefonem.</div>
    <div class="card"><b>3. Hádáme a sbíráme body</b>Za správnou odpověď 100 bodů, za rychlost bonus. Na své otázky neodpovídáš.</div>
  </section>`;
  $('#joinForm').onsubmit = async e => {
    e.preventDefault();
    const code = $('#code').value.replace(/\D/g, '');
    if (code.length < 4) return toast('Kód hry má 4 číslice.');
    const existing = sessions().find(s => s.code === code && s.role === 'player');
    try {
      const r = await fetch('/api/check?code=' + code);
      if (!r.ok) return toast('Hra s tímto kódem neexistuje.');
      if (existing) return openGame(existing);
      S.joinCode = code; const j = await r.json(); S.joinName = j.name; S.joinRoster = j.roster || []; S.view = 'join'; render();
    } catch { toast('Nepodařilo se spojit se serverem.'); }
  };
  $('#createBtn').onclick = () => { S.view = 'create'; render(); };
  app.querySelectorAll('[data-resume]').forEach(b => b.onclick = () => openGame(list[b.dataset.resume]));
  app.querySelectorAll('[data-forget]').forEach(b => b.onclick = () => { const s = list[b.dataset.forget]; dropSession(s.code, s.role); render(); });
}

function seg(name, values, current, label = v => v) {
  return `<div class="seg" data-seg="${name}">${values.map(v => `<button type="button" data-v="${v}" aria-pressed="${v == current}">${label(v)}</button>`).join('')}</div>`;
}
function bindSeg(root, name, cb) {
  const box = root.querySelector(`[data-seg="${name}"]`);
  if (!box) return;
  box.querySelectorAll('button').forEach(b => b.onclick = () => {
    box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    cb(b.dataset.v);
  });
}

function renderCreate() {
  const f = { theme: 'deti', mode: 'admin', time: 20, max: 5, bonus: true, shuffle: false };
  app.innerHTML = `
  <form class="card sheet" id="cf" style="margin:10px auto" autocomplete="off">
    <h2>Nová hra</h2>
    <div class="field"><label for="gname">Název hry</label><input id="gname" maxlength="60" placeholder="Například Narozeninový kvíz" value="Náš Kvíz"></div>
    <div class="field"><label>Pro koho je kvíz?</label>
      <div class="choices" data-seg="theme">
        <button type="button" class="choice" data-v="deti" aria-pressed="true"><b>Rodina a kamarádi</b><span>Otázky a nápady pro děti a celou partu.</span></button>
        <button type="button" class="choice" data-v="firma" aria-pressed="false"><b>Firemní kvíz</b><span>Pro kolegy z práce. Otázky Z mého pracoviště, Moje nej… a Znáš naši firmu? Na konci kolo štěstí s benefity.</span></button>
      </div></div>
    <div class="field"><label>Kdo vymyslí otázky?</label>
      <div class="choices" data-seg="mode">
        <button type="button" class="choice" data-v="admin" aria-pressed="true"><b>Já jako administrátor</b><span>Otázky připravím sám/sama a hráči jen hádají.</span></button>
        <button type="button" class="choice" data-v="shared" aria-pressed="false"><b>Společný kvíz</b><span>Každý hráč po přihlášení vymyslí své otázky (třeba 5). Až budou mít všichni hotovo, spustíš test a otázky se promíchají.</span></button>
      </div></div>
    <div class="field" id="anameField" hidden><label for="aname">Tvoje jméno ve hře</label><input id="aname" maxlength="24" placeholder="Hraješ taky! Jak ti říkat?"></div>
    <div class="field" id="maxField" hidden><label>Kolik otázek vymyslí každý hráč?</label>${seg('max', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], f.max)}</div>
    <div class="field"><label>Čas na odpověď</label>${seg('time', [10, 15, 20, 30, 45, 60, 90], f.time, v => v + ' s')}
      <p class="hint" style="margin-top:6px">Čas můžeš později změnit, i během hry.</p></div>
    <div class="field"><label class="switch"><input type="checkbox" id="bonus" checked> Bonus za rychlou odpověď (až +50 bodů)</label></div>
    <div class="field"><label for="roster">Jména hráčů předem <span class="hint">(nepovinné, každé na nový řádek nebo oddělená čárkou)</span></label>
      <textarea id="roster" rows="3" placeholder="Hráči si při připojení jen vyberou své jméno.">${esc(pref('roster') || '')}</textarea></div>
    <div class="field"><label class="switch"><input type="checkbox" id="wheelOn"> 🎡 Na konci kolo štěstí s odměnami</label>
      <p class="hint" style="margin-top:4px">Odměny (a jejich šance) napíšeš v čekárně, pro všechny nebo každému zvlášť.</p></div>
    <div class="field" id="shufField"><label class="switch"><input type="checkbox" id="shuffle"> Promíchat pořadí otázek</label></div>
    <div class="row end"><button type="button" class="btn ghost" id="back">Zpět</button><button class="btn primary big" type="submit">Vytvořit hru</button></div>
  </form>`;
  const root = $('#cf');
  bindSeg(root, 'mode', v => { f.mode = v; $('#maxField').hidden = v !== 'shared'; $('#anameField').hidden = v !== 'shared'; $('#shufField').hidden = v === 'shared'; });
  bindSeg(root, 'theme', v => {
    f.theme = v;
    $('#wheelOn').checked = v === 'firma';
    const n = $('#gname'), def = { deti: 'Náš Kvíz', firma: 'Firemní kvíz' };
    if (!n.value.trim() || Object.values(def).includes(n.value.trim())) n.value = def[v];
  });
  bindSeg(root, 'max', v => f.max = +v);
  bindSeg(root, 'time', v => f.time = +v);
  $('#back').onclick = () => goHome();
  root.onsubmit = async e => {
    e.preventDefault();
    try {
      pref('roster', $('#roster').value);
      const r = await api('/api/create', { wheel: $('#wheelOn').checked, roster: splitNames($('#roster').value), name: $('#gname').value, theme: f.theme, mode: f.mode, time: f.time, maxPerPlayer: f.max, adminName: $('#aname').value, speedBonus: $('#bonus').checked, shuffle: $('#shuffle').checked });
      const sess = { code: r.code, role: 'admin', token: r.admin, name: $('#gname').value };
      putSession(sess); openGame(sess);
    } catch (err) { toast(err.message); }
  };
}

function renderJoin() {
  let avatar = +(pref('avatar') ?? Math.floor(Math.random() * AV.length)) || 0;
  const roster = S.joinRoster || [];
  let claim = null;
  app.innerHTML = `
  <form class="card sheet" id="jf" style="margin:10px auto" autocomplete="off">
    <h2>Připojit se ke hře</h2>
    <p class="hint" style="margin-bottom:14px">${esc(S.joinName || 'Hra')} · kód <b>${esc(S.joinCode)}</b></p>
    ${roster.length ? `<div class="field"><label>Vyber své jméno</label><div class="chips names">${roster.map(r => `<button type="button" data-claim="${esc(r.id)}" aria-pressed="false">${esc(r.name)}</button>`).join('')}
      <button type="button" data-claim="" aria-pressed="false">Jiné jméno…</button></div></div>` : ''}
    <div class="field" id="nameField" ${roster.length ? 'hidden' : ''}><label for="pname">Jak se jmenuješ?</label><input id="pname" maxlength="24" placeholder="Tvoje jméno" value="${esc(roster.length ? '' : pref('name') || '')}"></div>
    <div class="field"><label>Vyber si zvířátko</label><div class="avatars">${AV.map((a, i) => `<button type="button" data-a="${i}" aria-pressed="${i === avatar}" aria-label="Zvířátko ${i + 1}">${a}</button>`).join('')}</div></div>
    <div class="row end"><button type="button" class="btn ghost" id="back">Zpět</button><button class="btn primary big" type="submit">Jdu hrát!</button></div>
  </form>`;
  app.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { avatar = +b.dataset.a; app.querySelectorAll('[data-a]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#back').onclick = () => goHome();
  if (!roster.length && !$('#pname').value) $('#pname').focus();
  app.querySelectorAll('[data-claim]').forEach(b => b.onclick = () => {
    app.querySelectorAll('[data-claim]').forEach(x => x.setAttribute('aria-pressed', x === b));
    claim = b.dataset.claim || null;
    $('#nameField').hidden = !!claim;
    if (!claim) $('#pname').focus();
  });
  $('#jf').onsubmit = async e => {
    e.preventDefault();
    const picked = claim && roster.find(r => r.id === claim);
    const name = picked ? picked.name : $('#pname').value.trim();
    if (!name) return toast(roster.length ? 'Vyber své jméno.' : 'Napiš své jméno.');
    try {
      const r = await api('/api/join', { code: S.joinCode, name, avatar, claim: picked ? claim : undefined });
      pref('name', name); pref('avatar', avatar);
      const sess = { code: S.joinCode, role: 'player', token: r.pid, name: S.joinName };
      putSession(sess); openGame(sess);
    } catch (err) {
      toast(err.message);
      if (picked) { try { const j = await (await fetch('/api/check?code=' + S.joinCode)).json(); S.joinRoster = j.roster || []; renderJoin(); } catch {} }
    }
  };
}

// ---------- společné kousky ----------
const pName = (st, id) => { const p = st.players.find(x => x.id === id); return p ? p.name : 'Někdo, kdo odešel'; };
const pAv = (st, id) => { const p = st.players.find(x => x.id === id); return p ? AV[p.avatar] : '👋'; };
function timerTotal(st) { return ((st.q && st.q.time) || st.settings.time) * 1000; }
function remaining(st) { return Math.max(0, st.deadline - (Date.now() + S.offset)); }
function tick() {
  const st = S.st;
  if (!st || st.phase !== 'question') return;
  const rem = remaining(st), tot = timerTotal(st);
  const secs = Math.ceil(Math.min(rem, tot) / 1000);
  const p = Math.max(0, Math.min(1, rem / tot));
  document.querySelectorAll('[data-timer]').forEach(el => { el.style.setProperty('--p', p); const s = el.querySelector('span'); if (s) s.textContent = secs; });
  document.querySelectorAll('[data-tbar]').forEach(el => el.style.width = (p * 100) + '%');
  if (rem <= 0) document.querySelectorAll('.ans[data-choice]').forEach(b => b.disabled = true);
}
setInterval(tick, 200);

function answersHtml(st, opts) {
  const q = st.q, rev = st.phase !== 'question';
  const max = Math.max(1, ...(st.dist || [0]));
  const cls = ['answers'];
  if (rev) cls.push('revealed'); else if (opts.picked != null) cls.push('picked');
  return `<div class="${cls.join(' ')}">${q.options.map((o, i) => {
    const who = rev && st.answeredBy ? Object.entries(st.answeredBy).filter(([, c]) => c === i).map(([pid]) => pAv(st, pid)) : [];
    const c = [rev && i === q.correct ? 'right' : '', opts.picked === i ? 'sel' : ''].join(' ');
    return `<button class="ans ${c}" ${opts.clickable && !rev ? `data-choice="${i}"` : 'disabled'} type="button">
      ${SH[i]}<span class="t">${esc(o)}</span>
      ${who.length ? `<span class="who" aria-label="Kdo odpověděl">${who.slice(0, 8).join('')}${who.length > 8 ? '…' : ''}</span>` : ''}
      ${st.dist && (rev || opts.showCounts) ? `<span class="n">${st.dist[i]}</span><span class="fill" style="width:${st.dist[i] / max * 100}%"></span>` : ''}
    </button>`;
  }).join('')}</div>`;
}
function photoHtml(q) { return q.photo ? `<img class="photo" src="/photo/${esc(q.photo)}" alt="Fotka k otázce">` : ''; }
function rankOf(st, id) {
  const sorted = st.players.slice().sort((a, b) => b.score - a.score);
  const me = sorted.find(p => p.id === id);
  return me ? sorted.filter(p => p.score > me.score).length + 1 : null;
}
function boardHtml(st, limit) {
  const sorted = st.players.slice().sort((a, b) => b.score - a.score);
  if (!sorted.length) return '<p class="empty">Zatím žádní hráči.</p>';
  return `<ol class="board">${sorted.slice(0, limit || 99).map(p => `
    <li class="${p.id === st.me ? 'meRow' : ''}"><span class="pos">${sorted.filter(x => x.score > p.score).length + 1}.</span><span class="av">${AV[p.avatar]}</span>
    <span class="nm">${esc(p.name)}</span><span class="pts">${p.score} b.</span></li>`).join('')}</ol>`;
}
function podiumHtml(st) {
  const s = st.players.slice().sort((a, b) => b.score - a.score);
  const slot = (p, n) => p ? `<div class="pod p${n}"><span class="av">${AV[p.avatar]}</span><div class="nm">${esc(p.name)}</div><div>${p.score} b.</div><div class="blk">${n}</div></div>` : '<div></div>';
  return `<div class="podium">${slot(s[1], 2)}${slot(s[0], 1)}${slot(s[2], 3)}</div>`;
}
function playersHtml(st, kick) {
  if (!st.players.length) return '<p class="empty">Zatím se nikdo nepřipojil. Ukaž ostatním kód nebo QR kód.</p>';
  return `<ul class="players">${st.players.map(p => `<li class="${p.online ? '' : 'off'}" title="${p.online ? 'připojen/a' : 'odpojen/a'}">
    <span class="av">${AV[p.avatar]}</span>${esc(p.name)}${st.mode === 'shared' ? ` <span class="badge ${p.qCount >= st.settings.maxPerPlayer ? 'done' : ''}">${p.qCount >= st.settings.maxPerPlayer ? '✓ ' : ''}${p.qCount}/${st.settings.maxPerPlayer}</span>` : ''}
    ${p.isAdmin ? ' <span class="badge">admin</span>' : ''}${kick && !p.isAdmin ? `<button class="x" data-kick="${esc(p.id)}" aria-label="Odebrat hráče ${esc(p.name)}">×</button>` : ''}</li>`).join('')}</ul>`;
}
function hiddenItem(i, cls) { return `<li class="${cls || ''}"><span class="qnum">${i + 1}</span><div><div class="qtext">❓ Otázka od hráče</div><div class="qmeta">uvidíš ji při vyhodnocení</div></div></li>`; }
function orderList(st, clsFor) { return st.order.map((id, i) => { const x = st.questions.find(y => y.id === id); const cls = clsFor ? clsFor(i) : ''; return x ? qItem(st, x, i, { cls, author: st.mode === 'shared' }) : hiddenItem(i, cls); }).join(''); }
function qItem(st, q, i, o) {
  const tp = typesNow()[q.type] || TYPES[q.type] || TYPES.vlastni;
  return `<li class="${o.cls || ''}"><span class="qnum">${i + 1}</span>
    <div><div class="qtext">${q.photo ? `<img class="thumb" src="/photo/${esc(q.photo)}" alt=""> ` : ''}${esc(q.text)}</div>
    <div class="qmeta">${esc(tp.name)}${o.author ? ' · od ' + esc(q.authorId ? pName(st, q.authorId) : 'administrátora') : ''} · správně: <span class="ok">${esc(q.options[q.correct])}</span>${q.time ? ` · ${q.time} s` : ''}</div></div>
    <div class="qact">${o.move ? `<button class="iconbtn" data-up="${esc(q.id)}" aria-label="Posunout výš">↑</button>` : ''}
    ${o.edit !== false ? `<button class="iconbtn" data-edit="${esc(q.id)}" aria-label="Upravit otázku">✎</button>` : ''}</div></li>`;
}

// ---------- administrátor ----------
function joinUrl(code) { return S.base.replace(/\/$/, '') + '/?kod=' + code; }
function qrSvg(text) {
  try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
  catch { return '<p class="hint">QR kód nejde vytvořit.</p>'; }
}
function renderAdmin(st) {
  const modeLabel = (st.theme === 'firma' ? 'Firemní · ' : '') + (st.mode === 'shared' ? 'Společný kvíz' : 'Otázky od administrátora');
  if (st.phase === 'lobby') {
    const url = joinUrl(st.code);
    const host = S.base.replace(/^https?:\/\//, '').replace(/\/$/, '');
    const need = st.settings.maxPerPlayer;
    const ready = st.players.filter(p => p.qCount >= need).length;
    const allReady = st.players.length > 0 && ready === st.players.length;
    const shared = st.mode === 'shared';
    const startLabel = shared && !allReady && st.qTotal ? 'Spustit i tak' : (shared ? 'Spustit test' : 'Spustit hru');
    app.innerHTML = `
    <div class="bar"><h2>${esc(st.name)}</h2><span class="badge">${modeLabel}</span><span class="spacer"></span>
      <button class="btn small" id="setBtn">Nastavení</button>
      <button class="btn ${shared && !allReady ? '' : 'primary '}big" id="startBtn" ${(st.qTotal ?? st.questions.length) ? '' : 'disabled'}>${startLabel}</button></div>
    ${shared ? `<section class="card readybox ${allReady ? 'ok' : ''}" style="margin-bottom:20px"><h3>${allReady ? '✅ Všichni mají hotovo, můžeš spustit test!' : `Otázky má hotové ${ready} z ${st.players.length} ${st.players.length === 1 ? 'hráče' : 'hráčů'}`}</h3>
      <p class="hint" style="margin-top:6px">Každý hráč vymýšlí ${need} ${otazek(need)}. ${allReady ? '' : 'Počkej, až budou mít všichni u jména ' + need + '/' + need + '.'}</p></section>` : ''}
    <div class="grid2">
      <section class="card codebox">
        <h3>Připojte se!</h3>
        <p class="hint">Na adrese <b>${esc(host)}</b> zadejte kód</p>
        <div class="code">${esc(st.code)}</div>
        <div class="qr">${qrSvg(url)}</div>
        <p class="link">${esc(url)}</p>
        <button class="btn small" id="copyBtn" style="margin-top:10px">Kopírovat odkaz</button>
      </section>
      <div class="stack-gap">
        <section class="card"><div class="row"><h3>Hráči (${st.players.length})</h3><span class="spacer"></span><button class="btn small" id="rosterBtn">Jména předem</button></div>${playersHtml(st, true)}
          ${(st.roster || []).length ? `<p class="hint" style="margin-top:10px">Čekáme na (vyberou si své jméno při připojení):</p><div class="chips roster">${st.roster.map(r => `<span class="chip">👤 ${esc(r.name)} <button class="x" data-unroster="${esc(r.id)}" aria-label="Odebrat jméno ${esc(r.name)}">×</button></span>`).join('')}</div>` : ''}</section>
        <section class="card">
          <div class="row"><h3>${shared ? `Tvoje otázky (${st.questions.length}/${need})` : `Otázky (${st.questions.length})`}</h3><span class="spacer"></span><button class="btn small blue" id="addQ">Přidat otázku</button></div>
          ${shared ? `<p class="hint" style="margin-top:6px">Ve hře je zatím ${st.qTotal} ${otazek(st.qTotal || 5)}. Hráči vymýšlejí otázky (každý ${need}) a ty taky. Otázky ostatních neuvidíš, ať můžeš hrát s nimi. Ukážou se až při vyhodnocení a pak je můžeš opravit. Na svoje otázky nikdo neodpovídá.</p>` : ''}
          ${st.questions.length ? `<ol class="qlist">${st.questions.map((q, i) => qItem(st, q, i, { author: st.mode === 'shared', move: st.mode === 'admin' && i > 0 })).join('')}</ol>`
            : `<p class="empty" style="margin-top:12px">${shared ? 'Zatím nemáš žádnou vlastní otázku. Přidej je taky!' : 'Zatím tu nejsou žádné otázky. Přidej první!'}</p>`}
        </section>
        ${wheelAdminCard(st)}
      </div>
    </div>`;
    $('#copyBtn').onclick = () => copy(url);
    $('#addQ').onclick = () => openEditor(null);
    $('#startBtn').onclick = () => act('start');
    $('#setBtn').onclick = openSettings;
    $('#rosterBtn').onclick = openRoster;
    app.querySelectorAll('[data-unroster]').forEach(b => b.onclick = () => act('roster', { remove: b.dataset.unroster }));
    bindAdminLists(st);
    return;
  }
  if (st.phase === 'end') {
    app.innerHTML = `
    <section class="card result" style="margin-bottom:20px"><h1>Konec hry!</h1><p class="hint" style="margin-top:6px">${esc(st.name)} · ${st.total} otázek</p>${podiumHtml(st)}</section>
    <div class="play"><section class="card"><h3>Celkové pořadí</h3>${boardHtml(st)}</section>
    <section class="card stack-gap"><h3>Co dál?</h3>
      <button class="btn green wide" id="againBtn">Hrát znovu se stejnými otázkami</button>
      <button class="btn wide" id="homeBtn2">Hlavní stránka</button>
      <p class="hint">Po „Hrát znovu“ se hra vrátí do čekárny: hráči zůstanou připojení a můžeš upravit otázky.</p></section></div>
    ${st.wheel ? `<div style="margin-top:20px">${wheelAdminCard(st)}</div>` : ''}
    <section class="card" style="margin-top:20px"><h3>Otázky ve hře</h3><ol class="qlist">${orderList(st)}</ol>
    <p class="hint" style="margin-top:8px">Když opravíš správnou odpověď, body se přepočítají.</p></section>`;
    $('#againBtn').onclick = () => act('restart');
    $('#homeBtn2').onclick = () => goHome();
    bindAdminLists(st);
    return;
  }
  // otázka nebo vyhodnocení
  const q = st.q, last = st.idx + 1 >= st.total, rev = st.phase === 'reveal';
  const plays = !!st.adminPid, canEdit = st.questions.some(x => x.id === q.id);
  const hint = t => `<p class="hint" style="margin:0 0 10px">${t}</p>`;
  const myHead = !plays ? '' : st.mine ? hint('Tohle je tvoje otázka, ostatní hádají.')
    : rev ? hint(st.myAnswer == null ? 'Tentokrát jsi neodpověděl/a.' : st.myPoints > 0 ? `Správně! +${st.myPoints} bodů` : 'Vedle!')
    : hint(st.myAnswer != null ? 'Odpověď odeslána! Čekáme na ostatní…' : 'Hraješ taky: klepni na odpověď.');
  app.innerHTML = `
  <div class="bar"><span class="badge">Otázka ${st.idx + 1} / ${st.total}</span><span class="badge">Kód ${esc(st.code)}</span><span class="spacer"></span>
    ${canEdit ? '<button class="btn small" id="editCur">Upravit otázku</button>' : ''}
    ${rev ? '' : '<button class="btn small" id="plus10">+10 s</button>'}
    <button class="btn small" id="setBtn">Nastavení</button>
    <button class="btn small" id="endBtn">Ukončit hru</button></div>
  <div class="play">
    <section class="card stage">
      <div class="qhead"><div class="qbig">${esc(q.text)}</div>${rev ? '' : '<div class="timer" data-timer><span></span></div>'}</div>
      ${photoHtml(q)}
      ${myHead}
      ${answersHtml(st, plays ? { clickable: !st.mine && st.myAnswer == null, picked: st.myAnswer } : { showCounts: false })}
      <div class="status">
        <span>${rev ? (st.mode === 'shared' ? `Otázku vymyslel/a: ${q.authorId ? pAv(st, q.authorId) + ' ' + esc(pName(st, q.authorId)) : 'administrátor'}` : `Správně odpovědělo ${st.answeredBy ? Object.values(st.answeredBy).filter(c => c === q.correct).length : 0} z ${st.answered}`)
          : `Odpovědělo ${st.answered} z ${st.eligible}`}</span>
        <button class="btn ${rev ? 'green' : 'primary'} big" id="nextBtn">${rev ? (last ? 'Konec a výsledky' : 'Další otázka') : 'Ukázat odpověď'}</button>
      </div>
      ${rev ? reviewHtml(st) : ''}
      ${rev ? '' : `<div class="dots" aria-label="Kdo už odpověděl">${st.players.filter(p => p.id !== q.authorId).map(p => `<span class="${st.answeredBy && p.id in st.answeredBy ? 'y' : ''}" title="${esc(p.name)}">${AV[p.avatar]}</span>`).join('')}</div>`}
    </section>
    <aside class="side">
      <section class="card"><h3>Pořadí</h3>${boardHtml(st, 10)}</section>
      <section class="card"><h3>Otázky</h3><ol class="qlist">${orderList(st, i => i < st.idx ? 'done' : i === st.idx ? 'now' : '')}</ol>
        <button class="btn small wide" id="addQ" style="margin-top:10px">Přidat otázku na konec</button></section>
    </aside>
  </div>`;
  if (canEdit) $('#editCur').onclick = () => openEditor(st.questions.find(x => x.id === q.id));
  app.querySelectorAll('[data-acc]').forEach(b => b.onclick = () => act('accept', { qid: q.id, pid: b.dataset.acc, on: b.dataset.on === '1' }));
  app.querySelectorAll('.stage [data-choice]').forEach(b => b.onclick = () => {
    if (remaining(st) <= 0) return;
    app.querySelectorAll('[data-choice]').forEach(x => x.disabled = true);
    b.classList.add('sel'); b.closest('.answers').classList.add('picked');
    act('answer', { choice: +b.dataset.choice });
  });
  if (!rev) $('#plus10').onclick = () => act('addTime', { sec: 10 });
  $('#setBtn').onclick = openSettings;
  $('#endBtn').onclick = async () => { if (await ask('Opravdu ukončit hru a ukázat výsledky?', 'Ukončit')) act('end'); };
  $('#nextBtn').onclick = () => act('next');
  $('#addQ').onclick = () => openEditor(null);
  bindAdminLists(st);
}
// vyhodnocení pro admina: kdo co odpověděl + ruční uznání
function reviewHtml(st) {
  const q = st.q, by = st.answeredBy || {}, acc = new Set(st.accepted || []);
  const rows = Object.entries(by).map(([pid, c]) => {
    const ok = c === q.correct, a = acc.has(pid);
    return `<li><span class="av">${pAv(st, pid)}</span> <b>${esc(pName(st, pid))}</b>: ${esc(q.options[c] ?? '?')}
      ${ok ? '<span class="badge done">✓ správně</span>' : a ? `<span class="badge done">✓ uznáno</span> <button class="btn small" data-acc="${esc(pid)}" data-on="0">Zrušit uznání</button>`
        : `<button class="btn small green" data-acc="${esc(pid)}" data-on="1">Uznat jako správné</button>`}</li>`;
  }).join('');
  return `<div class="review" style="margin-top:14px"><h3>Kdo co odpověděl</h3>
    ${rows ? `<ul class="revlist">${rows}</ul>` : '<p class="empty">Nikdo neodpověděl.</p>'}
    <p class="hint" style="margin-top:6px">Je správná odpověď špatně? Klikni na „Upravit otázku“ a oprav ji, body se přepočítají. Když někdo odpověděl dobře, jen jinak, dej „Uznat jako správné“.</p></div>`;
}
function bindAdminLists(st) {
  const ws = $('#wheelSet'); if (ws) ws.onclick = openWheelSettings;
  const wo = $('#wheelOpen'); if (wo) wo.onclick = () => act('wheelOpen', { on: !st.wheel.open });
  const wc = $('#wheelCopy'); if (wc) wc.onclick = () => copy(wheelSummary(st));
  const wd = $('#wheelCsv'); if (wd) wd.onclick = () => downloadWins(st);
  app.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => openEditor(st.questions.find(q => q.id === b.dataset.edit)));
  app.querySelectorAll('[data-up]').forEach(b => b.onclick = () => act('moveQuestion', { qid: b.dataset.up, dir: -1 }));
  app.querySelectorAll('[data-kick]').forEach(b => b.onclick = async () => { if (await ask(`Odebrat hráče ${pName(st, b.dataset.kick)} ze hry?`, 'Odebrat')) act('kick', { pid: b.dataset.kick }); });
}

// ---------- hráč ----------
function renderPlayer(st, me) {
  if (!me) { app.innerHTML = '<p class="loading">Připojuji…</p>'; return; }
  if (st.phase === 'lobby') {
    const mine = st.myQuestions || [];
    const need = st.settings.maxPerPlayer, left = need - mine.length;
    const waitMsg = st.mode !== 'shared' ? 'Čekáme, až administrátor spustí hru.'
      : left > 0 ? `Vymysli ${need} ${otazek(need)}. Ještě ${left === 1 ? 'ti chybí 1 otázka' : `ti chybí ${left} ${otazek(left)}`}.`
      : 'Hotovo! 🎉 Čekáme na ostatní a pak administrátor spustí test.';
    app.innerHTML = `
    <div class="grid2 pl">
      <div class="stack-gap">
        <section class="card">
          <div class="me"><span class="av">${AV[me.avatar]}</span><div><h2>${esc(me.name)}</h2><p class="hint">jsi ve hře „${esc(st.name)}“ · kód ${esc(st.code)}</p></div></div>
          <div class="wait"><div class="bounce"><i></i><i></i><i></i></div><p>${waitMsg}</p></div>
        </section>
      ${st.mode === 'shared' ? `<section class="card">
        <div class="row"><h3>Tvoje otázky (${mine.length}/${st.settings.maxPerPlayer})</h3><span class="spacer"></span>
        ${mine.length < st.settings.maxPerPlayer ? '<button class="btn blue small" id="addQ">Přidat otázku</button>' : ''}</div>
        <p class="hint" style="margin-top:6px">Vymysli ${need === 1 ? '1 otázku' : `${need} ${otazek(need)}`}. Všechny se promíchají s otázkami ostatních. Na svoje otázky pak neodpovídáš, jen se díváš, jak to ostatní hádají.</p>
        ${mine.length ? `<ol class="qlist">${mine.map((q, i) => qItem(st, q, i, {})).join('')}</ol>` : '<p class="empty" style="margin-top:12px">Zatím nemáš žádnou otázku. Klepni na „Přidat otázku“.</p>'}
      </section>` : `<section class="card"><h3>Jak se hraje?</h3><p style="margin-top:8px">Na obrazovce se objeví otázka a čtyři barevné odpovědi. Klepni na tu, kterou myslíš, že je správná. Čím rychleji, tím víc bodů!</p></section>`}
      </div>
      <div class="stack-gap">
        <section class="card"><h3>Hráči (${st.players.length})</h3>${playersHtml(st, false)}</section>
        <button class="btn ghost" id="leaveBtn">Odejít ze hry</button>
      </div>
    </div>`;
    const add = $('#addQ'); if (add) add.onclick = () => openEditor(null);
    app.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => openEditor(mine.find(q => q.id === b.dataset.edit)));
    $('#leaveBtn').onclick = async () => {
      if (!(await ask('Opravdu chceš odejít ze hry?' + (mine.length ? ' Tvoje otázky se smažou.' : ''), 'Odejít'))) return;
      if (await act('leave')) { dropSession(st.code, 'player'); goHome(); }
    };
    return;
  }
  if (st.phase === 'end') {
    const r = rankOf(st, me.id);
    app.innerHTML = `
    <section class="card result" style="margin-bottom:20px"><h1>${r === 1 ? 'Vyhrál/a jsi!' : 'Konec hry!'}</h1>
      <p style="margin-top:6px;font-size:20px">Jsi <b>${r}.</b> z ${st.players.length} se ${me.score} body.</p>${podiumHtml(st)}</section>
    <div class="play"><section class="card"><h3>Celkové pořadí</h3>${boardHtml(st)}</section>
    <section class="card stack-gap"><p>Díky za hru! Pokud administrátor spustí další kolo, objeví se tu samo.</p><button class="btn wide" id="homeBtn2">Hlavní stránka</button></section></div>`;
    $('#homeBtn2').onclick = () => goHome();
    if (st.wheel) wheelPlayer(st);
    return;
  }
  const q = st.q, rev = st.phase === 'reveal';
  let head = '';
  if (st.mine) head = `<section class="card mine"><h2>Tohle je tvoje otázka!</h2><p style="margin-top:6px">${rev ? 'Podívej se, jak to ostatní uhodli.' : 'Ostatní teď hádají. Neprozraď správnou odpověď!'}</p></section>`;
  else if (rev) {
    const ok = st.myPoints > 0;
    head = st.myAnswer == null
      ? `<section class="card result no"><div class="big">Čas vypršel</div><p>Tentokrát jsi nestihl/a odpovědět.</p></section>`
      : `<section class="card result ${ok ? 'ok' : 'no'}"><div class="big">${ok ? 'Správně!' : 'Vedle!'}</div><p style="font-size:20px">${ok ? `+${st.myPoints} bodů` : 'Příště to vyjde.'}</p></section>`;
  }
  const rank = rankOf(st, me.id);
  app.innerHTML = `
  <div class="bar"><span class="badge">Otázka ${st.idx + 1} / ${st.total}</span><span class="spacer"></span><span class="badge">${rank}. místo · ${me.score} b.</span></div>
  <div class="stack-gap" style="max-width:900px;margin:0 auto">
    ${head}
    ${rev ? '' : '<div class="tbar"><i data-tbar></i></div>'}
    <section class="card stage">
      <div class="qhead"><div class="qbig">${esc(q.text)}</div>${rev ? '' : '<div class="timer" data-timer><span></span></div>'}</div>
      ${photoHtml(q)}
      ${answersHtml(st, { clickable: !st.mine && st.myAnswer == null, picked: st.myAnswer })}
      ${!rev && st.myAnswer != null ? '<p class="status" style="justify-content:center">Odpověď odeslána! Čekáme na ostatní…</p>' : ''}
      ${rev && st.mode === 'shared' && !st.mine ? `<p class="hint">Otázku vymyslel/a: ${q.authorId ? pAv(st, q.authorId) + ' ' + esc(pName(st, q.authorId)) : 'administrátor'}</p>` : ''}
    </section>
    ${rev ? `<section class="card"><h3>Pořadí</h3>${boardHtml(st, 10)}</section>` : ''}
  </div>`;
  app.querySelectorAll('[data-choice]').forEach(b => b.onclick = () => {
    if (remaining(st) <= 0) return;
    app.querySelectorAll('[data-choice]').forEach(x => x.disabled = true);
    b.classList.add('sel'); b.closest('.answers').classList.add('picked');
    act('answer', { choice: +b.dataset.choice });
  });
}

// ---------- kolo štěstí ----------
const WCOL = ['#FF6B5B', '#4C8DFF', '#2DBE7E', '#FF5FA2', '#FFCF3F', '#9B6BFF'];
const krat = n => n + '×';
function wheelSvg(items, rot, anim) {
  const n = Math.max(1, items.length), R = 150, a = 2 * Math.PI / n;
  const seg = (i) => {
    const a0 = i * a - Math.PI / 2, a1 = a0 + a;
    const p = t => `${(R * Math.cos(t)).toFixed(2)} ${(R * Math.sin(t)).toFixed(2)}`;
    const path = n === 1 ? `<circle r="${R}" fill="${WCOL[0]}"/>` : `<path d="M0 0 L${p(a0)} A${R} ${R} 0 ${a > Math.PI ? 1 : 0} 1 ${p(a1)}Z" fill="${WCOL[n > 1 && i === n - 1 && i % WCOL.length === 0 ? 2 : i % WCOL.length]}"/>`;
    const mid = (a0 + a1) / 2 * 180 / Math.PI;
    const label = esc(items[i]).slice(0, 60);
    const fs = label.length > 18 ? 11 : label.length > 12 ? 13 : 15;
    return `${path}<text transform="rotate(${mid.toFixed(2)}) translate(${R - 12} 0)" text-anchor="end" dominant-baseline="middle" font-size="${fs}" font-weight="800" fill="#fff" stroke="#23194A" stroke-width="3" paint-order="stroke">${label.length > 22 ? label.slice(0, 21) + '…' : label}</text>`;
  };
  return `<div class="wheel"><svg viewBox="-160 -170 320 330" role="img" aria-label="Kolo štěstí">
    <g class="wrot" style="transform:rotate(${rot}deg);${anim ? '' : 'transition:none'}">
      <circle r="156" fill="#23194A"/>${items.map((_, i) => seg(i)).join('')}<circle r="22" fill="#fff" stroke="#23194A" stroke-width="5"/></g>
    <path d="M-16 -168 L16 -168 L0 -138Z" fill="#FFCF3F" stroke="#23194A" stroke-width="4" stroke-linejoin="round"/></svg></div>`;
}
function wheelAngle(n, i) { return -((i + 0.5) * 360 / n); }
function wheelPlayer(st) {
  const w = st.wheel, box = document.createElement('section');
  box.className = 'card wheelbox';
  box.style.marginTop = '20px';
  const key = st.code;
  if (!S.wheel || S.wheel.key !== key) S.wheel = { key, seen: w.results.length, rot: 0 };
  if (!w.open) {
    box.innerHTML = `<h2>🎡 Kolo štěstí</h2><p style="margin-top:8px">Za svůj výkon máš <b>${krat(w.spins)}</b> zatočení kolem štěstí. Počkej, až ho administrátor spustí.</p>`;
    app.appendChild(box); return;
  }
  const items = w.items.length ? w.items : ['?'];
  const fresh = w.results.length > S.wheel.seen ? w.results[w.results.length - 1] : null;
  if (!fresh && w.results.length) S.wheel.rot = wheelAngle(items.length, w.results[w.results.length - 1].i % items.length);
  box.innerHTML = `<h2>🎡 Kolo štěstí</h2>
    <p style="margin-top:6px">${w.items.length ? (w.left ? `Zbývá ti <b>${krat(w.left)}</b> zatočení.` : 'Všechno máš zatočené.') : 'Do tvého kola zatím administrátor nic nenapsal.'}</p>
    ${wheelSvg(items, S.wheel.rot, false)}
    <div class="row" style="justify-content:center"><button class="btn primary big" id="spinBtn" ${w.left && w.items.length && !fresh ? '' : 'disabled'}>Zatočit!</button></div>
    ${w.results.length ? `<h3 style="margin-top:16px">Vyhrál/a jsi</h3><ul class="wins">${w.results.map((r, k) => `<li class="${fresh && k === w.results.length - 1 ? 'hid' : ''}">🎁 ${esc(r.item)}</li>`).join('')}</ul>
      <p class="hint" style="margin-top:6px">${st.theme === 'firma' ? 'Výhru ti proplatí firma.' : 'Odměnu ti předá administrátor.'} Přehled má administrátor.</p>` : ''}`;
  box.style.marginTop = ''; box.style.marginBottom = '20px';
  app.prepend(box);
  $('#spinBtn').onclick = e => { e.target.disabled = true; act('spin').then(ok => { if (!ok) e.target.disabled = false; }); };
  if (fresh) {
    S.wheel.seen = w.results.length;
    const target = wheelAngle(items.length, fresh.i % items.length);
    const base = S.wheel.rot - ((S.wheel.rot % 360) + 360) % 360;
    let next = base + 360 * 5 + ((target % 360) + 360) % 360;
    if (next - S.wheel.rot < 360 * 4) next += 360;
    S.wheel.rot = next;
    const g = box.querySelector('.wrot');
    S.spinning = true;
    requestAnimationFrame(() => requestAnimationFrame(() => { g.style.transition = ''; g.style.transform = `rotate(${next}deg)`; }));
    setTimeout(() => {
      S.spinning = false;
      confetti();
      openModal(`<div style="text-align:center"><div style="font-size:64px">🎁</div><h2>Vyhrál/a jsi:</h2><p style="font-size:26px;font-weight:800;margin:10px 0 20px">${esc(fresh.item)}</p><button class="btn primary" id="mNo">Super!</button></div>`);
      $('#mNo').onclick = closeModal;
      S.pendingRender = false; render();
    }, 4300);
  }
}
const avOf = p => p.avatar >= 0 ? AV[p.avatar] : '👤';
const wheelPeople = st => [...st.players.filter(p => !p.isAdmin), ...(st.roster || []).map(r => ({ ...r, avatar: -1, waiting: true }))];
function wheelAdminCard(st) {
  const w = st.wheel; if (!w) return '';
  const ps = wheelPeople(st);
  const end = st.phase === 'end';
  const rows = ps.map(p => { const x = w.players[p.id] || { items: [], spins: 1, results: [] };
    return `<li><span class="av">${avOf(p)}</span> <b>${esc(p.name)}</b>${p.waiting ? ' <span class="hint">(zatím nepřipojen/a)</span>' : ''} <span class="badge">${krat(x.spins)}</span>
      <span class="hint">${x.items.length ? `${x.items.length} výher${x.own ? '' : ' (společné)'}` : '⚠️ prázdné kolo'}</span>
      ${x.results.length ? `<div class="qmeta">🎁 ${x.results.map(r => esc(r.item)).join(', ')}</div>` : ''}</li>`; }).join('');
  return `<section class="card"><div class="row"><h3>🎡 Kolo štěstí</h3><span class="spacer"></span>
    <button class="btn small" id="wheelSet">Nastavit výhry</button>
    ${end ? `<button class="btn small ${w.open ? '' : 'primary'}" id="wheelOpen">${w.open ? 'Zastavit kolo' : 'Spustit kolo štěstí'}</button>` : ''}</div>
    <p class="hint" style="margin-top:6px">${end ? (w.open ? 'Hráči teď točí na svých telefonech.' : 'Až kolo spustíš, každý hráč si na telefonu zatočí.') : `Na konci hry si každý zatočí ${w.base === 'rank' ? 'podle umístění (1. místo 3×, 2. a 3. místo 2×, ostatní 1×)' : (w.base || 1) + '×'}. Výhry i počet zatočení nastavíš v „Nastavit výhry“.`}</p>
    ${ps.length ? `<ul class="wlist">${rows}</ul>` : '<p class="empty">Zatím žádní hráči.</p>'}
    ${end && ps.some(p => (w.players[p.id] || {}).results?.length) ? `<div class="row" style="margin-top:10px"><button class="btn small primary" id="wheelCsv">Stáhnout výhry (Excel)</button><button class="btn small" id="wheelCopy">Kopírovat přehled výher</button></div>
      <p class="hint" style="margin-top:6px">Výhry si stáhni hned po hře. Hra se po 48 hodinách (nebo při restartu serveru) smaže.</p>` : ''}</section>`;
}
function wheelSummary(st) {
  return st.players.filter(p => !p.isAdmin).map(p => { const x = st.wheel.players[p.id]; return `${p.name}: ${x && x.results.length ? x.results.map(r => r.item).join(', ') : '–'}`; }).join('\n');
}
function downloadWins(st) {
  const cell = v => { v = String(v ?? ''); return /[";\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const sorted = st.players.filter(p => !p.isAdmin).slice().sort((a, b) => b.score - a.score);
  const rows = [['Jméno', 'Umístění', 'Body', 'Výhra', 'Vylosováno', 'Vydáno']];
  for (const p of sorted) {
    const rank = sorted.filter(x => x.score > p.score).length + 1;
    const res = (st.wheel.players[p.id] || {}).results || [];
    if (!res.length) rows.push([p.name, rank + '.', p.score, '–', '', '']);
    for (const r of res) rows.push([p.name, rank + '.', p.score, r.item, new Date(r.at).toLocaleString('cs-CZ'), '']);
  }
  const csv = '\ufeff' + rows.map(r => r.map(cell).join(';')).join('\r\n');
  const d = new Date(), stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `vyhry-${(st.name || 'kviz').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').toLowerCase()}-${stamp}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('Výhry staženy.');
}
function openRoster() {
  openModal(`<h2>Jména hráčů předem</h2>
    <p class="hint" style="margin:6px 0 14px">Napiš jména (každé na nový řádek nebo oddělená čárkou). Hráči si při připojení jen klepnou na své jméno. Výhry do kola štěstí jim můžeš napsat hned.</p>
    <div class="field"><textarea id="rNames" rows="8" placeholder="Niki&#10;Tomáš&#10;Mirka">${esc(pref('roster') || '')}</textarea></div>
    <div class="row end"><button class="btn" id="mNo">Zrušit</button><button class="btn primary" id="mSave">Přidat jména</button></div>`);
  $('#mNo').onclick = closeModal;
  $('#mSave').onclick = async () => {
    const v = $('#rNames').value; pref('roster', v);
    if (await act('roster', { add: splitNames(v) })) { closeModal(); toast('Jména přidána.'); }
  };
}
const splitNames = v => v.split(/[\n,;]+/).map(x => x.trim()).filter(Boolean);
const CHANCES = [[1, 'běžná šance'], [2, '2× větší'], [3, '3× větší'], [5, '5× větší'], [10, '10× větší'], [0, 'nikdy nepadne']];
function parsePrize(x) { const m = /^(.*?)\s*\*\s*(\d{1,3})\s*$/.exec(x || ''); return m && m[1] ? { t: m[1], w: +m[2] } : { t: x || '', w: 1 }; }
function prizeRows(key, items) {
  const list = (items || []).map(parsePrize);
  while (list.length < 4) list.push({ t: '', w: 1 });
  return list.map((it, i) => prizeRow(key, i, it)).join('');
}
function prizeRow(key, i, it) {
  const ch = CHANCES.some(([v]) => v === it.w) ? CHANCES : [...CHANCES, [it.w, it.w + '× větší']];
  return `<div class="prize" data-row="${esc(key)}"><span class="pn">${i + 1}.</span>
    <input maxlength="55" value="${esc(it.t)}" placeholder="${key === '_def' ? ['Poukaz 500 Kč', 'Den volna navíc', 'Kino pro dva', 'Čokoláda'][i] || 'Další odměna' : 'Odměna'}" aria-label="Odměna ${i + 1}">
    <select aria-label="Šance odměny ${i + 1}">${ch.map(([v, l]) => `<option value="${v}" ${v === it.w ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`;
}
function openWheelSettings() {
  const st = S.st, w = st.wheel, ps = wheelPeople(st);
  const block = (key, title, items, extra) => `<div class="pbox" data-box="${esc(key)}"><div class="row"><b>${title}</b><span class="spacer"></span>${extra || ''}</div>
    <div class="prizes">${prizeRows(key, items)}</div>
    <button type="button" class="btn small ghost" data-more="${esc(key)}">+ další políčko</button></div>`;
  openModal(`<h2>🎡 Odměny v kole štěstí</h2>
    <p class="hint" style="margin:6px 0 14px">Každý vyplněný rámeček = jedno políčko kola (nejvýš 12). Prázdné rámečky se nepočítají. Hráč, kterému nevyplníš žádnou vlastní odměnu, dostane odměny pro všechny. Šanci hráči nevidí, políčka mají na kole stejnou velikost.</p>
    <div class="field"><label>Kolikrát točí každý hráč?</label>${seg('base', ['1', '2', '3', '5', 'rank'], String(w.base ?? 1), v => v === 'rank' ? 'podle umístění' : v + '×')}
      <p class="hint" style="margin-top:6px">„Podle umístění“ = 1. místo 3×, 2. a 3. místo 2×, ostatní 1×.</p></div>
    ${block('_def', 'Odměny pro všechny', w.def)}
    ${ps.length ? '<h3 style="margin:18px 0 6px">Odměny jen pro jednotlivé hráče <span class="hint">(nepovinné)</span></h3>' : ''}
    ${ps.map(p => { const x = w.players[p.id] || {}; return block(p.id, `${avOf(p)} ${esc(p.name)}`, x.own ? x.items : [],
      `<span class="hint">zatočení</span> <select data-ws="${esc(p.id)}" aria-label="Počet zatočení pro ${esc(p.name)}"><option value="">jako ostatní</option>${[0, 1, 2, 3, 4, 5, 6, 8, 10].map(n => `<option value="${n}" ${x.custom && x.spins === n ? 'selected' : ''}>${n}×</option>`).join('')}</select>`); }).join('')}
    ${ps.length ? '' : '<p class="empty">Hráči zatím nejsou ve hře. Přidej jména předem (tlačítko Jména předem) nebo počkej, až se připojí, a pak jim můžeš napsat vlastní odměny.</p>'}
    <div class="row end" style="margin-top:14px"><button class="btn" id="mNo">Zrušit</button><button class="btn primary" id="mSave">Uložit</button></div>`);
  let base = w.base ?? 1;
  const root = modal.firstElementChild;
  bindSeg(root, 'base', v => base = v === 'rank' ? 'rank' : +v);
  root.querySelectorAll('[data-more]').forEach(b => b.onclick = () => {
    const box = b.previousElementSibling, n = box.children.length;
    if (n >= 12) return toast('Kolo má nejvýš 12 políček.');
    box.insertAdjacentHTML('beforeend', prizeRow(b.dataset.more, n, { t: '', w: 1 }));
    box.lastElementChild.querySelector('input').focus();
  });
  const collect = key => [...root.querySelectorAll(`.pbox[data-box="${CSS.escape(key)}"] .prize`)].map(r => {
    const t = r.querySelector('input').value.replace(/\*/g, '').trim(), wv = +r.querySelector('select').value;
    return t ? (wv === 1 ? t : `${t} *${wv}`) : null;
  }).filter(Boolean);
  $('#mNo').onclick = closeModal;
  $('#mSave').onclick = async () => {
    let ok = await act('wheelSet', { pid: '_def', items: collect('_def'), base });
    for (const p of ps) {
      const sel = root.querySelector(`[data-ws="${CSS.escape(p.id)}"]`);
      ok = (await act('wheelSet', { pid: p.id, items: collect(p.id), spins: sel.value === '' ? null : +sel.value })) && ok;
    }
    if (ok) { closeModal(); toast('Odměny uloženy.'); }
  };
}

// ---------- modální okna ----------
function openModal(html) { modal.oninput = null; modal.innerHTML = `<div class="card sheet" role="dialog" aria-modal="true">${html}</div>`; modal.hidden = false; document.body.style.overflow = 'hidden'; }
function closeModal() { modal.hidden = true; modal.innerHTML = ''; document.body.style.overflow = ''; }
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
function ask(text, okLabel) {
  return new Promise(res => {
    openModal(`<h2>${esc(text)}</h2><div class="row end" style="margin-top:20px"><button class="btn" id="mNo">Zpět</button><button class="btn primary" id="mYes">${esc(okLabel)}</button></div>`);
    $('#mNo').onclick = () => { closeModal(); res(false); };
    $('#mYes').onclick = () => { closeModal(); res(true); };
  });
}
function copy(text) {
  (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast('Odkaz zkopírován.'), () => toast(text));
}

function openSettings() {
  const st = S.st, s = { ...st.settings };
  const times = [10, 15, 20, 30, 45, 60, 90, 120];
  openModal(`<h2>Nastavení hry</h2>
    <div class="field"><label for="sName">Název hry</label><input id="sName" maxlength="60" value="${esc(st.name)}"></div>
    <div class="field"><label>Čas na odpověď</label>${seg('time', times.includes(s.time) ? times : [...times, s.time].sort((a, b) => a - b), s.time, v => v + ' s')}
      ${st.phase === 'question' ? '<p class="hint" style="margin-top:6px">Nový čas platí od další otázky. U právě běžící otázky použij „+10 s“.</p>' : ''}</div>
    ${st.mode === 'shared' ? `<div class="field"><label>Otázek na jednoho hráče</label>${seg('max', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], s.maxPerPlayer)}</div>` : ''}
    <div class="field"><label class="switch"><input type="checkbox" id="sBonus" ${s.speedBonus ? 'checked' : ''}> Bonus za rychlou odpověď</label></div>
    ${st.mode === 'admin' ? `<div class="field"><label class="switch"><input type="checkbox" id="sShuf" ${s.shuffle ? 'checked' : ''}> Promíchat pořadí otázek při startu</label></div>` : ''}
    <div class="field"><label class="switch"><input type="checkbox" id="sWheel" ${(s.wheel ?? st.theme === 'firma') ? 'checked' : ''}> 🎡 Kolo štěstí s odměnami na konci</label></div>
    <div class="row end"><button class="btn" id="mNo">Zrušit</button><button class="btn primary" id="mSave">Uložit</button></div>`);
  const root = modal.firstElementChild;
  bindSeg(root, 'time', v => s.time = +v);
  bindSeg(root, 'max', v => s.maxPerPlayer = +v);
  $('#mNo').onclick = closeModal;
  $('#mSave').onclick = async () => {
    s.speedBonus = $('#sBonus').checked;
    if ($('#sShuf')) s.shuffle = $('#sShuf').checked;
    s.wheel = $('#sWheel').checked;
    if (await act('settings', { name: $('#sName').value, settings: s })) { closeModal(); toast('Uloženo.'); }
  };
}

// editor otázky
let E = null;
function openEditor(q) {
  if (q) { E = { id: q.id, type: q.type, text: q.text, options: q.options.slice(), correct: q.correct, photo: q.photo, time: q.time || '', authorId: q.authorId, exI: 0 }; return drawEditor(); }
  E = null;
  openModal(`<h2>Jaký typ otázky chceš?</h2>
    <div class="types">${Object.entries(typesNow()).map(([k, t]) => `<button class="type" data-type="${k}"><b>${esc(t.name)}</b><span>${esc(t.desc)}</span></button>`).join('')}</div>
    <div class="row end" style="margin-top:16px"><button class="btn" id="mNo">Zavřít</button></div>`);
  $('#mNo').onclick = closeModal;
  modal.querySelectorAll('[data-type]').forEach(b => b.onclick = () => {
    const t = typesNow()[b.dataset.type];
    E = { id: null, type: b.dataset.type, text: t.ex[0], options: t.fixed ? t.fixed.slice() : Array(t.n).fill(''), correct: 0, photo: null, time: '', exI: 0 };
    drawEditor();
  });
}
function drawEditor() {
  const t = typesNow()[E.type] || TYPES[E.type] || TYPES.vlastni, st = S.st, isAdmin = st.role === 'admin';
  const names = t.names ? st.players.map(p => p.name) : [];
  openModal(`<h2>${E.id ? 'Upravit otázku' : 'Nová otázka'}</h2>
    <p class="row" style="margin-bottom:14px"><span class="badge">${esc(t.name)}</span>${E.id ? '' : '<button class="btn ghost small" id="chType">Změnit typ</button>'}</p>
    <div class="field"><label for="eText">Otázka</label><textarea id="eText" maxlength="220" placeholder="Napiš otázku">${esc(E.text)}</textarea>
      ${t.ex.length > 1 ? '<button class="btn small" id="idea" type="button" style="margin-top:8px">Dej mi nápad</button>' : ''}</div>
    <div class="field"><label>Odpovědi <span class="hint">(klepni na barevný čtvereček u té správné)</span></label>
      <div class="opts">${E.options.map((o, i) => `<div class="opt ${i === E.correct ? 'right' : ''}">
        <button type="button" class="mark" data-ok="${i}" aria-label="Označit odpověď ${LETTER[i]} jako správnou" aria-pressed="${i === E.correct}">${SH[i]}</button>
        <div><input data-o="${i}" maxlength="90" value="${esc(o)}" placeholder="${esc((t.ph || [])[i] || 'Odpověď')}" ${t.fixed ? 'readonly' : ''}>${i === E.correct ? '<span class="ck">Správná odpověď</span>' : ''}</div>
        ${!t.fixed && E.options.length > 2 ? `<button type="button" class="iconbtn" data-rm="${i}" aria-label="Odebrat odpověď">×</button>` : '<span></span>'}</div>`).join('')}</div>
      ${!t.fixed && E.options.length < 4 ? '<button type="button" class="btn small" id="addO" style="margin-top:8px">Přidat odpověď</button>' : ''}
      ${names.length ? `<p class="hint" style="margin-top:8px">Doplnit jméno hráče:</p><div class="chips">${names.map((n, i) => `<button type="button" data-nm="${i}">${esc(n)}</button>`).join('')}</div>` : ''}
    </div>
    <div class="field"><label>Fotka <span class="hint">(nepovinné)</span></label>
      <div class="photoPrev">${E.photo ? `<img src="/photo/${esc(E.photo)}" alt="Náhled fotky"><button type="button" class="btn small" id="rmPhoto">Odebrat fotku</button>` : ''}
      <span class="btn small filebtn">${E.photo ? 'Vyměnit fotku' : 'Přidat fotku'}<input type="file" accept="image/*" id="ePhoto" aria-label="Vybrat fotku"></span></div></div>
    ${isAdmin ? `<div class="field"><label for="eTime">Vlastní čas na tuto otázku <span class="hint">(prázdné = ${st.settings.time} s)</span></label><input id="eTime" type="number" min="5" max="300" inputmode="numeric" value="${esc(E.time)}" style="max-width:160px"></div>` : ''}
    <div class="row">${E.id && canDelete() ? '<button class="btn small" id="eDel" type="button">Smazat</button>' : ''}<span class="spacer"></span>
      <button class="btn" id="mNo" type="button">Zrušit</button><button class="btn primary" id="eSave" type="button">Uložit otázku</button></div>`);
  const sync = () => {
    E.text = $('#eText').value;
    modal.querySelectorAll('[data-o]').forEach(inp => E.options[+inp.dataset.o] = inp.value);
    if ($('#eTime')) E.time = $('#eTime').value;
  };
  modal.oninput = sync;
  const ch = $('#chType'); if (ch) ch.onclick = () => openEditor(null);
  const idea = $('#idea'); if (idea) idea.onclick = () => { E.exI = (E.exI + 1) % t.ex.length; $('#eText').value = E.text = t.ex[E.exI]; };
  modal.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => { sync(); E.correct = +b.dataset.ok; drawEditor(); });
  modal.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { sync(); const i = +b.dataset.rm; E.options.splice(i, 1); if (E.correct >= i && E.correct > 0) E.correct--; drawEditor(); });
  const addO = $('#addO'); if (addO) addO.onclick = () => { sync(); E.options.push(''); drawEditor(); };
  modal.querySelectorAll('[data-nm]').forEach(b => b.onclick = () => {
    sync(); const n = names[+b.dataset.nm];
    let i = E.options.findIndex(o => !o.trim());
    if (i < 0) { if (E.options.length < 4) { E.options.push(''); i = E.options.length - 1; } else return toast('Všechny odpovědi jsou vyplněné.'); }
    E.options[i] = n; drawEditor();
  });
  const rmP = $('#rmPhoto'); if (rmP) rmP.onclick = () => { sync(); E.photo = null; drawEditor(); };
  $('#ePhoto').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    sync(); toast('Nahrávám fotku…');
    try { const data = await shrink(f); const r = await api('/api/photo', { ...authBody(), data }); E.photo = r.id; drawEditor(); toast('Fotka přidána.'); }
    catch (err) { toast(err.message || 'Fotku se nepodařilo nahrát.'); }
  };
  $('#mNo').onclick = closeModal;
  const del = $('#eDel'); if (del) del.onclick = async () => { const id = E.id; if (await ask('Opravdu smazat tuto otázku?', 'Smazat')) act('deleteQuestion', { qid: id }); };
  $('#eSave').onclick = async () => {
    sync();
    if (!E.text.trim()) return toast('Napiš otázku.');
    if (E.options.filter(o => o.trim()).length < 2) return toast('Vyplň aspoň 2 odpovědi.');
    if (!E.options[E.correct] || !E.options[E.correct].trim()) return toast('Správná odpověď nesmí být prázdná.');
    // prázdné odpovědi vyhodíme a posuneme index správné
    const opts = [], ci = E.options.reduce((acc, o, i) => { if (o.trim()) { if (i === E.correct) acc = opts.length; opts.push(o.trim()); } return acc; }, 0);
    const q = { id: E.id, type: E.type, text: E.text, options: opts, correct: ci, photo: E.photo, time: E.time ? +E.time : null };
    if (await act('saveQuestion', { q })) { closeModal(); toast('Otázka uložena.'); }
  };
}
function canDelete() {
  const st = S.st;
  if (st.role !== 'admin') return st.phase === 'lobby';
  if (st.phase === 'lobby') return true;
  const pos = st.order.indexOf(E.id);
  return pos > st.idx;
}
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise((ok, err) => { img.onload = ok; img.onerror = () => err(new Error('Tenhle soubor neumím otevřít jako obrázek.')); img.src = url; });
    const k = Math.min(1, 1100 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.8);
  } finally { URL.revokeObjectURL(url); }
}
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'confetti';
  const cols = ['#FF6B5B', '#4C8DFF', '#2DBE7E', '#FF5FA2', '#FFCF3F'];
  box.innerHTML = Array.from({ length: 70 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${cols[i % 5]};animation-duration:${2 + Math.random() * 2.5}s;animation-delay:${Math.random() * .8}s"></i>`).join('');
  document.body.appendChild(box); setTimeout(() => box.remove(), 5500);
}

// ---------- start ----------
(async () => {
  const params = new URLSearchParams(location.search);
  const kod = (params.get('kod') || '').replace(/\D/g, '');
  if (kod) { S.joinCode = kod; history.replaceState(null, '', location.pathname); }
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) {
    try { const info = await (await fetch('/api/info')).json(); if (info.lan && info.lan[0]) S.base = info.lan[0]; } catch {}
  }
  if (kod) {
    const ex = sessions().find(s => s.code === kod && s.role === 'player');
    if (ex) return openGame(ex);
    try { const r = await fetch('/api/check?code=' + kod); if (r.ok) { const j = await r.json(); S.joinName = j.name; S.joinRoster = j.roster || []; S.view = 'join'; } else toast('Hra s tímto kódem neexistuje.'); } catch {}
  }
  render();
})();
}
