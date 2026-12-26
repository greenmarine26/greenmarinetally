// 업로드(자료) 탭의 속 — 상태·파일 읽기·저장·충돌 처리·항차 추가·미매칭 X-RAY 지움. 그림은 없다(옛 그림 src/old/DataOld.jsx · 새 그림 src/new/DataNew.jsx).
import { useState, useRef, useEffect } from 'react';
import { splitDroppedFiles, describeSplit } from '../dropRoute.js';
import { useChoice } from '../components/ChoiceModal.jsx';
import { fbGetEdiRaw, fbSaveEdiContainers, fbMergeCkBad, fbMergeCancelSusp, fbGetShipStructure, fbUpdateVoyageInfo, fbSaveEdiRaw, fbSaveShipStructure, fbAddShipVoyage, fbAddShipStats, fbSetStowagePlan, fbSaveListRecords, fbSaveXrayList, fbSaveSectionData } from '../firebase.js';
import { isAscHead } from '../autoRegApi.js';
import { parseAscFile, parseBAPLIE, isPyeongtaekPort, ediGateForSave, termPlanLoadOf, ediShipVerdict, voyCore, resolveShipKey, isCancelListName, cancelListKind, loadSheetJS, parseListExcel, removeCancelledFromMap, mergeUploadSeal, isOppositeDirRecord, listOtherPortDrops, listTypoTwins, listGateForSave, sealSameLoose, parseXrayList } from '../utils.js';
import { logWork } from '../activityLog.js';
import { isCaspDefFile, analyzeDefFile, analysisToBayDictEntry } from '../defParser.js';
import { addToUserBayDict } from '../data/userBayDict.js';
import { shipIdentityOf } from '../portMisMatch.js';
import { extractShipInfo, analyzeShipStructure, augmentStructureWithBayDict, compareStructures } from '../shipStructure.js';
import { isDeckPlanWorkbook, parseDeckPlanWorkbook } from '../rzorPlan.js';
import { opFromListFileName } from '../data/tallyFormats.js';
import { isExecOnly } from '../staffList.js';

//  등록 한 칸의 속 — 놓은 파일을 가르고 차례로 올린다(그림은 옛·새 두 벌, 가르는 판정은 여기 한 벌).
//  업로드 탭은 useDataTab 이 한 번 만든다 — 그림 안에서 부르면 화면 고르기를 바꿀 때 «한 번에 하나씩» 막음이 풀린다.
export function useOneDrop(mode, onEdi, onList, onXray) {
  const [over, setOver] = useState(false);
  const [rows, setRows] = useState([]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');   // 5.65: 올리는 중에 또 놓은 것을 받지 않은 까닭
  const busyRef = useRef(false);          // 5.65: 화면이 다시 그려지기 전에 또 놓아도 바로 안다
  const inRef = useRef(null);
  const go = async (fileList) => {
    const files = Array.from(fileList || []);   // 5.65: 나누는 동안 입력 칸이 비워져도 놓은 파일을 쥐고 있게 먼저 옮겨 담는다
    if (!files.length) return;
    //  5.65: 한 번에 하나씩 — 겹쳐 받으면 먼저 놓은 파일의 읽기가 느릴 때 차례가 뒤집혀 옛 자료가 새 자료를 덮는다
    if (busyRef.current) { setNote(`앞에 놓은 파일을 올리는 중이라 방금 놓은 ${files.length}개는 받지 않았습니다. 끝난 뒤 다시 놓아 주세요.`); return; }
    busyRef.current = true;
    setNote(''); setRows([]); setBusy(true);
    try {
      const sp = await splitDroppedFiles(files, mode);   // 5.65: 이름으로 못 가린 TXT 는 내용 첫머리를 읽는다
      setRows(describeSplit(sp));
      //  EDI → 리스트 → X-RAY 차례로 — EDI 가 먼저 있어야 리스트가 컨에 붙는다. 각 핸들러가 자기 확인 창·상태줄을 그대로 쓴다.
      if (sp.edi.length) await onEdi(sp.edi);
      if (sp.list.length) await onList(sp.list);
      if (sp.xray.length) await onXray(sp.xray);
    } finally { busyRef.current = false; setBusy(false); }
  };
  return { over, setOver, rows, busy, note, inRef, go };
}

export function useDataTab({ voyageKey, mode, voyage, setMode, inspector }) {
  const [status, setStatus] = useState('');
  // M3.5.4-fix2: 업로드 충돌 검토 모달
  const [conflictData, setConflictData] = useState(null);
  // M3.74: prompt() 대체 - 카드형 3택 모달
  const [choiceState, askChoice] = useChoice();
  // M6.14a: STOWAGE PDF 자동 분석 검토 모달 — DataTab 스코프에서만 사용
  const [stowagePdfFile, setStowagePdfFile] = useState(null);
  // M6.42: 일괄 STOWAGE PDF 등록 모달
  // M6.47: 일괄 ASC 등록 모달 (Gemini 0)
  // M6.93.1: 신규 선박 베이 매트릭스 빌더 (EDI + 사전 + PDF + 사용자 폼)
  const ediRef = useRef(null);
  const listRef = useRef(null);
  const cameraRef = useRef(null);
  const xrayRef = useRef(null);
  const sec = voyage[mode] || {};

  // M5.11: 보관된 EDI 원본 메타데이터 (재처리 가능 여부)
  const [rawMeta, setRawMeta] = useState(null);
  useEffect(() => {
    let alive = true;
    fbGetEdiRaw(voyageKey, mode).then(d => {
      if (alive) setRawMeta(d);
    }).catch((e) => console.warn('[EDI 원본 정보 읽기] 못 했어요(무해):', e && e.message));
    return () => { alive = false; };
  }, [voyageKey, mode]);

  // M5.11: EDI 원본 재처리 — 앱 업데이트 후 자료 재업로드 없이 새 로직 적용
  //   1. 보관된 원본 텍스트 가져옴
  //   2. ----- FILE: ... ----- 구분자로 분할
  //   3. 각 텍스트를 parseBAPLIE/parseAscFile로 다시 파싱
  //   4. ediContainers 덮어쓰기 (records, completed, xrayList 등은 보존)
  const handleReprocess = async () => {
    if (!rawMeta?.text) {
      alert('보관된 EDI 원본이 없습니다.\n다음 EDI 업로드부터 자동으로 보관됩니다.');
      return;
    }
    if (!confirm(
      `보관된 EDI 원본(${(rawMeta.sizeBytes/1024).toFixed(1)}KB)을 현재 앱 로직으로 다시 파싱합니다.\n\n` +
      `· EDI 컨테이너 데이터(베이/위치/POL/POD)는 새로 파싱됨\n` +
      `· 검수원 입력 데이터(실번호/완료/사진/X-RAY)는 보존됨\n` +
      `· 진행 중 작업에 영향 없음\n\n` +
      `진행하시겠습니까?`
    )) return;

    try {
      setStatus('🔄 EDI 원본 재파싱 중...');
      const text = rawMeta.text;
      // 파일 구분자로 분할
      const sections = text.split(/----- FILE: ([^-]+) -----\n/).filter(s => s.trim());
      // 짝수 인덱스: 파일명, 홀수: 내용 (split 결과)
      const files = [];
      for (let i = 0; i < sections.length; i += 2) {
        files.push({ name: sections[i].trim(), text: sections[i + 1] || '' });
      }
      if (files.length === 0) {
        // 구분자 없는 단일 텍스트 (이전 형식)
        files.push({ name: rawMeta.fileName || 'edi', text });
      }

      const allCns = {};
      const messages = [];
      for (const f of files) {
        const isAsc = /\.asc$/i.test(f.name) || isAscHead(f.text.slice(0, 64));
        const r = isAsc ? parseAscFile(f.text) : parseBAPLIE(f.text);
        r.containers.forEach(c => {
          const podPtk = isPyeongtaekPort(c.pod);
          const polPtk = isPyeongtaekPort(c.pol);
          let containerMode;
          if (mode === 'discharge') {
            containerMode = podPtk ? 'discharge' : 'transit';
          } else {
            containerMode = polPtk ? 'loading' : 'transit';
          }
          const key = c.cn && c.cn.length === 11 ? c.cn : `__SLOT_${c.bay}_${c.row}_${c.tier}`;
          allCns[key] = { ...c, iso_edi: String(c.iso || '').toUpperCase().trim(), _slotKey: key, _mode: containerMode };   // 3.47: EDI 제 칸 — 여기서 안 붙이면 fbSaveEdiContainers(전체 교체)가 수집기 것을 지운다
        });
        messages.push(`${f.name}: ${r.containers.length}대`);
      }

      // ediContainers 덮어쓰기 (records 등은 그대로)
      // V9.06-05: 0대 가드 — 빈 파싱 결과로 기존 노드를 지우지 않는다 (TNJP 26352E 리퍼 사건 2026-07-24).
      //   보관 raw가 손상·타형식(ASC 인코딩 깨짐 등)이면 파싱이 0대가 되는데, 그대로 저장하면
      //   chunkedReplace가 노드를 삭제해 살아있던 EDI 158대가 증발했다. 0대면 저장 없이 중단.
      if (Object.keys(allCns).length === 0) {
        setStatus(`❌ 재처리 중단 — 파싱 결과 0대 (${messages.join(', ')}). 기존 EDI 데이터는 보존했습니다.\nEDI 파일을 다시 업로드해 주세요.`);
        return;
      }
      //  ★ 5.39 — 다시 읽기도 들어오는 문이다(utils.ediGateForSave 한 벌 — 번호 변경 잇기 → 터미널 자료로 EDI 고침 → 검산 틀린 번호 뺌).
      const _eg = ediGateForSave(allCns, { records: sec.records || {}, completed: sec.completed || {}, plan: mode === 'loading' ? termPlanLoadOf(voyage) : null, mode, file: rawMeta.fileName || '' });
      await fbSaveEdiContainers(voyageKey, mode, _eg.map);
      logWork('EDI 재처리', { voyageKey, mode });
      if (Object.keys(_eg.ckBad).length) await fbMergeCkBad(voyageKey, mode, _eg.ckBad);
      if (Object.keys(_eg.cancelSusp || {}).length) await fbMergeCancelSusp(voyageKey, mode, _eg.cancelSusp);
      setStatus(`✅ 재처리 완료 — ${messages.join(', ')}\n검수 입력 데이터(실번호 등)는 보존됨`
        + (_eg.termFixes.length ? `\n🛠 터미널 자료로 EDI 고침 ${_eg.termFixes.length}대` : '')
        + (Object.keys(_eg.ckBad).length ? `\n⛔ 검산 틀림 ${Object.keys(_eg.ckBad).length}대 — 세는 컨에서 뺌: ${Object.keys(_eg.ckBad).join(', ')}` : ''));
    } catch (e) {
      setStatus(`❌ 재처리 실패: ${e?.message || e}`);
    }
  };

  const _handleEdiUploadCore = async (files) => {
    if (!files || files.length === 0) return;
    setStatus(`${files.length}개 파일 처리 중...`);
    const results = [];
    let allCns = {};
    let shipInfo = null;          // EDI에서 추출한 선박 정보
    let allEdiContainers = [];    // 베이 분석용 (평택 필터 X 전체)
    let prevStruct = null;        // 기존 학습된 구조

    // M4.4: .def 파일 분리 처리 — 컨테이너 데이터 없음, 베이사전만 등록
    // M6.14: STOWAGE PDF도 분리 처리 — Gemini Vision으로 베이 구조 추출
    const defFiles = [];
    const stowagePdfFiles = [];  // M6.14
    const ediCandidates = [];
    for (const file of Array.from(files)) {
      const isDefByExt = /\.def$/i.test(file.name);
      if (isDefByExt) {
        defFiles.push(file);
        continue;
      }
      // 매직 바이트로 .def 추가 검사 (확장자 다른 경우 대비)
      try {
        const head = await file.slice(0, 21).arrayBuffer();
        const headBytes = new Uint8Array(head);
        if (isCaspDefFile(headBytes)) {
          defFiles.push(file);
          continue;
        }
      } catch (e) { console.warn('[파일판별] .def 매직바이트 검사 실패 — 일반 파일로 계속 진행:', file.name, e); }  // V9.57: 조용한 실패 금지

      // M6.14a (핫픽스): 파일명 키워드만으로 즉시 판별 — PDF.js 텍스트 추출 안 함
      //   이유: 양하 리스트 PDF(50+페이지)에서 extractPdfText가 수십 초 블로킹 → 먹통 현상
      //   STOWAGE PDF는 파일명에 STOWAGE/LOAD/PLAN/답안지 키워드 사용 권장
      //   파일명 매칭 안 되면 별도 [📄 STOWAGE PDF 등록] 버튼으로 명시적 처리
      const isPdfByExt = /\.pdf$/i.test(file.name);
      if (isPdfByExt) {
        try {
          const { isStowagePdf } = await import('../mixerUpload.js');
          if (isStowagePdf(file.name)) {
            stowagePdfFiles.push(file);
            continue;
          }
        } catch (e) {
          // 판별 실패 → 일반 EDI 후보로 진행
        }
      }

      ediCandidates.push(file);
    }

    // M6.14: STOWAGE PDF 처리 — 첫 번째 파일만 모달로 열기 (사용자 검토)
    //   여러 PDF면 사용자가 하나씩 처리하도록 (정확성 우선)
    if (stowagePdfFiles.length > 0) {
      setStowagePdfFile(stowagePdfFiles[0]);
      if (stowagePdfFiles.length > 1) {
        results.push(`📄 STOWAGE PDF ${stowagePdfFiles.length}개 검출 — 첫 번째 처리 후 나머지는 다시 업로드해주세요`);
      } else {
        results.push(`📄 STOWAGE PDF 자동 분석 시작: ${stowagePdfFiles[0].name}`);
      }
    }

    // .def 파일 먼저 처리 (베이사전 등록)
    for (const file of defFiles) {
      try {
        const buf = await file.arrayBuffer();
        const bytes = new Uint8Array(buf);
        const analysis = analyzeDefFile(bytes);
        const entry = analysisToBayDictEntry(analysis, file.name);
        // 1단계: localStorage 저장 (기존)
        const saved = addToUserBayDict(entry);
        // M5.88: 2단계 — Firebase에도 동시 저장 (모든 검수원 공유)
        let fbSaved = false;
        try {
          const { fbSaveShipBayDict } = await import('../firebase.js');
          fbSaved = await fbSaveShipBayDict(entry.code, {
            ...entry,
            source: 'def-upload',
            _inspector: inspector || '',
          });
        } catch (e) {
          console.warn('[M5.88] Firebase 베이사전 저장 실패:', e);
        }
        if (saved || fbSaved) logWork('베이사전 올리기', { voyageKey, mode: '' });
        const verifiedMark = saved ? '✅' : '⚠️';
        const fbMark = fbSaved ? '☁' : '';
        results.push(
          `${verifiedMark} 📚 ${file.name}: ${analysis.header.vesselName} — ` +
          `${analysis.bayCount}개 베이, ${analysis.structure.sectionCount}섹션 ` +
          `(트리오 ${analysis.structure.trios.length}, 단독 ${analysis.structure.standalone.length}) ` +
          `→ 베이사전 등록${saved ? '됨' : ' 실패'}${fbMark ? ` ${fbMark} 클라우드 동기화` : ''}`
        );
      } catch (e) {
        results.push(`❌ ${file.name} (.def): ${e.message}`);
      }
    }

    // M5.11: EDI 원본 텍스트 누적 — 미래 [🔄 자료 재처리]를 위한 보관
    const rawEdiTexts = [];
    const rawEdiFileNames = [];

    // M7.14: 선박 통계용 평택분 누적 (화면 mode 의존 제거 — EDI 자동 판정 기준)
    //   양하/선적 한쪽만 0으로 박히던 버그 root cause: fbAddShipStats가 화면 mode + 전체 대수(통과 포함)를 썼음.
    //   여기서 EDI 내용으로 판정한 ediKind 기준 평택(PTK)분만 양/적하로 따로 누적.
    let statDischargePtk = 0;
    let statLoadingPtk = 0;

    for (const file of ediCandidates) {
      try {
        const text = await file.text();
        // M5.11: 원본 보관 (BAPLIE/ASC 모두)
        rawEdiTexts.push(text);
        rawEdiFileNames.push(file.name);
        const isAsc = /\.asc$/i.test(file.name) || isAscHead(text.slice(0, 64));   // 5.65: TXT 로 온 ASC 머리 — 한꺼번에 놓는 칸이 EDI 칸으로 보낸 것과 같은 판정(autoRegApi 한 벌)
        const r = isAsc ? parseAscFile(text) : parseBAPLIE(text);
        const total = r.containers.length;
        let _shipV = { bad: '', basis: '', note: '', keepName: false };   // 4.55-02: «다른 선박 EDI» 판정 결과 — 가드 뒤(알림 줄·저장 이름)에서도 쓴다

        // ===== V8.24-03: 다른 선박/항차 EDI 차단 (사용자 확정 2026-06-24) =====
        //   다른 배 EDI나 항차 안 맞는 EDI를 넣어도 경고 없이 적용되던 위험 버그 차단.
        //   선박: 콜사인(확실) 우선, 없으면 '진짜 선박명'끼리만 비교(코드형 쓰레기값 CNYNT 등은 비교 제외).
        //   항차: 양하 EDI는 voy_d, 선적 EDI는 voy_l 과 대조(평택분 기준 ediKind 자동판정).
        //         항차 안 맞으면 적용 안 함 — 평택분 있으면 "파일명 항차 고쳐 재등록" 유도, 없으면 다른 항차로 차단.
        {
          const _norm = (x) => String(x || '').toUpperCase().replace(/[\s\-_.]/g, '');
          const _voyCs = _norm(voyage.info.callsign), _ediCs = _norm(r.callsign);
          const _voyNm = _norm(voyage.info.vslFull), _ediNm = _norm(r.vsl);
          // 4.55-02: «다른 선박 EDI» 판정 한 벌(utils.ediShipVerdict) — 항차 콜사인이 비어 있으면 선박 사전 콜사인으로
          //   같은 배를 확정하고, 선박명은 앞 5글자 + 한 글자 오타까지 같은 배로 본다(NSDC2611S «STASRHIP DRACO»가 막혔던 건).
          _shipV = ediShipVerdict(voyage.info, shipIdentityOf(voyage.info), r);
          if (_shipV.bad) {
            results.push(`⛔ ${file.name}: 다른 선박 EDI (${_shipV.bad}) — 적용 안 함. 이 항차(${voyage.info.vsl}) 자료가 맞는지 확인하세요.`);
            continue;
          }
          let _podPtk = 0, _polPtk = 0;
          r.containers.forEach((c) => { if (isPyeongtaekPort(c.pod)) _podPtk++; if (isPyeongtaekPort(c.pol)) _polPtk++; });
          const _ediKind = _podPtk > _polPtk ? 'discharge' : _polPtk > _podPtk ? 'loading' : mode;
          let _regVoy = _ediKind === 'discharge' ? voyage.info.voy_d : voyage.info.voy_l;
          // V9.57: 수집기 자동등록 항차는 voy_d/voy_l이 비어 있어 항차 대조를 통째로 건너뛰고
          //   무검증 통과하던 구멍. 등록값이 없으면 Firebase 키({VSL}_{VOY} — HomePage handleCreate와
          //   수집기가 같은 구조)의 마지막 '_' 뒤 항차를 추출해 그것과 대조한다.
          let _regVoyFromKey = false;
          if (!_regVoy && typeof voyageKey === 'string' && voyageKey.includes('_')) {
            const _kv = voyageKey.slice(voyageKey.lastIndexOf('_') + 1).trim();
            if (_kv) { _regVoy = _kv; _regVoyFromKey = true; }
          }
          // V8.28: 항차 비교를 '번호 기준'으로 — E/W/N/S 방향·앞0 무시. 인천 출발 선박은 선사가 왕복을
          //   한 항차(예 0529W)로 표기해 평택 양하분도 그 번호로 온다. leg는 위에서 내용(POD/POL)으로 이미
          //   확정했으니 같은 번호면 통과(0529==0529), 번호가 다르면(0530 vs 0529) 그대로 차단.
          if (_regVoy && r.voy && voyCore(r.voy) !== voyCore(_regVoy)) {   // 4.87-10: 지역 클로저 대신 utils voyCore(식이 글자 그대로 같다)
            const _leg = _ediKind === 'discharge' ? '양하' : '선적';
            const _ptkLeg = _ediKind === 'discharge' ? _podPtk : _polPtk;
            // V8.29: 인천발 선박은 평택 항차가 한 항차 낮게·방향이 바뀔 수 있다(사용자 확정).
            //   콜사인이 같고 EDI에 평택분이 있으면 즉시 차단 대신 경고 모달로 사용자가
            //   등록 항차 흡수 여부를 결정. 콜사인 비교 불가하거나 평택분 없으면 기존대로 차단.
            // V9.05-03: 흡수 모달 트리거 확대 — 콜사인 비교 불가 시 모달 없이 즉시 차단되던 버그.
            //   실측 두 갈래: (a) DJCT 계열 EDI는 TDT 식별자가 '9891' 같은 숫자 코드라 콜사인 자체가 없음.
            //   (b) 자동등록(수집기) 항차 info에는 callsign이 아예 저장되지 않아 등록 측이 항상 공란.
            //   여기 도달 = 상단 선박 가드 통과(콜사인·선박명이 '비교 가능한데 다른' EDI는 이미 차단됨)
            //   → 불일치 증거 없음. 평택분이 있으면 식별 근거를 문구로 보여주고 사용자가 결정한다.
            const _csComparable = _voyCs && _ediCs;   // V9.57: 행번호 정정 — 위 선박 가드(_voyCs·_ediCs 계산부, 종전 '1596행' 주석은 옛 위치)
            // V9.39: **IMO도 식별 근거로 쓴다.** SKR·동진 계열 EDI는 콜사인이 없고 IMO만 있어
            //   종전엔 근거가 '비교 불가'로 떨어져, 실제로는 같은 배라는 증거가 있는데도
            //   검수사가 맨눈으로 확인해야 했다. 차단 로직은 건드리지 않는다 — 문구(근거)만 정확해진다.
            const _voyImo = String(voyage.info.imo || '').replace(/\D/g, '');
            const _ediImo = String(r.imo || '').replace(/\D/g, '');
            const _imoSame = !!(_voyImo && _ediImo && _voyImo === _ediImo);
            const _idBasis = _csComparable ? `같은 배 (콜사인 ${voyage.info.callsign})`
              : _shipV.basis === 'callsign' ? `같은 배 (콜사인 ${r.callsign} — 선박 사전)`
              : _imoSame ? `같은 배 (IMO ${_ediImo})`
              : _shipV.basis === 'nameTypo' ? `선박명 한 글자 차이로 같은 배로 봄 (EDI ${r.vsl} ↔ 등록 ${voyage.info.vslFull})`
              : (_voyNm && _ediNm) ? `선박명 대조 통과 (${r.vsl})`
              : `⚠ 선박 식별자 비교 불가 — EDI 선박 '${r.vsl || '미상'}'이 이 배가 맞는지 직접 확인하세요`;
            if (_ptkLeg > 0) {
              const _absorb = await askChoice({
                title: '항차 번호가 다릅니다',
                description:
                  `인천발 선박은 평택 항차가 한 항차 낮게, 방향이 바뀔 수 있습니다.\n\n` +
                  `EDI 항차 ${r.voy} ↔ 등록 ${_leg} 항차 ${_regVoy}${_regVoyFromKey ? ' (항차 키에서 추출)' : ''}\n` +
                  `${_idBasis}\n` +
                  `EDI에 평택 ${_leg}분 ${_ptkLeg}대 있음\n\n` +
                  `등록 항차 ${_regVoy} 로 흡수할까요?`,
                options: [
                  { key: 'absorb', label: `✅ ${_regVoy} 로 흡수`, desc: '같은 입항으로 보고 이 항차에 적용', recommended: true },
                  { key: 'skip', label: '⛔ 적용 안 함', desc: '다른 항차 자료 — 넣지 않음' },
                ],
              });
              if (_absorb !== 'absorb') {
                results.push(`⛔ ${file.name}: 항차 불일치 — EDI ${r.voy} ≠ 등록 ${_leg} ${_regVoy}, 사용자가 적용 안 함 선택.`);
                continue;
              }
              results.push(`🔀 ${file.name}: 인천발 항차 오프셋 — EDI ${r.voy} 를 등록 ${_leg} 항차 ${_regVoy} 로 흡수 (${_csComparable ? `콜사인 ${voyage.info.callsign} 일치` : '사용자 확인'}, 평택 ${_ptkLeg}대).`);
              // 흡수: 가드 통과 (아래 정상 병합 흐름 진입)
              // V9.05-03: 콜사인 비교 불가+평택분 있음의 옛 즉시 차단 분기는 모달로 대체(위).
            } else if (_csComparable || _imoSame) {
              // V9.57: 평택분 0이어도 콜사인·IMO가 같은 배면 즉시 차단하지 않고 사용자 판단(흡수 모달).
              //   여기 도달 = 상단 선박 가드 통과 → 콜사인이 둘 다 있으면 이미 일치한 것.
              //   통과 화물뿐인 EDI일 수 있으므로 기본 권장은 '적용 안 함'.
              const _absorb0 = await askChoice({
                title: '항차 번호가 다릅니다',
                description:
                  `EDI 항차 ${r.voy} ↔ 등록 ${_leg} 항차 ${_regVoy}${_regVoyFromKey ? ' (항차 키에서 추출)' : ''}\n` +
                  `${_idBasis}\n` +
                  `⚠ EDI에 평택 ${_leg}분 없음 — 다른 항차(통과 화물) 자료일 수 있습니다\n\n` +
                  `그래도 등록 항차 ${_regVoy} 로 흡수할까요?`,
                options: [
                  { key: 'absorb', label: `✅ ${_regVoy} 로 흡수`, desc: '같은 입항으로 보고 이 항차에 적용' },
                  { key: 'skip', label: '⛔ 적용 안 함', desc: '다른 항차 자료 — 넣지 않음', recommended: true },
                ],
              });
              if (_absorb0 !== 'absorb') {
                results.push(`⛔ ${file.name}: 항차 불일치 — EDI ${r.voy} ≠ 등록 ${_leg} ${_regVoy}, 평택 ${_leg}분 없음, 사용자가 적용 안 함 선택.`);
                continue;
              }
              results.push(`🔀 ${file.name}: EDI ${r.voy} 를 등록 ${_leg} 항차 ${_regVoy} 로 흡수 (평택 ${_leg}분 없음, 같은 배 확인 후 사용자 결정).`);
            } else {
              results.push(`⛔ ${file.name}: 다른 항차 자료 — EDI 항차 ${r.voy} ≠ 등록 ${_leg} 항차 ${_regVoy}, 평택 ${_leg}분 없음 → 적용 안 함.`);
              continue;
            }
          }
        }
        // ===== 가드 끝 =====
        //  4.55-02: 막히지 않고 여기까지 온 EDI 만 알린다(항차 번호 확인에서 거절된 EDI 에 «적용합니다» 가 찍히지 않게).
        if (_shipV.note) results.push(`ℹ️ ${file.name}: ${_shipV.note}`);
        //  한 글자 오타로 받았으면 저장하는 선박명은 등록된 이름(keepName) — EDI 의 오타 이름이 선박 보관소·선박 사전에 들어가지 않게.
        const _storeVsl = (_shipV.keepName && voyage.info.vslFull) ? voyage.info.vslFull : r.vsl;

        // 선박 정보 추출 (첫 파일에서). M7.20: ASC도 처리 — 기존엔 BAPLIE만 추출해
        //   ASC로 올린 작업이 ships(선박 라이브러리/통계)에 누락되던 버그.
        if (!shipInfo) {
          if (isAsc) {
            // ASC는 TDT 없음 → parseAscFile의 $604 헤더값(vsl/voy/serviceCode) 사용.
            //   ASC엔 IMO 없으므로 식별키 = serviceCode > 선박명(공백제거). 콜사인 fallback과 동일 취지.
            const ascId = (r.serviceCode || '').toUpperCase().trim()
                       || (r.vsl ? r.vsl.toUpperCase().replace(/\s+/g, '') : '');
            if (ascId) {
              shipInfo = { imo: ascId, name: r.vsl || '', voyage: r.voy || '', callsign: (r.serviceCode || '').toUpperCase(), imoIsNumeric: false };
            }
          } else {
            shipInfo = extractShipInfo(text);
          }
          if (shipInfo && _shipV.keepName && voyage.info.vslFull) shipInfo = { ...shipInfo, name: voyage.info.vslFull };   // 4.55-02: 오타 이름을 선박 보관소(ships/)·학습 줄에 쓰지 않는다
          if (shipInfo) {
            try {
              prevStruct = await fbGetShipStructure(resolveShipKey(shipInfo.imo));   // V8.43: 별칭 → 정식 키
              if (prevStruct?.structure) {
                results.push(`📚 학습된 선박: ${shipInfo.name} (${shipInfo.imoIsNumeric ? 'IMO ' : ''}${shipInfo.imo}) — 이전 분석 ${prevStruct.voyages ? Object.keys(prevStruct.voyages).length : 0}개 항차`);
              } else {
                results.push(`🆕 새 선박: ${shipInfo.name} (${shipInfo.imoIsNumeric ? 'IMO ' : ''}${shipInfo.imo})`);
              }
            } catch (e) { console.warn('[선박 라이브러리] 이전 구조 조회 실패(학습 없이 계속 진행)', e); }  // V9.57: 조용한 실패 금지
          }
        }

        // 베이 분석용 전체 컨테이너 누적
        allEdiContainers.push(...r.containers);

        // M4.3 ★ 진짜 베이 누락 root cause fix
        //   이전 버그: 이 EDI 업로드 경로(VoyagePage 자체 업로드)에 평택 필터가 살아있었음
        //   M3.91 fix는 별도 경로에만 적용 → 이 경로는 여전히 평택 297대만 저장
        //   증상: 사용자님 보고 "새 EDI 업로드해도 297대만 보임" — 진짜 원인이 여기였음
        //   수정: 모든 컨 저장 + _mode 태그로 구분 (discharge/loading/transit)
        // M6.38: EDI 자체에서 양하/선적 자동 판정 — mode 화면 의존 제거 (자동화 원칙)
        //   사용자가 mode 잘못 선택하고 EDI 업로드해도 EDI 내용으로 자동 판정
        //   양하 EDI: POD가 PTK인 컨이 다수 (도착 항구가 평택)
        //   선적 EDI: POL이 PTK인 컨이 다수 (출발 항구가 평택)
        let podPtkTotal = 0;
        let polPtkTotal = 0;
        r.containers.forEach(c => {
          if (isPyeongtaekPort(c.pod)) podPtkTotal++;
          if (isPyeongtaekPort(c.pol)) polPtkTotal++;
        });
        const ediKind = podPtkTotal > polPtkTotal ? 'discharge'
                      : polPtkTotal > podPtkTotal ? 'loading'
                      : mode;  // 동률 — 화면 mode fallback

        let ptkCount = 0;
        r.containers.forEach(c => {
          const podPtk = isPyeongtaekPort(c.pod);
          const polPtk = isPyeongtaekPort(c.pol);
          let containerMode;
          if (ediKind === 'discharge') {
            if (podPtk) { containerMode = 'discharge'; ptkCount++; }
            else containerMode = 'transit';
          } else {
            if (polPtk) { containerMode = 'loading'; ptkCount++; }
            else containerMode = 'transit';
          }
          const key = c.cn && c.cn.length === 11 ? c.cn : `__SLOT_${c.bay}_${c.row}_${c.tier}`;
          allCns[key] = { ...c, iso_edi: String(c.iso || '').toUpperCase().trim(), _slotKey: key, _mode: containerMode };   // 3.47: EDI 제 칸 — 여기서 안 붙이면 fbSaveEdiContainers(전체 교체)가 수집기 것을 지운다
        });
        const ediKindLabel = ediKind === 'discharge' ? '양하' : '선적';
        // M7.14: 선박 통계용 — 이 파일의 평택분을 ediKind 기준으로 누적
        if (ediKind === 'discharge') statDischargePtk += ptkCount;
        else statLoadingPtk += ptkCount;
        results.push(`✅ ${file.name}: ${ediKindLabel} EDI 자동 판정 — 평택 ${ptkCount}대 (전체 ${total}, 통과 ${total - ptkCount}대 포함 저장)`);
        // 항차 정보 자동 보완
        // M5.87: callsign + vsl도 자동 저장 (EDI TDT 세그먼트에서 추출 → PORT-MIS 매칭 자동화)
        // M6.16: voy_d / voy_l 자동 저장
        // M6.38: ediKind 기준 — mode 화면 의존 제거
        if (r.vsl && r.voy) {
          const infoPatch = {
            etd: r.etd || voyage.info.etd || '',
            carrier: r.carrier || voyage.info.carrier || '',
          };
          // V9.57: 등록 항차 표기를 EDI 표기로 덮어쓰지 않는다 — 위 대조 가드에서 voyCore 동일
          //   (0패딩·방향 차이, 예 0529W vs 529W)로 통과했거나 사용자가 흡수한 EDI가 여기서
          //   voy_d/voy_l을 갈아치우면 Firebase 키({VSL}_{VOY})·목록 표기와 어긋난다.
          //   등록값이 비어 있을 때만 자동 보완한다. (utils voyCore/voyEq 승격은 팀F 진행 중 —
          //   가드가 핵심번호 불일치를 이미 차단/흡수 처리하므로 여기선 '빈 값만 채움'으로 충분)
          if (ediKind === 'discharge') {
            if (!voyage.info.voy_d) infoPatch.voy_d = r.voy;
          } else if (ediKind === 'loading') {
            if (!voyage.info.voy_l) infoPatch.voy_l = r.voy;
          }
          // M5.87: callsign 자동 저장 (EDI에서 새로 추출됐고 voyage.info에 없거나 다르면)
          if (r.callsign && r.callsign !== voyage.info.callsign) {
            infoPatch.callsign = r.callsign;
          }
          // M5.87: 풀네임 자동 저장 (베이사전 매칭 없어도 PORT-MIS 매칭 가능하게)
          if (r.vsl && r.vsl !== voyage.info.vsl && !voyage.info.vslFull) {
            infoPatch.vslFull = r.vsl;  // 별도 필드 (vsl은 사용자 입력 약자 유지)
          }
          await fbUpdateVoyageInfo(voyageKey, infoPatch);

          // M5.89: EDI에서 추출한 콜사인 + 풀네임으로 베이사전 자동 등록
          //   - 베이사전에 해당 약자(code) 없거나 콜사인이 비어있으면 등록
          //   - def는 베이 구조 / EDI는 콜사인+풀네임 → 보완 관계
          //   - 모든 검수원과 즉시 공유 (Firebase)
          // V7.30: 콜사인 없어도 선박명(r.vsl)이 있으면 사전 교정 (오염 콜사인 자동 정리).
          //   정상 EDI는 TDT 호출부호 칸이 비어 callsign='' 인 경우가 많음 → 선박명으로 교정.
          if ((r.callsign || r.vsl) && (r.vsl || r.carrier)) {
            try {
              const { fbSaveShipBayDict } = await import('../firebase.js');
              const code = (voyage.info.vsl || '').toUpperCase().replace(/\s+/g, '');
              if (code && code.length >= 2 && code.length <= 8) {
                const okReg = await fbSaveShipBayDict(code, {
                  code,
                  name: _storeVsl,
                  callsign: r.callsign || '',
                  source: 'edi-auto',
                  _inspector: inspector || '',
                });
                // 3.8-01 감사: 반환값을 버리고 «자동 등록»을 무조건 찍던 것 — 휴지통·권한으로 막혔으면 그렇게 말한다.
                results.push(okReg
                  ? `☁ ${file.name}: 베이사전 자동 등록 (${code} · ${r.callsign || '(콜사인없음)'} · ${_storeVsl})`
                  : `⚠ ${file.name}: 베이사전 자동 등록 안 됨 (${code} — 휴지통에 있거나 권한이 없습니다)`);
              }
            } catch (e) {
              console.warn('[M5.89] EDI 베이사전 자동 등록 실패:', e);
            }
          }
        }
      } catch (e) {
        results.push(`❌ ${file.name}: ${e.message}`);
      }
    }

    //  ★ 5.39 — EDI 들어오는 문(utils.ediGateForSave 한 벌 — 수집기 자동등록과 같은 순서): 번호 변경 잇기(리스트 prevCn) → 터미널 자료로 EDI 고침 → 검산 틀린 번호 뺌.
    let _ediCkBad = {}, _ediCancel = {};
    if (Object.keys(allCns).length > 0) {
      const _eg = ediGateForSave(allCns, { records: sec.records || {}, completed: sec.completed || {}, plan: mode === 'loading' ? termPlanLoadOf(voyage) : null, mode, file: rawEdiFileNames.join(', ') });
      allCns = _eg.map; _ediCkBad = _eg.ckBad; _ediCancel = _eg.cancelSusp || {};
      if (Object.keys(_ediCancel).length) results.push(`⚠ 계획·리스트에 없음(캔슬 의심) ${Object.keys(_ediCancel).length}대 — 대수에서 뺌: ${Object.keys(_ediCancel).slice(0, 8).join(', ')}`);
      if (_eg.linked.length) results.push(`🔁 선사 번호 변경 ${_eg.linked.length}대 — EDI 옛 번호 칸을 리스트 새 번호로 이음`);
      if (_eg.termFixes.length) results.push(`🛠 터미널 자료로 EDI 고침 ${_eg.termFixes.length}대 — ${_eg.termFixes.slice(0, 8).map((f) => `${f.from}→${f.to}`).join(', ')}`);
      if (Object.keys(_ediCkBad).length) results.push(`⛔ 검산 틀림 ${Object.keys(_ediCkBad).length}대 — 세는 컨에서 뺌: ${Object.keys(_ediCkBad).join(', ')}`);
    }
    if (Object.keys(allCns).length > 0) {
      const existing = sec.ediContainers || {};
      const existingCount = Object.keys(existing).length;
      const newCount = Object.keys(allCns).length;

      // M3.5.4-fix2: 기존 EDI 데이터 있으면 사용자에게 처리 방식 묻기
      // M3.74: window.prompt() → ChoiceModal (풀 너비 카드 버튼)
      if (existingCount > 0) {
        const overlap = Object.keys(allCns).filter(cn => existing[cn]).length;
        const onlyNew = newCount - overlap;
        const choice = await askChoice({
          title: '기존 EDI 데이터 처리',
          description:
            `기존 EDI: ${existingCount}대\n` +
            `새로 업로드: ${newCount}대 (중복 ${overlap}대, 신규 ${onlyNew}대)\n\n` +
            `어떻게 할까요?`,
          options: [
            {
              key: '1',
              label: '🔄 교체',
              desc: '기존 모두 삭제 후 새 것만',
              recommended: true,  // 같은 EDI 다시 올릴 때가 가장 흔함
            },
            {
              key: '2',
              label: '📥 추가 병합',
              desc: '중복은 새 값으로 덮어쓰기',
            },
            {
              key: '3',
              label: '➕ 신규만 추가',
              desc: '중복은 기존 유지',
            },
          ],
        });
        if (!choice) {
          setStatus('취소됨');
          if (ediRef.current) ediRef.current.value = '';
          return;
        }
        if (choice === '1') {
          // 교체: 기존 완전 삭제 후 새 것만
          await fbSaveEdiContainers(voyageKey, mode, allCns);
          results.push(`🔄 교체 완료: ${existingCount}대 → ${newCount}대`);
        } else if (choice === '2') {
          await fbSaveEdiContainers(voyageKey, mode, { ...existing, ...allCns });
          results.push(`📥 병합: 기존 ${existingCount}대 + 신규 ${onlyNew}대 (중복 ${overlap}대 덮어씀)`);
        } else if (choice === '3') {
          // 신규만 추가
          const onlyNewObj = {};
          Object.entries(allCns).forEach(([cn, c]) => {
            if (!existing[cn]) onlyNewObj[cn] = c;
          });
          await fbSaveEdiContainers(voyageKey, mode, { ...existing, ...onlyNewObj });
          results.push(`➕ 신규만 추가: ${Object.keys(onlyNewObj).length}대 (기존 ${existingCount}대 유지)`);
        }
      } else {
        // 기존 데이터 없으면 그냥 저장
        await fbSaveEdiContainers(voyageKey, mode, allCns);
      }
    }

    if (Object.keys(allCns).length) logWork('EDI 올리기', { voyageKey, mode });   // 5.66: 여기까지 왔으면 저장됐다(취소·실패는 위에서 돌아섰다)
    if (Object.keys(_ediCkBad).length) {
      try { await fbMergeCkBad(voyageKey, mode, _ediCkBad); }
      catch (e) { results.push(`⚠ 검산 틀림 기록을 못 적었어요 — ${e?.message || e}`); }
    }
    if (Object.keys(_ediCancel).length) {
      try { await fbMergeCancelSusp(voyageKey, mode, _ediCancel); }
      catch (e) { results.push(`⚠ 캔슬 의심 기록을 못 적었어요 — ${e?.message || e}`); }
    }
    // M5.11: EDI 원본 텍스트 보관 (미래 [🔄 자료 재처리]에 사용)
    //   여러 파일 합쳐서 단일 텍스트로 저장 (구분자: \n----- FILE: ... -----\n)
    if (rawEdiTexts.length > 0) {
      try {
        const combined = rawEdiTexts.map((t, i) =>
          `----- FILE: ${rawEdiFileNames[i]} -----\n${t}`
        ).join('\n\n');
        await fbSaveEdiRaw(voyageKey, mode, combined, {
          fileName: rawEdiFileNames.join(', '),
          parserVersion: 'M5.11',
        });
        results.push(`💾 EDI 원본 자동 보관됨 (${(combined.length / 1024).toFixed(1)}KB)`);
      } catch (e) {
        // 원본 저장 실패해도 메인 흐름엔 영향 없음
        console.warn('EDI raw save failed:', e);
      }
    }

    // 선박 구조 분석 + 저장 (전체 컨테이너 기반, 평택 필터 X)
    if (shipInfo && allEdiContainers.length > 0) {
      try {
        const baseStruct = analyzeShipStructure(allEdiContainers);

        // M3.90: 베이사전(.def 파일 기반) 자동 매칭
        const newStruct = augmentStructureWithBayDict(baseStruct, shipInfo.imo, shipInfo.name);
        if (newStruct.bayDictApplied) {
          results.push(`📚 베이사전 매칭: ${shipInfo.name} (${shipInfo.imo}) - .def 데이터 적용됨`);
        }

        const cmp = compareStructures(prevStruct?.structure, newStruct);
        if (cmp.isFirst) {
          results.push(`📊 선박 구조 학습: 베이 ${newStruct.bay_count}개, 짝꿍 ${Object.keys(newStruct.pairs).length / 2}쌍, 단독 ${newStruct.singles.length}개`);
        } else if (cmp.hasChanges) {
          results.push(`📊 선박 구조 업데이트: ${cmp.changes.join(' / ')}`);
        } else {
          results.push(`📊 선박 구조 일치 (이전 분석과 동일)`);
        }
        // 저장
        // V8.43: ships/{키} 저장은 정식 키로 통일 — BAPLIE/ASC 경로가 같은 배를
        //   다른 키(콜사인 vs 약자/서비스코드)로 갈라 보관소에 중복 표시되던 버그 방지.
        const shipStoreKey = resolveShipKey(shipInfo.imo);
        await fbSaveShipStructure(shipStoreKey, {
          imo: shipInfo.imo,
          name: shipInfo.name,
          structure: newStruct,
        });
        await fbAddShipVoyage(shipStoreKey, voyageKey, {
          voy: shipInfo.voyage,
          // V8.84: 항차 등록 정보의 양하/선적 항차를 보관소 기록에도 — 빈값은 제외(기존 값 보존).
          ...(voyage?.info?.voy_d ? { voy_d: voyage.info.voy_d } : {}),
          ...(voyage?.info?.voy_l ? { voy_l: voyage.info.voy_l } : {}),
          vsl: shipInfo.name,
          mode,
          container_count: allEdiContainers.length,
          ptk_count: Object.keys(allCns).length,
          // M7.15: 항차별 평택 양/적하 대수. _uploadKind로 이번 올린 mode만 덮어쓰기.
          discharge_ptk: statDischargePtk,
          loading_ptk: statLoadingPtk,
          // 이번 업로드에 포함된 mode (값이 집계된 쪽). 둘 다면 'both'.
          _uploadKind: (statDischargePtk > 0 && statLoadingPtk > 0) ? 'both'
                     : statDischargePtk > 0 ? 'discharge'
                     : statLoadingPtk > 0 ? 'loading'
                     : mode,   // 1.55-01: ediKind는 업로드 루프 블록 지역변수 — 여기서 ReferenceError(평택분 0 업로드에서만 발현). 동률 fallback과 같은 mode 사용
          analyzed_by: inspector || '',   // M6.15: EDI 업로드한 검수원
        });
        // M7.15: stats는 voyages에서 합산만 (fbAddShipVoyage가 기록 전담)
        await fbAddShipStats(shipStoreKey, {}, voyageKey);
      } catch (e) {
        console.error('Ship structure save failed:', e);
      }
    }

    // M4.4: .def만 업로드한 경우와 EDI도 같이 한 경우 모두 적절히 표시
    let summary;
    const cnCount = Object.keys(allCns).length;
    const defCount = defFiles.length;
    if (cnCount > 0 && defCount > 0) {
      summary = `\n\n총 평택 대상: ${cnCount}대 · 베이사전 등록: ${defCount}척`;
    } else if (cnCount > 0) {
      summary = `\n\n총 평택 대상: ${cnCount}대`;
    } else if (defCount > 0) {
      summary = `\n\n📚 베이사전 등록: ${defCount}척 (다음 EDI 업로드 시 자동 매칭)`;
    } else {
      summary = '';
    }
    setStatus(results.join('\n') + summary);
    if (ediRef.current) ediRef.current.value = '';
  };
  //  3.60-19 (감사 M1·2차 시뮬 2): 업로드가 던지면(조회만 문지기·저장 실패) «처리 중…» 이 남지 않게 — 실패를 상태 글로 말한다.
  const handleEdiUpload = async (files) => { try { await _handleEdiUploadCore(files); } catch (e) { console.error('[EDI 업로드] 실패:', e); setStatus(`❌ EDI 업로드 실패 — ${e && e.message ? e.message : e}`); } };

  const handleListUpload = async (files) => {
    if (!files || files.length === 0) return;

    // M3.5.4-fix2: 기존 리스트 데이터 있으면 사용자에게 묻기
    // M3.74: window.prompt() → ChoiceModal
    const existing = sec.records || {};
    const existingCount = Object.keys(existing).length;
    let startMap = { ...existing };
    let skipExisting = false;
    //  ★ 3.50-02: 올린 것이 전부 캔슬 리스트면 «교체/병합» 을 묻지 않는다 — 교체를 고르면 빼는 대상(기존 리스트)이 사라져 리스트가 통째로 비기 때문이다.
    const _allCancel = Array.from(files).every((f) => isCancelListName(f.name));
    let _cancelRemoved = 0;   // 캔슬 리스트로 뺀 대수(전부 캔슬이면 이것이 0 일 때 저장하지 않는다)
    let startMapReplaced = false;   // 3.50-02: «교체» 를 골랐는가 — 새 컨 0 이면 빈 리스트를 쓰지 않는다
    if (existingCount > 0 && !_allCancel) {
      const choice = await askChoice({
        title: '기존 리스트 데이터 처리',
        description: `기존 리스트: ${existingCount}대\n\n어떻게 할까요?`,
        options: [
          {
            key: '1',
            label: '🔄 교체',
            desc: '기존 모두 삭제 후 새 것만',
            recommended: true,
          },
          {
            key: '2',
            label: '📥 추가 병합',
            desc: '중복은 새 값으로 덮어쓰기',
          },
          {
            key: '3',
            label: '➕ 신규만 추가',
            desc: '중복은 기존 유지',
          },
        ],
      });
      if (!choice) {
        setStatus('취소됨');
        if (listRef.current) listRef.current.value = '';
        return;
      }
      if (choice === '1') {
        startMap = {};  // 교체: 기존 비우고 시작
        startMapReplaced = true;
      }
      // 신규만 모드는 cn별 처리 시 기존 값 보존
      skipExisting = choice === '3';
    }

    setStatus(`${files.length}개 파일 처리 중...`);
    const results = [];
    let cnMap = startMap;
    let added = 0;
    const _upCns = new Set();   // 5.39: 이번에 올린 파일에 든 번호 — 리스트 개정 잇기(listGateForSave)가 «새 판»으로 본다

    // M3.5.3: PDF/사진 자동 분기 (mixerUpload 모듈 활용)
    // V9.32: 동적 import 실패를 삼키지 않는다 — 새 버전 배포 후 캐시가 옛 청크를 가리키면
    //   여기서 예외가 나고 함수가 조용히 죽어 화면이 "처리 중"에서 영영 멈춘다(사용자 신고 2026-07-31,
    //   OBWH 2702W). 실패하면 이유를 화면에 띄우고 새로고침을 안내한다.
    let detectFileType, extractPdfText, parsePdfContainers, ocrImageContainers, resolveAiKey;
    try {
      ({ detectFileType, extractPdfText, parsePdfContainers, ocrImageContainers } = await import('../mixerUpload.js'));
      ({ resolveAiKey } = await import('../gemini.js'));   // 3.43: 공용 키(검수사 부담) → 개인 키
    } catch (impErr) {
      setStatus(`❌ 업로드 모듈을 불러오지 못했습니다 — 앱이 새 버전으로 갱신되었습니다.\n화면을 새로고침한 뒤 다시 올려 주세요.\n(${impErr?.message || impErr})`);
      if (listRef.current) listRef.current.value = '';
      return;
    }
    const geminiKey = await resolveAiKey();   // 3.43: 공용 키 → 개인 키

    //  3.50-02: 일반 리스트를 먼저, 캔슬 리스트를 나중에 — 섞어 올렸을 때 대화상자 순서에 따라 캔슬이 먼저 돌아 «이미 빠짐» 이 되고 뒤 리스트가 도로 넣는 것을 막는다(감사 지적).
    const _ordered = Array.from(files).sort((a, b) => (isCancelListName(a.name) ? 1 : 0) - (isCancelListName(b.name) ? 1 : 0));
    for (const file of _ordered) {
      try {
        if (cancelListKind(file.name) === 'mixed') {   // 캔슬·추가 한 파일 — 앱은 시트를 못 가른다
          results.push(`ℹ️ ${file.name}: 캔슬·추가 혼합 리스트 — 앱에서 처리하지 않습니다(수집기가 취소·추가를 갈라 적고, 캔슬만 든 파일을 올리면 뺍니다)`);
          continue;
        }
        const ftype = await detectFileType(file);
        let records = [];

        if (ftype === 'pdf') {
          // PDF 처리
          setStatus(`📄 ${file.name} PDF 분석 중...`);
          const text = await extractPdfText(file);
          const parsed = parsePdfContainers(text);
          records = Object.values(parsed.containers || {});
          if (records.length === 0) {
            results.push(`❌ ${file.name}: PDF에서 컨번호 인식 실패`);
            continue;
          }
        } else if (ftype === 'image') {
          // 사진 OCR
          setStatus(`📷 ${file.name} 사진 분석 중 (Gemini Vision)...`);
          if (!geminiKey) {
            results.push(`❌ ${file.name}: Gemini API 키 없음 (🔑 관리자에게 알려 주세요)`);
            continue;
          }
          try {
            const parsed = await ocrImageContainers(file, geminiKey);
            records = Object.values(parsed.containers || {});
            if (records.length === 0) {
              results.push(`❌ ${file.name}: 사진에서 컨번호 인식 실패 (선명한 사진 권장)`);
              continue;
            }
          } catch (e) {
            results.push(`❌ ${file.name} 사진 OCR 실패: ${e.message}`);
            continue;
          }
        } else {
          // 엑셀/CSV (기존 로직)
          const buf = await file.arrayBuffer();
          // V9.22: RZOR 덱 스토우지 플랜(rzdf_ship_*.xls, 시트 A~E-DECK) 감지 → 플랜으로 저장(리스트 아님)
          //   V9.31: 파일명이 rzdf_ 이거나 RZOR 선박일 때만 검사한다. 종전엔 모든 리스트 파일을
          //   cellStyles:true(스타일 전체 파싱)로 통째 읽어 — 큰 CLL(OBWH 2702W 등)에서 업로드가
          //   "처리 중"에서 수 분간 멈춘 것처럼 보였다(사용자 신고 2026-07-31). 무관한 파일엔 건너뛴다.
          //   3.67: 검수사 STOWAGE PLAN(마감텔리 PLAN.xlsx 양식) 도 덱플랜이다 — 선적 탭에서 올리면 loading/stowagePlan 이 된다.
          const _mayBeDeckPlan = /rzdf|deck|stowage|plan\.xlsx$/i.test(file.name) ||
            /RZOR|RIZHAO/i.test(`${voyage?.info?.vsl || ''} ${voyageKey || ''}`);   // 3.67: 선박명은 «RIZHAO ORIENT» 라 RZOR 만 보면 늘 거짓이었다(감사 지적)
          let _deckPlanStop = false;   // 3.67: 덱플랜으로 감지됐는데 0대면 리스트로 흘리지 않는다(선적 리스트에 컨이 섞인다)
          try {
            if (!_mayBeDeckPlan) throw new Error('skip-deckplan');
            const XLSX0 = await loadSheetJS();
            const wb0 = XLSX0.read(new Uint8Array(buf.slice(0)), { type: 'array', cellStyles: true });   // V9.22-02: 회색(불가) 구역 구분
            if (isDeckPlanWorkbook(wb0)) {
              const plan0 = parseDeckPlanWorkbook(wb0, XLSX0);
              if (plan0.total > 0) {
                // 3.67: 검수사 STOWAGE PLAN 은 선적 그림이다 — 양하 탭에서 올려도 loading 노드로 간다(선사 rzdf 를 소리 없이 덮지 않는다, 감사 지적).
                const _tgtMode = plan0._fmt === 'checker' ? 'loading' : mode;
                await fbSetStowagePlan(voyageKey, _tgtMode, plan0);
                logWork('덱 플랜 올리기', { voyageKey, mode: _tgtMode });
                results.push(`✅ 🗺 ${file.name}: ${_tgtMode === 'loading' ? '선적' : '양하'} 덱 플랜 ${plan0.decks.map(d => `${d.deck}${d.slots.length}`).join('/')} = ${plan0.total}대${_tgtMode !== mode ? ' (검수사 STOWAGE PLAN 은 선적 탭 그림이라 선적에 저장했습니다)' : ''}`);
                continue;
              }
              _deckPlanStop = true;
              results.push(`❌ 🗺 ${file.name}: 덱 플랜 양식인데 컨을 한 대도 못 읽었습니다 — 리스트로 넣지 않았습니다(양식 확인)`);
            }
          } catch (e0) { if (e0 && e0.viewOnly) throw e0; /* 덱 플랜 아님 → 리스트 흐름 계속 (3.60-19: 조회만 거부는 삼키지 않는다 — 감사 M2) */ }
          if (_deckPlanStop) continue;
          const parseResult = await parseListExcel(buf);
          records = parseResult.records || [];
          if (records.length === 0) {
            if (/cbf|booking|bkg|confirm/i.test(file.name)) {
              results.push(`ℹ️ ${file.name}: 예약 양식 (Booking) — 컨번호 없음, 정상`);
            } else {
              results.push(`❌ ${file.name}: 컨번호 인식 실패 (양식 확인 필요)`);
            }
            continue;
          }
        }

        //  ★ 3.50-02 (검수사 «켄슬 리스트를 받아 놓고도 왜 캔슬을 안시키고» · «선적 13개 캔슬»): 캔슬 리스트는 **빼라는 목록**이다 —
        //    더하지 않고 그 컨번호를 리스트에서 뺀다(판정·제거는 utils 한 벌 isCancelListName·removeCancelledFromMap). 실측 SWSP 2609S 13대.
        if (isCancelListName(file.name)) {
          const _cns = records.map((r) => r.cn).filter(Boolean);
          const _cur = Object.keys(cnMap).length;
          const _hit = _cns.filter((cn) => cnMap[String(cn || '').replace(/[\s-]/g, '').toUpperCase()]).length;
          //  파일명만 보고 빼는 일이라 한 번 묻는다 — 절반 넘게 빠지면 «취소 리스트가 맞는지» 를 같이 묻는다(취소를 반영한 최종본을 잘못 올린 경우).
          const _half = _cur > 0 && _hit * 2 >= _cur;
          const ok = window.confirm(`🚫 캔슬 리스트로 읽었습니다 — ${file.name}\n\n취소 ${_cns.length}대 중 현재 ${mode === 'discharge' ? '양하' : '선적'} 리스트(${_cur}대)에 있는 ${_hit}대를 리스트에서 뺍니다.` +
            (_half ? '\n\n⚠ 리스트의 절반 이상이 빠집니다 — 취소 리스트가 맞습니까? (취소를 반영한 최종 리스트라면 [취소]를 누르고 파일 이름에서 «캔슬·취소» 를 빼서 올리세요)' : '') + '\n\n진행하시겠습니까?');
          if (!ok) { results.push(`↩ ${file.name}: 캔슬 리스트 처리 취소(아무것도 빼지 않음)`); continue; }
          const { removed, notFound } = removeCancelledFromMap(cnMap, _cns);
          _cancelRemoved += removed.length;
          results.push(`🚫 캔슬 리스트 ${file.name}: 취소 ${_cns.length}대 — 리스트에서 ${removed.length}대 뺌` +
            (notFound.length ? (removed.length ? ` · ${notFound.length}대는 리스트에 없었음(이미 빠짐)` : ` · ${notFound.length}대 전부 이 리스트에 없음(이미 반영된 리스트이거나 양하/선적 탭이 다를 수 있음)`) : ''));
          continue;
        }
        // 공통: cnMap에 병합 (skipExisting이면 기존 컨번호는 건너뜀)
        // 2.06-10 (2719E 실측 — 검수사가 올린 세관 Excel 148건이 _source 공란): 인앱 업로드는 파일명을
        //   안 실어서, 세관리스트(Excel_타임스탬프)를 올려도 세관 기준 판정(sealIssuesOf hasCustoms)이
        //   인식 못 하고 «세관리스트를 첨부해 주세요»가 계속 떴다. 파일명을 _source 로 싣는다 —
        //   fbSaveListRecords 가 이걸로 sl_src(채택 씰 출처)·sl_conflict 출처를 기록한다.
        const _fop = opFromListFileName(file.name);   // 3.60-21: 선사별 리스트는 파일 이름이 선사 — 리스트에 선사 칸이 없으면 이름으로
        for (const r of records) {
          if (!r.cn) continue;
          r._source = file.name;
          if (_fop && !(r.op && String(r.op).trim())) { r.op = _fop; r._opFromFile = true; }
          if (cnMap[r.cn]) {
            if (skipExisting) continue;  // 신규만 모드 → 기존 유지
            // M8.08: 스마트 병합 — 새 값(주로 세관리스트)이 비어있으면 기존 값(선사리스트) 보존.
            //   작업 순서 EDI→선사→세관: 세관이 마지막이라 온도(빈값)가 선사 온도를 덮던 문제.
            //   실번호는 더 완전한(긴) 쪽 유지 — 세관 20자 컷 vs 선사 완전값.
            const prev = cnMap[r.cn];
            const merged = { ...prev };
            for (const [k, v] of Object.entries(r)) {
              if (v === '' || v == null) continue;          // 빈 새 값은 기존 보존
              if (k === 'tmp' && (v === '' || r.tmp_missing)) continue;  // 빈 온도 보존
              if (k === 'op' && r._opFromFile && prev.op && String(prev.op).trim() && !prev._opFromFile) continue;   // 3.60-21 감사 M-2: 파일명 선사는 세관 선사부호·앞 파일의 선사를 덮지 않는다
              if (k === '_opFromFile' && prev.op && String(prev.op).trim() && !prev._opFromFile) continue;
              if (k === 'op' && !r._opFromFile) merged._opFromFile = false;   // 실제 선사 칸이 들어오면 파일명 표식을 지운다(감사 M-2b)
              merged[k] = v;
            }
            //  ★ 4.49 — 실번호 병합은 utils.mergeUploadSeal 한 벌(서로 다르면 둘 다 «다른 자료 실» · 큰 실은 세관 값 · 연막검사 smoke_seal449 가 실자료로 부른다).
            Object.assign(merged, mergeUploadSeal(prev, r, file.name));
            // 온도: 기존(선사)에 유효 온도 있으면 보존.
            const prevTmp = String(prev.tmp || '').trim();
            if (prevTmp && !prev.tmp_missing) { merged.tmp = prev.tmp; merged.tmp_missing = false; }
            merged._source = file.name;   // 2.06-10: 마지막으로 이 컨을 덮은 파일 — _source 의 정의 그대로
            cnMap[r.cn] = merged; _upCns.add(r.cn);
          } else {
            added++;
            cnMap[r.cn] = r; _upCns.add(r.cn);
          }
        }
        const typeLabel = ftype === 'pdf' ? '📄 PDF' : ftype === 'image' ? '📷 사진' : '📊 엑셀';
        results.push(`✅ ${typeLabel} ${file.name}: +${records.length}대`);
      } catch (e) {
        results.push(`❌ ${file.name}: ${e.message}`);
      }
    }

    // TallyOne 1.11: **반대 방향 리스트 배제** — 수동 업로드에도 같은 방어를 건다.
    //   자동등록(autoRegApi)만 막으면, 같은 폴더의 합본을 손으로 올렸을 때 그대로 합산된다.
    //   레코드의 POL/POD 로 반대 방향이 확정된 것만 뺀다(근거 없으면 유지). 뺐으면 화면에 알린다 —
    //   말없이 줄어들면 검수사가 리스트가 모자란 줄 알고 다시 올린다.
    // 2.08-13 (검수사 «세관 리스트를 선적카드에 등록시키는 오류»): 올린 파일의 방향을 POL/POD 로
    //   판정해 현재 탭과 다르면 **묻는다**. 양하분 = POD 평택 / 선적분 = POL 평택. 자동 이동은 하지 않는다
    //   (검수사 확정 없이 남의 섹션에 쓰면 더 큰 사고 — 확인 대화 후 진행/취소만).
    {
      const _vals = Object.values(cnMap);
      const _disN = _vals.filter(r => isPyeongtaekPort(r?.pod)).length;
      const _loaN = _vals.filter(r => isPyeongtaekPort(r?.pol)).length;
      const _guess = (_disN > _loaN * 2 && _disN >= 5) ? 'discharge'
        : (_loaN > _disN * 2 && _loaN >= 5) ? 'loading' : '';
      if (_guess && _guess !== mode) {
        const _kr = (m) => (m === 'discharge' ? '양하' : '선적');
        const ok = window.confirm(
          `⚠ 방향이 달라 보입니다\n\n올린 파일: ${_kr(_guess)}분 (평택 ${_guess === 'discharge' ? '양하(POD)' : '선적(POL)'} ${Math.max(_disN, _loaN)}대)\n` +
          `지금 화면: ${_kr(mode)} 탭\n\n이대로 ${_kr(mode)}에 등록하면 자료가 섞입니다.\n` +
          `취소하고 ${_kr(_guess)} 탭에서 올리시겠어요?\n\n[확인] 취소 · [취소] 그대로 진행`);
        if (ok) { setStatus(`↩ 등록 취소 — ${_kr(_guess)} 탭으로 이동해 다시 올려 주세요.`); if (listRef.current) listRef.current.value = ''; return; }
      }
    }
    const dirDropped = Object.keys(cnMap).filter(cn => isOppositeDirRecord(cnMap[cn], mode));
    dirDropped.forEach(cn => { delete cnMap[cn]; });
    if (dirDropped.length) {
      results.push(`↩️ ${mode === 'discharge' ? '선적' : '양하'} 리스트 ${dirDropped.length}대 제외 — ${mode === 'discharge' ? 'POL' : 'POD'}만 평택인 컨은 이 화면 몫이 아닙니다`);
    }
    //  ★ 5.31-02 (KKLC 2611N «다른 터미널까지 읽어 들입니다») — 배 전체 리스트의 타항분을 뺀다. 수집기 자동등록과 같은 기준(EDI 평택분)·한 벌 listOtherPortDrops.
    {
      const _oth = listOtherPortDrops(cnMap, mode, sec.ediContainers, sec.completed);
      if (_oth.length) {
        const _pc = {};
        _oth.forEach((cn) => { const p = String((mode === 'discharge' ? cnMap[cn].pod : cnMap[cn].pol) || '').toUpperCase(); _pc[p] = (_pc[p] || 0) + 1; delete cnMap[cn]; });
        results.push(`↩️ 다른 항구 ${_oth.length}대 제외 — ${Object.entries(_pc).sort((a, b) => b[1] - a[1]).map(([p, n]) => `${p} ${n}`).join(' · ')} (평택 ${mode === 'discharge' ? '양하' : '선적'}분만 남김)`);
      }
    }

    //  3.50-02(감사): «교체» 를 골랐는데 새로 들어온 컨이 0 이면(예약 양식·인식 실패·캔슬·추가 혼합 파일뿐) 빈 리스트를 통째로 쓰지 않는다.
    if (startMapReplaced && added === 0 && !_cancelRemoved) {
      setStatus(results.join('\n') + '\n\n새로 들어온 컨이 없어 기존 리스트를 교체하지 않았습니다.');
      if (listRef.current) listRef.current.value = '';
      return;
    }
    //  3.50-02: 캔슬 리스트만 올렸으면 새로 들어온 컨이 없다 — 기존 리스트 전부를 EDI 와 다시 대조하는 검토 모달(실측 SWSP 무게차 144건)을 띄우지 않고 곧장 저장한다.
    //    뺀 것이 없으면 저장도 하지 않는다(빈 리스트를 통째로 쓰는 일 방지 — 감사 지적).
    if (_allCancel) {
      if (!_cancelRemoved) { setStatus(results.join('\n') + '\n\n뺀 컨이 없어 리스트를 바꾸지 않았습니다.'); if (listRef.current) listRef.current.value = ''; return; }
      try {
        const _r = await fbSaveListRecords(voyageKey, mode, cnMap);
        logWork('캔슬 리스트 올리기', { voyageKey, mode });
        setStatus(results.join('\n') + `\n\n전체 ${Object.keys(cnMap).length}대 (캔슬로 ${_cancelRemoved}대 뺌)` + (_r && _r.kept ? `\n⚠ 검수 흔적(메모·사진·규격 확정 등)이 있어 남긴 컨 ${_r.kept}대 — 상세 화면에서 확인하세요` : ''));
      } catch (e) {
        setStatus(`❌ 리스트 저장 실패 — ${e?.message || e}\n다시 시도하거나 이 메시지를 개발자에게 알려 주세요.`);
      }
      if (listRef.current) listRef.current.value = '';
      return;
    }
    //  ★ 3.66-04 — 번호 오타 짝(같은 실번호를 딱 둘이 갖고 한쪽만 검산이 틀림)은 오타 쪽을 뺀다 — 수집기 자동등록(autoRegApi)과 같은 한 벌.
    //    빼지 않는 것 — 완료 기록이 있는 번호(현장이 그 번호로 끝냈다) · 실 EDI 가 담은 번호(리스트로 만든 가상 EDI 는 빼고 — 그것이 RZOR 의 오타다).
    //    저장하는 길에서만 한다(캔슬만·새 컨 0 으로 저장 없이 끝나는 길에 «제외» 줄이 나오지 않게 — 감사 지적).
    const _typoKeep = new Set(Object.keys(sec.completed || {}));
    Object.entries(sec.ediContainers || {}).forEach(([k, e]) => { if (!(e && e._virtualFromList)) _typoKeep.add(k); });
    const _typoTw = listTypoTwins(cnMap, _typoKeep);
    _typoTw.forEach((t) => { delete cnMap[t.typo]; });
    if (_typoTw.length) {
      results.push(`✂ 번호 오타 ${_typoTw.length}대 제외 — ${_typoTw.map((t) => `${t.typo}→${t.real}`).join(', ')} (같은 실번호 · 체크디지트가 틀린 쪽 · 세관 코드 CND 후보)`);
    }
    //  ★ 5.39 — 리스트 들어오는 문(utils.listGateForSave 한 벌 — 수집기 합본·자동등록과 같은 판정).
    //    ① 같은 선사 리스트가 개정되어 번호가 바뀌었는데 EDI 가 옛 번호면 옛 번호 컨은 버리고 그 EDI 자리를 새 번호 컨이 이어받는다(풀 = 실·선사·규격 1대1 · 엠티 = 같은 묶음 빈자리에 임의로 · 터미널 계획이 있으면 그 번호가 이긴다)
    //    ② 터미널 선적 계획(카토스·동방)이 있으면 어긋난 EDI 칸만 터미널 번호·자리로 고친다 ③ 검산 틀린 번호는 세는 컨으로 받지 않는다(완료 기록은 남긴다).
    //    검수사 2026-12-05 09:38 «변경된 컨은 버립니다. 그리고 빈자리에 임의로 새로운컨을 넣습니다» · 09:49 «두터미널 자료로 EDI를 다시 생성합니다» · 06:11 «검산이 틀린 번호는 세는 컨으로 받지 않고».
    const _lg = listGateForSave(cnMap, { savedRecords: sec.records || {}, edi: sec.ediContainers || {}, completed: sec.completed || {}, plan: mode === 'loading' ? termPlanLoadOf(voyage) : null, mode, uploaded: _upCns });
    cnMap = _lg.map;
    const _ediAfter = _lg.ediAfter;
    const _ckBadL = _lg.ckBad;
    if (_lg.pairs.length) results.push(`🔁 선사 번호 변경 ${_lg.pairs.length}대 — 옛 번호를 버리고 EDI 자리를 새 번호로 이음: ${_lg.pairs.slice(0, 8).map((p) => `${p.from}→${p.to}`).join(', ')}${_lg.pairs.length > 8 ? ' …' : ''}`);
    if (_lg.termFixes.length) results.push(`🛠 터미널 자료로 EDI 고침 ${_lg.termFixes.length}대`);
    if (Object.keys(_lg.cancelSusp || {}).length) results.push(`⚠ 계획·리스트에 없음(캔슬 의심) ${Object.keys(_lg.cancelSusp).length}대 — 대수에서 뺌`);
    if (Object.keys(_ckBadL).length) results.push(`⛔ 검산 틀림 ${Object.keys(_ckBadL).length}대 — 세는 컨에서 뺌: ${Object.keys(_ckBadL).join(', ')}`);
    //  저장 뒤 EDI·검산 기록을 함께 적는다(검토 창을 거쳐 저장하는 길도 같은 것을 부른다).
    const _afterListSave = async () => {
      const out = [];
      if (_ediAfter) { await fbSaveEdiContainers(voyageKey, mode, _ediAfter); out.push(`EDI 칸 ${_lg.pairs.length + _lg.termFixes.length}대 고쳐 저장`); }
      if (Object.keys(_ckBadL).length) { await fbMergeCkBad(voyageKey, mode, _ckBadL); out.push(`검산 틀림 ${Object.keys(_ckBadL).length}대 기록`); }
      if (Object.keys(_lg.cancelSusp || {}).length) { await fbMergeCancelSusp(voyageKey, mode, _lg.cancelSusp); out.push(`캔슬 의심 ${Object.keys(_lg.cancelSusp).length}대 기록`); }
      return out.length ? `\n${out.join(' · ')}` : '';
    };
    // M3.5.4-fix2: 충돌 검출 — EDI vs 리스트 비교
    const ediMap = _ediAfter || sec.ediContainers || {};
    const newRecords = {};
    Object.values(cnMap).forEach(r => {
      // 신규 업로드된 것만 비교 (기존 records에 없던 것)
      if (r.cn) newRecords[r.cn] = r;
    });

    const unmatched = [];      // EDI에 없는 컨번호
    const weightDiffs = [];    // 무게 차이 1톤 이상
    const sealDiffs = [];      // 실번호 불일치

    Object.values(newRecords).forEach(r => {
      const ediC = ediMap[r.cn];
      if (!ediC) {
        // EDI에 없는 컨 (단, 기존에 records로 있던 것은 이미 처리된 거니 신규만)
        const wasInRecords = (sec.records || {})[r.cn];
        if (!wasInRecords) {
          unmatched.push({ cn: r.cn, sl: r.sl || '', wt: r.wt || 0, iso: r.iso || '', fe: r.fe || '' });
        }
        return;
      }
      // 무게 차이
      const ediW = parseInt(ediC.wt, 10) || 0;
      const lrW = parseInt(r.wt, 10) || 0;
      if (ediW > 0 && lrW > 0 && Math.abs(ediW - lrW) >= 1000) {
        weightDiffs.push({ cn: r.cn, ediW, listW: lrW });
      }
      // 실번호 불일치 (EDI에 sl 있고 리스트에도 있는데 다름)
      const ediSl = String(ediC.sl || '').trim();
      const lrSl = String(r.sl || '').trim();
      //  ★ 4.88 — 실번호 비교 한 벌(utils.sealSameLoose — 4.87 «알파벳만 빠진 실은 같은 실»). 글자 그대로(!==) 견주어 TMPZ 2038E EAS 17대(ES02273964 ↔ 02273964)가 충돌 창에 떴다.
      if (ediSl && lrSl && !sealSameLoose(ediSl, lrSl)) {   // 4.88
        sealDiffs.push({ cn: r.cn, ediSl, listSl: lrSl });
      }
    });

    const totalConflicts = unmatched.length + weightDiffs.length + sealDiffs.length;

    if (totalConflicts > 0) {
      // 충돌 있음 → 모달로 검수원에게 확인
      setStatus(results.join('\n') + `\n\n⚠️ 검토 필요 ${totalConflicts}건 — 확인 후 저장`);
      setConflictData({
        afterSave: _afterListSave,   // 5.39: EDI 고침·검산 기록
        cnMap,             // 임시 저장 (적용 시 사용)
        results,
        added,
        conflicts: { unmatched, weightDiffs, sealDiffs },
      });
      if (listRef.current) listRef.current.value = '';
      return;
    }

    // 충돌 없음 → 그대로 저장
    // V9.32-02: 저장 실패(undefined 거부 등)를 삼키지 않는다 — 종전엔 여기서 예외가 나면
    //   함수가 조용히 죽어 "처리 중"이 영영 남았다(OBWH 2702W 재현 확정).
    try {
      await fbSaveListRecords(voyageKey, mode, cnMap);
      logWork('리스트 올리기', { voyageKey, mode });
      let _ax = '';
      try { _ax = await _afterListSave(); } catch (e) { _ax = `\n⚠ 리스트는 저장했지만 EDI 고침·검산 기록을 못 적었어요 — ${e?.message || e}`; }
      setStatus(results.join('\n') + `\n\n전체 ${Object.keys(cnMap).length}대 (신규 ${added})` + _ax);
    } catch (e) {
      setStatus(`❌ 리스트 저장 실패 — ${e?.message || e}\n다시 시도하거나 이 메시지를 개발자에게 알려 주세요.`);
    }
    if (listRef.current) listRef.current.value = '';
  };

  // M3.5.4-fix2: 충돌 검토 결과 적용
  const applyConflictResolution = async (resolution) => {
    if (!conflictData) return;
    const { cnMap, results, added } = conflictData;
    const ediMap = sec.ediContainers || {};
    const finalMap = { ...cnMap };

    // 1. EDI에 없는 컨: ignore면 제거, add면 유지
    resolution.unmatchedActions.forEach(a => {
      if (a.action === 'ignore') {
        delete finalMap[a.cn];
      }
      // add는 그대로 두면 됨 (이미 cnMap에 있음)
    });

    // 2. 무게: 'edi' 선택 시 EDI 무게로, 'list'면 리스트 무게 그대로
    resolution.weightActions.forEach(a => {
      //  3.60-08: 제자리 수정 금지 — 저장 실패 뒤 선택을 바꿔 다시 누르면 앞 선택(EDI 값)이 남아 있었다(감사 지적).
      if (a.action === 'edi' && finalMap[a.cn]) {
        finalMap[a.cn] = { ...finalMap[a.cn], wt: a.ediW };
      }
      // list는 그대로 (이미 리스트 값)
    });

    // 3. 실번호: 'edi' 선택 시 EDI 실번호로
    //    4.49 감사(중-1) — EDI 를 고르면 큰 실(sl·sl_orig)을 EDI 값으로 · 출처 «EDI» · 리스트 값은 «다른 자료 실»(sl_conflict)로 남긴다.
    //      종전엔 sl 만 바꿔 «고친 기록 없이 sl ≠ sl_orig»(옛 꼴)가 생기고 sl_src 가 세관 파일이면 EDI 값에 «세관» 표시가 붙었다.
    resolution.sealActions.forEach(a => {
      if (a.action === 'edi' && finalMap[a.cn]) {
        const cur = finalMap[a.cn];
        const hist = Array.isArray(cur.sl_conflict) ? [...cur.sl_conflict] : [];
        const nk = (x) => String(x || '').toUpperCase().replace(/[\s\-]/g, '');
        if (a.listSl && !hist.some((h) => h && nk(h.sl) === nk(a.listSl))) hist.push({ sl: String(a.listSl), src: String(cur.sl_src || cur._source || '') });
        if (a.ediSl && !hist.some((h) => h && nk(h.sl) === nk(a.ediSl))) hist.push({ sl: String(a.ediSl), src: 'EDI' });
        finalMap[a.cn] = { ...cur, sl: a.ediSl, sl_orig: a.ediSl, sl_src: 'EDI', sl_conflict: hist };
      }
    });

    //  3.60-08: 저장이 멈추면(기존 리스트 못 읽음 등) 말한다 — 종전엔 try 가 없었다. 상태 글은 검토 창 뒤에 가려지므로 알림으로도 띄운다(감사 지적).
    //    검토 창은 그대로 둔다 — 같은 선택으로 다시 [적용]을 누르면 된다.
    try { await fbSaveListRecords(voyageKey, mode, finalMap); }
    catch (e) {
      const _m = `❌ 리스트 저장 실패 — ${e?.message || e}`;
      setStatus(_m); alert(_m + '\n\n검토 창은 그대로 두었어요 — 다시 [적용]을 누르면 됩니다.');
      return;
    }
    logWork('리스트 올리기', { voyageKey, mode });
    const ignoredCount = resolution.unmatchedActions.filter(a => a.action === 'ignore').length;
    let _ax = '';
    try { _ax = conflictData.afterSave ? await conflictData.afterSave() : ''; }
    catch (e) { _ax = `\n⚠ EDI 고침·검산 기록을 못 적었어요 — ${e?.message || e}`; }
    setStatus(results.join('\n') + `\n\n✅ 저장 완료 — 전체 ${Object.keys(finalMap).length}대${ignoredCount > 0 ? ` (무시 ${ignoredCount}대)` : ''}` + _ax);
    setConflictData(null);
  };

  const _handleXrayUploadCore = async (files) => {
    if (!files || files.length === 0 || mode !== 'discharge') return;
    setStatus(`${files.length}개 파일 처리 중...`);
    let cnObj = { ...(sec.xrayList || {}) };
    let added = 0;
    for (const file of Array.from(files)) {
      try {
        const buf = await file.arrayBuffer();
        //  2.26: 세관 파일 6열을 그대로 담는다 — 선사SEAL·화물구분·규격·도착예정지.
        //    `xrayList[cn]` 은 원래부터 객체({at})고 읽는 쪽은 truthy 검사만 하므로 파급 0.
        //    ⚠ 이미 있는 컨도 **덮지 말고 채운다** — 다시 올렸을 때 새 열이 붙게.
        const { containers, rows } = await parseXrayList(buf);
        const byCn = new Map((rows || []).map(r => [r.cn, r]));
        containers.forEach(cn => {
          const r = byCn.get(cn) || null;
          const prev = cnObj[cn];
          if (!prev) added++;
          cnObj[cn] = {
            at: (prev && prev.at) || Date.now(),
            ...(prev || {}),
            ...(r ? { seal: r.seal || '', kind: r.kind || '', iso: r.iso || '', dest: r.dest || '' } : {}),
          };
        });
      } catch (e) { console.warn('[X-RAY] 파일 파싱 실패 — 이 파일은 건너뜀:', file.name, e); }  // V9.57: 조용한 실패 금지
    }
    await fbSaveXrayList(voyageKey, cnObj);
    logWork('XRAY 리스트 올리기', { voyageKey, mode: 'discharge' });
    setStatus(`✅ X-RAY: +${added}대 (전체 ${Object.keys(cnObj).length}대)`);
    if (xrayRef.current) xrayRef.current.value = '';
  };
  //  3.60-19 (감사 M1·2차 시뮬 2): 업로드가 던지면(조회만 문지기·저장 실패) «처리 중…» 이 남지 않게 — 실패를 상태 글로 말한다.
  const handleXrayUpload = async (files) => { try { await _handleXrayUploadCore(files); } catch (e) { console.error('[X-RAY 업로드] 실패:', e); setStatus(`❌ X-RAY 리스트 업로드 실패 — ${e && e.message ? e.message : e}`); } };

  // 양하/선적 섹션 추가 (다른 모드)
  const otherMode = mode === 'discharge' ? 'loading' : 'discharge';
  const hasOther = !!voyage[otherMode];
  // M6.46: 다른 mode 섹션 추가 시 voy 입력
  const [otherVoyInput, setOtherVoyInput] = useState('');

  // ★ 4.00 — 출력 센터(통합 출력 허브)는 독의 「출력」 단추로 옮겼다(항차 화면 VoyagePage 가 연다). 이 탭은 **올리기만** 한다.
  const [showTestLab, setShowTestLab] = useState(false);   // V9.25: 검증 모드 (검수원 '김성일'만 노출)
  const [showTools, setShowTools] = useState(false);       // 4.00: 개발·점검 도구는 접어 둔다
  const ediN = Object.keys(sec.ediContainers || {}).length;
  const listN = Object.keys(sec.records || {}).length;
  const xrayN = Object.keys(sec.xrayList || {}).length;
  const modeKoD = mode === 'discharge' ? '양하' : '선적';

  // ── 그림에 있던 셈·저장 — 속으로 옮긴 것(글은 그대로) ──
  const onStowageRegistered = () => {
    // 등록 성공 시 자동으로 모달 닫고 사용자에게 즉시 반영 안내
    setStatus('✅ 베이사전 등록 완료 — 새로고침하면 베이플랜에 반영됩니다');
  };
  const cancelConflict = () => {
    setConflictData(null);
    setStatus(prev => prev + '\n\n❌ 저장 취소됨');
  };
  // V7.94-03: EDI/리스트에 없는 X-RAY 컨번호 노출 + V7.94-04: 잔존 키 정리 버튼
  //   업로드는 누적(merge) 방식 — 이전 업로드의 옛 키가 안 지워져 미매칭 잔존 발생 (사용자 제보)
  const cnSet = new Set([...Object.keys(sec.ediContainers || {}), ...Object.keys(sec.records || {})]);
  const um = Object.keys(sec.xrayList || {}).filter(cn => !cnSet.has(cn));
  const cleanUnmatched = async () => {
    if (!window.confirm(`미매칭 X-RAY ${um.length}대를 리스트에서 삭제합니다.\n${um.join(', ')}\n\n(EDI/리스트에 없는 번호 — 이전 업로드 잔존/오타)\n진행할까요?`)) return;
    const kept = {};
    Object.entries(sec.xrayList || {}).forEach(([cn, v]) => { if (cnSet.has(cn)) kept[cn] = v; });
    try { await fbSaveXrayList(voyageKey, kept); logWork('미매칭 XRAY 지움', { voyageKey, mode: 'discharge', cns: um }); setStatus(`🧹 미매칭 X-RAY ${um.length}대 삭제 — 남은 ${Object.keys(kept).length}대`); }
    catch (e) { setStatus(`❌ 미매칭 삭제 실패 — ${e && e.message ? e.message : e}`); }   // 3.60-19
  };
  const addOtherSection = async () => {
    const upVoy = otherVoyInput.trim().toUpperCase();
    if (!upVoy) {
      setStatus('❌ 항차 번호를 입력해주세요');
      return;
    }
    const patch = {};
    if (otherMode === 'discharge') patch.voy_d = upVoy;
    else patch.voy_l = upVoy;
    //  3.60-19 (2차 시뮬 1): 섹션을 먼저 만든다 — 조회만 문지기가 여기서 던지면 항차번호만 남는 반쪽 쓰기가 없다.
    try { await fbSaveSectionData(voyageKey, otherMode, { _created: Date.now() }); }
    catch (e) { alert(`섹션을 만들지 못했습니다 — ${e && e.message ? e.message : e}`); return; }
    await fbUpdateVoyageInfo(voyageKey, patch);
    setOtherVoyInput('');
    logWork('항차 추가', { voyageKey, mode: otherMode });
    setMode(otherMode);
  };
  const execOnly = isExecOnly(inspector);
  const isOwnerDev = inspector === '김성일';   // 검증 모드·점검 도구는 검수원 '김성일'만
  const drop = useOneDrop(mode, handleEdiUpload, handleListUpload, handleXrayUpload);

  return {
    voyageKey, mode, voyage, inspector, status, conflictData, choiceState, stowagePdfFile,
    setStowagePdfFile, ediRef, listRef, cameraRef, xrayRef, rawMeta, handleReprocess, handleEdiUpload,
    handleListUpload, handleXrayUpload, applyConflictResolution, otherMode, hasOther, otherVoyInput,
    setOtherVoyInput, showTestLab, setShowTestLab, showTools, setShowTools, ediN, listN, xrayN, modeKoD,
    onStowageRegistered, cancelConflict, um, cleanUnmatched, addOtherSection, execOnly, isOwnerDev, drop,
  };
}
