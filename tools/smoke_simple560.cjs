// 5.60 작업 단순화 연막검사 — 양하 완료 물음의 [양하 완료하고 N호기 선적 시작] · 양하 홀드 끝 [⚓ 이 홀드 바로 선적] 이 코드에 제대로 걸렸는지 본다
const { yearNote } = require('./verGe.cjs');   // 판 번호 견주기 한 벌
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
const fs = require('fs');
let bad = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : '  ' + (x || ''))); if (!c) bad++; };
const W = fs.readFileSync('src/components/WorkReportModal.jsx', 'utf8');
const G = fs.readFileSync('src/components/GuidedWorkPanel.jsx', 'utf8');
const T = fs.readFileSync('src/guideGoto.js', 'utf8');
const U = fs.readFileSync('src/utils.js', 'utf8');
const H = fs.readFileSync('src/data/helpData.js', 'utf8');
ok(/const \[doneNext, setDoneNext\] = useState\(null\)/.test(W), '① 양하 완료 물음 상태');
ok(/modeArg === 'discharge' && hasLoadingWork && !\(lw && \(lw\.status === 'running' \|\| lw\.status === 'paused'\)\)/.test(W), '① 선적 자료가 있고 그 호기 선적이 진행·중단 중이 아닐 때만 묻는다');
ok(/await doneCore\(c\.equip, (?:c\.mode \|\| )?'discharge'\)[\s\S]{0,400}await startCore\(c\.equip, 'loading'\)/.test(W), '① 완료 기록 뒤 선적 시작 기록');
ok(/\[m1, m2\]\.filter\(\(x\) => x\)\.join\('\\n\\n'\)[\s\S]{0,80}shareText\(msg, '검수 보고'\)/.test(W), '① 카톡 한 번(두 글 묶음)');
ok(/data-done-next-start="1"/.test(W) && /data-done-next-only="1"/.test(W) && /data-done-next-cancel="1"/.test(W), '① 세 단추(완료하고 시작 · 완료만 · 취소)');
ok(/setSwitchCtx\(null\); setDoneNext\(null\);/.test(W) && /v === 'doneNext'[^?\n]{0,40}\? 'main'/.test(W), '① 다시 열면 묵은 물음을 지운다');
ok(/const asked = await handleDone\(manualEquip, manualMode\);[\s\S]{0,80}if \(asked !== 'asked'\) setView\('main'\)/.test(W), '① 수동 보고 완료도 물음 화면을 둔다');
ok(/mirGotoRequest \}|mirGotoTouch, mirGotoRequest \}/.test(G), '② GuidedWorkPanel 이 mirGotoRequest 를 쓴다');
ok(/c\._mode === 'loading' && _isWork\(c\) && !c\._comp[\s\S]{0,120}parseInt\(c\.tier, 10\) < 80\)? && groupCenterOf\(c\.bay\) === selectedGroup/.test(G) && /const loadHoldHere = useMemo\(\(\) => loadingHereOf\(true\)/.test(G), '② 같은 묶음 선적 홀드 미완료만 센다');
ok(/const loadNextD = useMemo\(\(\) => \{\s*if \((?:compact|\(compact && !w2\)) \|\| ownPause \|\| modeFinished \|\| mode !== 'discharge'/.test(G), '② 바로 선적 물음 — 기존 방식·중단 아님·양하만');
ok(/holdD\.length > 0 && holdD\.every\(\(c\) => c\._comp\)/.test(G), '② 이 묶음 홀드 평택 양하가 전부 끝났을 때');
ok(/\) : loadNextD \? \(/.test(G) && /data-hold-load-next="1"/.test(G), '② 닫기 물음 대신 선적 물음 화면');
ok(/if \(loadNextD && !card\) return 'holdLoadD'/.test(G) && /holdLoadD: '/.test(G), '② 음성도 선적 물음');
ok(/if \(loadPlaced\.some\(here\)\) return false;/.test(G), '② 선적이 있는 홀드는 닫기를 묻지 않는다(shouldAskHatchClose ② 그대로)');
ok(/mirGotoRequest\(\{ voyageKey, mode: 'loading', bay: loadHoldHere\.bay, quiet: true \}\)/.test(G), '② 선적 모드·그 베이로 옮긴다');
ok((G.match(/data-load-hold-here="1"/g) || []).length === 1, '② 단추 한 자리');
ok(/doneNextLock\.current = true/.test(W), '① 두 번 눌러도 한 번만');
ok(/\(g\.local \|\| g\.quiet\) \? '' : '미르가 '/.test(G), '② 사람이 누른 단추는 «미르가» 라 말하지 않는다');
ok(/act\.quiet \? \{ quiet: true \}/.test(T), '② guideGoto 가 quiet 를 넘긴다');
ok(/APP_VERSION = 'TallyOne 5\.60'/.test(U), '판 5.60');
const note = (U.match(/export const APP_NOTE = '([^']*)'/) || [])[1] || '';
ok((/^(?:(?:\[관리\] 5\.\d\d(-\d\d)?|5\.68|5\.69|5\.70|5\.71|5\.72|5\.74) |5\.84(?:-\d\d)? |5\.85(?:-\d\d)? )/.test(note) || yearNote(note)) && note.length < 120 && !/['|&]/.test(note), 'APP_NOTE 표지·길이·sed 글자', note);
ok(/5\.60~ \*\*양하 완료하고 바로 선적 시작\*\*/.test(H) && /5\.60~ \*\*양하 홀드가 끝난 그 자리에서 바로 선적\*\*/.test(H), '매뉴얼 두 줄');
console.log(bad ? `✗ ${bad}건 실패` : '✓ 전부 통과'); process.exit(bad ? 1 : 0);
