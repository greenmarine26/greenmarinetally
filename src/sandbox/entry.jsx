// 시험장 진입점 — 보관된 완료 항차를 읽기로만 받아 «작업 전» 상태로 메모리에 올리고, 본 앱 화면(App)을 그대로 띄운다.
//   주소 sandbox.html?v=<항차키> · 일반 검수원 화면에는 입구가 없다 · 테스터와 소유자만 쓴다 · 누른 것은 메모리에만 적히고 창을 닫으면 사라진다.
import './guard.js';   // ⛔ 맨 먼저 — 앱 코드보다 앞에서 쓰기 통로를 막는다
import React from 'react';
import ReactDOM from 'react-dom/client';
import { sbx } from './memfb.js';
import { loginStorage } from '../sharedPc.js';   // 5.58-02: 공용 PC 는 로그인 이름을 sessionStorage 에 둔다 — 문(gate)이 같은 칸을 본다

const W = window;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
async function getJson(path) {
  const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 30000);
  try { const r = await W.__sbxRawFetch(`${sbx.BASE}/${path}`, { signal: ctl.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
  finally { clearTimeout(tm); }
}
/** 보관 항차 → 작업 전 상태(완료 기록·완료 표식·작업 보고만 지운다. 자료·플랜·리스트·접안은 그대로). */
export function resetVoyage(v) {
  const o = JSON.parse(JSON.stringify(v || {}));
  for (const k of Object.keys(o)) if (k.startsWith('_arch')) delete o[k];
  for (const m of ['discharge', 'loading']) if (o[m] && typeof o[m] === 'object') { delete o[m].completed; delete o[m].held; delete o[m].holds; }
  //  실제로 실린 자리·시각(records 의 *_actual)도 지운다 — 작업 전에는 없던 값이다. 시나리오가 따로 쥐고 있다가 터미널 실적처럼 넣는다.
  for (const m of ['discharge', 'loading']) for (const r of Object.values((o[m] && o[m].records) || {})) if (r && typeof r === 'object') for (const k of ['bay_actual', 'row_actual', 'tier_actual', 'actual_at', 'actual_by', 'moves']) delete r[k];
  delete o.reports;
  const i = (o.info = o.info || {});
  for (const k of ['dischargeDone', 'dischargeDoneAt', 'dischargeDoneAuto', 'loadingDone', 'loadingDoneAt', 'loadingDoneAuto', 'hatchDone', 'departBadgeAt', 'workEndAt', 'workOrder', 'craneCrew', 'equipTrack', 'activeEquip']) delete i[k];
  i.terminalStatus = 'working'; i.sandbox = true;
  return o;
}
function band() {
  let el = $('sbx-band');
  if (!el) { el = document.createElement('div'); el.id = 'sbx-band'; el.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:#b45309;color:#fff;font:700 12px/1.5 system-ui,sans-serif;padding:3px 10px;text-align:center;pointer-events:none;opacity:.94'; document.body.appendChild(el); }
  const g = W.__sbxGuard || { blocked: [] }; const st = sbx.state;
  el.textContent = `시험장 — 정본 아님 · ${W.__sbxKey || ''} · 메모리 기록 ${st.log.length}건 · 바깥 쓰기 막음 ${g.blocked.length}건` + (st.fail && st.fail.length ? ` · 읽기 실패 ${st.fail.length}` : '') + (g.storeFail ? ' · ⚠ 저장소 분리 실패' : '');
}
W.__sbxNote = band;
/** 문 — 테스터와 소유자만. 시험장 안에서 로그인한 이름을 직원 명단(메모리로 읽어 온 것)의 직급으로 가린다. */
const OWNER = '김성일';
function gate() {
  let who = ''; try { who = String(loginStorage().getItem('gm_login_inspector') || '').trim(); } catch (e) { who = ''; }
  if (!who || W.__sbxGateOk === who) return;
  const role = String(((sbx.getAt('staffList/' + who) || {}).role) || '');
  if (who === OWNER || /테스터/.test(role)) { W.__sbxGateOk = who; return; }
  W.__sbxDenied = who;
  document.body.innerHTML = '<div style="padding:28px;color:#fca5a5;font:16px system-ui,sans-serif;background:#0b0f14;min-height:100vh">시험장은 테스터와 소유자만 들어갑니다.<br><span style="color:#9ca3af;font-size:13px">검수 작업은 본 앱에서 하십시오.</span></div>';
}
async function picker() {
  $('root').innerHTML = '<div style="max-width:560px;margin:24px auto;padding:16px;color:#e5e7eb;font:14px system-ui,sans-serif"><h1 style="font-size:20px;font-weight:800;color:#fbbf24;margin:0 0 6px">시험장</h1><p style="color:#9ca3af;margin:0 0 12px">보관된 완료 항차를 골라 작업 전 상태로 엽니다. 여기서 누른 것은 저장되지 않고 정본은 바뀌지 않습니다.</p><input id="sbx-q" placeholder="배 이름·항차 (예: PCSZ)" style="width:100%;padding:10px;border-radius:8px;border:1px solid #374151;background:#111827;color:#fff;font-size:15px"><div id="sbx-list" style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px">보관 항차 목록을 받는 중…</div></div>';
  let keys = [];
  try { keys = Object.keys((await getJson('archive.json?shallow=true')) || {}).sort().reverse(); }
  catch (e) { $('sbx-list').textContent = '보관 항차 목록을 받지 못했습니다 — ' + (e && e.message); return; }
  const draw = () => { const q = $('sbx-q').value.trim().toUpperCase(); const ks = keys.filter((k) => !q || k.toUpperCase().includes(q)).slice(0, 80);
    $('sbx-list').innerHTML = ks.map((k) => `<a href="?v=${encodeURIComponent(k)}" style="padding:7px 10px;border-radius:999px;border:1px solid #374151;background:#1f2937;color:#e5e7eb;text-decoration:none;font-weight:700">${esc(k)}</a>`).join('') || '맞는 항차가 없습니다'; };
  $('sbx-q').addEventListener('input', draw); draw();
}
async function start() {
  band();
  const QS = new URLSearchParams(location.search);
  //  ?all=1 — 지금 등록된 항차 전부를 읽기로만 받아 그대로 올린다(수석 상황판·홈처럼 여러 배를 한꺼번에 보는 화면 시험). &idle=1 이면 작업 중 표식을 지워 «작업 중인 배 없음» 으로 연다.
  if (QS.get('all')) {
    $('root').innerHTML = '<div style="padding:24px;color:#e5e7eb;font:15px system-ui,sans-serif">시험장 — 등록된 항차 전부를 읽는 중…</div>';
    const all = (await getJson('voyages.json')) || {};
    const keep = String(QS.get('keep') || '').split(',').filter(Boolean);
    for (const [k, v] of Object.entries(all)) {
      if (!v || typeof v !== 'object') continue;
      if (QS.get('idle') && !keep.includes(k)) { const o = resetVoyage(v); if (o.info) { for (const f of ['workStartAt', 'qcWork', 'workingNow']) delete o.info[f]; if (/^(work|working)$/i.test(String(o.info.terminalStatus || ''))) o.info.terminalStatus = 'planned'; } all[k] = o; }
    }
    sbx.setAt('voyages', all);
    W.__sbxKey = '전체';
    band();
    const as0 = QS.get('as') || '';
    if (/^클로드\d*$/.test(as0)) { try { sessionStorage.setItem('gm_admin_session_ok:' + as0, '1'); } catch (e) { console.warn('[시험장] 테스터 통과 표식 실패', e); } }
    try { loginStorage().removeItem('gm_login_inspector'); } catch (e) { console.warn('[시험장] 로그인 기억 지우기 실패', e); }
    await import('./boot.jsx');
    setInterval(() => { band(); gate(); }, 1000);
    return;
  }
  const key = QS.get('v');
  if (!key) return picker();
  W.__sbxKey = key;
  $('root').innerHTML = `<div style="padding:24px;color:#e5e7eb;font:15px system-ui,sans-serif">시험장 — ${esc(key)} 자료를 읽는 중…</div>`;
  let v = null;
  try { v = await getJson(`archive/${encodeURIComponent(key)}.json`); if (!v) v = await getJson(`voyages/${encodeURIComponent(key)}.json`); }
  catch (e) { $('root').innerHTML = `<div style="padding:24px;color:#fca5a5">항차를 읽지 못했습니다 — ${esc(e && e.message)}</div>`; return; }
  if (!v) { $('root').innerHTML = `<div style="padding:24px;color:#fca5a5">보관소에 ${esc(key)} 가 없습니다. <a href="?" style="color:#fbbf24">다시 고르기</a></div>`; return; }
  //  터미널이 실제로 한 순서(보관 항차의 완료 기록 — 시각·호기)를 따로 쥐어 둔다. 시나리오가 이 순서대로 앱에서 눌러 본다(화면에는 안 쓴다).
  W.__sbxActualFull = { records: JSON.parse(JSON.stringify((v.loading && v.loading.records) || {})), dRecords: JSON.parse(JSON.stringify((v.discharge && v.discharge.records) || {})) };
  W.__sbxActual = { discharge: (v.discharge && v.discharge.completed) || {}, loading: (v.loading && v.loading.completed) || {} };
  //  ?raw=1 — 작업 전으로 되돌리지 않고 보관된 그대로 연다(끝난 항차의 베이 그림을 눈으로 볼 때)
  sbx.setAt(`voyages/${key}`, new URLSearchParams(location.search).get('raw') ? v : resetVoyage(v));
  band();
  if (!location.hash || location.hash === '#/') { try { history.replaceState(null, '', location.pathname + location.search + '#/'); } catch (e) { console.warn('[시험장] 주소 정리 실패', e); } }
  //  as=클로드 — 시험 기기는 신뢰 기기가 아니라 로그인 화면이 비밀번호를 묻는다. 테스터 계정(«클로드»·«클로드2»)에 한해 이 창 메모리의 «비밀번호 통과» 표식을 미리 켠다.
  //    (메모리 사본에만 적힌다 — 본 앱 저장소·실 DB 와 무관. 소유자·검수원 이름에는 쓰지 않는다. 문(gate)은 그대로 직급을 본다.)
  const as = new URLSearchParams(location.search).get('as') || '';
  if (/^클로드\d*$/.test(as)) { try { sessionStorage.setItem('gm_admin_session_ok:' + as, '1'); } catch (e) { console.warn('[시험장] 테스터 통과 표식 실패', e); } }
  try { loginStorage().removeItem('gm_login_inspector'); } catch (e) { console.warn('[시험장] 로그인 기억 지우기 실패', e); }   // 메모리 사본에서만 지운다 — 시험장 안에서 다시 로그인한 이름으로 문을 연다
  await import('./boot.jsx');
  setInterval(() => { band(); gate(); }, 1000);
}
start().catch((e) => { console.error('[시험장] 시작 실패', e); $('root').innerHTML = `<div style="padding:24px;color:#fca5a5">시험장을 열지 못했습니다 — ${esc(e && e.message)}</div>`; });
