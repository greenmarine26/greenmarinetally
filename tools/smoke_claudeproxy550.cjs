// 5.50 연막 — 클로드는 키 없이 대리 창구로만 부른다. 소스·번들 어디에도 api.anthropic.com 직접 호출·클로드 열쇠가 없어야 하고(x-api-key 는 로그인 증표 자리 — claudePass.js 한 곳), mir_config.claudeProxy 표식으로만 켠다.
const fs = require('fs'); const path = require('path');
const root = process.argv[2] || path.join(__dirname, '..');
let bad = 0;
const check = (n, ok, info) => { console.log((ok ? '  ✓ ' : '  ✗ ') + n + (ok ? '' : ' — ' + (info || ''))); if (!ok) bad++; };
const code = (s) => s.split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
const walk = (d, out = []) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); const st = fs.statSync(p); if (st.isDirectory()) walk(p, out); else if (/\.(js|jsx|mjs)$/.test(f)) out.push(p); } return out; };
const src = walk(path.join(root, 'src'));
const rel = (p) => path.relative(root, p).split(path.sep).join('/');
//  클로드 부름의 x-api-key 는 이제 «열쇠» 가 아니라 이 기기의 로그인 증표를 싣는 머리글이다(창구 2.2). 열쇠가 앱에 없다는 뜻은 셋으로 지킨다 — 직접 주소 없음 · 머리글 이름은 claudePass.js 한 곳 · 앱 산출물 어디에도 sk-ant- 없음.
const direct = src.filter((p) => /api\.anthropic\.com/.test(code(fs.readFileSync(p, 'utf8'))));
check('src 어디에도 클로드 직접 호출(api.anthropic.com)이 없다', direct.length === 0, direct.map(rel).join(', '));
const named = src.filter((p) => /x-api-key/.test(code(fs.readFileSync(p, 'utf8')))).map(rel);
check('x-api-key 머리글은 src/claudePass.js 한 곳뿐이다(로그인 증표 자리)', named.join() === 'src/claudePass.js', named.join(', ') || '없음');
const every = (d, out = []) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) every(p, out); else out.push(p); } return out; };
const shipped = [...every(path.join(root, 'src')), ...every(path.join(root, 'assets')), ...['public/mir-core.js', 'mir-core.js'].map((f) => path.join(root, f)).filter((p) => fs.existsSync(p))];
const keyed = shipped.filter((p) => /sk-ant-/.test(fs.readFileSync(p, 'utf8')));
check('src·mir-core·assets 에 클로드 열쇠(sk-ant-)가 없다', keyed.length === 0, keyed.map(rel).join(', '));
const mir = fs.readFileSync(path.join(root, 'src/mir.js'), 'utf8');
check('대리 창구 주소 한 벌(CLAUDE_PROXY_URL — 5.56부터 proxyUrl.js 한 곳 · mir.js 는 다시 내보내기만)', /export const CLAUDE_PROXY_URL = 'https:\/\/claude-proxy-[0-9]+\.asia-northeast3\.run\.app'/.test(fs.readFileSync(path.join(root, 'src/proxyUrl.js'), 'utf8')) && /export \{ CLAUDE_PROXY_URL \} from '\.\/proxyUrl\.js'/.test(mir) && !/export const CLAUDE_PROXY_URL/.test(mir));
check('클로드는 mir_config.claudeProxy 표식으로만 켠다(DB 키를 읽지 않는다)', /claudeKey: j\.claudeProxy === true \? 'proxy' : ''/.test(mir) && !/String\(j\.claudeKey/.test(mir));
check('사진 읽기도 대리 창구로', /fetch\(CLAUDE_PROXY_URL/.test(fs.readFileSync(path.join(root, 'src/gemini.js'), 'utf8')));
for (const f of ['public/mir-core.js', 'public/cone.html']) {
  const p = path.join(root, f); if (!fs.existsSync(p)) continue;
  check(f + ' 에 클로드 직접 호출이 없다', !/api\.anthropic\.com/.test(fs.readFileSync(p, 'utf8')));
}
if (bad) { console.log(`✗ 5.50 대리 창구 연막 ${bad}건 실패`); process.exit(1); }
console.log('✓ 5.50 대리 창구 연막 통과');
