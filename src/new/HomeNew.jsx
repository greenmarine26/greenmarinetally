// 새 홈의 값 잇기 — 속(src/home)의 값과 저장 함수를 src/home2 화면이 받는 모양으로 넘긴다. 셈·저장을 새로 만들지 않는다.
import { useState } from 'react';
import ShipPolicyModal from '../components/ShipPolicyModal.jsx';   // 1.83: 실 정책 수정 모드
import { policyComboLabel, matchShipPolicy } from '../shipPolicies.js';   // 1.83: 선박 실 정책 판 · 4.25: 상세에 그 배 정책 한 줄(matchShipPolicy)
import { getTextSize } from '../utils.js';   // 5.37-02: 항차 목록 «본선 작업중 검수원 N명» — 로그인 현황판·수석 상황판과 같은 한 벌(검수사 2026-12-04 05:58)
import { sideCancelled } from '../utils.js';   // 1.77-02: 도선→작업시작 환산 · 2.24: 평택 다음 항
import { standbyNamesOf, chiefDeskNamesOf } from '../equipHold.js';   // 4.73 · 5.44-02: 호기 없는 수석은 «(수석)»
import { isVisibleStaff, isExecOnly } from '../staffList.js';   // 1.41: 수석 대시보드 버튼 노출 판정 단일화
import { isOwnerName } from '../adminGuard.js';   // TallyOne 1.19: 오답 미회신 줄은 소유자에게만   // V9.44: 수석 대시보드 버튼은 수석에게만  // V9.38: 배지 판정 단일 규칙(콘앱과 공용)
import Home2 from '../home2/HomePage.jsx';   // 5.59 새 화면 홈(미르 결과-2) — «설정 → 화면 → 새 화면»을 켠 기기에서만
import { voyageVm, meTodayVm } from '../home2/homeVm.js';
import { shrinkToBase64, shipViewOf, bayProgressOf, processVoysOf, policyGroupsOf, forecastTargetText } from '../home/homeCore.js';
import { runProcessNow } from '../home/useHome.js';

export default function HomeNew({ h, voyages, inspectors, inspector, pilotForecast, onOpenVoyage, onOpenChiefDashboard, heartbeat, onOpenAux, onRefreshData, refreshing, refreshedAt }) {
  const {
    currentPier, gpsState, pierFilter, setPierFilter, measureGps, healthIssueCount, hbView, shipPols, fbUnanswered, _chiefBtn, _viewOnly, list, waitList, activeInspectors, isAllDone, createVoyage, deleteVoyagePart, completeVoyage, undoInspectorDone, readForecast, saveForecast, zapOf, byKey, modeDoneOf, _me,
  } = h;
  const [polEdit, setPolEdit] = useState(null);   // { vsl, policy } — 실 정책 수정 창 대상
  //  선박 실 정책 목록 — 옛 홈 판과 같은 값(조합 묶음 한 벌).
  const { groups: polGroups, keys: polKeys } = policyGroupsOf(shipPols);
  const shipPolicies = polKeys.flatMap((combo) => polGroups[combo].map(({ k, pol }) => ({ id: k, vsl: pol.name || k, code: pol.code || '', combo, policy: pol })));
  //  예보 미리보기 — 읽기·항차 찾기는 속의 함수, 여기는 새 창이 받는 모양으로 옮기기만.
  const parseForecast = (text) => {
    const { fc, match } = readForecast(text);
    if (!fc) return null;
    return {
      ...fc, vsl: fc.vsl || (match ? match.info.vsl : ''), key: match ? match.key : '',
      fullTeu: fc.calc.full, emptyTeu: fc.calc.empty, totalTeu: fc.teu ? fc.teu.total : fc.calc.full + fc.calc.empty + fc.calc.luggage,
      matchOk: !!match, matchText: forecastTargetText(fc, match),
    };
  };
  const readImage = async (file) => {
    const b64 = await shrinkToBase64(file);
    if (!b64) alert('그림을 읽지 못했습니다.');
    return b64;
  };
  const _now = Date.now();
  const _vms = [...list, ...waitList].map((v) => {
    let sv;
    try { sv = shipViewOf(v, pilotForecast); } catch (e) { console.warn('[5.59 새 화면] 배 자료 계산 실패', v.key, e); return null; }
    const _units = (sec, st) => { try { return bayProgressOf(sec, st?.units, null).map((r) => ({ bay: r.bay, done: r.done, total: r.n })); } catch (e) { return []; } };
    const _pol = matchShipPolicy(v.info?.vsl || '', shipPols);
    return voyageVm(v, sv, {
      now: _now,
      pilotForecast,
      hasData: !waitList.includes(v),
      cancelD: sideCancelled(v.info, 'discharge'), cancelL: sideCancelled(v.info, 'loading'),
      bayD: _units(v.discharge, sv.disStats), bayL: _units(v.loading, sv.loaStats),
      modeDone: modeDoneOf(v), inspectorDone: isAllDone(v),
      //  임원진은 실 정책을 고치지 않는다(보기만) — 옛 상세처럼 정책 줄을 내지 않는다.
      policy: _pol && !isExecOnly(inspector) ? { code: _pol.code || '', label: policyComboLabel(_pol) || '' } : null,
      zapState: zapOf(v.key).zap, zapMessage: zapOf(v.key).zapMsg,
    });
  }).filter(Boolean);
  const _act = {}, _stb = {}, _chf = {};
  for (const v of [...list, ...waitList]) {
    const a = activeInspectors[v.key] || [];
    if (a.length) _act[v.key] = a.map((x) => ({ name: x.name }));
    const vis = (n) => isVisibleStaff(n, isOwnerName(inspector));
    const sb = standbyNamesOf(inspectors, v.key, a.map((x) => x.name), vis); if (sb && sb.length) _stb[v.key] = sb;
    const ch = chiefDeskNamesOf(inspectors, v.key, vis); if (ch && ch.length) _chf[v.key] = ch;
  }
  const _refAgo = refreshedAt ? Math.max(0, Math.floor((_now - refreshedAt) / 60000)) : null;
  return (
    <>
    <div className="t1-root" data-t1-theme="dark" data-t1-text={getTextSize() === 2 ? 'large' : 'normal'} data-t1-set="a" data-home-root="1" data-home-layout="new">
      <Home2
        embedded
        inspector={inspector}
        canOpenChief={_chiefBtn}
        isOwner={isOwnerName(inspector)}
        viewOnly={_viewOnly}
        now={_now}
        voyages={_vms}
        activeInspectors={_act} standbyNames={_stb} chiefNames={_chf}
        pierFilter={pierFilter} currentPier={currentPier} gpsState={gpsState}
        onPierFilterChange={setPierFilter} onMeasureGps={() => measureGps(true)}
        heartbeat={{ state: hbView.state === 'ok' ? 'ok' : hbView.state === 'none' ? 'none' : 'down', ageMin: hbView.ageMin, cycleMin: hbView.cycleMin, version: hbView.version || '' }}
        healthIssueCount={healthIssueCount}
        onOpenAux={onOpenAux}
        meToday={meTodayVm(_me, _now)}
        refreshing={refreshing}
        refreshedAtLabel={_refAgo == null ? '' : _refAgo === 0 ? '방금' : `${_refAgo}분 전`}
        onRefreshData={onRefreshData}
        onOpenVoyage={(key, mode) => onOpenVoyage(key, mode)}
        onOpenChiefDashboard={onOpenChiefDashboard}
        onCreateVoyage={async ({ mode, vsl: _vs, voy: _vy }) => {
          if (mode !== 'discharge' && mode !== 'loading') return;
          try { const key = await createVoyage(mode, String(_vs || ''), String(_vy || '')); if (key) onOpenVoyage(key); }
          catch (e) { console.error('[5.59 새 항차] 실패', e); alert(`새 항차를 만들지 못했습니다 — ${e && e.message ? e.message : e}`); }
        }}
        parseForecast={parseForecast}
        readImage={readImage}
        onSaveForecast={async ({ text, image }) => {
          const { fc, match } = readForecast(text);
          try { return await saveForecast(fc, match, text, image || ''); }
          catch (e) { console.error('[예보 저장] 실패:', e); alert(`예보를 저장하지 못했습니다 — ${e && e.message ? e.message : e}`); return false; }
        }}
        onRequestProcessNow={(vm) => {
          const v = byKey[vm.key];
          if (v) runProcessNow(v, processVoysOf(v, modeDoneOf(v)), inspector, zapOf(v.key));
        }}
        onEditShipPolicy={(p) => {
          if (isExecOnly(inspector)) return;
          //  실 정책 판에서 누른 것은 p.id(저장 열쇠)가 있고, 배 상세에서 누른 것은 배 코드만 온다.
          if (p.id) { setPolEdit({ vsl: (shipPols && shipPols[p.id]) ? p.id : (p.policy.name || p.id), policy: p.policy }); return; }
          const pol = matchShipPolicy(p.vsl || '', shipPols);
          if (pol) setPolEdit({ vsl: pol.name || p.vsl || '', policy: pol });
        }}
        onComplete={(key, mode) => completeVoyage(key, mode)}
        onUndoComplete={(key, mode) => undoInspectorDone(key, mode)}
        onDeleteVoyage={async (key, scope) => {
          try { await deleteVoyagePart(key, scope); }
          catch (e) { console.error('[5.59 삭제] 실패:', e); alert(`삭제하지 못했습니다 — ${e && e.message ? e.message : e}`); }
        }}
        shipPolicies={shipPolicies}
        policyReadOnly={isExecOnly(inspector)}
        feedbackCount={fbUnanswered}
      />
    </div>
    {polEdit && !isExecOnly(inspector) && (   /* 5.54 임원진은 실 정책을 고치지 않는다(보기만) */
      <ShipPolicyModal open vsl={polEdit.vsl} code={polEdit.policy?.code || ''} inspector={inspector}
        initial={polEdit.policy} onSaved={() => setPolEdit(null)} onClose={() => setPolEdit(null)} />
    )}
    </>
  );
}
