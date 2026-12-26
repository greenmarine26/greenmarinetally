// PORT-MIS 입출항 칸(옛·새 항차 화면이 함께 씀) — 부두 자동 저장과 옛 자료 삭제는 속(useVoyage)의 savePierOf·removePm 이 한다.
import React from 'react';
import { portMisFitOf, portMisMissText, portMisMissHow } from '../portMisCore.js';
import { lookPortMis } from '../portMisMatch.js';
import { formatBerth, getShipStatus } from '../utils.js';
import { getShipBayDictData, getShipIdentity } from '../shipStructure.js';
import { isAdminUser } from '../workChoice.js';

export default function PortMisCard({ v }) {
  const { voyage, inspector, portMisData, pilotForecast, compMap, containers, savePierOf, removePm } = v;

        const vsl = (voyage?.info?.vsl || '').toUpperCase();
        const dictData = (() => {
          try { return getShipBayDictData(voyage?.info?.imo, voyage?.info?.vsl, { vslFull: voyage?.info?.vslFull || '' }); }
          catch { return null; }
        })();
        // M5.87: voyage.info.callsign 우선 (EDI 자동 추출), 없으면 베이사전
        // ★ 2.23 (검수사 «이 문제도 해결한 거 같은데 또 나오고») — **껍데기 항목에서도 신원을 읽는다.**
        //   `getShipBayDictData` 는 «베이 구조»를 주는 함수라 구조 없는 항목을 일부러 버린다.
        //   RZOR(RIZHAO ORIENT)는 RORO/LOLO 혼용선이라 셀 베이 매트릭스가 애초에 없다 — 사전에 콜사인 HOAG 가
        //   멀쩡히 있는데도 조회가 언제나 null 이라 이 카드가 매번 «콜사인: 없음» 을 띄웠다.
        //   PORT-MIS 에는 그 배가 키 HOAG 로 들어와 있었다 — **콜사인만 있으면 붙는 자리였다.**
        const identData = (() => {
          try { return getShipIdentity(voyage?.info?.imo, voyage?.info?.vsl); } catch { return null; }
        })();
        const dictCallsign = voyage?.info?.callsign || dictData?.callsign || dictData?.bayDef?.callsign || identData?.callsign || '';
        //  ★★ 2.78 (검수사 지시 2026-08-28) — **PORT-MIS 는 베이매트릭스 신원으로 부른다.**
        //    *«포트미스 호출 자료를 베이메트릭스 자료로 호출 바랍니다. 자꾸 틀리게 호출하니
        //      포트미스에 등록이 안되었다고 합니다»* · *«약자로 포트미스 조회하는 오류는 없었으면
        //      합니다. 선박 풀네임으로 조회하세요»*
        //
        //    여기 있던 **6단계 손매칭 130줄**을 걷어내고 공용 매처(`portMisMatch.matchPortMis`)로
        //    바꾼다. 그 130줄이 남긴 병이 셋이었다.
        //      ① 4단계(선명 원문 부분포함)가 **정규화·콜사인배제·신선도 없이** 5단계보다 먼저 돌아
        //         2.5-02 가 5단계에 채운 가드를 무력화했다.
        //      ② `_nameMatchesPm` 이 **앞 5자 슬라이스**라 SAWASDEE 시리즈가 «SAWAS» 로 뭉갰다
        //         (2.5-02 가 고친 그 병이 이 가드에 그대로 남아 있었다).
        //      ③ 콜사인 배제에 `dictData.callsign` 만 써서, 애써 만든 `dictCallsign` 폴백을 안 봤다.
        //    ⇒ 같은 규칙이 여덟 벌이던 것을 한 벌로 모은다(XrayTab·HomePage·ChiefDashboard·
        //      ShipIntroCard·출항임박·질문기까지 전부 같은 함수를 부른다).
        //    ⚠ 아래 평택 우선/폴백(M5.90)과 표시 문구는 **그대로 둔다** — 이번 판은 «찾는 법» 만 바꾼다.
        let matchedBy = '';
        let matchedKey = '';
        const pmLook = lookPortMis(portMisData, { ...(voyage?.info || {}),
          //  베이매트릭스 신원을 매처에 그대로 넘긴다(매처도 스스로 찾지만, 화면이 이미 푼 값이 있으면 그것이 빠르다).
          callsign: dictCallsign || voyage?.info?.callsign || '',
          vslFull: voyage?.info?.vslFull || dictData?.name || '' });
        let pm = pmLook.rec;   // 5.69: 이 항차 작업 예정과 맞는 신고만 — 없으면 null 이고 까닭은 pmLook
        if (pm) {
          matchedKey = Object.keys(portMisData || {}).find((k) => portMisData[k] === pm) || '';
          matchedBy = 'dict-identity';
        }
        // M5.90: 매칭 결과를 후처리 — 평택 우선, 평택 없으면 인천 fallback 표시
        //   - 같은 선박이 평택 + 인천 둘 다 있으면 평택 데이터 사용
        //   - 평택만 없으면 인천 데이터 사용하되 "인천 출항 정보" 명시
        let fallbackInfo = null;  // { fromPort, etd } 평택 외 항만의 출항 정보
        if (pm) {
          const isPyeongtaek = (p) => {
            const port = (p?.port || '').toUpperCase().trim();
            return !port || port === '평택' || port === '평택항' || port === 'PYEONGTAEK';
          };
          // 매칭 결과가 평택이 아니면 같은 선박의 평택 데이터 검색
          if (!isPyeongtaek(pm)) {
            const matchedCs = (pm.callsign || '').toUpperCase();
            const matchedName = String(pm.vesselName || '').toUpperCase().replace(/\s+/g, '');
            const pyeongtaekEntry = Object.entries(portMisData).find(([k, p]) => {
              if (!p || k === matchedKey) return false;
              if (!isPyeongtaek(p)) return false;
              if (portMisFitOf(p, voyage?.info) !== 'ok') return false;   // 5.69: 평택 신고를 다시 찾는 자리도 지난·다음 기항 것은 쓰지 않는다(판정 한 벌)
              const pcs = (p.callsign || '').toUpperCase();
              const pn = String(p.vesselName || '').toUpperCase().replace(/\s+/g, '');
              // 콜사인 매칭
              if (pcs && matchedCs) {
                if (pcs === matchedCs) return true;
                if (pcs.length >= 4 && matchedCs.length >= 4 &&
                    (pcs.startsWith(matchedCs) || matchedCs.startsWith(pcs))) return true;
              }
              // 선박명 매칭
              if (pn && matchedName && pn.length >= 5 && matchedName.length >= 5 &&
                  (pn.includes(matchedName.slice(0, 5)) || matchedName.includes(pn.slice(0, 5)))) {
                return true;
              }
              return false;
            });
            if (pyeongtaekEntry) {
              // 평택 데이터 발견 → 그것을 메인으로 사용
              fallbackInfo = { fromPort: pm.port, etd: pm.etd, eta: pm.eta };
              pm = pyeongtaekEntry[1];
              matchedKey = pyeongtaekEntry[0];
              matchedBy += '+pyeongtaek-pref';
            } else {
              // 평택 데이터 없음 → 인천 등 외부 항만 정보 사용
              fallbackInfo = { fromPort: pm.port, etd: pm.etd, eta: pm.eta, isFallback: true };
            }
          }
        }

        //  ★ 2.63-03 (검수사 지시 «포트미스에 없을시 베이메트릭스에 자료와 도선사이트를 매칭해서 올려 노면
        //    됩니다»): 도선 예보 매칭 한 벌 — 코드 키 직접, 없으면 **사전 콜사인**으로 도선사이트 항목을 찾는다.
        const _pfMatch = (() => {
          try {
            //  2.63-03 보강 (검수사 «현실성 없는 정보를 올리는건 안되는것입니다»): 지나간 도선 시각은
            //  현실이 아니다 — 미래(±12h 유예)인 예보만 올린다. 둘 다 낡았으면 카드를 안 올린다.
            const _fresh = (p) => {
              if (!p) return null;
              const _t = (v) => { const m = String(v || '').match(/(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]).getTime() : null; };
              const lim = Date.now() - 12 * 3600000;
              const arrOk = _t(p.nextArr) != null && _t(p.nextArr) >= lim;
              const depOk = _t(p.nextDep) != null && _t(p.nextDep) >= lim;
              if (!arrOk && !depOk) return null;
              return { ...p, nextArr: arrOk ? p.nextArr : '', nextArrBerth: arrOk ? p.nextArrBerth : '', nextDep: depOk ? p.nextDep : '', nextDepBerth: depOk ? p.nextDepBerth : '' };
            };
            const direct = _fresh(pilotForecast[vsl]);
            if (direct) return direct;
            const _cs = String(dictCallsign || voyage?.info?.callsign || '').toUpperCase().trim();
            if (!_cs) return null;
            const byCs = Object.values(pilotForecast || {}).find((p) => p && String(p.callsign || '').toUpperCase().trim() === _cs);
            return _fresh(byCs);
          } catch (e) { return null; }
        })();
        // M5.71 디버그 카드 → 2.78-01: 후보 줄 제거(slice(0,3)은 후보가 아니라 목록 앞 3개였다 — MCSC 실물 보고).
        //   문구도 «매칭 미확인»이 아니라 «신고가 없습니다»로 — 매처(2.78)는 제대로 돌았고 자료가 없는 것이다.
        if (!pm) {
          //  2.63-03: PORT-MIS 미등록이어도 도선 예보가 있으면 그것을 정식 카드로 — SWTD 류(등록 없는 배).
          if (_pfMatch) {
            const fmtPf = (v) => { if (!v) return ''; const [d, t] = String(v).split(' '); return `${(d || '').slice(5)} ${t || ''}`.trim(); };
            return (
              <div className="mb-3 bg-sky-950/50 border border-sky-800/50 rounded-pill px-3 py-2 text-sm">
                <span className="text-sky-300 font-bold text-xs">⚓ 도선 예보 (평택도선사회)</span>
                {_pfMatch.nextArr && <span className="text-dim-100 ml-2">입항 <b className="text-emerald-300">{fmtPf(_pfMatch.nextArr)}</b>{_pfMatch.nextArrBerth ? ` (${_pfMatch.nextArrBerth})` : ''}</span>}
                {_pfMatch.nextDep && <span className="text-dim-100 ml-2">출항 <b className="text-amber-300">{fmtPf(_pfMatch.nextDep)}</b>{_pfMatch.nextDepBerth ? ` (${_pfMatch.nextDepBerth})` : ''}</span>}
                <div className="text-2xs text-dim-400 mt-0.5">평택 {portMisMissText(pmLook)} — 베이사전 신원(콜사인 {String(dictCallsign || '?')})으로 도선사이트와 매칭 · 확정에 가까움</div>
              </div>
            );
          }
          if (Object.keys(portMisData).length === 0) return null;
          //  2.78-02 (검수사 «왜 아직도 선박명이 약자 MCSC인가요? 그걸로 조회가 되나요?»):
          //    조회는 2.78부터 약자를 안 쓰는데 이 칸의 «선박명»이 4자 코드(vsl)를 보여주고 있었다.
          //    베이매트릭스 풀네임을 보이고 약자는 괄호 참고로만. (사전 이름의 탭·전각공백도 걷는다)
          const _cardNm = String(voyage?.info?.vslFull || dictData?.name || '').replace(/[\t\u3000]/g, ' ').replace(/\s+/g, ' ').trim();
          return (
            <div className="mb-3 bg-orange-950/40 border border-orange-700/50 rounded-pill px-3 py-2 text-xs">
              <span className="text-orange-300 font-bold">평택 {portMisMissText(pmLook)}</span>
              <span className="text-dim-200 ml-2">선박명: <b>{_cardNm || vsl}</b>{_cardNm ? ` (${vsl})` : ''} · 콜사인: <b>{dictCallsign || '없음'}</b></span>
              <div className="text-dim-400 text-2xs mt-0.5">{portMisMissHow(pmLook)}</div>
            </div>
          );
        }
        const fmtDT = (s) => {
          if (!s) return '-';
          const m = String(s).match(/(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/);
          return m ? `${m[2]}/${m[3]} ${m[4]}:${m[5]}` : s;
        };
        // M5.82: PORT-MIS의 berth/pier를 voyage.info에 자동 저장
        //   - voyage.info의 berth/pier가 PORT-MIS와 다르면 갱신 (선박 부두 이동 대응)
        //   - 다른 검수원도 즉시 공유 (Firebase 동기화)
        //   - voucher의 PIER/BERTH 자동 채움 효과
        // M6.13: 잘못된 berth 값 (MBM 등 코드) 검증 + 자동 정리
        // M6.18c: utils.js의 isValidBerth 사용 (블랙리스트 방식)
        //   확장 v1.0.0 또는 옛 PORT-MIS 파서가 "MBM" 같은 시설 코드를 berth로 저장한 경우 정리
        savePierOf(pm);
        // V8.09-11/14: 선박 현재 상태 판정. ETD 지나도 작업 미완료면 '일정 미확정'(입항지연 등).
        //   작업 진행률(현재 모드 기준 완료/전체)을 함께 넘겨 '출항함'을 작업 완료 시에만 판정.
        const _wkTotal = containers.length;
        const _wkDone = containers.filter(c => compMap[c.cn]).length;
        const shipSt = getShipStatus(pm, Date.now(), { done: _wkDone, total: _wkTotal });
        const toneClass = {
          sailing: 'bg-sky-900/50 border-sky-700/50 text-sky-200',
          berthed: 'bg-emerald-900/40 border-emerald-700/50 text-emerald-200',
          departed: 'bg-ink-750/60 border-line-strong/50 text-dim-200',
          unsure: 'bg-amber-900/40 border-amber-600/50 text-amber-200',
          unknown: 'bg-ink-750 border-line-strong text-dim-200',
        }[shipSt.tone] || 'bg-ink-750 text-dim-200';
        return (
          <div className="mb-3 bg-cyan-950/40 border border-cyan-700/50 rounded-pill px-3 py-2 text-sm">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-cyan-300 font-bold">⚓ PORT-MIS</span>
              {/* V8.09-11: 평택 정박중 + 부두 있음 → 부두 배지 */}
              {shipSt.showBerth && pm.pier === 'PCTC' && pm.berth && (
                <span className="bg-blue-900/60 border border-blue-700/50 text-blue-200 px-2 py-0.5 rounded font-bold text-xs">
                  📍 PCTC · {formatBerth(pm.berth)}
                </span>
              )}
              {shipSt.showBerth && pm.pier === 'PNCT' && pm.berth && (
                <span className="bg-purple-900/60 border border-purple-700/50 text-purple-200 px-2 py-0.5 rounded font-bold text-xs">
                  📍 PNCT · {formatBerth(pm.berth)}
                </span>
              )}
              {shipSt.showBerth && !pm.pier && pm.berth && (
                <span className="bg-ink-750 text-dim-200 px-2 py-0.5 rounded text-xs">
                  📍 {formatBerth(pm.berth)}
                </span>
              )}
              {/* 평택 정박중인데 부두 없음 → 옛 데이터 경고 */}
              {shipSt.showBerth && !pm.berth && !fallbackInfo?.isFallback && (
                <span className="bg-red-900/40 border border-red-700/40 text-red-300 px-2 py-0.5 rounded text-xs font-bold">
                  ⚠ 부두 정보 없음 (옛 데이터)
                </span>
              )}
              {/* 평택 정박중이 아니면 상태 라벨 (항해중·출항·타항만) */}
              {!shipSt.showBerth && !fallbackInfo?.isFallback && (
                <span className={`px-2 py-0.5 rounded text-xs font-bold border ${toneClass}`}>
                  {shipSt.label}
                </span>
              )}
              <span className="text-dim-100">
                입항 <span className="font-bold text-emerald-300">{fmtDT(pm.eta)}</span>
              </span>
              <span className="text-dim-400">·</span>
              <span className="text-dim-100">
                출항 <span className="font-bold text-amber-300">{fmtDT(pm.etd)}</span>
              </span>
              {pm.voyageType && <span className="text-dim-300 text-xs">[{pm.voyageType}]</span>}
            </div>
            {/* V9.33: 평택도선사회 도선 예보 (사용자 확정 2026-08-01 — "포트미스는 예보 성격,
                도선사협회는 확정과 비슷"). PORT-MIS 값을 덮지 않고 아래 줄에 확정시각으로 함께 표시. */}
            {(() => {
              const pf = _pfMatch;   // 2.63-03: 코드 키 + 콜사인 폴백 한 벌
              if (!pf || (!pf.nextDep && !pf.nextArr)) return null;
              const fmtPf = (v) => {
                if (!v) return '';
                const [d, t] = String(v).split(' ');
                return `${(d || '').slice(5)} ${t || ''}`.trim();
              };
              return (
                <div className="mt-1 flex items-center gap-2 flex-wrap text-sm bg-sky-950/50 border border-sky-800/50 rounded px-2 py-1">
                  <span className="text-sky-300 font-bold text-xs">⚓ 도선 예보</span>
                  {pf.nextArr && (
                    <span className="text-dim-100">
                      입항 <span className="font-bold text-emerald-300">{fmtPf(pf.nextArr)}</span>
                      {pf.nextArrBerth && <span className="text-dim-300 text-xs ml-1">({pf.nextArrBerth})</span>}
                    </span>
                  )}
                  {pf.nextArr && pf.nextDep && <span className="text-dim-400">·</span>}
                  {pf.nextDep && (
                    <span className="text-dim-100">
                      출항 <span className="font-bold text-amber-300">{fmtPf(pf.nextDep)}</span>
                      {pf.nextDepBerth && <span className="text-dim-300 text-xs ml-1">({pf.nextDepBerth})</span>}
                    </span>
                  )}
                  <span className="text-sky-400/70 text-2xs">평택도선사회 · 확정에 가까움</span>
                </div>
              );
            })()}
            {/* M5.90: 평택 데이터 없음 — 인천/타항만 출항 정보 fallback */}
            {fallbackInfo?.isFallback && (
              <div className="mt-1 bg-amber-950/50 border border-amber-700/50 rounded px-2 py-1 text-xs">
                <span className="text-amber-300 font-bold">⚠ 평택 PORT-MIS 등록 없음</span>
                <span className="text-amber-200 ml-2">
                  → <b>{fallbackInfo.fromPort}</b> 출항 <b>{fmtDT(fallbackInfo.etd)}</b> 정보로 평택 도착 예상 표시
                </span>
              </div>
            )}
            {/* M5.83: 매칭 진단 정보 (작은 글씨로 카드 아래) */}
            <div className="text-2xs text-dim-400 mt-1 font-mono flex gap-3 flex-wrap">
              {/* 4.87-10: «매칭 방식 · 키» 는 개발자용 진단이다 — 관리자(소유자·숨은 시험 계정)에게만. 선박명·저장 시각·옛 데이터 삭제는 종전대로 모두에게 */}
              {(() => { try { return isAdminUser(inspector); } catch (e) { console.warn('[PORT-MIS 칸] 관리자 판정 실패 — 진단 줄을 숨긴다', e); return false; } })() && (<>
              <span data-pm-diag="1">매칭: <span className="text-cyan-400">{matchedBy}</span></span>
              <span data-pm-diag="1">키: <span className="text-amber-400">{matchedKey || '?'}</span></span>
              </>)}
              <span>선박명: <span className="text-emerald-400">{pm.vesselName || '?'}</span></span>
              <span>저장: <span className="text-purple-400">{pm.updatedAt ? new Date(pm.updatedAt).toLocaleString('ko-KR', {month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit'}) : '?'}</span></span>
              {!pm.berth && !fallbackInfo?.isFallback && (
                <button
                  onClick={() => removePm(pm, matchedKey, vsl)}
                  className="text-red-400 hover:text-red-300 underline"
                >
                  🗑 이 옛 데이터 삭제
                </button>
              )}
            </div>
          </div>
        );
      }
