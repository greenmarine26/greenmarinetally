import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';

import { Button, ButtonRow } from '../components/ui/Button.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { cx } from './homeShared.js';

/* ============================================================================
   TallyOne — 홈 «새 항차» 창 (의뢰 20261219-01 · 미르 독자안 · 교체본 -2)

   HomePage.jsx 안에 있던 «양하 항차 추가 · 선적 항차 추가» 창을 따로 나눈 파일.
   - 선박명(VSL) · 항차(VOY)를 넣고 «만들기 + 자료 업로드 →» 를 누르면
     onCreate({ mode, vsl, voy }) 를 부른다.
   - 입력칸 48px (min-h-[48px]) · 글자 «크게» 에서도 넘치지 않게 flex-wrap.
   ========================================================================== */

/* ── 창(모달) 1 — 새 항차 (양하 항차 추가 · 선적 항차 추가) ─────────────────── */
const FIELD =
  'min-h-[48px] w-full min-w-0 rounded-t1-field border-2 border-t1-line bg-t1-panel-2 px-t1-3 py-t1-2 text-t1-md text-t1-ink outline-none placeholder:text-t1-ink-3 focus:border-t1-accent';

export function HomeNewVoyageModal({ open, mode, onClose, onCreate }) {
  const [vsl, setVsl] = useState('');
  const [voy, setVoy] = useState('');
  const isDis = mode === 'discharge';

  useEffect(() => {
    if (open) {
      setVsl('');
      setVoy('');
    }
  }, [open, mode]);

  const canSave = vsl.trim().length > 0 && voy.trim().length > 0;
  const submit = () => {
    if (!canSave) return;
    if (onCreate) onCreate({ mode, vsl: vsl.trim().toUpperCase(), voy: voy.trim().toUpperCase() });
    if (onClose) onClose();
  };

  return (
    <Modal
      open={open}
      title={isDis ? '양하 항차 추가' : '선적 항차 추가'}
      icon={isDis ? ArrowDown : ArrowUp}
      tone={isDis ? 'dis' : 'lod'}
      onClose={onClose}
      footer={
        <ButtonRow align="end">
          <Button variant="secondary" onClick={onClose}>
            취소
          </Button>
          <Button variant="primary" disabled={!canSave} onClick={submit}>
            만들기 + 자료 업로드 →
          </Button>
        </ButtonRow>
      }
    >
      <div className="space-y-t1-1">
        <label className="block text-t1-sm font-semibold text-t1-ink-2" htmlFor="t1-new-vsl">
          선박명 (VSL)
        </label>
        <input
          id="t1-new-vsl"
          type="text"
          value={vsl}
          onChange={(e) => setVsl(e.target.value)}
          placeholder="예: TEST STAR"
          className={cx(FIELD, 'font-mono uppercase')}
          autoFocus
        />
      </div>
      <div className="space-y-t1-1">
        <label className="block text-t1-sm font-semibold text-t1-ink-2" htmlFor="t1-new-voy">
          항차 (VOY)
        </label>
        <input
          id="t1-new-voy"
          type="text"
          value={voy}
          onChange={(e) => setVoy(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') submit();
          }}
          placeholder="예: V001E"
          className={cx(FIELD, 'font-mono uppercase')}
        />
      </div>
      <div className="text-t1-xs break-keep text-t1-ink-3">만든 후 EDI/엑셀 자료를 업로드합니다</div>
    </Modal>
  );
}

export default HomeNewVoyageModal;
