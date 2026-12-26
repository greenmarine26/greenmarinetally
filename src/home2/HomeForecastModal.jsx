import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, ClipboardPaste, Image as ImageIcon, X } from 'lucide-react';

import { Button, ButtonRow } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { StatusChip } from '../components/ui/Chip.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { cx, fmtCn, fmtSpec } from './homeShared.js';

/* ============================================================================
   TallyOne — 홈 «물량 예보 붙여넣기» 창 (의뢰 20261219-01 · 미르 독자안 · 교체본 -2)

   HomePage.jsx 안에 있던 카톡 물량 예보 붙여넣기 창을 따로 나눈 파일.
   - 카톡 원문을 붙여넣거나 그림(덱 그림·물량표 사진)을 넣으면,
     넘겨받은 parseForecast(text) 결과로 미리보기(배·항차·대수·TEU 검산·긴급·수화물)를 그린다.
   - «예보 저장» 을 누르면 onSave({ key, mode, text, imageName, image }) 를 부른다(false 를 돌려주면 창을 안 닫는다).
   - 색 · 글자 크기 · 간격은 tailwind.config.js theme 의 t1 이름만.
   ========================================================================== */

/* ── 창(모달) 2 — 물량 예보 붙여넣기 ───────────────────────────────────────── */
export function HomeForecastModal({ open, onClose, onSave, parseForecast, readImage, initialText = '' }) {
  const [text, setText] = useState('');
  const [imageName, setImageName] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [image, setImage] = useState('');          // 저장에 담을 그림(readImage 가 줄여 준 base64)
  const [busy, setBusy] = useState(false);         // 저장 중
  const [reading, setReading] = useState(false);   // 그림 줄이는 중 — 이 동안 [예보 저장]을 잠근다(그림이 말없이 빠지지 않게)
  const readNo = useRef(0);                        // 그림 읽기 번호 — 빼기·닫기·다시 열기·다른 그림 고르기 뒤에 늦게 온 앞 결과는 버린다

  useEffect(() => {
    readNo.current += 1;
    setReading(false);
    if (open) {
      setText(initialText || '');
      setImageName('');
      setImageUrl('');
      setImage('');
      setBusy(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(
    () => () => {
      if (imageUrl) {
        try {
          URL.revokeObjectURL(imageUrl);
        } catch (e) {
          /* 미리보기 주소 정리 실패는 화면에 영향 없음 */
        }
      }
    },
    [imageUrl],
  );

  const dropImage = () => {   // 빼기 · 못 읽음 — 읽던 것도 버리고 미리보기·파일 이름·담은 그림을 함께 지운다
    readNo.current += 1;
    setReading(false);
    setImageName('');
    setImageUrl('');   // 지난 미리보기 주소는 위의 정리(effect)가 거둔다
    setImage('');
  };

  const takeImage = (file) => {
    if (!file) return;
    const no = (readNo.current += 1);
    setImage('');
    setReading(!!readImage);
    if (readImage) {
      Promise.resolve(readImage(file)).catch((e) => { console.warn('[예보 그림] 읽기 실패', e); return ''; }).then((b64) => {
        if (no !== readNo.current) return;
        if (!b64) { dropImage(); return; }
        setImage(b64);
        setReading(false);
      });
    }
    setImageName(file.name || '그림');
    setImageUrl((prev) => {
      if (prev) {
        try {
          URL.revokeObjectURL(prev);
        } catch (e) {
          /* 지난 미리보기 주소 정리 실패는 무시 */
        }
      }
      return typeof URL !== 'undefined' && URL.createObjectURL ? URL.createObjectURL(file) : '';
    });
  };

  const fc = parseForecast && text.trim() ? parseForecast(text) : null;
  const canSave = !!(fc && fc.matchOk) && !busy && !reading;

  return (
    <Modal
      open={open}
      title="물량 예보 붙여넣기"
      icon={ClipboardPaste}
      tone="warn"
      size="lg"
      onClose={onClose}
      footer={
        <ButtonRow align="end">
          <Button variant="secondary" onClick={onClose}>
            취소
          </Button>
          <Button
            variant="primary"
            disabled={!canSave}
            onClick={async () => {
              if (!canSave) return;
              setBusy(true);
              const ok = onSave ? await onSave({ key: fc.key, mode: fc.mode, text, imageName, image }) : true;
              setBusy(false);
              if (ok !== false && onClose) onClose();   // 저장에 실패하면 창과 글을 그대로 둔다
            }}
          >
            예보 저장
          </Button>
        </ButtonRow>
      }
    >
      <div className="text-t1-sm break-keep text-t1-ink-2">카톡 원문 그대로 — EDI 오면 자동 대체</div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onPaste={(e) => {
          const items = e.clipboardData && e.clipboardData.items;
          if (!items) return;
          for (let i = 0; i < items.length; i += 1) {
            const it = items[i];
            if (it.type && it.type.indexOf('image/') === 0) {
              const f = it.getAsFile && it.getAsFile();
              if (f) {
                e.preventDefault();
                takeImage(f);
                return;
              }
            }
          }
        }}
        rows={6}
        placeholder={'카톡 물량 예보를 그대로 붙여넣으세요\n(예: TEST STAR V001W 선적 FULL 20GP X 10 + 40HQ X 20 …)'}
        className="w-full min-w-0 rounded-t1-field border-2 border-t1-line bg-t1-panel-2 px-t1-3 py-t1-2 font-mono text-t1-sm text-t1-ink outline-none placeholder:text-t1-ink-3 focus:border-t1-accent"
      />

      <div className="flex min-w-0 flex-wrap items-center gap-t1-2">
        <label className="inline-flex min-h-[48px] cursor-pointer items-center gap-t1-2 rounded-t1-btn border-2 border-t1-line bg-t1-panel-2 px-t1-3 text-t1-sm font-semibold text-t1-ink hover:bg-t1-panel-3">
          <ImageIcon aria-hidden="true" strokeWidth={2.25} className="h-t1-5 w-t1-5 shrink-0" />
          <span>그림 넣기</span>
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files && e.target.files[0];
              e.target.value = '';
              takeImage(f);
            }}
          />
        </label>
        <span className="text-t1-xs break-keep text-t1-ink-3">덱 그림·물량표 사진 — 여기 붙여넣기(Ctrl+V)도 됩니다</span>
        {imageName ? (
          <Button
            variant="secondary"
            icon={X}
            className="ml-auto"
            onClick={dropImage}
          >
            그림 빼기
          </Button>
        ) : null}
      </div>

      {reading ? (
        <div className="text-t1-xs font-semibold break-keep text-t1-warn-hi" data-fc-reading="1">그림을 읽는 중입니다 — 다 읽으면 [예보 저장]이 눌립니다.</div>
      ) : null}

      {imageUrl ? (
        <img
          src={imageUrl}
          alt="예보 그림"
          className="max-h-52 w-full rounded-t1-field border border-t1-line bg-t1-base object-contain"
        />
      ) : null}

      {fc ? (
        <Card tone="sunken" className="space-y-t1-1">
          <div className="flex flex-wrap items-center gap-t1-2">
            <span className="text-t1-sm font-bold text-t1-ink">
              {fc.vsl || '선박 미인식'} {fc.voy || '항차 미인식'}
            </span>
            <StatusChip
              tone={fc.mode === 'loading' ? 'lod' : fc.mode === 'discharge' ? 'dis' : 'neutral'}
              label={fc.mode === 'loading' ? '선적' : fc.mode === 'discharge' ? '양하' : '모드 미상'}
            />
            {fc.guessedVsl || fc.guessedMode ? (
              <StatusChip
                tone="chief"
                label={`추정 ${[fc.guessedVsl ? '선박' : '', fc.guessedMode ? '모드' : ''].filter(Boolean).join('·')}`}
                title="원문에 없어 추정했습니다 — 틀리면 저장하지 마세요."
              />
            ) : null}
            {fc.date ? <span className="text-t1-xs text-t1-ink-3">{fc.date}</span> : null}
            <span className="text-t1-sm font-bold text-t1-warn-hi">
              {fc.vans.full + fc.vans.empty}대{fc.vans.luggage ? ` + 수화물 ${fc.vans.luggage}대` : ''} ·{' '}
              {fc.totalTeu != null
                ? fc.totalTeu
                : fc.teu && fc.teu.total != null
                  ? fc.teu.total
                  : (fc.fullTeu || 0) + (fc.emptyTeu || 0)}
              TEU
            </span>
            {fc.teu ? (
              fc.teuOk ? (
                <StatusChip tone="ok" icon={CheckCircle2} label="TEU 검산 일치" />
              ) : (
                <StatusChip tone="danger" icon={AlertTriangle} label="TEU 검산 불일치 (원문 확인)" />
              )
            ) : null}
          </div>
          {fc.mixedVoy && fc.mixedVoy.length > 0 ? (
            <div className="text-t1-xs font-semibold break-keep text-t1-danger-hi">
              항차가 둘 이상 — {fc.voy} 만 읽고 {fc.mixedVoy.join('·')} 줄은 뺐습니다(따로 붙여넣으세요)
            </div>
          ) : null}
          {Object.keys(fc.full || {}).length > 0 ? (
            <div className="text-t1-xs break-keep text-t1-ink-2">
              <b className="text-t1-ok-hi">FULL</b> {fmtSpec(fc.full)}{' '}
              <span className="text-t1-ink-3">
                ({fc.vans.full}대 {fc.fullTeu || 0}TEU)
              </span>
            </div>
          ) : null}
          {Object.keys(fc.empty || {}).length > 0 ? (
            <div className="text-t1-xs break-keep text-t1-ink-2">
              <b className="text-t1-info-hi">EMPTY</b> {fmtSpec(fc.empty)}{' '}
              <span className="text-t1-ink-3">
                ({fc.vans.empty}대 {fc.emptyTeu || 0}TEU)
              </span>
            </div>
          ) : null}
          {Object.keys(fc.luggage || {}).length > 0 ? (
            <div className="text-t1-xs break-keep text-t1-ink-3">수화물 {fmtSpec(fc.luggage)}</div>
          ) : null}
          {fc.luggageCns && fc.luggageCns.length > 0 ? (
            <div className="text-t1-xs break-keep text-t1-chief-hi">
              수화물 컨 {fc.luggageCns.length}대{' '}
              <span className="font-mono">
                {fc.luggageCns
                  .map((cn) => (fc.luggageSeals && fc.luggageSeals[cn] ? `${fmtCn(cn)}(실 ${fc.luggageSeals[cn]})` : fmtCn(cn)))
                  .join(' ')}
              </span>
            </div>
          ) : null}
          {fc.urgentCns && fc.urgentCns.length > 0 ? (
            <div className="text-t1-xs font-semibold break-keep text-t1-danger-hi">
              긴급 {fc.urgentCns.length}대{' '}
              <span className="font-mono">{fc.urgentCns.map(fmtCn).join(' ')}</span>
            </div>
          ) : null}
          {fc.summary ? <div className="text-t1-xs break-keep text-t1-ink-3">요약 원문: {fc.summary}</div> : null}
          <div className={cx('text-t1-xs font-semibold break-keep', fc.matchOk ? 'text-t1-ok-hi' : 'text-t1-danger-hi')}>
            {fc.matchText}
          </div>
        </Card>
      ) : null}
    </Modal>
  );
}

export default HomeForecastModal;
