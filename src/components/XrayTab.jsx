// X-RAY 조회 + 세관봉인 확인서 인쇄 — 검수사 시안 「Xray-Integrated-Dashboard-Print」 대응 (TallyOne 2.26)
//
//   검수사 확정 2026-08-24 —
//     «XRAY 실번호는 미리 입력 할수도 있고 현장에서 달면서 입력 할수도 있습니다. 그때 봉인자 입력을 받으면 됩니다.»
//     «앱을 사용하지 않고 양식만 출력할때는 수동으로 봉인자를 입력 할수 있게 해야 합니다.»
//     «기본 출력리스트는 만들어집니다. 다만 **실번호 봉인자 둘만** 기록이 되어 있거나 안되어 있을수 있습니다.»
//     «출력시 화면 상단에 **선박명 + XRAY리스트** 라고 표기 됩니다.»
//     «순서는 **베이별순 + 우선양하순**» · «최소 크기가 넘어가면 2장 … 40대라면 20대 20대»
//     «화물구분은 그대로 두면 됩니다. **XRAY조회시+출력시에만** 구분 하면 됩니다.»
//
//   ★ 이 화면의 설계 축은 하나다 — **양식은 두 가지로 쓰인다.**
//     ① 앱으로 채워 출력  ② 백지로 뽑아 현장에서 손으로 적음
//     그래서 값이 없는 칸은 «빈칸»이 아니라 **손글씨가 들어갈 밑줄 칸**으로 찍는다.
//
//   ★ TallyOne 2.39 (2026-08-25) — 위 4행 «그때 봉인자 입력을 받으면 됩니다» 를 **이제 실제로 구현했다.**
//     ⚠ 그 문장은 2.26 부터 이 주석에 적혀 있었는데 코드가 없었다. `xs.sealer` 는 읽기만 하고
//       쓰는 곳이 저장소에 한 곳도 없었고, 매뉴얼(helpData)은 «저절로 들어갑니다»라고 이미 적어 두었다.
//       그래서 검수사가 2026-08-25 에 **같은 요청을 다시** 해야 했다. 적어 두는 것은 구현이 아니다.
//     검수사 확정 2026-08-25 —
//       *«봉인번호 저장과 양하완료 버튼이 2개가 있어 봉인자를 저절로 수정할수 있습니다. 같은 검수사가 아니라면»*
//       *«XRAY 실번호를 입력할때 봉인자 등록여부 체크칸을 만들어 주세요 … 현장에서 봉인을 다 못할수도 있기때문»*
//       *«출력물 한장은 사무실에 제출 … 단 마무리 될경우에만. 인계할때는 봉인한것 까지만»*
//       *«앱에서 컨번호를 조회하면 실번호와 XRAY번호를 둘다 볼수 있기 때문»* ← 미리 넣는 진짜 이유
//
//   ⛔ 앱 전반의 X-RAY 표시 판정은 건드리지 않았다(검수사 확정). 화물구분은 여기서만 쓴다.
import { viewCraneNow } from '../viewCrane.js';   // 5.76: 관리자 호기 보기
import { logWork } from '../activityLog.js';   // 5.66 «한 일»
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Printer, Search as SearchIcon, X } from 'lucide-react';
import { getPartnerName, setPartnerName, getPartnerName2, setPartnerName2, partnerChoices } from '../workerPrint.jsx';   // 4.32: 짝 이름 한 벌(카고플랜 질문 창과 같은 값)
import { sortByDischargePlan, xraySealerOf, xraySealCheckOf, inspectorAllDone } from '../utils.js';   // 4.88: X-RAY 실 점검 한 벌 · 2.39: 봉인자 판정은 공용 한 벌
import { isoShown } from '../utils.js';   // 4.20-01: 내부 풀·엠티 표식을 정본 규격 글자로 보여 준다
import { fbSetXraySeal, fbUpdateVoyageInfo, fbSubscribeInspectCheck, fbSaveInspectCheck } from '../firebase.js';
import { parseInspectCheckRows, matchInspectCheck, inspectStatusText } from '../inspectCheck.js';
import { canWorkNow, activeChoiceName } from '../workChoice.js';
import { isExecOnly } from '../staffList.js';   // 5.54 임원진은 MRN 을 고치지 않는다   // 3.59: 세관 검수예정 목록
import { NO_PORTMIS, portMisMissText, portMisMissHow, portMisCarrierOf } from '../portMisCore.js';   // 5.69: 이 항차 신고가 없는 까닭 글 한 벌 · 신고 번호의 선사 부호
import { lookPortMis, shipIdentityOf } from '../portMisMatch.js';   // 2.78: PORT-MIS 호출 한 벌(베이매트릭스 신원)                     // 2.39: 표에서 바로 봉인번호·봉인자 저장
import { resolveShipDisplayName } from './ShipIntroCard.jsx';   // 2.26-01: 선박 풀네임은 정본 한 벌로
import { openXrayListPrint } from '../inspectionList.js';        // 2.26-02: 인쇄는 검수리스트·VGM 과 같은 벌(별도 문서)
import { deckCoordMap } from '../rzorPlan.js';                   // 4.04-01: RZOR 선내위치 = 덱플랜 좌표 «덱_줄_칸»
import Xray2 from '../xray2/Xray2.jsx';   // X-RAY 봉인 새 화면 — 자료·저장·출력은 이 파일의 것을 넘겨받는다
import { isNewXrayOn, NEW_XRAY_EVENT } from '../xray2/xrayPick.js';
import { xraySaving, xraySaveOf } from '../xray2/xraySaves.js';
import CnText, { CnInline } from './CnText.jsx';   // 5.00-02: 문장 속 컨 번호도 한 벌 —   // 5.00 컨 번호 한 벌

//  세관 파일의 화물구분 4종 — 실측 64개 358행(X-RAY 252 · Sea & Air 84 · 반입후검사 14 · 즉시검사 8).
//  ⚠ 시안에는 «즉시검사»가 빠져 있었다. 실물에 있으므로 넣는다.
const KINDS = [
  { k: 'X-RAY', c: 'text-purple-300', bg: 'bg-purple-500/15 border-purple-500/25' },
  { k: 'Sea & Air', c: 'text-sky-300', bg: 'bg-sky-500/15 border-sky-500/25' },
  { k: '반입후검사', c: 'text-amber-300', bg: 'bg-amber-500/15 border-amber-500/25' },
  { k: '즉시검사', c: 'text-rose-300', bg: 'bg-rose-500/15 border-rose-500/25' },
];
const PER_PAGE = 20;   // 하한 8pt 에서 A4 가로 한 장에 들어가는 줄 수(검수사 «40대라면 20대 20대»)

const pos = (c) => (c && c.bay && c.row && c.tier
  ? `${String(c.bay).padStart(2, '0')}-${String(c.row).padStart(2, '0')}-${String(c.tier).padStart(2, '0')}`
  : '');
//  4.04-01 (검수사 2026-10-05 «XRAY실번호를 넣으면 위치표기가 안됩니다. 위치를 C_8_21 D_5_04 이런식으로 실제 위치를 넣어 주세요» · «덱플랜에 좌표가 보입니다. 그대로 넣어 주시면 될듯합니다»)
//   RZOR 은 EDI 에 베이 좌표가 없어 위치가 비었다 — 선사 덱플랜 칸(덱·줄·칸)에서 읽어 «덱_줄_칸» 으로 쓴다. 화면·인쇄·엑셀이 이 한 벌을 쓴다.
//   덱플랜에 그 컨이 없으면 종전 베이-열-단, 그것도 없으면 빈칸(= «위치 미상») 그대로다.
const posOf = (r) => (r && r.deckPos) || pos(r);

export default function XrayTab({ voyage, voyageKey, mode, containers = [], inspector = '',
                                  xrayMap = {}, xraySeals = {}, compMap = {}, portMisData = NO_PORTMIS,
                                  autoPrint = false, onPrinted = null, onOpenContainer = null, onBack = null }) {   // 4.33: autoPrint — 출력센터 «X-RAY 리스트» 가 이 탭을 숨겨 올려 [출력] 단추를 한 번 눌러 준다(인쇄 계산은 이 탭 한 벌)
  const [kindFilter, setKindFilter] = useState('');
  //  화면 고르기(«설정 → 화면») — 누르면 열린 탭이 바로 바뀐다.
  const [newOn, setNewOn] = useState(isNewXrayOn);
  useEffect(() => {
    const h = () => setNewOn(isNewXrayOn());
    window.addEventListener(NEW_XRAY_EVENT, h);
    return () => window.removeEventListener(NEW_XRAY_EVENT, h);
  }, []);
  const [q, setQ] = useState('');
  //  2.39: 표에서 바로 고친다 — 사무실에서 미리 채워 인쇄해 나가려면 컨을 하나씩 열 수 없다.
  //  편집 상태는 한 벌만 둔다(같은 순간에 두 칸을 고치지 않는다).
  const [partner, setPartner] = useState(() => getPartnerName());
  const [partner2, setPartner2] = useState(() => getPartnerName2());   // 4.64: 3갱이면 셋째 분 — 파트너가 둘   // 4.32: 같이 작업하는 분 — 로그인하지 않아도 그 이름으로 봉인자 등록
  const [bulk, setBulk] = useState({ run: false, ask: false, msg: '' });   // 4.50: «남은 컨 전부 파트너 몫으로 등록» — 진행·확인·결과 한 벌
  const [edit, setEdit] = useState(null);      // { cn, field: 'seal' | 'sealer', val }
  const [busy, setBusy] = useState('');        // 저장 중인 컨 — 두 번 눌러 두 번 쓰는 것을 막는다
  //  ★ 2.77: MRN 손입력 — PORT-MIS 에 없는 배(평택 미등록)는 여기서 적어 넣는다.
  const [mrnEdit, setMrnEdit] = useState(null);   // null=닫힘 · 문자열=편집 중인 값
  const [mrnBusy, setMrnBusy] = useState(false);
  //  ★ 3.59: 세관 «적하목록 검수예정 목록» — 검수원이 올린 xls(inspect_checklist). 양하 MRN 과 서류 상태를 여기서 읽는다.
  const [icList, setIcList] = useState({});
  const [icMsg, setIcMsg] = useState('');
  const [icLoaded, setIcLoaded] = useState(false);   // 4.33: 첫 구독 응답이 와야 머리의 MRN(검수예정 목록)이 채워진다 — 자동 출력은 그 뒤에
  useEffect(() => { try { return fbSubscribeInspectCheck((v) => { setIcList(v); setIcLoaded(true); }); } catch (e) { console.warn('[3.59] 검수예정 목록 구독 실패', e); setIcLoaded(true); return undefined; } }, []);
  const printBtnRef = useRef(null);
  const autoFired = useRef(false);
  useEffect(() => {
    if (!autoPrint || autoFired.current) return undefined;
    const t = setTimeout(() => {
      if (autoFired.current) return;
      autoFired.current = true;
      const b = printBtnRef.current;
      if (b && !b.disabled) b.click();
      else alert('세관 X-RAY 목록이 없습니다 — 업로드 탭에서 「검수업체컨테이너목록조회」 파일을 올려 주세요.');
      if (onPrinted) onPrinted();
    }, icLoaded ? 60 : 2500);
    return () => clearTimeout(t);
  }, [autoPrint, icLoaded]);
  async function uploadInspectCheck(ev) {
    const f = ev.target.files && ev.target.files[0]; ev.target.value = '';
    if (!f) return;
    setIcMsg('읽는 중…');
    try {
      const XLSX = await import('xlsx');
      const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' });
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' });
      const list = parseInspectCheckRows(rows);
      const n = await fbSaveInspectCheck(list, inspector);
      setIcMsg(`검수예정 목록 ${n}줄을 저장했습니다 — 모든 항차에 적용됩니다.`);
    } catch (e) { setIcMsg('올리지 못했습니다 — ' + (e && e.message ? e.message : e)); }
  }

  const info = voyage?.info || {};
  const stowPlan = voyage?.[mode]?.stowagePlan || null;   // 4.04-01: 이 모드의 덱플랜(양하 = 선사 rzdf)

  /* ★ 2.26-01 — **기존 출력물에서 한 칸도 빠지면 안 된다.** (검수사 실물 `OWBH_2721_XRAY2.pdf`)
       종전 양식 머리는 여섯 칸이다.
         항차/항공편명 · 운항선사 · 입항일자 · 양륙항 · 선박명 · 선박 호출부호  (+ MRN)
       2.26 첫 판은 제목 한 줄과 MRN 만 찍어 **넷을 빠뜨렸다**(운항선사·입항일자·양륙항·호출부호).
       게다가 선박명을 `info.vsl`(코드 `OBWH`)로 써서 기존 풀네임 `OCEAN BLUE WHALE` 과 달랐다. */
  //  끝난 배 — 검수 완료 · 실제 출항 · 터미널 출항 가운데 하나라도. 까닭 글에서 번호를 감출 때만 쓴다(신고 판정에는 안 쓴다).
  const shipDone = inspectorAllDone(voyage) || !!info.atdActual || /^(departed|done)$/i.test(String(info.terminalStatus || '').trim());
  const head = useMemo(() => {
    //  ★ 2.78 (검수사 «포트미스 호출 자료를 베이메트릭스 자료로 호출 바랍니다»):
    //    종전엔 **콜사인 하나로만** 찾았다 — 그런데 EDI 는 콜사인을 잘 안 준다(실측 16항차 중 1개).
    //    콜사인이 비면 조회를 한 번도 안 하고 «미등록» 으로 떨어졌다. 그것이 2.71 이 «SWTD 는
    //    평택 PORT-MIS 미등록» 이라고 **잘못 단정한** 경위다 — 실물은 있다(D7EE · 평택 · mrnOut).
    //    ⇒ 베이매트릭스 신원(콜사인·IMO·풀네임·코드)으로 찾는 공용 매처 한 벌을 쓴다.
    const code = String(info.vsl || '').toUpperCase();   // 2.78: 사전·표시용 선박코드
    const _look = lookPortMis(portMisData, info);   // 5.69: 이 항차 작업 예정과 맞는 신고만(rec) · 없으면 까닭(near — 지난·다음 기항 신고)
    const pm = _look.rec;
    //  2.71: PORT-MIS 가 준 MRN 은 **레그를 지킨다** — 양하 서류에 출항 번호(E)를 찍으면 안 된다.
    //    실측 PCSZ 는 mrnIn 이 비고 mrnOut(26SNKO2809E)만 있어 양하 서류에 출항 번호가 나가고 있었다.
    const _legOK = (v) => {
      const t = String(v || '').trim().toUpperCase();
      if (!t) return '';
      return t.endsWith(mode === 'loading' ? 'E' : 'I') ? t : '';
    };
    //  ★ 2.77: 항차에 **손으로 적어 둔 MRN** 은 레그 검사(_legOK)를 걸지 않는다.
    //    PORT-MIS 값은 기계가 준 것이라 레그가 어긋나면 버리는 게 맞지만(2.71), 손입력은
    //    검수사가 보고 고른 값이다. 걸러 버리면 «분명히 쳤는데 안 나온다» 가 된다.
    //    ⚠ 레그가 어긋나면 버리지 말고 **입력 칸에서 경고**한다(아래 mrnWarn).
    const _pmLeg = pm && (mode === 'loading' ? pm.mrnOut : pm.mrnIn);
    const _pmTop = pm && pm.mrn;
    const _hand = String((mode === 'loading' ? info.mrnOut : info.mrnIn) || '').trim().toUpperCase();
    //  ★ 3.59: 읽는 순서 — 손입력 → 세관 검수예정 목록(양하 I 만) → PORT-MIS. 목록은 세관 원본이라 PORT-MIS 보다 앞이다.
    const ic = mode === 'discharge' ? matchInspectCheck(icList, info) : null;
    //    선적(E) 서류는 종전 순서 그대로 — PORT-MIS 레그 일치가 손입력보다 앞(감사 지적: 요청 범위는 양하뿐).
    const _pmOk = _legOK(_pmLeg) || _legOK(_pmTop);
    const mrn = mode === 'discharge' ? (_hand || (ic ? ic.mrn : '') || _pmOk || '') : (_pmOk || _hand || '');
    const mrnSrc = !mrn ? '' : mrn === _hand ? 'hand' : ic && mrn === ic.mrn ? 'list' : 'portmis';
    const mrnConflict = mrn && _pmOk && _pmOk !== mrn ? _pmOk : '';
    /* ★ 2.90 (검수사 지시 2026-08-31, §0-Y-2 «없어서 못 한다는 말은 없다») —
         MRN 이 비었을 때 **원인을 단정하지 않는다.** 종전 문구는 늘 «PORT-MIS 에 이 배 등록이 없으면»
         이었는데, 실제로 비는 길은 넷이고(매칭 실패 · 레그 불일치로 버림 · 레코드에 MRN 칸이 빔 ·
         아무 데도 없음) 셋은 «등록이 없다»가 **거짓**이다.
       ⇒ 어디를 봤는지, 왜 못 찾았는지, 무엇을 하면 되는지를 그대로 말한다.
         특히 «레그 불일치»는 **값이 눈앞에 있는데 버린 것**이라 그 값을 보여 준다(버리되 숨기지 않는다). */
    const _other = pm && (mode === 'loading' ? pm.mrnIn : pm.mrnOut);
    const _dropped = String(_pmLeg || _pmTop || _other || '').trim().toUpperCase();
    //  5.69: 어긋난 신고(지난·다음 기항)의 이 서류 쪽 번호 — 일정이 밀려 자기 신고가 빠진 것일 수 있어 까닭 글에 보이기만 한다. 서류 칸(mrn)에는 넣지 않는다.
    const _near = _look.near;
    //    양하가 끝났거나 끝난 배가 다음 기항 신고로 덮인 것이면 번호를 아예 안 보인다 — 다음 항차 번호를 이 서류에 옮겨 적을 여지를 없앤다.
    const _hideNo = !!info.dischargeDone || (_look.why === 'next' && shipDone);
    const _nearNo = _near && !_hideNo ? (_legOK(mode === 'loading' ? _near.mrnOut : _near.mrnIn) || _legOK(_near.mrn)) : null;
    const mrnDiag = mrn ? null : (
      !pm ? {
        why: portMisMissText(_look, { no: _nearNo }),
        how: `${portMisMissHow(_look)} ${_nearNo ? '일정이 밀려 위 신고가 이 항차 것이면 그 번호를 직접 적어 넣으십시오. 아니면 ' : '급하면 '}수석 대시보드 「📸 PORT-MIS 캡처」로 엑셀을 올리거나, 아래에 직접 적어 넣으십시오.`,
        looked: '항차 손입력 · 검수예정 목록 · PORT-MIS',
      } : _dropped ? {
        why: `PORT-MIS 에 ${_dropped} 가 있는데 ${mode === 'loading' ? '선적(E)' : '양하(I)'} 번호가 아니라 쓰지 않았습니다`,
        how: `이 배는 ${mode === 'loading' ? '입항(I)' : '출항(E)'} 신고만 올라와 있습니다. 이 서류에 맞는 번호를 아래에 적어 넣으십시오.`,
        cand: _dropped,
        looked: `항차 손입력 · 검수예정 목록 · PORT-MIS ${mode === 'loading' ? 'mrnOut' : 'mrnIn'} · mrn · 반대 레그`,
      } : {
        why: 'PORT-MIS 에 이 배는 있는데 MRN 칸이 비어 있습니다',
        how: '올린 PORT-MIS 엑셀에 「MRN 번호」(적하목록관리번호) 열이 없었을 수 있습니다. 그 열이 있는 파일로 다시 올리거나, 아래에 직접 적어 넣으십시오.',
        looked: '항차 손입력 · 검수예정 목록 · PORT-MIS mrnIn · mrnOut · mrn',
      }
    );
    //  입항일자 — PORT-MIS 입항일시가 1순위, 없으면 항차 작업창 앞자리. «2026.08.24» 형태.
    const rawEta = String(pm?.eta || info.planDate || '').trim();
    const md = rawEta.match(/(\d{4})[-.](\d{2})[-.](\d{2})/);
    return {
      voy: (mode === 'loading' ? info.voy_l : info.voy_d) || info.voy || '',
      /*  운항선사 — **MRN 이 `lane` 보다 정확하다**(2.26-05, 검수사 화면에서 드러남).
          MRN 은 세관 신고번호라 2~6자가 **신고인(선사) 부호**다 — 26**YTFF**2721I · 26**HTFR**091EI ·
          26**KMTC**AK07E · 26**DJSC**D45PE. 실측 9척 전부 선사 코드였다.
          `lane` 은 **항로** 코드라 다를 수 있다 — RZOR 은 lane `RZPT`(일조–평택)인데 선사는 `HTFR` 다.
          OBWH 는 둘 다 YTFF 라 우연히 같았고, 그것만 보고 lane 을 먼저 뒀던 것이 2.26-01 의 실수다. */
      //  5.69: 이번 신고가 비어도 선사는 기항이 달라도 같다 — 다른 기항 신고 번호의 선사 부호를 항로보다 먼저 쓴다(RZOR HTFR ≠ 항로 RZPT).
      carrier: info.carrier || (mrn.length >= 6 ? mrn.slice(2, 6) : '') || portMisCarrierOf(_near) || info.lane || '',
      eta: md ? `${md[1]}.${md[2]}.${md[3]}` : '',
      pod: 'KRPTK',                                    // 평택항 앱이다 — 양륙항은 고정
      //  2.78: 전역 사전은 resolveShipDisplayName 이 스스로 읽는다(인자 없으면 window.__fbShipBayDict).
      name: resolveShipDisplayName(info, portMisData).name || code,
      callsign: String(info.callsign || pm?.callsign || _look.near?.callsign || shipIdentityOf(info).callsign || '').toUpperCase(),
      mrn, mrnDiag, mrnSrc, mrnConflict, icStatus: inspectStatusText(ic), icAt: ic ? ic.uploadedAt : 0,
      //  2.41: 엑셀 「터미널」 열 — PCTC/PNCT. 인쇄물 머리에는 없고 엑셀에만 쓴다.
      pier: info.pier || '',
    };
  }, [info, portMisData, mode, icList, shipDone]);

  //  세관 목록 = xrayList. 위치·봉인은 각각 EDI·xraySeals·completed 에서 붙인다.
  const rows = useMemo(() => {
    const byCn = new Map(containers.map((c) => [c.cn, c]));
    const coord = deckCoordMap(stowPlan);   // 4.04-01: 덱플랜이 있는 배(RZOR)만 채워진다 — 없으면 빈 맵
    const out = Object.entries(xrayMap || {}).map(([cn, x]) => {
      const c = byCn.get(cn) || {};
      const xs = xraySeals[cn] || {};
      return {
        cn,
        deckPos: coord.get(cn) || '',                    // 4.04-01: «C_8_21» — 덱플랜 칸 좌표
        seal: (x && x.seal) || '',                       // 선사 SEAL(세관 파일)
        kind: (x && x.kind) || '',                       // 화물구분 4종
        iso: (x && x.iso) || c.iso || '',
        bay: c.bay || '', row: c.row || '', tier: c.tier || '',
        cSeal: xs.seal || '',                            // 부착 세관봉인번호 — 없으면 손으로 적는다
        eseal: xs.eseal || '',                           // 2.39: 저장할 때 전자봉인을 안 날리려고 들고 다닌다
        //  ★ 2.39 봉인자 — 판정은 utils.xraySealerOf 한 벌뿐이다(화면·인쇄·CSV 가 같은 값을 쓴다).
        //    「봉인자 등록」 체크한 사람 · 그 뒤 양하완료를 다른 사람이 누르면 그 사람 · 손으로 고치면 그것.
        sealer: xraySealerOf(xs, compMap[cn], info),   // 3.9: 터미널 완료면 그 조·호기 근무자(없으면 빈칸)
      };
    });
    return sortByDischargePlan(out);   // 베이별순 + 우선양하순
  }, [xrayMap, containers, xraySeals, compMap, info, stowPlan]);   // 3.9: 조 등록(info.craneCrew)이 바뀌면 봉인자도 다시 · 4.04-01: 덱플랜이 오면 위치도 다시

  //  ★ 2.39 — 봉인번호·봉인자 저장. 조용히 실패하지 않는다(3금지 ③): 실패하면 화면에 띄운다.
  const canEdit = mode === 'discharge' && !!voyageKey;
  //  ★ 2.77 (인계 건 — 2.71 에서 «화면에서 입력하는 칸은 다음 판» 으로 미룬 그것):
  //    MRN 은 PORT-MIS 에서만 오는데 SWTD(D7EE)처럼 평택 PORT-MIS 미등록 배는 원천이 아예 없다.
  //    그동안은 클로드가 RTDB 에 직접 넣어 줬다 — 검수사가 스스로 못 넣는 것은 기능이 없는 것이다.
  //    ⇒ 항차에 적는다(voyages/{키}/info.mrnIn|mrnOut). 수집기가 주는 port_mis_data 는 안 건드린다.
  const mrnField = mode === 'loading' ? 'mrnOut' : 'mrnIn';
  const mrnLegChar = mode === 'loading' ? 'E' : 'I';
  const mrnWarn = (v) => {
    const t = String(v || '').trim().toUpperCase();
    if (!t) return '';
    if (!t.endsWith(mrnLegChar)) return `${mode === 'loading' ? '선적' : '양하'} 서류인데 ${mrnLegChar} 로 끝나지 않습니다 — 맞습니까?`;
    return '';
  };
  async function saveMrn(v) {
    if (!voyageKey) return;
    if (isExecOnly(activeChoiceName())) { alert('👔 임원진은 보기·출력만 됩니다 — MRN 은 저장하지 않았습니다.'); setMrnEdit(null); return; }   // 5.54
    setMrnBusy(true);
    try {
      await fbUpdateVoyageInfo(voyageKey, { [mrnField]: String(v || '').trim().toUpperCase(),
        [`${mrnField}By`]: inspector || '', [`${mrnField}At`]: Date.now() });
      logWork('MRN 입력', { voyageKey, mode });
      setMrnEdit(null);
    } catch (e) {
      alert('MRN 을 저장하지 못했습니다 — ' + (e && e.message ? e.message : e) + '\n다시 시도해 주십시오.');
    } finally { setMrnBusy(false); }
  }
  //  저장 부름 한 벌 — 지금 화면(saveXray)과 새 화면(xray2)이 같이 쓴다.
  const writeXray = (cn, seal, eseal, sealerOpt) => fbSetXraySeal(voyageKey, cn, String(seal || '').trim().toUpperCase(),
    String(eseal || '').trim(), inspector, sealerOpt);
  async function saveXray(cn, seal, eseal, sealerOpt) {
    if (!canEdit) return;
    setBusy(cn);
    try {
      await writeXray(cn, seal, eseal, sealerOpt);
    } catch (e) {
      alert('저장하지 못했습니다 — ' + (e && e.message ? e.message : e) + '\n다시 시도해 주십시오.');
    } finally { setBusy(''); setEdit(null); }
  }
  //  체크 = 「봉인자 등록」. 켜면 지금 로그인한 사람이 봉인자가 되고, 끄면 지운다.
  const toggleRegister = (r) => saveXray(r.cn, r.cSeal, r.eseal, { register: !r.sealer });

  const counts = useMemo(() => {
    const m = { _all: rows.length };
    for (const r of rows) m[r.kind] = (m[r.kind] || 0) + 1;
    return m;
  }, [rows]);
  //  2.39: 봉인자가 기록된 대수 — 전부 차야 «사무실 제출본»이다.
  const sealedCount = useMemo(() => rows.filter((r) => r.sealer).length, [rows]);
  //  ★ 4.88 — X-RAY 실 점검 한 벌(utils.xraySealCheckOf) — 검수사 확정 2026-11-12 «중복과 앞자리 세자리가 틀릴때만». 뒤 세 자리가 다른 것은 정상이라 알리지 않는다.
  const xCk = useMemo(() => xraySealCheckOf(rows.map((r) => ({ cn: r.cn, seal: r.cSeal }))), [rows]);

  //  ★ 4.50 — 두 단계 등록. ① 내 몫(체크칸) → ② 번호는 있는데 봉인자가 아직 없는 컨 전부를 파트너 이름으로.
  //    검수사 2026-10-26 05:52 «실번호를 등록후 일단 실번호 등록자 본인것을 다 등록후 파트너가 할 부분을 등록할수 있게 해주셔야 합니다.»
  //    (4.32 의 이름 단추는 있었지만 표 맨 오른쪽이라 폰에서 안 보였고, 이름을 넣기 전엔 단추가 없어 «재로그인밖에 없다»로 보였다.)
  //    저장은 fbSetXraySeal 한 벌을 컨마다 차례로 부른다 — 한 대가 실패해도 나머지는 남고, 실패한 컨번호는 화면에 적는다(3금지 ③).
  //    봉인자 판정(xraySealerOf)은 그대로다 — 이름을 저장하는 길만 하나 늘었다.
  const myName = String(inspector || '').trim();
  //  5.29-03 봉인자 고르기 목록 — 조 등록(info.craneCrew) 이름 → 검수원 전체(나 포함) · 중복 없이.
  const sealerChoices = useMemo(() => {
    const out = [];
    const add = (n) => { const v = String(n || '').trim(); if (v && !out.includes(v)) out.push(v); };
    try {
      const cc = (voyage && voyage.info && voyage.info.craneCrew) || {};
      for (const shift of Object.values(cc)) for (const e of Object.values(shift || {})) add(e && e.name);
    } catch (e) { console.warn('[X-RAY] 조 등록 이름을 못 읽어 검수원 목록만 보입니다', e); }
    add(myName);
    for (const n of partnerChoices('')) add(n);
    return out;
  }, [voyage && voyage.info && voyage.info.craneCrew, myName]);
  const mineCount = useMemo(() => rows.filter((r) => r.sealer && r.sealer === myName).length, [rows, myName]);
  const restRows = useMemo(() => rows.filter((r) => r.cSeal && !r.sealer), [rows]);
  const noNumCount = useMemo(() => rows.filter((r) => !r.cSeal && !r.sealer).length, [rows]);
  //  감사(2차 시뮬)가 잡은 것 — ① 확인 상자가 떠 있는 채 같은 단추를 또 누르면 상자를 건너뛰고 저장됐다 ② 누른 순간의 낡은 줄로 N대를 쓰면
  //    저장 중에 다른 기기가 바꾼 봉인번호를 되돌리고 먼저 등록된 봉인자를 덮었다 ③ 조회만 로그인은 저장이 막히는데 «다시 눌러 주십시오»라고 했다.
  //    ⇒ 단추는 확인 상자가 있는 동안 잠그고, 저장은 컨마다 **그때의 최신 줄**을 다시 읽어 봉인자가 생겼거나 번호가 바뀐 컨은 건너뛰며,
  //      진행 중에는 표 입력을 잠그고, 저장 중인 칸이 있으면 시작하지 않는다. 동시 두 번 도는 것은 ref 로 막는다(상태는 한 틱 늦다).
  const rowsRef = useRef(rows);
  rowsRef.current = rows;
  const bulkBusy = useRef(false);
  const alive = useRef(true);   // 탭을 옮겨 이 화면이 사라지면 일괄을 멈춘다 — 얼어붙은 rowsRef 로 계속 쓰면 그 사이 바뀐 값을 덮는다
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const viewOnly = canEdit && !canWorkNow();   // 조회만은 저장이 막힌다(3.55-01) — 단추도 같이 잠그고 이유를 말한다
  const canBulk = canEdit && !viewOnly;
  const normSeal = (v) => String(v || '').trim().toUpperCase();
  //  컨 하나 저장이 15초 안에 안 끝나면(오프라인 등) 그 컨은 실패로 두고 다음으로 간다 — 응답을 끝없이 기다리며 표를 잠가 두지 않는다(규범 §4).
  //  쓰기는 연결이 돌아오면 SDK 가 마저 보낸다 — 다시 누르면 그 컨은 이미 봉인자가 있어 건너뛴다.
  const withTimeout = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(`${what} 응답이 ${ms / 1000}초 안에 오지 않았습니다`)), ms))]);
  async function registerRest(nameArg) {
    const name = String(typeof nameArg === 'string' ? nameArg : (bulk.who || partner)).trim();
    if (!canBulk || !name || bulk.run || bulkBusy.current) return;
    if (myName && name === myName) {
      setBulk({ run: false, ask: false, msg: '파트너 이름이 내 이름과 같습니다. 파트너 이름을 다시 확인해 주십시오.' });
      return;
    }
    if (busy || xraySaving(voyageKey)) {   // 표에서 방금 입력한 칸이 아직 저장 중이면 그 값이 반영되기 전에 옛 값을 다시 쓰게 된다
      setBulk({ run: false, ask: false, msg: '저장 중인 칸이 있습니다. 잠시 뒤 다시 눌러 주십시오.' });
      return;
    }
    bulkBusy.current = true;
    try {
      if (name === partner.trim()) setPartnerName(name); else if (name === partner2.trim()) setPartnerName2(name);
      const targets = restRows.filter((r) => !xraySaveOf(voyageKey, r.cn));   // 누른 순간의 남은 컨(저장이 안 된 컨은 뺀다) — 저장 직전에 한 대씩 최신 줄로 다시 본다
      setBulk({ run: true, ask: false, msg: `등록 중 0/${targets.length}` });
      const fails = [], skipped = [];
      let done = 0;
      for (let i = 0; i < targets.length; i += 1) {
        if (!alive.current) return;   // 화면이 사라졌다 — 더 쓰지 않는다(지금까지 쓴 것은 돌아오면 «남은 N대» 에 반영된다)
        const r = targets[i];
        const cur = rowsRef.current.find((x) => x.cn === r.cn);   // 저장 중에 다른 기기·다른 칸이 바꾼 값까지 반영된 최신 줄
        if (!cur || cur.sealer || !normSeal(cur.cSeal) || normSeal(cur.cSeal) !== normSeal(r.cSeal)) {
          skipped.push(r.cn);   // 그 사이 봉인자가 생겼거나 봉인번호가 바뀐 컨 — 덮어쓰지 않는다
        } else {
          try {
            await withTimeout(fbSetXraySeal(voyageKey, cur.cn, normSeal(cur.cSeal), String(cur.eseal || '').trim(), inspector, { sealer: name }), 15000, '저장');
            done += 1;
          } catch (e) {
            fails.push(r.cn);
            console.warn('[4.50] 파트너 몫 봉인자 등록 실패', r.cn, e);
          }
        }
        if (!alive.current) return;
        setBulk({ run: true, ask: false, msg: `등록 중 ${i + 1}/${targets.length}` });
      }
      if (!alive.current) return;
      //  새 화면 — 저장이 안 돼 일괄에서 뺀 컨을 결과 글에 적는다(지금 화면의 글은 그대로).
      const left = newOn ? rows.filter((r) => !r.sealer && xraySaveOf(voyageKey, r.cn)).map((r) => r.cn) : [];
      setBulk({ run: false, ask: false,
        msg: `${done}대를 ${name} 몫으로 등록했습니다.`
          + (skipped.length ? ` ${skipped.length}대는 그 사이 봉인자나 번호가 바뀌어 건너뛰었습니다 — ${skipped.map((c) => c).join(' · ')}.` : '')
          + (fails.length ? ` ${fails.length}대는 저장하지 못했습니다 — ${fails.map((c) => c).join(' · ')} · 다시 눌러 주십시오.` : '')
          + (left.length ? ` 저장이 안 된 ${left.length}대는 뺐습니다 — ${left.join(' · ')}.` : '') });
    } finally { bulkBusy.current = false; }
  }
  //  내 몫이 한 대도 없는데 누르면 한 번 묻는다 — 내 컨까지 전부 파트너 이름으로 가는 실수를 막는다.
  //  확인 상자가 떠 있는 동안 이 단추는 잠겨 있고(아래 disabled), 여기서도 한 번 더 막는다 — 같은 단추를 또 눌러 상자를 건너뛰지 못하게.
  const onRestClick = (who) => {
    const nm = String(typeof who === 'string' ? who : partner).trim();   // 단추가 이벤트를 넘겨도 첫 파트너로
    if (bulk.ask || bulk.run || bulkBusy.current) return;
    if (!nm || !restRows.length) return;
    if (mineCount === 0) { setBulk({ run: false, ask: true, msg: '', who: nm }); return; }
    registerRest(nm);
  };

  const shown = useMemo(() => {
    const t = q.trim().toUpperCase();
    return rows.filter((r) => (!kindFilter || r.kind === kindFilter)
      && (!t || r.cn.includes(t) || (r.seal || '').toUpperCase().includes(t)));
  }, [rows, kindFilter, q]);

  const pages = useMemo(() => {
    //  하한(8pt)으로도 한 장에 안 들어가면 **장을 늘리고 균등 분할**한다 — 40대는 20+20.
    const n = Math.max(1, Math.ceil(shown.length / PER_PAGE));
    const per = Math.ceil(shown.length / n) || 1;
    return Array.from({ length: n }, (_, i) => shown.slice(i * per, (i + 1) * per));
  }, [shown]);

  const title = `${head.name} ${head.voy}`.trim();

  //  출력 부름 한 곳 — 지금 화면·새 화면·출력센터(autoPrint)가 같은 종이를 낸다.
  const printList = () => openXrayListPrint(
          shown.map(r => ({ ...r, pos: posOf(r) })),
          /* ★ 2.26-07 (검수사 정정 2026-08-24) — *«20대 전부가 XRAY입니다. 다만 구분만 틀린것»*
             세관 목록에 오른 것은 **전부 X-RAY 대상**이고, 「화물구분」은 그 안의 **검사 유형**이다.
             종전 부제 «전체 20대 · X-RAY 5대» 는 5대만 대상인 것처럼 읽혔다.
             ⇒ 총 대수를 앞에 두고, 구분은 **내역으로 전부** 나열한다(없는 구분은 뺀다). */
          /* ★ 2.39 — 머리에 **봉인 진행**을 얹는다. 검수사 확정 —
               *«출력물 한장은 사무실에 제출을 해야 합니다. 단 마무리 될경우에만.
               작업을 인계해야 될때는 다음 검수자에게 봉인한것 까지만 봉인자가 기록된것을
               출력물로 넘겨야 합니다.»*
               같은 종이가 두 가지로 쓰이므로, 어느 쪽인지 **종이 자신이 말해야** 한다.
               미완본을 사무실에 잘못 내는 것을 막는 유일한 장치다.
               ⚠ 인쇄 파일(inspectionList.js)은 손대지 않는다 — 그 머리는 이미 head.sub 를 그린다. */
          { ...head, voyageKey, sub: `전체 ${rows.length}대`
            + (kindFilter ? ` 중 ${kindFilter} ${shown.length}대`
                          : (() => { const d = KINDS.map(k => counts[k.k] ? `${k.k} ${counts[k.k]}` : '')
                                       .filter(Boolean).join(' · ');
                                     return d ? ` (${d})` : ''; })())
            + ` · 봉인 ${sealedCount}/${rows.length}`
            + (sealedCount === rows.length && rows.length ? ' 완료' : ' (인계용)') },
          PER_PAGE);

  const mrnBlock = !!rows.length && (mrnEdit !== null ? (
        <div className="rounded-pill border border-amber-500/40 bg-amber-500/10 px-3 py-2 space-y-1.5">
          <div className="text-xxs font-bold text-amber-200">
            MRN {mode === 'loading' ? '(출항 · E 로 끝남)' : '(입항 · I 로 끝남)'} — 서류 머리표에 찍힙니다
          </div>
          <div className="flex items-center gap-2">
            <input autoFocus value={mrnEdit} disabled={mrnBusy}
              onChange={(e) => setMrnEdit(e.target.value.toUpperCase())}
              onKeyDown={(e) => { if (e.key === 'Enter') saveMrn(mrnEdit); if (e.key === 'Escape') setMrnEdit(null); }}
              placeholder="예: 26SNKO3084I"
              className="flex-1 bg-ink-800 border border-amber-500 rounded px-2 py-1.5 mono text-amber-100 outline-none"/>
            <button onClick={() => saveMrn(mrnEdit)} disabled={mrnBusy}
              className="px-3 py-1.5 rounded-pill text-xs font-bold bg-amber-700 hover:bg-amber-600 disabled:opacity-50 text-white">저장</button>
            <button onClick={() => setMrnEdit(null)} disabled={mrnBusy}
              className="px-2 py-1.5 rounded-pill text-xs bg-ink-800 text-dim-300">취소</button>
          </div>
          {!!mrnWarn(mrnEdit) && <div className="text-2xs text-rose-300">⚠ {mrnWarn(mrnEdit)}</div>}
        </div>
      ) : !head.mrn ? (
        /* ★ 2.90 — «없다»고 단정하지 않는다(§0-Y-2). 어디를 봤는지·왜 못 찾았는지·무엇을 하면 되는지. */
        /*  ⚠ 2.90-01 (코드 감사 지적) — 찾은 값을 **입력칸에 미리 채우지 않는다.**
            cand 는 레그가 어긋나 버린 값(예: 양하 서류인데 출항 E 번호)이고, 손입력은 레그 검사를
            일부러 안 건다(2.77). 미리 채우면 경고 한 줄을 지나쳐 저장 → 세관 서류에 반대 레그가 나간다
            (2.71 이 고친 그 병). 보여는 주되 넣는 것은 검수사가 직접 친다. */
        <button onClick={() => setMrnEdit('')} disabled={!voyageKey}
          className="w-full text-left rounded-pill border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xxs text-amber-200 disabled:opacity-60 space-y-0.5">
          <div className="font-bold">⚠ MRN 을 못 찾았습니다 — {head.mrnDiag?.why || '어디에도 없습니다'}</div>
          {!!head.mrnDiag?.cand && (
            <div className="text-amber-100">찾은 값: <b className="mono">{head.mrnDiag.cand}</b> — 이 서류의 번호가 아닙니다. 맞는 번호를 직접 쳐 넣으십시오.</div>
          )}
          <div className="text-amber-300/90">{head.mrnDiag?.how || '여기를 눌러 적어 넣으십시오.'}</div>
          <div className="text-2xs text-amber-400/70">본 곳: {head.mrnDiag?.looked || 'PORT-MIS · 항차 손입력'}</div>
        </button>
      ) : (
        <div className="flex items-center gap-2 text-xxs text-dim-300">
          <span>MRN <b className="mono text-dim-100">{head.mrn}</b></span>
          {!!info[mrnField] && <span className="text-2xs text-amber-300">· 손으로 적은 값{info[`${mrnField}By`] ? ` (${info[`${mrnField}By`]})` : ''}</span>}
          <button onClick={() => setMrnEdit(head.mrn || '')} disabled={!voyageKey}
            className="px-2 py-0.5 rounded-pill bg-ink-800 hover:bg-ink-700 text-dim-200 disabled:opacity-50">고치기 ✏</button>
        </div>
      ));
  const icBlock = mode === 'discharge' && (
        <div className="text-2xs text-dim-300 space-y-0.5">
          {head.mrn && <div>번호 출처: {head.mrnSrc === 'hand' ? '손으로 적은 값' : head.mrnSrc === 'list' ? '세관 검수예정 목록' : 'PORT-MIS'}{head.mrnConflict ? <span className="text-rose-300"> · ⚠ PORT-MIS 번호({head.mrnConflict})와 다릅니다</span> : ''}</div>}
          {head.icStatus && <div className="text-sky-200">서류 상태: {head.icStatus}</div>}
          {canWorkNow() && (   /* 조회만은 쓰는 단추를 안 그린다(3.55-01) */
            <label className="inline-flex items-center gap-1 px-2 py-1 rounded-pill bg-ink-800 border border-sky-600 text-sky-200 font-bold cursor-pointer">
              📥 검수예정 목록 올리기(xls)
              <input type="file" accept=".xls,.xlsx" className="hidden" onChange={uploadInspectCheck} />
            </label>
          )}
          {icMsg && <span className="ml-2 text-amber-200">{icMsg}</span>}
        </div>
      );
  //  새 화면 — 켜져 있으면 값과 함수만 넘긴다. 출력센터의 자동 출력(autoPrint)은 숨겨 올리는 것이라 지금 화면의 [출력] 을 그대로 누른다.
  if (newOn && !autoPrint) {
    return (
      <Xray2 voyageKey={voyageKey} mode={mode} info={info} head={head} rows={rows} shown={shown} rowsRef={rowsRef}
        counts={counts} kinds={KINDS} kindFilter={kindFilter} setKindFilter={setKindFilter} q={q} setQ={setQ}
        sealedCount={sealedCount} pages={pages.length} printList={printList} writeXray={writeXray} posOf={posOf}
        canEdit={canEdit} viewOnly={viewOnly} exec={isExecOnly(inspector) || isExecOnly(activeChoiceName())} inspector={inspector} myName={myName}
        partner={partner} setPartner={setPartner} partner2={partner2} setPartner2={setPartner2}
        restRows={restRows} mineCount={mineCount} bulk={bulk} setBulk={setBulk} onRestClick={onRestClick} registerRest={registerRest}
        sealerChoices={sealerChoices} mrnBlock={mrnBlock} icBlock={icBlock} onBack={onBack}
        onOpenContainer={onOpenContainer && ((cn) => onOpenContainer(containers.find((c) => c.cn === cn) || { cn, _mode: mode }))} />
    );
  }

  if (mode !== 'discharge' && !rows.length) {
    return <div className="p-6 text-center text-sm2 text-dim-400">X-RAY 목록은 양하에서 봅니다.</div>;
  }

  return (
    <div className="space-y-3">
      <style>{`
        /*  2.26-02: 인쇄 CSS 는 여기 없다 — 인쇄는 별도 문서로 연다(inspectionList.generateXrayListHTML).
            2.26 은 앱 화면 안에 인쇄 블록을 두고 @media print 로 형제를 가렸는데, 그 블록이
            body 직계가 아니라 #root 안이라 **부모가 숨으면 같이 숨어** 미리보기가 새까맣게 나왔다. */
      `}</style>

      {/* ── 조회 ── */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
        {/* 첫 장이 «X-RAY 대상 전체» 다 — 뒤 넷은 그 안의 검사 유형 구분이지 대상 여부가 아니다. */}
        {[{ k: '', t: 'X-RAY 대상', n: counts._all, c: 'text-dim-100', bg: 'bg-ink-800/60 border-line' },
          ...KINDS.map((x) => ({ k: x.k, t: x.k, n: counts[x.k] || 0, c: x.c, bg: x.bg }))].map((x) => (
          <button key={x.k || 'all'} onClick={() => setKindFilter(x.k)}
            className={`rounded-btn border p-3 text-left ${x.bg} ${kindFilter === x.k ? 'ring-2 ring-amber-400' : ''}`}>
            <div className="text-2xs text-dim-300">{x.t}</div>
            <div className={`text-2xl font-black leading-none mt-1 ${x.c}`}>{x.n}</div>
          </button>
        ))}
      </div>

      {/*  2.26-05: MRN 이 비면 **왜 비었는지** 말한다 — 조용히 빈칸으로 두지 않는다(3금지 ③).
           PORT-MIS 엑셀을 2.26 이후에 다시 올려야 MRN 이 담긴다(그 전 레코드엔 필드가 없다). */}
      {/*  ★ 2.77 — MRN 을 이 자리에서 적는다. 종전엔 «엑셀을 다시 올리세요» 라고만 했는데,
           PORT-MIS 에 등록이 없는 배(SWTD 등)는 몇 번을 올려도 안 채워진다 — 원천이 없다.
           그때 검수사가 스스로 넣을 길이 없어 클로드가 DB 에 직접 넣어 주고 있었다. */}
      {mrnBlock}
      {/* ★ 3.59: 세관 검수예정 목록 — 올리는 곳·출처·서류 상태 한 줄. 한 번 올리면 모든 항차에 적용된다. */}
      {icBlock}
      {/* 4.32 — 짝 이름: 한 번만 적어 두면 봉인자 칸에 «짝 이름» 단추가 생긴다(짝이 자기 이름으로 로그인하지 않아도 된다).
          4.50 — 같은 이름 칸을 두 단계 카드로 올렸다. ① 내 몫(표의 체크칸) → ② 파트너 몫(남은 컨 전부를 한 번에). 표를 옆으로 밀지 않아도 보인다. */}
      <div className="bg-ink-900 border border-line rounded-btn p-3 space-y-2 text-xs2" data-testid="xray-sealer-card">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-bold">① 내 몫 — {myName || '로그인 이름 없음'}</span>
          <span className="text-dim-300 whitespace-nowrap">{mineCount}대 등록</span>
        </div>
        <div className="text-2xs text-dim-400">내가 봉인할 컨은 아래 표에서 번호를 넣고 체크칸을 눌러 등록합니다.</div>
        <div className="flex items-baseline justify-between gap-2 pt-1">
          <span className="font-bold">② 파트너 몫 <span className="font-normal text-dim-400">— 같이 작업하는 분</span></span>
          <span className="text-dim-300 whitespace-nowrap">남은 {restRows.length}대</span>
        </div>
        <input value={partner} list="xray-partner-list" aria-label="파트너 이름"
          onChange={(e) => { setPartner(e.target.value); if (bulk.ask || bulk.msg) setBulk({ run: false, ask: false, msg: '' }); }}
          onBlur={() => setPartnerName(partner)} placeholder="파트너 이름 (한 번만 입력)"
          className="w-full min-w-0 bg-ink-800 border border-line rounded-pill px-3 h-10 outline-none"/>
        <datalist id="xray-partner-list">{partnerChoices(inspector).map((n) => <option key={n} value={n}/>)}</datalist>
        {/* ★ 5.29-03 — 봉인자 칸(미등록·등록자 고치기)에서 고르는 목록 — 이 항차 조 등록 근무자 먼저, 그다음 검수원 전체(나 포함). 목록에 없으면 이름을 친다.
             검수사 2026-11-28 17:22 «제가 봉인자를 선택할수 있게 검수사 선택또는 이름을 할수 있게 만들어 주시면 됩니다». */}
        <datalist id="xray-sealer-list">{sealerChoices.map((n) => <option key={n} value={n}/>)}</datalist>
        <button type="button" data-testid="xray-rest-btn" onClick={onRestClick}
          disabled={!canBulk || bulk.run || bulk.ask || !partner.trim() || !restRows.length}
          title={!canEdit ? '양하 화면에서만 등록할 수 있습니다' : viewOnly ? (viewCraneNow() ? '호기를 보기만 하고 있습니다. 보기를 끝내면 고칠 수 있습니다' : '조회만 로그인에서는 등록할 수 없습니다') : !partner.trim() ? '파트너 이름을 먼저 넣으십시오' : !restRows.length ? '봉인번호가 입력됐고 봉인자가 비어 있는 컨이 없습니다' : bulk.ask ? '아래 확인 상자에서 고르십시오' : ''}
          className="w-full min-h-10 px-4 py-2 rounded-pill bg-emerald-500 text-ink-950 font-bold disabled:opacity-40">
          {partner.trim() ? `남은 ${restRows.length}대를 ${partner.trim()} 몫으로 등록` : `남은 ${restRows.length}대 등록 (파트너 이름 먼저)`}
        </button>
        {/* 4.64 — 3갱이면 셋째 분: 남은 컨을 두 파트너가 나눠 맡을 수 있게 같은 길을 한 번 더 둔다(번호를 넣은 컨 가운데 봉인자가 없는 것만, 먼저 등록된 칸은 건드리지 않는다). */}
        <input value={partner2} list="xray-partner-list" aria-label="셋째 파트너 이름"
          onChange={(e) => { setPartner2(e.target.value); if (bulk.ask || bulk.msg) setBulk({ run: false, ask: false, msg: '' }); }}
          onBlur={() => setPartnerName2(partner2)} placeholder="3갱이면 셋째 파트너 이름 (없으면 비워 둠)"
          className="w-full min-w-0 bg-ink-800 border border-line rounded-pill px-3 h-10 outline-none" data-testid="xray-partner2"/>
        {partner2.trim() && (
          <button type="button" data-testid="xray-rest-btn2" onClick={() => onRestClick(partner2)}
            disabled={!canBulk || bulk.run || bulk.ask || !restRows.length}
            className="w-full min-h-10 px-4 py-2 rounded-pill bg-emerald-500 text-ink-950 font-bold disabled:opacity-40">
            {`남은 ${restRows.length}대를 ${partner2.trim()} 몫으로 등록`}
          </button>
        )}
        {bulk.ask && (
          <div className="rounded-btn border border-amber-500/40 bg-amber-500/10 text-amber-200 p-2 space-y-2" data-testid="xray-rest-ask">
            <div>내 몫을 아직 등록하지 않았습니다. 그래도 남은 {restRows.length}대를 전부 {bulk.who || partner.trim()} 몫으로 등록할까요?</div>
            <div className="flex gap-2">
              <button type="button" onClick={() => registerRest(bulk.who)} className="px-3 h-9 rounded-pill border border-amber-400 font-bold">그래도 등록</button>
              <button type="button" onClick={() => setBulk({ run: false, ask: false, msg: '' })} className="px-3 h-9 rounded-pill border border-line text-dim-300">취소</button>
            </div>
          </div>
        )}
        {viewOnly && <div className="text-2xs text-dim-400" data-testid="xray-rest-viewonly">{viewCraneNow() ? '호기를 보기만 하고 있습니다. 보기를 끝내면 고칠 수 있습니다.' : '조회만으로 들어와 있어 등록할 수 없습니다. 작업자로 다시 들어오십시오.'}</div>}
        {bulk.msg && <div className="text-2xs text-emerald-300" data-testid="xray-rest-msg"><CnInline text={bulk.msg} /></div>}
        {noNumCount > 0 && <div className="text-2xs text-dim-400">봉인번호가 아직 없는 {noNumCount}대는 번호를 넣은 뒤 등록됩니다.</div>}
      </div>
      <div className="flex items-center gap-2">
        <div className="flex-1 min-w-0 flex items-center gap-2 bg-ink-900 border border-line rounded-pill px-3 h-11">
          <SearchIcon className="w-4 h-4 text-dim-400"/>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="컨번호 · 씰번호"
            className="flex-1 min-w-0 bg-transparent text-sm2 outline-none"/>
          {q && <button onClick={() => setQ('')}><X className="w-4 h-4 text-dim-400"/></button>}
        </div>
        {/* 조회의 필터·검색이 그대로 인쇄로 간다(시안 «연계» — 같은 `shown` 을 넘긴다).
            머리 부제는 그 결과를 밝힌다 — «전체 N대 · X-RAY M대», 필터가 걸렸으면 그것도. */}
        <button onClick={printList}
          disabled={!shown.length} ref={printBtnRef}
          className="h-11 px-4 rounded-pill bg-amber-500 text-ink-950 font-bold text-sm2 flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-40">
          <Printer className="w-4 h-4"/>출력 {pages.length > 1 ? `(${pages.length}장)` : ''}
        </button>
      </div>

      <div className="bg-ink-900 border border-line rounded-btn overflow-hidden">
        <div className="px-4 py-2.5 border-b border-line text-xs2 text-dim-300">
          {title} · X-RAY 대상 {rows.length}대{kindFilter ? ` 중 ${kindFilter} ${shown.length}대` : ''} · 베이별순 + 우선양하순
          {/*  2.39: 이 종이가 «사무실 제출본»인지 «인계본»인지 화면에서 먼저 보인다. */}
          {!!rows.length && (
            <span className={`ml-2 px-2 py-0.5 rounded-pill text-2xs font-bold ${
              sealedCount === rows.length ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                          : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'}`}>
              봉인 {sealedCount}/{rows.length}{sealedCount === rows.length ? ' 완료 · 사무실 제출 가능' : ' · 인계용'}
            </span>
          )}
          {/*  4.88: X-RAY 실 점검 — 중복·앞 세 자리(다수와 다름)·자릿수(6자리 아님)만. 문제가 없으면 줄이 없다. */}
          {!!xCk.issues && (
            <div data-xray-seal-check="1" className="mt-1 text-2xs text-rose-300 font-bold">
              X-RAY 실 확인 {xCk.issues}대 — {[xCk.dup.length ? `중복 ${xCk.dup.length}건` : '', xCk.prefix.length ? `앞 세 자리 다름 ${xCk.prefix.length}대` : '', xCk.digits.length ? `자릿수 확인 ${xCk.digits.length}대` : ''].filter(Boolean).join(' · ')}{xCk.major ? ` (이 배 X-RAY 실 다수 ${xCk.major}…)` : ''}
            </div>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs2">
            <thead className="text-2xs text-dim-400">
              <tr className="border-b border-line">
                {/* 열 이름은 **기존 출력물 그대로** — 「SEAL NO」가 아니라 「선사SEAL NO」다 */}
                {['No.', '컨테이너번호', '선사SEAL NO', '화물구분', '규격', '선내위치', '부착 세관봉인번호', '봉인자'].map((h) => (
                  <th key={h} className="px-2 py-2 text-left whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((r, i) => (
                <tr key={r.cn} className="border-b border-line-soft">
                  <td className="px-2 py-2 text-dim-400">{i + 1}</td>
                  <td className="px-2 py-2 mono font-bold"><CnText cn={r.cn} /></td>
                  <td className="px-2 py-2 mono text-dim-200">{r.seal || '—'}</td>
                  <td className={`px-2 py-2 ${(KINDS.find((k) => k.k === r.kind) || {}).c || 'text-dim-300'}`}>{r.kind || '—'}</td>
                  <td className="px-2 py-2 mono text-dim-300">{isoShown(r.iso) || '—'}</td>
                  <td className="px-2 py-2 mono text-dim-200">{posOf(r) || <span className="text-rose-400">위치 미상</span>}</td>
                  {/* ── 2.39 부착 세관봉인번호 — 그 자리에서 친다 ──
                       검수사 확정 *«사무실에서 직접 지정하고 출력물을 인쇄해서 나가야»* ·
                       *«앱에서 컨번호를 조회하면 실번호와 XRAY번호를 둘다 볼수 있기 때문»*.
                       컨을 하나씩 열게 하면 그 목적이 사라진다. */}
                  <td className="px-2 py-2 mono">
                    {edit && edit.cn === r.cn && edit.field === 'seal' ? (
                      <input autoFocus value={edit.val} disabled={busy === r.cn}
                        onChange={(e) => setEdit({ ...edit, val: e.target.value.toUpperCase() })}
                        onKeyDown={(e) => { if (e.key === 'Enter') saveXray(r.cn, edit.val, r.eseal);
                                            if (e.key === 'Escape') setEdit(null); }}
                        onBlur={() => saveXray(r.cn, edit.val, r.eseal)}
                        placeholder="세관봉인번호"
                        className="w-36 bg-ink-800 border border-purple-500 rounded px-2 py-1 mono text-purple-200 outline-none"/>
                    ) : (
                      <button disabled={!canEdit || bulk.run} onClick={() => setEdit({ cn: r.cn, field: 'seal', val: r.cSeal })}
                        className="text-left disabled:cursor-default">
                        {r.cSeal
                          ? <span className={xCk.byCn[r.cn] ? 'text-rose-300 font-bold' : 'text-purple-200'}>{r.cSeal}</span>
                          : <span className="text-dim-500 italic">{canEdit ? '입력 ✏' : '미입력'}</span>}
                        {r.cSeal && xCk.byCn[r.cn] && <div className="text-2xs text-rose-300">{xCk.byCn[r.cn].text}</div>}
                      </button>
                    )}
                  </td>
                  {/* ── 2.39 봉인자 ──
                       검수사 확정 *«봉인자 등록여부 체크칸… 번호는 입력했더라도 현장에서 봉인을
                       다 못할수도 있기 때문»*. 체크해야 출력물에 이름이 찍힌다.
                       ⛔ 자리를 없애지 않는다 — 못 누르는 이유를 남긴다(작업표준 2-0-D). */}
                  <td className="px-2 py-2">
                    <div className="flex items-center gap-2">
                      <input type="checkbox" checked={!!r.sealer}
                        disabled={!canEdit || bulk.run || busy === r.cn || (!r.sealer && !r.cSeal)}
                        onChange={() => toggleRegister(r)}
                        title={!r.cSeal && !r.sealer ? '봉인번호를 먼저 입력하십시오' : '봉인자 등록'}
                        className="w-4 h-4 accent-emerald-500 disabled:opacity-30"/>
                      {edit && edit.cn === r.cn && edit.field === 'sealer' ? (
                        <input autoFocus value={edit.val} disabled={busy === r.cn}
                          onChange={(e) => setEdit({ ...edit, val: e.target.value })}
                          onKeyDown={(e) => { if (e.key === 'Enter') saveXray(r.cn, r.cSeal, r.eseal, { sealer: edit.val });
                                              if (e.key === 'Escape') setEdit(null); }}
                          onBlur={() => saveXray(r.cn, r.cSeal, r.eseal, { sealer: edit.val })}
                          placeholder="봉인자" list="xray-sealer-list" data-testid="xray-sealer-input"
                          className="w-24 bg-ink-800 border border-emerald-500 rounded px-2 py-1 text-emerald-200 outline-none"/>
                      ) : r.sealer ? (
                        <button disabled={!canEdit || bulk.run} onClick={() => setEdit({ cn: r.cn, field: 'sealer', val: r.sealer })}
                          className="text-emerald-300 font-bold disabled:cursor-default">{r.sealer}</button>
                      ) : (
                        <>
                          {/* ★ 5.29-03 — 봉인번호가 있으면 «미등록» 도 눌러 이름을 바로 친다(등록자가 있을 때 이름을 눌러 고치는 것과 같은 칸).
                               검수사 2026-11-28 17:20 «실번호가 들어가 있을떄 수정할수 있게 해주세요 미등록이든 등록자가 있던 수정 가능하게» ·
                               사건 STMJ 2675E FFAU7280605 — 해제가 저장돼 빈칸이 굳었는데 파트너 이름을 넣기 전엔 이름을 넣을 길이 안 보였다. */}
                          {canEdit && r.cSeal ? (
                            <button disabled={bulk.run || busy === r.cn} data-testid="xray-sealer-blank"
                              onClick={() => setEdit({ cn: r.cn, field: 'sealer', val: '' })}
                              title="눌러서 봉인자 이름 입력"
                              className="text-dim-400 italic whitespace-nowrap underline decoration-dotted disabled:cursor-default">미등록 ✏</button>
                          ) : (
                            <span className="text-dim-500 italic whitespace-nowrap">미등록</span>
                          )}
                          {partner.trim() && (
                            <button disabled={!canEdit || bulk.run || busy === r.cn || !r.cSeal}
                              title={!r.cSeal ? '봉인번호를 먼저 입력하십시오' : `${partner.trim()} 이름으로 봉인자 등록`}
                              onClick={() => saveXray(r.cn, r.cSeal, r.eseal, { sealer: partner.trim() })}
                              className="px-2 py-0.5 rounded-pill border border-emerald-500 text-emerald-300 text-xs2 disabled:opacity-30 whitespace-nowrap">{partner.trim()}</button>
                          )}
                          {partner2.trim() && (
                            <button disabled={!canEdit || bulk.run || busy === r.cn || !r.cSeal}
                              title={!r.cSeal ? '봉인번호를 먼저 입력하십시오' : `${partner2.trim()} 이름으로 봉인자 등록`}
                              onClick={() => saveXray(r.cn, r.cSeal, r.eseal, { sealer: partner2.trim() })}
                              className="px-2 py-0.5 rounded-pill border border-emerald-500 text-emerald-300 text-xs2 disabled:opacity-30 whitespace-nowrap">{partner2.trim()}</button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!shown.length && (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-xs2 text-dim-500">
                  세관 X-RAY 목록이 없습니다 — 업로드 탭에서 「검수업체컨테이너목록조회」 파일을 올려 주세요.
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

