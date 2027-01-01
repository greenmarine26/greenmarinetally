// 검수앱·콘앱 AI 대리 창구 2.4 — 저장소 server/claude-proxy(index.js·spend.js·guard.js·admit.js)를 esbuild 로 한 파일로 묶은 배포본(2027-01-01 · 창구 2.4 — 콘앱 폰 한 대에 관리자 메시지(주인 op msg · 100자) · 폰의 읽음과 알림 번호(op ask note) · 목록의 콘앱 줄에 msg·alarm · 새 요청이 글과 알림 번호를 지우지 않음 · 클로드 길 문지기와 spend·guard 는 2.3 그대로)
var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};

// spend.js
var require_spend = __commonJS({
  "spend.js"(exports2, module2) {
    "use strict";
    var NODE = "db_req/ai_spend";
    var RESERVE_MS = 5e3;
    var SETTLE_MS = 3e3;
    var STEP_MS = 2e3;
    var READ_TRIES = 2;
    var LONG_TOK = 1e5;
    var rateOf = (p, tokens) => p[2] && tokens > LONG_TOK ? p[2] : p;
    var SEARCH_U = 1e4;
    var FIXED_TOK = 2e3;
    var IMAGE_TOK = 5e3;
    var COUNT_ROOM = 1.1;
    var SEARCH_TOK = 2e4;
    function actualU2(p, u) {
      if (!u || typeof u !== "object") return null;
      const s = u.server_tool_use || {}, c = u.cache_creation || {};
      const must = [u.input_tokens, u.output_tokens];
      const more = [u.cache_creation_input_tokens, u.cache_read_input_tokens, s.web_search_requests, c.ephemeral_1h_input_tokens].map((v) => v === void 0 || v === null ? 0 : v);
      if (![...must, ...more].every((v) => typeof v === "number" && Number.isFinite(v) && v >= 0)) return null;
      const [made, read, searches, hour] = more;
      const [i, o] = rateOf(p, must[0] + made + read);
      return Math.ceil((must[0] + made * 1.25 + hour * 0.75 + read * 0.1) * i + must[1] * o + searches * SEARCH_U);
    }
    var BODY_KEYS = ["model", "max_tokens", "messages", "system", "thinking", "tools"];
    var MEDIA = { image: /^image\/(jpeg|png|gif|webp)$/, document: /^application\/pdf$/ };
    function readBody2(b) {
      const odd = Object.keys(b).find((k) => !BODY_KEYS.includes(k));
      if (odd !== void 0) return { why: "허용되지 않은 칸 " + odd.slice(0, 40) };
      if (!Array.isArray(b.messages)) return { why: "허용되지 않은 꼴(messages)" };
      const n = { image: 0, document: 0 }, media = /* @__PURE__ */ new Set();
      for (const m of b.messages) {
        if (m && typeof m.content === "string") continue;
        if (!m || !Array.isArray(m.content)) return { why: "허용되지 않은 꼴(content)" };
        for (const c of m.content) {
          const t = c && c.type;
          if (t === "text") continue;
          if (t !== "image" && t !== "document") return { why: "허용되지 않은 덩이 " + String(t).slice(0, 40) };
          const v = c.source;
          if (!v || v.type !== "base64" || typeof v.data !== "string" || !MEDIA[t].test(v.media_type)) return { why: "사진·문서는 base64 로만" };
          n[t]++;
          media.add(v);
        }
      }
      if (n.document && b.tools && b.tools.length) return { why: "문서와 검색은 함께 못 부름" };
      const text = JSON.stringify(b, (k, v) => media.has(v) ? { ...v, data: "" } : v);
      return { docs: n.document, images: n.image, bytes: Buffer.byteLength(text), cached: text.includes('"cache_control"') };
    }
    function estimateU2(p, b, shape, counted) {
      const searches = (b.tools || []).reduce((s, t) => s + t.max_uses, 0);
      const once = ((counted === void 0 ? shape.bytes + shape.images * IMAGE_TOK : counted * COUNT_ROOM) + FIXED_TOK) * (shape.cached ? 2 : 1);
      const input = once * (searches + 1) + SEARCH_TOK * searches * (searches + 1) / 2;
      const [i, o] = rateOf(p, input);
      return Math.ceil(input * i + Math.max(0, Number(b.max_tokens) || 0) * o + searches * SEARCH_U);
    }
    var kstDay2 = (ms) => new Date(ms + 9 * 36e5).toISOString().slice(0, 10);
    var count = (v) => Number.isSafeInteger(v) && v >= 0;
    function cellNow(v, t) {
      const today = kstDay2(t);
      if (v === null) return { day: today, month: today.slice(0, 7), dayU: 0, monthU: 0, dayN: 0, monthN: 0, at: t };
      const ok = typeof v === "object" && /^\d{4}-\d{2}-\d{2}$/.test(v.day) && v.month === String(v.day).slice(0, 7) && v.day <= kstDay2(t + 864e5) && [v.dayU, v.monthU, v.dayN, v.monthN].every(count) && v.dayU <= v.monthU;
      if (!ok) throw new Error("셈 칸이 깨짐");
      const day2 = v.day > today ? v.day : today, month = day2.slice(0, 7);
      return { day: day2, month, dayU: v.day === day2 ? v.dayU : 0, monthU: v.month === month ? v.monthU : 0, dayN: v.day === day2 ? v.dayN : 0, monthN: v.month === month ? v.monthN : 0, at: t };
    }
    function makeSpend2(dep) {
      const within = (p, ms) => {
        let timer;
        return Promise.race([p, new Promise((_, no) => {
          timer = setTimeout(() => no(new Error("시간 초과")), ms);
        })]).finally(() => clearTimeout(timer));
      };
      const pause = (k) => new Promise((ok) => setTimeout(ok, Math.random() * Math.min(200, 20 * k)));
      function rest(method, headers, body) {
        const run = async () => {
          const r = await dep.fetch(`${dep.db}/${NODE}.json?access_token=${await dep.access()}`, { method, headers: { ...headers, ...body ? { "Content-Type": "application/json" } : {} }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(STEP_MS) });
          if (!r.ok) throw Object.assign(new Error(`셈 ${method} 실패 ${r.status}`), { status: r.status });
          return { json: await r.json(), etag: r.headers.get("etag") || "" };
        };
        return within(run(), STEP_MS);
      }
      let queue = [], busy = false;
      function commit(change, ms) {
        const op = { change, over: false };
        const done = new Promise((ok, no) => {
          op.ok = ok;
          op.no = no;
        });
        queue.push(op);
        if (!busy) {
          busy = true;
          pump();
        }
        return within(done, ms).finally(() => {
          op.over = true;
        });
      }
      async function pump() {
        let ops = [], misses = 0, clash = 0;
        for (; ; ) {
          ops = [...ops, ...queue].filter((o) => !o.over);
          queue = [];
          if (!ops.length) {
            busy = false;
            return;
          }
          const stop = (e) => {
            for (const o of ops) {
              o.over = true;
              o.no(e);
            }
            ops = [];
            misses = clash = 0;
          };
          let got, cell;
          try {
            got = await rest("GET", { "X-Firebase-ETag": "true" });
            if (!got.etag) throw new Error("셈 칸의 ETag 가 없음");
          } catch (e) {
            if (++misses >= READ_TRIES) stop(e);
            continue;
          }
          ops = ops.filter((o) => !o.over);
          let wrote = false;
          const outs = [];
          try {
            cell = cellNow(got.json, Date.now());
            for (const o of ops) {
              const r = o.change(cell);
              if (r.cell) {
                cell = r.cell;
                wrote = true;
              }
              outs.push(r.out);
            }
          } catch (e) {
            stop(e);
            continue;
          }
          if (wrote) {
            try {
              await rest("PUT", { "if-match": got.etag }, cell);
            } catch (e) {
              if (e.status === 412) await pause(++clash);
              else stop(e);
              continue;
            }
          }
          ops.forEach((o, i) => {
            o.over = true;
            o.ok(outs[i]);
          });
          ops = [];
          misses = clash = 0;
        }
      }
      const over = (c, u) => !(c.dayU + u <= dep.dayUsd * 1e6) ? "day" : !(c.monthU + u <= dep.monthUsd * 1e6) ? "month" : "";
      const reserve = (u) => ask(u, true);
      const look = (u) => ask(u, false);
      async function ask(u, take) {
        try {
          return await commit((c) => {
            const why = over(c, u);
            if (why) return { out: { ok: false, why } };
            if (!take) return { out: { ok: true } };
            return { cell: { ...c, dayU: c.dayU + u, monthU: c.monthU + u, dayN: c.dayN + 1, monthN: c.monthN + 1 }, out: { ok: true, hold: { day: c.day, month: c.month, u } } };
          }, RESERVE_MS);
        } catch (e) {
          console.error("[spend] 셈을 잡지 못함", e && e.message);
          return { ok: false, why: "db" };
        }
      }
      async function settle(hold, u) {
        const d = u - hold.u;
        if (!d) return true;
        try {
          return await commit((c) => {
            const sameDay = c.day === hold.day, sameMonth = c.month === hold.month;
            if (!sameMonth) return { out: true };
            return { cell: { ...c, dayU: sameDay ? Math.max(0, c.dayU + d) : c.dayU, monthU: Math.max(0, c.monthU + d) }, out: true };
          }, SETTLE_MS);
        } catch (e) {
          console.error("[spend] 셈을 고치지 못함(잡은 값이 남음)", e && e.message);
          return false;
        }
      }
      return { reserve, look, settle };
    }
    module2.exports = { makeSpend: makeSpend2, readBody: readBody2, estimateU: estimateU2, actualU: actualU2, cellNow };
  }
});

// admit.js
var require_admit = __commonJS({
  "admit.js"(exports2, module2) {
    "use strict";
    var crypto = require("crypto");
    var { AsyncLocalStorage } = require("async_hooks");
    var PROJECT = "greenmarinetally";
    var CERT_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
    var APPS = ["tally", "cone", "somi"];
    var REQ_APPS = ["tally", "cone"];
    var ALLOW_NODE2 = "db_allow";
    var REQ_NODE = "db_req";
    var LOG_NODE = "db_req_log";
    var OWNER = "김성일";
    var OWNER_GOOGLE_EMAIL = "yjkim1313@gmail.com";
    var NEED_GOOGLE_WHY = "구글 로그인이 필요합니다 — 관리앱 입구의 «검수사 구글 계정으로 들어가기»로 들어오십시오.";
    var NOT_OWNER_GOOGLE_WHY = "이 구글 계정은 관리앱 주인 계정이 아닙니다.";
    var SEED_NAMES = ["김성일", "최장욱", "클로드2", "류청호", "이강익", "이형출", "최관식", "최원형", "클로드"];
    var CONE_TTL_MS = 18 * 36e5;
    var DAY_MS = 24 * 36e5;
    var MODES = {
      general: { who: "이름과 연락처가 없는 폰", open: 3 * DAY_MS, openTo: "3일", ask: 3 * DAY_MS, askTo: "3일" },
      contact: { who: "이름과 연락처가 있는 폰", open: 366 * DAY_MS, openTo: "1년", ask: 92 * DAY_MS, askTo: "석 달" },
      term: { who: "터미널 근무자 폰", open: 366 * DAY_MS, openTo: "1년", ask: 92 * DAY_MS, askTo: "석 달" }
    };
    var LIMIT_SLACK_MS = 6e5;
    var LOG_DAYS = 30;
    var RATE_PER_MIN = 6;
    var RATE_KEYS = 2e4;
    var SEEN_EVERY_MS = 5 * 6e4;
    var REQ_LIST_MAX = 200;
    var READ_ALL_MAX = 1e3;
    var LOG_WAIT_MS = 3e3;
    var BUDGET_MS = 14e3;
    var STEP_MS = 4e3;
    var LOOKS = 12;
    var BROKE_WRITE = 2;
    var BROKE_ALL = 4;
    var CALL = new AsyncLocalStorage();
    var TIME_WHY = "시간 안에 끝내지 못했습니다. 잠시 뒤 목록을 다시 읽고 눌러 주십시오.";
    var STALE_WHY = "그새 바뀌었습니다. 다시 읽었습니다.";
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
    var obj = (v) => v && typeof v === "object" ? v : null;
    var num = (v) => Number(v) > 0 && Number.isFinite(Number(v)) ? Number(v) : 0;
    var fail2 = (code, why) => Object.assign(new Error(why), { code });
    var validReq = (q, t) => obj(q) && num(q.at) && num(q.at) <= t + REQ_AT_SKEW_MS ? q : null;
    var reqLocked = (q, t) => !!obj(q) && q.st === "ok" && !(num(q.exp) && num(q.exp) < t);
    function applied(prev, patch) {
      const o = { ...obj(prev) || {} };
      for (const [k, v] of Object.entries(patch)) {
        const [a, c] = k.split("/");
        if (c !== void 0) {
          o[a] = { ...obj(o[a]) || {}, [c]: v };
          if (v === null) delete o[a][c];
        } else if (v === null) delete o[a];
        else o[a] = v;
      }
      return o;
    }
    var isUid = (s) => /^[A-Za-z0-9]{1,128}$/.test(String(s || ""));
    var isDev = (s) => /^[a-z0-9]{8,24}$/.test(String(s || ""));
    var cleanName = (s) => String(s || "").replace(/[.$#[\]/\u0000-\u001f]/g, "").trim().slice(0, 20);
    var TEL_RE = (() => {
      const gap = "[^0-9A-Za-z가-힣]{0,8}", cut = "[^0-9A-Za-z가-힣:/~]{0,8}", head = "(?:010|(?:00)?820?10)", split = `(?:(?:00)?82${cut}(?:0${cut})?10|0${cut}1${cut}0)`, day2 = "(?<!\\d[-./ ]?)";
      return new RegExp(`([A-Za-z]{3}[UJZujz][ -]?\\d{6}[ -]?\\d(?!\\d))|(?<!\\d)[+＋]?(?:(?=\\d{7}|${head}(?!\\d))${head}(?:${gap}\\d){8}|${split}(?!\\d)(?:${cut}\\d){8})(?!\\d)|${day2}10-\\d{4}-\\d{4}(?!\\d)|(?:${day2}02|(?<!\\d)0(?:[3-6][1-5]|[578]0))(?:-|\\) ?-?)[1-9]\\d{2,3}-\\d{4}(?!\\d)`, "g");
    })();
    function hideTel(s) {
      const text = String(s || "").slice(0, 5e3), plain = text.replace(/[\p{Nd}：／～]/gu, (c) => c.normalize("NFKC").padEnd(c.length, "​"));
      let out2 = "", from = 0;
      for (const m of plain.matchAll(TEL_RE)) if (!m[1]) {
        out2 += `${text.slice(from, m.index)}(번호 가림)`;
        from = m.index + m[0].length;
      }
      return out2 + text.slice(from);
    }
    var modeOf = (who) => !obj(who) || !who.nm || !who.ph ? "general" : who.mode === "term" && who.tm ? "term" : "contact";
    function cleanWho(v, t) {
      if (!obj(v) || !["contact", "term"].includes(v.mode)) throw fail2(400, "이름과 연락처를 적어 주십시오.");
      const text = (x) => typeof x === "string" ? x.normalize("NFC").trim() : "", nm = text(v.nm), ph = text(v.ph).replace(/[-\s]/g, ""), tm = text(v.tm);
      if (nm.length < 2 || nm.length > 20 || !/^[가-힣a-zA-Z0-9 ]+$/.test(nm) || nm.replace(/\D/g, "").length > 7) throw fail2(400, "이름은 한글·영문·숫자 2~20자로, 전화번호 없이 적어 주십시오.");
      if (!/^010\d{8}$/.test(ph)) throw fail2(400, "휴대폰 번호는 010으로 시작하는 11자리로 적어 주십시오.");
      if (v.mode === "term" && (tm.length > 20 || !/[가-힣a-zA-Z0-9]/.test(tm) || /[\u0000-\u001f]/.test(tm) || tm.replace(/\P{Nd}/gu, "").length > 7)) throw fail2(400, "터미널 이름을 1~20자로 적어 주십시오.");
      return { mode: v.mode, nm, ph, ...v.mode === "term" ? { tm } : {}, at: t, st: "wait" };
    }
    function checkUntil(v, after, mode, k, t) {
      if (!Number.isSafeInteger(v)) throw fail2(400, "언제까지인지 올바르지 않습니다.");
      if (v <= after) throw fail2(400, after > t ? "지금 닫히는 때보다 뒤로 골라 주십시오." : "이미 지난 때입니다. 다시 골라 주십시오.");
      const m = MODES[mode];
      if (v > t + m[k] + LIMIT_SLACK_MS) throw fail2(400, `${m.who}은 ${m[k + "To"]}까지 ${k === "open" ? "열" : "청할"} 수 있습니다.`);
    }
    var waiting = (x, t) => !!obj(x) && x.st === "wait" && num(x.at) <= t;
    var pending = (q) => q.st === "ok" ? [q.who, q.ext].filter((x) => obj(x) && x.st === "wait") : [];
    var settled = (raw, t, exp) => ({ ...waiting(raw && raw.who, t) ? { who: { ...raw.who, prev: null, st: "ok", doneAt: t } } : {}, ...waiting(raw && raw.ext, t) ? { ext: { ...raw.ext, st: "ok", doneAt: t, exp: exp || null } } : {} });
    var MSG_MAX = 100;
    var isTok = (v) => typeof v === "string" && /^[A-Za-z0-9:_-]{20,4096}$/.test(v);
    function cleanMsg(v) {
      const text = (typeof v === "string" ? v : "").normalize("NFC").replace(/[\s\u0000-\u001f\u007f\u200b\u200c\u200e\u200f\u2028-\u202e\u2066-\u2069\ufeff]+/g, " ").trim();
      if (!text.replace(/\u200d/g, "").trim() || text.length > MSG_MAX) throw fail2(400, `메시지를 1~${MSG_MAX}자로 적어 주십시오.`);
      return text;
    }
    var cutWho = (who, st, t) => obj(who) ? { who: { ...who, ph: null, prev: null, st, doneAt: t } } : {};
    var cutOff = (raw, st, t) => ({ ...cutWho(raw && raw.who, st, t), ...raw && obj(raw.ext) && raw.ext.st === "wait" ? { ext: { ...raw.ext, st: "no", doneAt: t } } : {} });
    function kstDay2(ms) {
      const d = new Date(Number(ms) + 9 * 36e5);
      const p = (n) => String(n).padStart(2, "0");
      return `${p(d.getUTCFullYear() % 100)}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}`;
    }
    function b64j(s) {
      return JSON.parse(Buffer.from(String(s), "base64url").toString("utf8"));
    }
    function makeCertCache2(fetchImpl) {
      let c = { at: 0, ttl: 0, certs: null };
      return async function getCerts2(now) {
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
    async function verifyIdToken2(tok2, getCerts2, now) {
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
      const certs = await getCerts2(now);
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
    function passOk2(rec, app, now) {
      if (!rec || typeof rec !== "object" || !rec.apps || !rec.apps[app]) return { ok: false, why: "not_approved" };
      if (rec.owner === true) return { ok: true, exp: 0, owner: true };
      const ae = rec.appExp && Number(rec.appExp[app]);
      if (ae && ae <= now) return { ok: false, why: "expired" };
      if (Number(rec.exp) > 0 && Number(rec.exp) <= now) return { ok: false, why: "expired" };
      return { ok: true, exp: ae || 0, owner: rec.owner === true };
    }
    function logNamesByDev(logTree, now, days = LOG_DAYS) {
      const from = kstDay2(now - days * 864e5);
      const out2 = {};
      for (const [day2, rows] of Object.entries(logTree || {})) {
        if (!/^\d{6}$/.test(day2) || day2 < from || !rows || typeof rows !== "object") continue;
        for (const r of Object.values(rows)) {
          if (!r || typeof r !== "object" || !isDev(r.d)) continue;
          const n = String(r.n || "").trim();
          if (!n || !["usage", "denied", "skip"].includes(r.t)) continue;
          (out2[r.d] || (out2[r.d] = /* @__PURE__ */ new Set())).add(n);
        }
      }
      return Object.fromEntries(Object.entries(out2).map(([d, s]) => [d, [...s]]));
    }
    var openAtOf = (rec, app) => num(rec && obj(rec.apps) && rec.apps[app]);
    function closeAtOf(rec, app) {
      if (!openAtOf(rec, app) || rec.owner === true) return 0;
      const ex = [num(obj(rec.appExp) && rec.appExp[app]), num(rec.exp)].filter(Boolean);
      return ex.length ? Math.min(...ex) : 0;
    }
    var lifeOf = (rec, app) => app === "cone" && openAtOf(rec, app) && rec.owner !== true && !closeAtOf(rec, app) ? num(obj(rec.life) && rec.life.cone) : 0;
    function enteredApp(r) {
      if (r.t === "cone" || r.t === "coneVoy") return "cone";
      return r.t === "usage" && REQ_APPS.includes(r.k) ? r.k : "";
    }
    function entersByDev(logTree, t) {
      const out2 = {};
      for (const [day2, rows] of Object.entries(obj(logTree) || {})) {
        if (!/^\d{6}$/.test(day2)) continue;
        for (const r of Object.values(obj(rows) || {})) {
          if (!obj(r) || !isDev(r.d) || !num(r.at) || num(r.at) > t + REQ_AT_SKEW_MS) continue;
          const app = enteredApp(r);
          if (app) (out2[`${r.d}|${app}`] || (out2[`${r.d}|${app}`] = [])).push(num(r.at));
        }
      }
      return out2;
    }
    function baseRow(app, uid, q, rec, t) {
      const v = q || { name: rec && rec.n, dev: rec && rec.d };
      const row = {
        app,
        uid,
        name: cleanName(v.name),
        memo: String(v.memo || "").slice(0, 200),
        dev: isDev(v.dev) ? v.dev : "",
        at: num(v.at),
        ver: String(v.ver || "").slice(0, 30),
        st: String(v.st || ""),
        passed: passOk2(rec, app, t).ok,
        owner: !!(rec && rec.owner === true),
        openAt: openAtOf(rec, app),
        exp: closeAtOf(rec, app),
        doneAt: num(v.doneAt)
      };
      if (app !== "cone") return row;
      const w = obj(v.who), e = obj(v.ext), g = obj(v.msg), life = lifeOf(rec, app);
      return {
        ...row,
        mode: modeOf(w),
        life,
        noExp: row.passed && !row.owner && !row.exp && !life,
        want: num(v.want),
        who: w && { mode: String(w.mode || ""), nm: cleanName(w.nm), ph: String(w.ph || ""), tm: String(w.tm || ""), at: num(w.at), st: String(w.st || "") },
        ext: e && { st: String(e.st || ""), at: num(e.at), why: String(e.why || ""), until: num(e.until), exp: num(e.exp), doneAt: num(e.doneAt) },
        msg: g && { at: num(g.at), text: String(g.text || "").slice(0, MSG_MAX), readAt: num(g.readAt), pushAt: num(g.pushAt) },
        alarm: isTok(obj(v.push) && v.push.tok)
      };
    }
    function nameMarks(row, names) {
      const logNames = row.dev ? names[row.dev] || [] : [];
      const same = !!row.name && logNames.includes(row.name);
      return { logNames, same, listed: same && SEED_NAMES.includes(row.name) };
    }
    function makeAdmit2(dep) {
      const DB2 = dep.db || "https://greenmarinetally-default-rtdb.asia-southeast1.firebasedatabase.app";
      const now = dep.now || (() => Date.now());
      const getCerts2 = dep.getCerts || makeCertCache2(dep.fetch);
      const hits = /* @__PURE__ */ new Map();
      const rateKeys = dep.rateKeys || RATE_KEYS;
      const budgetMs = dep.budgetMs || BUDGET_MS;
      let noLogDay = "", noLogN = 0;
      const noLogUid = /* @__PURE__ */ new Map();
      async function rest(method, path, opt = {}) {
        if (["PUT", "PATCH", "POST"].includes(method) && opt.body === void 0) throw Object.assign(new Error(`${method} 몸통 없음 — 보내지 않음(${path})`), { code: 500 });
        const q = new URLSearchParams(opt.query || {});
        q.set("access_token", await dep.access());
        const call = CALL.getStore(), left = call ? call.until - Date.now() : Infinity;
        if (left <= 0) throw fail2(503, TIME_WHY);
        const headers = { ...opt.headers || {} };
        if (opt.body !== void 0) headers["Content-Type"] = "application/json";
        let r;
        try {
          r = await dep.fetch(`${DB2}/${path}.json?${q}`, { method, headers, body: opt.body === void 0 ? void 0 : JSON.stringify(opt.body), signal: AbortSignal.timeout(Math.min(opt.timeoutMs || (call ? STEP_MS : 8e3), left)) });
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
        if (!r.ok) throw Object.assign(new Error(`DB ${method} 실패 ${r.status}(${path}) ${hideTel(text).slice(0, 120)}`), { code: 503, status: r.status });
        return { status: r.status, json, etag: r.headers && r.headers.get && r.headers.get("etag") || "" };
      }
      const get = async (path, query) => (await rest("GET", path, { query })).json;
      const getTag = (path) => rest("GET", path, { headers: { "X-Firebase-ETag": "true" } });
      const ifTag = (etag) => etag ? { "if-match": etag } : {};
      const change = (path, cell, patch) => cell.etag ? rest("PUT", path, { body: applied(cell.json, patch), headers: ifTag(cell.etag) }) : rest("PATCH", path, { body: patch });
      const keysOf = async (path) => Object.keys(obj(await get(path, { shallow: "true" })) || {});
      async function getMany(paths) {
        const out2 = [];
        for (let k = 0; k < paths.length; k += 20) out2.push(...await Promise.all(paths.slice(k, k + 20).map((p) => get(p))));
        return out2;
      }
      const newest = (ent) => ent.sort((x, y) => num(y[1].at) - num(x[1].at)).slice(0, REQ_LIST_MAX);
      async function readReqs(t) {
        const keys = await Promise.all(REQ_APPS.map((app) => keysOf(`${REQ_NODE}/${app}`)));
        const cut = keys.reduce((s, a) => s + a.length, 0) > READ_ALL_MAX;
        const query = cut ? { orderBy: '"at"', endAt: String(t + REQ_AT_SKEW_MS), limitToLast: String(REQ_LIST_MAX) } : void 0;
        const got = await Promise.all(REQ_APPS.map((app) => get(`${REQ_NODE}/${app}`, query)));
        const tree = {};
        REQ_APPS.forEach((app, k) => {
          const ent = Object.entries(obj(got[k]) || {}).filter(([uid, q]) => isUid(uid) && validReq(q, t));
          tree[app] = Object.fromEntries(cut ? newest(ent) : ent);
        });
        return { cut, tree };
      }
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
          v = await verifyIdToken2(gid, getCerts2, now());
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
      async function changePass(uid, pass, patch0) {
        const path = `${ALLOW_NODE2}/${uid}`, next = applied(pass.json, patch0);
        if (!Object.keys(obj(next.apps) || {}).length) {
          await rest("DELETE", path, { headers: ifTag(pass.etag) });
          return null;
        }
        const patch = { ...patch0, exp: expOf(next) };
        await change(path, pass, patch);
        return applied(next, { exp: patch.exp });
      }
      const okBody = (t, exp, raw) => ({ st: "ok", doneAt: t, doneBy: OWNER, exp: exp || null, ...settled(raw, t, exp) });
      const reopenBody = (t, raw) => ({ st: "revoked", doneAt: t, doneBy: OWNER, exp: null, ...cutOff(raw, "cut", t) });
      async function writeDone(uid, line) {
        const body = Object.fromEntries(Object.entries({ t: "done", ...line }).filter(([, v]) => v));
        const put2 = async () => {
          for (let k = 0; k < 50; k++) {
            try {
              await rest("PUT", `${LOG_NODE}/${uid}/d${line.at + k}`, { body, headers: ifTag("null_etag"), timeoutMs: LOG_WAIT_MS });
              return true;
            } catch (e) {
              if (e.status !== 412) throw e;
            }
          }
          throw new Error("빈 줄을 찾지 못함");
        };
        let timer;
        try {
          return await Promise.race([put2(), new Promise((_, no) => {
            timer = setTimeout(() => no(new Error("시간 초과")), LOG_WAIT_MS);
          })]);
        } catch (e) {
          console.error("[admit] 처리 기록 실패", e && e.message);
          return false;
        } finally {
          clearTimeout(timer);
        }
      }
      async function handle(req, res) {
        const b = req.body || {};
        const op = String(b.op || "admit");
        try {
          if (op === "admit") return res.json(await admit(b));
          if (op === "reqList") return res.json(await reqList(b));
          if (op === "waitN") return res.json(await waitN(b));
          if (op === "approve") return res.json(await approve(b));
          if (op === "ask") return res.json(await ask(b));
          if (op === "msg") return res.json(await msg(b));
          if (op === "past") return res.json(await past(b));
          return res.status(400).json({ ok: false, why: "모르는 요청" });
        } catch (e) {
          const code = e && e.code || 500;
          console.error("[admit]", op, e && e.message);
          return res.status(code).json({ ok: false, why: String(e && e.message || e).slice(0, 200) });
        }
      }
      async function admit(b) {
        const t = now();
        const { uid, claims } = await verifyIdToken2(b.idToken, getCerts2, t);
        const app = String(b.app || "");
        if (!APPS.includes(app)) throw Object.assign(new Error("앱 종류가 올바르지 않음"), { code: 400 });
        if (!rate(uid, t)) throw Object.assign(new Error("너무 잦은 요청 — 잠시 뒤 다시"), { code: 429 });
        if (!ownerGoogleWhy(claims)) {
          const body = { owner: true, n: OWNER, at: t, "apps/tally": t, "apps/cone": t, "apps/somi": t, appExp: null, exp: null };
          await rest("PATCH", `${ALLOW_NODE2}/${uid}`, { body });
          const back = await get(`${ALLOW_NODE2}/${uid}`);
          if (!back || back.owner !== true || !back.apps || !back.apps[app]) throw Object.assign(new Error("출입증 되읽기 불일치"), { code: 500 });
          return { ok: true, admitted: true, uid, how: "owner", exp: 0 };
        }
        const rec = await get(`${ALLOW_NODE2}/${uid}`);
        const d = passOk2(rec, app, t);
        if (d.ok) {
          if (!d.owner) {
            const last = Number(rec && rec.seen && rec.seen[app] || 0);
            if (t - last > SEEN_EVERY_MS) {
              try {
                await rest("PATCH", `${ALLOW_NODE2}/${uid}/seen`, { body: { [app]: t } });
              } catch (e) {
                console.warn("[admit] seen 쓰기 실패", e && e.message);
              }
            }
          }
          return { ok: true, admitted: true, uid, how: d.owner ? "owner" : "approved", exp: d.exp, ...lifeOf(rec, app) ? { life: true } : {} };
        }
        await logNo(uid, app, b.v, d.why);
        return { ok: true, admitted: false, uid, code: d.why, why: d.why === "expired" ? "사용 승인 시간이 지났습니다. 신청서를 다시 보내 주십시오." : "아직 승인되지 않은 기기입니다. 사용 요청서를 보내 주십시오." };
      }
      async function reqList(b) {
        await ownerOf(b);
        const t = now();
        const [{ cut, tree }, allow0, log] = await Promise.all([
          readReqs(t),
          get(ALLOW_NODE2),
          // 출입증 칸은 창구만 쓴다(승인 수만큼 · 작다)
          get("access_log", { orderBy: '"$key"', startAt: JSON.stringify(kstDay2(t - LOG_DAYS * 864e5)) })
        ]);
        const allow = Object.fromEntries(Object.entries(obj(allow0) || {}).filter(([uid, rec]) => isUid(uid) && obj(rec)));
        const alive = REQ_APPS.flatMap((app) => Object.keys(allow).filter((uid) => passOk2(allow[uid], app, t).ok).map((uid) => ({ app, uid })));
        if (cut) {
          const miss = alive.filter(({ app, uid }) => !tree[app][uid]);
          const got = await getMany(miss.map(({ app, uid }) => `${REQ_NODE}/${app}/${uid}`));
          miss.forEach(({ app, uid }, k) => {
            if (validReq(got[k], t)) tree[app][uid] = got[k];
          });
        }
        let rows = REQ_APPS.flatMap((app) => Object.entries(tree[app]).map(([uid, q]) => baseRow(app, uid, q, allow[uid], t)));
        for (const { app, uid } of alive) if (!tree[app][uid] && allow[uid].owner !== true) rows.push(baseRow(app, uid, null, allow[uid], t));
        const names = logNamesByDev(log, t), enters = entersByDev(log, t);
        const byDev = /* @__PURE__ */ new Map();
        for (const r of rows) if (r.dev) byDev.set(`${r.dev}|${r.app}`, [...byDev.get(`${r.dev}|${r.app}`) || [], r]);
        for (const r of rows) {
          const twins = (byDev.get(`${r.dev}|${r.app}`) || []).filter((o) => o.uid !== r.uid);
          Object.assign(r, nameMarks(r, names), { seenAt: seenAtOf(r, allow[r.uid], enters, twins) });
          if (r.dev) r.prevApproved = [...new Set(twins.filter((o) => (o.st === "ok" || o.st === "revoked") && o.at < r.at).map((o) => o.name || "(이름 없음)"))];
        }
        const ended = (r) => !r.passed && r.st !== "wait" && !pending(r).length;
        const keep = new Set(REQ_APPS.flatMap((app) => rows.filter((r) => r.app === app && ended(r)).sort((x, y) => y.at - x.at).slice(0, REQ_LIST_MAX)));
        rows = rows.filter((r) => !ended(r) || keep.has(r));
        rows.sort((x, y) => Number(y.listed) - Number(x.listed) || Number(y.same) - Number(x.same) || y.at - x.at);
        const owners = Object.entries(allow).filter(([, v]) => v.owner === true).map(([u, v]) => ({ uid: u, at: Number(v.at) || 0 })).sort((x, y) => y.at - x.at).slice(0, 50);
        return { ok: true, rows, owners, ...cut ? { cut: true } : {} };
      }
      function seenAtOf(r, rec, enters, twins) {
        if (!r.openAt) return 0;
        const next = Math.min(...twins.map((o) => o.openAt || (o.st === "revoked" ? o.at : 0)).filter((x) => x > r.openAt));
        const seen = num(rec && obj(rec.seen) && rec.seen[r.app]);
        return (enters[`${r.dev}|${r.app}`] || []).filter((x) => x < next).concat(seen).reduce((m, x) => x >= r.openAt && x > m ? x : m, 0);
      }
      async function waitN(b) {
        await ownerOf(b);
        const { cut, tree } = await readReqs(now());
        const ats = REQ_APPS.flatMap((app) => Object.values(tree[app])).filter((q) => q.st === "wait").map((q) => num(q.at));
        for (const q of Object.values(tree.cone)) ats.push(...pending(q).map((x) => num(x.at)));
        return { ok: true, n: ats.length, oldest: ats.reduce((m, x) => m && m < x ? m : x, 0), ...cut ? { cut: true } : {} };
      }
      const lines = /* @__PURE__ */ new Map();
      async function inLine(uid, over, fn) {
        const before = lines.get(uid) || Promise.resolve();
        let free;
        const mine = new Promise((r) => {
          free = r;
        }), tail = before.then(() => mine);
        lines.set(uid, tail);
        tail.then(() => {
          if (lines.get(uid) === tail) lines.delete(uid);
        });
        try {
          await Promise.race([before, over]);
          return await fn();
        } finally {
          free();
        }
      }
      async function inTime(fn) {
        const until = Date.now() + budgetMs;
        let timer;
        const over = new Promise((_, no) => {
          timer = setTimeout(() => no(Object.assign(fail2(503, TIME_WHY), { over: true })), budgetMs);
        });
        over.catch(() => {
        });
        try {
          return await fn(over, until);
        } finally {
          clearTimeout(timer);
        }
      }
      async function approve(b) {
        const app = String(b.app || ""), uid = String(b.uid || ""), act = String(b.act || "ok"), renew = b.renew === true;
        const out2 = await inTime(async (over, until) => {
          await Promise.race([ownerOf(b), over]);
          if (!isUid(uid) || renew && act !== "ok" || !(act === "unowner" || REQ_APPS.includes(app) && ["ok", "no", "revoke"].includes(act) || app === "cone" && ["life", "set", "extno", "whono"].includes(act))) throw fail2(400, "요청 자리가 올바르지 않습니다.");
          if (act === "extno" && !num(b.extAt) || act === "whono" && !num(b.whoAt)) throw fail2(400, "어느 요청인지 올바르지 않습니다.");
          const w = {
            app,
            uid,
            act,
            renew,
            t: now(),
            at: b.at,
            st: b.st,
            why: act === "revoke" && b.why === "promise" ? "promise" : "",
            pass: "",
            req: "",
            fix: "",
            open: false,
            known: null,
            broke: 0,
            until: app === "cone" && !renew && (act === "set" || act === "ok" && b.until != null) ? { v: b.until } : null,
            extAt: b.extAt == null ? null : Number(b.extAt),
            whoAt: b.whoAt == null ? null : Number(b.whoAt)
          };
          return inLine(uid, over, () => untilDone(w, act === "unowner" ? stepUnowner : stepOne, over, until));
        });
        const logged = !out2.line || await writeDone(uid, out2.line);
        return { ...out2.answer, ...logged ? {} : { logLeft: true } };
      }
      async function ask(b) {
        if (String(b.kind || "") === "note") return note(b);
        return inTime(async (over, until) => {
          const t = now(), { uid } = await Promise.race([verifyIdToken2(b.idToken, getCerts2, t), over]), kind = String(b.kind || "");
          if (b.app !== "cone") throw fail2(400, "콘앱만 보낼 수 있습니다.");
          if (!["req", "who", "ext"].includes(kind)) throw fail2(400, "모르는 요청");
          if (kind !== "ext" && b.promise !== true) throw fail2(400, "약속에 표시해 주십시오.");
          const text = (v) => (typeof v === "string" ? v : "").replace(/\s+/g, " ").trim(), w = { uid, app: "cone", act: "ask", kind, t, req: "", tag: "", known: null, broke: 0, b };
          if (kind === "ext") {
            const why = text(b.why);
            if (!why || why.length > 200) throw fail2(400, "사유를 1~200자로 적어 주십시오.");
            w.why = hideTel(why);
          } else if (kind === "who" || b.who != null) w.given = cleanWho(b.who, t);
          if (kind === "req") {
            const dev = text(b.dev), ver = hideTel(text(b.ver)).slice(0, 30), tok2 = text(b.tok);
            w.base = { app: "cone", at: t, st: "wait", memo: hideTel(text(b.memo)).slice(0, 200), ...isDev(dev) ? { dev } : {}, ...ver ? { ver } : {}, .../^[A-Za-z0-9:_-]{20,4096}$/.test(tok2) ? { tok: tok2 } : {} };
          }
          if (!rate(`ask ${uid}`, t)) throw fail2(429, "너무 잦은 요청 — 잠시 뒤 다시");
          return inLine(uid, over, () => untilDone(w, stepAsk, over, until));
        });
      }
      async function stepAsk(w) {
        const { uid, kind, t, b } = w, { cell, rec, raw, st, live } = await look(w, "cone");
        const seenAt = num(kind === "req" ? raw && raw.at : raw && obj(raw[kind]) && raw[kind].at), same = cell.etag === w.tag;
        if (w.req && (seenAt === t || w.req === "done" && !same && seenAt > t)) return w.done;
        if (w.req === "done" || w.req && !same && seenAt > t) throw same ? fail2(500, "요청 칸 되읽기 불일치") : fail2(409, STALE_WHY);
        if (rec && rec.owner === true) throw fail2(409, "소유자로 묶인 기기라 보낼 것이 없습니다.");
        let body;
        if (kind === "req") {
          if (live.ok) throw fail2(409, "이미 열려 있습니다. 앱을 닫았다 다시 열어 주십시오.");
          const who = w.given || (b.keep === true && raw && modeOf(raw.who) !== "general" ? { ...raw.who, prev: null, noAt: null } : null);
          if (b.want != null) checkUntil(b.want, t, modeOf(who), "ask", t);
          body = { ...w.base, ...b.want != null ? { want: b.want } : {}, ...who ? { who, name: who.nm } : {}, ...raw && obj(raw.msg) ? { msg: raw.msg } : {}, ...raw && obj(raw.push) ? { push: raw.push } : {} };
        } else {
          const close = closeAtOf(rec, "cone");
          if (!live.ok) throw fail2(409, "시간이 지나 닫혔습니다. 신청서를 다시 보내 주십시오.");
          if (!st) throw fail2(409, "요청 기록이 없어 보낼 수 없습니다.");
          if (st !== "ok") throw fail2(409, "지금은 보낼 수 없습니다. 앱을 닫았다 다시 열어 주십시오.");
          if (kind === "ext" ? !close : lifeOf(rec, "cone")) throw fail2(409, "기간 제한 없이 열려 있어 보낼 것이 없습니다.");
          if (kind === "ext") checkUntil(b.until, close, modeOf(raw.who), "ask", t);
          const had = obj(raw.who) || {}, prev = had.st === "ok" && had.ph ? { ...had, st: null, noAt: null } : had.st === "wait" ? had.prev : null;
          body = { ...raw, ...kind === "who" ? { who: { ...w.given, prev }, name: w.given.nm } : { ext: { st: "wait", at: t, why: w.why, until: b.until } } };
        }
        w.tag = cell.etag;
        w.done = { ok: true, kind, at: t, ...kind === "req" && b.memo != null ? { memo: w.base.memo } : {}, ...kind === "ext" ? { why: w.why } : {} };
        await put(w, "req", () => rest("PUT", `${REQ_NODE}/cone/${uid}`, { body, headers: ifTag(cell.etag) }));
        w.known = w.done;
        return null;
      }
      const NO_CELL = "요청 기록이 없는 폰이라 보낼 수 없습니다. 그 폰에서 사용 요청을 한 번 보내야 합니다.";
      async function msg(b) {
        return inTime(async (over, until) => {
          await Promise.race([ownerOf(b), over]);
          const uid = String(b.uid || "");
          if (b.app !== "cone" || !isUid(uid) || !Number.isSafeInteger(b.was) || b.was < 0) throw fail2(400, "요청 자리가 올바르지 않습니다.");
          const w = { app: "cone", uid, act: "msg", t: now(), text: cleanMsg(b.text), was: b.was, req: "", tag: "", known: null, broke: 0 };
          return inLine(uid, over, () => untilDone(w, stepMsg, over, until));
        });
      }
      async function stepMsg(w) {
        const { cell, rec, raw, q } = await look(w, "cone"), at = num(raw && obj(raw.msg) && raw.msg.at);
        if (w.req && at === w.t) return result(w, rec, raw).answer;
        if (w.req === "done") throw cell.etag === w.tag ? fail2(500, "요청 칸 되읽기 불일치") : fail2(409, STALE_WHY);
        if (rec && rec.owner === true) throw fail2(409, "소유자로 묶인 기기에는 보내지 않습니다.");
        if (!q) throw fail2(409, NO_CELL);
        if (at !== w.was) throw fail2(409, STALE_WHY);
        w.tag = cell.etag;
        const next = await putReq(w, "req", "cone", cell, { msg: { at: w.t, text: w.text } });
        w.known = result(w, rec, next).answer;
        return null;
      }
      async function note(b) {
        return inTime(async (over, until) => {
          const t = now(), { uid } = await Promise.race([verifyIdToken2(b.idToken, getCerts2, t), over]);
          if (b.app !== "cone") throw fail2(400, "콘앱만 보낼 수 있습니다.");
          const read = b.read === void 0 ? 0 : b.read, tok2 = b.tok;
          if (!read && tok2 === void 0 || read && !(Number.isSafeInteger(read) && read > 0) || tok2 !== void 0 && tok2 !== "" && !isTok(tok2)) throw fail2(400, "남길 것이 올바르지 않습니다.");
          if (!rate(`note ${uid}`, t)) throw fail2(429, "너무 잦은 요청 — 잠시 뒤 다시");
          const w = { app: "cone", uid, act: "ask", kind: "note", t, read, tok: tok2, req: "", known: null, broke: 0 };
          return inLine(uid, over, () => untilDone(w, stepNote, over, until));
        });
      }
      async function stepNote(w) {
        const { cell, rec, raw, q } = await look(w, "cone"), { t, read, tok: tok2 } = w, body = {};
        if (rec && rec.owner === true) throw fail2(409, "소유자로 묶인 기기라 보낼 것이 없습니다.");
        if (!q) throw fail2(409, "요청 기록이 없어 보낼 수 없습니다.");
        const g = obj(raw.msg), p = obj(raw.push);
        if (read && !w.req && (!g || num(g.at) !== read)) throw fail2(409, STALE_WHY);
        if (read && g && num(g.at) === read && !num(g.readAt)) body.msg = { ...g, readAt: t };
        if (tok2 === "" ? p : tok2 && !(p && p.tok === tok2)) body.push = tok2 === "" ? null : { tok: tok2, at: t };
        const done = { ok: true, kind: "note", at: t };
        if (!Object.keys(body).length) return done;
        if (w.req === "done") throw fail2(409, STALE_WHY);
        await putReq(w, "req", "cone", cell, body);
        w.known = done;
        return null;
      }
      async function untilDone(w, step, over, until) {
        let last = fail2(409, STALE_WHY);
        for (let k = 0; k < LOOKS && w.broke < BROKE_ALL; k++) {
          try {
            const out2 = await Promise.race([CALL.run({ until }, () => step(w)), over]);
            if (out2) return out2;
          } catch (e) {
            if (e.status === 412) continue;
            if (e.code && e.code !== 503) throw e;
            if (e !== w.stop) last = e;
            if (e.over || e === w.stop) break;
            w.broke++;
            await new Promise((r) => {
              setTimeout(r, 50 * w.broke);
            });
          }
        }
        if (w.known) return w.known;
        const gate2 = w.act === "ok" ? "[승인]을" : "[거두기]를", half = w.act === "msg" ? w.req && "보냈는지 확인하지 못했습니다. 목록을 다시 읽어 주십시오" : w.act === "ask" ? w.req && "적혔는지 확인하지 못했습니다. 다시 보내 주십시오" : ["life", "set", "extno", "whono"].includes(w.act) ? (w.pass || w.req) && "다 적었는지 확인하지 못했습니다. 목록을 다시 읽고 눌러 주십시오" : w.renew ? w.pass && "새 시간을 다 적었는지 확인하지 못했습니다. 같은 단추를 다시 눌러 주십시오" : w.act === "no" ? w.req && "거부가 적혔는지 확인하지 못했습니다. 목록을 다시 읽어 주십시오" : w.act === "ok" ? w.open ? `출입증은 열렸지만 요청 칸을 적지 못했습니다. ${gate2} 다시 눌러 주십시오` : w.open === null && `출입증이 열렸는지 확인하지 못했습니다. ${gate2} 다시 눌러 주십시오` : w.open === null ? `거두었는지 확인하지 못했습니다. ${gate2} 다시 눌러 주십시오` : w.open && `출입증이 아직 열려 있습니다. ${gate2} 다시 눌러 주십시오`;
        throw fail2(last.code || 503, half ? `${half} — ${last.message}` : last.message);
      }
      async function put(w, key, send, must) {
        if (w.broke >= BROKE_WRITE && !must) throw w.stop = fail2(503, "저장소에 쓰지 못했습니다.");
        const was = w[key];
        w[key] = "sent";
        if (key === "pass") w.open = null;
        try {
          const r = await send();
          w[key] = "done";
          return r;
        } catch (e) {
          if (e.status === 412) w[key] = was;
          throw e;
        }
      }
      const putReq = (w, key, app, cell, body, must) => put(w, key, () => change(`${REQ_NODE}/${app}/${w.uid}`, cell, body), must).then(() => applied(cell.json, body));
      const putPass = (w, pass, patch) => put(w, "pass", () => changePass(w.uid, pass, patch));
      function result(w, rec, raw, line) {
        const row = baseRow(w.app, w.uid, validReq(raw, w.t) || w.who, rec, w.t);
        if (!row.openAt || row.openAt === w.t) row.seenAt = 0;
        if (line && w.more) line = { ...line, ...w.more, ...["ok", "life", "set"].includes(w.act) ? { exp: row.exp, life: row.life && 1 } : {} };
        return { answer: { ok: true, act: w.act, ...w.act === "ok" ? { exp: row.exp } : {}, row }, line: line && { app: w.app, act: w.renew ? "renew" : w.act, at: w.t, ...line } };
      }
      async function look(w, app) {
        const cell = await getTag(`${REQ_NODE}/${app}/${w.uid}`), pass = await getTag(`${ALLOW_NODE2}/${w.uid}`);
        const rec = obj(pass.json), raw = obj(cell.json), q = validReq(raw, w.t), live = passOk2(rec, app, w.t);
        w.known = null;
        w.open = live.ok;
        if (rec && (rec.n || rec.d)) w.who = { name: rec.n, dev: rec.d };
        return { cell, pass, rec, raw, q, live, at: q ? num(q.at) : 0, st: q ? String(q.st || "") : "", openAt: openAtOf(rec, app) };
      }
      async function stepOne(w) {
        const { app, act, t } = w, x = await look(w, app), { cell, pass, rec, raw, q, live, at, st, openAt } = x;
        if (app === "cone" && !w.more) {
          const e = act !== "whono" && raw && obj(raw.ext) && raw.ext.st === "wait" ? raw.ext : null;
          w.more = { was: st === "ok" ? num(raw.exp) : closeAtOf(rec, app), ask: num(e ? e.until : st === "wait" && act !== "revoke" && q.want), reason: e ? e.why : "" };
        }
        if (act === "revoke" && rec && rec.owner === true) throw fail2(409, "소유자로 묶인 기기입니다 — 아래 «소유자로 묶인 기기»의 [거두기](소유자 묶음 거두기)로 거두십시오.");
        if (!w.req && !(w.pass && (act === "revoke" || live.ok))) {
          const same = live.ok && (act === "ok" && !w.renew && (st === "ok" || !raw) || act === "revoke" && st === "revoked" || act === "life" && st === "ok" && !!lifeOf(rec, app));
          if (w.at != null && Number(w.at) !== at || w.st != null && String(w.st) !== st && !same) throw fail2(409, STALE_WHY);
        }
        if (act === "revoke") return stepRevoke(w, x);
        if (act === "extno" || act === "whono") return stepRefuse(w, x);
        if (["ok", "life", "set"].includes(act) && w.req && !live.ok) {
          const locked = reqLocked(raw, t);
          if (raw && (locked || w.req === "sent")) await putReq(w, "fix", app, cell, locked ? reopenBody(t, raw) : { hold: t }, true);
          throw fail2(409, STALE_WHY);
        }
        if (w.renew || act === "set" || w.until && live.ok && !live.owner || act === "life" && (live.ok || w.extAt !== null || w.whoAt !== null)) return stepTime(w, x);
        if (act === "no") {
          if (live.ok) throw fail2(409, "이미 열려 있는 기기라 거부할 수 없습니다. 닫으시려면 [거두기]를 누르십시오.");
          if (w.req && st === "no") return result(w, rec, raw, { reqAt: at });
          if (w.req && at !== w.askedAt) {
            if (w.req === "done") return result(w, rec, raw, { reqAt: w.askedAt });
            throw fail2(409, STALE_WHY);
          }
        } else {
          if (w.check) {
            const c = w.check;
            w.check = null;
            if (live.ok ? openAt !== t || closeAtOf(rec, app) !== closeAtOf(c.rec, app) : st === "wait" && at === c.at) throw fail2(500, "출입증 되읽기 불일치");
          }
          if (live.ok && (st === "ok" || !raw)) return result(w, rec, raw, w.req && { reqAt: at, openAt });
        }
        if (!q) throw fail2(404, "요청서가 없습니다(이미 지워졌습니다).");
        if (st !== "wait" && !(w.pass && live.ok && st !== "revoked")) throw fail2(409, `${{ ok: "이미 승인했던", no: "이미 거부한", revoked: "이미 거둔" }[st] || "기다리는 것이 아닌"} 요청입니다. 폰에서 요청서를 다시 보내야 처리할 수 있습니다.`);
        if (act === "no") {
          w.askedAt = at;
          const req22 = await putReq(w, "req", app, cell, { st: "no", doneAt: t, doneBy: OWNER, ...cutOff(raw, "no", t) });
          w.known = result(w, rec, req22, { reqAt: at });
          return null;
        }
        if (!live.ok) {
          const info = {};
          if (cleanName(q.name)) info.n = cleanName(q.name);
          if (isDev(q.dev)) info.d = q.dev;
          if (act === "life") needTerm(q);
          if (w.until) checkUntil(w.until.v, t, modeOf(q.who), "open", t);
          const time = app === "cone" && !(rec && rec.owner === true) ? coneTime(act === "life" ? 0 : w.until ? w.until.v : t + CONE_TTL_MS, t) : { [`appExp/${app}`]: null };
          const next = await putPass(w, pass, { ...info, at: t, [`apps/${app}`]: t, ...time, [`seen/${app}`]: null });
          w.open = true;
          w.check = { rec: next, at };
          return null;
        }
        const req2 = await putReq(w, "req", app, cell, okBody(t, closeAtOf(rec, app), raw));
        w.known = result(w, rec, req2, { reqAt: at, openAt });
        return null;
      }
      const coneTime = (exp, t) => ({ "appExp/cone": exp || null, "life/cone": exp ? null : t });
      const needTerm = (raw) => {
        if (modeOf(raw && raw.who) !== "term") throw fail2(409, "이름·연락처·터미널을 낸 터미널 근무자 폰만 기간 제한 없이 열 수 있습니다.");
      };
      async function stepTime(w, { cell, pass, rec, raw, live, at, st, openAt }) {
        const { app, act, t } = w, seen = act === "ok" ? [] : [["ext", w.extAt], ["who", w.whoAt]].filter(([, v]) => v !== null);
        const late = seen.length > 0 && live.why === "expired" && st === "ok";
        if (app !== "cone" || !(live.ok || late) || live.owner || st === "revoked" || act === "set" && st === "wait" && at > openAt) throw fail2(409, `지금 열려 있는 콘앱 출입증이 아니어서 ${w.renew ? "새 시간을 줄" : "시간을 바꿀"} 수 없습니다.`);
        const life = lifeOf(rec, app), close = closeAtOf(rec, app);
        if (w.renew && life) throw fail2(409, "기간 제한 없이 열려 있는 폰입니다. 시간을 줄이려면 닫히는 때를 골라 주십시오.");
        const there = live.ok && (w.renew ? close >= t + CONE_TTL_MS : act === "life" ? life : close === w.until.v);
        if (act === "ok" && !w.renew && st !== "wait" && !(st === "ok" && there)) throw fail2(409, STALE_WHY);
        if (!w.pass) {
          if (seen.some(([k, v]) => {
            const x = obj(raw && raw[k]);
            return !x || num(x.at) !== v || !(x.st === "wait" || x.st === "ok" && there);
          })) throw fail2(409, STALE_WHY);
          if (act === "life") needTerm(raw);
          if (w.until) checkUntil(w.until.v, t, modeOf(raw && raw.who), "open", t);
        }
        if (!there) {
          if (w.pass === "done") throw fail2(500, "출입증 되읽기 불일치");
          await putPass(w, pass, coneTime(w.renew ? t + CONE_TTL_MS : act === "life" ? 0 : w.until.v, t));
          return null;
        }
        if (raw && (raw.st !== "ok" || num(raw.exp) !== close || (w.pass || act !== "ok") && Object.keys(settled(raw, t, close)).length)) {
          if (w.req === "done") throw fail2(500, "요청 칸 되읽기 불일치");
          const req2 = await putReq(w, "req", app, cell, okBody(t, close, raw));
          w.known = result(w, rec, req2, { reqAt: at, openAt });
          return null;
        }
        return result(w, rec, raw, (raw ? w.req : w.pass) && { reqAt: at, openAt });
      }
      async function stepRefuse(w, { cell, rec, raw, live, at, st, openAt }) {
        const { app, act, t } = w, key = act === "extno" ? "ext" : "who", x = obj(raw && raw[key]) || {}, line = { reqAt: at, openAt };
        const asked = x.st === "wait" && num(x.at) === (key === "ext" ? w.extAt : w.whoAt);
        if (w.req && !asked && (w.req === "done" || (x.st === "no" ? x.doneAt : x.noAt) === t)) return result(w, rec, raw, line);
        if (w.req === "done") throw fail2(500, "요청 칸 되읽기 불일치");
        if (!asked || st === "wait" && !live.ok) throw fail2(409, STALE_WHY);
        const req2 = await putReq(w, "req", app, cell, key === "ext" ? { ext: { ...x, st: "no", doneAt: t } } : x.prev ? { who: { ...x.prev, st: "ok", noAt: t }, name: x.prev.nm } : cutWho(x, "no", t));
        w.known = result(w, rec, req2, line);
        return null;
      }
      async function stepRevoke(w, { cell, pass, rec, raw, q, live, at, st, openAt }) {
        const { app, t } = w, locked = !live.ok && reqLocked(raw, t);
        if (!live.ok && !locked && !w.pass && !w.req && !w.fix) throw fail2(409, "지금 열려 있는 출입증이 아닙니다. 이미 거두었거나 시간이 지나 닫혔습니다.");
        const fresh = live.ok && st === "wait" && at > openAt;
        if (!w.line) w.line = { reqAt: fresh ? 0 : at, openAt, why: w.why, memo: w.why && !fresh && q ? (app === "cone" ? hideTel : String)(q.memo || "").slice(0, 200) : "" };
        if (locked) {
          await putReq(w, "fix", app, cell, reopenBody(t, raw), true);
          return null;
        }
        if (!live.ok) return result(w, rec, raw, (w.pass || !w.saw) && w.line);
        w.saw = true;
        const req2 = raw && raw.st !== "revoked" ? await putReq(w, "req", app, cell, fresh ? { hold: t } : reopenBody(t, raw)) : raw;
        const left = await putPass(w, pass, { [`apps/${app}`]: null, [`appExp/${app}`]: null, [`seen/${app}`]: null, ...app === "cone" ? { "life/cone": null } : {} });
        w.open = false;
        w.known = result(w, left, req2, w.line);
        return null;
      }
      async function stepUnowner(w) {
        const cells = {};
        for (const a of REQ_APPS) cells[a] = await getTag(`${REQ_NODE}/${a}/${w.uid}`);
        const pass = await getTag(`${ALLOW_NODE2}/${w.uid}`), rec = obj(pass.json), owner = !!rec && rec.owner === true;
        w.known = null;
        w.open = owner;
        if (!owner && !w.pass) throw fail2(404, "소유자로 묶인 기기가 아닙니다.");
        const now2 = {};
        for (const a of REQ_APPS) {
          const raw = now2[a] = obj(cells[a].json), stuck = !owner && reqLocked(raw, w.t) && !passOk2(rec, a, w.t).ok;
          if (raw && (owner && raw.st !== "revoked" || stuck)) now2[a] = await putReq(w, stuck ? "fix" : "req", a, cells[a], reopenBody(w.t, raw), stuck);
        }
        const q = validReq(now2[w.app], w.t);
        if (owner) w.line = { app: REQ_APPS.includes(w.app) ? w.app : "", reqAt: q ? num(q.at) : 0, openAt: openAtOf(rec, w.app) };
        const out2 = result(w, null, q, w.line);
        if (!q) delete out2.answer.row;
        if (!owner) return w.fix && Object.values(cells).some((c) => reqLocked(obj(c.json), w.t)) ? null : out2;
        await put(w, "pass", () => rest("DELETE", `${ALLOW_NODE2}/${w.uid}`, { headers: ifTag(pass.etag) }));
        w.open = false;
        w.known = out2;
        return null;
      }
      async function past(b) {
        await ownerOf(b);
        const t = now();
        const [ids, reqs, allow0] = await Promise.all([keysOf(LOG_NODE), readReqs(t), get(ALLOW_NODE2)]);
        const allow = obj(allow0) || {}, cut = ids.length > READ_ALL_MAX;
        let tree;
        if (!cut) tree = obj(await get(LOG_NODE)) || {};
        else {
          const near = /* @__PURE__ */ new Set([...Object.keys(allow), ...REQ_APPS.flatMap((app) => newest(Object.entries(reqs.tree[app])).map(([uid]) => uid))]);
          const pick = ids.filter((uid) => near.has(uid)), got = await getMany(pick.map((uid) => `${LOG_NODE}/${uid}`));
          tree = Object.fromEntries(pick.map((uid, k) => [uid, got[k]]));
        }
        const rows = [];
        for (const [uid, lines2] of Object.entries(tree)) {
          if (!isUid(uid) || !obj(lines2)) continue;
          for (const [key, v] of Object.entries(lines2)) {
            if (!/^d\d+$/.test(key) || !obj(v) || v.t !== "done" || !num(v.at) || num(v.at) > t + REQ_AT_SKEW_MS) continue;
            const { t: _t, ...line } = v;
            const who = [reqs.tree[v.app], ...REQ_APPS.map((a) => reqs.tree[a])].map((x) => x && x[uid]), rec = obj(allow[uid]) || {};
            const name = [who[0] && who[0].name, rec.n, ...who.slice(1).map((q) => q && q.name)].map(cleanName).find(Boolean);
            const dev = [who[0] && who[0].dev, rec.d, ...who.slice(1).map((q) => q && q.dev)].find((d) => d && isDev(d));
            rows.push({ ...line, uid, ...name ? { name } : {}, ...dev ? { dev } : {} });
          }
        }
        rows.sort((x, y) => y.at - x.at);
        const months = /* @__PURE__ */ new Map();
        for (const r of rows) {
          const ym = new Date(num(r.at) + 9 * 36e5).toISOString().slice(0, 7);
          if (!months.has(ym)) months.set(ym, { ym, n: 0, rows: [] });
          const m = months.get(ym);
          m.n++;
          if (m.rows.length < REQ_LIST_MAX) m.rows.push(r);
        }
        return { ok: true, months: [...months.values()], ...cut ? { cut: true } : {} };
      }
      return { handle, admit, ask, msg, reqList, waitN, approve, past, rest, verifyOwner };
    }
    module2.exports = { hideTel, SEEN_EVERY_MS, OWNER_GOOGLE_EMAIL, NEED_GOOGLE_WHY, NOT_OWNER_GOOGLE_WHY, ownerGoogleWhy, NO_LOG_PER_UID, NO_LOG_TOTAL, REQ_AT_PAST_MS, REQ_AT_SKEW_MS, expOf, RATE_KEYS, REQ_LIST_MAX, READ_ALL_MAX, LOG_WAIT_MS, BUDGET_MS, makeAdmit: makeAdmit2, verifyIdToken: verifyIdToken2, passOk: passOk2, logNamesByDev, kstDay: kstDay2, makeCertCache: makeCertCache2, PROJECT, ALLOW_NODE: ALLOW_NODE2, REQ_NODE, SEED_NAMES, CONE_TTL_MS, RATE_PER_MIN };
  }
});

// guard.js
var require_guard = __commonJS({
  "guard.js"(exports2, module2) {
    "use strict";
    var crypto = require("crypto");
    function flatNoOverlap(obj) {
      const out2 = {};
      const keys = Object.keys(obj || {}).sort((a, b) => a.split("/").length - b.split("/").length);
      for (const k of keys) {
        const parts = k.split("/");
        let anc = null;
        for (let i = parts.length - 1; i > 0 && anc === null; i--) {
          const a = parts.slice(0, i).join("/");
          if (Object.prototype.hasOwnProperty.call(out2, a)) anc = a;
        }
        if (anc === null) {
          out2[k] = obj[k] && typeof obj[k] === "object" ? JSON.parse(JSON.stringify(obj[k])) : obj[k];
          continue;
        }
        if (out2[anc] === null || typeof out2[anc] !== "object") {
          if (out2[anc] === null) continue;
          out2[anc] = { was: out2[anc] };
        }
        const rest = k.slice(anc.length + 1).split("/");
        let o = out2[anc];
        for (const r of rest.slice(0, -1)) {
          if (!o[r] || typeof o[r] !== "object") o[r] = {};
          o = o[r];
        }
        if (obj[k] === null) delete o[rest[rest.length - 1]];
        else o[rest[rest.length - 1]] = obj[k];
      }
      return out2;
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
        const out2 = [];
        if (!g || !devId) return out2;
        if (g.devices && g.devices[devId]) out2.push({ base: "", e: g });
        for (const sec of ["admins", "locks"]) for (const [n, e] of Object.entries(g[sec] || {})) if (e && e.devices && e.devices[devId]) out2.push({ base: `${sec}/${n}`, e, name: n });
        return out2;
      }
      function tidyMoved(g, nid) {
        const out2 = {};
        if (!g || !nid) return out2;
        const scan = (base, e) => {
          for (const [k, r] of Object.entries(e && e.devices || {})) if (r && typeof r === "object" && r.needPw && r.movedTo === nid) out2[`${base ? base + "/" : ""}devices/${k}`] = null;
        };
        scan("", g);
        for (const sec of ["admins", "locks"]) for (const [n, e] of Object.entries(g[sec] || {})) scan(`${sec}/${n}`, e);
        return out2;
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
            const out2 = {};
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
              out2[real] = v;
            }
            const paths = Object.keys(out2);
            const allowed = actors.length || gOwner ? paths.every((p) => pathOk(p, actors, g, out2[p], gOwner)) : firstSetupOk(paths, g);
            if (!allowed) {
              const ownerOnly = (actors.length || b.gid) && paths.some((p) => !pathOk(p, actors, g, out2[p]) && pathOk(p, [], g, out2[p], true));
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
              if (m && out2[p]) {
                out2[`${m[1] || ""}pwAt`] = t;
                const sec = (m[1] || "").replace(/\/$/, "").split("/").filter(Boolean);
                const ent = sec.length === 2 ? ((g || {})[sec[0]] || {})[sec[1]] : g;
                const dk = `${m[1] || ""}devices/${devId}`;
                if (devId && !(dk in out2) && ent && ent.devices && ent.devices[devId]) {
                  if (typeof ent.devices[devId] === "object") out2[`${dk}/okAt`] = t;
                  else out2[dk] = { okAt: t, was: ent.devices[devId] };
                }
              }
              if (/(^|\/)devices\/[^/]+$/.test(p) && out2[p] && typeof out2[p] === "object") out2[p] = { ...out2[p], okAt: t };
            }
            await dbPatch2("admin_guard", flatNoOverlap({ ...mig, ...out2 }));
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
var { makeSpend, readBody, estimateU, actualU } = require_spend();
var { makeAdmit, makeCertCache, verifyIdToken, passOk, ALLOW_NODE } = require_admit();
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
var out = (...a) => fetch(...a);
var getCerts = makeCertCache(out);
var admitApi = makeAdmit({ access, fetch: out, getCerts });
var guard = require_guard().makeGuard({ dbGet, dbPatch, verifyOwner: admitApi.verifyOwner });
var VER = "2.4";
var ORIGINS = ["https://greenmarine26.github.io"];
var MODELS = { "claude-opus-5-5": [4, 20], "claude-sonnet-5-5": [2, 10], "claude-haiku-5-5": [0.1, 0.5, [0.5, 2.5]] };
var DAY_USD = Number(process.env.DAY_USD || 3);
var MONTH_USD = Number(process.env.MONTH_USD || 30);
var spend = makeSpend({ access, fetch: out, db: DB, dayUsd: DAY_USD, monthUsd: MONTH_USD });
var MAX_TOKENS = 8e3;
var GATE_MS = 4e3;
var COUNT_MS = 5e3;
var GEM_MODELS = ["gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-3.1-pro-preview", "gemini-3.8-flash-lite-tts"];
var GEM_PER_DAY = Number(process.env.GEM_PER_DAY || 2e3);
var gemCalls = 0;
var MAX_BODY = 12 * 1024 * 1024;
var day = "";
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
async function gate(req) {
  const t = Date.now();
  let timer;
  const look = async () => {
    const { uid } = await verifyIdToken(req.get("x-api-key"), getCerts, t);
    const read = () => admitApi.rest("GET", `${ALLOW_NODE}/${uid}`, { timeoutMs: 1800 });
    const rec = (await read().catch(read)).json;
    return ["tally", "cone", "somi"].some((a) => passOk(rec, a, t).ok) ? null : [403, "출입증이 없는 기기"];
  };
  try {
    return await Promise.race([look(), new Promise((_, no) => {
      timer = setTimeout(() => no(new Error("시간 초과")), GATE_MS);
    })]);
  } catch (e) {
    if (e && e.code === 401) return [401, "로그인 증표가 없거나 맞지 않음"];
    console.error("[gate] 출입증 확인 실패", e && (e.status || e.code || e.name) || "");
    return [403, "출입증을 확인할 수 없어 클로드를 부르지 않음"];
  } finally {
    clearTimeout(timer);
  }
}
functions.http("claude", async (req, res) => {
  const okOrigin = cors(req, res);
  if (req.method === "OPTIONS") return res.status(okOrigin ? 204 : 403).send("");
  if (req.method === "GET") return res.json({ ok: true, ver: VER });
  if (!okOrigin) return fail(res, 403, "허용되지 않은 출처");
  if (req.method !== "POST") return fail(res, 405, "POST 만");
  if ((req.path || "") === "/guard") return guard.handle(req, res);
  if ((req.path || "") === "/admit") return admitApi.handle(req, res);
  const gm = /^\/gemini\/([a-z0-9.\-]+):(generateContent|streamGenerateContent)$/.exec(req.path || "");
  if (gm) return gemini(req, res, gm[1], gm[2]);
  const no = await gate(req);
  if (no) return fail(res, ...no);
  const key = (process.env.CLAUDE_KEY || "").trim();
  if (!key) return fail(res, 403, "창구에 키가 없음");
  const b = req.body;
  if (!b || typeof b !== "object") return fail(res, 400, "본문 없음");
  if (JSON.stringify(b).length > MAX_BODY) return fail(res, 400, "본문이 너무 큼");
  if (!Object.hasOwn(MODELS, b.model)) return fail(res, 403, "허용되지 않은 모델 " + b.model);
  if (b.stream) return fail(res, 400, "흘려 받기 안 됨");
  if (b.tools && !(Array.isArray(b.tools) && b.tools.every((t) => t && t.name === "web_search" && t.type === "web_search_20250305" && Number.isInteger(t.max_uses) && t.max_uses >= 1 && t.max_uses <= 5))) return fail(res, 403, "허용되지 않은 도구");
  b.max_tokens = Math.min(Number(b.max_tokens) || 1024, MAX_TOKENS);
  const p = MODELS[b.model], shape = readBody(b);
  if (shape.why) return fail(res, 403, shape.why);
  const noRoom = (why) => fail(res, 403, why === "day" ? `오늘 창구 한도 ${DAY_USD}달러에 닿음 — 내일 다시` : why === "month" ? `이번 달 창구 한도 ${MONTH_USD}달러에 닿음 — 다음 달 다시` : "창구가 쓴 돈을 셀 수 없어 클로드를 부르지 않음");
  let counted;
  if (shape.docs) {
    const room = await spend.look(estimateU(p, b, shape, 0));
    if (!room.ok) return noRoom(room.why);
    counted = await countInput(b, key);
    if (counted === null) return fail(res, 400, "문서의 양을 셀 수 없어 클로드를 부르지 않음");
  }
  const held = await spend.reserve(estimateU(p, b, shape, counted));
  if (!held.ok) return noRoom(held.why);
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
  const refused = r.status >= 400 && !!j && j.type === "error";
  const used = refused ? 0 : r.ok ? actualU(p, j && j.usage) : null;
  if (used !== null) await spend.settle(held.hold, used);
  res.status(r.status).json(j || { type: "error", error: { type: "proxy_error", message: "HTTP " + r.status } });
});
async function countInput(b, key) {
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages/count_tokens", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: b.model, messages: b.messages, ...b.system === void 0 ? {} : { system: b.system } }),
      signal: AbortSignal.timeout(COUNT_MS)
    });
    const n = r.ok ? (await r.json()).input_tokens : null;
    if (Number.isSafeInteger(n) && n > 0) return n;
    console.error("[spend] 문서 토큰 세기 실패", r.status);
  } catch (e) {
    console.error("[spend] 문서 토큰 세기 실패", e && e.message);
  }
  return null;
}
async function gemini(req, res, model, act) {
  if (!GEM_MODELS.includes(model)) return fail(res, 403, "허용되지 않은 제미나이 모델 " + model);
  const key = (process.env.GEMINI_KEY || "").trim();
  if (!key) return fail(res, 403, "창구에 제미나이 키가 없음");
  const d = kstDay();
  if (d !== day) {
    day = d;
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
