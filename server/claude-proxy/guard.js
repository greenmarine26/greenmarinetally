// 관리앱·이름 잠금 비밀번호 창구(/guard) — admin_guard 는 DB 규칙으로 닫고 이 창구만 서비스 계정으로 읽고 쓴다. index.js 에서 5.56 에 꺼냈다(연막이 메모리 DB 로 돌릴 수 있게 · 동작 그대로 + 신뢰 기기 «바꾼 비번으로 한 번»).
'use strict';
const crypto = require('crypto');

//  5.57 — verifyOwner(gid) → { ok, why }: 출입증 창구(admit.js)의 «검수사 구글 계정» 확인 한 벌(index.js 가 넘긴다). 없으면 주인 일은 아무도 못 한다(닫힌 쪽).
//  5.57-b(B1) — 실 RTDB 다중 경로 PATCH 는 한 몸통 안에서 조상·자손 경로가 겹치면 통째로 거절한다.
//    보내기 전에 편다 — 자손 경로는 조상 값(객체) 안으로 넣고, 지우는(null) 조상 아래의 자손은 버린다(지우기가 이긴다).
function flatNoOverlap(obj) {
  const out = {};
  const keys = Object.keys(obj || {}).sort((a, b) => a.split('/').length - b.split('/').length);
  for (const k of keys) {
    const parts = k.split('/');
    let anc = null;
    for (let i = parts.length - 1; i > 0 && anc === null; i--) { const a = parts.slice(0, i).join('/'); if (Object.prototype.hasOwnProperty.call(out, a)) anc = a; }
    if (anc === null) { out[k] = obj[k] && typeof obj[k] === 'object' ? JSON.parse(JSON.stringify(obj[k])) : obj[k]; continue; }
    if (out[anc] === null || typeof out[anc] !== 'object') { if (out[anc] === null) continue; out[anc] = { was: out[anc] }; }
    const rest = k.slice(anc.length + 1).split('/');
    let o = out[anc];
    for (const r of rest.slice(0, -1)) { if (!o[r] || typeof o[r] !== 'object') o[r] = {}; o = o[r]; }
    if (obj[k] === null) delete o[rest[rest.length - 1]]; else o[rest[rest.length - 1]] = obj[k];
  }
  return out;
}

function makeGuard({ dbGet, dbPatch, now = () => Date.now(), newDevId = () => crypto.randomUUID(), verifyOwner = null }) {

// ── 관리앱·이름 잠금 비밀번호 창구(admin_guard 는 DB 규칙으로 닫고 이 서버만 서비스 계정으로 읽고 쓴다 · 검수사 2026-12-11 23:38 «서버부터 하시죠») ──
// 앱은 해시·솔트·남의 기기 번호를 받지 못한다. 비밀번호·복구 코드 확인은 여기서 하고, 통과하면 이름 표(토큰)를 준다. 바꾸기는 표나 신뢰 기기가 있어야 한다.

const DB = 'https://greenmarinetally-default-rtdb.asia-southeast1.firebasedatabase.app';
const OWNER = '김성일';
const TOKEN_MS = 12 * 3600e3;
const OWNER_ONLY_WHY = '이 일은 관리앱 주인(검수사)만 할 수 있습니다.';   // 02f-4: 관리자가 소유자 몫을 눌렀을 때 화면에 그대로 보인다
//  5.57 — 관리앱 비밀번호(소유자 이름 표·신뢰 기기)만으로 주인 일을 누르면 이 글(검수사 2026-12-15 17:03 «관리앱을 독립시켜서 저혼자만»). 주인 일은 구글 토큰(gid)으로만
const NEED_GOOGLE_WHY = '구글 로그인이 필요합니다 — 관리앱 입구의 «검수사 구글 계정으로 들어가기»로 들어오십시오.';
const MASKED = ['set', 'x', ''];   // 창구가 앱에 가려 보낸 값(cleanEntry) — 이 값으로는 비밀번호 칸을 쓰지 않는다(02f-2)
const fails = new Map();   // 이름 → [시각…] 틀린 횟수(10분 10번이면 잠시 막음)

function secret() { return crypto.createHash('sha256').update('guard:' + (process.env.CLAUDE_KEY || process.env.GEMINI_KEY || 'x')).digest(); }
function sha(s) { return crypto.createHash('sha256').update(s).digest('hex'); }
function hk(devId) { return 'h_' + sha('dev:' + devId).slice(0, 16); }
function makeToken(name) {
  const exp = Date.now() + TOKEN_MS;
  const body = Buffer.from(JSON.stringify({ n: name, e: exp })).toString('base64url');
  return body + '.' + crypto.createHmac('sha256', secret()).update(body).digest('base64url');
}
function readToken(t) {
  try {
    const [body, sig] = String(t || '').split('.');
    const want = crypto.createHmac('sha256', secret()).update(body).digest('base64url');
    if (!sig || sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null;
    const j = JSON.parse(Buffer.from(body, 'base64url').toString());
    return j.e > Date.now() ? String(j.n || '') : null;
  } catch (e) { return null; }
}


function adminNames(g) {
  const m = (g && g.admins) || {};
  return [OWNER, ...Object.keys(m).filter((n) => m[n] && m[n].revoked !== true && n !== OWNER)];
}
function entryOf(g, name) {
  if (g && g.admins && g.admins[name]) return { e: g.admins[name], base: `admins/${name}` };
  if (name === OWNER && g && g.pwHash) return { e: { pwHash: g.pwHash, salt: g.salt, devices: g.devices || {}, pwAt: g.pwAt }, base: '' };
  if (g && g.locks && g.locks[name]) return { e: g.locks[name], base: `locks/${name}` };
  return { e: null, base: adminNames(g).includes(name) ? `admins/${name}` : `locks/${name}` };
}
//  ★ 5.56(검수사 2026-12-15 13:54 «신뢰기기라도 한번은 바꾼 비번으로 접속해야 되지 않을까요») — 비밀번호를 바꾼 이름(pwAt 있음)의 신뢰 기기는
//    그 기기에서 바꾼 비밀번호를 맞힌 시각(okAt)이 바꾼 시각(pwAt) 이상일 때만 신뢰한다. pwAt 이 없는 옛 칸은 종전처럼 신뢰(02d-1).
//    같은 요청에서 비밀번호를 정하며 적은 기기는 okAt = pwAt 이라 곧바로 신뢰(02d-3). 번호를 새로 만든 옛 칸(needPw)은 비밀번호를 다시 쳐야 한다(02d-10).
function devFresh(e, devId) {
  const r = e && e.devices && e.devices[devId];
  if (!r || (typeof r === 'object' && r.needPw)) return false;
  const pwAt = Number(e.pwAt) || 0;
  if (!pwAt) return true;
  return typeof r === 'object' && Number(r.okAt) >= pwAt;
}
function cleanEntry(e, devId) {
  if (!e || typeof e !== 'object') return e;
  const o = { ...e };
  if (o.pwHash) { o.pwHash = 'set'; o.salt = 'x'; } else { delete o.pwHash; delete o.salt; }
  if (o.devices && typeof o.devices === 'object') {
    const d = {};
    for (const [k, v] of Object.entries(o.devices)) d[devId && k === devId && devFresh(e, k) ? k : hk(k)] = v;   // 5.56: 비밀번호를 바꾼 뒤 한 번도 맞히지 않은 신뢰 기기는 «이 기기» 로 보이지 않는다(앱이 비밀번호를 묻는다)
    o.devices = d;
  }
  return o;
}
function clean(g, devId) {
  if (!g) return null;
  const o = cleanEntry(g, devId);
  for (const sec of ['admins', 'locks']) {
    if (g[sec]) { o[sec] = {}; for (const [n, e] of Object.entries(g[sec])) o[sec][n] = cleanEntry(e, devId); }
  }
  if (g.recovery) {
    o.recovery = {};
    for (const [n, r] of Object.entries(g.recovery)) o.recovery[n] = r && typeof r === 'object' ? { hash: r.hash ? 'set' : '', salt: 'x', madeAt: r.madeAt || 0, usedAt: r.usedAt || 0 } : r;
  }
  return o;
}
function tooMany(name) {
  const now = Date.now();
  const a = (fails.get(name) || []).filter((t) => now - t < 600e3);
  fails.set(name, a);
  return a.length >= 10;
}
function failed(name) { const a = fails.get(name) || []; a.push(Date.now()); fails.set(name, a); }
const madeText = (ms) => { const t = Number(ms) || 0; if (!t) return ''; const d = new Date(t + 9 * 3600e3); return d.toISOString().slice(0, 16).replace('T', ' '); };

// 소유자 칸 — 맨 위 옛 꼴(pwHash·salt·pwAt·devices…)·admins/소유자·locks/소유자·recovery/소유자·admins·locks 통째(02d-7)
function ownerArea(p) {
  const s = p.split('/');
  if (!['admins', 'locks', 'recovery'].includes(s[0])) return true;
  return s.length === 1 || s[1] === OWNER;
}
// 이름 키 꼴 — 허용 목록(앱 인원 추가 규칙과 같은 글자: 한글 완성형·영문·숫자, 1~20자 · 02f-1). 소유자와 같은 글자는 소유자 키 하나뿐
// 5.57 — 소유자 이름(관리앱 비밀번호)이 스스로 할 수 있는 칸: admins/소유자/{pwHash,salt,devices/…} · recovery/소유자/usedAt · 옛 꼴 맨 위 devices/… (기기 지우기·고치기).
//   복구 코드 만들기(recovery/소유자 hash·salt)·부여 기록·맨 위 옛 비밀번호 칸·locks/소유자·admins 통째는 주인(구글)만.
function ownerSelfOk(p, v) {
  const s = p.split('/');
  if (s[0] === 'recovery' && s[1] === OWNER && s.length === 3 && s[2] === 'usedAt') return typeof v === 'number' && Math.abs(v - now()) <= 600e3;   // B3 — 숫자 · 지금 ±10분만
  if (s[0] === 'admins' && s[1] === OWNER && s.length >= 3) return s[2] === 'pwHash' || s[2] === 'salt' ? s.length === 3 : s[2] === 'devices';
  if (s[0] === 'recovery' && s[1] === OWNER) return s.length === 3 && s[2] === 'usedAt';
  return s[0] === 'devices' && s.length >= 2;
}
const NAME_KEY_RE = /^[가-힣a-zA-Z0-9]{1,20}$/;
function nameKeyOk(n) { return typeof n === 'string' && NAME_KEY_RE.test(n); }
function pathNameOk(p) {
  const s = p.split('/');
  if (!['admins', 'locks', 'recovery'].includes(s[0]) || s.length < 2) return true;
  return nameKeyOk(s[1]);
}
// 바꿀 줄 하나가 이 사람(actor)에게 허락되는가 — 소유자 칸·관리자 지정·회수는 주인 구글 토큰(gOwner)으로만(5.57 · 그 전에는 소유자 이름 표)
//   admins/ 는 관리자가 아니면 못 쓴다. 관리자도 자기 칸(부여 기록 칸 빼고)만 — 다른 관리자 칸 만들기·고치기·승격은 주인만(02e-4).
//   소유자 이름 표(관리앱 비밀번호)는 이제 관리자 한 사람과 같다(관리자 일 — 잠금 풀기 등 — 만).
function pathOk(p, actors, g, v, gOwner = false) {
  if (gOwner) return true;
  if (actors.includes(OWNER) && ownerSelfOk(p, v)) return true;   // 소유자 이름 열기 — 자기 비밀번호·신뢰 기기·쓴 복구 코드 표시는 이름 비밀번호로(주인 일 아님 · 복구 코드로 들어와 새 비밀번호를 정하는 길)
  if (ownerArea(p)) return false;
  const admins = adminNames(g);
  const s = p.split('/');
  if (s[0] === 'admins') return actors.some((a) => admins.includes(a) && s[1] === a && ((s.length > 2 && !/^(grantedBy|grantedAt|revoked)$/.test(s[2])) || (s.length === 2 && v === null)));   // 자기 칸 고치기 · 자기 권한 내려놓기(통째 null)만
  if (actors.some((a) => admins.includes(a))) return true;
  return actors.some((a) => p === `locks/${a}` || p.startsWith(`locks/${a}/`) || p === `recovery/${a}` || p.startsWith(`recovery/${a}/`));
}
// 같은 기기 번호가 걸린 모든 이름 칸(소유자 옛 꼴은 base '')
function entriesWithDev(g, devId) {
  const out = [];
  if (!g || !devId) return out;
  if (g.devices && g.devices[devId]) out.push({ base: '', e: g });
  for (const sec of ['admins', 'locks']) for (const [n, e] of Object.entries(g[sec] || {})) if (e && e.devices && e.devices[devId]) out.push({ base: `${sec}/${n}`, e, name: n });
  return out;
}
// 새 앱이 새 번호(nid)로 오면 그 번호로 옮겨 둔 옛 칸(needPw · movedTo=nid)을 지운다(02d-10 정리)
function tidyMoved(g, nid) {
  const out = {};
  if (!g || !nid) return out;
  const scan = (base, e) => { for (const [k, r] of Object.entries((e && e.devices) || {})) if (r && typeof r === 'object' && r.needPw && r.movedTo === nid) out[`${base ? base + '/' : ''}devices/${k}`] = null; };
  scan('', g);
  for (const sec of ['admins', 'locks']) for (const [n, e] of Object.entries(g[sec] || {})) scan(`${sec}/${n}`, e);
  return out;
}
// 비밀번호를 아직 안 정한 이름의 첫 설정(표 없이) — pwHash·salt·devices/<기기> 만
function firstSetupOk(paths, g) {
  const bases = new Set();
  for (const p of paths) {
    const m = /^((?:admins|locks)\/[^/]+)\/(pwHash|salt|devices\/[^/]+)$/.exec(p);
    if (!m) return false;
    bases.add(m[1]);
  }
  if (bases.size !== 1) return false;
  const base = [...bases][0];
  const name = base.split('/')[1];
  const { e } = entryOf(g, name);
  if (base.startsWith('admins/') && !adminNames(g).includes(name)) return false;
  return !(e && e.pwHash);
}

async function handle(req, res) {
  const b = req.body || {};
  const op = String(b.op || '');
  const devId = String(b.devId || '').slice(0, 80);
  try {
    if (op === 'keys') {
      const j = await dbGet('', '&shallow=true');
      return res.json({ ok: true, keys: Object.keys(j || {}).filter((k) => k !== 'admin_guard') });
    }
    const g = await dbGet('admin_guard');
    if (devId && ['get', 'devtoken', 'verify', 'patch'].includes(op)) {
      const td = tidyMoved(g, devId);
      if (Object.keys(td).length) { await dbPatch('admin_guard', td); for (const p of Object.keys(td)) { const ks = p.split('/'); let o = g; for (const k of ks.slice(0, -1)) o = o && o[k]; if (o) delete o[ks[ks.length - 1]]; } }
    }
    if (op === 'get') return res.json({ ok: true, guard: clean(g, devId) });
    if (op === 'verify') {
      const name = String(b.name || '').trim();
      if (tooMany(name)) return res.json({ ok: false, why: '틀린 횟수가 많아 10분 동안 막았습니다.' });
      const { e } = entryOf(g, name);
      if (!e || !e.pwHash || !e.salt) return res.json({ ok: false, why: '비밀번호가 정해져 있지 않습니다.' });
      const okPw = sha(`${e.salt}::${String(b.pw || '')}`) === e.pwHash;
      if (!okPw) { failed(name); return res.json({ ok: false }); }
      //  5.56 — 이 기기가 그 이름의 신뢰 기기면: 바꾼 비밀번호로 처음 맞힌 것이면 기기 번호를 새로 만든다.
      //    같은 옛 번호가 걸린 다른 이름 칸도 새 번호로 옮기고(그 칸의 맞힌 시각은 그대로), 옛 칸은 지우지 않고 «재입력 필요»(needPw · movedTo)로 둔다 —
      //    옛 5.55 앱은 새 번호를 모르니 비밀번호로 계속 쓰고, 새 앱이 새 번호로 오면 옛 칸을 지운다(02d-10).
      const { base } = entryOf(g, name);
      const pre = base ? `${base}/` : '';
      if (devId && e.devices && e.devices[devId]) {
        const t = now();
        if (devFresh(e, devId)) { await dbPatch('admin_guard', { [`${pre}devices/${devId}/okAt`]: t }); return res.json({ ok: true, token: makeToken(name) }); }
        const cur = e.devices[devId];
        if (cur && typeof cur === 'object' && cur.needPw && cur.movedTo) {   // 이미 새 번호로 옮긴 옛 칸(옛 앱이 비밀번호로 들어옴) — 번호를 또 만들지 않는다
          if (e.devices[cur.movedTo]) await dbPatch('admin_guard', { [`${pre}devices/${cur.movedTo}/okAt`]: t });
          return res.json({ ok: true, token: makeToken(name), newDevId: cur.movedTo });
        }
        if (!(Number(b.cv) >= 556)) {   // 새 번호를 모르는 앞 판(5.55) 앱 — 번호를 다시 만들지 않고 맞힌 시각만(02e-2)
          await dbPatch('admin_guard', { [`${pre}devices/${devId}/okAt`]: t });
          return res.json({ ok: true, token: makeToken(name) });
        }
        const nid = newDevId();
        const up = {};
        for (const x of entriesWithDev(g, devId)) {
          const xp = x.base ? `${x.base}/` : '';
          const old = typeof x.e.devices[devId] === 'object' ? x.e.devices[devId] : {};
          const { needPw, movedTo, ...keep } = old;
          if (xp === pre) {   // 이번에 맞힌 이름 — 새 번호로 옮기고 옛 번호는 «재입력 필요»
            up[`${xp}devices/${nid}`] = { ...keep, okAt: t, rekeyedAt: t };
            up[`${xp}devices/${devId}`] = { ...old, needPw: true, movedTo: nid };
          } else if (!needPw) {   // 같은 기기를 쓰는 다른 이름(공용 기기) — 옛 번호는 그대로 두고 새 번호도 같은 값으로(둘 다 신뢰 · 02e-2)
            up[`${xp}devices/${nid}`] = { ...keep, rekeyedAt: t };
          }
        }
        await dbPatch('admin_guard', up);
        return res.json({ ok: true, token: makeToken(name), newDevId: nid });
      }
      return res.json({ ok: true, token: makeToken(name) });
    }
    if (op === 'devtoken') {
      const name = String(b.name || '').trim();
      const { e } = entryOf(g, name);
      if (devId && e && devFresh(e, devId)) return res.json({ ok: true, token: makeToken(name) });   // 5.56: 비밀번호를 바꾼 뒤 이 기기에서 한 번 맞혀야
      return res.json({ ok: false });
    }
    if (op === 'recover') {
      const name = String(b.name || '').trim();
      if (tooMany('rc:' + name)) return res.json({ ok: false, why: '틀린 횟수가 많아 10분 동안 막았습니다.' });
      const r = g && g.recovery && g.recovery[name];
      if (!r || !r.hash || !r.salt) return res.json({ ok: false, why: '복구 코드를 만든 적이 없습니다.' });
      const made = madeText(r.madeAt);
      if (r.usedAt) return res.json({ ok: false, why: `이미 사용한 코드입니다. 새 코드를 만들어야 합니다.${made ? ` (${made} 에 만든 코드)` : ''}` });
      const code = String(b.code || '').trim().toUpperCase().replace(/-/g, '');
      if (sha(`${r.salt}::${code}`) !== r.hash) { failed('rc:' + name); return res.json({ ok: false, why: `코드가 맞지 않습니다.${made ? ` 지금 등록된 코드는 ${made} 에 만든 것입니다 — 그때 받은 파일을 보십시오.` : ''}` }); }
      await dbPatch('admin_guard', { [`recovery/${name}/usedAt`]: Date.now() });
      return res.json({ ok: true, token: makeToken(name) });
    }
    if (op === 'patch') {
      const patch = b.patch && typeof b.patch === 'object' ? b.patch : null;
      if (!patch || !Object.keys(patch).length) return res.json({ ok: false, why: '바꿀 것이 없음' });
      const actors = [];
      for (const t of Array.isArray(b.tokens) ? b.tokens.slice(0, 8) : []) { const n = readToken(t); if (n) actors.push(n); }
      //  5.57 — 주인 구글 토큰(gid)을 창구가 확인(서명·aud·iss·exp·email_verified·email)
      const gv = b.gid && typeof verifyOwner === 'function' ? await verifyOwner(String(b.gid)).catch((e) => ({ ok: false, why: String((e && e.message) || e) })) : null;
      const gOwner = !!(gv && gv.ok);
      const who = String(b.who || '').trim();
      if (who && devId) { const { e } = entryOf(g, who); if (e && devFresh(e, devId)) actors.push(who); }   // 5.56: 바꾼 비밀번호로 한 번 맞힌 신뢰 기기만
      const out = {};
      for (const [p0, v] of Object.entries(patch)) {
        const p = String(p0).replace(/^\/+|\/+$/g, '');
        if (!p || p.includes('..') || /[.#$\[\]]/.test(p)) return res.json({ ok: false, why: '잘못된 자리' });
        if (/(^|\/)(pwHash|salt)$/.test(p) && v !== null && (typeof v !== 'string' || MASKED.includes(v) || (/pwHash$/.test(p) && !/^[0-9a-f]{64}$/.test(v)))) return res.json({ ok: false, why: '비밀번호 칸에 가린 값·잘못된 꼴은 쓰지 않습니다.' });
        if (!pathNameOk(p)) return res.json({ ok: false, why: '이름 꼴이 올바르지 않습니다(앞뒤 공백·보이지 않는 글자·소유자와 같은 글자).' });
        // 남의 기기 번호는 가려서 보냈으니(h_…) 실제 번호로 되돌린다
        const dm = /^(.*\/)?devices\/(h_[0-9a-f]{16})$/.exec(p);
        let real = p;
        if (dm) {
          const baseName = (dm[1] || '').replace(/\/$/, '');
          const sec = baseName ? baseName.split('/') : [];
          let ent = sec.length === 2 ? ((g || {})[sec[0]] || {})[sec[1]] : g;
          let pre = dm[1] || '';
          //  5.57(틈 ④) — 옛 꼴(소유자가 맨 위 · admins/소유자 없음)에서 앱이 admins/소유자/devices/… 로 지우면 맨 위 칸의 기기를 지운다
          if (!ent && sec[0] === 'admins' && sec[1] === OWNER && g && g.pwHash) { ent = g; pre = ''; }
          const hit = Object.keys((ent && ent.devices) || {}).find((k) => hk(k) === dm[2]);
          if (!hit) return res.json({ ok: false, why: '그 기기가 없음' });
          real = pre + 'devices/' + hit;
        }
        out[real] = v;
      }
      const paths = Object.keys(out);
      const allowed = actors.length || gOwner ? paths.every((p) => pathOk(p, actors, g, out[p], gOwner)) : firstSetupOk(paths, g);
      if (!allowed) {
        const ownerOnly = (actors.length || b.gid) && paths.some((p) => !pathOk(p, actors, g, out[p]) && pathOk(p, [], g, out[p], true));
        //  주인 일인데 — 구글 토큰이 틀렸으면 그 까닭 · 소유자 이름(비밀번호)으로 왔으면 «구글 로그인이 필요합니다» · 관리자면 종전 글
        const why = !ownerOnly ? '권한 없음 — 다시 로그인해 주세요.' : (b.gid && gv && gv.why) ? gv.why : actors.includes(OWNER) ? NEED_GOOGLE_WHY : OWNER_ONLY_WHY;
        return res.status(403).json({ ok: false, why, ownerOnly: !!ownerOnly, needGoogle: !!ownerOnly && why !== OWNER_ONLY_WHY });
      }
      //  02f-2 — 옛 꼴(소유자 비밀번호가 맨 위 · admins/소유자 없음)에서 소유자가 admins/ 를 처음 쓰면, 창구 안에서 실제 값(해시·솔트·신뢰 기기)을 admins/소유자 로 옮긴다.
      //    앱은 가린 값을 보내지 않는다. 옮기는 값에는 pwAt 을 찍지 않는다(비밀번호가 바뀐 게 아니다).
      const mig = {};
      if ((gOwner || actors.includes(OWNER)) && g && g.pwHash && !(g.admins && g.admins[OWNER]) && paths.some((p) => p.startsWith('admins/'))) {   // 소유자가 자기 비밀번호를 바꿀 때(이름 열기)도 옮긴다
        const base = `admins/${OWNER}`;
        const cur = { pwHash: g.pwHash, salt: g.salt, grantedBy: '(초기)' };
        if (Number(g.pwAt) > 0) cur.pwAt = Number(g.pwAt);
        for (const [dk0, dv] of Object.entries(g.devices || {})) cur[`devices/${dk0}`] = dv;   // B1 — 기기마다 따로(devices 통째 쓰기가 아래 okAt 경로와 겹치지 않게)   // 5.57(틈 ①) — 맨 위 pwAt 도 옮긴다(바꾼 비번 신뢰 규칙이 옮긴 뒤에도 이어지게 · 새로 찍는 것은 아님)
        for (const [k, v] of Object.entries(cur)) if (!paths.some((p) => p === `${base}/${k}` || p.startsWith(`${base}/${k}/`) || `${base}/${k}`.startsWith(p + '/'))) mig[`${base}/${k}`] = v;   // 앱이 쓴 칸·그 조상(통째 쓰기)이 이긴다
        g.admins = { ...(g.admins || {}), [OWNER]: { pwHash: g.pwHash, salt: g.salt, devices: { ...(g.devices || {}) }, grantedBy: '(초기)', ...(cur.pwAt ? { pwAt: cur.pwAt } : {}) } };   // 아래 okAt 판정이 옮긴 칸을 보게
      }
      //  5.56 — 비밀번호를 바꾸면(…/pwHash) 그 이름의 바꾼 시각(pwAt) · 새로 적는 신뢰 기기 칸에는 맞힌 시각(okAt — 방금 비밀번호를 쳤으니)
      const t = now();
      for (const p of paths) {
        const m = /^(.*\/)?pwHash$/.exec(p);
        if (m && out[p]) {
          out[`${m[1] || ''}pwAt`] = t;
          //  비밀번호를 바꾼 그 기기가 그 이름의 신뢰 기기면 맞힌 시각도 같이(바꾼 곳은 곧바로 신뢰 · 모든 바꾸기 길 · 02e-3)
          const sec = (m[1] || '').replace(/\/$/, '').split('/').filter(Boolean);
          const ent = sec.length === 2 ? ((g || {})[sec[0]] || {})[sec[1]] : g;
          const dk = `${m[1] || ''}devices/${devId}`;
          if (devId && !(dk in out) && ent && ent.devices && ent.devices[devId]) {
            if (typeof ent.devices[devId] === 'object') out[`${dk}/okAt`] = t;
            else out[dk] = { okAt: t, was: ent.devices[devId] };   // 5.57(틈 ②) — 옛 칸이 객체가 아니면(true·시각) 객체로 바꿔 okAt 을 적는다(옛 값은 was 에)
          }
        }
        if (/(^|\/)devices\/[^/]+$/.test(p) && out[p] && typeof out[p] === 'object') out[p] = { ...out[p], okAt: t };
      }
      await dbPatch('admin_guard', flatNoOverlap({ ...mig, ...out }));   // B1 — 한 몸통 안 경로 겹침 0
      return res.json({ ok: true, migrated: Object.keys(mig).length > 0 });
    }
    return res.status(400).json({ ok: false, why: '모르는 요청' });
  } catch (e) {
    console.error('[guard]', e && e.message);
    return res.status(500).json({ ok: false, why: '창구 오류 — ' + (e && e.message) });
  }
}
  return { handle, readToken, makeToken, entryOf, clean, devFresh };
}
module.exports = { makeGuard, flatNoOverlap };
