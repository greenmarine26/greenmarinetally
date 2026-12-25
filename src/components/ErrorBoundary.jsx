// M4.9: ErrorBoundary - 컴포넌트 크래시를 격리해 전체 화면 사라짐 방지
//   사용 예: <ErrorBoundary name="베이상세"><PrintableBayDetail .../></ErrorBoundary>
//   에러 발생 시 fallback UI 표시 + 콘솔 에러 로그
import React from 'react';
import { APP_VERSION } from '../utils.js';   // 3.60-06: 크래시 신고에 판 번호를 싣는다(종전엔 콘앱만 세팅하는 window.__APPV 라 늘 빈칸)
import { tmoSignal } from '../fetchTimeout.js';   // 4.56-01: 응답 없으면 끊는다
import { onNewScreens, allNewScreensOff } from '../newScreens.js';   // 5.77 새 화면에서 돌아오는 길
import { stashForUpdate, liveLogin } from '../updateResume.js';   // 다시 열어도 로그인과 보던 자리를 지킨다
import { isSharedPc } from '../sharedPc.js';
import { isIdleLogout } from '../inspectorStatus.js';   // 30분 자동 로그아웃과 같은 잣대
import { noIdleLogout } from '../staffList.js';   // 자동 로그아웃이 없는 사람은 그대로 — App.jsx 와 같은 함수

const BACK_KEY = 'gm_oldscreen_at';   // [지금 화면으로 돌아가기]를 누른 때 — 다시 연 뒤에도 멈추면 홈으로
//  다시 열기 직전 — **지금 로그인해 있는 사람**만 맡긴다(저장소의 이름 칸은 앱을 닫아도 남아 믿지 않는다). 판정은 주소를 바꾸기 전에 한다.
//  로그인해 있지 않으면 주소를 로그인 화면으로 둔다 — 그래야 공용 PC 의 새로 고침 되살리기도 이름을 버린다. 공용 PC 는 이름을 따로 남기지 않는다.
//  5.77-01: 멈춘 화면을 30분 넘게 둔 일반 검수원의 이름은 맡기지 않는다(그동안 자동 로그아웃이 돌지 못한다).
const leftTooLong = (stoppedAt) => { const n = liveLogin(); return !!n && !noIdleLogout(n) && isIdleLogout(stoppedAt); };
//  «다시 시도»·«홈으로 나가기»·«앱 새로고침» — 오래 둔 뒤면 주소를 로그인 화면으로 둔다(공용 PC 의 되살리기도 이름을 버린다).
function toLoginIfLeft(stoppedAt) {
  try { if (leftTooLong(stoppedAt)) { window.history.replaceState(null, '', '#/login'); return true; } } catch (e) { console.warn('[오류 화면] 로그인 화면으로 못 둠', e && e.name); }
  return false;
}
function prepareReload(toHome, stoppedAt) {
  try {
    const name = /^#\/login/.test(window.location.hash) || leftTooLong(stoppedAt) ? '' : liveLogin();
    if (!name) { window.history.replaceState(null, '', '#/login'); return; }
    if (toHome) window.location.hash = '#/';
    if (!isSharedPc()) stashForUpdate(name);
  } catch (e) { console.warn('[오류 화면] 로그인을 맡기지 못함', e && e.name); }
}
function goHomeIfStillBroken() {
  try {
    const at = Number(sessionStorage.getItem(BACK_KEY)) || 0;
    if (!at) return;
    sessionStorage.removeItem(BACK_KEY);   // 한 번만 — 홈에서도 멈추면 그대로 오류 화면
    if (Date.now() - at > 60000) return;
    setTimeout(() => { prepareReload(true, Date.now()); window.location.reload(); }, 800);   // 신고가 나갈 틈
  } catch (e) { console.warn('[오류 화면] 홈으로 못 보냄', e && e.name); }
}

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.stoppedAt = Date.now();
    console.error(`[ErrorBoundary:${this.props.name || 'unknown'}]`, error, errorInfo);
    this.setState({ errorInfo });
    if (this.props.onError) this.props.onError(error);
    if (this.props.reloadButton) goHomeIfStillBroken();
    //  ★ 2.70-02 (검수사 «앱 전체 크러쉬» — 나는 재현을 못 했고 검수사는 일하는 중이었다):
    //    크래시가 **스스로 신고**한다. 검수사가 화면을 옮겨 적지 않아도 다음 클로드가 스택을 본다.
    //    ⚠ 조용히 실패해도 화면은 그대로 — 신고 실패가 크래시 화면을 덮지 않게 전부 감싼다.
    try {
      const fresh = onNewScreens().map((s) => s.label);   // 켜져 있던 새 화면 — 신고 칸은 늘리지 않고 msg 뒤에 적는다
      const body = {
        kind: 'crash',
        at: Date.now(),
        where: this.props.name || 'unknown',
        msg: String(error?.message || error || '').slice(0, 300) + (fresh.length ? ` [새 화면: ${fresh.join(' · ')}]` : ''),
        stack: String(error?.stack || '').split('\n').slice(0, 6).join('\n').slice(0, 1200),
        comp: String(errorInfo?.componentStack || '').split('\n').slice(0, 6).join('\n').slice(0, 800),
        route: (typeof window !== 'undefined' && window.location ? String(window.location.hash || '') : ''),
        q: (() => { try { return String(window.__lastQuery || '').slice(0, 120); } catch (e) { return ''; } })(),
        appVersion: APP_VERSION || (typeof window !== 'undefined' && window.__APPV) || '',
        status: 'new',
      };
      //  3.60-06 (진단 M41): 같은 자리·같은 오류는 이 탭에서 한 번만 신고한다 — «다시 시도»·재접속마다 받은함에 쌓였다.
      try { const _k = 'crashSent:' + body.where + '|' + body.msg; if (sessionStorage.getItem(_k)) return; sessionStorage.setItem(_k, '1'); } catch (e2) { /* 저장소 없음 — 그냥 보낸다 */ }
      const url = 'https://greenmarinetally-default-rtdb.asia-southeast1.firebasedatabase.app/claude_inbox.json';
      if (typeof fetch === 'function') fetch(url, { method: 'POST', body: JSON.stringify(body), signal: tmoSignal(15000) }).catch((e3) => console.warn('[크래시 신고] 못 보냈어요:', e3 && e3.message));
    } catch (e) { /* 신고 실패는 조용히 — 화면이 우선이다 */ }
  }

  reset = () => {
    if (this.props.reloadButton) toLoginIfLeft(this.stoppedAt);
    this.setState({ hasError: false, error: null, errorInfo: null });
    if (this.props.onReset) this.props.onReset();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback !== undefined) return this.props.fallback;   // 새 화면 — 크래시 창 대신 받은 것(지금 화면)을 그린다
      const name = this.props.name || '컴포넌트';
      const errMsg = this.state.error?.message || String(this.state.error || '알 수 없는 에러');
      const fresh = this.props.reloadButton ? onNewScreens() : [];   // 앱 전체 오류 화면에서만 — 켜진 새 화면이 있을 때
      return (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <div className="bg-ink-900 border-2 border-red-700 rounded-card max-w-md w-full p-6">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">🚨</span>
              <h2 className="text-lg font-black text-red-300">{name} 크래시</h2>
            </div>
            <div className="bg-ink-950 border border-line rounded p-3 mb-3 max-h-48 overflow-y-auto">
              <div className="text-xxs text-red-400 font-bold uppercase mb-1">에러 메시지</div>
              <div className="text-xs mono text-red-200 break-all">{errMsg}</div>
              {this.state.error?.stack && (
                <details className="mt-2">
                  <summary className="text-2xs text-dim-300 cursor-pointer">스택 트레이스</summary>
                  <pre className="text-3xs mono text-dim-400 mt-1 whitespace-pre-wrap break-all">
                    {this.state.error.stack}
                  </pre>
                </details>
              )}
            </div>
            <div className="text-xs text-dim-200 mb-3">
              화면이 사라지지 않게 격리 처리했습니다. 닫고 다시 시도하거나, 에러 메시지를 개발자에게 전달해 주세요.
            </div>
            <div className="flex gap-2">
              {this.props.onClose && (
                <button onClick={() => { this.reset(); this.props.onClose(); }}
                  className="flex-1 py-2.5 bg-ink-750 hover:bg-ink-700 text-white font-bold rounded">
                  닫기
                </button>
              )}
              <button onClick={this.reset}
                className="flex-1 py-2.5 bg-amber-700 hover:bg-amber-600 text-white font-bold rounded">
                다시 시도
              </button>
              {/* V7.35: 루트 크래시용 — 다시 시도로 안 풀리면 앱 전체 새로고침 */}
              {this.props.reloadButton && (
                <button onClick={() => { toLoginIfLeft(this.stoppedAt); window.location.reload(); }}
                  className="flex-1 py-2.5 bg-blue-700 hover:bg-blue-600 text-white font-bold rounded">
                  앱 새로고침
                </button>
              )}
            </div>
            {fresh.length > 0 && (   /* 5.77 — 새 화면만 모두 끄고 다시 연다. 저장 자료는 건드리지 않고 로그인·보던 자리는 맡겨 둔다. */
              <button data-eb-oldscreen="1" onClick={() => { allNewScreensOff(); prepareReload(false, this.stoppedAt); try { sessionStorage.setItem(BACK_KEY, String(Date.now())); } catch (e) { console.warn('[오류 화면] 표시 실패', e && e.name); } window.location.reload(); }}
                className="w-full mt-2 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white font-bold rounded">
                지금 화면으로 돌아가기
              </button>
            )}
            {/* ★ 4.86-02 (정밀 검토 2026-11-10): 한 화면에서 난 오류가 «다시 시도»·새로고침 뒤에도 같은 주소라 또 나면 빠져나갈 길이 없었다 — 홈으로 나가는 단추. */}
            {this.props.reloadButton && typeof window !== 'undefined' && String(window.location.hash || '').replace(/^#\/?/, '') !== '' && (
              <button data-eb-home="1" onClick={() => { if (!toLoginIfLeft(this.stoppedAt)) window.location.hash = '#/'; this.reset(); }}
                className="w-full mt-2 py-2.5 bg-ink-750 hover:bg-ink-700 text-white font-bold rounded">
                홈으로 나가기
              </button>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
