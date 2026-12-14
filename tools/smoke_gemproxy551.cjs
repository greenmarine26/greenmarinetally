// 5.51 연막 — 제미나이도 키 없이 대리 창구로. mir_config.geminiProxy=true · aiKey 없음이면 실소스 aiCall 이 창구 /gemini/<모델>:generateContent 로 키 머리 없이 가고,
//   개인 키(AI 검색 키 창)만 있으면 종전대로 구글로 바로 간다. 소스에 «?key=» 공용 키 호출이 없어야 한다(키 시험 창 GeminiKeyModal 의 개인 키 시험은 예외).
const fs = require('fs'); const path = require('path');
const OUT = process.argv[2]; const ROOT = process.argv[3] || process.cwd();
let bad = 0; const check = (n, ok, info) => { console.log((ok ? '  ✓ ' : '  ✗ ') + n + (ok ? '' : ' — ' + (info || ''))); if (!ok) bad++; };
let personal = '';
global.window = { addEventListener() {}, dispatchEvent() { return true; } };
global.localStorage = { getItem: (k) => (k === 'master_gemini_api_key_v1' ? personal : null), setItem() {}, removeItem() {} };
global.document = { addEventListener() {}, dispatchEvent() { return true; }, querySelector() { return null; }, documentElement: { style: {}, setAttribute() {} }, body: { style: {} } };
try { Object.defineProperty(global, 'navigator', { value: { userAgent: 'node', language: 'ko-KR' }, configurable: true }); } catch (e) { /* */ }
let cfg = { geminiProxy: true, model: 'gemini-3.5-flash-lite', enabled: true };
const hits = [];
const resp = (status, json) => ({ ok: status < 300, status, json: async () => json, text: async () => JSON.stringify(json) });
global.fetch = (url, opts = {}) => {
  const u = String(url);
  if (u.includes('/mir_config.json')) return Promise.resolve(resp(200, cfg));
  if (u.includes('/ai_call_log/') || u.includes('firebasedatabase')) return Promise.resolve(resp(200, {}));
  hits.push({ u, h: (opts && opts.headers) || {} });
  return Promise.resolve(resp(200, { candidates: [{ content: { parts: [{ text: 'ok' }] } }] }));
};
(async () => {
  const M = require(path.resolve(OUT));
  const c = await M.getMirConfig(true);
  check('창구 표식이면 공용 키 자리가 «proxy»', c.aiKey === 'proxy' && c.sharedKey === true, JSON.stringify({ k: c.aiKey, s: c.sharedKey }));
  check('resolveAiKey 도 «proxy»(키 없음 안내로 막히지 않음)', (await M.resolveAiKey()) === 'proxy');
  hits.length = 0;
  await M.aiCall('smoke', { contents: [] }, { model: 'gemini-3.5-flash' });
  const g = hits.find((x) => /gemini-3\.5-flash:generateContent/.test(x.u));
  check('aiCall 이 대리 창구 /gemini/ 로 간다', !!g && g.u === M.CLAUDE_PROXY_URL + '/gemini/gemini-3.5-flash:generateContent', g && g.u);
  check('창구로 갈 때 키 머리가 없다', !!g && !('x-goog-api-key' in g.h), g && JSON.stringify(g.h));
  check('구글 직접 호출이 없다', !hits.some((x) => /generativelanguage/.test(x.u)));
  cfg = { model: 'gemini-3.5-flash-lite', enabled: true }; personal = 'PERSONAL';
  await M.getMirConfig(true); hits.length = 0;
  await M.aiCall('smoke', { contents: [] }, { model: 'gemini-3.5-flash' });
  const d = hits.find((x) => /generativelanguage/.test(x.u));
  check('개인 키만 있으면 종전대로 구글로 바로(키 머리)', !!d && d.h['x-goog-api-key'] === 'PERSONAL', d && JSON.stringify(d));
  const e = M.gemEndpoint('gemini-3.1-pro-preview', 'proxy');
  check('정밀 모델도 창구 주소', e.url.endsWith('/gemini/gemini-3.1-pro-preview:generateContent'));
  const code = (s) => s.split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
  const walk = (d, out = []) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p, out); else if (/\.(js|jsx)$/.test(f)) out.push(p); } return out; };
  const direct = walk(path.join(ROOT, 'src')).filter((p) => !/GeminiKeyModal\.jsx$/.test(p)).filter((p) => /generativelanguage\.googleapis\.com[^'"`]*:generateContent/.test(code(fs.readFileSync(p, 'utf8'))));
  check('src 의 구글 직접 주소는 gemEndpoint 한 벌뿐(키 시험 창 빼고)', direct.length === 0, direct.join(', '));
  if (bad) { console.log(`✗ 5.51 제미나이 대리 창구 연막 ${bad}건 실패`); process.exit(1); }
  console.log('✓ 5.51 제미나이 대리 창구 연막 통과');
})().catch((e) => { console.log('✗ 연막 오류', e && e.stack); process.exit(1); });
