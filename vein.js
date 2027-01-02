// 靈脈爭奪的規則引擎：只靠名單、出征指令和場次編號，一秒一秒推算，每台裝置算出來都一樣。
// 名單 snaps：{uid:{n,l,p,s,w,y,k,g:[宗門代號,名稱,旗色],gr:職位,su:報名時間,bl:道友編號字串,at}}
// 指令 logs：{uid:{o:'秒(36進位3碼)+目標1碼'重複, p:'秒3碼+目標1碼+道友編號2碼'重複}}；目標 0～8 靈脈、c 回城、z 自動
(function (g) {
  const LEN = 1800, MOVE = 30, SIEGE = 10, TEAM = 10, DEF = 3, FAT = .05, FMAX = 10, REST = 10, NPC = 'npc';
  // 名稱、階、每分鐘積分、血量、地圖位置（百分比）、佔領貢獻
  const V = [['天脈', 5, 30, 50, 47], ['青龍地脈', 3, 20, 26, 35], ['白虎地脈', 3, 20, 74, 35], ['玄武地脈', 3, 20, 50, 73],
    ['東嶺人脈', 1, 10, 50, 19], ['西澤人脈', 1, 10, 15, 55], ['南荒人脈', 1, 10, 85, 55], ['北原人脈', 1, 10, 31, 86], ['雲海人脈', 1, 10, 69, 86]]
    .map((a, i) => ({ i, n: a[0], p: a[1], hp: a[2], x: a[3], y: a[4], cap: { 5: 80, 3: 40, 1: 20 }[a[1]] }));
  const CASTLE = [[10, 92], [90, 92], [10, 9], [90, 9], [10, 72], [90, 72], [10, 25], [90, 25]];
  const b36 = (n, w) => Math.max(0, n | 0).toString(36).padStart(w, '0').slice(-w);
  const enc = { own: (t, c) => b36(t, 3) + c, bot: (t, c, i) => b36(t, 3) + c + b36(i, 2) };
  const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;

  // ---- 名單 ----
  function signed(snaps, T, dead) {
    const o = {};
    for (const u of Object.keys(snaps).sort(cmp)) {
      const e = snaps[u]; if (!e || !e.g || e.g[0] === 'main' || !(e.gr >= 1) || !(e.su > 0 && e.su <= dead) || !(e.at <= T)) continue;
      const q = o[e.g[0]]; if (!q) o[e.g[0]] = { id: e.g[0], n: e.g[1], em: e.g[2], su: e.su, at: e.at, bl: e.bl || '' };
      else { q.su = Math.min(q.su, e.su); if (e.at > q.at) { q.at = e.at; q.n = e.g[1]; q.em = e.g[2]; q.bl = e.bl || '' } }
    }
    return Object.values(o).sort((a, b) => a.su - b.su || cmp(a.id, b.id)).slice(0, CASTLE.length - 1);
  }
  // deps：read(uid,紀錄) 轉成 {name,look,pow,st,sk}；bots(T) 道友名單
  function roster(ev, snaps, deps) {
    const T = ev.at, gs = signed(snaps, T, ev.dead), teams = gs.map(q => ({ ...q, ms: [], pow: 0 }));
    teams.push({ id: NPC, n: '散修盟', em: 7, ms: [], pow: 0, bl: '' });
    const units = [], tx = {}; teams.forEach((t, i) => tx[t.id] = i);
    const put = (t, u) => { u.g = t; u.ix = units.length; units.push(u); teams[t].ms.push(u.ix); teams[t].pow += u.pow };
    const add = late => { for (const id of Object.keys(snaps).sort((a, b) => late ? (snaps[a] || {}).at - (snaps[b] || {}).at || cmp(a, b) : cmp(a, b))) {
      const e = snaps[id]; if (!e || !e.g || (e.at > T) !== late) continue; const t = e.g[0] === 'main' ? tx[NPC] : tx[e.g[0]]; if (t == null || !(e.at < T + LEN * 1e3)) continue;
      const p = deps.read(id, e); if (p) put(t, { id, name: p.name, look: p.look, pow: p.pow, st: p.st, sk: p.sk, gr: e.gr | 0, from: Math.max(0, Math.ceil((e.at - T) / 1e3)) });
    } }; add(false);
    const bs = deps.bots(T).slice().sort((a, b) => b.pow - a.pow || cmp(a.id, b.id)), used = new Set(), by = new Map(bs.map(b => [b.id, b]));
    const bot = b => ({ id: b.id, bot: 1, bi: +b.id.slice(3), name: b.name, look: b.look, pow: b.pow, st: b.st, sk: b.sk, gr: 0, from: 0 });
    teams.forEach((t, i) => { const s = String(t.bl || ''); for (let k = 0; k + 2 <= s.length; k += 2) { const b = by.get('bot' + parseInt(s.slice(k, k + 2), 36)); if (b && !used.has(b.id) && t.ms.length < TEAM) { used.add(b.id); put(i, bot(b)) } } });
    // 人數不夠的由散修補：總戰力最低的那一宗先挑最強的
    for (const b of bs) { if (used.has(b.id)) continue; let w = -1; teams.forEach((t, i) => { if (t.ms.length < TEAM && (w < 0 || t.pow < teams[w].pow)) w = i }); if (w < 0) break; used.add(b.id); put(w, { ...bot(b), hire: 1 }) }
    add(true);
    return { ev, teams, units, ix: Object.fromEntries(units.map(u => [u.id, u.ix])) };
  }
  // ---- 指令 ----
  function orders(R, logs) {
    const o = [], ok = c => /^[0-8cz]$/.test(c);
    for (const id of Object.keys(logs || {}).sort(cmp)) {
      const u = R.units[R.ix[id]], e = logs[id]; if (!u || u.bot || !e) continue; const a = String(e.o || ''), p = String(e.p || '');
      for (let k = 0; k + 4 <= a.length && k < 320; k += 4) { const t = parseInt(a.slice(k, k + 3), 36), c = a[k + 3]; if (t >= u.from && t < LEN && ok(c)) o.push([t, u.ix, c]) }
      if (u.gr >= 1) for (let k = 0; k + 6 <= p.length && k < 300; k += 6) { const t = parseInt(p.slice(k, k + 3), 36), c = p[k + 3], b = R.units[R.ix['bot' + parseInt(p.slice(k + 4, k + 6), 36)]]; if (b && b.g === u.g && t >= 0 && t < LEN && ok(c)) o.push([t, b.ix, c]) }
    }
    return o.sort((a, b) => a[0] - b[0] || a[1] - b[1] || cmp(a[2], b[2]));
  }
  // ---- 推算 ----
  const start = R => ({ t: -1, v: V.map(v => ({ o: -1, hp: v.hp, d: [] })), sc: R.teams.map(() => 0), n: R.teams.map(() => 0),
    // s：c 在城、m 行軍、d 防守、a 攻打；f 疲勞；at 到達或下次攻打的時間；r 上次休息的時間；au 自動
    u: R.units.map(() => ({ s: 'c', v: -1, at: 0, f: 0, r: 0, au: 1, hold: 0, p: 0, w: 0, l: 0, cp: 0 })), log: [] });
  const copy = s => ({ t: s.t, v: s.v.map(v => ({ o: v.o, hp: v.hp, d: v.d.slice() })), sc: s.sc.slice(), n: s.n.slice(), u: s.u.map(u => ({ ...u })), log: s.log.slice() });
  const tired = (st, f) => { const m = 1 - FAT * f; return { ...st, hp: Math.max(1, Math.round(st.hp * m)), atk: Math.max(1, Math.round(st.atk * m)), def: Math.max(1, Math.round(st.def * m)) } };
  function duel(R, a, d, fa, fd, t, deps) {
    const k = a + '_' + d + '_' + fa + '_' + fd + '_' + t, c = R.fc || (R.fc = new Map()); if (c.has(k)) return c.get(k);
    const A = R.units[a], D = R.units[d], x = tired(A.st, fa), y = tired(D.st, fd), r = deps.fight({ ...x, sk: A.sk }, { ...y, sk: D.sk }, { rng: deps.rng(R.ev.id + k), rounds: 30 });
    const h = r.log.length ? r.log[r.log.length - 1].h : [1, 1]; if (!r.win && h[0] > 0) r.win = h[0] / x.hp >= h[1] / y.hp; c.set(k, r.win); if (c.size > 6000) c.clear(); return r.win;
  }
  const replay = (R, e, deps) => { const A = R.units[e.a], D = R.units[e.d], x = { ...tired(A.st, e.fa), sk: A.sk }, y = { ...tired(D.st, e.fd), sk: D.sk }, k = e.a + '_' + e.d + '_' + e.fa + '_' + e.fd + '_' + e.t, r = deps.fight(x, y, { rng: deps.rng(R.ev.id + k), rounds: 30 }); r.win = e.w; return { A, D, x, y, r } };
  function step(R, S, od, deps) {
    const t = ++S.t, U = S.u, N = R.units;
    const home = (i, man) => { const u = U[i]; u.s = 'c'; u.v = -1; u.r = t; if (!man) u.hold = 0 };
    const leave = i => { const u = U[i]; if (u.s === 'd') { const d = S.v[u.v].d, k = d.indexOf(i); if (k >= 0) d.splice(k, 1) } };
    const go = (i, v) => { leave(i); const u = U[i]; u.s = 'm'; u.fr = u.v; u.v = v; u.at = t + MOVE };
    const cap = (i, vi) => { const v = S.v[vi], g0 = N[i].g; v.d.forEach(k => home(k)); v.o = g0; v.hp = V[vi].hp; v.d = [i]; const u = U[i]; u.s = 'd'; u.v = vi; u.p += V[vi].cap; u.cp++; S.n[g0]++; S.log.push({ t, k: 'c', a: i, v: vi });
      U.forEach((z, k) => { if (k !== i && z.s === 'a' && z.v === vi && N[k].g === g0) { if (v.d.length < DEF) { z.s = 'd'; v.d.push(k) } else home(k) } }) };
    const siege = (i, vi) => { const v = S.v[vi], u = U[i], d = v.d[0];
      if (d == null) { v.hp -= 10; S.log.push({ t, k: 'e', a: i, v: vi }); u.p += 5; if (v.hp <= 0) return cap(i, vi); u.s = 'a'; u.at = t + SIEGE; return }
      const fa = u.f, fd = U[d].f, w = duel(R, i, d, fa, fd, t, deps); S.log.push({ t, k: 'f', a: i, d, fa, fd, v: vi, w }); u.f = Math.min(FMAX, u.f + 1); U[d].f = Math.min(FMAX, U[d].f + 1);
      if (w) { u.w++; U[d].l++; u.p += 15; U[d].p += 4; v.hp -= 10; v.d.shift(); home(d); if (v.hp <= 0) return cap(i, vi); u.s = 'a'; u.at = t + SIEGE }
      else { u.l++; U[d].w++; u.p += 4; U[d].p += 12; v.hp -= 2; v.d.push(v.d.shift()); if (v.hp <= 0) return cap(i, vi); home(i) } };
    // 1 指令
    for (const e of od) { const i = e[1], u = U[i], c = e[2]; if (t < N[i].from) continue; if (c === 'z') { u.au = 1; u.hold = 0; continue } if (!N[i].bot) u.au = 0; u.hold = t + 120;
      if (c === 'c') { if (u.s !== 'c') { leave(i); u.s = 'm'; u.fr = u.v; u.v = -2; u.at = t + MOVE } } else { const v = +c; if (!((u.s === 'd' || u.s === 'a' || u.s === 'm') && u.v === v)) go(i, v) } }
    // 2 到達
    for (let i = 0; i < U.length; i++) { const u = U[i]; if (u.s !== 'm' || u.at > t) continue; if (u.v === -2) { home(i, 1); continue } const v = S.v[u.v], gi = N[i].g;
      if (v.o === gi) { if (v.d.length < DEF) { u.s = 'd'; v.d.push(i) } else home(i) } else if (v.o < 0) cap(i, u.v); else siege(i, u.v) }
    // 3 持續攻打
    for (let i = 0; i < U.length; i++) { const u = U[i]; if (u.s !== 'a' || u.at > t) continue; const v = S.v[u.v]; if (v.o === N[i].g) { if (v.d.length < DEF) { u.s = 'd'; v.d.push(i) } else home(i) } else siege(i, u.v) }
    // 4 休息、自動行動、積分
    for (let i = 0; i < U.length; i++) { const u = U[i]; if (u.s === 'c' && u.f > 0 && t - u.r >= REST) { u.f--; u.r = t }
      if (u.s === 'c' && t >= N[i].from + 2 && t >= u.hold && u.au && (t + i * 5) % 9 === 0 && u.f <= 3) ai(R, S, i, go, deps) }
    S.v.forEach((v, k) => { if (v.o >= 0) { S.sc[v.o] += V[k].p / 60; if (t % 30 === 0) v.d.forEach(i => U[i].p += V[k].p) } });
  }
  function ai(R, S, i, go, deps) {
    const N = R.units, me = N[i], r = deps.rng(R.ev.id + 'ai' + me.id + '_' + S.t), W = [], inc = V.map(() => 0), pw = k => N[k].pow * (1 - FAT * S.u[k].f) ** 2;
    S.u.forEach((u, k) => { if (k !== i && N[k].g === me.g && (u.s === 'm' || u.s === 'a') && u.v >= 0) inc[u.v]++ });
    V.forEach((q, k) => { const v = S.v[k]; let w = 0; if (v.o < 0) w = q.p * 5; else if (v.o === me.g) { const n = v.d.length + inc[k]; w = n < DEF ? q.p * 2.2 * (DEF - n) : 0 } else { const m = v.d.length ? v.d.reduce((a, x) => a + pw(x), 0) / v.d.length : 0; w = q.p * (m ? Math.max(.12, Math.min(3, (pw(i) / m) ** 2)) : 5) * (1.6 - v.hp / q.hp * .6) } W.push(w / (1 + inc[k] * .8)) });
    const z = W.reduce((a, b) => a + b, 0); if (!(z > 0)) return; let x = r() * z, k = 0; while (k < 8 && (x -= W[k]) > 0) k++; go(i, k);
  }
  // 帶存檔點的推算器：有晚到的指令就退回前一個存檔點重算
  function engine(R, deps) {
    let S = start(R), cp = [copy(S)], od = [], by = {};
    return { R, get S() { return S }, run(logs, sec) {
      const n = orders(R, logs); let d = Infinity; for (let i = 0; i < Math.max(n.length, od.length); i++) { const a = n[i], b = od[i]; if (!a || !b || a[0] !== b[0] || a[1] !== b[1] || a[2] !== b[2]) { d = Math.min(a ? a[0] : Infinity, b ? b[0] : Infinity); break } }
      if (d < Infinity) { od = n; by = {}; n.forEach(e => (by[e[0]] = by[e[0]] || []).push(e)); if (d <= S.t) { while (cp.length > 1 && cp[cp.length - 1].t >= d) cp.pop(); S = copy(cp[cp.length - 1]) } }
      const E = Math.min(LEN - 1, sec); while (S.t < E) { step(R, S, by[S.t + 1] || [], deps); if (S.t % 60 === 59) cp.push(copy(S)) } return S } };
  }
  const rank = (R, S) => R.teams.map((t, i) => ({ i, t, sc: S.sc[i], n: S.n[i], h: S.v.filter(v => v.o === i).length })).sort((a, b) => b.sc - a.sc || b.n - a.n || a.i - b.i);
  const people = (R, S) => R.units.map(u => ({ u, ...S.u[u.ix] })).sort((a, b) => b.p - a.p || b.w - a.w || cmp(a.u.id, b.u.id));
  const api = { LEN, MOVE, SIEGE, TEAM, DEF, FAT, FMAX, REST, NPC, V, CASTLE, enc, signed, roster, orders, engine, rank, people, replay, tired };
  if (typeof module !== 'undefined') module.exports = api; else g.VEIN = api;
})(typeof window !== 'undefined' ? window : globalThis);
