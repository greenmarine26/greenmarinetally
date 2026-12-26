// 연막검사 — 컨번호는 전체로 적고 전체로 부른다(5.34 · 검수사 2026-12-01 «표기는 전체를 다 보여줘야 합니다. 불러주는것은 다 불러줘야 합니다»).
import './face_src.cjs';   // 가른 화면은 이어 붙여 읽는다
import fs from 'fs';
globalThis.window = globalThis.window || { speechSynthesis: {} };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {} };
const v = await import('../src/voice.js');
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.log('  ✗', m); } };
ok(v.cnSpoken('MSKU7890910') === ' ⏸ 🔤M, S, K, U ⏸ 칠, 팔, 구 ⏸ 공, 구, 일, 공', '한 대 — 알파벳 네 자(영어 발화 표식), 세 자리, 네 자리');
ok(v.twinSpoken('MSKU7890910', 'TCLU2346789') === '앞 ⏸  ⏸ 🔤M, S, K, U ⏸ 칠, 팔, 구 ⏸ 공, 구, 일, 공 ⏸ 뒤 ⏸  ⏸ 🔤T, C, L, U ⏸ 이, 삼, 사 ⏸ 육, 칠, 팔, 구', '트윈 — 앞·뒤 둘 다 전체');
ok(v.cnSpoken('1173') === '일, 일, 칠, 삼', '열한 자가 아니면 한 자씩');
ok(v.spellCnInText('X-RAY 대상 — DWSU1231173 — 양하 후').includes('🔤D, W, S, U ⏸ 일, 이, 삼 ⏸ 일, 일, 칠, 삼'), '문장 속 컨번호도 묶음으로');
ok(v.spellCnInText('베이 12 · 20ft 181대') === '베이 12 · 20ft 181대', '컨번호가 아닌 글은 그대로');
ok(v.cnSpoken('__SLOT_38_02_84') === '번호 없는 자리', '자리표는 번호로 읽지 않는다');
ok(typeof v.speakDoneMany === 'function', '두 대 완료는 한 번에 이어 부른다(speakDoneMany)');
ok(v.CN_RATES.length === 4 && v.cnRate() === 1.2 && v.CN_RATES.every((r, i, a) => !i || a[i - 1][1] < r[1]) && v.CN_RATES[2][1] === 1.3, '부르는 속도 네 단계 — 기본 보통, 보통과 빠르게 사이 한 단계(5.35)');
{ const z = v._enPiece('🔤G, E, S, U'); ok(z.en && z.text === 'G, E, S, U', '알파벳 묶음은 영어 발화 — G 가 Z 로 바뀌지 않는다(5.35)'); ok(v.cnSpoken('TGHU1234567').includes('🔤T, G, H, U') && v.cnSpoken('ZCSU1234567').includes('🔤Z, C, S, U'), '표식 뒤는 원문 알파벳(5.35)'); const k = v._enPiece('이, 사, 공'); ok(!k.en && k.text === '이, 사, 공', '숫자 묶음은 한국어 그대로(5.35)'); }
{ //  묶음마다 발화가 나뉘는지 — speak 가 큐에 쌓는 발화를 잡는다
  const said = []; globalThis.SpeechSynthesisUtterance = function (t) { this.text = t; };
  globalThis.window.speechSynthesis = { speaking: false, speak: (u) => said.push(u.text), cancel() {}, getVoices: () => [] };
  v.speak('다음, ' + v.cnSpoken('DWSU2400750'), { rate: v.cnRate(), volume: 1 });
  ok(JSON.stringify(said) === JSON.stringify(['다음', 'D, W, S, U', '이, 사, 공', '공, 칠, 오, 공']), '«DWSU 240 0750» — 알파벳 네 자 · 세 자리 · 네 자리가 따로 발화된다 — ' + JSON.stringify(said));
  said.length = 0; v.speak('엑스레이 대상 2대', { volume: 1 }); ok(said.length === 1, '컨번호가 없는 말은 종전처럼 한 발화'); }
const R = (f) => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const V = R('voice.js'), G = R('components/GuidedWorkPanel.jsx');
ok((V.match(/spellCnInText\(/g) || []).length >= 3, 'speak·speakLong 이 문장 속 컨번호를 풀어 읽는다');
ok(/twinSpoken\(card\.main\.cn, card\.twin\.cn\)/.test(G) && /cnSpoken\(card\.main\.cn\)/.test(G), '작업 카드 호출 — 전체, 트윈은 앞·뒤');
ok(/if \(!card\.twin && queue\[1\] && queue\[1\]\.twin\) parts\.push\('다음부터는 트윈 작업입니다'\)/.test(G), '한 대 뒤에 트윈이 오면 한 번 알린다(5.34-01)');
{ const M = R('mir.js'); ok(!/\(트윈\)` : ''\}`\);/.test(M) && /다음부터는 트윈 작업입니다\./.test(M), '미르 다음 예정 — 줄마다 «(트윈)» 을 달지 않고 바뀔 때 한 번 말한다'); }
//  알림·경고·미르 답에 끝 네 자리 표기가 되살아나지 않게 — 남겨 둔 것(검색 대조 · l4 칸 · 좁은 그림 칸)만 허용
{ const bad2 = ['components/SlotLookupModal.jsx', 'components/BigResultCard.jsx', 'components/ContainerDetailModal.jsx', 'components/SearchPanel.jsx'].filter((f) => /setTimeout\(\(\) => speakDone\(/.test(R(f)));
  ok(bad2.length === 0, '완료를 0.9초 간격으로 따로 부르는 자리가 없다(뒤 컨이 앞 컨을 끊는다) — ' + bad2.join(' · ')); }
const ALLOW = /l4:|\.l4 = |includes\(|=== Q\b|=== d\b|=== q\b|=== m4|endsWith|sealPredictOf|const last4 =|const l4 = |Math\.random|allDigits|x\.seal\.slice\(-3\)|digits|have\.add|_full0|ent\.cn \? ent\.cn\.slice|_full\[1\]|const k = c\.l4|const l4 = \(c\) =>|const last4 = \(c\)|isBookingSlot\(c\) \? |📌\{String|text-3xs text-dim-400">\{String\(s\.cn\)|🏷\{String|\{c\.cn\.slice\(-4\)\}$/;
// 5.35 — 속도 단추는 베이모드 작은 카드·큰 틀·설정 창 세 곳에 있고 같은 값을 쓴다
{ const gw = fs.readFileSync(new URL('../src/components/GuidedWorkPanel.jsx', import.meta.url), 'utf8'); const ds = fs.readFileSync(new URL('../src/components/DisplaySettingsModal.jsx', import.meta.url), 'utf8');
  ok(/data-gw-rate="mini"/.test(gw) && /data-gw-voice="mini"/.test(gw), '베이모드 작은 카드에 소리·속도 단추(5.35)');
  ok(/\{forkEl\}\{P\.ex\}\{posPickEl\}\{voiceRateEl\}/.test(gw), '큰 틀 소리·속도 단추는 변경 단추 줄 바로 아래(5.35)');
  ok(/data-ds-cnrate=/.test(ds) && /setCnRateStep/.test(ds), '설정 창 «컨번호 속도»가 같은 저장값을 쓴다(5.35)');
  v.setCnRateStep(2); ok(v.cnRate() === 1.3, '조금 빠르게 1.3(5.35)'); v.setCnRateStep(0); ok(v.cnRate() === 1.0, '저장이 안 되는 곳에서도 고른 속도가 먹는다(5.35)'); v.setCnRateStep(1); }
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? (/data|sandbox/.test(e.name) ? [] : walk(d + '/' + e.name)) : (/\.jsx?$/.test(e.name) ? [d + '/' + e.name] : []));
const root = new URL('../src', import.meta.url).pathname; const bad = [];
for (const f of walk(root)) fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => { if (/slice\(-4\)/.test(l) && !ALLOW.test(l)) bad.push(f.replace(root + '/', '') + ':' + (i + 1)); });
ok(bad.length === 0, '끝 네 자리로 자르는 새 표기가 없다 — ' + bad.slice(0, 12).join(' · '));
console.log(fail ? `✗ 컨번호 전체 표기·호출 연막검사 ${fail}건 실패` : '✓ 컨번호 전체 표기·호출(5.34) 연막검사 통과');
process.exit(fail ? 1 : 0);
