// 콘앱의 연말 인사 카드 입구(cone-card.js 로 묶임) — 앱이 열려 쓸 수 있게 된 뒤 처음 한 번. 판정·화면은 cardCore·cardView 한 벌, 확인은 기기마다.
//   사용 요청·잠김·끊김 화면(window.__coneGate) 위에는 뜨지 않고, 떠 있는 동안 막히면 걷는다. 뒤로가기는 닫기만(확인 아님 — 다음에 열면 다시 뜬다).
import { cardIdAt, seenLocal, confirmCard } from './cardCore.js';
import { openCardView } from './cardView.js';
import { serverNow } from '../workShift.js';   // 콘앱은 서버 시각 차이를 받지 않아 기기 시계다
import { isSharedPc } from '../sharedPc.js';

const PASS_WAIT_MS = 4000;   // 저장된 허락으로 먼저 열린 폰 — 창구 답(막힘일 수 있다)을 이만큼 기다린다

function start() {
  let storage;
  try { storage = window.localStorage; } catch (e) { console.warn('[인사 카드] 저장소를 못 씀 — 띄우지 않습니다', e && e.message); return; }
  const due = () => { const id = cardIdAt(serverNow()); return id && !seenLocal(id, { cone: true, shared: isSharedPc(), storage }) ? id : ''; };
  if (!due()) return;
  const gate = () => window.__coneGate;
  const usable = () => { const g = gate(); return !g || g.state === 'ok' || g.state === 'owner'; };
  let asked = false, answered = false, view = null, poll = 0;

  const off = () => { clearInterval(poll); window.removeEventListener('popstate', onPop, true); };
  const shut = () => {   // 화면을 닫고, 쌓아 둔 history 한 칸을 거둔다
    view.close(); view = null; off();
    if (window.history.state && window.history.state.gmCard) {
      const eat = (e) => { e.stopImmediatePropagation(); window.removeEventListener('popstate', eat, true); };
      window.addEventListener('popstate', eat, true);
      window.history.back();
    }
  };
  function onPop(e) { if (!view) return; e.stopImmediatePropagation(); view.close(); view = null; off(); }

  const tick = () => {
    if (view) { if (!usable()) { shut(); poll = setInterval(tick, 500); } return; }
    if (!usable()) return;
    if (!asked) {
      asked = true;
      const g = gate(), p = g && g.pass ? g.pass() : null;
      const go = () => { answered = true; };
      if (p && p.then) Promise.race([p, new Promise((r) => setTimeout(r, PASS_WAIT_MS))]).then(() => setTimeout(go, 100), (e) => { console.warn('[인사 카드] 출입 답을 못 읽음', e && e.message); go(); });
      else go();
    }
    if (!answered) return;
    const id = due();
    if (!id) { off(); return; }   // 그 사이 검수앱 탭에서 확인했다
    window.history.pushState({ ...(window.history.state || {}), gmCard: 1 }, '');
    window.addEventListener('popstate', onPop, true);
    view = openCardView({ id, onConfirm: () => { confirmCard(id, { cone: true, storage, now: serverNow() }); shut(); } });
  };
  poll = setInterval(tick, 500);
}

try { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start(); }
catch (e) { console.warn('[인사 카드] 콘앱에서 띄우지 못함', e && e.message); }
