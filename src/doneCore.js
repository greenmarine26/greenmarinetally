// 끝난 배의 손 한 벌 — 지금 화면(ChiefDashboard)과 «끝난 배» 새 화면(done2)이 함께 부른다: 완료 저장 · 실선적 서류 넷 · 마감 텔리 · 되돌리기 · 1년 정리.
//   5.77 뒤 ChiefDashboard 안에 있던 처리기를 내용 그대로 옮겼다. 화면의 물음(복원·정리의 확인창·권한)은 부르는 쪽에 남는다.
import { logWork, logOutput } from './activityLog.js';
import { fbArchiveVoyageBeforeDelete, fbDeleteVoyage, fbRestoreVoyageFromArchive, fbCleanupArchive, fbIsOnline, fbIsVoyageOpen, fbVoyageRestoredAt } from './firebase.js';
import { folderName, fileNameFor } from './data/tallyBoxRules.js';
import { writeTallyboxFile } from './tallyboxFs.js';
import { downloadText } from './loloReport.js';
import { collectActualLoading, buildActualBaplie, buildActualAsc, buildEditExcel, parseEditExcel, detectEdiVer } from './loadingEdiExport.js';
import { computeTallyData } from './tallyReport.js';

/** [완료 저장] — row = { key, vsl, imo }. */
export async function completeVoyage(row, ctx) {
  const { chief, inspector, voyages, setNotice, setBusy: setBusyKey, clearConfirm } = ctx;
  const setConfirmKey = () => clearConfirm();   // 이 처리기는 확인 줄을 접기만 한다
    if (!chief) {   // V7.94-18: 수석검수/부수석만 완료 저장 가능
      alert('⚠️ 완료 저장 권한이 없습니다.\n\n항차 완료 저장은 수석검수사만 할 수 있습니다.\n(현재 로그인: ' + (inspector || '미상') + ')\n\n수석검수사에게 완료 저장을 요청하세요.');
      setConfirmKey(null);
      return;
    }
    // V8.92: 선적 미완 가드(RZOR R074E 사건 2026-07-13) — 선적 항차(voy_l)가 배정돼 있는데
    //   선적 완료 표시가 없으면(자료가 아직 안 와 lPtk=0이라 버튼이 열린 경우) 통삭제 전에
    //   명시적 확인을 받는다. 완료 저장은 항차 전체(양하+선적)를 보관소로 옮기고 화면에서 지운다.
    //   (실사고: RZOR 양하 완료 → 수석 완료 저장 → 선적 R074W 진행 예정인데 항차 전체 소실.)
    {
      const _info = (voyages[row.key] || {}).info || {};
      if (_info.voy_l && !_info.loadingDone && !_info.inspectorDone) {
        const go = window.confirm(
          `⚠ 이 항차에는 선적(${_info.voy_l})이 배정되어 있는데 선적 완료 표시가 없습니다.\n\n` +
          `완료 저장은 항차 전체(양하·선적)를 보관소로 옮기고 화면에서 지웁니다.\n` +
          `선적 작업이 남아 있으면 [취소]를 누르세요.\n\n정말 완료 저장할까요?`);
        if (!go) { setConfirmKey(null); return; }
      }
    }
    // TallyOne 1.8-12: **오프라인 배너를 믿고 막지 않는다.**
    //   1.8-11 은 `.info/connected` 가 false 면 완료 저장을 차단했다. 그런데 그 값이 **거짓으로
    //   false 에 멈춰 있는 경우**가 실측됐다(2026-08-05, 집 PC·유선). 배너가 떠 있는 상태에서
    //   누른 검수 완료가 서버에 정상 기록됐다(dischargeDoneAt·loadingDoneAt 11:39).
    //   `fbReconnect()` 의 goOffline→goOnline 이 `.info/connected` 구독을 끊고 복구를 못 한 탓으로
    //   보인다. 그 거짓 신호로 막으면 **완료 저장을 영영 못 하게 된다** — 원래 문제보다 나쁘다.
    //   → 막지 않는다. 아래 시간 제한이 '갇힘'을 막고, 시간이 넘으면 삭제하지 않는다.
    //     연결이 의심스러우면 알리기만 한다.
    if (!(await fbIsOnline())) {
      setNotice({ kind: 'warn', text: '⚠ 연결이 끊긴 것으로 보입니다 — 그래도 저장을 시도합니다.\n1분 안에 끝나지 않으면 중단하고 항차는 그대로 둡니다. (화면 새로고침으로 연결이 되살아나기도 합니다)' });
    }
    setBusyKey(row.key);
    try {
      // TallyOne 1.8-11: 시작한 뒤 신호가 끊겨도 **갇히지 않게** 시간 제한을 둔다.
      //   백업이 끝났는지 모르는 채로 삭제하는 일은 없어야 하므로, 시간이 넘으면 삭제하지 않고
      //   실패로 처리한다. 큐에 남은 쓰기는 연결이 살아나면 archive 에 들어가지만, **삭제는 안 한다.**
      const ok = await Promise.race([
        fbArchiveVoyageBeforeDelete(row.imo, row.key, voyages[row.key]),
        new Promise((res) => setTimeout(() => res('timeout'), 60000)),
      ]);
      if (ok === 'timeout') {
        setNotice({ kind: 'err', text: `완료 저장이 끝나지 않았습니다(${row.vsl}) — 신호가 끊긴 것으로 보입니다.\n항차는 그대로 두었습니다. 신호 잡히는 곳에서 다시 눌러 주세요.` });
        setBusyKey(null); setConfirmKey(null);
        return;
      }
      if (!ok) {
        // TallyOne 1.0(L5): alert → 인라인 알림
        setNotice({ kind: 'err', text: `완료 저장 실패(${row.vsl}) — 백업이 저장되지 않아 삭제하지 않았습니다. 네트워크 확인 후 다시 시도하세요.` });
        setBusyKey(null); setConfirmKey(null);
        return;
      }
      await fbDeleteVoyage(row.key, { archived: true });   // 3.60-19: 보관소 저장 뒤라 휴지통 복사는 건너뜀
      logWork('완료 저장', { voyageKey: row.key, mode: '' });
      setNotice({ kind: 'ok', text: `✅ ${row.vsl} 완료 저장 — 보관소로 이동했습니다.` });  // TallyOne 1.0(L5): 성공도 화면에 명시
    } catch (e) {
      console.error('[수석 완료] 실패:', row.key, e);
      setNotice({ kind: 'err', text: `완료 저장 중 오류가 발생해 삭제하지 않았습니다(${row.vsl}). ${e?.message || e}` });  // TallyOne 1.0(L5)
    }
    setBusyKey(null); setConfirmKey(null);
}

/** 실선적 서류 넷. voyageOf(key) 로 항차를 읽는다(지금 화면은 열린 항차 · 새 화면은 펼친 보관본). */
export function makePapers({ voyageOf, resolveBox, setNotice }) {
  const _ediMeta = (key, v) => {
    const info = (v && v.info) || {};
    // 1.88 (검수사 확정): 그 배가 «받은 판대로» 내보낸다 — 선적 수신 EDI 우선, 없으면 양하 수신 EDI 의 UNH 판.
    const ediVer = detectEdiVer(v?.loading?.raw?.edi?.text || v?.discharge?.raw?.edi?.text || '');
    return { vsl: info.vsl || key.split('_')[0] || 'VSL', vslFull: info.vslFull || '',
             voy: info.voy_l || info.voy || '', callsign: info.callsign || '', imo: info.imo || '',
             carrier: info.carrier || '', ediVer, ascHdr: info.ascHdr || '' };   // 1.88-01: 수집기가 실은 수신 ASC 머리
  };
  const _collectOrWarn = (row) => {
    const v = voyageOf(row.key);
    if (!v) return null;
    const got = collectActualLoading(v);
    if (!got.rows.length) { setNotice({ kind: 'err', text: '평택 선적분 자료가 없습니다.' }); return null; }  // TallyOne 1.0(L5)
    if (!got.useDoneOnly && !window.confirm(
      `선적확인(완료)된 컨이 아직 없습니다.\n전체 평택 선적분 ${got.totalPtk}대 기준으로 만들까요?`)) return null;
    return { ...got, meta: _ediMeta(row.key, v) };
  };
  // TallyOne 1.7: TALLYBOX가 연결돼 있으면 다운로드 대신 `{선박}\{항차}\` 에 바로 쓴다.
  //   연결 안 됐거나 미지원 브라우저면 종전대로 다운로드(폴백). 실패해도 다운로드로 떨어진다.
  const _saveOrDownload = async (row, kind, filename, text) => {
    logOutput(kind === 'asc' ? '실선적 ASC' : '실선적 EDI', { voyageKey: row.key, mode: 'loading' }, '내려받기');
    const v = voyageOf(row.key);
    const info = (v && v.info) || {};
    try {
      const root = await resolveBox();
      if (root) {
        const ext = filename.slice(filename.lastIndexOf('.'));
        const name = fileNameFor(kind, info.vsl || row.vsl, info.voy_d, info.voy_l, ext);
        const p = await writeTallyboxFile(root, info.vsl || row.vsl, folderName(info.voy_d, info.voy_l), name,
          new Blob([text], { type: 'text/plain' }));
        setNotice({ kind: 'ok', text: `✅ TALLYBOX\\${p} 저장 — 다운로드 폴더를 거치지 않았습니다.` });
        return;
      }
    } catch (e) {
      setNotice({ kind: 'err', text: `TALLYBOX 저장 실패 — 다운로드로 내려받습니다. (${e?.message || e})` });
    }
    downloadText(filename, text);
  };
  const exportActualEdi = (row) => {
    const got = _collectOrWarn(row);
    if (!got) return;
    _saveOrDownload(row, 'edi', `${got.meta.vsl}_${got.meta.voy}_ACTUAL_BAPLIE.edi`, buildActualBaplie(got.rows, got.meta));
  };
  // V8.94: 실선적 ASC(카스피 $604) — 선박코드는 기본 검수앱 코드, 저장 전 입력창에서 수정 가능(선박별 기억).
  const exportActualAsc = (row) => {
    const got = _collectOrWarn(row);
    if (!got) return;
    const lsKey = 'ascShipCode_' + got.meta.vsl;
    let saved = '';
    try { saved = localStorage.getItem(lsKey) || ''; } catch { /* 무시 */ }
    const input = window.prompt('ASC 선박코드(4자)\n기본은 검수앱 코드입니다. 다른 코드를 쓰면 고쳐 주세요.', saved || got.meta.vsl);
    if (input == null) return;
    const shipCode = (input.trim().toUpperCase() || got.meta.vsl).slice(0, 4);
    try { localStorage.setItem(lsKey, shipCode); } catch { /* 무시 */ }
    _saveOrDownload(row, 'asc', `${got.meta.vsl}${got.meta.voy}.ASC`, buildActualAsc(got.rows, { ...got.meta, shipCode }));
  };
  const exportEditExcel = async (row) => {
    const got = _collectOrWarn(row);
    if (!got) return;
    try {
      const buf = await buildEditExcel(got.rows, got.meta);
      const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `${got.meta.vsl}_${got.meta.voy}_EDIT.xlsx`;
      logOutput('수정용 엑셀', { voyageKey: row.key, mode: 'loading' }, '내려받기');
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setNotice({ kind: 'err', text: '엑셀 생성 실패: ' + (e && e.message || e) });  // TallyOne 1.0(L5)
    }
  };
  const excelToEdi = async (key, file) => {
    try {
      const { rows, errors } = await parseEditExcel(await file.arrayBuffer());
      if (!rows.length) { setNotice({ kind: 'err', text: '엑셀에서 컨테이너를 읽지 못했습니다.\n' + errors.join('\n') }); return; }  // TallyOne 1.0(L5)
      if (errors.length && !window.confirm(`형식 경고 ${errors.length}건:\n` + errors.slice(0, 8).join('\n') + '\n\n그래도 EDI를 만들까요?')) return;
      const meta = _ediMeta(key, voyageOf(key) || {});
      downloadText(`${meta.vsl}_${meta.voy}_ACTUAL_BAPLIE_수정본.edi`, buildActualBaplie(rows, meta));
      logOutput('수정본 EDI', { voyageKey: key, mode: 'loading' }, '내려받기');
      setNotice({ kind: 'ok', text: `✅ 수정본 EDI 생성 완료 — ${rows.length}대 (엑셀 기준)` });  // TallyOne 1.0(L5)
    } catch (err) {
      setNotice({ kind: 'err', text: '엑셀 읽기 실패: ' + (err && err.message || err) });  // TallyOne 1.0(L5)
    }
  };
  return { exportActualEdi, exportActualAsc, exportEditExcel, excelToEdi };
}

/** 마감 텔리 — row = { key, vsl, voy, state:'ready' }. */
export async function makeTally(row, ctx) {
  const { chief, resolveBox, setMsg, setBusy: setBusyKey, onArchiveChanged } = ctx;
    if (!chief) { alert('🔒 마감 텔리는 수석검수사만 생성할 수 있습니다.'); return; }
    if (row.state !== 'ready') return;            // 잠김 — 완료 저장 전에는 만들지 않는다
    setBusyKey(row.key); setMsg('');
    try {
      const { fbGetArchiveVoyage, fbMarkTallyMade } = await import('./firebase.js');
      const v = await fbGetArchiveVoyage(row.key);
      if (!v) throw new Error('보관소에서 항차를 찾지 못했습니다');
      const D = computeTallyData(v);
      const { generateTallyExcel } = await import('./tallyExcel.js');
      const root = await resolveBox();   // 권한이 식어 있으면 이 클릭 안에서 조용히 되살린다
      const r = await generateTallyExcel(D, { download: !root });
      let where = `${r.fname} 다운로드`;
      if (root) {
        const info = v.info || {};
        const folder = folderName(info.voy_d, info.voy_l);
        const name = fileNameFor('tally', info.vsl || row.vsl, info.voy_d, info.voy_l, '.xlsx');
        const p = await writeTallyboxFile(root, info.vsl || row.vsl, folder, name,
          new Blob([r.buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
        where = `TALLYBOX\\${p}`;
      }
      // 2.08 (검수사 확정 «마감 텔리를 작성을 누르면 마감텔리와 EDI ASC VGM리스트 또한 부가 서류등을
      //   한번에 저장되게» + «거기다 부가 자료만 더 첨부 하는 작업입니다»): 텔리와 같은 폴더에
      //   실선적 EDI·ASC·VGM 리스트를 함께 만든다. 선적분 없는 항차(양하만)는 텔리만 — 셋은 선적 산출물.
      const extras = [];
      try {
        const got = collectActualLoading(v);
        if (got.rows.length) {
          const info2 = v.info || {};
          const _voy = (info2.voy_l || info2.voy_d || '').toUpperCase();
          const meta2 = { vsl: (info2.vsl || row.vsl || '').toUpperCase(), voy: _voy,
            carrier: info2.carrier || '',
            ediVer: detectEdiVer(v?.loading?.raw?.edi?.text || v?.discharge?.raw?.edi?.text || ''),
            ascHdr: info2.ascHdr || '' };
          const _put = async (kind, fallbackName, text, mime = 'text/plain') => {
            let name = fallbackName;
            try { name = fileNameFor(kind, meta2.vsl, info2.voy_d, info2.voy_l, null); } catch { /* 규칙 없으면 기본명 */ }
            if (root) {
              await writeTallyboxFile(root, meta2.vsl, folderName(info2.voy_d, info2.voy_l), name,
                new Blob([text], { type: mime }));
            } else {
              const url = URL.createObjectURL(new Blob([text], { type: mime }));
              const a = document.createElement('a'); a.href = url; a.download = name;
              document.body.appendChild(a); a.click(); document.body.removeChild(a);
              setTimeout(() => URL.revokeObjectURL(url), 1000);
            }
            extras.push(name);
          };
          await _put('edi', `${meta2.vsl}_${meta2.voy}_ACTUAL_BAPLIE.edi`, buildActualBaplie(got.rows, meta2));
          // ASC 선박코드 — 저장된 값 있으면 안 묻고 쓴다(일괄 흐름에서 프롬프트 최소화)
          let shipCode = '';
          try { shipCode = localStorage.getItem('ascShipCode_' + meta2.vsl) || ''; } catch { /* 무시 */ }
          if (!shipCode) {
            const input = window.prompt('ASC 선박코드(4자) — 기본은 검수앱 코드', meta2.vsl);
            shipCode = ((input == null ? '' : input.trim().toUpperCase()) || meta2.vsl).slice(0, 4);
            try { localStorage.setItem('ascShipCode_' + meta2.vsl, shipCode); } catch { /* 무시 */ }
          }
          await _put('asc', `${meta2.vsl}${meta2.voy}.ASC`, buildActualAsc(got.rows, { ...meta2, shipCode }));
          const { generateVgmListHTML } = await import('./inspectionList.js');
          await _put('vgm', `${meta2.vsl}_${meta2.voy}_VGM_LIST.html`,
            generateVgmListHTML(got.rows, { vsl: meta2.vsl, voy_l: _voy }), 'text/html');
        }
      } catch (e2) {
        setMsg(`⚠ 부속 서류 일부 실패: ${e2?.message || e2}`);
      }
      logOutput('마감 텔리 엑셀', { voyageKey: row.key, mode: '' }, '내려받기');
      await fbMarkTallyMade(row.key);
      if (onArchiveChanged) onArchiveChanged();
      setMsg(`✅ ${where}${r.note ? ` · ${r.note}` : ''}${extras.length ? ` + 부속 ${extras.length}종(${extras.join(', ')})` : ' (선적분 없음 — 텔리만)'} — 발송 전 Final Work 총계 확인.`);
    } catch (e) {
      setMsg(`생성 실패(${row.vsl} ${row.voy}): ${e?.message || e}`);
    } finally {
      setBusyKey('');
    }
}

/** 보관본을 다시 연다. 물음은 부르는 쪽에서 끝낸 뒤 부른다. opts 를 주면 firebase 에 그대로 넘긴다. */
export async function restoreVoyage(key, opts) {
  const ok = await (opts ? fbRestoreVoyageFromArchive(key, opts) : fbRestoreVoyageFromArchive(key));
  if (ok === true) logRestore(key);
  return ok;
}
export function logRestore(key) { logWork('항차 되살림', { voyageKey: key, mode: '' }); }

const limit = (p, ms) => Promise.race([p, new Promise((res) => setTimeout(() => res('timeout'), ms))]);

/** 닫힌 항차만 되돌리는 판정 한 벌 — 두 화면의 되돌리기·[복원]이 함께 부른다. 물음·권한·글은 부르는 쪽. isLive = 화면이 이미 그 항차를 열어 두었는가.
 *  돌려주는 code — 'done' 되돌림 · 'open' 이미 열려 있음(안 씀) · 'none' 보관본 없음 · 'unchecked' 열렸는지 확인 못 함(안 씀) · 'failed' 안 써짐 · 'unknown' 써졌는지 모름. */
export async function restoreClosedVoyage(key, isLive) {
  let open;
  try { open = isLive() ? true : await limit(fbIsVoyageOpen(key), 30000); }
  catch (e) { console.warn('[되돌리기] 열린 항차 확인 실패', key, e); open = 'timeout'; }
  if (open === 'timeout') return { code: 'unchecked' };
  if (open) return { code: 'open' };
  let ok, error;
  const since = Date.now();   // 이 뒤에 되살린 것만 내 것이다
  try { ok = await limit(restoreVoyage(key, { onlyIfClosed: true }), 30000); }
  catch (e) { console.warn('[되돌리기] 답을 못 받음', key, e); ok = 'lost'; error = e; }
  if (ok === 'timeout' || ok === 'lost') {
    //  답만 끊겼을 수 있다 — 한 번 다시 읽고, 있으면 됐다고 한다. 시간 넘김은 늦게 써질 수 있어 «안 됐다»고 하지 않는다.
    let there;
    try { there = await limit(fbIsVoyageOpen(key), 15000); }
    catch (e) { console.warn('[되돌리기] 다시 읽기 실패', key, e); there = 'timeout'; }
    if (there === true) {
      //  그 사이 다른 데서(수집기 등) 열린 것일 수 있다 — 보관본에서 지금 되살린 것인지 맞댄다.
      let at;
      try { at = await limit(fbVoyageRestoredAt(key), 15000); }
      catch (e) { console.warn('[되돌리기] 되살린 때 읽기 실패', key, e); at = 'timeout'; }
      if (at === 'timeout') return { code: 'unknown', error };
      if (at < since) return { code: 'open' };
      logRestore(key);
      return { code: 'done' };
    }
    return { code: there === false && ok === 'lost' ? 'failed' : 'unknown', error };
  }
  if (ok === 'open') return { code: 'open' };
  return { code: ok ? 'done' : 'none' };
}

/** 1년 지난 보관 항차를 지운다. 지운 수를 돌려준다. */
export async function cleanupArchive() {
  const n = await fbCleanupArchive(365);
  logWork('보관소 정리', { voyageKey: '' });
  return n;
}
