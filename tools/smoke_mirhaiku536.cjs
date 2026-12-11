// 5.36 연막검사 — 미르 번역은 하이쿠 먼저·막히면 기본 모델로 올림·기록 줄 모델 단가 (가짜 fetch 로 translateQuestion 을 실제로 돌린다)
const path = require('path');
const ROOT = process.argv[2] || process.cwd();
let fail = 0;
const ok = (c, m, d) => { console.log((c ? '  ✓ ' : '  ✗ ') + m + (c ? '' : ' — ' + (d || ''))); if (!c) fail++; };
(async () => {
  globalThis.localStorage = { getItem: () => '', setItem() {} };
  const calls = []; let script = [];
  globalThis.fetch = async (url, opt) => {
    if (String(url).includes('claude-proxy')) {   // 5.50: 대리 창구
      const b = JSON.parse(opt.body); calls.push(b.model);
      const s = script.shift() || {};
      if (s.status) return { ok: false, status: s.status, json: async () => ({ error: { message: 'x' } }), text: async () => '' };
      return { ok: true, status: 200, json: async () => ({ content: [{ type: 'text', text: s.text }], usage: { input_tokens: 100, output_tokens: 10 } }), text: async () => '' };
    }
    return { ok: true, status: 200, json: async () => null, text: async () => 'null' };
  };
  const m = await import(path.join(ROOT, 'src/mir.js'));
  const cfg = { claudeKey: 'k', claudeModel: 'claude-opus-5-5', aiKey: '', claudeDailyUsd: 3 };
  const good = '{"canonical":"리퍼 몇 대","window":"대수","confidence":0.9}';
  const run = async (s) => { calls.length = 0; script = s; const r = await m.translateQuestion('냉동 몇개', {}, cfg); return { r, calls: [...calls] }; };
  let x = await run([{ text: good }]);
  ok(x.calls.join() === 'claude-haiku-5-5' && x.r.canonical === '리퍼 몇 대', '번역은 하이쿠 한 번', x.calls.join());
  x = await run([{ text: '{"canonical":"","window":"","confidence":0.2}' }, { text: good }]);
  ok(x.calls.join() === 'claude-haiku-5-5,claude-opus-5-5' && x.r.lower && x.r.lower.model === 'claude-haiku-5-5', '창구를 못 고르면 오퍼스로 올림·하이쿠 호출도 남김', x.calls.join());
  x = await run([{ text: '{"canonical":"","window":"잡담","confidence":0.9}' }]);
  ok(x.calls.join() === 'claude-haiku-5-5', '잡담은 올리지 않음', x.calls.join());
  x = await run([{ status: 404 }, { text: good }]);
  ok(x.calls.join() === 'claude-haiku-5-5,claude-opus-5-5' && x.r.canonical === '리퍼 몇 대', '하이쿠 404 면 기본 모델로 다시(클로드를 끄지 않음)', x.calls.join());
  x = await run([{ text: '' }, { text: good }]);
  ok(x.calls.join() === 'claude-haiku-5-5,claude-opus-5-5' && x.r.canonical === '리퍼 몇 대', '하이쿠 빈 답이면 같은 모델 반복 없이 기본 모델로', x.calls.join());
  x = await run([{ text: '{"canonical":"","window":"","confidence":0.1}' }, { text: '음' }]);
  ok(x.calls.join() === 'claude-haiku-5-5,claude-opus-5-5' && x.r.lower, '올려 부른 답이 깨져도 오퍼스를 또 부르지 않고 기록은 남김', x.calls.join());
  const c = await import(path.join(ROOT, 'src/aiCost.js'));
  const agg = c.aggregateAiCost([{ day: '261203', mml: { a: { kind: 'translate', prov: 'claude', model: 'claude-haiku-5-5', tokIn: 1000000, tokOut: 0, at: Date.now() } }, acl: {}, mws: {} }], { chatModel: 'claude-opus-5-5' });
  const usd = agg.total.usd;
  ok(Math.abs(usd - c.AI_PRICE['claude-haiku-5-5'][0]) < 1e-9, '기록 줄 모델(하이쿠) 단가로 셈', String(usd));
  console.log(fail ? `\n✗ ${fail}건 실패` : '\n✓ 5.36 미르 번역 하이쿠 연막검사 전부 통과');
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.log('✗ 연막검사 오류', e && e.stack); process.exit(1); });
