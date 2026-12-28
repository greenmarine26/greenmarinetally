// 5.61 작업 단순화 2 연막검사 — 중단 한 번·호기 이동·해치 묶음·조회 칸·인계 이벤트가 코드에 제대로 걸렸는지 본다
require('./face_src.cjs');   // 가른 화면은 이어 붙여 읽는다
const fs = require('fs'); let bad = 0;
const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) bad++; };
const rd = (f) => fs.readFileSync(f, 'utf8');
const W = rd('src/components/WorkReportModal.jsx'), G = rd('src/components/GuidedWorkPanel.jsx'), S = rd('src/components/SearchPanel.jsx'), V = rd('src/pages/VoyagePage.jsx');
ok(/handlePause\(pauseTarget\.equip, pauseTarget\.mode, r\)/.test(W) && /pauseBusyRef\.current\) return/.test(W), '중단 사유 한 번에 보고 · 두 번 눌러도 한 번');
ok(!/setHatchPanels\w*\(/.test(W), '없앤 장수 상태를 부르는 곳이 남지 않았다');
ok(/kind === 'move' && cmTo && \(cmEquip === myEquip[\s\S]{0,400}setEquipNumber\(cmTo, \{ voyageKey/.test(W), '이동 보고 뒤 머리 호기 바뀜');
ok(/호기: \$\{equip\}\\n시간/.test(W), '외부 요인 중단 카톡에 호기');
ok(/data-dn-share="1"/.test(W) && /data-handover-open="1"/.test(W), '주야간 보내기 · 교대 인계 단추');
ok(/const ok = await handleConfirm\(\);\s*if \(!ok\) return;/.test(G), '확인이 된 뒤에만 해치 보고');
ok(/if \(loadNextD \|\| loadHoldHere\.n > 0\) return null;/.test(G), '실을 선적이 있으면 닫기를 묶지 않는다');
ok(/_selGrpRef\.current !== grp\) return;[\s\S]{0,220}setSelectedTier\('hold'\)/.test(G) && /30000\)/.test(G), '열면 홀드로 · 30초 안에 안 오면 거둔다');
ok(/data-gw-lookup="1"/.test(G) && /onOpenContainer\?\.\(c\)/.test(G), '작업 시작 끝 4자리 조회 — 상세만 연다');
ok(/addEventListener\('gm-handover-open'/.test(S) && /addEventListener\('gm-handover-open'/.test(V) && /relay: true/.test(V), '교대 인계 이벤트 — 다른 탭에서도');
console.log(bad ? `✗ ${bad}건 실패` : '✓ 전부 통과'); process.exit(bad ? 1 : 0);
