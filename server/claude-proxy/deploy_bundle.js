// 검수앱·콘앱 AI 대리 창구 + 비밀번호 창구(guard) + DB 출입증 창구(admit) — TallyOne 5.58 저장소 server/claude-proxy 를 esbuild 로 한 파일로 묶은 배포본(2026-12-15 · 주인 일은 검수사 구글 계정 ID 토큰으로만)
var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};

// admit.js
var require_admit = __commonJS({
  "admit.js"(exports2, module2) {
    "use strict";
    var crypto = require("crypto");
    var PROJECT = "greenmarinetally";
    var CERT_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
    var APPS = ["tally", "cone", "somi"];
    var REQ_APPS = ["tally", "cone"];
    var ALLOW_NODE = "db_allow";
    var REQ_NODE = "db_req";
    var OWNER = "김성일";
    var OWNER_GOOGLE_EMAIL = "yjkim1313@gmail.com";
    var NEED_GOOGLE_WHY = "구글 로그인이 필요합니다 — 관리앱 입구의 «검수사 구글 계정으로 들어가기»로 들어오십시오.";
    var NOT_OWNER_GOOGLE_WHY = "이 구글 계정은 관리앱 주인 계정이 아닙니다.";
    var SEED_NAMES = ["김성일", "최장욱", "클로드2", "류청호", "이강익", "이형출", "최관식", "최원형", "클로드"];
    var CONE_TTL_MS = 18 * 36e5;
    var LOG_DAYS = 30;
    var RATE_PER_MIN = 6;
    var RATE_KEYS = 2e4;
    var SEEN_EVERY_MS = 5 * 6e4;
    var REQ_LIST_MAX = 200;
    var REQ_AT_PAST_MS = 6e5;
    var REQ_AT_SKEW_MS = 6e4;
    var NO_LOG_PER_UID = 5;
    var NO_LOG_TOTAL = 5e4;
    function expOf(rec) {
      if (!rec || rec.owner === true) return null;
      const apps = Object.keys(rec.apps || {});
      if (!apps.length) return null;
      const ex = apps.map((a) => Number((rec.appExp || {})[a]) || 0);
      return ex.some((x) => !x) ? null : Math.max(...ex);
    }
    var isUid = (s) => /^[A-Za-z0-9]{1,128}$/.test(String(s || ""));
    var isDev = (s) => /^[a-z0-9]{8,24}$/.test(String(s || ""));
    var cleanName = (s) => String(s || "").replace(/[.$#[\]/\u0000-\u001f]/g, "").trim().slice(0, 20);
    function kstDay2(ms) {
      const d = new Date(Number(ms) + 9 * 36e5);
      const p = (n) => String(n).padStart(2, "0");
      return `${p(d.getUTCFullYear() % 100)}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}`;
    }
    function b64j(s) {
      return JSON.parse(Buffer.from(String(s), "base64url").toString("utf8"));
    }
    function makeCertCache(fetchImpl) {
      let c = { at: 0, ttl: 0, certs: null };
      return async function getCerts(now) {
        if (c.certs && now - c.at < c.ttl) return c.certs;
        let r;
        try {
          r = await fetchImpl(CERT_URL, { signal: AbortSignal.timeout(8e3) });
        } catch (e) {
          throw Object.assign(new Error("구글 공개키를 받지 못했습니다 — " + String(e && e.message || e).slice(0, 80)), { code: 503 });
        }
        if (!r.ok) throw Object.assign(new Error("구글 공개키를 받지 못했습니다 — HTTP " + r.status), { code: 503 });
        const m = /max-age=(\d+)/.exec(r.headers.get("cache-control") || "");
        c = { at: now, ttl: Math.min(Number(m ? m[1] : 3600), 6 * 3600) * 1e3, certs: await r.json().catch((e) => {
          throw Object.assign(new Error("구글 공개키를 받지 못했습니다 — 꼴이 틀림"), { code: 503 });
        }) };
        return c.certs;
      };
    }
    async function verifyIdToken(tok2, getCerts, now) {
      const bad = (why) => Object.assign(new Error("토큰 불량 — " + why), { code: 401 });
      const parts = String(tok2 || "").split(".");
      if (parts.length !== 3) throw bad("꼴");
      let h, p;
      try {
        h = b64j(parts[0]);
        p = b64j(parts[1]);
      } catch (e) {
        throw bad("해독");
      }
      if (h.alg !== "RS256" || !h.kid) throw bad("서명 방식");
      const sec = Math.floor(now / 1e3);
      if (p.aud !== PROJECT) throw bad("aud");
      if (p.iss !== `https://securetoken.google.com/${PROJECT}`) throw bad("iss");
      if (!(Number(p.exp) > sec)) throw bad("만료");
      if (!(Number(p.iat) <= sec + 300)) throw bad("iat");
      if (!isUid(p.sub)) throw bad("sub");
      const certs = await getCerts(now);
      const pem = certs && certs[h.kid];
      if (!pem) throw bad("kid");
      let key;
      try {
        key = new crypto.X509Certificate(pem).publicKey;
      } catch (e) {
        key = crypto.createPublicKey(pem);
      }
      const ok = crypto.verify("RSA-SHA256", Buffer.from(parts[0] + "." + parts[1]), key, Buffer.from(parts[2], "base64url"));
      if (!ok) throw bad("서명");
      return { uid: p.sub, claims: p };
    }
    function ownerGoogleWhy(p) {
      if (!p || p.email_verified !== true) return "email_verified";
      if (String(p.email || "").trim().toLowerCase() !== OWNER_GOOGLE_EMAIL) return "email";
      const ids = p.firebase && p.firebase.identities && p.firebase.identities["google.com"];
      if (!Array.isArray(ids) || !ids.length) return "google";
      return "";
    }
    function passOk(rec, app, now) {
      if (!rec || typeof rec !== "object" || !rec.apps || !rec.apps[app]) return { ok: false, why: "not_approved" };
      if (rec.owner === true) return { ok: true, exp: 0, owner: true };
      const ae = rec.appExp && Number(rec.appExp[app]);
      if (ae && ae <= now) return { ok: false, why: "expired" };
      if (Number(rec.exp) > 0 && Number(rec.exp) <= now) return { ok: false, why: "expired" };
      return { ok: true, exp: ae || 0, owner: rec.owner === true };
    }
    function logNamesByDev(logTree, now, days = LOG_DAYS) {
      const from = kstDay2(now - days * 864e5);
      const out = {};
      for (const [day2, rows] of Object.entries(logTree || {})) {
        if (!/^\d{6}$/.test(day2) || day2 < from || !rows || typeof rows !== "object") continue;
        for (const r of Object.values(rows)) {
          if (!r || typeof r !== "object" || !isDev(r.d)) continue;
          const n = String(r.n || "").trim();
          if (!n || !["usage", "denied", "skip"].includes(r.t)) continue;
          (out[r.d] || (out[r.d] = /* @__PURE__ */ new Set())).add(n);
        }
      }
      return Object.fromEntries(Object.entries(out).map(([d, s]) => [d, [...s]]));
    }
    function reqRow(app, uid, q, names) {
      const name = cleanName(q && q.name);
      const dev = q && isDev(q.dev) ? q.dev : "";
      const logNames = dev ? names[dev] || [] : [];
      const same = !!name && logNames.includes(name);
      return {
        app,
        uid,
        name,
        memo: String(q && q.memo || "").slice(0, 200),
        dev,
        at: Number(q && q.at) || 0,
        ver: String(q && q.ver || "").slice(0, 30),
        st: String(q && q.st || ""),
        logNames,
        same,
        listed: same && SEED_NAMES.includes(name)
      };
    }
    function makeAdmit(dep) {
      const DB2 = dep.db || "https://greenmarinetally-default-rtdb.asia-southeast1.firebasedatabase.app";
      const now = dep.now || (() => Date.now());
      const getCerts = dep.getCerts || makeCertCache(dep.fetch);
      const hits = /* @__PURE__ */ new Map();
      const rateKeys = dep.rateKeys || RATE_KEYS;
      let noLogDay = "", noLogN = 0;
      const noLogUid = /* @__PURE__ */ new Map();
      async function rest(method, path, opt = {}) {
        if (["PUT", "PATCH", "POST"].includes(method) && opt.body === void 0) throw Object.assign(new Error(`${method} 몸통 없음 — 보내지 않음(${path})`), { code: 500 });
        const q = new URLSearchParams(opt.query || {});
        q.set("access_token", await dep.access());
        const headers = { ...opt.headers || {} };
        if (opt.body !== void 0) headers["Content-Type"] = "application/json";
        let r;
        try {
          r = await dep.fetch(`${DB2}/${path}.json?${q}`, { method, headers, body: opt.body === void 0 ? void 0 : JSON.stringify(opt.body), signal: AbortSignal.timeout(opt.timeoutMs || 8e3) });
        } catch (e) {
          throw Object.assign(new Error(`DB ${method} 응답 없음(${path}) — ${e && e.message}`), { code: 503 });
        }
        const text = await r.text();
        let json = null;
        try {
          json = text ? JSON.parse(text) : null;
        } catch (e) {
          json = null;
        }
        if (!r.ok) throw Object.assign(new Error(`DB ${method} 실패 ${r.status}(${path}) ${text.slice(0, 120)}`), { code: 503 });
        return { status: r.status, json };
      }
      const get = async (path, query) => (await rest("GET", path, { query })).json;
      function rate(uid, t) {
        const a = (hits.get(uid) || []).filter((x) => t - x < 6e4);
        if (a.length >= RATE_PER_MIN) {
          hits.set(uid, a);
          return false;
        }
        a.push(t);
        hits.delete(uid);
        hits.set(uid, a);
        while (hits.size > rateKeys) hits.delete(hits.keys().next().value);
        return true;
      }
      async function verifyOwner(gid) {
        if (!gid) return { ok: false, why: NEED_GOOGLE_WHY };
        let v;
        try {
          v = await verifyIdToken(gid, getCerts, now());
        } catch (e) {
          return { ok: false, why: e && e.code === 503 ? String(e.message) : NEED_GOOGLE_WHY, code: e && e.code === 503 ? 503 : 403 };
        }
        const w = ownerGoogleWhy(v.claims);
        return w ? { ok: false, why: w === "email" || w === "google" ? NOT_OWNER_GOOGLE_WHY : NEED_GOOGLE_WHY } : { ok: true, uid: v.uid };
      }
      async function ownerOf(b) {
        const r = await verifyOwner(String(b.gid || ""));
        if (!r.ok) throw Object.assign(new Error(r.why), { code: r.code === 503 ? 503 : 403 });
        return OWNER;
      }
      async function logNo(uid, app, v, why) {
        const day2 = kstDay2(now());
        if (day2 !== noLogDay) {
          noLogDay = day2;
          noLogN = 0;
          noLogUid.clear();
        }
        const un = (noLogUid.get(uid) || 0) + 1;
        if (un > NO_LOG_PER_UID) return false;
        if (noLogN + 1 > NO_LOG_TOTAL) return false;
        noLogUid.set(uid, un);
        noLogN++;
        try {
          await rest("PATCH", `access_log/${day2}/an_${uid.slice(0, 40)}_${app}`, { body: { t: "admitNo", u: uid, app, at: now(), v: String(v || "").slice(0, 30), why: String(why || "").slice(0, 40), c: { ".sv": { increment: 1 } } } });
          return true;
        } catch (e) {
          console.error("[admit] 막힘 기록 실패", e && e.message);
          return false;
        }
      }
      async function grant(uid, app, info, t, ttl) {
        const prev = await get(`${ALLOW_NODE}/${uid}`);
        const ae = ttl && !(prev && prev.owner === true) ? t + ttl : null;
        const next = { ...prev || {}, apps: { ...prev && prev.apps || {}, [app]: t }, appExp: { ...prev && prev.appExp || {}, [app]: ae } };
        const exp = expOf(next);
        const body = { ...info, at: t, [`apps/${app}`]: t, [`appExp/${app}`]: ae, exp };
        await rest("PATCH", `${ALLOW_NODE}/${uid}`, { body });
        const back = await get(`${ALLOW_NODE}/${uid}`);
        if (!back || !back.apps || Number(back.apps[app]) !== t || Number(back.exp || 0) !== Number(exp || 0)) throw Object.assign(new Error("출입증 되읽기 불일치"), { code: 500 });
        return { exp: ae || 0 };
      }
      async function reopenReq(app, uid, t) {
        const q = await get(`${REQ_NODE}/${app}/${uid}`);
        if (q && typeof q === "object") await rest("PATCH", `${REQ_NODE}/${app}/${uid}`, { body: { st: "revoked", doneAt: t, doneBy: OWNER, exp: null } });
      }
      async function handle(req, res) {
        const b = req.body || {};
        const op = String(b.op || "admit");
        try {
          if (op === "admit") return res.json(await admit(b));
          if (op === "reqList") return res.json(await reqList(b));
          if (op === "approve") return res.json(await approve(b));
          return res.status(400).json({ ok: false, why: "모르는 요청" });
        } catch (e) {
          const code = e && e.code || 500;
          console.error("[admit]", op, e && e.message);
          return res.status(code).json({ ok: false, why: String(e && e.message || e).slice(0, 200) });
        }
      }
      async function admit(b) {
        const t = now();
        const { uid, claims } = await verifyIdToken(b.idToken, getCerts, t);
        const app = String(b.app || "");
        if (!APPS.includes(app)) throw Object.assign(new Error("앱 종류가 올바르지 않음"), { code: 400 });
        if (!rate(uid, t)) throw Object.assign(new Error("너무 잦은 요청 — 잠시 뒤 다시"), { code: 429 });
        if (!ownerGoogleWhy(claims)) {
          const body = { owner: true, n: OWNER, at: t, "apps/tally": t, "apps/cone": t, "apps/somi": t, appExp: null, exp: null };
          await rest("PATCH", `${ALLOW_NODE}/${uid}`, { body });
          const back = await get(`${ALLOW_NODE}/${uid}`);
          if (!back || back.owner !== true || !back.apps || !back.apps[app]) throw Object.assign(new Error("출입증 되읽기 불일치"), { code: 500 });
          return { ok: true, admitted: true, uid, how: "owner", exp: 0 };
        }
        const rec = await get(`${ALLOW_NODE}/${uid}`);
        const d = passOk(rec, app, t);
        if (d.ok) {
          if (!d.owner) {
            const last = Number(rec && rec.seen && rec.seen[app] || 0);
            if (t - last > SEEN_EVERY_MS) {
              try {
                await rest("PATCH", `${ALLOW_NODE}/${uid}/seen`, { body: { [app]: t } });
              } catch (e) {
                console.warn("[admit] seen 쓰기 실패", e && e.message);
              }
            }
          }
          return { ok: true, admitted: true, uid, how: d.owner ? "owner" : "approved", exp: d.exp };
        }
        await logNo(uid, app, b.v, d.why);
        return { ok: true, admitted: false, uid, code: d.why, why: d.why === "expired" ? `사용 승인 시간(${CONE_TTL_MS / 36e5}시간)이 지났습니다. 신청서를 다시 보내 주십시오.` : "아직 승인되지 않은 기기입니다. 사용 요청서를 보내 주십시오." };
      }
      async function reqList(b) {
        await ownerOf(b);
        const tree = {};
        for (const app of REQ_APPS) tree[app] = await get(`${REQ_NODE}/${app}`, { orderBy: '"at"', limitToLast: String(REQ_LIST_MAX) }) || {};
        const log = await get("access_log", { orderBy: '"$key"', startAt: JSON.stringify(kstDay2(now() - LOG_DAYS * 864e5)) });
        const names = logNamesByDev(log, now());
        const allow = await get(ALLOW_NODE) || {};
        const rows = [];
        const t = now();
        for (const app of REQ_APPS) {
          for (const [uid, q] of Object.entries(tree[app] || {}).slice(-REQ_LIST_MAX)) {
            if (!isUid(uid) || !q || typeof q !== "object") continue;
            if (!(Number(q.at) > 0) || Number(q.at) > t + REQ_AT_SKEW_MS) continue;
            const rec = allow[uid];
            rows.push({
              ...reqRow(app, uid, q, names),
              passed: !!(rec && rec.apps && rec.apps[app]),
              owner: !!(rec && rec.owner === true),
              seenAt: Number(rec && rec.seen && rec.seen[app] || 0)
            });
          }
        }
        for (const r of rows) {
          if (!r.dev) continue;
          const prev = rows.filter((o) => o !== r && o.app === r.app && o.dev === r.dev && o.uid !== r.uid && (o.st === "ok" || o.st === "revoked") && o.at < r.at).map((o) => o.name || "(이름 없음)");
          r.prevApproved = [...new Set(prev)];
        }
        rows.sort((x, y) => Number(y.listed) - Number(x.listed) || Number(y.same) - Number(x.same) || y.at - x.at);
        const owners = Object.entries(allow).filter(([u, v]) => isUid(u) && v && v.owner === true).map(([u, v]) => ({ uid: u, at: Number(v.at) || 0 })).sort((x, y) => y.at - x.at).slice(0, 50);
        return { ok: true, rows, owners };
      }
      async function approve(b) {
        await ownerOf(b);
        const app = String(b.app || ""), uid = String(b.uid || ""), act = String(b.act || "ok");
        const t = now();
        if (act === "unowner") {
          if (!isUid(uid)) throw Object.assign(new Error("요청 자리가 올바르지 않습니다."), { code: 400 });
          const had = await get(`${ALLOW_NODE}/${uid}`);
          if (!had || had.owner !== true) throw Object.assign(new Error("소유자로 묶인 기기가 아닙니다."), { code: 404 });
          await rest("DELETE", `${ALLOW_NODE}/${uid}`);
          for (const a of REQ_APPS) await reopenReq(a, uid, t);
          return { ok: true, act };
        }
        if (!REQ_APPS.includes(app) || !isUid(uid) || !["ok", "no", "revoke"].includes(act)) throw Object.assign(new Error("요청 자리가 올바르지 않습니다."), { code: 400 });
        if (act === "revoke") {
          const had = await get(`${ALLOW_NODE}/${uid}`);
          if (had && had.owner === true) throw Object.assign(new Error("소유자로 묶인 기기입니다 — 아래 «소유자로 묶인 기기»의 [거두기](소유자 묶음 거두기)로 거두십시오."), { code: 409 });
          if (had && had.apps) {
            const left = { ...had, apps: { ...had.apps }, appExp: { ...had.appExp || {} } };
            delete left.apps[app];
            delete left.appExp[app];
            if (Object.keys(left.apps).length) await rest("PATCH", `${ALLOW_NODE}/${uid}`, { body: { [`apps/${app}`]: null, [`appExp/${app}`]: null, exp: expOf(left) } });
            else await rest("DELETE", `${ALLOW_NODE}/${uid}`);
          }
          await reopenReq(app, uid, t);
          return { ok: true, act };
        }
        const q = await get(`${REQ_NODE}/${app}/${uid}`);
        if (!q || typeof q !== "object") throw Object.assign(new Error("요청서가 없습니다(이미 지워졌습니다)."), { code: 404 });
        if (act === "no") {
          await rest("PATCH", `${REQ_NODE}/${app}/${uid}`, { body: { st: "no", doneAt: t, doneBy: OWNER } });
          return { ok: true, act };
        }
        const info = {};
        if (cleanName(q.name)) info.n = cleanName(q.name);
        if (isDev(q.dev)) info.d = q.dev;
        const g = await grant(uid, app, info, t, app === "cone" ? CONE_TTL_MS : 0);
        await rest("PATCH", `${REQ_NODE}/${app}/${uid}`, { body: { st: "ok", doneAt: t, doneBy: OWNER, exp: g.exp || null } });
        return { ok: true, act, exp: g.exp };
      }
      return { handle, admit, reqList, approve, rest, verifyOwner };
    }
    module2.exports = { SEEN_EVERY_MS, OWNER_GOOGLE_EMAIL, NEED_GOOGLE_WHY, NOT_OWNER_GOOGLE_WHY, ownerGoogleWhy, NO_LOG_PER_UID, NO_LOG_TOTAL, REQ_AT_PAST_MS, REQ_AT_SKEW_MS, expOf, RATE_KEYS, REQ_LIST_MAX, makeAdmit, verifyIdToken, passOk, logNamesByDev, reqRow, kstDay: kstDay2, makeCertCache, PROJECT, ALLOW_NODE, REQ_NODE, SEED_NAMES, CONE_TTL_MS, RATE_PER_MIN };
  }
});

// guard.js
var require_guard = __commonJS({
  "guard.js"(exports2, module2) {
    "use strict";
    var crypto = require("crypto");
    function flatNoOverlap(obj) {
      const out = {};
      const keys = Object.keys(obj || {}).sort((a, b) => a.split("/").length - b.split("/").length);
      for (const k of keys) {
        const parts = k.split("/");
        let anc = null;
        for (let i = parts.length - 1; i > 0 && anc === null; i--) {
          const a = parts.slice(0, i).join("/");
          if (Object.prototype.hasOwnProperty.call(out, a)) anc = a;
        }
        if (anc === null) {
          out[k] = obj[k] && typeof obj[k] === "object" ? JSON.parse(JSON.stringify(obj[k])) : obj[k];
          continue;
        }
        if (out[anc] === null || typeof out[anc] !== "object") {
          if (out[anc] === null) continue;
          out[anc] = { was: out[anc] };
        }
        const rest = k.slice(anc.length + 1).split("/");
        let o = out[anc];
        for (const r of rest.slice(0, -1)) {
          if (!o[r] || typeof o[r] !== "object") o[r] = {};
          o = o[r];
        }
        if (obj[k] === null) delete o[rest[rest.length - 1]];
        else o[rest[rest.length - 1]] = obj[k];
      }
      return out;
    }
    function makeGuard({ dbGet: dbGet2, dbPatch: dbPatch2, now = () => Date.now(), newDevId = () => crypto.randomUUID(), verifyOwner = null }) {
      const DB2 = "https://greenmarinetally-default-rtdb.asia-southeast1.firebasedatabase.app";
      const OWNER = "김성일";
      const TOKEN_MS = 12 * 36e5;
      const OWNER_ONLY_WHY = "이 일은 관리앱 주인(검수사)만 할 수 있습니다.";
      const NEED_GOOGLE_WHY = "구글 로그인이 필요합니다 — 관리앱 입구의 «검수사 구글 계정으로 들어가기»로 들어오십시오.";
      const MASKED = ["set", "x", ""];
      const fails = /* @__PURE__ */ new Map();
      function secret() {
        return crypto.createHash("sha256").update("guard:" + (process.env.CLAUDE_KEY || process.env.GEMINI_KEY || "x")).digest();
      }
      function sha(s) {
        return crypto.createHash("sha256").update(s).digest("hex");
      }
      function hk(devId) {
        return "h_" + sha("dev:" + devId).slice(0, 16);
      }
      function makeToken(name) {
        const exp = Date.now() + TOKEN_MS;
        const body = Buffer.from(JSON.stringify({ n: name, e: exp })).toString("base64url");
        return body + "." + crypto.createHmac("sha256", secret()).update(body).digest("base64url");
      }
      function readToken(t) {
        try {
          const [body, sig] = String(t || "").split(".");
          const want = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
          if (!sig || sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null;
          const j = JSON.parse(Buffer.from(body, "base64url").toString());
          return j.e > Date.now() ? String(j.n || "") : null;
        } catch (e) {
          return null;
        }
      }
      function adminNames(g) {
        const m = g && g.admins || {};
        return [OWNER, ...Object.keys(m).filter((n) => m[n] && m[n].revoked !== true && n !== OWNER)];
      }
      function entryOf(g, name) {
        if (g && g.admins && g.admins[name]) return { e: g.admins[name], base: `admins/${name}` };
        if (name === OWNER && g && g.pwHash) return { e: { pwHash: g.pwHash, salt: g.salt, devices: g.devices || {}, pwAt: g.pwAt }, base: "" };
        if (g && g.locks && g.locks[name]) return { e: g.locks[name], base: `locks/${name}` };
        return { e: null, base: adminNames(g).includes(name) ? `admins/${name}` : `locks/${name}` };
      }
      function devFresh(e, devId) {
        const r = e && e.devices && e.devices[devId];
        if (!r || typeof r === "object" && r.needPw) return false;
        const pwAt = Number(e.pwAt) || 0;
        if (!pwAt) return true;
        return typeof r === "object" && Number(r.okAt) >= pwAt;
      }
      function cleanEntry(e, devId) {
        if (!e || typeof e !== "object") return e;
        const o = { ...e };
        if (o.pwHash) {
          o.pwHash = "set";
          o.salt = "x";
        } else {
          delete o.pwHash;
          delete o.salt;
        }
        if (o.devices && typeof o.devices === "object") {
          const d = {};
          for (const [k, v] of Object.entries(o.devices)) d[devId && k === devId && devFresh(e, k) ? k : hk(k)] = v;
          o.devices = d;
        }
        return o;
      }
      function clean(g, devId) {
        if (!g) return null;
        const o = cleanEntry(g, devId);
        for (const sec of ["admins", "locks"]) {
          if (g[sec]) {
            o[sec] = {};
            for (const [n, e] of Object.entries(g[sec])) o[sec][n] = cleanEntry(e, devId);
          }
        }
        if (g.recovery) {
          o.recovery = {};
          for (const [n, r] of Object.entries(g.recovery)) o.recovery[n] = r && typeof r === "object" ? { hash: r.hash ? "set" : "", salt: "x", madeAt: r.madeAt || 0, usedAt: r.usedAt || 0 } : r;
        }
        return o;
      }
      function tooMany(name) {
        const now2 = Date.now();
        const a = (fails.get(name) || []).filter((t) => now2 - t < 6e5);
        fails.set(name, a);
        return a.length >= 10;
      }
      function failed(name) {
        const a = fails.get(name) || [];
        a.push(Date.now());
        fails.set(name, a);
      }
      const madeText = (ms) => {
        const t = Number(ms) || 0;
        if (!t) return "";
        const d = new Date(t + 9 * 36e5);
        return d.toISOString().slice(0, 16).replace("T", " ");
      };
      function ownerArea(p) {
        const s = p.split("/");
        if (!["admins", "locks", "recovery"].includes(s[0])) return true;
        return s.length === 1 || s[1] === OWNER;
      }
      function ownerSelfOk(p, v) {
        const s = p.split("/");
        if (s[0] === "recovery" && s[1] === OWNER && s.length === 3 && s[2] === "usedAt") return typeof v === "number" && Math.abs(v - now()) <= 6e5;
        if (s[0] === "admins" && s[1] === OWNER && s.length >= 3) return s[2] === "pwHash" || s[2] === "salt" ? s.length === 3 : s[2] === "devices";
        if (s[0] === "recovery" && s[1] === OWNER) return s.length === 3 && s[2] === "usedAt";
        return s[0] === "devices" && s.length >= 2;
      }
      const NAME_KEY_RE = /^[가-힣a-zA-Z0-9]{1,20}$/;
      function nameKeyOk(n) {
        return typeof n === "string" && NAME_KEY_RE.test(n);
      }
      function pathNameOk(p) {
        const s = p.split("/");
        if (!["admins", "locks", "recovery"].includes(s[0]) || s.length < 2) return true;
        return nameKeyOk(s[1]);
      }
      function pathOk(p, actors, g, v, gOwner = false) {
        if (gOwner) return true;
        if (actors.includes(OWNER) && ownerSelfOk(p, v)) return true;
        if (ownerArea(p)) return false;
        const admins = adminNames(g);
        const s = p.split("/");
        if (s[0] === "admins") return actors.some((a) => admins.includes(a) && s[1] === a && (s.length > 2 && !/^(grantedBy|grantedAt|revoked)$/.test(s[2]) || s.length === 2 && v === null));
        if (actors.some((a) => admins.includes(a))) return true;
        return actors.some((a) => p === `locks/${a}` || p.startsWith(`locks/${a}/`) || p === `recovery/${a}` || p.startsWith(`recovery/${a}/`));
      }
      function entriesWithDev(g, devId) {
        const out = [];
        if (!g || !devId) return out;
        if (g.devices && g.devices[devId]) out.push({ base: "", e: g });
        for (const sec of ["admins", "locks"]) for (const [n, e] of Object.entries(g[sec] || {})) if (e && e.devices && e.devices[devId]) out.push({ base: `${sec}/${n}`, e, name: n });
        return out;
      }
      function tidyMoved(g, nid) {
        const out = {};
        if (!g || !nid) return out;
        const scan = (base, e) => {
          for (const [k, r] of Object.entries(e && e.devices || {})) if (r && typeof r === "object" && r.needPw && r.movedTo === nid) out[`${base ? base + "/" : ""}devices/${k}`] = null;
        };
        scan("", g);
        for (const sec of ["admins", "locks"]) for (const [n, e] of Object.entries(g[sec] || {})) scan(`${sec}/${n}`, e);
        return out;
      }
      function firstSetupOk(paths, g) {
        const bases = /* @__PURE__ */ new Set();
        for (const p of paths) {
          const m = /^((?:admins|locks)\/[^/]+)\/(pwHash|salt|devices\/[^/]+)$/.exec(p);
          if (!m) return false;
          bases.add(m[1]);
        }
        if (bases.size !== 1) return false;
        const base = [...bases][0];
        const name = base.split("/")[1];
        const { e } = entryOf(g, name);
        if (base.startsWith("admins/") && !adminNames(g).includes(name)) return false;
        return !(e && e.pwHash);
      }
      async function handle(req, res) {
        const b = req.body || {};
        const op = String(b.op || "");
        const devId = String(b.devId || "").slice(0, 80);
        try {
          if (op === "keys") {
            const j = await dbGet2("", "&shallow=true");
            return res.json({ ok: true, keys: Object.keys(j || {}).filter((k) => k !== "admin_guard") });
          }
          const g = await dbGet2("admin_guard");
          if (devId && ["get", "devtoken", "verify", "patch"].includes(op)) {
            const td = tidyMoved(g, devId);
            if (Object.keys(td).length) {
              await dbPatch2("admin_guard", td);
              for (const p of Object.keys(td)) {
                const ks = p.split("/");
                let o = g;
                for (const k of ks.slice(0, -1)) o = o && o[k];
                if (o) delete o[ks[ks.length - 1]];
              }
            }
          }
          if (op === "get") return res.json({ ok: true, guard: clean(g, devId) });
          if (op === "verify") {
            const name = String(b.name || "").trim();
            if (tooMany(name)) return res.json({ ok: false, why: "틀린 횟수가 많아 10분 동안 막았습니다." });
            const { e } = entryOf(g, name);
            if (!e || !e.pwHash || !e.salt) return res.json({ ok: false, why: "비밀번호가 정해져 있지 않습니다." });
            const okPw = sha(`${e.salt}::${String(b.pw || "")}`) === e.pwHash;
            if (!okPw) {
              failed(name);
              return res.json({ ok: false });
            }
            const { base } = entryOf(g, name);
            const pre = base ? `${base}/` : "";
            if (devId && e.devices && e.devices[devId]) {
              const t = now();
              if (devFresh(e, devId)) {
                await dbPatch2("admin_guard", { [`${pre}devices/${devId}/okAt`]: t });
                return res.json({ ok: true, token: makeToken(name) });
              }
              const cur = e.devices[devId];
              if (cur && typeof cur === "object" && cur.needPw && cur.movedTo) {
                if (e.devices[cur.movedTo]) await dbPatch2("admin_guard", { [`${pre}devices/${cur.movedTo}/okAt`]: t });
                return res.json({ ok: true, token: makeToken(name), newDevId: cur.movedTo });
              }
              if (!(Number(b.cv) >= 556)) {
                await dbPatch2("admin_guard", { [`${pre}devices/${devId}/okAt`]: t });
                return res.json({ ok: true, token: makeToken(name) });
              }
              const nid = newDevId();
              const up = {};
              for (const x of entriesWithDev(g, devId)) {
                const xp = x.base ? `${x.base}/` : "";
                const old = typeof x.e.devices[devId] === "object" ? x.e.devices[devId] : {};
                const { needPw, movedTo, ...keep } = old;
                if (xp === pre) {
                  up[`${xp}devices/${nid}`] = { ...keep, okAt: t, rekeyedAt: t };
                  up[`${xp}devices/${devId}`] = { ...old, needPw: true, movedTo: nid };
                } else if (!needPw) {
                  up[`${xp}devices/${nid}`] = { ...keep, rekeyedAt: t };
                }
              }
              await dbPatch2("admin_guard", up);
              return res.json({ ok: true, token: makeToken(name), newDevId: nid });
            }
            return res.json({ ok: true, token: makeToken(name) });
          }
          if (op === "devtoken") {
            const name = String(b.name || "").trim();
            const { e } = entryOf(g, name);
            if (devId && e && devFresh(e, devId)) return res.json({ ok: true, token: makeToken(name) });
            return res.json({ ok: false });
          }
          if (op === "recover") {
            const name = String(b.name || "").trim();
            if (tooMany("rc:" + name)) return res.json({ ok: false, why: "틀린 횟수가 많아 10분 동안 막았습니다." });
            const r = g && g.recovery && g.recovery[name];
            if (!r || !r.hash || !r.salt) return res.json({ ok: false, why: "복구 코드를 만든 적이 없습니다." });
            const made = madeText(r.madeAt);
            if (r.usedAt) return res.json({ ok: false, why: `이미 사용한 코드입니다. 새 코드를 만들어야 합니다.${made ? ` (${made} 에 만든 코드)` : ""}` });
            const code = String(b.code || "").trim().toUpperCase().replace(/-/g, "");
            if (sha(`${r.salt}::${code}`) !== r.hash) {
              failed("rc:" + name);
              return res.json({ ok: false, why: `코드가 맞지 않습니다.${made ? ` 지금 등록된 코드는 ${made} 에 만든 것입니다 — 그때 받은 파일을 보십시오.` : ""}` });
            }
            await dbPatch2("admin_guard", { [`recovery/${name}/usedAt`]: Date.now() });
            return res.json({ ok: true, token: makeToken(name) });
          }
          if (op === "patch") {
            const patch = b.patch && typeof b.patch === "object" ? b.patch : null;
            if (!patch || !Object.keys(patch).length) return res.json({ ok: false, why: "바꿀 것이 없음" });
            const actors = [];
            for (const t2 of Array.isArray(b.tokens) ? b.tokens.slice(0, 8) : []) {
              const n = readToken(t2);
              if (n) actors.push(n);
            }
            const gv = b.gid && typeof verifyOwner === "function" ? await verifyOwner(String(b.gid)).catch((e) => ({ ok: false, why: String(e && e.message || e) })) : null;
            const gOwner = !!(gv && gv.ok);
            const who = String(b.who || "").trim();
            if (who && devId) {
              const { e } = entryOf(g, who);
              if (e && devFresh(e, devId)) actors.push(who);
            }
            const out = {};
            for (const [p0, v] of Object.entries(patch)) {
              const p = String(p0).replace(/^\/+|\/+$/g, "");
              if (!p || p.includes("..") || /[.#$\[\]]/.test(p)) return res.json({ ok: false, why: "잘못된 자리" });
              if (/(^|\/)(pwHash|salt)$/.test(p) && v !== null && (typeof v !== "string" || MASKED.includes(v) || /pwHash$/.test(p) && !/^[0-9a-f]{64}$/.test(v))) return res.json({ ok: false, why: "비밀번호 칸에 가린 값·잘못된 꼴은 쓰지 않습니다." });
              if (!pathNameOk(p)) return res.json({ ok: false, why: "이름 꼴이 올바르지 않습니다(앞뒤 공백·보이지 않는 글자·소유자와 같은 글자)." });
              const dm = /^(.*\/)?devices\/(h_[0-9a-f]{16})$/.exec(p);
              let real = p;
              if (dm) {
                const baseName = (dm[1] || "").replace(/\/$/, "");
                const sec = baseName ? baseName.split("/") : [];
                let ent = sec.length === 2 ? ((g || {})[sec[0]] || {})[sec[1]] : g;
                let pre = dm[1] || "";
                if (!ent && sec[0] === "admins" && sec[1] === OWNER && g && g.pwHash) {
                  ent = g;
                  pre = "";
                }
                const hit = Object.keys(ent && ent.devices || {}).find((k) => hk(k) === dm[2]);
                if (!hit) return res.json({ ok: false, why: "그 기기가 없음" });
                real = pre + "devices/" + hit;
              }
              out[real] = v;
            }
            const paths = Object.keys(out);
            const allowed = actors.length || gOwner ? paths.every((p) => pathOk(p, actors, g, out[p], gOwner)) : firstSetupOk(paths, g);
            if (!allowed) {
              const ownerOnly = (actors.length || b.gid) && paths.some((p) => !pathOk(p, actors, g, out[p]) && pathOk(p, [], g, out[p], true));
              const why = !ownerOnly ? "권한 없음 — 다시 로그인해 주세요." : b.gid && gv && gv.why ? gv.why : actors.includes(OWNER) ? NEED_GOOGLE_WHY : OWNER_ONLY_WHY;
              return res.status(403).json({ ok: false, why, ownerOnly: !!ownerOnly, needGoogle: !!ownerOnly && why !== OWNER_ONLY_WHY });
            }
            const mig = {};
            if ((gOwner || actors.includes(OWNER)) && g && g.pwHash && !(g.admins && g.admins[OWNER]) && paths.some((p) => p.startsWith("admins/"))) {
              const base = `admins/${OWNER}`;
              const cur = { pwHash: g.pwHash, salt: g.salt, grantedBy: "(초기)" };
              if (Number(g.pwAt) > 0) cur.pwAt = Number(g.pwAt);
              for (const [dk0, dv] of Object.entries(g.devices || {})) cur[`devices/${dk0}`] = dv;
              for (const [k, v] of Object.entries(cur)) if (!paths.some((p) => p === `${base}/${k}` || p.startsWith(`${base}/${k}/`) || `${base}/${k}`.startsWith(p + "/"))) mig[`${base}/${k}`] = v;
              g.admins = { ...g.admins || {}, [OWNER]: { pwHash: g.pwHash, salt: g.salt, devices: { ...g.devices || {} }, grantedBy: "(초기)", ...cur.pwAt ? { pwAt: cur.pwAt } : {} } };
            }
            const t = now();
            for (const p of paths) {
              const m = /^(.*\/)?pwHash$/.exec(p);
              if (m && out[p]) {
                out[`${m[1] || ""}pwAt`] = t;
                const sec = (m[1] || "").replace(/\/$/, "").split("/").filter(Boolean);
                const ent = sec.length === 2 ? ((g || {})[sec[0]] || {})[sec[1]] : g;
                const dk = `${m[1] || ""}devices/${devId}`;
                if (devId && !(dk in out) && ent && ent.devices && ent.devices[devId]) {
                  if (typeof ent.devices[devId] === "object") out[`${dk}/okAt`] = t;
                  else out[dk] = { okAt: t, was: ent.devices[devId] };
                }
              }
              if (/(^|\/)devices\/[^/]+$/.test(p) && out[p] && typeof out[p] === "object") out[p] = { ...out[p], okAt: t };
            }
            await dbPatch2("admin_guard", flatNoOverlap({ ...mig, ...out }));
            return res.json({ ok: true, migrated: Object.keys(mig).length > 0 });
          }
          return res.status(400).json({ ok: false, why: "모르는 요청" });
        } catch (e) {
          console.error("[guard]", e && e.message);
          return res.status(500).json({ ok: false, why: "창구 오류 — " + (e && e.message) });
        }
      }
      return { handle, readToken, makeToken, entryOf, clean, devFresh };
    }
    module2.exports = { makeGuard, flatNoOverlap };
  }
});

// index.js
var functions = require("@google-cloud/functions-framework");
var DB = "https://greenmarinetally-default-rtdb.asia-southeast1.firebasedatabase.app";
var tok = { v: "", exp: 0 };
async function access() {
  if (tok.v && tok.exp > Date.now() + 6e4) return tok.v;
  const r = await fetch("http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token?scopes=https://www.googleapis.com/auth/firebase.database,https://www.googleapis.com/auth/userinfo.email", { headers: { "Metadata-Flavor": "Google" } });
  if (!r.ok) throw new Error("서비스 계정 토큰 실패 " + r.status);
  const j = await r.json();
  tok = { v: j.access_token, exp: Date.now() + (j.expires_in || 600) * 1e3 };
  return tok.v;
}
async function dbGet(path, q = "") {
  const r = await fetch(`${DB}/${path}.json?access_token=${await access()}${q}`);
  if (!r.ok) throw new Error("DB 읽기 실패 " + r.status);
  return r.json();
}
async function dbPatch(path, body) {
  const r = await fetch(`${DB}/${path}.json?access_token=${await access()}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error("DB 쓰기 실패 " + r.status + " " + (await r.text()).slice(0, 200));
  return true;
}
var admitApi = require_admit().makeAdmit({ access, fetch: (...a) => fetch(...a) });
var guard = require_guard().makeGuard({ dbGet, dbPatch, verifyOwner: admitApi.verifyOwner });
var ORIGINS = ["https://greenmarine26.github.io"];
var MODELS = { "claude-opus-5-5": [4, 20], "claude-sonnet-5-5": [2, 10], "claude-haiku-5-5": [0.1, 0.5] };
var DAY_USD = Number(process.env.DAY_USD || 3);
var MAX_TOKENS = 8e3;
var GEM_MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-3.1-pro-preview", "gemini-3.8-flash-lite-tts"];
var GEM_PER_DAY = Number(process.env.GEM_PER_DAY || 2e3);
var gemCalls = 0;
var MAX_BODY = 12 * 1024 * 1024;
var day = "";
var spent = 0;
var calls = 0;
function kstDay() {
  return new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
}
function cors(req, res) {
  const o = req.get("origin") || "";
  if (ORIGINS.includes(o)) res.set("Access-Control-Allow-Origin", o);
  res.set("Vary", "Origin");
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type, x-api-key, x-goog-api-key, anthropic-version, anthropic-dangerous-direct-browser-access");
  res.set("Access-Control-Max-Age", "3600");
  return ORIGINS.includes(o);
}
function fail(res, status, msg) {
  res.status(status).json({ type: "error", error: { type: "proxy_error", message: msg } });
}
functions.http("claude", async (req, res) => {
  const okOrigin = cors(req, res);
  if (req.method === "OPTIONS") return res.status(okOrigin ? 204 : 403).send("");
  if (req.method === "GET") return res.json({ ok: true, day, spent: Math.round(spent * 1e4) / 1e4, cap: DAY_USD, calls, gemCalls });
  if (!okOrigin) return fail(res, 403, "허용되지 않은 출처");
  if (req.method !== "POST") return fail(res, 405, "POST 만");
  if ((req.path || "") === "/guard") return guard.handle(req, res);
  if ((req.path || "") === "/admit") return admitApi.handle(req, res);
  const gm = /^\/gemini\/([a-z0-9.\-]+):(generateContent|streamGenerateContent)$/.exec(req.path || "");
  if (gm) return gemini(req, res, gm[1], gm[2]);
  const key = (process.env.CLAUDE_KEY || "").trim();
  if (!key) return fail(res, 403, "창구에 키가 없음");
  const b = req.body;
  if (!b || typeof b !== "object") return fail(res, 400, "본문 없음");
  if (JSON.stringify(b).length > MAX_BODY) return fail(res, 400, "본문이 너무 큼");
  if (!MODELS[b.model]) return fail(res, 403, "허용되지 않은 모델 " + b.model);
  if (b.stream) return fail(res, 400, "흘려 받기 안 됨");
  if (b.tools && !(Array.isArray(b.tools) && b.tools.every((t) => t && t.name === "web_search"))) return fail(res, 403, "허용되지 않은 도구");
  b.max_tokens = Math.min(Number(b.max_tokens) || 1024, MAX_TOKENS);
  const d = kstDay();
  if (d !== day) {
    day = d;
    spent = 0;
    calls = 0;
  }
  if (spent >= DAY_USD) return fail(res, 403, `오늘 창구 한도 ${DAY_USD}달러에 닿음 — 내일 다시`);
  let r, j;
  try {
    r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify(b),
      signal: AbortSignal.timeout(11e4)
    });
    j = await r.json().catch(() => null);
  } catch (e) {
    return fail(res, 504, "클로드 응답 없음: " + (e && e.message));
  }
  calls++;
  const u = j && j.usage || {};
  const p = MODELS[b.model];
  const searches = u.server_tool_use && u.server_tool_use.web_search_requests || 0;
  spent += ((u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) * 1.25 + (u.cache_read_input_tokens || 0) * 0.1) * p[0] / 1e6 + (u.output_tokens || 0) * p[1] / 1e6 + searches * 0.01;
  res.status(r.status).json(j || { type: "error", error: { type: "proxy_error", message: "HTTP " + r.status } });
});
async function gemini(req, res, model, act) {
  if (!GEM_MODELS.includes(model)) return fail(res, 403, "허용되지 않은 제미나이 모델 " + model);
  const key = (process.env.GEMINI_KEY || "").trim();
  if (!key) return fail(res, 403, "창구에 제미나이 키가 없음");
  const d = kstDay();
  if (d !== day) {
    day = d;
    spent = 0;
    calls = 0;
    gemCalls = 0;
  }
  if (gemCalls >= GEM_PER_DAY) return fail(res, 429, `오늘 제미나이 창구 상한 ${GEM_PER_DAY}회에 닿음`);
  if (JSON.stringify(req.body || {}).length > MAX_BODY) return fail(res, 400, "본문이 너무 큼");
  gemCalls++;
  const qs = act === "streamGenerateContent" ? "?alt=sse" : "";
  let r;
  try {
    r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:${act}${qs}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(req.body || {}),
      signal: AbortSignal.timeout(17e4)
    });
  } catch (e) {
    return fail(res, 504, "제미나이 응답 없음: " + (e && e.message));
  }
  res.status(r.status);
  res.set("Content-Type", r.headers.get("content-type") || "application/json");
  if (act === "streamGenerateContent" && r.body) {
    for await (const chunk of r.body) res.write(chunk);
    return res.end();
  }
  res.send(Buffer.from(await r.arrayBuffer()));
}
