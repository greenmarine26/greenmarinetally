// 콘앱 전용 최소 서비스워커 — PWA 설치(안드로이드 홈화면 추가 배너) 활성화용.
//   캐시는 가볍게: 네트워크 우선, 실패 시 캐시 폴백 (콘앱은 Firebase 실시간 데이터라 항상 최신 우선).
const CACHE = 'cone-v1';
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (/\/card\//.test(new URL(e.request.url).pathname)) return;   // ConeOne 3.17 연말 인사 카드 — 앱 저장분에 남기지 않는다
  //  ConeOne 3.11 (TallyOne 5.56): DB 출입증 토큰(auth=)은 한 시간마다 바뀐다 — 저장·꺼내기 열쇠에서는 빼고 본다(토큰마다 캐시가 쌓이거나 약신호 폴백이 빗나가지 않게)
  const keyOf = (req) => { try { const u = new URL(req.url); if (!u.searchParams.has('auth')) return req; u.searchParams.delete('auth'); return new Request(u.toString()); } catch (err) { return req; } };
  const ck = keyOf(e.request);
  e.respondWith(
    fetch(e.request).then((res) => {
      // 2.55-01 (진단 경 «cone-sw 캐시 증식»): 같은 오리진(또는 보관소) · 정상 응답(ok) · 버전 확인·조회용 고유 URL(?_ck= · ?u=)이 아닌 것만 저장한다.
      //   종전엔 404·타 오리진·`cone.html?_ck=…` 을 전부 cone-v1 에 넣어 캐시가 자라기만 했다. 판마다 바뀌는 `?v=` 파일(카고플랜 번들)은
      //   저장하되 같은 경로의 옛 판은 지운다(1.87MB 가 판 수만큼 쌓이지 않게).
      try {
        const u = new URL(e.request.url);
        //   보관소(Firebase REST, 타 오리진) JSON 은 종전대로 저장한다 — 약신호 재진입 때 마지막 자료가 뜨는 폴백(감사 M3). 그 밖의 타 오리진은 저장 안 함.
        const sameOrFb = u.origin === self.location.origin || /firebasedatabase\.app$/.test(u.hostname);
        const skip = !res || !res.ok || !sameOrFb || /[?&](_ck|u)=/.test(u.search);
        if (!skip) {
          const copy = res.clone();
          caches.open(CACHE).then(async (c) => {
            if (/[?&]v=/.test(u.search)) { const ks = await c.keys(); for (const k of ks) { try { if (new URL(k.url).pathname === u.pathname && k.url !== u.href) await c.delete(k); } catch (err) { /* */ } } }
            await c.put(ck, copy);
          }).catch(() => {});
        }
      } catch (err) { /* URL 못 읽으면 저장 안 함 */ }
      return res;
    }).catch(() => caches.match(ck))
  );
});

// ─── ConeOne 3.09 (TallyOne 5.44): 사용 요청 결과 알림 ─────────────────────────────────
//   막힌 폰이 요청서를 보낼 때 알림을 허락하면(cone-push.js 가 이 워커 등록으로 토큰을 받는다) 수집기(MailPilot 2.59)가 승인·거부 결과를 보낸다.
//   ⚠ 발신은 data-only — 여기서 직접 그린다(notification 블록이면 두 번 뜬다). 페이로드를 못 읽어도 기본 글로라도 띄운다(조용히 넘기지 않는다).
self.addEventListener('push', (e) => {
  let d = {};
  try { const j = e.data ? e.data.json() : {}; d = (j && j.data) || j || {}; }
  catch (err) { try { d = { body: e.data ? e.data.text() : '' }; } catch (e2) { d = {}; } }
  e.waitUntil(self.registration.showNotification(d.title || '콘앱', {
    body: d.body || '새 알림이 있습니다.',
    icon: './cone-icon-192.png',
    badge: './cone-icon-192.png',
    tag: d.tag || 'cone-usereq',
    renotify: true,
    data: { url: d.url || './cone.html' },
  }));
});
//  알림을 누르면 콘앱을 연다 — 이미 열린 콘앱 창이 있으면 그 창을 앞으로(새로 확인하도록 다시 연다)
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './cone.html', self.location.href).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if (/cone\.html/.test(c.url) && 'focus' in c) { try { await c.navigate(url); } catch (err) { console.warn('[콘앱 알림] 창 다시 열기 실패', err); } return c.focus(); }
    }
    if (self.clients.openWindow) return self.clients.openWindow(url);
    return undefined;
  })());
});
