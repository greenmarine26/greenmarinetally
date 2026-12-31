// 5.56 잠금 규칙 초안(database.rules.json) 시험 — Firebase RTDB 에뮬레이터에서만 돈다(실 Firebase 규칙은 바꾸지 않는다). build.sh 에는 넣지 않는다(자바·에뮬레이터가 필요).
//   실행 — npx firebase-tools emulators:exec --only database --project greenmarinetally "node tools/rules_dbgate556.cjs <repoRoot>"
//   02e — 요청서 at 은 쓴 때 now-10분 < at ≤ now+1분(앱은 서버 시각 .sv 로 보낸다) · 1단계 배포용 rules_indexon_stage1.json(지금 규칙 + db_req at 색인)도 같이 시험.
//   02d — 보관 기록은 uid 마다 고정 칸 l0~l4(덮어쓰기 · 줄 수 상한) · 거둔 칸(st revoked)은 다시 낼 수 있다 · 창구 목록 질의용 색인(at · owner).
//   02c — 출입증은 «소유자가 승인한 익명 uid»(db_allow/{uid}, 창구만 씀). 막힌 기기는 자기 uid 칸(db_req/{앱}/{uid})만 만들고 고친다. 남의 칸 만들기·덮기 거부 · 크기 상한 · 만료 전후.
const path = require('path');
const fs = require('fs');
const root = path.resolve(process.argv[2] || process.cwd());
const HOST = process.env.FIREBASE_DATABASE_EMULATOR_HOST || '127.0.0.1:9000';
const NS = 'greenmarinetally-default-rtdb';
let n = 0, bad = 0;
const ok = (c, m) => { n++; console.log((c ? '  PASS ' : '  FAIL ') + m); if (!c) bad++; };
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const tok = (uid) => { const now = Math.floor(Date.now() / 1000); return `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: uid, user_id: uid, aud: 'greenmarinetally', iss: 'https://securetoken.google.com/greenmarinetally', iat: now, exp: now + 3600, auth_time: now, firebase: { sign_in_provider: 'anonymous', identities: {} } })}.`; };
async function req(method, p, { uid, body, admin } = {}) {
  const q = new URLSearchParams({ ns: NS });
  if (uid) q.set('auth', tok(uid));
  const r = await fetch(`http://${HOST}/${p}.json?${q}`, { method, headers: admin ? { Authorization: 'Bearer owner' } : {}, body: body === undefined ? undefined : JSON.stringify(body) });
  await r.text();
  return r.status;
}
(async () => {
  const rules = fs.readFileSync(path.join(root, 'database.rules.json'), 'utf8');
  const r0 = await fetch(`http://${HOST}/.settings/rules.json?ns=${NS}`, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: rules });
  ok(r0.status === 200, `초안 규칙 올림(에뮬레이터) — ${r0.status}`);
  const now = Date.now();
  await req('PUT', '', { admin: true, body: {
    db_allow: { UA: { n: '이형출', at: 1, apps: { tally: 1 } }, UO: { owner: true, at: 1, apps: { tally: 1, cone: 1, somi: 1 } },
      UC: { at: 1, apps: { cone: 1 }, appExp: { cone: now + 3600e3 }, exp: now + 3600e3 }, UE: { at: 1, apps: { cone: 1 }, appExp: { cone: now - 1000 }, exp: now - 1000 } },
    db_req: { tally: { UX: { app: 'tally', at: 1, st: 'wait', name: '홍길동' }, UOK: { app: 'tally', at: 1, st: 'ok', name: '최장욱' }, UREV: { app: 'tally', at: 1, st: 'revoked', name: '최장욱' } },
      cone: { UEX: { app: 'cone', at: 1, st: 'ok', exp: now - 1000 } } },
    voyages: { X: { a: 1 } }, cone_allow: { somedev00001: { at: 1 } }, tally_allow: { x: 1 },
    admin_guard: { pwHash: 'h' }, haedongpaint: { products: { p1: { barcode: '1' } } },
  } });
  const R = (app, extra = {}) => ({ app, at: Date.now(), st: 'wait', memo: '', ...extra });
  console.log('[1] 토큰 없음');
  ok(await req('GET', 'voyages') === 401 && await req('PUT', 'voyages/Y', { body: { a: 2 } }) === 401 && await req('GET', '') === 401, '토큰 없는 읽기·쓰기·맨 위 통째 읽기 거부');
  ok(await req('GET', 'haedongpaint/products') === 200, '해동페인트는 그대로 열림');
  console.log('[2] 승인된 uid');
  ok(await req('GET', 'voyages', { uid: 'UA' }) === 200 && await req('PUT', 'voyages/Y', { uid: 'UA', body: { a: 2 } }) === 200, '검수앱 승인 uid 읽기·쓰기 허용(만료 없음)');
  ok(await req('GET', 'voyages', { uid: 'UO' }) === 200, '소유자로 묶인 uid 허용');
  ok(await req('GET', 'voyages', { uid: 'UC' }) === 200 && await req('PUT', 'voyages/C1', { uid: 'UC', body: { a: 1 } }) === 200, '콘앱 승인 — 18시간 만료 전 읽기·쓰기 허용');
  ok(await req('GET', 'voyages', { uid: 'UE' }) === 401 && await req('PUT', 'voyages/C2', { uid: 'UE', body: { a: 1 } }) === 401, '콘앱 승인 — 만료 뒤 읽기·쓰기 거부(규칙이 now 와 견줌)');
  ok(await req('PUT', 'db_allow/UB', { uid: 'UA', body: { apps: { tally: 1 } } }) === 401 && await req('PUT', 'db_allow/UA/apps/cone', { uid: 'UA', body: 1 }) === 401, '출입증은 앱이 못 쓴다(승인된 uid 도 · 창구만)');
  ok(await req('GET', 'db_allow/UA', { uid: 'UA' }) === 200 && await req('GET', 'db_allow', { uid: 'UA' }) === 401, '자기 출입증만 읽는다');
  ok(await req('GET', 'admin_guard', { uid: 'UO' }) === 401 && await req('GET', 'db_req', { uid: 'UO' }) === 401, 'admin_guard·요청 목록 통째는 닫힘(소유자는 창구로 본다)');
  console.log('[3] 막힌 uid(UB — 출입증 없음)');
  ok(await req('GET', 'voyages', { uid: 'UB' }) === 401 && await req('PUT', 'voyages/Z', { uid: 'UB', body: { a: 3 } }) === 401, '막힌 uid 읽기·쓰기 거부');
  ok(await req('GET', 'cone_allow', { uid: 'UB' }) === 401 && await req('GET', 'tally_allow', { uid: 'UB' }) === 401, '옛 허락 목록도 막힌 uid 는 못 읽음');
  ok(await req('GET', 'db_req/cone/UB', { uid: 'UB' }) === 200, '아직 없는 자기 요청 칸 읽기');
  ok(await req('PUT', 'db_req/cone/UB', { uid: 'UB', body: R('cone', { dev: 'tt98jeqb7ued', memo: '내일도 씁니다' }) }) === 200, '새 칸 만들기 — 자기 uid 칸 허용');
  ok(await req('PUT', 'db_req/tally/UB', { uid: 'UB', body: R('tally', { name: '박새사람' }) }) === 200, '검수앱 요청서도 자기 uid 칸');
  ok(await req('PUT', 'db_req/cone/UZ', { uid: 'UB', body: R('cone') }) === 401, '새 칸 만들기 — 남의 uid 칸 거부');
  ok(await req('PUT', 'db_req/tally/UX', { uid: 'UB', body: R('tally', { name: '홍길동' }) }) === 401, '남의 칸 덮기 거부');
  ok(await req('GET', 'db_req/tally/UX', { uid: 'UB' }) === 401, '남의 칸 읽기 거부');
  ok(await req('PUT', 'db_req/cone/UB', { uid: 'UB', body: { ...R('cone'), st: 'ok' } }) === 401, '스스로 승인(st:ok) 못 씀');
  ok(await req('PUT', 'db_req/xx/UB', { uid: 'UB', body: R('xx') }) === 401 && await req('PUT', 'db_req/tally/UB', { uid: 'UB', body: R('cone') }) === 401, '앱 자리·칸 안 앱이 tally|cone 이고 같아야');
  ok(await req('PUT', 'db_req/cone/UB', { uid: 'UB', body: R('cone', { memo: 'x'.repeat(201) }) }) === 401, '하고 싶은 말 200자 상한');
  ok(await req('PUT', 'db_req/cone/UB', { uid: 'UB', body: R('cone', { junk: 'x'.repeat(5000) }) }) === 401, '목록 밖 칸(크기 부풀리기) 거부');
  ok(await req('PUT', 'db_req/tally/UB', { uid: 'UB', body: R('tally', { name: 'a!b' }) }) === 401 && await req('PUT', 'db_req/cone/UB', { uid: 'UB', body: R('cone', { dev: 'BAD!' }) }) === 401, '이름·기기 번호 꼴');
  ok(await req('PUT', 'db_req/tally/UOK', { uid: 'UOK', body: R('tally', { name: '최장욱' }) }) === 401, '승인된(만료 없는) 칸은 다시 덮지 못함');
  ok(await req('PUT', 'db_req/cone/UEX', { uid: 'UEX', body: R('cone') }) === 200, '18시간이 지난 콘앱 승인 칸은 새 요청서로 덮을 수 있다');
  ok(await req('PUT', 'db_req/tally/UREV', { uid: 'UREV', body: R('tally', { name: '최장욱' }) }) === 200, '거둔 칸(st revoked)은 새 요청서로 다시 낼 수 있다(02d-8)');
  console.log('[4] 요청 기록 — 자기 uid 아래 고정 칸 다섯(l0~l4)만');
  ok(await req('PUT', 'db_req_log/UB/l0', { uid: 'UB', body: { t: 'req', app: 'cone', at: 5, memo: '' } }) === 200 && await req('PUT', 'db_req_log/UB/l0', { uid: 'UB', body: { t: 'req', app: 'cone', at: 6, memo: '' } }) === 200, '고정 칸에 쓰고 덮어쓰기');
  ok(await req('PUT', 'db_req_log/UB/l5', { uid: 'UB', body: { t: 'req', app: 'cone', at: 5 } }) === 401 && await req('POST', 'db_req_log/UB', { uid: 'UB', body: { t: 'req', app: 'cone', at: 5 } }) === 401, '다섯 칸 밖(l5 · 쌓기 POST) 거부 — 줄 수 상한(02d-4)');
  ok(await req('PUT', 'db_req_log/UZ/l1', { uid: 'UB', body: { t: 'req', app: 'cone', at: 5 } }) === 401, '남의 uid 아래 거부');
  ok(await req('PUT', 'db_req_log/UB/l2', { uid: 'UB', body: { t: 'req', app: 'cone', at: 5, big: 'x' } }) === 401, '목록 밖 칸 거부');
  console.log('[4a] 요청서 at 범위(02e-5)');
  ok(await req('PUT', 'db_req/cone/UAT', { uid: 'UAT', body: { app: 'cone', at: { '.sv': 'timestamp' }, st: 'wait', memo: '' } }) === 200, '서버 시각(.sv timestamp) — 허용');
  ok(await req('PUT', 'db_req/cone/UAT', { uid: 'UAT', body: R('cone', { at: Date.now() - 11 * 60e3 }) }) === 401, '11분 전 at — 거부');
  ok(await req('PUT', 'db_req/cone/UAT', { uid: 'UAT', body: R('cone', { at: Date.now() + 5 * 60e3 }) }) === 401, '5분 뒤 at — 거부');
  ok(await req('PUT', 'db_req/cone/UAT', { uid: 'UAT', body: R('cone', { at: 9e15 }) }) === 401, '먼 앞날 at(목록 맨 위 차지) — 거부');
  console.log('[4b] 창구 질의 색인(서비스 계정)');
  {
    const q1 = await fetch(`http://${HOST}/db_req/tally.json?ns=${NS}&orderBy=%22at%22&limitToLast=200`, { headers: { Authorization: 'Bearer owner' } });
    await q1.text();
    ok(q1.status === 200, `목록 질의(at 최근 200) — ${q1.status}`);
  }
  ok(await req('PATCH', 'haedongpaint/orders', { uid: 'UB', body: { o1: { date: 'x' } } }) === 200, '해동페인트는 막힌 uid 도 그대로');
  console.log('[4] 5.70-03 — 결과 알림 주소 칸 db_req/{앱}/{uid}/tok (A-Z a-z 0-9 : _ - · 20~4096자 · 글)');
  {
    const good = 'fcm:APA91b_Ab-0123456789';
    const put = (app, uid, tokv, who = uid) => req('PUT', `db_req/${app}/${uid}`, { uid: who, body: R(app, app === 'tally' ? { name: '박새사람', tok: tokv } : { tok: tokv }) });
    ok(await put('cone', 'UT', good) === 200 && await put('tally', 'UT', good) === 200, '좋은 주소 통과(콘앱·검수앱)');
    ok(await put('cone', 'UT', 'a'.repeat(20)) === 200 && await put('cone', 'UT', 'a'.repeat(4096)) === 200, '경계 20자·4096자 통과');
    ok(await put('cone', 'UT', 'a'.repeat(19)) === 401 && await put('cone', 'UT', '') === 401, '19자·빈 글 거절');
    ok(await put('cone', 'UT', 'a'.repeat(4097)) === 401, '4097자 거절');
    for (const [c, why] of [[' ', '빈칸'], ['.', '점'], ['/', '빗금'], ['!', '느낌표'], ['가', '한글'], ['\n', '줄바꿈'], ['\\', '역빗금']]) ok(await put('cone', 'UT', good + c) === 401, `이상한 글자(${why}) 거절`);
    ok(await put('cone', 'UT', 1234567890123456789012) === 401 && await put('cone', 'UT', { a: good }) === 401 && await put('cone', 'UT', true) === 401, '글이 아닌 값(숫자·묶음·참거짓) 거절');
    ok(await put('cone', 'UOTHER', good, 'UT') === 401 && await put('tally', 'UX', good, 'UT') === 401, '남의 칸에 주소 쓰기 거절');
    ok(await req('PUT', 'db_req/cone/UOTHER/tok', { uid: 'UT', body: good }) === 401 && await req('GET', 'db_req/cone/UT/tok', { uid: 'UB' }) === 401, '남의 주소 칸 하나만 쓰기·읽기도 거절');
    ok(await req('PUT', 'db_req/cone/UEX2', { uid: 'UEX2', body: R('cone', { tok: good, pushAt: 1 }) }) === 401, '폰은 수집기 표시(pushAt)를 못 쓴다(목록 밖 칸)');
  }
  console.log('[4b] 5.70-03 — 요청서를 먼저 보내고 tok 한 칸만 뒤에 붙인다');
  {
    const good = 'fcm:APA91b_Ab-0123456789';
    const at0 = now - 3600e3;   // 요청서 at 이 오래돼도 tok 한 칸 쓰기는 at 을 다시 쓰지 않는다
    const cell = async (app, u) => { const r = await fetch(`http://${HOST}/db_req/${app}/${u}.json?ns=${NS}`, { headers: { Authorization: 'Bearer owner' } }); return r.json(); };
    const tk = (app, u, who = u, body = good) => req('PUT', `db_req/${app}/${u}/tok`, { uid: who, body });
    for (const app of ['tally', 'cone']) {
      await req('PUT', `db_req/${app}/T_WAIT`, { admin: true, body: { app, at: at0, st: 'wait', memo: '', name: '박새사람' } });
      ok(await tk(app, 'T_WAIT') === 200, `${app} — 자기 칸이 대기면 tok 한 칸 쓰기 200`);
      const c = await cell(app, 'T_WAIT');
      ok(c && c.tok === good && c.at === at0 && c.st === 'wait' && c.name === '박새사람', `${app} — at·다른 칸은 그대로`);
      ok(await tk(app, 'T_NONE') === 401 && await cell(app, 'T_NONE') === null, `${app} — 요청 칸이 없으면 401(칸이 생기지 않는다)`);
      for (const [u, extra, why] of [['T_NO', { st: 'no' }, '거부'], ['T_OK', { st: 'ok' }, '승인'], ['T_OKX', { st: 'ok', exp: now - 1000 }, '만료된 승인'], ['T_REV', { st: 'revoked' }, '거둠']]) {
        await req('PUT', `db_req/${app}/${u}`, { admin: true, body: { app, at: at0, memo: '', ...extra } });
        ok(await tk(app, u) === 401 && !('tok' in (await cell(app, u))), `${app} — ${why} 칸은 401`);
      }
      ok(await tk(app, 'T_WAIT', 'T_OTHER') === 401, `${app} — 남의 대기 칸은 401`);
      ok(await tk(app, 'T_WAIT', 'T_WAIT', 'a'.repeat(19)) === 401 && (await cell(app, 'T_WAIT')).tok === good, `${app} — 대기 칸이어도 꼴이 틀린 주소는 401`);
    }
    await req('PUT', 'db_req/cone/T_HOLD', { admin: true, body: { app: 'cone', at: at0, st: 'wait', memo: '', hold: { at: now } } });
    ok(await tk('cone', 'T_HOLD') === 200, '창구가 표시(hold)를 적어 둔 대기 칸에도 tok 은 붙는다');
  }
  console.log('[4c] 창구 2.3 — 기간 제한 없는 출입증 · who·ext·want 가 있는 요청 칸(전화번호)');
  {
    const good = 'fcm:APA91b_Ab-0123456789', PH = '01098765432', who = { mode: 'term', nm: '박 터미널', ph: PH, tm: 'PCTC', at: now, st: 'wait' }, ext = { st: 'wait', at: now, why: '더 씁니다', until: now + 3600e3 };
    const cell = async (u) => (await fetch(`http://${HOST}/db_req/cone/${u}.json?ns=${NS}`, { headers: { Authorization: 'Bearer owner' } })).json();
    const set = (u, o) => req('PUT', `db_req/cone/${u}`, { admin: true, body: { app: 'cone', at: now - 3600e3, memo: '', name: '박 터미널', who, ext, want: now + 9e6, ...o } });
    await req('PUT', 'db_allow/ULIFE', { admin: true, body: { at: 1, apps: { cone: 1 }, life: { cone: 1 } } });
    ok(await req('GET', 'voyages', { uid: 'ULIFE' }) === 200 && await req('PUT', 'voyages/L1', { uid: 'ULIFE', body: { a: 1 } }) === 200, '기간 제한 없이 연 콘앱(life 칸 · 만료 없음) — 읽기·쓰기 허용');
    ok(await req('PUT', 'db_allow/UE/life', { uid: 'UE', body: { cone: 1 } }) === 401 && await req('PUT', 'db_allow/ULIFE/life/cone', { uid: 'ULIFE', body: 2 }) === 401, '폰은 life 칸을 못 쓴다');
    await set('W_WAIT', { st: 'wait' });
    ok(await req('PUT', 'db_req/cone/W_WAIT/tok', { uid: 'W_WAIT', body: good }) === 200, '기다리는 칸 — 알림 주소(tok) 한 칸 PUT 200');
    const c = await cell('W_WAIT'); ok(c.tok === good && c.who.ph === PH && c.ext.st === 'wait' && c.want === now + 9e6, '  who·ext·want 는 그대로');
    await set('W_LIVE', { st: 'ok', exp: now + 3600e3 }); await set('W_LIFE', { st: 'ok' });
    for (const u of ['W_LIVE', 'W_LIFE']) ok(await req('PUT', `db_req/cone/${u}`, { uid: u, body: R('cone') }) === 401 && await req('PUT', `db_req/cone/${u}/tok`, { uid: u, body: good }) === 401, `열려 있는 칸(${u === 'W_LIFE' ? '기간 제한 없음' : '만료 전'}) — 새 요청·tok 401(지금과 같음)`);
    for (const [u, o, why] of [['W_WAIT', { st: 'wait' }, '기다리는'], ['W_REV', { st: 'revoked' }, '막은'], ['W_NO', { st: 'no' }, '거부한'], ['W_EXP', { st: 'ok', exp: now - 1000 }, '시간이 지난']]) {
      await set(u, o); const s = await req('PUT', `db_req/cone/${u}`, { uid: u, body: R('cone', { dev: 'tt98jeqb7ued' }) }), v = await cell(u);
      ok(s === 200 && v.st === 'wait' && !v.who && !v.ext && !JSON.stringify(v).includes(PH), `${why} 칸 — 폰이 직접 쓰는 새 요청(PUT) 200 · who·ext 와 번호는 사라진다`);
    }
    ok(await req('PUT', 'db_req/cone/W_NEW', { uid: 'W_NEW', body: R('cone', { who }) }) === 401 && await req('PUT', 'db_req/cone/W_NEW', { uid: 'W_NEW', body: R('cone', { ext }) }) === 401 && await req('PUT', 'db_req/cone/W_NEW', { uid: 'W_NEW', body: R('cone', { want: 1 }) }) === 401, '폰은 who·ext·want 를 직접 쓰지 못한다(창구만)');
    const mine = await req('GET', 'db_req/cone/W_LIVE', { uid: 'W_LIVE' }), other = []; for (const u of ['UA', 'UC', 'UO', 'ULIFE', 'UB', undefined]) for (const p of ['db_req/cone/W_LIVE', 'db_req/cone/W_LIVE/who', 'db_req/cone/W_LIVE/who/ph', 'db_req/cone', 'db_req']) other.push(await req('GET', p, { uid: u }));
    ok(mine === 200 && other.every((x) => x === 401), `번호가 든 칸은 자기 폰만 읽는다 — 다른 승인된 폰·소유자 묶음·막힌 폰·증표 없음 모두 401(${other.length}가지)`);
  }
  console.log('[5] 1단계 배포용 rules_indexon_stage1.json — 지금처럼 열림 + at 색인');
  {
    const st1 = fs.readFileSync(path.join(root, 'rules_indexon_stage1.json'), 'utf8');
    const r1 = await fetch(`http://${HOST}/.settings/rules.json?ns=${NS}`, { method: 'PUT', headers: { Authorization: 'Bearer owner' }, body: st1 });
    ok(r1.status === 200, `1단계 규칙 올림(에뮬레이터) — ${r1.status}`);
    ok(await req('GET', 'voyages') === 200 && await req('PUT', 'voyages/S1', { body: { a: 1 } }) === 200 && await req('GET', 'haedongpaint/products') === 200, '토큰 없는 읽기·쓰기 — 지금처럼 열림(1단계는 막지 않음)');
    ok(await req('GET', 'admin_guard') === 401, 'admin_guard 는 지금처럼 닫힘');
    ok(await req('PUT', 'db_req/tally/UB', { body: { x: 1 } }) === 200 && await req('GET', 'db_req') === 200, 'db_req — 지금 $other 와 같이 열림(이름 붙은 칸이 $other 를 안 타도 뜻은 그대로)');
    const q = await fetch(`http://${HOST}/db_req/tally.json?ns=${NS}&orderBy=%22at%22&limitToLast=200`, { headers: { Authorization: 'Bearer owner' } });
    await q.text();
    ok(q.status === 200, `창구 목록 질의(at 색인) — ${q.status}`);
  }
  console.log(`\n${bad ? '⛔' : '✅'} 잠금 규칙 초안 에뮬레이터 시험 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})().catch((e) => { console.error('⛔ 실행 실패', e); process.exit(1); });
