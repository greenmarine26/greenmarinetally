// 5.49-05 연막 — 무료 제미나이 키로 사진 읽기가 죽지 않는지. 2.5-flash(새 사용자 거절)가 다시 들어오면 실패 · 엠티실은 정밀 모델 먼저, 429 면 기본 모델 + 자동 체크 끔.
const fs = require('fs'); const path = require('path');
const root = path.join(__dirname, '..');
let bad = 0;
function check(name, ok, info) { console.log((ok ? '✓ ' : '✗ ') + name + (ok ? '' : ' — ' + (info || ''))); if (!ok) bad++; }
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const gem = rd('src/gemini.js'), es = rd('src/esealPhoto.js'), km = rd('src/components/GeminiKeyModal.jsx'), mir = rd('src/mir.js');
check('사진 읽기 제미나이 모델 = gemini-3.5-flash-lite(5.53) · 바쁘면 3.5-flash', /const GEMINI_MODEL = 'gemini-3\.5-flash-lite';/.test(gem) && /const GEMINI_MODEL_FB = 'gemini-3\.5-flash';/.test(gem) && /res\.status === 429 \|\| res\.status === 503\) && model === GEMINI_MODEL/.test(gem));
const md = rd('src/components/EsealPhotoModal.jsx');
check('엠티실 판독은 정밀 모델 먼저(종전 그대로)', /export const ESEAL_MODEL = 'gemini-3\.1-pro-preview';/.test(es));
check('엠티실 정밀 모델이 429(무료 몫 없음)면 기본 모델로 다시 읽는다', /res\.status === 404 \|\| res\.status === 429/.test(es));
check('기본 모델로 읽었으면 자동 체크하지 않는다', /use: runs\.length >= 2 && !!r\.ok && !fb/.test(md));
check('키 시험 창 모델 = gemini-3.5-flash-lite', /models\/gemini-3\.5-flash-lite:generateContent/.test(km));
check('미르 대화 기본 모델 = gemini-3.5-flash-lite', /const DEFAULT_MODEL = 'gemini-3\.5-flash-lite';/.test(mir));
const code = (s) => s.split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n').replace(/\/\/[^\n'"`]*$/gm, '');
for (const [n, s] of [['gemini.js', gem], ['esealPhoto.js', es], ['GeminiKeyModal.jsx', km]]) {
  check(n + ' 코드에 gemini-2.5-flash 없음', !/'gemini-2\.5-flash'|gemini-2\.5-flash:/.test(code(s)));
}
if (bad) { console.log(`✗ 무료 모델 연막 ${bad}건 실패`); process.exit(1); }
console.log('✓ 무료 모델 연막 통과');
