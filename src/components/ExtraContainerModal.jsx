// 초과 컨테이너 입력 모달 — 신고 리스트에 없는데 내려진 컨을 신고용 기본정보와 함께 기록 (V8.04)
//   규격·F/E·타입·실번호·데미지를 버튼 탭으로 받아 fbAddExtraContainer로 저장.
//   V8.04-01: Chip/Field를 모듈 스코프로 분리 (컴포넌트 본문 내 정의가 React error #310 유발).
import React, { useState } from 'react';
import { X } from 'lucide-react';
import { engChange, ENG_INPUT_PROPS, NUM_INPUT_PROPS, DECIMAL_INPUT_PROPS } from '../inputUtils.js';
import { keyExtraBlocked, KEY_EXTRA_BLOCK_TEXT } from '../keySlots.js';   // 5.64: 키자리(자료에 없는 20피트 빈 컨)는 저장하지 않는다
import { isoCheckDigit, isoFixLastDigit } from '../utils.js';   // 3.6: 손으로 친 번호 검산(오타·초과분 구분)

const SIZES = ['20', '40ST', '40HC', '45'];
const FES = [['F', '적 (Full)'], ['E', '공 (Empty)']];
const TYPES = ['일반', 'RF', 'FR', 'OT', 'TK'];
const DAMAGES = ['없음', '있음'];

function Chip({ active, onClick, children }) {
  return (
    <button onClick={onClick}
      className={`px-3 py-2 rounded-pill text-sm font-bold border-2 transition ${
        active ? 'bg-amber-500 text-ink-950 border-amber-400' : 'bg-ink-800 text-dim-200 border-line hover:border-line-strong'
      }`}>{children}</button>
  );
}
function Field({ label, color, children }) {
  return (
    <div className="mb-3">
      <div className={`text-xs font-bold mb-1.5 ${color || 'text-amber-200'}`}>{label}</div>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

export default function ExtraContainerModal({ open, mode = 'discharge', onClose, onSave, voyage = null }) {
  const [cn, setCn] = useState('');
  const [size, setSize] = useState('');
  const [fe, setFe] = useState('');
  const [ctype, setCtype] = useState('');
  const [temp, setTemp] = useState('');
  const [seal, setSeal] = useState('');
  const [damage, setDamage] = useState('');
  const [damageNote, setDamageNote] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  if (!open) return null;

  const cnClean = cn.trim().toUpperCase().replace(/[\s-]/g, '');   // 3.6: 검산과 같은 잣대 — 하이픈도 지운다(화면은 «맞음»인데 저장값에 하이픈이 남던 것)
  //  3.6: ISO 6346 검산 — 막지는 않는다(규칙 안 지킨 번호도 드물게 온다). 알리기만 한다.
  const isoOk = isoCheckDigit(cnClean);          // true 맞음 · false 틀림 · null 형식 밖(아직 치는 중)
  const isoFix = isoOk === false ? isoFixLastDigit(cnClean) : '';
  const keyBlock = cnClean.length >= 4 && !!size && !!fe && keyExtraBlocked(voyage, mode, cnClean, { size, fe });
  const canSave = !keyBlock && cnClean.length >= 4 && size && fe && ctype && damage && !saving;

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      await onSave({
        cn: cnClean,
        info: {
          size, fe, ctype,
          temp: ctype === 'RF' ? temp.trim() : '',
          seal: seal.trim().toUpperCase().replace(/\s/g, ''),
          damage: damage === '있음' ? (damageNote.trim() || '있음') : '없음',
          note: note.trim(),
        },
      });
      setCn(''); setSize(''); setFe(''); setCtype(''); setTemp(''); setSeal(''); setDamage(''); setDamageNote(''); setNote('');
      onClose();
    } catch (e) {
      alert('기록 실패: ' + (e?.message || '신호를 확인하세요.'));   // 3.60-09: 까닭(이미 완료된 컨 등)을 말한다
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/70 flex items-end sm:items-center justify-center p-0 sm:p-4" onClick={onClose}>
      <div className="bg-ink-950 border border-amber-700/50 rounded-t-3xl sm:rounded-card w-full sm:max-w-md max-h-[92vh] flex flex-col overflow-hidden shadow-card"
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-4 py-3 border-b border-line bg-ink-900/90 sticky top-0">
          <span className="text-base font-black text-amber-300">➕ 초과 컨테이너 ({mode === 'discharge' ? '양하' : '선적'})</span>
          <button onClick={onClose} className="p-2 hover:bg-ink-750 rounded-pill"><X className="w-5 h-5 text-dim-300" /></button>
        </div>

        <div className="p-4 overflow-y-auto">
          <div className="text-xxs text-dim-400 mb-3">신고 리스트에 없는데 내려진 컨테이너. 신고서 작성을 위해 기본 정보를 입력합니다.</div>

          <div className="mb-3">
            <div className="text-xs font-bold text-amber-200 mb-1.5">컨테이너 번호 *</div>
            <input value={cn} onChange={engChange(setCn)} {...ENG_INPUT_PROPS} placeholder="예: ABCD1234567"
              className={`w-full bg-ink-900 border-2 rounded-pill px-3 py-2 text-sm mono text-dim-100 outline-none ${
                isoOk === false ? 'border-red-600 focus:border-red-500' : 'border-line focus:border-amber-500'}`} />
            {/* 3.6: 검산 결과 — 저장을 막지 않는다. «다시 보시라»는 알림이다. */}
            {isoOk === true && (
              <div className="mt-1 text-2xs text-emerald-400">✓ 번호 검산 맞음</div>
            )}
            {isoOk === false && (
              <div className="mt-1 text-2xs text-red-300">
                ⚠ 번호 검산이 안 맞습니다 — 한 글자 잘못 치신 것일 수 있어요.
                {isoFix && <> 마지막 자리가 <b className="mono text-red-200">{isoFix.slice(-1)}</b> 이면 맞습니다(<span className="mono">{isoFix}</span>).</>}
                {!keyBlock && <div className="text-dim-400 mt-0.5">실물이 이 번호가 맞으면 그대로 저장하셔도 됩니다.</div>}
              </div>
            )}
          </div>

          <Field label="규격 *">
            {SIZES.map(s => <Chip key={s} active={size === s} onClick={() => setSize(s)}>{s}</Chip>)}
          </Field>

          <Field label="적/공 *">
            {FES.map(([v, l]) => <Chip key={v} active={fe === v} onClick={() => setFe(v)}>{l}</Chip>)}
          </Field>

          <Field label="타입 *">
            {TYPES.map(t => <Chip key={t} active={ctype === t} onClick={() => setCtype(t)}>{t}</Chip>)}
          </Field>

          {ctype === 'RF' && (
            <div className="mb-3">
              <div className="text-xs font-bold text-cyan-200 mb-1.5">리퍼 온도</div>
              <input value={temp} onChange={(e) => setTemp(e.target.value)} {...DECIMAL_INPUT_PROPS} placeholder="예: -18"
                className="w-full bg-ink-900 border-2 border-line focus:border-cyan-500 rounded-pill px-3 py-2 text-sm mono text-dim-100 outline-none" />
            </div>
          )}

          <div className="mb-3">
            <div className="text-xs font-bold text-amber-200 mb-1.5">실번호</div>
            <input value={seal} onChange={(e) => setSeal(e.target.value)} {...NUM_INPUT_PROPS} placeholder="실 번호 (선택)"
              className="w-full bg-ink-900 border-2 border-line focus:border-amber-500 rounded-pill px-3 py-2 text-sm mono text-dim-100 outline-none" />
          </div>

          <Field label="데미지 유무 *">
            {DAMAGES.map(d => <Chip key={d} active={damage === d} onClick={() => setDamage(d)}>{d}</Chip>)}
          </Field>

          {damage === '있음' && (
            <div className="mb-3">
              <input value={damageNote} onChange={(e) => setDamageNote(e.target.value)} placeholder="데미지 내용 (예: 좌측 찌그러짐)"
                className="w-full bg-ink-900 border-2 border-orange-700/50 focus:border-orange-500 rounded-pill px-3 py-2 text-sm text-dim-100 outline-none" />
            </div>
          )}

          <div className="mb-2">
            <div className="text-xs font-bold text-dim-300 mb-1.5">메모 (선택)</div>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="위치·비고"
              className="w-full bg-ink-900 border-2 border-line focus:border-line-strong rounded-pill px-3 py-2 text-sm text-dim-100 outline-none" />
          </div>
        </div>

        <div className="p-3 border-t border-line bg-ink-950 sticky bottom-0" style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))' }}>{/* 4.87-10: 아이폰 아래 막대에 단추가 가리지 않게(p-3 에 더한다) */}
          <button onClick={handleSave} disabled={!canSave}
            className={`w-full py-3 rounded-btn font-black text-sm ${
              canSave ? 'bg-amber-500 text-ink-950 hover:bg-amber-400' : 'bg-ink-800 text-dim-500 cursor-not-allowed'
            }`}>
            {saving ? '저장 중…' : '초과 컨 기록'}
          </button>
          {keyBlock && <div role="alert" data-key-extra="1" className="mt-2 rounded-pill border-2 border-red-500 bg-red-900 text-white px-2.5 py-2 text-sm font-black leading-snug break-keep">⛔ {KEY_EXTRA_BLOCK_TEXT}</div>}
          {!canSave && !saving && !keyBlock && <div className="text-2xs text-dim-400 text-center mt-1.5">번호·규격·적공·타입·데미지는 필수입니다.</div>}
        </div>
      </div>
    </div>
  );
}
