// 4.63 관리앱 화면 실제 렌더 연막검사 — 소유자는 메뉴 전부, 비소유자는 «소유자 전용» 안내만(위험 구역·패널 없음)
//   5.43 — «기타»는 타일(위험 구역 없앰), «활동»은 세 칸, «비용»은 큰 숫자 카드로 바뀌어 그 모습을 센다. 5.55 — 아래 탭 줄에 «인원 관리»(5.63 부터 창이 아니라 탭 화면), «기타»에 «AI 검색 키» 타일이 더해졌다.
//   5.42 — 첫 화면이 «출입»이 되고 있던 메뉴는 아래 탭 «활동·비용·기타»로 자리를 옮겼다. 탭을 눌러 가며 교대 시각·활동 로그·AI 비용·인원 관리·위험 구역이 하나도 빠지지 않았는지 본다.
const fs = require('fs');
const bundle = process.argv[3];
(async () => {
  let bad = 0, n = 0;
  const ok = (c, m) => { n++; if (!c) bad++; console.log(`  ${c ? 'PASS' : 'FAIL'} ${m}`); };
  if (!bundle) { console.log('  FAIL 번들 경로가 없다'); process.exit(1); }
  const { JSDOM } = require('jsdom');
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/' });
  const errs = [];
  dom.window.addEventListener('error', (e) => errs.push(e.message));
  const ce = console.error; console.error = (...a) => { const s = a.map(String).join(' '); if (/Error/.test(s)) errs.push(s.split('\n')[0].slice(0, 200)); };
  dom.window.alert = () => {};
  try { dom.window.eval(fs.readFileSync(bundle, 'utf8')); } catch (e) { errs.push('THROW: ' + e.message); }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const doc = dom.window.document;
  const txt = () => doc.body.textContent || '';
  const click = (re) => { const b = [...doc.querySelectorAll('button')].find((x) => re.test((x.textContent || '').trim())); if (!b) return false; b.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true })); return true; };
  dom.window.__renderOwner({ inspector: '김성일' }); await wait(500);
  const tab = async (name) => { const ok2 = click(new RegExp('^' + name + '$')); await wait(400); return ok2; };
  const tabs = [...doc.querySelectorAll('[data-owner-tabbtn]')].map((b) => b.textContent).join(' · ');
  let t = txt();
  ok(/관리앱/.test(t) && doc.querySelector('[data-owner-gate]') && /사용 요청 0건/.test(t) && /사용자 \d+명/.test(t) && /검수앱 사람/.test(t) && /콘앱 기기/.test(t) && !/퇴사자/.test(t) && /급할 때 — 요청 없이 직접 열기/.test(t), '소유자(김성일) — 관리앱 첫 화면은 «출입»([검수앱 사람 | 콘앱 기기] · 사용 요청 · 사용자 · 급할 때) · 5.63 퇴사자는 여기 없다');
  ok(tabs === '출입 · 인원 관리 · 활동 · 비용 · 기타', '소유자 — 아래 탭 줄 «출입 · 인원 관리 · 활동 · 비용 · 기타»(5.55)');
  ok((await tab('기타')) && doc.querySelector('[data-owner-menu]') && !doc.querySelector('[data-danger-zone]'), '소유자 — «기타» 탭에 소유자 메뉴가 그려지고 위험 구역은 없다(5.43)');
  t = txt();
  ok(/교대 시각/.test(t) && /인원 추가/.test(t) && /비밀번호/.test(t) && /신뢰 기기/.test(t) && /퇴사자/.test(t) && /백업/.test(t) && /AI 검색 키/.test(t) && !/모든 작업 보고 삭제/.test(t) && !/인원 관리/.test(doc.querySelector('[data-owner-menu]').textContent), '소유자 — «기타» 탭에 타일 일곱(교대 시각·인원 추가·비밀번호·신뢰 기기·퇴사자·백업·AI 검색 키) · 모든 작업 보고 삭제 없음');
  for (const k of ['shift', 'add', 'pw', 'dev', 'ret', 'bak', 'key']) { const b = doc.querySelector(`[data-etc-tile="${k}"]`); b.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true })); await wait(250); const keyBox = k === 'key' && [...doc.querySelectorAll('.fixed')].find((x) => x.querySelector('input') && /Gemini/.test(x.textContent)); const opened = k === 'key' ? !!keyBox : !!doc.querySelector('[data-owner-sheet], [data-etc-shift]'); const cl = k === 'key' ? (keyBox && keyBox.querySelector('button')) : doc.querySelector('[data-owner-sheet-close]'); if (cl) cl.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true })); await wait(150); ok(opened, `소유자 — 타일 «${k}»를 누르면 판이 열리고 던지지 않는다`); }
  ok((await tab('활동')) && /누가 썼나/.test(txt()) && /몇 시에 쓰나/.test(txt()) && /선박별 인원/.test(txt()), '소유자 — «활동» 탭에 누가 썼나·몇 시에 쓰나·선박별 인원이 뜬다');
  ok((await tab('비용')) && /클로드 AI/.test(txt()) && /Firebase 받은 양/.test(txt()) && /설명 보기/.test(txt()), '소유자 — «비용» 탭에 클로드 AI 카드·Firebase 받은 양·[설명 보기]가 뜬다');
  ok((await tab('출입')) && !!doc.querySelector('[data-owner-gate]'), '소유자 — «출입» 탭으로 돌아온다');
  click(/검수앱/); click(/수석앱/);
  ok(dom.window.__home === 1 && dom.window.__chief === 1, '소유자 — 검수앱·수석앱 단추가 부름을 한 번씩 낸다');
  await tab('인원 관리'); t = txt();
  ok(!!doc.querySelector('[data-owner-pane="staff"] [data-staff-row]') && !doc.querySelector('[data-owner-gate]') && !doc.querySelector('.fixed.inset-0') && /쓰는 사람 \d+/.test(t) && /막힌 사람 \d+/.test(t) && !/퇴사자/.test(t), '소유자 — [인원 관리]를 누르면 다른 탭처럼 화면이 바뀐다(팝업 창 없음 · 쓰는 사람·막힌 사람 두 칸 · 퇴사자 없음 — 5.63)');
  dom.window.__renderOwner({ inspector: '이현규' }); await wait(500);
  t = txt();
  ok(/소유자 전용/.test(t) && !doc.querySelector('[data-owner-menu]') && !doc.querySelector('[data-danger-zone]') && !doc.querySelector('[data-owner-gate]') && !doc.querySelector('[data-owner-tabs]') && !/모든 작업 보고 삭제|누가 썼나|클로드 AI|사용 요청|사용자 \d+명/.test(t), '비소유자(이현규) — «소유자 전용» 안내만, 메뉴·위험 구역·패널이 없다');
  ok(errs.length === 0, '렌더 중 오류 0건' + (errs.length ? ' | ' + errs.slice(0, 3).join(' | ') : ''));
  console.error = ce;
  console.log(bad ? `✗ 4.63 관리앱 렌더 연막검사 — 통과 ${n - bad} · 실패 ${bad}` : `✓ 4.63 관리앱 렌더 연막검사 — 통과 ${n}`);
  process.exit(bad ? 1 : 0);
})();
