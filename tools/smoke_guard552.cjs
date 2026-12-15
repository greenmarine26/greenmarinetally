// 5.52 연막 — 비밀번호 칸(admin_guard)은 DB 규칙으로 닫고 창구(/guard)만 읽고 쓴다. 앱 어디에도 admin_guard 를 DB 로 바로 읽고 쓰는 곳·해시 대조가 없어야 한다.
const fs = require('fs'); const path = require('path');
const root = process.argv[2] || path.join(__dirname, '..');
let bad = 0; const check = (n, ok, info) => { console.log((ok ? '  ✓ ' : '  ✗ ') + n + (ok ? '' : ' — ' + (info || ''))); if (!ok) bad++; };
const code = (s) => s.split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');
const walk = (d, out = []) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p, out); else if (/\.(js|jsx)$/.test(f)) out.push(p); } return out; };
const src = walk(path.join(root, 'src'));
const direct = src.filter((p) => /ref\(\s*db\s*,\s*[`'"]admin_guard/.test(code(fs.readFileSync(p, 'utf8'))));
check('src 어디에도 DB admin_guard 를 바로 읽고 쓰는 곳이 없다', direct.length === 0, direct.join(', '));
const fb = code(fs.readFileSync(path.join(root, 'src/firebase.js'), 'utf8'));
check('fbGetAdminGuard·fbUpdateAdminGuard·fbRemoveAdminDevice 가 창구로', /return await guardGet\(\)/.test(fb) && /return await guardPatch\(patch/.test(fb) && /guardPatch\(\{ \[`devices\//.test(fb));
check('백업은 DB 맨 위를 통째로 읽지 않는다(칸 이름은 창구에서)', !/get\(ref\(db, '\/'\)\)/.test(fb) && /guardRootKeys\(\)/.test(fb));
const ag = code(fs.readFileSync(path.join(root, 'src/adminGuard.js'), 'utf8'));
const vp = ag.slice(ag.indexOf('export async function verifyPasswordFor'), ag.indexOf('export function needsPasswordSetup'));
check('비밀번호 대조를 앱에서 하지 않는다(창구 guardVerify)', /guardVerify\(/.test(vp) && !/hashPassword\(/.test(vp));
const vr = ag.slice(ag.indexOf('export async function verifyRecoveryCode'));
check('복구 코드 대조도 창구(guardRecover)', /guardRecover\(/.test(vr.slice(0, 600)) && !/hashPassword\(/.test(vr.slice(0, 600)));
const ga = fs.readFileSync(path.join(root, 'src/guardApi.js'), 'utf8');
check('창구 주소는 CLAUDE_PROXY_URL 한 벌 + /guard', /import \{ CLAUDE_PROXY_URL \} from '\.\/(?:mir|proxyUrl)\.js'/.test(ga) && /\$\{CLAUDE_PROXY_URL\}\/guard/.test(ga));
check('창구 응답 시간 제한(멈춤 없음)', /AbortController/.test(ga) && /timeoutMs/.test(ga));
if (bad) { console.log(`✗ 5.52 비밀번호 창구 연막 ${bad}건 실패`); process.exit(1); }
console.log('✓ 5.52 비밀번호 창구 연막 통과');
