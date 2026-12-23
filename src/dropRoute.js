// 자료 센터 «등록 한 칸» — 한꺼번에 놓은 파일을 EDI·리스트·X-RAY 세 갈래로 나누는 순수 함수 (TallyOne 4.34)
//  분류의 한 벌은 mailboxFs.suggestTarget(파일 이름 추천)이다 — 새 분류기를 또 만들지 않는다. 사진(jpg·png)만 이름으로 안 읽혀 리스트 칸으로 보낸다.
//  5.65 — 이름으로 못 가린 .txt 는 내용 첫머리를 읽어 가른다. 판정은 수집기 자동 등록과 같은 autoRegApi.classifyTallyFile 한 벌이다.
//    검수사 2026-12-23 «여기로 읽으면 못읽고 EDI로 읽으니 읽혔습니다» — 선사가 «XUD2649E（2.2）.txt» 처럼 이름에 EDI 글자 없이 보낸 파일.
import { suggestTarget, isNoise } from './mailboxFs.js';
import { classifyTallyFile } from './autoRegApi.js';

const RE_PHOTO = /\.(jpe?g|png|heic|webp)$/i;

const HEAD_BYTES = 512;        // 첫머리만 읽는다 — 판정은 맨 앞 몇 글자로 끝난다
const READ_MS = 10000;         // 읽기가 멈춘 파일 하나(받아지지 않은 드라이브 파일 등)가 나머지를 붙잡지 않게
const GO_CELL = '아래 EDI·세관 리스트·X-RAY 칸에서 직접 올려 주세요';
//  classifyTallyFile 이 TXT 에 내는 답 가운데 EDI·ASC 칸이 읽는 것(ifcsum = RZOR 매니페스트 — 그 칸의 parseBAPLIE 가 읽는다)
const EDI_KINDS = new Set(['edi', 'asc', 'ifcsum']);

//  «00:15 해치 오픈» 같은 메모도 classifyTallyFile 은 «00:» 만 보고 edi 라 한다(수집기와 같이 써서 그쪽은 그대로 둔다). EDI 칸은 컨이 0대여도 보관된 원문을 덮으니, 여기서는 BAPLIE·IFCSUM 이 뒤따를 때만 보낸다.
const isTimeMemo = (head) => /^\s*00:(?!BAPLIE|IFCSUM)/i.test(head);

async function readHead(f) {
  let tm = null;
  const late = new Promise((_, rej) => { tm = setTimeout(() => rej(new Error('읽기 시간 초과')), READ_MS); });
  try { return await Promise.race([f.slice(0, HEAD_BYTES).text(), late]); } finally { clearTimeout(tm); }
}

/** files: File[] · mode: 'discharge'|'loading' → { edi, list, xray, skipped:[{name, why}] } (원본 File 객체 그대로 · 놓은 차례 그대로). 읽기에 실패한 파일은 건너뛴 줄에 적고 나머지는 그대로 나눈다 */
export async function splitDroppedFiles(files, mode) {
  const out = { edi: [], list: [], xray: [], skipped: [] };
  const rows = await Promise.all(Array.from(files || []).map(async (f) => {
    const name = String((f && f.name) || '');
    let t = suggestTarget(name);
    if (!t && RE_PHOTO.test(name)) t = 'list';
    if (!t && /\.txt$/i.test(name) && !isNoise(name)) {
      try { const head = await readHead(f); if (EDI_KINDS.has(classifyTallyFile(name, head)) && !isTimeMemo(head)) t = 'edi'; }
      catch (e) {
        console.warn('[한꺼번에 놓기] 파일 첫머리를 읽지 못했습니다:', name, e);
        return { f, name, why: `파일을 읽지 못했습니다(${String((e && e.message) || e)}) — ${GO_CELL}` };
      }
    }
    return { f, name, t };
  }));
  for (const { f, name, t, why } of rows) {
    if (why) { out.skipped.push({ name, why }); continue; }
    if (!t) { out.skipped.push({ name, why: `종류를 읽지 못했습니다 — ${GO_CELL}` }); continue; }
    if (t === 'xray' && mode !== 'discharge') { out.skipped.push({ name, why: 'X-RAY 목록은 양하에만 올립니다' }); continue; }
    out[t].push(f);
  }
  return out;
}

/** 나눈 결과를 사람이 읽을 한 줄들로 */
export function describeSplit(sp) {
  const rows = [];
  if (sp.edi.length) rows.push(`EDI 칸 ${sp.edi.length}개 — ${sp.edi.map((f) => f.name).join(', ')}`);
  if (sp.list.length) rows.push(`세관·선사 리스트 칸 ${sp.list.length}개 — ${sp.list.map((f) => f.name).join(', ')}`);
  if (sp.xray.length) rows.push(`X-RAY 칸 ${sp.xray.length}개 — ${sp.xray.map((f) => f.name).join(', ')}`);
  sp.skipped.forEach((s) => rows.push(`건너뜀 ${s.name} — ${s.why}`));
  return rows;
}
