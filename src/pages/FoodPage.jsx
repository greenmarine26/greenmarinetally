// 맛집 수첩 + 돌림판 페이지 — 평택항(포승) 주변 식당 공유·별점·한줄평·랜덤 추천 (V8.60).
//   5.40 «한눈에 보기» — 카드 겉면은 그림·이름·대표 메뉴·영업 상태·전화만, 지역 묶음·음식 종류 묶음으로 본다. 판정은 foodSpots.js 한 벌.
//   5.41 «수정» — 펼친 카드의 [✏ 수정](로그인한 검수원 누구나) · 추가 창과 수정 창은 입력 칸 한 벌(FoodSpotFields) · 저장은 바뀐 칸만(fbEditFoodSpot).
import { logWork } from '../activityLog.js';   // 5.66 «한 일»
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ChevronLeft, ChevronDown, Phone, Plus, Trash2, Star, Dices } from 'lucide-react';
import { FOOD_SEEDS, FOOD_SEEDS_W2, FOOD_SEEDS_W3, mealSlotNow, SLOT_LABEL, filterBySlot, avgRating, pickWheelList, wheelTargetOf, nextRotation, mapUrlOf,
  foodOpenState, foodAreaOf, foodAreaJumpText, foodKindOf, foodKindInfo, foodTopMenu, foodPriceText, foodNoteLen, foodGroupsOf, foodSpotClean,
  FOOD_TAGS, FOOD_HOURS_EXAMPLES, foodFormOf, foodSpotFromForm, foodEditPatch, foodHoursPreview, foodEditedText } from '../foodSpots.js';
import { fbFoodListen, fbAddFoodSpot, fbEditFoodSpot, fbDeleteFoodSpot, fbRateFoodSpot, fbCommentFoodSpot, fbSeedFoodSpotsOnce } from '../firebase.js';
import { isChief } from '../staffList.js';
import { speak } from '../voice.js';

const WHEEL_COLORS = ['#7c3aed', '#0ea5e9', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#22c55e', '#ec4899'];

// 돌림판 모달 — 후보 조각 룰렛이 돌고 멈추면 음성으로 발표.
function RouletteModal({ spots, slot, onClose }) {
  // V8.62: 조각 배치는 후보가 준비된 순간 1회 고정 — 스핀마다 재셔플하면 바늘·당첨이 어긋난다.
  const [wheelList, setWheelList] = useState([]);
  const [winner, setWinner] = useState(null);
  const [rot, setRot] = useState(0);
  const [done, setDone] = useState(false);
  const label = SLOT_LABEL[slot] || '식사';
  // V9.00: 폐업 추정(status=closed) 식당은 돌림판 후보에서 제외
  const candidates = useMemo(() => filterBySlot(spots, slot).filter(s => s.status !== 'closed'), [spots, slot]);

  const doSpin = (list = wheelList) => {
    if (!list.length) return;
    const winIdx = Math.floor(Math.random() * list.length);
    setDone(false);
    setWinner(list[winIdx]);
    // 절대 방향각 — 몇 번을 다시 돌려도 당첨 조각 중앙이 정확히 바늘(12시)에 멈춘다.
    setRot(r => nextRotation(r, wheelTargetOf(winIdx, list.length)));
  };
  // 열리면 자동 스핀 — 파이어베이스 로딩보다 먼저 열릴 수 있으므로 후보가 생긴 뒤 1회만.
  const spunRef = useRef(false);
  useEffect(() => {
    if (spunRef.current || !candidates.length) return;
    spunRef.current = true;
    const list = pickWheelList(candidates);
    setWheelList(list);
    const t = setTimeout(() => doSpin(list), 400);
    return () => clearTimeout(t);
  }, [candidates.length]);

  const onEnd = () => {
    if (!winner || done) return;
    setDone(true);
    const r = avgRating(winner);
    speak(`오늘 ${label}은 ${winner.name}${r ? `, 별점 ${r}점` : ''}! 맛있게 드세요.`);
  };

  const n = wheelList.length;
  const seg = n ? 360 / n : 360;
  const grad = n ? `conic-gradient(${wheelList.map((s, i) =>
    `${WHEEL_COLORS[i % WHEEL_COLORS.length]} ${i * seg}deg ${(i + 1) * seg}deg`).join(', ')})` : 'conic-gradient(#334155 0deg 360deg)';

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ink-900 border-2 border-violet-700 rounded-card p-4 w-full max-w-sm space-y-3" onClick={e => e.stopPropagation()}>
        <div className="text-center font-bold text-violet-300">🎰 오늘 {label} 뭐 먹지 돌림판</div>
        <div className="relative mx-auto" style={{ width: 260, height: 260 }}>
          <div className="absolute left-1/2 -top-1 -translate-x-1/2 z-10 text-2xl">🔻</div>
          <div className="w-full h-full rounded-full border-4 border-line relative overflow-hidden"
            style={{ background: grad, transform: `rotate(${rot}deg)`, transition: 'transform 3.2s cubic-bezier(0.15, 0.9, 0.25, 1)' }}
            onTransitionEnd={onEnd}>
            {wheelList.map((s, i) => {
              // V8.62-01: 라벨 중앙 정렬 — 회전 기준점이 휠 중심에서 45px 어긋나 조각 중심선 옆으로 쏠리던 버그.
              //   조각 중앙선을 3시 방향으로 돌린 프레임에서, 중심→림 방향으로 텍스트를 눕혀 선 위에 정확히 얹는다.
              const a = i * seg + seg / 2;
              return (
                <div key={s.name + i} className="absolute inset-0" style={{ transform: `rotate(${a - 90}deg)` }}>
                  <div className="absolute top-1/2 text-2xs font-bold fixed-white"
                    style={{ left: '50%', width: 128, paddingLeft: 34, transform: 'translateY(-50%)', textAlign: 'left',
                      textShadow: '0 1px 2px rgba(0,0,0,.8)', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                    {s.name}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {done && winner && (
          <div className="text-center space-y-2">
            <div className="text-lg font-black text-amber-300">🎉 {winner.name}</div>
            <div className="text-xs text-dim-300">{winner.cat}{winner.area ? ` · ${winner.area}` : ''}{avgRating(winner) ? ` · ★${avgRating(winner)}` : ''}</div>
            <div className="flex gap-2">
              {winner.tel && (
                <a href={`tel:${winner.tel}`} className="flex-1 py-2 rounded-pill bg-emerald-700 text-white text-sm font-bold text-center">📞 전화</a>
              )}
              <a href={mapUrlOf(winner)} target="_blank" rel="noreferrer" className="flex-1 py-2 rounded-pill bg-sky-700 text-white text-sm font-bold text-center">🗺 지도</a>
              <button onClick={() => doSpin()} className="flex-1 py-2 rounded-pill bg-violet-700 text-white text-sm font-bold">🎲 다시</button>
            </div>
          </div>
        )}
        {!done && <div className="text-center text-xs text-dim-400">두구두구두구...</div>}
        <button onClick={onClose} className="w-full py-2 rounded-pill bg-ink-800 text-dim-200 text-xs font-bold">닫기</button>
      </div>
    </div>
  );
}

// 영업 상태 알약 — foodOpenState 가 준 state·label 을 그대로 그린다(판정은 여기 없다).
const STATE_PILL = {
  open: 'bg-emerald-950 border-emerald-700 text-emerald-300',
  unknown: 'bg-ink-800 border-line text-dim-200',
  break: 'bg-amber-950 border-amber-800 text-amber-300',
  closed: 'bg-ink-800 border-line text-dim-400',
  off: 'bg-ink-800 border-line text-dim-400',
  gone: 'bg-rose-950 border-rose-800 text-rose-300',
};
function StatePill({ st }) {
  return (
    <span data-food-state-pill={st.state} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-pill border text-xxs font-bold whitespace-nowrap ${STATE_PILL[st.state] || STATE_PILL.unknown}`}>
      {st.state === 'open' ? <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true"/> : st.state === 'unknown' ? <span aria-hidden="true">?</span> : null}
      {st.label}
    </span>
  );
}

// 5.41 식당 입력 칸 한 벌 — «맛집 추가» 창과 «수정» 창이 같이 쓴다. 영업시간 미리보기는 foodHoursPreview(카드 겉면과 같은 foodOpenState · 판정은 여기 없다).
const FIELD = 'bg-ink-800 border border-line rounded px-2 py-2 text-sm text-dim-100';
function FoodSpotFields({ form, setForm, now, status }) {
  const put = (k) => (e) => { const v = e.target.value; setForm(f => ({ ...f, [k]: v })); };
  const toggleTag = (t) => setForm(f => ({ ...f, tags: f.tags.includes(t) ? f.tags.filter(x => x !== t) : [...f.tags, t] }));
  const setRow = (i, k, v) => setForm(f => ({ ...f, menu: f.menu.map((r, j) => (j === i ? { ...r, [k]: v } : r)) }));
  const addRow = () => setForm(f => ({ ...f, menu: [...f.menu, { n: '', p: '' }] }));
  const delRow = (i) => setForm(f => ({ ...f, menu: f.menu.filter((_, j) => j !== i) }));
  const pv = foodHoursPreview(form.hours, { status, tags: form.tags }, now);
  return (
    <div data-food-fields className="space-y-2.5">
      <div className="grid grid-cols-2 gap-2">
        <input data-f="name" value={form.name} onChange={put('name')} placeholder="식당 이름 *" className={`col-span-2 ${FIELD}`}/>
        <input data-f="cat" value={form.cat} onChange={put('cat')} placeholder="음식 종류 (국밥 등)" className={FIELD}/>
        <input data-f="tel" value={form.tel} onChange={put('tel')} placeholder="전화 (선택)" inputMode="tel" className={FIELD}/>
        <input data-f="area" value={form.area} onChange={put('area')} placeholder="주소 (길 이름과 번지)" className={`col-span-2 ${FIELD}`}/>
      </div>
      <div className="space-y-1">
        <div className="text-xxs font-bold text-dim-300">영업시간</div>
        <input data-f="hours" value={form.hours} onChange={put('hours')} placeholder={FOOD_HOURS_EXAMPLES[0]} className={`w-full ${FIELD}`}/>
        <div data-food-hours-preview className="flex flex-wrap items-center gap-1.5 text-xxs text-dim-300">
          <span>지금 이 시간이면 →</span><StatePill st={pv.st}/>
          {pv.st.unsure && <span className="px-2 py-0.5 rounded-pill border border-amber-800 bg-amber-950 text-amber-300 text-xxs font-bold whitespace-nowrap">확인 전</span>}
        </div>
        {pv.warn && <div data-food-hours-warn className="text-xxs font-bold text-amber-300">⚠ {pv.warn}</div>}
        {pv.note && <div data-food-hours-note className="text-xxs text-dim-400">{pv.note}</div>}
        <div data-food-hours-example className="text-2xs text-dim-500">쓰는 꼴 예시 — {FOOD_HOURS_EXAMPLES.map(x => `«${x}»`).join(' · ')}</div>
      </div>
      <div data-food-menu-edit className="space-y-1.5">
        <div className="text-xxs font-bold text-dim-300">메뉴 {form.menu.length}줄 <span className="font-normal text-dim-500">— 값은 12,000 처럼 숫자로</span></div>
        {form.menu.map((r, i) => (
          <div key={i} data-food-menu-row={i} className="flex gap-1.5">
            <input data-f="menu-n" value={r.n} onChange={e => setRow(i, 'n', e.target.value)} placeholder="메뉴 이름" className={`flex-1 min-w-0 ${FIELD}`}/>
            <input data-f="menu-p" value={r.p} onChange={e => setRow(i, 'p', e.target.value)} placeholder="값" className={`w-24 text-right ${FIELD}`}/>
            <button type="button" data-food-menu-del onClick={() => delRow(i)} aria-label={`${r.n || '이 줄'} 줄 지우기`}
              className="px-2 rounded border border-line text-dim-400 hover:text-rose-400"><Trash2 className="w-4 h-4"/></button>
          </div>
        ))}
        <button type="button" data-food-menu-add onClick={addRow} className="w-full py-1.5 rounded border border-dashed border-line text-dim-300 text-xs font-bold">+ 메뉴 줄 추가</button>
      </div>
      <div className="space-y-1">
        <div className="text-xxs font-bold text-dim-300">끼니 표시</div>
        <div className="flex flex-wrap gap-1.5">
          {FOOD_TAGS.map(t => (
            <button type="button" key={t} onClick={() => toggleTag(t)} aria-pressed={form.tags.includes(t)}
              className={`px-2.5 py-1 rounded-full text-xs font-bold border ${form.tags.includes(t) ? 'bg-emerald-700 border-emerald-500 text-white' : 'bg-ink-800 border-line text-dim-300'}`}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <textarea data-f="note" value={form.note} onChange={put('note')} rows={3} placeholder="메모 (선택)" className={`w-full ${FIELD}`}/>
    </div>
  );
}

// 5.41 수정 창 — 지금 값을 채워 열고, 저장은 바뀐 칸만(foodEditPatch → fbEditFoodSpot). 별점·한줄평·등록자는 건드리지 않는다.
//   02b: 견주는 기준은 «창을 연 때의 자료»(opened) 한 벌이다 — 창을 연 사이 다른 검수원이 저장해 s 가 바뀌어도, 내가 손대지 않은 칸은 patch 에 넣지 않는다(남의 수정을 되돌리지 않는다).
function FoodEditModal({ s, inspector, now, onClose }) {
  const [opened] = useState(() => s);
  const [form, setForm] = useState(() => foodFormOf(s));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const save = async () => {
    const r = foodEditPatch(opened, form, inspector, Date.now());
    if (r.error) { setMsg(r.error); return; }
    if (!r.patch) { setMsg('바뀐 칸이 없습니다.'); return; }
    setBusy(true); setMsg('');
    try {
      const done = await fbEditFoodSpot(s.id, r.patch);
      if (!done) { setMsg('저장하지 못했습니다. 이미 지워진 식당일 수 있습니다.'); setBusy(false); return; }
      logWork('맛집 고침', { voyageKey: '' });
      speak('맛집 수정 완료');
      onClose();
    } catch (e) { setMsg('저장하지 못했습니다 — ' + String((e && e.message) || e)); setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center p-3 overflow-y-auto" onClick={onClose}>
      <div data-food-edit={s.id} className="bg-ink-900 border-2 border-sky-700 rounded-card p-3 w-full max-w-md space-y-3 my-4" onClick={e => e.stopPropagation()}>
        <div className="text-sm font-bold text-sky-300">✏ {s.name} 수정</div>
        <FoodSpotFields form={form} setForm={setForm} now={now} status={s.status}/>
        {msg && <div data-food-edit-msg className="text-xs font-bold text-amber-300">{msg}</div>}
        <div className="flex gap-2">
          <button data-food-edit-save onClick={save} disabled={busy} className="flex-1 py-2 rounded-pill bg-sky-700 text-white text-sm font-bold disabled:opacity-50">{busy ? '저장 중...' : '저장'}</button>
          <button onClick={onClose} className="px-4 rounded-pill bg-ink-800 text-dim-300 text-sm">취소</button>
        </div>
      </div>
    </div>
  );
}

// 식당 카드 한 장 — 접힌 겉면은 그림·이름·대표 메뉴·영업 상태·전화·별점만. 주소·영업시간 원문·확인 기록은 펼쳐야 나온다.
function SpotCard({ s, now, open, onToggle, inspector, canDelete, view, areaCount, onShowArea }) {
  const [noteOpen, setNoteOpen] = useState(false);
  const [writing, setWriting] = useState(false);
  const [text, setText] = useState('');
  const [editing, setEditing] = useState(false);
  const st = foodOpenState(s, now);
  const kind = foodKindInfo(foodKindOf(s));
  const top = foodTopMenu(s, 2);
  const r = avgRating(s);
  const comments = Object.values(s.comments || {}).filter(c => c && typeof c === 'object' && typeof c.text === 'string').sort((a, b) => (b.ts || 0) - (a.ts || 0));
  const noteLen = foodNoteLen(s);
  const jumpText = foodAreaJumpText(foodAreaOf(s), areaCount);
  const dim = st.rank === 2;
  const editedText = foodEditedText(s);
  const submit = async () => {
    if (!text.trim()) return;
    await fbCommentFoodSpot(s.id, inspector, text.trim());
    logWork('맛집 한마디', { voyageKey: '' });
    setText(''); setWriting(false);
  };
  return (
    <div data-food-card={s.id} data-food-state={st.state} data-food-open={open ? '1' : '0'}
      className={`bg-ink-900 border rounded-card ${open ? 'border-sky-600' : 'border-line'}`}>
      <div role="button" tabIndex={0} aria-expanded={open} onClick={onToggle}
        onKeyDown={e => { if (e.target !== e.currentTarget) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle(); } }}
        className="flex items-start gap-3 p-3 cursor-pointer">
        <div className={`w-12 h-12 shrink-0 rounded-btn bg-ink-800 border border-line flex items-center justify-center text-2xl ${dim ? 'opacity-50' : ''}`} title={kind.label} aria-hidden="true">{kind.icon}</div>
        <div className="min-w-0 flex-1 space-y-1">
          <div className={`font-bold leading-snug ${dim ? 'text-dim-300' : 'text-dim-100'}`}>{s.name}</div>
          <div data-food-top className="text-xs text-dim-200 leading-snug">
            {top.length ? top.map((m, i) => (
              <span key={i}>{i > 0 && <span className="text-dim-500"> · </span>}{m.n} <span className="text-amber-300 font-bold">{foodPriceText(m.p)}</span></span>
            )) : (s.cat || kind.label)}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <StatePill st={st}/>
            {st.unsure && <span className="px-2 py-0.5 rounded-pill border border-amber-800 bg-amber-950 text-amber-300 text-xxs font-bold whitespace-nowrap">확인 전</span>}
            {s.tel && (
              <a href={`tel:${s.tel}`} onClick={e => e.stopPropagation()} onKeyDown={e => e.stopPropagation()} data-food-tel
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-pill border border-emerald-800 bg-emerald-950 text-emerald-300 text-xxs font-bold whitespace-nowrap">
                <Phone className="w-3 h-3"/>{s.tel}
              </a>
            )}
            {r && <span className="text-xxs font-bold text-amber-300 whitespace-nowrap">★{r}</span>}
          </div>
        </div>
        <ChevronDown className={`w-4 h-4 shrink-0 mt-1 text-dim-400 transition-transform ${open ? 'rotate-180' : ''}`}/>
      </div>

      {open && (
        <div data-food-detail className="border-t border-line p-3 space-y-2.5">
          <div className="text-xs text-dim-200 space-y-1">
            <div><span className="text-dim-400">영업시간 </span>{s.hours || '적힌 영업시간이 없습니다.'}</div>
            <div><span className="text-dim-400">주소 </span>{s.area || '적힌 주소가 없습니다.'}</div>
            {s.cat && <div><span className="text-dim-400">종류 </span>{s.cat}</div>}
            {editedText && <div data-food-edited className="text-2xs text-dim-500">{editedText}</div>}
          </div>
          {((s.tags || []).length > 0 || (s.addedBy && s.addedBy !== '시드')) && (
            <div className="flex flex-wrap items-center gap-1">
              {(s.tags || []).map(t => <span key={t} className="px-1.5 py-0.5 rounded bg-ink-800 text-dim-200 text-2xs font-bold">{t}</span>)}
              {s.addedBy && s.addedBy !== '시드' && <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 text-2xs">{s.addedBy} 추천</span>}
            </div>
          )}
          {s.menu.length > 0 && (
            <div data-food-menu className="border border-line rounded-btn p-2 space-y-0.5">
              <div className="text-xxs font-bold text-dim-300">메뉴판 {s.menu.length}</div>
              {s.menu.map((m, i) => (
                <div key={i} className="flex justify-between gap-2 text-xs2">
                  <span className="text-dim-100">{m.n}</span>
                  <span className="text-amber-300 font-bold whitespace-nowrap">{typeof m.p === 'number' ? foodPriceText(m.p) + '원' : foodPriceText(m.p)}</span>
                </div>
              ))}
              {typeof s.checkedAt === 'number' && <div className="text-2xs text-dim-500 text-right">웹 확인 {new Date(s.checkedAt).toLocaleDateString('ko-KR')} — 가격은 변동될 수 있음</div>}
            </div>
          )}
          <div className="flex gap-2">
            {s.tel && <a href={`tel:${s.tel}`} className="flex-1 py-2 rounded-pill bg-emerald-700 text-white text-sm font-bold text-center">📞 전화</a>}
            <a href={mapUrlOf(s)} target="_blank" rel="noreferrer" className="flex-1 py-2 rounded-pill bg-sky-700 text-white text-sm font-bold text-center">🗺 지도</a>
            {!!inspector && <button data-food-edit-btn onClick={() => setEditing(true)} className="flex-1 py-2 rounded-pill bg-ink-800 border border-sky-700 text-sky-300 text-sm font-bold">✏ 수정</button>}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xxs text-dim-400">내 별점</span>
            <div className="flex items-center">
              {[1, 2, 3, 4, 5].map(i => (
                <button key={i} onClick={() => fbRateFoodSpot(s.id, inspector, i)} aria-label={`별점 ${i}`}>
                  <Star className={`w-6 h-6 ${(s.ratings?.[inspector] || 0) >= i ? 'text-amber-400 fill-amber-400' : 'text-dim-500'}`}/>
                </button>
              ))}
            </div>
            <span className="text-xs font-bold text-amber-300">{r ? `★${r} (${Object.keys(s.ratings || {}).length}명)` : '첫 별점을!'}</span>
          </div>
          <div className="space-y-1">
            <div className="text-xxs font-bold text-dim-300">한줄평 {comments.length}</div>
            {comments.slice(0, 5).map((c, i) => <div key={i} className="text-xxs text-dim-300">💬 {c.text} <span className="text-dim-500">— {typeof c.by === 'string' ? c.by : ''}</span></div>)}
            {writing ? (
              <div className="flex gap-1.5">
                <input autoFocus value={text} onChange={e => setText(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') submit(); }}
                  placeholder="한줄평 (예: 김치찌개 최고)" className="flex-1 min-w-0 bg-ink-800 border border-line rounded px-2 py-1.5 text-xs text-dim-100"/>
                <button onClick={submit} className="px-2.5 rounded bg-emerald-700 text-white text-xs font-bold">등록</button>
              </div>
            ) : (
              <button onClick={() => { setWriting(true); setText(''); }} className="text-xxs text-dim-400 hover:text-dim-200">+ 한줄평 쓰기</button>
            )}
          </div>
          {view === 'kind' && jumpText && (
            <button data-food-area-jump onClick={onShowArea}
              className="w-full py-2 rounded-btn border border-sky-800 bg-sky-950 text-sky-300 text-xs font-bold">
              {jumpText}
            </button>
          )}
          <div className="flex items-center justify-between gap-2">
            {noteLen > 0 ? (
              <button data-food-note-btn onClick={() => setNoteOpen(v => !v)} className="text-xxs text-dim-400 hover:text-dim-200 underline">
                확인 기록 {noteLen.toLocaleString('ko-KR')}자 {noteOpen ? '접기' : '보기'}
              </button>
            ) : <span/>}
            {canDelete && (
              <button onClick={() => { if (confirm(`${s.name} 삭제할까요?`)) fbDeleteFoodSpot(s.id); }}
                className="flex items-center gap-1 text-xxs text-dim-500 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5"/>삭제</button>
            )}
          </div>
          {noteOpen && noteLen > 0 && <div data-food-note className="text-xxs text-dim-400 whitespace-pre-wrap break-words border-t border-line pt-2">{s.note}</div>}
        </div>
      )}
      {editing && !!inspector && <FoodEditModal s={s} inspector={inspector} now={now} onClose={() => setEditing(false)}/>}
    </div>
  );
}

export default function FoodPage({ inspector, onGoHome }) {
  const [spots, setSpots] = useState(null);           // {id: spot}
  const [slot, setSlot] = useState(() => mealSlotNow());
  const [roulette, setRoulette] = useState(null);     // 열려 있으면 slot 문자열
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(() => foodFormOf());   // 5.41: 추가 창도 수정 창과 같은 입력 칸(영업시간·메뉴 포함)
  const [view, setView] = useState('area');            // 5.40: 'area' 지역으로 보기(기본) · 'kind' 음식 종류로 보기
  const [pick, setPick] = useState(null);              // 5.40: 고른 묶음 하나(없으면 전부)
  const [openOnly, setOpenOnly] = useState(false);     // 5.40: 지금 여는 곳만
  const [openId, setOpenId] = useState(null);          // 5.40: 펼친 카드
  const [now, setNow] = useState(() => new Date());    // 5.40: 영업 상태의 «지금» — 1분마다 다시 본다
  const seededRef = useRef(false);

  useEffect(() => fbFoodListen(setSpots), []);
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(t); }, []);
  // 첫 진입 시 비어 있으면 시드 1회 주입 + 2차 시드(V8.61: 노걸대~다온다 구간)는 기존 DB에도 1회 주입
  useEffect(() => {
    if (spots === null || seededRef.current) return;
    seededRef.current = true;
    if (Object.keys(spots).length === 0) fbSeedFoodSpotsOnce(FOOD_SEEDS);
    fbSeedFoodSpotsOnce(FOOD_SEEDS_W2, '_seeded_w2');
    fbSeedFoodSpotsOnce(FOOD_SEEDS_W3, '_seeded_w3');   // V8.62: 편의점 전체
  }, [spots]);
  // URL ?spin=slot → 돌림판 자동 오픈 (음성 트리거)
  useEffect(() => {
    const m = window.location.hash.match(/[?&]spin=([a-z]+)/);
    if (m) {
      const sl = ['breakfast', 'lunch', 'dinner', 'night'].includes(m[1]) ? m[1] : mealSlotNow();
      setSlot(sl); setRoulette(sl);
      window.history.replaceState(null, '', '#/food');
    }
  }, []);

  // 식당 목록 — 시드 표식(_seeded 같은 숫자 칸)은 식당이 아니다. 들어오는 자리에서 꼴을 맞춘다(foodSpotClean — 한 곳 자료가 깨져도 화면은 산다).
  const all = useMemo(() => Object.entries(spots || {}).map(([id, s]) => foodSpotClean(s, id)).filter(Boolean), [spots]);
  // 끼니 거름(기존 filterBySlot 그대로) → 묶음. 영업 상태·지역·종류·정렬은 foodSpots.js 한 벌.
  const base = useMemo(() => filterBySlot(all, slot), [all, slot]);
  const openCount = useMemo(() => base.filter(s => foodOpenState(s, now).state === 'open').length, [base, now]);
  const shown = useMemo(() => (openOnly ? base.filter(s => foodOpenState(s, now).state === 'open') : base), [base, openOnly, now]);
  const groups = useMemo(() => foodGroupsOf(shown, view, now), [shown, view, now]);
  const areaCounts = useMemo(() => { const c = {}; for (const s of base) { const k = foodAreaOf(s); c[k] = (c[k] || 0) + 1; } return c; }, [base]);
  const picked = pick && groups.some(g => g.key === pick) ? pick : null;
  const visible = picked ? groups.filter(g => g.key === picked) : groups;
  const changeView = (v) => { setView(v); setPick(null); };
  const showArea = (key) => { setView('area'); setPick(key); setOpenOnly(false); };

  const submitAdd = async () => {
    const spot = foodSpotFromForm(form);   // 5.41: 값 «12,000»은 숫자로 · 이름 없는 메뉴 줄은 버림(수정 창과 한 벌)
    if (!spot.name) { alert('식당 이름을 입력하세요'); return; }
    await fbAddFoodSpot(spot, inspector);
    logWork('맛집 등록', { voyageKey: '' });
    setForm(foodFormOf());
    setAddOpen(false);
    speak('맛집 등록 완료');
  };
  const canDelete = (s) => !!inspector && (s.addedBy === inspector || isChief(inspector));

  return (
    <div className="max-w-3xl mx-auto px-3 py-3 space-y-3">
      <div className="flex items-center justify-between">
        {/* TallyOne 1.0(판2 팀M): 헤더 톤을 보조기능 허브(AuxPage)·건강 점검과 통일 — 스타일만, 동작 불변 */}
        <button onClick={onGoHome} className="flex items-center gap-1 py-2.5 pr-3 text-sm text-dim-300 hover:text-sky-300">
          <ChevronLeft className="w-4 h-4"/>홈
        </button>
        <div className="font-black text-dim-100">🍽 평택항 맛집 수첩</div>
        <button onClick={() => setRoulette(slot)}
          className="flex items-center gap-1 px-3 py-1.5 rounded-pill bg-violet-700 hover:bg-violet-600 text-white text-sm font-bold">
          <Dices className="w-4 h-4"/>돌림판
        </button>
      </div>

      <div className="flex gap-1.5 flex-wrap" data-food-slots>
        {['breakfast', 'lunch', 'dinner', 'night', 'any'].map(sl => (
          <button key={sl} onClick={() => setSlot(sl)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border ${slot === sl
              ? 'bg-emerald-700 border-emerald-500 text-white' : 'bg-ink-800 border-line text-dim-200'}`}>
            {sl === 'any' ? '전체' : SLOT_LABEL[sl]}{sl === mealSlotNow(now) ? ' · 지금' : ''}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2" data-food-views>
        {[['area', '지역으로 보기'], ['kind', '음식 종류로 보기']].map(([v, label]) => (
          <button key={v} onClick={() => changeView(v)} aria-pressed={view === v}
            className={`py-2.5 rounded-btn border text-sm font-bold ${view === v ? 'bg-sky-950 border-sky-500 text-sky-300' : 'bg-ink-800 border-line text-dim-200'}`}>
            {label}
          </button>
        ))}
      </div>

      {spots === null && <div className="text-center text-xs text-dim-400 py-8">불러오는 중...</div>}

      {groups.length > 0 && (view === 'area' ? (
        <div className="flex gap-1.5 flex-wrap" data-food-groups="area">
          {groups.map(g => (
            <button key={g.key} onClick={() => setPick(picked === g.key ? null : g.key)} aria-pressed={picked === g.key}
              className={`px-3 py-1.5 rounded-pill border text-xs font-bold ${picked === g.key ? 'bg-sky-950 border-sky-500 text-sky-300' : 'bg-ink-800 border-line text-dim-200'}`}>
              {g.label} <span className={picked === g.key ? '' : 'text-dim-400'}>{g.spots.length}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-5 gap-1.5" data-food-groups="kind">
          {groups.map(g => (
            <button key={g.key} onClick={() => setPick(picked === g.key ? null : g.key)} aria-pressed={picked === g.key}
              className={`py-2 rounded-btn border flex flex-col items-center gap-0.5 ${picked === g.key ? 'bg-sky-950 border-sky-500' : 'bg-ink-800 border-line'}`}>
              <span className="text-2xl leading-none" aria-hidden="true">{g.icon}</span>
              <span className={`text-2xs font-bold leading-tight text-center ${picked === g.key ? 'text-sky-300' : 'text-dim-200'}`}>{g.label}</span>
              <span className="text-2xs text-dim-400">{g.spots.length}곳</span>
            </button>
          ))}
        </div>
      ))}

      {spots !== null && (
        <div className="flex items-center justify-between gap-2">
          <div className="text-sm font-bold text-dim-100" data-food-summary>전체 {base.length}곳 · 지금 여는 곳 {openCount}곳</div>
          <button onClick={() => setOpenOnly(v => !v)} aria-pressed={openOnly} data-food-openonly
            className={`px-3 py-1.5 rounded-pill border text-xs font-bold whitespace-nowrap ${openOnly ? 'bg-emerald-700 border-emerald-500 text-white' : 'bg-ink-800 border-line text-dim-200'}`}>
            지금 여는 곳만
          </button>
        </div>
      )}

      {visible.map(g => (
        <section key={g.key} data-food-group={g.key} className="space-y-2">
          <div className="flex items-end justify-between gap-2 border-b-2 border-sky-600 pb-1">
            <div className="min-w-0">
              <span className="font-black text-dim-100">{g.icon ? g.icon + ' ' : ''}{g.label}</span>
              {g.hint && <span className="ml-1.5 text-xxs text-dim-400">{g.hint}</span>}
            </div>
            <div className="text-xs font-bold text-emerald-300 whitespace-nowrap">{g.spots.length}곳 · 여는 곳 {g.openCount}</div>
          </div>
          {g.spots.map(s => (
            <SpotCard key={s.id} s={s} now={now} inspector={inspector} view={view}
              open={openId === s.id} onToggle={() => setOpenId(openId === s.id ? null : s.id)}
              canDelete={canDelete(s)} areaCount={areaCounts[foodAreaOf(s)] || 0} onShowArea={() => showArea(foodAreaOf(s))}/>
          ))}
        </section>
      ))}
      {spots !== null && shown.length === 0 && (
        <div className="text-center text-xs text-dim-400 py-8">
          {openOnly ? '지금 여는 곳이 없습니다 — «지금 여는 곳만»을 끄면 전부 보입니다.' : '이 시간대 식당이 없습니다 — 아래에서 추가해 주세요.'}
        </div>
      )}

      {addOpen ? (
        <div className="bg-ink-900 border-2 border-emerald-700 rounded-btn p-3 space-y-2">
          <div className="text-sm font-bold text-emerald-300">새 맛집 추가</div>
          <FoodSpotFields form={form} setForm={setForm} now={now}/>
          <div className="flex gap-2">
            <button onClick={submitAdd} className="flex-1 py-2 rounded-pill bg-emerald-700 text-white text-sm font-bold">등록</button>
            <button onClick={() => setAddOpen(false)} className="px-4 rounded-pill bg-ink-800 text-dim-300 text-sm">취소</button>
          </div>
        </div>
      ) : (
        <button onClick={() => setAddOpen(true)}
          className="w-full py-2.5 rounded-btn border-2 border-dashed border-line text-dim-300 text-sm font-bold hover:border-emerald-700 hover:text-emerald-300 flex items-center justify-center gap-1">
          <Plus className="w-4 h-4"/>맛집 추가
        </button>
      )}
      <div className="text-2xs text-dim-500 text-center">카드를 누르면 영업시간·주소·메뉴판이 펼쳐집니다. 전화·영업시간은 바뀔 수 있습니다. 바뀐 시간·메뉴·값은 펼친 카드의 [✏ 수정]으로 누구나 고칩니다. 삭제는 등록자·수석만 됩니다.</div>

      {roulette && <RouletteModal spots={all} slot={roulette} onClose={() => setRoulette(null)}/>}
    </div>
  );
}
