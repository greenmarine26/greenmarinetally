// 대리 창구의 클로드 돈 셈(창구 2.1) — 하루·한 달 쓴 돈을 DB 한 칸(db_req/ai_spend)에 적어 창구가 다시 떠도·여럿이 떠 있어도 이어지게 한다(검수사 2026-12-25 «전에도 3불씩 해놨는데 하룻밤사이 다 도둑 맞았습니다»).
//   칸의 꼴 — { day:'2026-12-26', month:'2026-12', dayU, monthU, dayN, monthN, at } · U 는 100만분의 1달러(정수) · N 은 부른 수 · 날과 달은 한국 시각. 규칙(db_req)이 닫혀 있어 서비스 계정만 읽고 쓴다.
//   본문 — 앱이 쓰는 꼴만 통과한다(readBody). PDF 는 풀지 않는다 — 문서가 든 부름은 앤트로픽 토큰 세기(index.js countInput)로 센 값을 쓴다.
//   차례 — (문서면 look → 세기) → reserve(예상 비용을 먼저 잡음) → 클로드 → settle(실제 값으로 고침). 쓰기는 모두 «읽은 그대로일 때만»(ETag · if-match PUT · 412 면 다시 읽음).
//   닫힌 쪽 — 못 읽음·못 적음·ETag 없음·깨진 값·시간 넘김이면 reserve 는 ok:false. 적혔는지 모르는 쓰기는 다시 하지 않는다(두 번 돌려주면 셈이 실제보다 작아진다). 그때 남는 것은 늘 «더 쓴 것으로 봄» 쪽이다.
'use strict';

const NODE = 'db_req/ai_spend';
const RESERVE_MS = 5000;   // 잡기를 기다리는 끝 — 넘으면 부르지 않는다(앱의 기다림 25초 안)
const SETTLE_MS = 3000;    // 고치기를 기다리는 끝 — 넘으면 잡은 값을 둔 채 답을 보낸다
const STEP_MS = 2000;      // 그 안의 읽기·쓰기·토큰 하나
const READ_TRIES = 2;      // 읽기는 다시 해도 셈이 바뀌지 않아 한 번 더

// ── 돈 셈(순수 함수) — p = 100만 토큰당 [입력, 출력, 긴 글일 때의 [입력, 출력]] 달러 · 돌려줌 = 100만분의 1달러 ──
const LONG_TOK = 100000;                // 한 부름의 입력 전체(캐시 읽기·쓰기 포함)가 이보다 많으면 긴 글 값(하이쿠 5.5)
const rateOf = (p, tokens) => (p[2] && tokens > LONG_TOK ? p[2] : p);
const SEARCH_U = 10000;                 // 웹 검색 한 번 0.01달러
const FIXED_TOK = 2000;                 // 도구 안내 글 등 본문에 안 보이는 입력
const IMAGE_TOK = 5000;                 // 사진 한 장 — 문서(build-with-claude/vision)의 한 장 상한이 고해상도 모델 4,784 · 그 밖 1,568 이다. 장마다 따로 줄여 세므로 장수가 많아도 장수 × 이 값을 넘지 않는다
const COUNT_ROOM = 1.1;                 // 토큰 세기는 «어림»이라 적혀 있어 1할을 더 잡는다
const SEARCH_TOK = 20000;               // 검색 한 번이 입력에 얹는 글(실측 2026-10-19 입력 16,505)

/** 응답의 usage → 실제 비용. 알 수 없으면 null */
function actualU(p, u) {
  if (!u || typeof u !== 'object') return null;
  const s = u.server_tool_use || {}, c = u.cache_creation || {};
  const must = [u.input_tokens, u.output_tokens];
  const more = [u.cache_creation_input_tokens, u.cache_read_input_tokens, s.web_search_requests, c.ephemeral_1h_input_tokens].map((v) => (v === undefined || v === null ? 0 : v));
  if (![...must, ...more].every((v) => typeof v === 'number' && Number.isFinite(v) && v >= 0)) return null;
  const [made, read, searches, hour] = more;
  const [i, o] = rateOf(p, must[0] + made + read);
  return Math.ceil((must[0] + made * 1.25 + hour * 0.75 + read * 0.1) * i + must[1] * o + searches * SEARCH_U);   // 한 시간 캐시 쓰기는 2배
}
const BODY_KEYS = ['model', 'max_tokens', 'messages', 'system', 'thinking', 'tools'];   // 앱이 보내는 맨 위 칸 전부(mir.js _claude·_claudeSearch · gemini.js claudeVisionRequest) — 새 칸을 쓰려면 여기와 연막을 같이 고친다
const MEDIA = { image: /^image\/(jpeg|png|gif|webp)$/, document: /^application\/pdf$/ };
/**
 * 본문을 살핀다 → { why } 안 되는 까닭 · { docs, images, bytes, cached } 문서 수·사진 장수·나머지 글의 UTF-8 바이트.
 * 글에서 빼는 것은 messages 바로 아래 사진·문서 덩이의 base64 data 뿐이다. 그 밖에 사진처럼 꾸민 글은 모두 바이트로 센다.
 */
function readBody(b) {
  const odd = Object.keys(b).find((k) => !BODY_KEYS.includes(k));
  if (odd !== undefined) return { why: '허용되지 않은 칸 ' + odd.slice(0, 40) };
  if (!Array.isArray(b.messages)) return { why: '허용되지 않은 꼴(messages)' };
  const n = { image: 0, document: 0 }, media = new Set();
  for (const m of b.messages) {
    if (m && typeof m.content === 'string') continue;
    if (!m || !Array.isArray(m.content)) return { why: '허용되지 않은 꼴(content)' };
    for (const c of m.content) {
      const t = c && c.type;
      if (t === 'text') continue;
      if (t !== 'image' && t !== 'document') return { why: '허용되지 않은 덩이 ' + String(t).slice(0, 40) };
      const v = c.source;
      if (!v || v.type !== 'base64' || typeof v.data !== 'string' || !MEDIA[t].test(v.media_type)) return { why: '사진·문서는 base64 로만' };
      n[t]++; media.add(v);
    }
  }
  if (n.document && b.tools && b.tools.length) return { why: '문서와 검색은 함께 못 부름' };   // 토큰 세기가 서버 도구를 받지 않는다
  const text = JSON.stringify(b, (k, v) => (media.has(v) ? { ...v, data: '' } : v));
  return { docs: n.document, images: n.image, bytes: Buffer.byteLength(text), cached: text.includes('"cache_control"') };
}
/**
 * 부르기 전의 넉넉한 예상 — 글은 UTF-8 한 바이트를 한 토큰으로(토큰은 한 바이트보다 작을 수 없다), 사진은 장수, 출력은 max_tokens 전부, 검색은 횟수.
 * counted 가 있으면(문서가 든 부름) 입력은 앤트로픽이 센 값으로 — 사진과 글이 그 안에 들어 있다.
 */
function estimateU(p, b, shape, counted) {
  const searches = (b.tools || []).reduce((s, t) => s + t.max_uses, 0);   // 꼴은 index.js 가 먼저 본다(max_uses 1~5 정수)
  const once = ((counted === undefined ? shape.bytes + shape.images * IMAGE_TOK : counted * COUNT_ROOM) + FIXED_TOK) * (shape.cached ? 2 : 1);
  const input = once * (searches + 1) + SEARCH_TOK * searches * (searches + 1) / 2;   // 검색마다 앞의 글을 다시 읽는다
  const [i, o] = rateOf(p, input);
  return Math.ceil(input * i + Math.max(0, Number(b.max_tokens) || 0) * o + searches * SEARCH_U);
}

// ── 셈 칸 ──
const kstDay = (ms) => new Date(ms + 9 * 3600e3).toISOString().slice(0, 10);
const count = (v) => Number.isSafeInteger(v) && v >= 0;
/** 읽은 값 → 지금 날·달의 칸. 빈 칸(null)은 0 부터, 꼴이 깨졌으면 던진다. 시계가 조금 늦은 창구가 새 날을 어제로 되돌리지 않게 칸의 날이 하루까지 앞서면 칸의 날을 쓴다 */
function cellNow(v, t) {
  const today = kstDay(t);
  if (v === null) return { day: today, month: today.slice(0, 7), dayU: 0, monthU: 0, dayN: 0, monthN: 0, at: t };
  const ok = typeof v === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(v.day) && v.month === String(v.day).slice(0, 7) && v.day <= kstDay(t + 86400e3) && [v.dayU, v.monthU, v.dayN, v.monthN].every(count) && v.dayU <= v.monthU;
  if (!ok) throw new Error('셈 칸이 깨짐');
  const day = v.day > today ? v.day : today, month = day.slice(0, 7);
  return { day, month, dayU: v.day === day ? v.dayU : 0, monthU: v.month === month ? v.monthU : 0, dayN: v.day === day ? v.dayN : 0, monthN: v.month === month ? v.monthN : 0, at: t };
}

/** 셈 만들기 — dep: { access, fetch, db, dayUsd, monthUsd } */
function makeSpend(dep) {
  const within = (p, ms) => { let timer; return Promise.race([p, new Promise((_, no) => { timer = setTimeout(() => no(new Error('시간 초과')), ms); })]).finally(() => clearTimeout(timer)); };
  const pause = (k) => new Promise((ok) => setTimeout(ok, Math.random() * Math.min(200, 20 * k)));   // 412 가 겹칠 때 서로 비키기
  function rest(method, headers, body) {
    const run = async () => {
      const r = await dep.fetch(`${dep.db}/${NODE}.json?access_token=${await dep.access()}`, { method, headers: { ...headers, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(STEP_MS) });
      if (!r.ok) throw Object.assign(new Error(`셈 ${method} 실패 ${r.status}`), { status: r.status });
      return { json: await r.json(), etag: r.headers.get('etag') || '' };
    };
    return within(run(), STEP_MS);
  }

  //  한 인스턴스 안의 일은 줄을 세워 한 번에 모아 적는다 — 동시에 여럿이 와도 저희끼리 412 를 내지 않는다
  let queue = [], busy = false;
  /** change(cell) → { cell(바뀐 칸 · 안 바꾸면 없음), out }. 적힌 뒤에 out 으로 끝난다. ms 를 넘으면 던진다 */
  function commit(change, ms) {
    const op = { change, over: false };
    const done = new Promise((ok, no) => { op.ok = ok; op.no = no; });
    queue.push(op);
    if (!busy) { busy = true; pump(); }
    return within(done, ms).finally(() => { op.over = true; });
  }
  async function pump() {
    let ops = [], misses = 0, clash = 0;
    for (;;) {
      ops = [...ops, ...queue].filter((o) => !o.over); queue = [];
      if (!ops.length) { busy = false; return; }   // 같은 걸음에서 내린다 — 틈에 온 일이 줄에 갇히지 않게
      const stop = (e) => { for (const o of ops) { o.over = true; o.no(e); } ops = []; misses = clash = 0; };
      let got, cell;
      try {
        got = await rest('GET', { 'X-Firebase-ETag': 'true' });
        if (!got.etag) throw new Error('셈 칸의 ETag 가 없음');
      } catch (e) { if (++misses >= READ_TRIES) stop(e); continue; }
      ops = ops.filter((o) => !o.over);
      let wrote = false;
      const outs = [];
      try {
        cell = cellNow(got.json, Date.now());
        for (const o of ops) { const r = o.change(cell); if (r.cell) { cell = r.cell; wrote = true; } outs.push(r.out); }
      } catch (e) { stop(e); continue; }
      if (wrote) {
        try { await rest('PUT', { 'if-match': got.etag }, cell); } catch (e) {
          if (e.status === 412) await pause(++clash); else stop(e);   // 412 만 «안 적힘»이 확실하다
          continue;
        }
      }
      ops.forEach((o, i) => { o.over = true; o.ok(outs[i]); });
      ops = []; misses = clash = 0;
    }
  }

  const over = (c, u) => (!(c.dayU + u <= dep.dayUsd * 1e6) ? 'day' : !(c.monthU + u <= dep.monthUsd * 1e6) ? 'month' : '');   // 상한이 숫자가 아니어도 닫힌다
  /** 예상 비용(u) 잡기 → { ok:true, hold } · { ok:false, why:'day'|'month'|'db' } */
  const reserve = (u) => ask(u, true);
  /** 잡지 않고 u 만큼 남았는지만 본다(읽기 한 번) */
  const look = (u) => ask(u, false);
  async function ask(u, take) {
    try {
      return await commit((c) => {
        const why = over(c, u);
        if (why) return { out: { ok: false, why } };
        if (!take) return { out: { ok: true } };
        return { cell: { ...c, dayU: c.dayU + u, monthU: c.monthU + u, dayN: c.dayN + 1, monthN: c.monthN + 1 }, out: { ok: true, hold: { day: c.day, month: c.month, u } } };
      }, RESERVE_MS);
    } catch (e) { console.error('[spend] 셈을 잡지 못함', e && e.message); return { ok: false, why: 'db' }; }
  }
  /** 잡은 것(hold)을 실제 값(u)으로 — 던지지 않는다. 날·달이 넘어갔으면 그 날·달 몫은 건드리지 않는다 */
  async function settle(hold, u) {
    const d = u - hold.u;
    if (!d) return true;
    try {
      return await commit((c) => {
        const sameDay = c.day === hold.day, sameMonth = c.month === hold.month;
        if (!sameMonth) return { out: true };
        return { cell: { ...c, dayU: sameDay ? Math.max(0, c.dayU + d) : c.dayU, monthU: Math.max(0, c.monthU + d) }, out: true };
      }, SETTLE_MS);
    } catch (e) { console.error('[spend] 셈을 고치지 못함(잡은 값이 남음)', e && e.message); return false; }
  }
  return { reserve, look, settle };
}
module.exports = { makeSpend, readBody, estimateU, actualU, cellNow };
