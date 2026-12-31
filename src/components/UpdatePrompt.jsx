// PWA 자동 업데이트 알림
// 새 Service Worker 감지 시 화면 상단에 "🆕 새 버전 출시" 배너 표시
// 클릭 → 즉시 적용 + 새로고침
import React, { useState, useEffect, useRef } from 'react';
import { stashForUpdate } from '../updateResume.js';   // 3.7-04: 업데이트 새로고침에 로그인·화면을 잃지 않게
import { RefreshCw, X, Download } from 'lucide-react';
import { APP_VERSION } from '../utils.js';   // 1.23: 지금 돌고 있는 판 — 배너 판정 기준
import { shortVer } from '../verShort.js';
import { tmoSignal } from '../fetchTimeout.js';   // 4.56-01: 응답 없으면 끊는다
import { splitNoteAudience, canSeeUpdateNote } from '../updateAudience.js';   // 5.09: «[수석]» 표지가 붙은 판 설명은 부수석 이상에게만 알린다
import { isChief } from '../staffList.js';
import { isOwnerName } from '../adminGuard.js';

/** 서비스워커에게 버전을 물어본다. 못 받으면 '' — 조용히 실패하지 않게 콘솔에 남긴다. */
function askVersion(sw, timeoutMs = 1500) {
  return new Promise((resolve) => {
    if (!sw || typeof MessageChannel === 'undefined') { resolve(''); return; }
    let done = false;
    const ch = new MessageChannel();
    const t = setTimeout(() => { if (!done) { done = true; resolve(''); } }, timeoutMs);
    ch.port1.onmessage = (e) => {
      if (done) return;
      done = true; clearTimeout(t);
      resolve(String(e.data?.version || ''));
      askVersion._note = String(e.data?.note || '');   // 2.99-03: 새 판의 변경 내용 한 줄(sw.js NOTE)
    };
    try { sw.postMessage({ type: 'GET_VERSION' }, [ch.port2]); }
    catch (err) { clearTimeout(t); done = true; console.warn('[sw] 버전 조회 실패', err); resolve(''); }
  });
}

export default function UpdatePrompt({ inspector = '' }) {   // 3.7-04: 누가 쓰던 중인지 받아 새로고침 직전에 맡겨 둔다
  const [waiting, setWaiting] = useState(null); // 대기 중인 SW
  //  3.7-04: effect 는 한 번만 도므로 inspector 를 ref 로 따라가게 둔다(닫힘 안에 옛 값이 갇히지 않게).
  const inspRef = useRef(inspector);
  useEffect(() => { inspRef.current = inspector; }, [inspector]);
  const [hidden, setHidden] = useState(false);
  const [note, setNote] = useState({ v: '', note: '' });   // 2.99-03: 새 판 번호·변경 내용(검수사 «업데이트 내용을 모릅니다»)
  const regRef = useRef(null);
  //  3.53-05: «같은 판» 워커를 조용히 활성화할 때 controllerchange 새로고침을 한 번 건너뛴다(화면은 이미 그 판이다).
  const silentRef = useRef(false);
  //  3.60-06 (진단 M36): X 로 닫은 워커의 배너는 다시 안 띄운다(종전엔 3분 poll 마다 다시 떴다) · statechange 는 워커당 한 번만 단다.
  const dismissedRef = useRef(null);
  const watchedRef = useRef(new WeakSet());

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    //  ★ 3.60-06 (진단 M11): 이 컴포넌트는 로그인 화면·본문 두 자리에 있어 로그인·로그아웃마다 새로 뜬다. 종전엔 정리가 없어
    //    3분 poll·visibilitychange·controllerchange 가 인스턴스마다 쌓였고, 죽은 인스턴스의 controllerchange 가
    //    조용한 교체(silentRef — 제 인스턴스 것만 봄)를 모르고 새로고침했다 — 이전 검수원 이름(inspRef)으로 다시 로그인되기도 했다.
    let alive = true; let iv = null; let pollFn = null;
    const onVis = () => { if (!document.hidden && pollFn) pollFn(); };

    // SW 등록
    const baseUrl = import.meta.env.BASE_URL || './';
    const swUrl = baseUrl + 'sw.js';

    // 1.23: **배너는 버전이 다를 때만 띄운다.**
    //   왜 — 종전엔 워커가 `installed` 를 스쳐 지나가는 것만 보고 배너를 올렸고,
    //   그 워커가 곧바로 activated 로 넘어가도 상태를 지우지 않았다.
    //   PC 는 controllerchange → reload 로 컴포넌트가 새로 떠서 저절로 지워졌지만,
    //   **폰(설치된 PWA)은 이미 새 SW 가 controller 라 그 이벤트가 안 온다.**
    //   그래서 1.22 를 돌리면서 "새 버전 출시" 가 영구히 붙어 있었다(검수사 신고 2026-08-07).
    //   GitHub Pages 가 sw.js 에 `max-age=600` 을 걸어 배포 후 10분간 옛/새 파일이 번갈아 나오는
    //   것이 방아쇠였다. 이제 **버전이 같으면 조용히 넘긴다** — 원인이 무엇이든 거짓 배너가 없다.
    const consider = async (sw) => {
      if (!sw || !alive) return;   // 3.60-06 감사 지적: 내려간 인스턴스의 updatefound 가 같은 판 워커를 조용히 활성화하지 않게
      const v = await askVersion(sw);
      if (v && v === APP_VERSION) {
        // 같은 판이다 — 배너 대신 조용히 넘겨 대기 상태만 푼다.
        //  3.53-05: 이때 새로고침까지 하면 검수사 눈에는 «앱이 혼자 다시 떴다» 로 보인다(09-17 밤 23:16 실측).
        //    화면은 이미 이 판(네트워크 우선이라 새로고침 때 새 번들을 받았다)이니 워커만 바꾸고 화면은 둔다.
        silentRef.current = true;
        //  감사 권고 — 메시지가 버려지거나 그 워커가 활성화 전에 폐기되면 플래그가 남아 다음 진짜 새로고침을 삼킨다. 8초 뒤 스스로 푼다.
        setTimeout(() => { silentRef.current = false; }, 8000);
        try { sw.postMessage({ type: 'SKIP_WAITING' }); } catch { silentRef.current = false; }
        setWaiting(null);
        return;
      }
      if (dismissedRef.current === sw) return;   // 3.60-06: 검수사가 X 로 닫은 그 워커 — 다시 안 띄운다(새 판 워커가 오면 그때 뜬다)
      setWaiting(sw);
      //  3.53-05: 이 워커가 (더 새 워커에 밀려) 폐기되면 배너도 걷는다 — 등록 시점의 reg.waiting 은 statechange 를 안 달아 두었다.
      if (!watchedRef.current.has(sw)) { watchedRef.current.add(sw); try { sw.addEventListener('statechange', () => { if (sw.state === 'redundant' || sw.state === 'activated') setWaiting(w => (w === sw ? null : w)); }); } catch { /* 무시 */ } }
      setNote({ v, note: askVersion._note || '' });   // 2.99-03: 배너에 «무엇이 바뀌었는지»
      setHidden(false);
    };

    navigator.serviceWorker.register(swUrl).then(reg => {
      if (!alive) return;   // 3.60-06: 등록이 끝나기 전에 이 화면이 내려갔으면 아무것도 걸지 않는다
      regRef.current = reg;
      if (reg.waiting) consider(reg.waiting);

      // 새 워커 발견
      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        if (!newWorker) return;
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            consider(newWorker);
          } else if (newWorker.state === 'activated' || newWorker.state === 'redundant') {
            // 1.23: 워커가 넘어갔으면 배너도 걷는다 — 종전엔 이 정리가 없어 배너가 남았다.
            setWaiting(w => (w === newWorker ? null : w));
          }
        });
      });

      // TallyOne 1.37: **배포할 때마다 보여야 한다.** 검수사 지적 2026-08-09 —
      //   *"업데이트 화면이 또 사라졌습니다. 오늘 딱 한번 봤습니다."* / *"클로드님이 배포할 때마다 보여야 하는데."*
      //   원인 둘.
      //   ① 확인 주기가 1시간이었다. 오늘처럼 한 시간에 아홉 판을 올리면 대부분을 놓친다.
      //   ② **`waiting` 이 한 번 차면 브라우저가 새 워커를 더 안 가져온다.** 실측: active 1.30 / waiting 1.32
      //      인 채로 서버가 1.36 이 되어도 대기열이 1.32 에 멈춰 있었다. 배너를 한 번 본 뒤로 영영 안 뜬 이유다.
      //   → 주기를 3분으로 줄이고, **대기 중인 워커가 서버 판보다 낡았으면 그 자리에서 갈아 끼운다.**
      const CHECK_MS = 3 * 60 * 1000;
      const serverVersion = async () => {
        try {
          const t = await fetch(swUrl + '?v=' + Date.now(), { cache: 'no-store', signal: tmoSignal(15000) }).then(r => r.text());
          return (t.match(/VERSION\s*=\s*'([^']+)'/) || [])[1] || '';
        } catch (e) { console.warn('[sw] 서버 판 확인 실패', e); return ''; }
      };
      const poll = async () => {
        try {
          const sv = await serverVersion();
          // 대기 중인 워커가 서버보다 낡았으면 밀어낸다 — 안 그러면 새 워커를 아예 못 받는다.
          if (sv && reg.waiting) {
            const wv = await askVersion(reg.waiting);
            if (wv && wv !== sv) {
              //  ★ 3.53-05 (검수사 2026-09-17 «컴에 업데이트 메시지 없이 3.53-04가 되어 있고 폰도 앱을 켜니 바로 그버전»):
              //    종전엔 여기서 낡은 대기 워커(3.53-03)에 SKIP_WAITING 을 보내 **활성화 → controllerchange → 새로고침**이 났고,
              //    새로고침은 네트워크 우선이라 화면이 곧장 서버 최신 판(3.53-04)이 됐다. 그다음 같은 판 워커는 «조용히 넘김»으로
              //    또 새로고침 — 배너는 한 번도 안 뜨고 앱만 두 번 혼자 다시 떴다(활동 로그 23:07·23:16 로그인).
              //    검수사 확정(08-09) «현장 작업 중에 앱이 제멋대로 새 판으로 바뀌면 안 된다» 에도 어긋난다.
              //    ⇒ 낡은 대기 워커는 건드리지 않는다. 아래 reg.update() 가 더 새 워커를 받으면 브라우저가 낡은 것을 폐기하고
              //      새 것이 installed 로 오며 배너가 뜬다. 새로고침은 검수사가 배너를 누를 때만.
              console.log('[sw] 대기 워커가 낡음', wv, '→ 서버', sv, '— 새 워커를 받아 배너로 알린다(자동 새로고침 없음)');
            }
          }
          await reg.update();
          if (reg.waiting) consider(reg.waiting);
        } catch (e) { console.warn('[sw] 갱신 확인 실패', e); }
      };
      pollFn = poll;
      iv = setInterval(poll, CHECK_MS);
      // 탭으로 돌아왔을 때도 한 번 — 폰에서 앱을 다시 열었을 때 바로 알게 된다.
      document.addEventListener('visibilitychange', onVis);
      poll();
    }).catch(e => console.log('SW 등록 실패:', e));

    // 컨트롤러 변경 (새 SW 활성화) → 새로고침
    let refreshing = false;
    const onCtrl = () => {
      if (silentRef.current) { silentRef.current = false; return; }   // 3.53-05: 같은 판 워커의 조용한 교체 — 화면은 그대로
      if (refreshing) return;
      refreshing = true;
      //  3.7-04: 새 판이 활성화돼 스스로 새로고침한다 — 검수원과 보던 화면을 맡겨 둔다.
      stashForUpdate(inspRef.current);
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', onCtrl);
    //  3.60-06: 내려갈 때 건 것을 다 푼다(다음 인스턴스 하나만 산다).
    return () => {
      alive = false;
      if (iv) clearInterval(iv);
      document.removeEventListener('visibilitychange', onVis);
      try { navigator.serviceWorker.removeEventListener('controllerchange', onCtrl); } catch { /* 무시 */ }
    };
  }, []);

  const handleUpdate = () => {
    if (!waiting) return;
    //  3.7-04: 「업데이트」를 누른 순간부터 맡겨 둔다 — 아래 4초 탈출구로 새로고침될 때도 같이 산다.
    stashForUpdate(inspector);
    waiting.postMessage({ type: 'SKIP_WAITING' });
    // 1.23: 탈출구 — 4초 안에 controllerchange 가 안 오면 등록을 풀고 새로 받는다.
    //   버튼을 눌러도 아무 일이 없으면 검수사는 앱을 못 고친 채로 계속 쓴다.
    setTimeout(async () => {
      try {
        const reg = regRef.current;
        if (reg) await reg.unregister();
      } catch (e) { console.warn('[sw] 해제 실패', e); }
      window.location.reload();
    }, 4000);
  };

  //  4.87-10: 깜빡임은 배너가 뜬 처음 5초만 — 계속 깜빡이면 글을 읽기 어렵다.
  const [pulse, setPulse] = useState(true);
  useEffect(() => {
    if (!waiting || hidden) return undefined;
    setPulse(true);
    const t = setTimeout(() => setPulse(false), 5000);
    return () => clearTimeout(t);
  }, [waiting, hidden]);

  if (!waiting || hidden) return null;
  //  5.09: 수석 자료를 고친 판은 부수석 이상에게만 배너를 보인다(일반 검수원은 알림 없이 다음 접속 때 새 판을 받는다).
  if (!canSeeUpdateNote(note.note, { isChief: isChief(inspector), isOwner: isOwnerName(inspector) })) return null;
  const _noteText = splitNoteAudience(note.note).text;

  return (
    <div className="fixed left-2 right-2 z-50 max-w-md mx-auto" style={{ top: 'var(--hdr-h, 48px)' }} data-update-banner="1">{/* 4.87-10: top-12(48px 고정) → 머리띠 실제 높이(아이폰 윗막대 포함) */}
      <div className={`bg-gradient-to-r from-emerald-700 to-emerald-600 border-2 border-emerald-400 rounded-pill shadow-card p-3 flex items-center gap-3${pulse ? ' animate-pulse' : ''}`}>
        <div className="bg-emerald-900 p-2 rounded-pill flex-shrink-0">
          <Download className="w-5 h-5 text-emerald-200"/>
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-black text-sm text-emerald-50">🆕 새 버전 출시{note.v ? ` — ${shortVer(note.v).replace(/^TallyOne\s*/, '')}` : ''}</div>
          <div className="text-xxs text-emerald-50">{/* 5.00-02: 100/90 은 에메랄드 600 바탕에서 대비 4.24(AA 4.5 미달) — 움직임을 끈 연막에서 늘 드러났다 */}{_noteText || '탭 한 번으로 최신 버전 적용'}</div>
        </div>
        <button onClick={handleUpdate}
          className="bg-emerald-100 text-emerald-900 px-3 py-2 rounded font-black text-xs flex items-center gap-1 active:scale-95 transition">
          <RefreshCw className="w-3.5 h-3.5"/>업데이트
        </button>
        <button onClick={() => { dismissedRef.current = waiting; setHidden(true); }} aria-label="닫기" className="text-emerald-200 hover:text-white min-w-[44px] min-h-[44px] -m-2 flex items-center justify-center flex-shrink-0">{/* 4.87-10: 닫기 터치 영역 44×44 */}
          <X className="w-4 h-4"/>
        </button>
      </div>
    </div>
  );
}
