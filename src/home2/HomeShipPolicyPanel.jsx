import React, { useState } from 'react';
import { Lock } from 'lucide-react';

import { Card } from '../components/ui/Card.jsx';
import { StatusChip } from '../components/ui/Chip.jsx';
import { FoldBar } from './HomeShipRow.jsx';
import { cx } from './homeShared.js';

/* ============================================================================
   TallyOne — 홈 «선박 실 정책» 입구 · 미리보기 판 (교체본 -2)

   HomePage.jsx 안에 있던 접힘 줄 «선박 실 정책» 과 조합별 정책 칩 판을
   따로 나눈 파일이다.
   - 접힘 줄을 누르면 조합(일반 · 엠티실 확인 · 엠티실 부착 · LOLO · …)별
     정책 칩이 펼쳐지고, 칩을 누르면 onEditShipPolicy(policy) 를 부른다.
   - 실제 정책 «수정 창 안쪽» 은 지금도 앱의 ShipPolicyModal.jsx 가 그린다
     (여기는 여는 입구와 미리보기 판까지).
   - 조회만(viewOnly)이면 칩을 누를 수 없다.
   ========================================================================== */

const COMBO_ORDER = ['일반', '엠티실 확인', '엠티실 부착', 'LOLO', 'LOLO+엠티실 확인', 'LOLO+엠티실 부착'];

const comboPiece = (combo) => {
  if (combo === '일반') return { tone: 'neutral', label: '일반' };
  if (combo === 'LOLO') return { tone: 'chief', label: combo };
  if (combo.indexOf('LOLO') === 0) return { tone: 'accent', label: combo };
  return { tone: 'info', label: combo };
};

export function HomeShipPolicyPanel({
  shipPolicies = [],
  viewOnly = false,
  onEditShipPolicy,
  className = '',
}) {
  const [open, setOpen] = useState(false);

  const map = {};
  shipPolicies.forEach((p) => {
    const k = p.combo || '일반';
    (map[k] = map[k] || []).push(p);
  });
  const keys = [...COMBO_ORDER.filter((o) => map[o]), ...Object.keys(map).filter((k) => !COMBO_ORDER.includes(k))];

  return (
    <div className={cx('min-w-0 space-y-t1-2', className)}>
      <FoldBar
        icon={Lock}
        title="선박 실 정책"
        sub={`${shipPolicies.length}척 등록 · ${viewOnly ? '보기만' : '탭하면 수정'}`}
        open={open}
        onClick={() => setOpen((o) => !o)}
      />
      {open ? (
        <Card tone="sunken" className="space-y-t1-2">
          {!shipPolicies.length ? (
            <div className="text-t1-sm text-t1-ink-2">등록된 선박 실 정책이 없습니다.</div>
          ) : (
            keys.map((k) => {
              const cp = comboPiece(k);
              return (
                <div key={k} className="flex min-w-0 flex-wrap items-start gap-t1-2">
                  <StatusChip tone={cp.tone} label={cp.label} />
                  <div className="flex min-w-0 flex-1 flex-wrap gap-t1-2">
                    {map[k].map((p) => (
                      <button
                        key={p.id || p.vsl}
                        type="button"
                        disabled={viewOnly}
                        onClick={() => onEditShipPolicy && onEditShipPolicy(p)}
                        title={viewOnly ? '보기만' : `눌러서 ${p.vsl} 실 정책 고치기`}
                        className="inline-flex min-h-[48px] items-center rounded-t1-btn border-2 border-t1-line bg-t1-panel px-t1-3 text-t1-sm font-semibold text-t1-ink hover:bg-t1-panel-3 disabled:opacity-60"
                      >
                        {p.code || p.vsl}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })
          )}
          <div className="text-t1-xs break-keep text-t1-ink-3">신규 선박은 선적 화면을 처음 열 때 한 번만 묻습니다.</div>
        </Card>
      ) : null}
    </div>
  );
}

export default HomeShipPolicyPanel;
