// 5.61 마감 점검 연막검사 — 이상 없을 때 «이상 없음 — 마감 점검 끝» 카드·[카톡 보고] 한 단추 · 이상 있을 때 숨김·위로 올림이 코드에 걸렸는지 본다
const fs = require('fs');
let bad = 0; const ok = (c, m, x) => { console.log((c ? '✓ ' : '✗ ') + m + (c ? '' : '  ' + (x || ''))); if (!c) bad++; };
const C = fs.readFileSync('src/components/WorkClosingChecklist.jsx', 'utf8');
ok(/import \{ shareText \} from '\.\.\/kakaoShare\.js'/.test(C), '공유 함수는 kakaoShare.shareText 한 벌');
ok(/이상 없음 — 마감 점검 끝/.test(C), '카드 문구');
ok((C.match(/data-closing-share="1"/g) || []).length === 1, '[카톡 보고] 단추 한 자리');
ok(/data-closing-share="1"[\s\S]{0,200}min-h-\[48px\] py-3/.test(C), '단추 높이 48px 이상');
ok(/\{allClear \? \(\s*<>\s*\{\/\* 5\.61[^]*?data-closing-clear="1"/.test(C), '카드는 allClear 쪽에만(이상 있으면 안 보임)');
const elsePart = C.split(') : (')[1] || '';
ok(!/data-closing-clear|data-closing-share|마감 점검 끝/.test(elsePart.split('</div>\n\n        {/* 푸터')[0]), '이상 있는 쪽엔 카드·단추 없음');
ok(/const pending = items\.filter\(it => it\.count > 0 && !it\.info\);\s*const allClear = pending\.length === 0;/.test(C), '이상 판정(pending·allClear) 그대로');
ok(/_rank = \(it\) => \(it\.count > 0 && !it\.info \? 0/.test(C) && /sortedItems\.map\(it =>/.test(C), '이상 있는 항목을 위로');
ok(/shareText\(closingMsg, '마감 점검'\)/.test(C) && (C.match(/shareText\(/g) || []).length === 1, '공유는 한 번');
ok(/items\.map\(it => \(\(it\.count > 0 \|\| it\.infoCount > 0\) \? `ℹ /.test(C) && /`✅ \$\{it\.label\} 0대`/.test(C), '확인한 것 한 줄씩 · 알림은 이상 없음으로 적지 않는다');
ok(!/from '[^']*firebase[^']*'/.test(C) && !/\b(update|push|remove)\(ref\(|\bset\(ref\(|ref\(db/.test(C), 'DB 쓰기 없음(firebase 가져오기·ref 쓰기 없음)');
ok(/voyage\?\.info\?\.vsl/.test(C), '배 이름은 voyage.info');
ok(/onJump\?\.\(item\.jumpTo\);\s*onClose\?\.\(\);/.test(C), 'onJump·onClose 그대로');
console.log(bad ? `✗ ${bad}건 실패` : '✓ 전부 통과'); process.exit(bad ? 1 : 0);
