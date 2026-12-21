import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, ChevronLeft, Trash2 } from 'lucide-react';

import { Button, ButtonRow } from '../components/ui/Button.jsx';
import { MenuRow } from '../components/ui/MenuRow.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { cx, hasSide, voyPair } from './homeShared.js';

/* ============================================================================
   TallyOne — 홈 «확인» 창 2종 (의뢰 20261219-01 · 미르 독자안 · 교체본 -2)

   HomePage.jsx 안에 있던 확인 창을 따로 나눈 파일.
     HomeCompleteModal    : 양하 · 선적 완료 확인 («양하/선적 완료 표시»)
     HomeDeleteVoyageModal: 항차 삭제 — 양하만 · 선적만 · 전체 → 한 번 더 묻는다
   - 단추는 넘겨받은 콜백만 부른다 (onConfirm).
   - 색 · 글자 크기 · 간격은 tailwind.config.js theme 의 t1 이름만.
   ========================================================================== */

/* ── 창(모달) 3 — 양하 · 선적 완료 확인 ───────────────────────────────────── */
export function HomeCompleteModal({ target, onClose, onConfirm }) {
  if (!target) return null;
  const isDis = target.mode === 'discharge';
  const label = isDis ? '양하' : '선적';
  return (
    <Modal
      open={!!target}
      title={isDis ? '양하 완료' : '선적 완료'}
      icon={isDis ? ArrowDown : ArrowUp}
      tone={isDis ? 'dis' : 'lod'}
      onClose={onClose}
      footer={
        <ButtonRow align="end">
          <Button variant="secondary" onClick={onClose}>
            취소
          </Button>
          <Button variant="okSolid" icon={CheckCircle2} onClick={() => onConfirm && onConfirm(target.mode)}>
            {label} 완료 표시
          </Button>
        </ButtonRow>
      }
    >
      <div className="text-t1-md font-semibold break-keep text-t1-ink">
        {target.vsl} {target.voy}
      </div>
      <p className="text-t1-sm break-keep text-t1-ink-2">
        이 항차의 <b className={isDis ? 'text-t1-dis-hi' : 'text-t1-lod-hi'}>{label} 작업</b>을 완료로 표시합니다 (완료 시각
        기록). 자료는 삭제되지 않으며, 모든 작업이 완료되면 수석검수사가 최종 확인합니다.
      </p>
      <div className="flex items-center justify-between gap-t1-3 rounded-t1-field border border-t1-line bg-t1-panel-2 p-t1-3">
        <span className={cx('text-t1-sm font-semibold', isDis ? 'text-t1-dis-hi' : 'text-t1-lod-hi')}>{label}</span>
        <span className="text-t1-md font-bold tabular-nums text-t1-ink">{target.count}대</span>
      </div>
    </Modal>
  );
}

/* ── 창(모달) 4 — 항차 삭제 (양하만 · 선적만 · 전체 → 한 번 더) ────────────── */
export function HomeDeleteVoyageModal({ target, onClose, onConfirm }) {
  const [confirming, setConfirming] = useState(null);
  useEffect(() => {
    setConfirming(null);
  }, [target]);

  if (!target) return null;
  const hasD = hasSide(target, 'discharge');
  const hasL = hasSide(target, 'loading');
  const showSplit = hasD && hasL;
  const doneD = hasD ? target.discharge.done || 0 : 0;
  const doneL = hasL ? target.loading.done || 0 : 0;
  const voy = voyPair(target);

  const LABELS = {
    discharge: { title: '양하 데이터 삭제', desc: '선적 데이터는 유지됩니다.', icon: ArrowDown, tone: 'dis' },
    loading: { title: '선적 데이터 삭제', desc: '양하 데이터는 유지됩니다.', icon: ArrowUp, tone: 'lod' },
    all: {
      title: '항차 전체 삭제',
      desc: '양하/선적/검수 데이터가 모두 삭제됩니다. 앱에서는 되돌릴 수 없습니다.',
      icon: Trash2,
      tone: 'danger',
    },
  };

  if (confirming) {
    const L = LABELS[confirming];
    const doneN = confirming === 'discharge' ? doneD : confirming === 'loading' ? doneL : doneD + doneL;
    return (
      <Modal
        open
        title={L.title}
        icon={L.icon}
        tone={L.tone}
        onClose={onClose}
        footer={
          <ButtonRow align="end">
            <Button variant="secondary" icon={ChevronLeft} onClick={() => setConfirming(null)}>
              뒤로
            </Button>
            <Button
              variant="danger"
              icon={Trash2}
              onClick={() => {
                if (onConfirm) onConfirm(confirming);
                if (onClose) onClose();
              }}
            >
              삭제
            </Button>
          </ButtonRow>
        }
      >
        <div className="text-t1-md font-semibold break-keep text-t1-ink">
          {target.vsl} {voy}
        </div>
        <div className="text-t1-sm break-keep text-t1-ink-2">{L.desc}</div>
        {doneN > 0 ? (
          <div className="rounded-t1-field border-2 border-t1-danger bg-t1-danger-soft p-t1-3 text-t1-xs font-semibold break-keep text-t1-danger-hi">
            완료 기록 {doneN}대가 있습니다. 작업이 끝난 항차면 삭제가 아니라 카드의 «양하 완료·선적 완료»로 처리해야
            보관소에 남습니다. 삭제하면 완료 기록까지 되돌릴 수 없습니다.
          </div>
        ) : null}
        <div className="text-t1-sm text-t1-ink-3">정말 진행하시겠습니까?</div>
      </Modal>
    );
  }

  return (
    <Modal
      open
      title="항차 삭제"
      icon={Trash2}
      tone="danger"
      onClose={onClose}
      footer={
        <ButtonRow align="end">
          <Button variant="secondary" full onClick={onClose}>
            취소
          </Button>
        </ButtonRow>
      }
    >
      <div className="text-t1-md font-semibold break-keep text-t1-ink">
        {target.vsl} {voy}
      </div>
      <div className="space-y-t1-2">
        {showSplit ? (
          <>
            <MenuRow
              tone="dis"
              icon={ArrowDown}
              label="양하만 삭제"
              sub="선적은 유지됩니다"
              onClick={() => setConfirming('discharge')}
            />
            <MenuRow
              tone="lod"
              icon={ArrowUp}
              label="선적만 삭제"
              sub="양하는 유지됩니다"
              onClick={() => setConfirming('loading')}
            />
          </>
        ) : null}
        <MenuRow
          tone="danger"
          icon={Trash2}
          label="항차 전체 삭제"
          sub={showSplit ? '양하 + 선적 + 정보 모두 삭제' : '모든 데이터 삭제'}
          onClick={() => setConfirming('all')}
        />
      </div>
    </Modal>
  );
}

export default HomeCompleteModal;
