// 새 작업 화면의 판 내용 — 장 고르기 · 호기 · 더보기 · 경고 · 되돌리기. 값과 함수는 모두 GuidedWorkPanel(vm)·BayViewWork(w2)의 지금 것이다.
import React from 'react';
import ChiefMirBar from '../components/ChiefMirBar.jsx';
import { OwnerDoorChip } from '../components/OwnerOver.jsx';

const hhmm = (ms) => { if (!ms) return ''; const d = new Date(ms); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const last4 = (cn) => String(cn || '').slice(-4);
const posOf = (c) => `${parseInt(c.bay, 10)}-${c.row}-${c.tier}`;

export const Btn = ({ children, onClick, disabled, tone = '', ...rest }) => (
  <button type="button" className={`w2-pb${tone ? ` w2-pb-${tone}` : ''}`} onClick={onClick} disabled={disabled} {...rest}>{children}</button>
);
const Group = ({ title, children }) => (<div className="w2-pg"><div className="w2-pg-t">{title}</div>{children}</div>);

//  장 이름 판(설계 2-7)
export function BayPanel({ vm, goHatch }) {
  const { w2 } = vm;
  const s = vm.sheet;
  const cur = vm.selectedGroup;
  const listOnly = vm.pickGroups.filter((g) => g.listOnly && !vm.groups.some((y) => y.center === g.center));
  const crane = w2.crane;
  return (
    <>
      <div className="w2-prow">
        <Btn onClick={() => goHatch(w2.bay.prev)} disabled={w2.bay.prev == null}>◀ 앞 장</Btn>
        <Btn onClick={() => goHatch(w2.bay.next)} disabled={w2.bay.next == null}>뒷 장 ▶</Btn>
        <Btn onClick={() => vm.openSheet('equip')}>{vm.equip ? `${vm.equip} 바꾸기` : '호기 바꾸기'}</Btn>
      </div>
      <div className="w2-chips">
        {vm.groups.map((g) => (
          <div key={g.center} className="w2-chip-cell">
            <button type="button" className={`w2-chip${g.center === cur ? ' on' : ''}`} onClick={() => goHatch(g.center)} data-w2-chip={g.center}>
              <b>{w2.bay.titleOf(g.center)}</b><span>데크 {vm.chipShowOf(g.center).dn} · 홀드 {vm.chipShowOf(g.center).hn} 남음</span>{vm.chipShowOf(g.center).dp + vm.chipShowOf(g.center).hp > 0 ? <span>시프팅 예정 {vm.chipShowOf(g.center).dp + vm.chipShowOf(g.center).hp}</span> : null}
            </button>
            {s.fn.splitOf(g.center, g.center === cur ? vm.selectedTier : null).map((pt) => (
              <Btn key={pt.key} data-w2-split={pt.lab} onClick={() => { s.fn.goBayPart(pt, g.center === cur ? vm.selectedTier : null); vm.closeSheet(); }}>{pt.lab}</Btn>
            ))}
          </div>
        ))}
      </div>
      {listOnly.length > 0 && (
        <Group title={`자리 모름 ${vm.listOnlyN}대 — 빈 베이 고르기`}>
          <div className="w2-chips">
            {listOnly.map((g) => (
              <button type="button" key={g.center} className={`w2-chip${g.center === cur ? ' on' : ''}`} onClick={() => { vm.fn.pickGroup(g); vm.closeSheet(); }} data-w2-chip={g.center}><b>{w2.bay.titleOf(g.center)}</b><span>빈 베이</span></button>
            ))}
          </div>
        </Group>
      )}
      <Group title="터미널 기준">
        {(crane.rows || []).length === 0 && <div className="w2-pt">{crane.why || '터미널 실적이 아직 없습니다'}</div>}
        {(crane.rows || []).map((r) => {
          const held = crane.heldBy(`${r.no}호기`);
          return (
            <Btn key={r.no} data-w2-crane={r.no} disabled={!!held} onClick={() => { crane.assign(r.no); goHatch(r.bay, r.tier || 'deck'); }}>
              {r.no}호기 · {w2.bay.titleOf(r.bay)} {r.tier === 'hold' ? '홀드' : r.tier === 'deck' ? '데크' : '단 미상'} · {hhmm(r.at)}{held ? ` · ${held} 작업 중` : ''}
            </Btn>
          );
        })}
      </Group>
      {crane.follow ? <Btn onClick={crane.stopFollow} data-w2-follow="off">따라가기 끄기</Btn> : (<>
        <Btn onClick={crane.startFollow} disabled={!crane.canFollow} data-w2-follow="on">터미널 따라가기</Btn>
        {crane.followNote && (crane.rows || []).length > 0 ? <div className="w2-pt">{crane.followNote}</div> : null}
      </>)}
      <Btn onClick={w2.toManual}>수동으로</Btn>
      <Btn onClick={w2.toClassic}>배 화면으로</Btn>
    </>
  );
}

export function EquipPanel({ vm }) {
  const { w2 } = vm;
  return (
    <>
      {w2.crane.equipList.map((n) => {
        const held = w2.crane.heldBy(n);
        return (
          <Btn key={n} disabled={!!held} tone={vm.equip === n ? 'on' : ''} data-w2-equip={n}
            onClick={() => { if (vm.equipStep) vm.fn.pickEquip(n); else w2.crane.assign(parseInt(n, 10)); vm.closeSheet(); }}>
            {n}{held ? ` · ${held} 작업 중` : ''}
          </Btn>
        );
      })}
    </>
  );
}

//  더보기 — 윗부분(이 컨 · 알림 머리). 해치 알림은 늘 마운트된 자리에 따로 온다(Work2Sheet keep).
export function MoreTop({ vm, confEl }) {
  const s = vm.sheet, f = s.fn, card = vm.card, x = vm.w2Extra || {};
  const loading = vm.mode === 'loading';
  const then = (fn) => () => { vm.closeSheet(); fn(); };
  return (
    <>
      <Group title="이 컨">
        {card && card.twin ? <Btn onClick={then(() => { vm.fn.closeFix(); vm.fn.setSingleMode(false); vm.fn.setHoldOpen(true); })}>보류</Btn> : null}
        {card ? <Btn onClick={then(() => vm.fn.openContainer(card.main))}>컨 상세</Btn> : <div className="w2-pt">지금 카드가 없습니다</div>}
        {card && card.twin ? <Btn onClick={then(() => vm.fn.openContainer(card.twin))}>뒤 컨 상세 {last4(card.twin.cn)}</Btn> : null}
        {card && loading ? (card.twin ? <Btn onClick={then(f.openPosWrong)}>다른 칸에 실음</Btn> : <Btn onClick={then(f.setPosForMain)}>다른 칸에 실음</Btn>) : null}
        {card && loading && !card.twin && !s.slotMode ? <Btn onClick={then(() => { vm.fn.closeFix(); f.setSlotMode(true); })}>자리 확인 방식</Btn> : null}
        {!loading && x.openExtraAdd ? <Btn onClick={then(x.openExtraAdd)}>초과 컨 추가</Btn> : null}
      </Group>
      <div className="w2-pg-t">알림</div>
      {s.els.unassigned}
      {confEl}
      {vm.resumeMissing || vm.ownPause ? (
        <Btn data-w2-resume="1" onClick={then(() => window.dispatchEvent(new CustomEvent('gm-open-resume', { detail: { voyageKey: vm.voyageKey, mode: vm.resumeMissing?.mode === 'loading' || vm.resumeMissing?.mode === 'discharge' ? vm.resumeMissing.mode : vm.mode } })))}>
          {vm.ownPause ? '작업 중단 중 — 재개 보고' : '재개 보고가 없습니다 — 재개 보고'}
        </Btn>
      ) : null}
      {s.els.held}
    </>
  );
}

export function MoreBottom({ vm }) {
  const { w2 } = vm, f = vm.sheet.fn, page = w2.page || {};
  const then = (fn) => () => { vm.closeSheet(); if (fn) fn(); };
  return (
    <>
      {vm.w2Extra?.extraEl}
      <Group title="소리">{vm.sheet.els.voice}</Group>
      <Group title="이 배">
        <div className="w2-prow w2-prow-wrap">
          <ChiefMirBar chip where="work2" />
          <OwnerDoorChip where="work2" />
        </div>
        <div className="w2-prow">
          <Btn onClick={then(page.openClosing)}>마감 점검</Btn>
          <Btn onClick={then(page.openPrint)}>출력</Btn>
        </div>
        {vm.mode === 'loading' ? <Btn onClick={then(page.openSheetPhoto)}>기록지 사진</Btn> : null}
        <Btn onClick={then(f.changeBerth)}>접안 방향 바꾸기</Btn>
        {/* 2단 — 옛 항차 화면의 «완료한 컨» 과 «예상 시간» 자리(값은 항차 화면이 work2Page 로 준다 — 없으면 안 선다) */}
        {page.openDone ? <Btn data-w2-done="1" onClick={then(page.openDone)}>완료한 컨</Btn> : null}
        {page.etaEl ? <div data-w2-eta="1">{page.etaEl}</div> : null}
      </Group>
      <Btn tone="wide" onClick={w2.toOldScreen}>지금 화면으로</Btn>
      <div className="w2-pt">보라 테두리 = 지금 카드 · 초록 = 끝 · 빨간 테두리 = 터미널과 다름</div>
    </>
  );
}

//  경고 판 — 줄마다 그 자리에서 할 수 있는 일
export function WarnPanel({ vm, list, cardBySide, cover }) {
  const s = vm.sheet, f = s.fn;
  const then = (fn) => () => { vm.closeSheet(); fn(); };
  const actions = (w) => {
    const c = cardBySide(w.side);
    if (w.id === 'iso' && c) return (vm.isoPickOf(c) || []).map((y) => <Btn key={y.k} disabled={vm.busy} onClick={then(() => f.savePickIso(c, y))}>{y.name} {y.spec}</Btn>);
    if (w.id === 'above') return (<div className="w2-prow"><Btn onClick={then(() => vm.fn.unpull())}>원래 순서로</Btn><Btn onClick={then(() => { vm.fn.closeFix(); vm.fn.setSingleMode(false); vm.fn.setHoldOpen(true); })}>보류</Btn></div>);
    if (w.id === 'posUnknown') return <Btn onClick={then(() => vm.fn.handleConfirm())}>실린 칸 지정</Btn>;
    if (w.id === 'weight') return <Btn onClick={then(() => { vm.fn.closeFix(); vm.fn.setHoldOpen(false); vm.fn.setSingleMode(true); })}>한 대씩</Btn>;
    if (w.id === 'seal' && c) return <Btn onClick={then(() => f.openSealEdit(c))}>실번호 고치기 {last4(c.cn)}</Btn>;
    if (w.id === 'deckLeft') return <Btn onClick={then(() => vm.fn.setSelectedTier('deck'))}>데크로</Btn>;
    if (w.id === 'cover' && cover.length) return <div className="w2-pt">{[...new Set(cover.map(posOf))].slice(0, 8).join('  ')}{cover.length > 8 ? ' …' : ''}</div>;
    return null;
  };
  if (!list.length) return <div className="w2-pt">경고가 없습니다</div>;
  return (
    <>
      {list.map((w, i) => (
        <div key={`${w.id}-${w.side || ''}-${i}`} className="w2-pg" data-w2-warnrow={w.id}>
          <div className={`w2-pw w2-al-${w.tone === 'red' ? 'red' : 'amber'}`}>{w.text}</div>
          {actions(w)}
        </div>
      ))}
    </>
  );
}

//  순서 판 «이 베이에서»(가80) — 트윈의 두 베이 가운데 하나를 한 대씩 먼저. 일은 지금 화면의 단추와 같은 함수.
export function BayFirstRow({ vm }) {
  const card = vm.card, f = vm.sheet.fn;
  if (!card || !card.twin || vm.singleMode) return null;
  const bays = [card.main, card.twin].map((c) => parseInt(c.bay, 10));
  if (bays[0] === bays[1]) return null;
  return (
    <Group title="이 베이에서">
      <div className="w2-prow">
        {bays.map((b, i) => {
          const on = (f.bfList || []).length === 1 && f.bfList[0] === b;
          return <Btn key={b} tone={on ? 'on' : ''} disabled={vm.busy} data-w2-bayfirst={i === 0 ? 'front' : 'back'} onClick={() => { f.setOrderOpen(false); f.pickBayFirst(b, on); }}>{i === 0 ? '앞' : '뒤'} {b}번 먼저</Btn>;
        })}
      </div>
    </Group>
  );
}

//  5.76(02g 10): 트윈 «다른 컨» 판 머리의 세 단추(정본 14 · 가68). 여는 함수는 지금 화면의 openFix 하나(고른 쪽을 다시 누르면 닫히므로 그때는 부르지 않는다).
export function FixSideRow({ vm }) {
  const cur = vm.sheet.fixSide || null;
  return (
    <div className="w2-prow" data-w2-fixsides="1">
      {[['front', '앞만'], ['back', '뒤만'], [null, '둘 다']].map(([k, t]) => (
        <Btn key={t} tone={cur === k ? 'on' : ''} disabled={vm.busy} aria-pressed={cur === k} data-w2-fixside={k || 'both'} onClick={() => { if (cur !== k) vm.fn.openFix(k); }}>{t}</Btn>
      ))}
    </div>
  );
}

export function UndoPanel({ cns, onUndo }) {
  if (cns.length < 2) return <Btn onClick={() => onUndo(cns)} disabled={!cns.length}>{cns.length ? `${last4(cns[0])} 되돌리기` : '되돌릴 컨이 없습니다'}</Btn>;
  return (
    <>
      <div className="w2-prow">
        <Btn onClick={() => onUndo([cns[0]])} data-w2-undo="front">앞 {last4(cns[0])}</Btn>
        <Btn onClick={() => onUndo([cns[1]])} data-w2-undo="back">뒤 {last4(cns[1])}</Btn>
      </div>
      <Btn onClick={() => onUndo(cns)} data-w2-undo="both">두 대 모두</Btn>
    </>
  );
}
