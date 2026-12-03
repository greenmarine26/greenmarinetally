// 엠티 실 보고서 (M3.5.5)
// 사용자 요청 형식:
//   상단: 선박이름 / 항차수 / 선적일자
//   항목: 순번 / 컨번호 / 규격 / E / 엠티실번호 (verify는 +틀린실+리씰)
//
// M4.9b: "엠티 수정 리포트" 별도 추가 - 수정 이력(eseal_history)이 있는 컨테이너만 출력
//        TNJP 같은 verify 선박에서 입력은 단순화하고, 수정 발생 시 별도 보고서로 추적
// V9.57(I14): 죽은 export 정리 — 외부 참조는 generateEmptySealReport 하나뿐(전수 grep 확인).
//   loadSheetJSStyled·buildSealReportSheet는 내부 사용만 남기고 export 제거,
//   generateEmptySealEditReport·EmptySealReportButton(참조 0)은 삭제. React/lucide/loadSheetJS 임포트도 함께 정리.
import { isoToLabel, isTermOtL, looksLikeIsoType } from '../utils.js';   // 4.25-02: 엠티실 칸 거름은 utils 한 벌(검수리스트 실번호 칸과 같은 판정)
import { ymdKST } from '../meToday.js';   // 4.88: 화면·인쇄·파일 이름 날짜는 KST 한 벌

// V7.42: 셀 스타일(음영·테두리·볼드)을 지원하는 SheetJS 호환 라이브러리 로더.
//   기존 loadSheetJS(xlsx@0.18.5)는 스타일 미지원 → 보고서 출력 전용으로 xlsx-js-style 사용.
//   파서 등 다른 코드는 기존 로더 그대로 (영향 없음).
async function loadSheetJSStyled() {
  if (window.XLSXS) return window.XLSXS;
  await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.min.js';
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
  window.XLSXS = window.XLSX;  // xlsx-js-style도 window.XLSX로 노출 — 별도 키에 보관
  return window.XLSXS;
}

// 날짜를 안전하게 표기 — 파싱 실패 시 "Invalid Date" 대신 원문 또는 오늘 날짜
function fmtDateSafe(v) {   // 5.35-10: 한 줄 머리에 맞게 2026-12-03 꼴(KST) — 종전 «2026. 12. 3.»
  if (!v) return ymdKST();
  const d = new Date(v);
  if (isNaN(d.getTime())) return String(v);
  return ymdKST(d.getTime());
}

// V7.43: 엠티실 칸 ISO 타입 오염 제거 (사용자 확정 — 선사마다 규격 표기가 달라
//   22GP/45GP 같은 ISO형 표기가 엠티실번호 칸으로 들어오는 케이스). 4.25-02 부터 utils.looksLikeIsoType 한 벌(검수리스트 실번호 칸과 같이 쓴다).
// 규격 표기: 라벨 + (선사 원표기) 병기 — 예: 20DC(22GP). 같으면 라벨만.
function sizeLabelWithRaw(iso) {
  const label = isoToLabel(iso) || iso || '-';
  const raw = String(iso || '').toUpperCase();
  return (raw && raw !== label) ? `${label}(${raw})` : label;
}

// 정렬: 20ft 먼저 → 40ft → 기타, 각 규격 안에서 컨번호순 (사용자 확정)
//  ★ 5.35-10 (검수사 2026-12-03 «여기 보면 소계가 너무 많습니다» · «규격(사이즈) 컨테이너 넘버 순으로») — 종전엔 길이(20·40)만 묶고 컨번호로 줄을 세워
//    40HC·40RH 가 컨번호 따라 섞였고, 소계는 규격 라벨이 바뀔 때마다 찍혀 ATPR 2654W 121대에 «40HC 소계 3대 · 40RH 소계 17대 · 40HC 소계 2대 …» 11줄이 나왔다.
//    이제 길이 → 규격 라벨(소계를 묶는 _size 와 같은 isoToLabel 값) → 컨번호. 규격마다 소계 한 줄.
//    길이 순위는 소계를 묶는 라벨에서 읽는다(재감사 5.35-10 — sizeLenKnown 은 SKHU 6xx 22G1 을 40 으로 보고 라벨은 20DC 라 «20DC 소계» 가 두 번 갈렸다).
//    라벨이 길이로 시작하지 않으면(iso 없음 «-» 등) 맨 뒤 한 묶음 — 같은 라벨은 늘 붙어 소계가 한 번만 찍힌다.
function sortBySizeThenCn(list) {
  const lab = (c) => String(isoToLabel(c.iso) || c.iso || '-');
  const rank = (c) => { const k = lab(c).slice(0, 2); return k === '20' ? 0 : k === '40' ? 1 : k === '45' ? 2 : 3; };
  return [...list].sort((a, b) => rank(a) - rank(b) || lab(a).localeCompare(lab(b)) || String(a.cn || '').localeCompare(String(b.cn || '')));
}

// 공용 스타일 (xlsx-js-style 형식)
const _B = { style: 'thin', color: { rgb: 'FF9CA3AF' } };
const STY = {
  title: { font: { bold: true, sz: 16 }, alignment: { horizontal: 'center', vertical: 'center' } },
  metaLine: { font: { bold: true, sz: 11 }, alignment: { horizontal: 'center', vertical: 'center' } },
  head: { font: { bold: true, sz: 10, color: { rgb: 'FFFFFFFF' } },
    fill: { fgColor: { rgb: 'FF334155' } },
    alignment: { horizontal: 'center', vertical: 'center' },
    border: { top: _B, bottom: _B, left: _B, right: _B } },
  cell: { font: { sz: 10 }, alignment: { horizontal: 'center', vertical: 'center' },
    border: { top: _B, bottom: _B, left: _B, right: _B } },
  cellL: { font: { sz: 10 }, alignment: { horizontal: 'center', vertical: 'center' },
    border: { top: _B, bottom: _B, left: _B, right: _B } },
  band: { font: { sz: 10 }, alignment: { horizontal: 'center', vertical: 'center' },
    fill: { fgColor: { rgb: 'FFF1F5F9' } },
    border: { top: _B, bottom: _B, left: _B, right: _B } },
  bandL: { font: { sz: 10 }, alignment: { horizontal: 'center', vertical: 'center' },
    fill: { fgColor: { rgb: 'FFF1F5F9' } },
    border: { top: _B, bottom: _B, left: _B, right: _B } },
  subtotal: { font: { bold: true, sz: 10, color: { rgb: 'FF1D4ED8' } },
    fill: { fgColor: { rgb: 'FFDBEAFE' } },
    alignment: { horizontal: 'center', vertical: 'center' },
    border: { top: _B, bottom: _B, left: _B, right: _B } },
  total: { font: { bold: true, sz: 11 },
    fill: { fgColor: { rgb: 'FFFEF3C7' } },
    alignment: { horizontal: 'center', vertical: 'center' },
    border: { top: _B, bottom: _B, left: _B, right: _B } },
};

// 표 한 장을 스타일 입혀 시트로 — 규격 바뀔 때 소계 행, 마지막 합계 행, 줄무늬(밴딩)
//  5.35-10 (검수사 2026-12-03 «위부분도 제목밑 항목들을 한줄로 정리해서 보기 좋게 만들어 주세요. 검수모드 제외하고») — 종전 다섯 줄(선박·항차·선적일자·총 대수·검수 모드)을
//    제목 밑 한 줄(metaLine — 표 전체 폭 가운데)로. 검수 모드 줄은 뺐다. 반환 시트의 칸 이름 줄은 1부터 세어 4번째 줄(SEAL_REPORT_HEAD_ROW).
const SEAL_REPORT_HEAD_ROW = 4;
function buildSealReportSheet(XLSX, { title, metaLine, cols, rows, leftCols = [1] }) {
  const aoa = [];
  aoa.push([title]);
  aoa.push([metaLine]);
  aoa.push([]);
  const headRowIdx = aoa.length;
  if (headRowIdx + 1 !== SEAL_REPORT_HEAD_ROW) throw new Error(`엠티실 보고서 칸 이름 줄이 ${headRowIdx + 1}행 — 인쇄 제목 행(${SEAL_REPORT_HEAD_ROW})과 다릅니다`);   // 5.35-10: 머리 줄 수를 바꾸면 여기서 멈춘다
  aoa.push(cols);
  const styleMap = [];  // [{r, c, s}]
  // 제목·메타 스타일
  styleMap.push({ r: 0, c: 0, s: STY.title });
  styleMap.push({ r: 1, c: 0, s: STY.metaLine });
  for (let c = 0; c < cols.length; c++) styleMap.push({ r: headRowIdx, c, s: STY.head });

  let prevSize = null, sizeCount = 0, band = false;
  const flushSubtotal = () => {
    if (prevSize == null) return;
    const r = aoa.length;
    aoa.push([`${prevSize} 소계: ${sizeCount}대`]);
    for (let c = 0; c < cols.length; c++) styleMap.push({ r, c, s: STY.subtotal });
  };
  for (const row of rows) {
    const size = row._size;
    if (size !== prevSize) {
      flushSubtotal();
      prevSize = size; sizeCount = 0; band = false;
    }
    sizeCount++;
    const r = aoa.length;
    aoa.push(row.cells);
    for (let c = 0; c < cols.length; c++) {
      const left = leftCols.includes(c);
      styleMap.push({ r, c, s: band ? (left ? STY.bandL : STY.band) : (left ? STY.cellL : STY.cell) });
    }
    band = !band;
  }
  flushSubtotal();
  const totalR = aoa.length;
  aoa.push([`총 ${rows.length}대`]);
  for (let c = 0; c < cols.length; c++) styleMap.push({ r: totalR, c, s: STY.total });

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  // 스타일 적용
  for (const { r, c, s } of styleMap) {
    const addr = XLSX.utils.encode_cell({ r, c });
    if (!ws[addr]) ws[addr] = { t: 's', v: '' };
    ws[addr].s = s;
  }
  // 병합: 제목 전체폭 + 소계/합계 행 전체폭
  const merges = [{ s: { r: 0, c: 0 }, e: { r: 0, c: cols.length - 1 } }];
  merges.push({ s: { r: 1, c: 0 }, e: { r: 1, c: cols.length - 1 } });
  for (let r = headRowIdx + 1; r < aoa.length; r++) {
    const first = aoa[r][0];
    if (typeof first === 'string' && (first.includes('소계') || first.startsWith('총 '))) {
      merges.push({ s: { r, c: 0 }, e: { r, c: cols.length - 1 } });
    }
  }
  ws['!merges'] = merges;
  ws['!rows'] = [{ hpt: 28 }, { hpt: 20 }, { hpt: 6 }];
  return ws;
}

export async function generateEmptySealReport({ voyage, sealTargets, sealMode }) {
  const XLSX = await loadSheetJSStyled();

  const vsl = voyage?.info?.vsl || '-';
  const voy = voyage?.info?.voy_l || voyage?.info?.voy || '-';
  const etd = fmtDateSafe(voyage?.info?.etd);

  // V7.42: 20ft 먼저 → 40ft, 규격 안에서 컨번호순 (사용자 확정 정렬)
  const targets = sortBySizeThenCn(sealTargets || []);
  const isVerify = sealMode === 'verify';

  const cols = ['순번', '컨번호', '규격', 'E', '엠티실번호', '검수자', '시각', '선적위치'];
  // V7.43: 시각 압축 표기 (06/10 09:12) — 인쇄 한 장 폭 확보
  const fmtTimeShort = (ts) => {
    if (!ts) return '';
    const d = new Date(ts);
    if (isNaN(d.getTime())) return String(ts);
    const p = (n) => String(n).padStart(2, '0');
    return `${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  };
  // V7.43: 선적위치(베이/열/단) — 놓친 컨테이너를 자리로 바로 찾기 (사용자 확정)
  const posOf = (c) => {
    const pp = (v) => String(v ?? '').padStart(2, '0');
    return (c.bay || c.row || c.tier) ? `${pp(c.bay)}/${pp(c.row)}/${pp(c.tier)}` : '';
  };
  const rows = targets.map((c, i) => {
    // V7.43: 엠티실 칸의 ISO형 오염값(22GP/45GP 등)은 실번호가 아니므로 제거
    const eseal = looksLikeIsoType(c.eseal) ? '' : (c.eseal || '');
    return {
      _size: isoToLabel(c.iso) || c.iso || '-',   // 소계 그룹은 순수 라벨 기준
      cells: [
        i + 1,
        c.cn || '(현장 부여)',
        sizeLabelWithRaw(c.iso),                  // 표기는 병기 — 20DC(22GP)
        'E',
        eseal,                                    // V7.43: 입력 있으면 표시, 없으면 빈칸 (수기 기입 공간)
        c.eseal_by || '',
        fmtTimeShort(c.eseal_at),
        posOf(c),
      ],
    };
  });

  const ws = buildSealReportSheet(XLSX, {
    title: `엠티 실 ${isVerify ? '표기' : '부착'} 보고서`,
    metaLine: `선박  ${vsl}      항차  ${voy}      선적일자  ${etd}      총  ${targets.length}대`,
    cols, rows, leftCols: [1, 4, 5],
  });
  ws['!cols'] = [
    { wch: 5 }, { wch: 14 }, { wch: 12 }, { wch: 4 }, { wch: 14 },
    { wch: 9 }, { wch: 12 }, { wch: 9 },
  ];

  const wb = XLSX.utils.book_new();
  const SHEET1 = '엠티실 보고서';
  XLSX.utils.book_append_sheet(wb, ws, SHEET1);
  //  5.35-10: 둘째 쪽부터도 칸 이름 줄(순번·컨번호·…)이 맨 위에 다시 찍히게(인쇄 제목 행). 칸 이름 줄 = 제목·한 줄 머리·빈 줄 다음
  const headRow = SEAL_REPORT_HEAD_ROW;   // 1부터 센 행 번호
  wb.Workbook = { Names: [{ Name: '_xlnm.Print_Titles', Sheet: 0, Ref: `'${SHEET1}'!$${headRow}:$${headRow}` }] };
  //  5.35-10 (검수사 2026-12-03 «한쪽은 실체결자 시각 위치가 나오는 양식이고 한쪽은 체결 리스트가 같이 들어가게») — 둘째 시트에 «공컨테이너 씰체결 작업 리스트»(항차 화면 인쇄본·같은 양식 엑셀과 한 벌).
  //    실은 첫 시트와 같은 값(ISO형 오염값은 뺀다). POD 는 대상 컨에서 가장 많은 양하항(항차 화면 sheetArgs 와 같은 셈).
  const { esealSheetPages } = await import('../esealSheet.js');
  const pods = {}; for (const c of targets) { const pd = String(c.pod || '').toUpperCase(); if (pd) pods[pd] = (pods[pd] || 0) + 1; }
  const sheet2 = buildEsealSheetWs(XLSX, esealSheetPages, {
    vsl: String(voyage?.info?.vslFull || vsl).toUpperCase(), voy, pod: Object.entries(pods).sort((x, y) => y[1] - x[1]).map(([pd]) => pd)[0] || '', date: etd,
    rows: targets.map((c) => ({ cn: c.cn, iso: c.iso, seal: looksLikeIsoType(c.eseal) ? '' : (c.eseal || '') })),
  });
  XLSX.utils.book_append_sheet(wb, sheet2.ws, '공컨테이너 실체결 리스트');

  const filename = `엠티실_${vsl.replace(/\s+/g, '')}_${voy}_${ymdKST()}.xlsx`;   // 4.88: 한국(KST) 날짜 — UTC 로 자르면 KST 00:00~08:59 에 어제 날짜가 찍혔다
  //  5.35-10: 인쇄하면 PDF 처럼 — 세로 A4 · 표를 종이 가운데 · 가로 한 쪽(열이 넓으면 배율을 낮춤). 라이브러리가 pageSetup 을 안 써서 xlsxPrintSetup 한 벌로 넣는다.
  const { applyXlsxPrintSetup, downloadXlsxBytes } = await import('../xlsxPrintSetup.js');
  downloadXlsxBytes(applyXlsxPrintSetup(XLSX, XLSX.write(wb, { bookType: 'xlsx', type: 'array' }), [
    { orientation: 'portrait', paper: 9, margin: 0.3, centered: true, scale: 100, fitWidth: true },
    { orientation: 'portrait', paper: 9, margin: 0.3, centered: true, scale: 100, fitWidth: true, breaks: sheet2.breaks },
  ]), filename);
  return { filename, rowCount: targets.length };
}
/* V9.57(I14): 이하 generateEmptySealEditReport·EmptySealReportButton 삭제 — 참조 0 (전수 grep 확인).
   수정 리포트 기능이 다시 필요하면 git 이력(V9.56 이전)에서 복원. */

/* ★ TallyOne 3.60-01 (검수사 2026-09-24 «엠티실 리스트는 아까 수기로 기록한 양식처럼 만들어서 엑셀파일도 받을수 있게») —
   «공컨테이너 씰체결 작업 리스트» 를 종이 양식 그대로 엑셀로. 장 나눔·순서·Size 표기는 src/esealSheet.js esealSheetPages 한 벌(인쇄본과 같은 것).
   ★ 5.35-10 (검수사 2026-12-03 «엠티실 리스트 엑셀 파일을 규격(사이즈) 컨테이너 넘버 순으로 중앙정렬으로 pdf처럼 양식 출력되게 … 지금 엑셀 양식은 수석에 의해 지적 당했습니다») —
     종전엔 장마다 시트를 따로 만들고 인쇄 설정이 없어, ATPR 2654W 선적 엠티 318대가 A4 8쪽(장마다 끝 세 줄이 다음 쪽)으로 찍히고 표가 종이 왼쪽에 붙었다.
     이제 인쇄본(PDF)처럼 한 시트에 100대(두 단 × 50줄)씩 한 쪽 — 쪽마다 머리(제목·M/V·Voy·POL·POD·Date)와 «부착 n / m대» 를 다시 적고 100대마다 쪽을 나눈다.
     세로 A4 · 표를 종이 가운데(printOptions) · 모든 칸 가운데 정렬(가로·세로) · 가운데 두 단 사이 굵은 선. 인쇄 설정은 xlsxPrintSetup 한 벌(라이브러리가 pageSetup 을 안 쓴다).
     읽기만 한다. 잔여 실은 넘기면 따로 시트(항차 화면은 넘기지 않는다 — 검수사 2026-09-24 «엠티실에서 잔여실은 표기 안합니다»). */
const ESEAL_PAGE_ROWS = 55;   // 한 쪽 = 제목 1 + 머리 2 + 칸 이름 1 + 50줄 + 대수 1
//  5.35-10: 씰체결 작업 리스트 시트 한 벌 — 항차 화면 «📥 같은 양식 엑셀» 과 수석 «엠티실 보고서» 둘째 시트가 같은 것을 쓴다.
//    검수사 2026-12-03 «엑셀 파일이 이런 형식이 되게 해주세요 한쪽은 실체결자 시각 위치가 나오는 양식이고 한쪽은 체결 리스트가 같이 들어가게».
//    돌려주는 것 { ws, breaks } — breaks 는 쪽 나눔 행 번호(1부터). 대상이 없으면 throw.
function buildEsealSheetWs(XLSX, esealSheetPages, { vsl = '', voy = '', pol = 'KRPTK', pod = '', date = '', rows = [] }) {
  const F = (o = {}) => ({ name: '맑은 고딕', sz: 10, ...o });
  const MID = { horizontal: 'center', vertical: 'center' };
  const bd = (l = _B) => ({ top: _B, bottom: _B, left: l, right: _B });
  const THICK = { style: 'medium', color: { rgb: 'FF000000' } };
  const T = { font: F({ bold: true, sz: 15, underline: true }), alignment: MID };
  const ML = { font: F({ bold: true }), alignment: { horizontal: 'left', vertical: 'center' } };
  const MC = { font: F({ bold: true }), alignment: MID };
  const MR = { font: F({ bold: true }), alignment: { horizontal: 'right', vertical: 'center' } };
  //  표 칸은 9pt — 맑은 고딕 9pt 의 기본 줄 높이가 13.5pt 라 50줄이 A4 한 쪽에 들어가면서 글자 아래가 잘리지 않는다(10pt 는 기본 15pt). 인쇄본은 9.5pt·4.5mm.
  const H = { font: F({ sz: 9 }), fill: { fgColor: { rgb: 'FFDDDDDD' } }, alignment: MID, border: bd() };
  const C = { font: F({ sz: 9 }), alignment: MID, border: bd() };
  const N = { ...C, fill: { fgColor: { rgb: 'FFEEEEEE' } } };
  const S = { ...C, font: F({ sz: 9, bold: true }) };
  const FT = { font: F({ sz: 9 }), alignment: { horizontal: 'right', vertical: 'center' } };
  const pages = esealSheetPages(rows);
  if (!pages.length) throw new Error('엠티실 대상 컨이 없습니다');
  const aoa = [], styles = [], merges = [], heights = [], breaks = [];
  const put = (r, c, s) => styles.push({ r, c, s });
  pages.forEach((p, pi) => {
    const r0 = pi * ESEAL_PAGE_ROWS;
    aoa.push(['공컨테이너 씰체결 작업 리스트', '', '', '', '', '', '', '']); merges.push({ s: { r: r0, c: 0 }, e: { r: r0, c: 7 } }); put(r0, 0, T); heights.push(28);
    aoa.push([`M/V :  ${vsl}`, '', '', `POL :  ${pol}`, '', `Date :  ${date}`, '', '']);
    aoa.push([`Voy. :  ${voy}`, '', '', '', '', `POD :  ${pod}`, '', '']);
    for (const r of [r0 + 1, r0 + 2]) { merges.push({ s: { r, c: 0 }, e: { r, c: 2 } }, { s: { r, c: 3 }, e: { r, c: 4 } }, { s: { r, c: 5 }, e: { r, c: 7 } }); put(r, 0, ML); put(r, 3, MC); put(r, 5, MR); heights.push(17); }
    aoa.push(['No.', '컨테이너번호', 'Size', 'Seal', 'No.', '컨테이너번호', 'Size', 'Seal']); heights.push(17);
    for (let c = 0; c < 8; c++) put(r0 + 3, c, c === 4 ? { ...H, border: bd(THICK) } : H);
    for (let i = 0; i < 50; i++) {
      const a = p[i], b = p[i + 50];
      aoa.push([a ? a.no : '', a ? a.cn : '', a ? a.size : '', a ? (a.seal || '') : '', b ? b.no : '', b ? b.cn : '', b ? b.size : '', b ? (b.seal || '') : '']);
      const r = r0 + 4 + i;
      for (let c = 0; c < 8; c++) { const s = c % 4 === 0 ? N : c % 4 === 3 ? S : C; put(r, c, c === 4 ? { ...s, border: bd(THICK) } : s); }
      heights.push(13.5);
    }
    aoa.push(['', '', '', '', '', `부착 ${p.filter((r) => r.seal).length} / ${p.length}대`, '', '']); merges.push({ s: { r: r0 + 54, c: 5 }, e: { r: r0 + 54, c: 7 } }); put(r0 + 54, 5, FT); heights.push(15);
    if (pi < pages.length - 1) breaks.push(r0 + ESEAL_PAGE_ROWS);   // 1부터 센 행 번호 — 그 행 아래에서 쪽을 나눈다
  });
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  for (const { r, c, s } of styles) { const a = XLSX.utils.encode_cell({ r, c }); if (!ws[a]) ws[a] = { t: 's', v: '' }; ws[a].s = s; }
  ws['!merges'] = merges;
  ws['!rows'] = heights.map((hpt) => ({ hpt }));
  ws['!cols'] = [{ wch: 6 }, { wch: 17 }, { wch: 8 }, { wch: 12 }, { wch: 6 }, { wch: 17 }, { wch: 8 }, { wch: 12 }];
  return { ws, breaks };
}

export async function downloadEsealSheetXlsx({ vsl = '', voy = '', pol = 'KRPTK', pod = '', date = '', rows = [], remain = [] }) {
  const { esealSheetPages } = await import('../esealSheet.js');
  const { applyXlsxPrintSetup, downloadXlsxBytes } = await import('../xlsxPrintSetup.js');
  const XLSX = await loadSheetJSStyled();
  const wb = XLSX.utils.book_new();
  const F = (o = {}) => ({ name: '맑은 고딕', sz: 10, ...o });
  const MID = { horizontal: 'center', vertical: 'center' };
  const { ws, breaks } = buildEsealSheetWs(XLSX, esealSheetPages, { vsl, voy, pol, pod, date, rows });
  const pages = { length: breaks.length + 1 };
  XLSX.utils.book_append_sheet(wb, ws, '씰체결 작업 리스트');
  const setups = [{ orientation: 'portrait', paper: 9, margin: 0.3, centered: true, scale: 100, fitWidth: true, breaks }];
  if (remain.length) {
    const ra = [['잔여 실 (배정 구간 중 부착되지 않은 실) — ' + remain.length + '개'], []];
    for (let i = 0; i < remain.length; i += 8) ra.push(remain.slice(i, i + 8));
    const rs = XLSX.utils.aoa_to_sheet(ra);
    rs.A1.s = { font: F({ bold: true }) };
    for (let r = 2; r < ra.length; r++) for (let c = 0; c < 8; c++) { const a = XLSX.utils.encode_cell({ r, c }); if (rs[a]) rs[a].s = { font: F(), alignment: MID }; }
    rs['!cols'] = Array.from({ length: 8 }, () => ({ wch: 10 }));
    XLSX.utils.book_append_sheet(wb, rs, '잔여 실');
    setups.push({ orientation: 'portrait', paper: 9, margin: 0.3, centered: true, scale: 100, fitWidth: true });
  }
  const filename = `씰체결작업리스트_${String(vsl).replace(/\s+/g, '')}_${voy}_${date}.xlsx`;
  const bytes = applyXlsxPrintSetup(XLSX, XLSX.write(wb, { bookType: 'xlsx', type: 'array' }), setups);
  downloadXlsxBytes(bytes, filename);
  return { filename, pages: pages.length };
}
