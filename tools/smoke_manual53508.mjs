// 5.35-08 사용 매뉴얼 원문 = 앱 사용법(검수사 2026-12-02 14:48·14:49) — 내부 말이 사용자에게 안 가고, 사용법·경고 줄은 남았는지
import { HELP_DATA, HELP_COURSE } from '../src/data/helpData.js';
import { HELP_DATA_CHIEF } from '../src/data/helpDataChief.js';
let fail = 0; const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) fail++; };
const lines = (o) => { const out = []; const w = (x) => { if (typeof x === 'string') out.push(x); else if (Array.isArray(x)) x.forEach(w); else if (x && typeof x === 'object') Object.values(x).forEach(w); }; w(o); return out; };
const all = [HELP_COURSE, HELP_DATA, HELP_DATA_CHIEF].flatMap(lines);
const ui = (l) => l.replace(/● 수집기[^»]*|수집기 끊김[^»]*|수집기 칩|수집기·검증|수집기 상태|수집기 잘 돌아\?|«수집기[^»]*»|「수집기[^」]*」|수집기에 명령만 냅니다|수집기가 답하면|수집기도 다시 자료를|마감함·수집기·자료/g, '');   // 화면에 실제로 찍히는 글(칩·확인창·보드 문구)은 화면과 같게 둔다
ok(!all.some((l) => /수집기/.test(ui(l))), '수집기 말 없음(화면 칩·미르 물음은 화면 글 그대로)');
ok(!all.some((l) => /클로드|Claude|카토스|CATOS|운영체계|제미나이/i.test(l)), '클로드·카토스·운영체계·제미나이 없음');
ok(!all.some((l) => /카톡 방|검수사방/.test(l)), '카톡 방 읽기 이야기 없음');
ok(!lines(HELP_DATA_CHIEF).some((l) => /AI 비용|교대 시각 터미널 기준/.test(l)) && !Object.values(HELP_DATA_CHIEF.usage).flat().some((b) => /관리앱|운영체계/.test(b.title || '')), '수석 권에 소유자 전용 관리앱·운영체계 블록 없음');
ok(HELP_DATA_CHIEF.usage.closing.some((b) => /📋 카톡/.test(b.title)), '수석 마감텔리 «📋 카톡» 붙여넣기는 그대로(14:49)');
const must = ['[🗑 삭제]', '캔슬 리스트', '카톡방에 이미 보낸 글은 회수할 수 없습니다', '시프팅 목록은 컨마다 양하 · 선적 · 실제 세 칸', '[🗑 사전 삭제]', '[▶ 시작 + 카톡 보고]'];
for (const m of must) ok(all.some((l) => l.includes(m)), `사용법·경고 줄 남음 — ${m}`);
console.log(fail ? `✗ ${fail}건 실패` : '✓ smoke_manual53508 통과'); process.exit(fail ? 1 : 0);
