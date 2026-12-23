// Náš Kvíz – herní server bez závislostí (stačí Node.js 18+)
// Spuštění: node server.js   (port lze změnit proměnnou PORT)
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC = path.join(__dirname, 'public');
const DATA = process.env.DATA_DIR || path.join(__dirname, 'data');
const PHOTOS = path.join(DATA, 'photos');
const GAMES_FILE = path.join(DATA, 'games.json');
const GAME_TTL = 48 * 3600 * 1000;

fs.mkdirSync(PHOTOS, { recursive: true });

const TYPES = ['pracoviste', 'firma', 'oblibene', 'pravda', 'radsi', 'kdo', 'hadej', 'vlastni'];
const AVATARS = 24;

/** @type {Record<string, any>} */
let games = {};
const streams = {}; // code -> Set of {res, role, pid}
const timers = {};

// ---------- pomocné ----------
const rid = (n = 12) => crypto.randomBytes(n).toString('base64url').slice(0, n);
const clampInt = (v, lo, hi, def) => { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def; };
const str = (v, max) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function newCode() {
  for (let i = 0; i < 1000; i++) {
    const c = String(1000 + Math.floor(Math.random() * 9000));
    if (!games[c]) return c;
  }
  return String(10000 + Math.floor(Math.random() * 90000));
}

let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { fs.writeFileSync(GAMES_FILE + '.tmp', JSON.stringify(games)); fs.renameSync(GAMES_FILE + '.tmp', GAMES_FILE); }
    catch (e) { console.error('Nelze uložit hry:', e.message); }
  }, 800);
}
function load() {
  try { games = JSON.parse(fs.readFileSync(GAMES_FILE, 'utf8')) || {}; } catch { games = {}; }
  const now = Date.now();
  for (const [c, g] of Object.entries(games)) {
    if (now - (g.touched || g.createdAt) > GAME_TTL) { removeGame(c); continue; }
    if (g.phase === 'question') armTimer(g);
  }
}
function removeGame(code) {
  const g = games[code];
  if (g) for (const q of g.questions) if (q.photo) fs.unlink(path.join(PHOTOS, q.photo + '.jpg'), () => {});
  delete games[code];
}
setInterval(() => {
  const now = Date.now();
  for (const [c, g] of Object.entries(games)) if (now - (g.touched || g.createdAt) > GAME_TTL && !(streams[c]?.size)) removeGame(c);
  save();
}, 3600 * 1000);

// ---------- skóre ----------
function pointsFor(g, q, a, pid) {
  if (!a) return 0;
  const ok = a.choice === q.correct || !!(g.accepted && g.accepted[q.id] && g.accepted[q.id][pid]);
  if (!ok) return 0;
  if (!g.settings.speedBonus) return 100;
  const t = (q.time || g.settings.time) * 1000;
  return 100 + Math.round(50 * Math.max(0, 1 - a.ms / t));
}
function scoredQids(g) {
  if (g.idx < 0) return [];
  const done = g.phase === 'question' ? g.idx : g.idx + 1;
  return g.order.slice(0, done);
}
function scores(g) {
  const s = {};
  for (const pid of Object.keys(g.players)) s[pid] = 0;
  for (const qid of scoredQids(g)) {
    const q = g.questions.find(x => x.id === qid);
    if (!q) continue;
    for (const [pid, a] of Object.entries(g.answers[qid] || {})) if (pid in s) s[pid] += pointsFor(g, q, a, pid);
  }
  return s;
}
// ---------- kolo štěstí (firemní kvíz) ----------
const WHEEL_MAX_ITEMS = 12;
// výhra může mít na konci váhu, např. „Poukaz 500 Kč *3“ = 3× větší šance; hráči ji nevidí
function parseItem(s) {
  const m = /^(.*?)\s*\*\s*(\d{1,3})\s*$/.exec(s);
  return m && m[1] ? { t: m[1], w: Math.min(100, Number(m[2])) } : { t: s, w: 1 };
}
const hasWheel = g => g.settings.wheel ?? (g.theme === 'firma');
function wheelOf(g) { return g.wheel || (g.wheel = { open: false, def: [], items: {}, spins: {}, results: {} }); }
const wheelPlayers = g => Object.values(g.players).filter(p => !p.isAdmin);
// jména připravená adminem předem (hráč si své jméno při připojení vybere)
const rosterList = g => Object.values(g.roster || {});
function setRoster(g, names) {
  g.roster ||= {};
  const taken = new Set(Object.values(g.players).map(p => p.name.toLowerCase()));
  for (const r of rosterList(g)) taken.add(r.name.toLowerCase());
  for (const n of names.map(x => str(x, 24)).filter(Boolean)) {
    if (taken.has(n.toLowerCase()) || rosterList(g).length >= 60) continue;
    const id = rid(12);
    g.roster[id] = { id, name: n, at: Date.now() };
    taken.add(n.toLowerCase());
  }
}
// výchozí počet zatočení: číslo pro všechny (standardně 1×), nebo 'rank' = podle umístění (1. místo 3×, 2.–3. místo 2×, ostatní 1×)
function defaultSpins(g) {
  const base = wheelOf(g).base ?? 1;
  if (base !== 'rank') return new Proxy({}, { get: () => base });
  const sc = scores(g), ps = wheelPlayers(g), out = {};
  for (const p of ps) {
    const rank = ps.filter(x => (sc[x.id] || 0) > (sc[p.id] || 0)).length + 1;
    out[p.id] = rank === 1 && (sc[p.id] || 0) > 0 ? 3 : rank <= 3 && (sc[p.id] || 0) > 0 ? 2 : 1;
  }
  return out;
}
function wheelFor(g, pid) {
  const w = wheelOf(g);
  const items = (w.items[pid] && w.items[pid].length ? w.items[pid] : w.def) || [];
  const spins = pid in w.spins ? w.spins[pid] : (defaultSpins(g)[pid] || 1);
  const results = w.results[pid] || [];
  return { items, spins, results, left: Math.max(0, spins - results.length), own: !!(w.items[pid] && w.items[pid].length), custom: pid in w.spins };
}
const currentQ = g => (g.idx >= 0 ? g.questions.find(q => q.id === g.order[g.idx]) : null);
const eligible = (g, q) => Object.keys(g.players).filter(pid => pid !== q.authorId);
// ve společné hře admin taky hraje: cizí otázky vidí až po jejich vyhodnocení
function adminSees(g, q) {
  if (g.mode !== 'shared' || !g.adminPid) return true;
  if (q.authorId === g.adminPid || g.phase === 'end') return true;
  const pos = g.order.indexOf(q.id);
  return pos >= 0 && (pos < g.idx || (pos === g.idx && g.phase === 'reveal'));
}
function onlinePids(code) { const s = new Set(); for (const c of streams[code] || []) if (c.pid) s.add(c.pid); return s; }

// ---------- stav pro klienty ----------
function pubQuestion(q, withCorrect) {
  return { id: q.id, type: q.type, text: q.text, options: q.options, photo: q.photo || null, authorId: q.authorId || null, time: q.time || null, correct: withCorrect ? q.correct : undefined };
}
function view(g, role, pid) {
  const sc = scores(g);
  const online = onlinePids(g.code);
  const players = Object.values(g.players).sort((a, b) => a.joinedAt - b.joinedAt).map(p => ({
    id: p.id, name: p.name, avatar: p.avatar, score: sc[p.id] || 0, online: online.has(p.id), isAdmin: !!p.isAdmin,
    qCount: g.questions.filter(q => q.authorId === p.id).length,
  }));
  const out = {
    serverNow: Date.now(), code: g.code, name: g.name, mode: g.mode, theme: g.theme || 'deti', settings: g.settings, phase: g.phase,
    idx: g.idx, total: g.order.length, players, role, me: pid || null,
  };
  const q = currentQ(g);
  const reveal = g.phase === 'reveal' || g.phase === 'end';
  if (q && g.phase !== 'lobby') {
    const ans = g.answers[q.id] || {};
    const elig = eligible(g, q);
    const adminPlays = role === 'admin' && g.mode === 'shared' && g.adminPid;
    out.q = pubQuestion(q, reveal || (role === 'admin' && !adminPlays) || (adminPlays && q.authorId === pid));
    out.deadline = g.deadline;
    out.answered = elig.filter(p => ans[p]).length;
    out.eligible = elig.length;
    if (reveal || (role === 'admin' && !adminPlays)) {
      out.dist = q.options.map((_, i) => Object.values(ans).filter(a => a.choice === i).length);
      out.answeredBy = Object.fromEntries(Object.entries(ans).map(([k, a]) => [k, a.choice]));
      out.accepted = Object.keys((g.accepted || {})[q.id] || {});
    } else if (adminPlays) {
      out.answeredBy = Object.fromEntries(Object.keys(ans).map(k => [k, null])); // jen kdo, ne co
    }
    if (role === 'player' || adminPlays) {
      out.mine = q.authorId === pid;
      out.myAnswer = ans[pid] ? ans[pid].choice : null;
      if (reveal) out.myPoints = pointsFor(g, q, ans[pid], pid);
    }
  }
  if (hasWheel(g)) {
    const w = wheelOf(g);
    if (role === 'admin') {
      out.wheel = { open: w.open, def: w.def, base: w.base ?? 1, players: Object.fromEntries([...wheelPlayers(g), ...rosterList(g)].map(p => [p.id, wheelFor(g, p.id)])) };
    } else if (pid && g.players[pid] && !g.players[pid].isAdmin) {
      const me = wheelFor(g, pid);
      out.wheel = { open: w.open && g.phase === 'end', left: me.left, spins: me.spins, results: me.results, items: w.open && g.phase === 'end' ? me.items.map(x => parseItem(x).t) : [] };
    }
  }
  if (role === 'admin') {
    out.questions = g.questions.filter(x => adminSees(g, x)).map(x => pubQuestion(x, true));
    out.qTotal = g.questions.length;
    out.order = g.order;
    out.adminPid = g.adminPid || null;
    out.roster = rosterList(g).sort((a, b) => a.at - b.at).map(r => ({ id: r.id, name: r.name }));
  } else if (g.mode === 'shared') {
    out.myQuestions = g.questions.filter(x => x.authorId === pid).map(x => pubQuestion(x, true));
  }
  return out;
}

function broadcast(g) {
  g.touched = Date.now();
  for (const c of streams[g.code] || []) sendTo(c, g);
  save();
}
function sendTo(c, g) {
  try { c.res.write('data: ' + JSON.stringify(view(g, c.role, c.pid)) + '\n\n'); } catch {}
}

// ---------- průběh hry ----------
function armTimer(g) {
  clearTimeout(timers[g.code]);
  if (g.phase !== 'question' || !g.deadline) return;
  timers[g.code] = setTimeout(() => {
    const cur = games[g.code];
    if (cur && cur.phase === 'question' && Date.now() >= cur.deadline - 50) { cur.phase = 'reveal'; broadcast(cur); }
    else if (cur) armTimer(cur);
  }, Math.max(0, g.deadline - Date.now()) + 100);
}
function goQuestion(g, idx) {
  g.idx = idx;
  const q = currentQ(g);
  g.phase = 'question';
  g.answers[q.id] = {};
  g.qStart = Date.now();
  g.deadline = g.qStart + (q.time || g.settings.time) * 1000 + 1500; // 1,5 s na přečtení
  armTimer(g);
}
function maybeAutoReveal(g) {
  const q = currentQ(g);
  if (!q || g.phase !== 'question') return;
  const online = onlinePids(g.code);
  const ans = g.answers[q.id] || {};
  const waiting = eligible(g, q).filter(p => online.has(p) && !ans[p]);
  const anyAnswered = Object.keys(ans).length > 0;
  if (waiting.length === 0 && anyAnswered) { g.phase = 'reveal'; clearTimeout(timers[g.code]); }
}

function cleanQuestion(input, g, authorId) {
  const type = TYPES.includes(input.type) ? input.type : 'vlastni';
  const text = str(input.text, 220);
  if (!text) throw new Error('Napiš otázku.');
  let options = (Array.isArray(input.options) ? input.options : []).map(o => str(o, 90)).filter(Boolean).slice(0, 4);
  if (type === 'pravda') options = ['Pravda', 'Lež'];
  if (options.length < 2) throw new Error('Otázka potřebuje aspoň 2 odpovědi.');
  const correct = clampInt(input.correct, 0, options.length - 1, 0);
  let photo = null;
  if (typeof input.photo === 'string' && /^[A-Za-z0-9_-]{6,40}$/.test(input.photo) && fs.existsSync(path.join(PHOTOS, input.photo + '.jpg'))) photo = input.photo;
  const time = input.time ? clampInt(input.time, 5, 300, null) : null;
  return { type, text, options, correct, photo, authorId, time };
}

function act(g, who, body) {
  const isAdmin = who.role === 'admin';
  const pid = who.pid;
  const a = body.act;
  const needAdmin = () => { if (!isAdmin) throw new Error('Tohle může jen administrátor.'); };

  switch (a) {
    case 'saveQuestion': {
      const existing = body.q && body.q.id ? g.questions.find(x => x.id === body.q.id) : null;
      if (!isAdmin) {
        if (g.mode !== 'shared') throw new Error('V této hře otázky zadává administrátor.');
        if (g.phase !== 'lobby') throw new Error('Hra už běží, otázky teď měnit nejdou.');
        if (existing && existing.authorId !== pid) throw new Error('Tohle není tvoje otázka.');
        if (!existing && g.questions.filter(x => x.authorId === pid).length >= g.settings.maxPerPlayer)
          throw new Error(`Můžeš přidat nejvýš ${g.settings.maxPerPlayer} ${g.settings.maxPerPlayer === 1 ? 'otázku' : g.settings.maxPerPlayer < 5 ? 'otázky' : 'otázek'}.`);
      }
      if (isAdmin && existing && !adminSees(g, existing)) throw new Error('Tuhle otázku uvidíš až po vyhodnocení.');
      const clean = cleanQuestion(body.q || {}, g, existing ? existing.authorId : (pid || null));
      if (existing) {
        if (existing.photo && existing.photo !== clean.photo) fs.unlink(path.join(PHOTOS, existing.photo + '.jpg'), () => {});
        Object.assign(existing, clean);
        // odpovědi mimo nový rozsah zahodit
        for (const ans of [g.answers[existing.id] || {}]) for (const [k, v] of Object.entries(ans)) if (v.choice >= existing.options.length) delete ans[k];
      } else {
        const q = { id: rid(8), ...clean };
        g.questions.push(q);
        if (g.phase !== 'lobby') g.order.push(q.id); // admin přidal otázku za běhu -> na konec
      }
      break;
    }
    case 'deleteQuestion': {
      const q = g.questions.find(x => x.id === body.qid);
      if (!q) break;
      if (!isAdmin && (q.authorId !== pid || g.phase !== 'lobby')) throw new Error('Tuhle otázku smazat nemůžeš.');
      if (isAdmin && !adminSees(g, q)) throw new Error('Tuhle otázku smazat nemůžeš.');
      const pos = g.order.indexOf(q.id);
      if (pos >= 0 && g.phase !== 'lobby') {
        if (pos <= g.idx) throw new Error('Už položenou otázku smazat nejde, můžeš ji jen upravit.');
        g.order.splice(pos, 1);
      }
      if (q.photo) fs.unlink(path.join(PHOTOS, q.photo + '.jpg'), () => {});
      g.questions = g.questions.filter(x => x !== q);
      delete g.answers[q.id];
      break;
    }
    case 'moveQuestion': {
      needAdmin();
      if (g.phase !== 'lobby') throw new Error('Pořadí jde měnit jen před startem.');
      const i = g.questions.findIndex(x => x.id === body.qid), j = i + (body.dir > 0 ? 1 : -1);
      if (i < 0 || j < 0 || j >= g.questions.length) break;
      [g.questions[i], g.questions[j]] = [g.questions[j], g.questions[i]];
      break;
    }
    case 'settings': {
      needAdmin();
      const s = body.settings || {};
      if ('name' in body) g.name = str(body.name, 60) || g.name;
      if ('time' in s) g.settings.time = clampInt(s.time, 5, 300, g.settings.time);
      if ('maxPerPlayer' in s) g.settings.maxPerPlayer = clampInt(s.maxPerPlayer, 1, 10, g.settings.maxPerPlayer);
      if ('speedBonus' in s) g.settings.speedBonus = !!s.speedBonus;
      if ('shuffle' in s) g.settings.shuffle = !!s.shuffle;
      if ('autoNext' in s) g.settings.autoNext = !!s.autoNext;
      if ('wheel' in s) g.settings.wheel = !!s.wheel;
      break;
    }
    case 'start': {
      needAdmin();
      if (!g.questions.length) throw new Error('Zatím tu není žádná otázka.');
      const ids = g.questions.map(q => q.id);
      g.order = g.mode === 'shared' || g.settings.shuffle ? spreadAuthors(g, shuffle(ids)) : ids;
      g.answers = {}; g.accepted = {};
      goQuestion(g, 0);
      break;
    }
    case 'reveal': needAdmin(); if (g.phase === 'question') { g.phase = 'reveal'; clearTimeout(timers[g.code]); } break;
    case 'addTime': {
      needAdmin();
      if (g.phase === 'question') { g.deadline += clampInt(body.sec, 1, 120, 10) * 1000; armTimer(g); }
      break;
    }
    case 'next': {
      needAdmin();
      if (g.phase === 'question') { g.phase = 'reveal'; clearTimeout(timers[g.code]); break; }
      if (g.phase !== 'reveal') break;
      if (g.idx + 1 >= g.order.length) { g.phase = 'end'; break; }
      goQuestion(g, g.idx + 1);
      break;
    }
    case 'end': needAdmin(); clearTimeout(timers[g.code]); if (g.phase !== 'lobby') g.phase = 'end'; break;
    case 'restart': {
      needAdmin();
      clearTimeout(timers[g.code]);
      g.phase = 'lobby'; g.idx = -1; g.order = []; g.answers = {}; g.accepted = {}; g.deadline = null;
      if (g.wheel) { g.wheel.open = false; g.wheel.results = {}; }
      break;
    }
    case 'roster': {
      needAdmin();
      if (Array.isArray(body.add)) setRoster(g, body.add.slice(0, 60));
      if (body.remove && g.roster) { delete g.roster[body.remove]; if (g.wheel) { delete g.wheel.items[body.remove]; delete g.wheel.spins[body.remove]; } }
      break;
    }
    case 'kick': {
      needAdmin();
      if (body.pid === g.adminPid) throw new Error('Sebe odebrat nemůžeš.');
      delete g.players[body.pid];
      for (const c of streams[g.code] || []) if (c.pid === body.pid) { try { c.res.write('event: kicked\ndata: {}\n\n'); c.res.end(); } catch {} }
      break;
    }
    case 'accept': {
      needAdmin();
      const q = g.questions.find(x => x.id === body.qid);
      if (!q || !adminSees(g, q) || g.phase === 'lobby') throw new Error('Tuhle odpověď teď uznat nejde.');
      const acc = (g.accepted ||= {})[q.id] ||= {};
      if (body.on) acc[str(body.pid, 20)] = true; else delete acc[str(body.pid, 20)];
      break;
    }
    case 'wheelSet': {
      needAdmin();
      const w = wheelOf(g);
      const clean = Array.isArray(body.items) ? body.items.map(x => str(x, 60)).filter(Boolean).slice(0, WHEEL_MAX_ITEMS) : null;
      if (body.pid === '_def') {
        if (clean) w.def = clean;
        if ('base' in body) w.base = body.base === 'rank' ? 'rank' : clampInt(body.base, 1, 10, 1);
        break;
      }
      if (!g.players[body.pid] && !(g.roster || {})[body.pid]) throw new Error('Tenhle hráč už ve hře není.');
      if (clean) { if (clean.length) w.items[body.pid] = clean; else delete w.items[body.pid]; }
      if ('spins' in body) { if (body.spins == null) delete w.spins[body.pid]; else w.spins[body.pid] = clampInt(body.spins, 0, 10, 1); }
      break;
    }
    case 'wheelOpen': {
      needAdmin();
      if (!hasWheel(g)) throw new Error('Kolo štěstí je v nastavení hry vypnuté.');
      if (body.on && g.phase !== 'end') throw new Error('Kolo štěstí jde spustit až po konci hry.');
      wheelOf(g).open = !!body.on;
      break;
    }
    case 'spin': {
      if (isAdmin) throw new Error('Kolem točí hráči.');
      const w = wheelOf(g);
      if (!hasWheel(g) || !w.open || g.phase !== 'end') throw new Error('Kolo štěstí ještě není spuštěné.');
      const me = wheelFor(g, pid);
      if (!me.items.length) throw new Error('Do tvého kola zatím nikdo nic nenapsal.');
      if (me.left <= 0) throw new Error('Už jsi zatočil/a všechno.');
      const parsed = me.items.map(parseItem), total = parsed.reduce((a, x) => a + x.w, 0);
      if (total <= 0) throw new Error('Všechny výhry v kole mají šanci 0.');
      let r = crypto.randomInt(total), i = 0;
      while (r >= parsed[i].w) { r -= parsed[i].w; i++; }
      (w.results[pid] ||= []).push({ i, item: parsed[i].t, at: Date.now() });
      break;
    }
    case 'answer': {
      if (isAdmin && !pid) throw new Error('Administrátor neodpovídá.');
      const q = currentQ(g);
      if (!q || g.phase !== 'question') throw new Error('Teď se neodpovídá.');
      if (q.authorId === pid) throw new Error('Na svou vlastní otázku neodpovídáš.');
      const ans = g.answers[q.id] || (g.answers[q.id] = {});
      if (ans[pid]) break;
      const choice = clampInt(body.choice, 0, q.options.length - 1, -1);
      if (choice < 0) throw new Error('Neplatná odpověď.');
      ans[pid] = { choice, ms: Math.max(0, Date.now() - g.qStart - 1500) };
      maybeAutoReveal(g);
      break;
    }
    case 'profile': {
      if (isAdmin && !pid) break;
      const p = g.players[pid];
      p.name = str(body.name, 24) || p.name;
      p.avatar = clampInt(body.avatar, 0, AVATARS - 1, p.avatar);
      break;
    }
    case 'leave': {
      if (isAdmin) break;
      if (g.phase === 'lobby') {
        g.questions.filter(q => q.authorId === pid && q.photo).forEach(q => fs.unlink(path.join(PHOTOS, q.photo + '.jpg'), () => {}));
        g.questions = g.questions.filter(q => q.authorId !== pid);
      }
      delete g.players[pid];
      break;
    }
    default: throw new Error('Neznámá akce.');
  }
}

// promíchané otázky – snaží se, aby stejný autor nešel dvakrát po sobě
function spreadAuthors(g, ids) {
  const author = id => (g.questions.find(q => q.id === id) || {}).authorId || null;
  const pool = ids.slice(), out = [];
  let prev;
  while (pool.length) {
    const left = {};
    for (const id of pool) { const a = author(id) || '_' + id; left[a] = (left[a] || 0) + 1; }
    let cand = pool.filter(id => !author(id) || author(id) !== prev);
    if (!cand.length) cand = pool;
    const best = Math.max(...cand.map(id => left[author(id) || '_' + id]));
    const pick = cand.find(id => left[author(id) || '_' + id] === best);
    pool.splice(pool.indexOf(pick), 1);
    out.push(pick); prev = author(pick);
  }
  return out;
}

// ---------- HTTP ----------
function lanUrls() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) for (const n of list || [])
    if (n.family === 'IPv4' && !n.internal) out.push(`http://${n.address}:${PORT}`);
  return out;
}
function json(res, code, obj) { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); }
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { reject(new Error('Soubor je moc velký.')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); } catch { reject(new Error('Špatná data.')); } });
    req.on('error', reject);
  });
}
function auth(g, body) {
  if (body.admin && body.admin === g.adminToken) return { role: 'admin', pid: g.adminPid || undefined };
  if (body.pid && g.players[body.pid]) return { role: 'player', pid: body.pid };
  return null;
}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  try {
    if (p === '/api/stream' && req.method === 'GET') {
      const g = games[url.searchParams.get('code')];
      if (!g) return json(res, 404, { error: 'Hra s tímto kódem neexistuje.' });
      const who = auth(g, { admin: url.searchParams.get('admin'), pid: url.searchParams.get('pid') });
      if (!who) return json(res, 403, { error: 'Do této hry nejsi přihlášen/a.' });
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
      res.write('retry: 2000\n\n');
      const c = { res, role: who.role, pid: who.pid };
      (streams[g.code] ||= new Set()).add(c);
      const ping = setInterval(() => { try { res.write(': ping\n\n'); } catch {} }, 20000);
      broadcast(g);
      req.on('close', () => {
        clearInterval(ping);
        streams[g.code]?.delete(c);
        const cur = games[g.code];
        if (cur) { maybeAutoReveal(cur); broadcast(cur); }
      });
      return;
    }
    if (p === '/api/info') return json(res, 200, { lan: lanUrls(), port: PORT });
    if (p === '/api/check') {
      const g = games[url.searchParams.get('code')];
      return g ? json(res, 200, { ok: true, name: g.name, phase: g.phase, roster: rosterList(g).sort((a, b) => a.at - b.at).map(r => ({ id: r.id, name: r.name })) }) : json(res, 404, { error: 'Hra s tímto kódem neexistuje.' });
    }
    if (p === '/api/create' && req.method === 'POST') {
      const b = await readBody(req, 10000);
      const code = newCode();
      const g = games[code] = {
        code, adminToken: rid(18), createdAt: Date.now(), touched: Date.now(),
        name: str(b.name, 60) || (b.theme === 'firma' ? 'Firemní kvíz' : 'Náš Kvíz'), mode: b.mode === 'shared' ? 'shared' : 'admin', theme: b.theme === 'firma' ? 'firma' : 'deti',
        settings: { time: clampInt(b.time, 5, 300, 20), maxPerPlayer: clampInt(b.maxPerPlayer, 1, 10, 5), speedBonus: b.speedBonus !== false, shuffle: !!b.shuffle, autoNext: false, wheel: 'wheel' in b ? !!b.wheel : b.theme === 'firma' },
        phase: 'lobby', players: {}, questions: [], order: [], idx: -1, answers: {}, deadline: null,
      };
      if (g.mode === 'shared') {
        const apid = rid(12);
        g.adminPid = apid;
        g.players[apid] = { id: apid, name: str(b.adminName, 24) || 'Admin', avatar: clampInt(b.adminAvatar, 0, AVATARS - 1, Math.floor(Math.random() * AVATARS)), joinedAt: Date.now(), isAdmin: true };
      }
      if (Array.isArray(b.roster)) setRoster(g, b.roster.slice(0, 60));
      save();
      return json(res, 200, { code, admin: g.adminToken });
    }
    if (p === '/api/join' && req.method === 'POST') {
      const b = await readBody(req, 10000);
      const g = games[str(b.code, 8)];
      if (!g) return json(res, 404, { error: 'Hra s tímto kódem neexistuje.' });
      if (b.pid && g.players[b.pid]) return json(res, 200, { pid: b.pid });
      if (b.claim) {
        const r = (g.roster || {})[str(b.claim, 20)];
        if (!r) return json(res, 400, { error: 'Tohle jméno už si někdo vybral.' });
        delete g.roster[r.id];
        g.players[r.id] = { id: r.id, name: r.name, avatar: clampInt(b.avatar, 0, AVATARS - 1, 0), joinedAt: Date.now() };
        broadcast(g);
        return json(res, 200, { pid: r.id });
      }
      const name = str(b.name, 24);
      if (!name) return json(res, 400, { error: 'Napiš své jméno.' });
      if (Object.keys(g.players).length >= 60) return json(res, 400, { error: 'Hra je plná.' });
      const pid = rid(12);
      g.players[pid] = { id: pid, name, avatar: clampInt(b.avatar, 0, AVATARS - 1, 0), joinedAt: Date.now() };
      broadcast(g);
      return json(res, 200, { pid });
    }
    if (p === '/api/photo' && req.method === 'POST') {
      const b = await readBody(req, 3 * 1024 * 1024);
      const g = games[b.code];
      if (!g || !auth(g, b)) return json(res, 403, { error: 'Nejsi ve hře.' });
      const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(b.data || '');
      if (!m) return json(res, 400, { error: 'Obrázek se nepodařilo nahrát.' });
      const buf = Buffer.from(m[1], 'base64');
      if (buf[0] !== 0xff || buf[1] !== 0xd8) return json(res, 400, { error: 'Obrázek se nepodařilo nahrát.' });
      const id = rid(16);
      fs.writeFileSync(path.join(PHOTOS, id + '.jpg'), buf);
      return json(res, 200, { id });
    }
    if (p.startsWith('/photo/')) {
      const id = p.slice(7);
      if (!/^[A-Za-z0-9_-]{6,40}$/.test(id)) return json(res, 404, {});
      const f = path.join(PHOTOS, id + '.jpg');
      if (!fs.existsSync(f)) return json(res, 404, {});
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400' });
      return fs.createReadStream(f).pipe(res);
    }
    if (p === '/api/act' && req.method === 'POST') {
      const b = await readBody(req, 50000);
      const g = games[b.code];
      if (!g) return json(res, 404, { error: 'Hra s tímto kódem neexistuje.' });
      const who = auth(g, b);
      if (!who) return json(res, 403, { error: 'Do této hry nejsi přihlášen/a.' });
      act(g, who, b);
      broadcast(g);
      return json(res, 200, { ok: true });
    }
    // statické soubory
    let file = p === '/' ? '/index.html' : p;
    const full = path.normalize(path.join(PUBLIC, file));
    if (!full.startsWith(PUBLIC) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
      if (!p.startsWith('/api/')) { res.writeHead(200, { 'Content-Type': MIME['.html'] }); return fs.createReadStream(path.join(PUBLIC, 'index.html')).pipe(res); }
      return json(res, 404, { error: 'Nenalezeno.' });
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    fs.createReadStream(full).pipe(res);
  } catch (e) {
    json(res, 400, { error: e.message || 'Něco se pokazilo.' });
  }
});

load();
server.listen(PORT, '0.0.0.0', () => {
  console.log('\n  🎉 Náš Kvíz běží!\n');
  console.log(`  Na tomto počítači:  http://localhost:${PORT}`);
  for (const u of lanUrls()) console.log(`  Ve stejné Wi-Fi:    ${u}`);
  console.log('\n  Ukončíš to klávesami Ctrl+C.\n');
});
