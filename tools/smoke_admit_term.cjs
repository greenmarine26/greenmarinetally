// 창구 2.3 콘앱 사용 기간 연막검사 — 모드 셋(일반 · 이름·연락처 · 터미널 근무자), 기간 제한 없이 열기, 닫히는 때 바꾸기, 폰의 부탁(op ask), 거부, 전화번호가 새지 않는가.
//   가짜 DB·시험 토큰·무작위 시험은 smoke_admit_gate.cjs 의 것을 불러 쓴다(두 벌 만들지 않는다). 이름·번호는 모두 지어낸 것이고 바깥으로 나가지 않는다.
//   실행 — node tools/smoke_admit_term.cjs <repoRoot> [--admit 다른 admit.js]   · [11] 은 앞 판 창구(git show da31aeff)와 견준다. 그 판을 꺼낼 수 없는 얕은 사본이면 그 묶음만 건너뛰고 그렇다고 적는다.
'use strict';
const path = require('path'), Module = require('module');
const said = []; for (const k of ['log', 'warn', 'error', 'info']) { const f = console[k].bind(console); console[k] = (...a) => { if (k === 'log') f(...a); else said.push(a.map(String).join(' ')); }; }   // 창구가 콘솔에 찍은 글([9])
const G = require('./smoke_admit_gate.cjs'), grab = (...a) => { said.push(a.map(String).join(' ')); }; console.error = grab;   // 앞 연막이 끈 console.error 를 다시 받아 적는다
const { A, RULES, ok, part, mk, token, phoneCan, snap, C, R, pass, copy, H, DAY } = G;
const ROOT = path.resolve(process.argv[2] || process.cwd()), MIN = 60e3;
const K = (mo, d, h, mi = 0) => Date.UTC(2026, mo - 1, d, h - 9, mi);   // 한국 시각
const NOW = K(12, 29, 17, 50), OPEN = K(12, 29, 8, 23);
const at = (t) => { G.clk = t; };
const PH = '01098765432', PH2 = '01012349876';
const WHO1 = { mode: 'contact', nm: '홍길동', ph: PH }, WHO2 = { mode: 'term', nm: '박 터미널', ph: '010-9876-5432', tm: 'PCTC' };
const inDb = (w = WHO1, o = {}) => ({ ...w, ph: PH, at: NOW - H, st: 'wait', ...o });
const lifePass = (t = OPEN, o = {}) => ({ at: t, apps: { cone: t }, life: { cone: t }, ...o });
const okCell = (o = {}) => C({ st: 'ok', at: OPEN - H, exp: OPEN + 18 * H, doneAt: OPEN, ...o });
const EXT = { st: 'wait', at: NOW - 10 * MIN, why: '작업이 길어집니다', until: K(12, 30, 6, 30) };
//  저장소 규칙이 다른 칸($other)을 읽게 하는가 — 규칙 글 그대로
const READ = new Function('auth', 'root', 'now', `return ${RULES.$other['.read']};`);
const canRead = (db, uid = 'U') => READ({ uid }, snap(db.tree()), G.clk);
const admit = (m, uid = 'U', app = 'cone') => m.raw({ op: 'admit', app, idToken: token(uid) });
const tree = (m) => JSON.stringify(m.db.tree());
const has = (s) => /010\D{0,3}9876\D{0,3}5432|010\D{0,3}1234\D{0,3}9876/.test(typeof s === 'string' ? s : JSON.stringify(s) || '');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await part('[1] 기간 제한 없이 — 1년 뒤에도 열려 있고 옛 관리앱의 [새 18시간]으로 줄지 않는다', async () => {
    at(NOW); const m = mk({ db_req: { cone: { U: C({ at: NOW - H, who: inDb(WHO2), name: '박 터미널' }) } } });
    let j = await m.act('U', 'life', 'cone', { at: NOW - H, st: 'wait' }); const p = m.db.at('db_allow/U'), q = m.db.at('db_req/cone/U');
    ok(j.code === 200 && p.life.cone === NOW && p.apps.cone === NOW && !p.appExp && !p.exp && q.st === 'ok' && !q.exp && q.who.st === 'ok' && q.who.doneAt === NOW, '기다리는 요청을 기간 제한 없이 — 출입증·요청 칸', [j, p, q]);
    ok(j.row.life === NOW && j.row.exp === 0 && j.row.noExp === false && j.row.passed && j.row.mode === 'term' && j.row.who.ph === PH && j.row.who.tm === 'PCTC', '  답의 줄', j.row);
    const L = m.log('U'); ok(L.length === 1 && L[0].act === 'life' && L[0].life === 1 && !('exp' in L[0]) && L[0].openAt === NOW, '  처리 기록 한 줄(act life · life 1)', L);
    j = await m.act('U', 'life', 'cone', { at: NOW - H, st: 'wait' }); ok(j.code === 200 && m.log('U').length === 1, '  다시 눌러도 잘된 것 · 기록은 하나', j);
    for (const [d, w] of [[0.8, '19시간'], [3, '사흘'], [400, '400일']]) { at(NOW + d * DAY); j = await admit(m); ok(j.admitted === true && j.life === true && j.exp === 0 && canRead(m.db) && (await m.row('U', 'cone')).passed, `${w} 뒤 — 창구도 규칙도 열림`, j); }
    const b0 = tree(m); j = await m.act('U', 'ok', 'cone', { renew: true }); ok(j.code === 409 && /[가-힣]/.test(j.why) && tree(m) === b0, '옛 관리앱의 renew — 409 · 한 글자도 안 바뀐다', j);
    j = await m.ask('U', 'who', { promise: true, who: WHO1 }); const k = await m.ask('U', 'ext', { why: '더', until: G.clk + DAY }), z = await m.ask('U', 'req', { promise: true }); ok([j, k, z].every((x) => x.code === 409) && tree(m) === b0, '기간 제한이 없는 폰의 신청·연장·새 요청은 409', [j, k, z]);
    //  이미 열린 폰을 기간 제한 없이
    at(NOW); const o = mk({ db_req: { cone: { U: okCell({ who: inDb(WHO2), ext: EXT }) } }, db_allow: { U: pass('cone', OPEN, { seen: { cone: OPEN + 5 } }) } }); j = await o.act('U', 'life', 'cone'); const p2 = o.db.at('db_allow/U'), q2 = o.db.at('db_req/cone/U');
    ok(j.code === 200 && p2.life.cone === NOW && !p2.appExp && !p2.exp && p2.apps.cone === OPEN && p2.seen.cone === OPEN + 5 && !q2.exp && q2.ext.st === 'ok' && q2.who.st === 'ok', '열려 있는 폰을 기간 제한 없이 — 연 때는 그대로 · 신청과 연장 요청이 끝난다', [j, p2, q2]);
    ok(o.log('U')[0].was === OPEN + 18 * H && o.log('U')[0].reason === EXT.why && o.log('U')[0].ask === EXT.until, '  기록에 앞의 닫히는 때·폰이 원한 때·사유', o.log('U'));
    //  만료 칸만 없는 콘앱
    const n = mk({ db_req: { cone: { U: C({ st: 'ok' }) } }, db_allow: { U: { at: OPEN, apps: { cone: OPEN } }, OWN: { owner: true, at: 1, apps: { tally: 1, cone: 1, somi: 1 } } } }); j = await admit(n); const r = await n.row('U', 'cone');
    ok(j.admitted && !('life' in j) && r.passed && r.noExp === true && r.life === 0 && r.exp === 0, '만료 칸만 없는 콘앱 — 지금처럼 열리되 noExp 로 가려 준다', [j, r]);
    j = await admit(n, 'OWN'); ok(j.admitted && j.how === 'owner' && !('life' in j), '  소유자 묶음은 기간 제한 없음이 아니다', j);
  });

  await part('[2] 막기 — 창구도 DB 도 막히고 새 요청을 쓸 수 있다', async () => {
    at(NOW); const m = mk({ db_req: { cone: { U: okCell({ exp: null, who: inDb(WHO2, { st: 'ok' }), name: '박 터미널' }) } }, db_allow: { U: lifePass() } });
    let j = await m.act('U', 'revoke', 'cone'), q = m.db.at('db_req/cone/U'); const a = await admit(m);
    ok(j.code === 200 && a.admitted === false && !canRead(m.db) && phoneCan(m.db, 'cone', 'U') && !m.db.at('db_allow/U') && j.row.life === 0 && !j.row.passed, '창구 답·DB 읽기 막힘 · 새 요청을 쓸 수 있음', [j, a, m.db.tree()]);
    ok(q.who.st === 'cut' && !('ph' in q.who) && q.who.nm === '박 터미널' && q.who.doneAt === NOW && j.row.mode === 'general', '  번호는 지우고 이름은 남긴다 · 모드는 일반', q);
    ok((await m.act('U', 'life', 'cone')).code === 409 && (await m.act('U', 'set', 'cone', { until: NOW + H })).code === 409, '  막힌 폰은 기간 제한 없이도 닫히는 때 바꾸기도 409');
    j = await m.ask('U', 'req', { promise: true, keep: true }); ok(j.code === 200 && !m.db.at('db_req/cone/U/who'), '  번호가 지워졌으면 keep 이어도 일반 요청', [j, m.db.at('db_req/cone/U')]);
    j = await m.act('U', 'ok', 'cone'); ok(j.exp === NOW + 18 * H && !m.db.at('db_allow/U/life'), '  다시 승인 — 18시간', j);
    //  검수앱과 콘앱이 한 폰에
    const d = mk({ db_req: { cone: { U: C({ at: NOW - H, who: inDb(WHO2) }) }, tally: { U: R({ st: 'ok' }) } }, db_allow: { U: pass('tally', OPEN) } }); await d.act('U', 'life', 'cone'); ok(canRead(d.db) && !d.db.at('db_allow/U/exp'), '검수앱도 열린 폰 — 전체 만료 없음');
    await d.act('U', 'revoke', 'tally'); ok((await admit(d)).life === true && canRead(d.db) && d.db.at('db_allow/U/life/cone') === NOW, '  검수앱만 막으면 콘앱은 기간 제한 없이 그대로', d.db.tree());
    await d.act('U', 'revoke', 'cone'); ok(!canRead(d.db) && !d.db.at('db_allow/U'), '  콘앱까지 막으면 닫힘');
    const d2 = mk({ db_req: { cone: { U: okCell({ exp: null, who: inDb(WHO2) }) } }, db_allow: { U: lifePass(OPEN, { apps: { cone: OPEN, tally: OPEN } }) } }); await d2.act('U', 'revoke', 'cone'); ok(!d2.db.at('db_allow/U/life') && d2.db.at('db_allow/U/apps/tally') && !(await admit(d2)).admitted && (await admit(d2, 'U', 'tally')).admitted, '  콘앱만 막으면 life 칸도 지워지고 검수앱은 그대로', d2.db.tree());
    //  막기가 끊긴 사이 폰이 이름·연락처를 냄
    const s = mk({ db_req: { cone: { U: okCell() } }, db_allow: { U: pass('cone', OPEN) } }); s.db.fault = (x) => (x === 'DELETE' ? 'fail' : ''); await s.act('U', 'revoke', 'cone'); s.db.fault = null;
    j = await s.ask('U', 'who', { promise: true, who: WHO1 }); const sx = await s.ask('U', 'ext', { why: '더', until: EXT.until }); ok(j.code === 409 && sx.code === 409 && /[가-힣]/.test(j.why) && !has(tree(s)) && !s.db.at('db_req/cone/U/ext'), '막기가 끊긴 사이(요청 칸만 풀림)의 신청·연장은 409 — 번호가 적히지 않는다', [j, sx, s.db.tree()]);
    at(OPEN + 18 * H + MIN); ok(!has(tree(s)) && phoneCan(s.db, 'cone', 'U'), '  그대로 시간이 지나 닫혀도 번호가 없고 새 요청을 쓸 수 있다'); at(NOW);
    for (const st of ['wait', 'no']) { const y = mk({ db_req: { cone: { U: okCell({ st }) } }, db_allow: { U: pass('cone', OPEN) } }), b0 = tree(y); j = await y.ask('U', 'who', { promise: true, who: WHO1 }); ok(j.code === 409 && tree(y) === b0, `  칸이 ${st} 인 열린 폰의 신청도 409`, j); }
    //  막기와 신청·연장이 겹침 — 창구 하나·둘, 어느 차례로 와도, 신청의 쓰기가 늦게 닿아도
    { let good = 0, tot = 0; for (const tw of [false, true]) for (const late of [false, true]) for (const [k, x] of [['who', { promise: true, who: WHO1 }], ['ext', { why: '더', until: EXT.until }]]) for (let d = 0; d < 24; d++) {
      const y = mk({ db_req: { cone: { U: okCell() } }, db_allow: { U: pass('cone', OPEN) } }), v = tw ? mk(null, { db: y.db }) : y, wt = async (z) => { for (let q = 0; q < z; q++) await new Promise((r) => setImmediate(r)); };
      let once = late; y.db.lateMs = 25; y.db.fault = (a, p, body) => (once && a === 'PUT' && /^db_req\//.test(p) && /"wait"/.test(body) ? ((once = false), 'late') : '');
      const [r] = await Promise.all([wt(d).then(() => y.act('U', 'revoke', 'cone')), wt(6).then(() => v.ask('U', k, x))]); await wait(late ? 35 : 0); tot++;
      if (r.code === 200 && !y.db.at('db_allow/U') && !has(tree(y)) && phoneCan(y.db, 'cone', 'U') && !/"wait"/.test(tree(y))) good++; else console.log('    어긋남', tw, late, k, d, JSON.stringify([r.code, y.db.tree()]).slice(0, 400));
    } ok(good === tot, `막기와 신청·연장이 어느 차례로 겹쳐도 번호와 기다리는 것이 남지 않는다(${good}/${tot})`); }
    const w = mk({ db_req: { cone: { O: okCell({ who: inDb(), ext: EXT }) } }, db_allow: { O: { owner: true, at: 1, apps: { tally: 1, cone: 1, somi: 1 } } } }); j = await w.act('O', 'unowner'); q = w.db.at('db_req/cone/O'); ok(j.code === 200 && !has(tree(w)) && q.who.st === 'cut' && q.ext.st === 'no', '소유자 묶음 거두기도 번호를 지우고 연장 요청을 끝낸다', q);
  });

  await part('[3] 시간 연장 — 12월 29일 08:23 에 연 폰이 30일 06:30 까지를 청한다', async () => {
    at(OPEN - H); const m = mk({}); let j = await m.ask('U', 'req', { promise: true, memo: ' 오늘  씁니다 ', dev: 'conedev00001', ver: '3.18', tok: 'fcm:APA91b_Ab-0123456789' }); let q = m.db.at('db_req/cone/U');
    ok(j.code === 200 && j.kind === 'req' && j.at === OPEN - H && j.memo === '오늘 씁니다' && q.st === 'wait' && q.at === OPEN - H && q.app === 'cone' && q.dev === 'conedev00001' && q.ver === '3.18' && q.tok && !q.who, '새 요청(일반) — 창구 시각으로', [j, q]);
    at(OPEN); j = await m.act('U', 'ok', 'cone'); ok(j.exp === K(12, 30, 2, 23), '08:23 에 18시간으로 엶');
    at(NOW); const p0 = copy(m.db.at('db_allow/U')); j = await m.ask('U', 'ext', { why: '야간 작업이 새벽까지 이어집니다', until: K(12, 30, 6, 30) }); q = m.db.at('db_req/cone/U');
    ok(j.code === 200 && j.kind === 'ext' && j.at === NOW && j.why === '야간 작업이 새벽까지 이어집니다' && q.ext.st === 'wait' && q.ext.until === K(12, 30, 6, 30) && q.st === 'ok' && q.exp === K(12, 30, 2, 23) && JSON.stringify(m.db.at('db_allow/U')) === JSON.stringify(p0), '17:50 연장 요청 — 쓰던 시간은 그대로', [j, q]);
    const r = await m.row('U', 'cone'); ok(r.ext.st === 'wait' && r.ext.until === K(12, 30, 6, 30) && r.passed && r.mode === 'general' && r.who === null && r.want === 0, '  목록의 줄에 연장 요청', r);
    at(NOW + 5 * MIN); j = await m.act('U', 'set', 'cone', { until: r.ext.until, extAt: r.ext.at, at: r.at, st: r.st }); q = m.db.at('db_req/cone/U');
    ok(j.code === 200 && j.row.exp === K(12, 30, 6, 30) && q.exp === K(12, 30, 6, 30) && q.ext.st === 'ok' && q.ext.exp === K(12, 30, 6, 30) && m.db.at('db_allow/U/exp') === K(12, 30, 6, 30), '검수사가 엶 — 두 칸 모두 06:30', [j, q]);
    const L = m.log('U').find((x) => x.act === 'set') || {}; ok(L.exp === K(12, 30, 6, 30) && L.was === K(12, 30, 2, 23) && L.ask === K(12, 30, 6, 30) && L.reason === '야간 작업이 새벽까지 이어집니다' && L.openAt === OPEN && !('life' in L), '  기록 — 새로·앞의 닫히는 때, 원한 때, 사유', L);
    at(K(12, 30, 2, 24)); j = await admit(m); ok(j.admitted && j.exp === K(12, 30, 6, 30) && canRead(m.db) && !phoneCan(m.db, 'cone', 'U'), '30일 02:23 을 지나도 열려 있다', j);
    at(K(12, 30, 6, 31)); j = await admit(m); ok(!j.admitted && j.code === 'expired' && !canRead(m.db) && phoneCan(m.db, 'cone', 'U'), '06:30 이 지나면 닫힌다', j);
    const e = await m.raw({ op: 'admit', app: 'cone', idToken: token('U') }); ok(!/18시간/.test(e.why) && /지났습니다/.test(e.why), '  닫힌 글에 «18시간»이 없다', e.why);
    //  답을 기다리다 닫힌 폰
    const mm = () => mk({ db_req: { cone: { U: okCell({ ext: EXT }) } }, db_allow: { U: pass('cone', OPEN) } }); at(K(12, 30, 2, 40)); let s = mm();
    j = await s.act('U', 'set', 'cone', { until: EXT.until }); ok(j.code === 409 && !canRead(s.db), '그새 시간이 지나 닫힘 — extAt 없이는 409', j);
    j = await s.act('U', 'set', 'cone', { until: EXT.until, extAt: EXT.at - 1 }); ok(j.code === 409, '  다른 연장 요청이면 409', j);
    j = await s.act('U', 'set', 'cone', { until: EXT.until, extAt: EXT.at }); ok(j.code === 200 && (await admit(s)).admitted && canRead(s.db) && s.db.at('db_req/cone/U/exp') === EXT.until, '  extAt 을 보내면 다시 열린다', j);
    s = mm(); j = await s.act('U', 'extno', 'cone', { extAt: EXT.at }); ok(j.code === 200 && s.db.at('db_req/cone/U/ext/st') === 'no', '  닫힌 뒤의 연장 거부도 요청이 남지 않게 끝난다', j);
    //  다시 보내면 덮는다
    at(NOW); s = mm(); await s.ask('U', 'ext', { why: '고침', until: EXT.until + H }); ok(s.db.at('db_req/cone/U/ext/why') === '고침' && s.db.at('db_req/cone/U/ext/at') === NOW && (await s.act('U', 'set', 'cone', { until: EXT.until, extAt: EXT.at })).code === 409, '다시 보내면 앞 것을 덮고, 앞 것을 본 처리는 409', s.db.at('db_req/cone/U'));
    //  요청 칸이 없는 열린 폰
    s = mk({ db_allow: { U: pass('cone', OPEN, { d: 'conedev00001' }) } }); const e0 = tree(s); for (const [k, x] of [['ext', { why: '더 씁니다', until: EXT.until }], ['who', { promise: true, who: WHO1 }]]) { j = await s.ask('U', k, x); ok(j.code === 409 && /요청 기록이 없어 보낼 수 없습니다/.test(j.why) && tree(s) === e0 && !s.db.calls.some((c) => c.m !== 'GET'), `요청 칸이 없는 열린 폰의 ${k} — 409 · 칸을 세우지 않는다`, j); }
  });

  await part('[4] 이름·연락처 폰 — 한 달 · 줄이기 · 제한 없음 거두기', async () => {
    at(NOW); const m = mk({}); let j = await m.ask('U', 'req', { promise: true, who: { ...WHO1, nm: '  홍길동 ' }, want: NOW + 30 * DAY }), q = m.db.at('db_req/cone/U');
    ok(j.code === 200 && q.want === NOW + 30 * DAY && q.name === '홍길동' && q.who.nm === '홍길동' && q.who.ph === PH && q.who.mode === 'contact' && q.who.st === 'wait' && !('tm' in q.who) && !('ph' in j), '이름·연락처와 원하는 때', [j, q]);
    const r = await m.row('U', 'cone'); ok(r.mode === 'contact' && r.name === '홍길동' && r.who.ph === PH && r.want === NOW + 30 * DAY, '  목록의 줄', r);
    j = await m.act('U', 'ok', 'cone', { until: NOW + 30 * DAY }); ok(j.code === 200 && j.exp === NOW + 30 * DAY && m.db.at('db_req/cone/U/who/st') === 'ok' && m.log('U')[0].ask === NOW + 30 * DAY && m.log('U')[0].exp === NOW + 30 * DAY, '한 달로 엶', [j, m.log('U')]);
    at(NOW + 29 * DAY); ok((await admit(m)).admitted && canRead(m.db), '29일 뒤 열려 있다'); at(NOW + 30 * DAY + 1); ok(!(await admit(m)).admitted && !canRead(m.db) && phoneCan(m.db, 'cone', 'U'), '그때가 지나면 닫힌다');
    const old = copy(m.db.at('db_req/cone/U/who')); j = await m.ask('U', 'req', { promise: true, keep: true, want: G.clk + 80 * DAY }); ok(j.code === 200 && ['mode', 'nm', 'ph'].every((k) => m.db.at(`db_req/cone/U/who/${k}`) === old[k]) && m.db.at('db_req/cone/U/name') === '홍길동', '  keep — 남아 있는 이름·연락처를 다시 쓴다', [j, m.db.at('db_req/cone/U')]);
    j = await m.ask('U', 'req', { promise: true }); ok(j.code === 200 && !m.db.at('db_req/cone/U/who') && !has(tree(m)), '  keep 도 who 도 없으면 일반 — 번호가 남지 않는다', m.db.at('db_req/cone/U'));
    //  줄이기
    at(NOW); const s = mk({ db_req: { cone: { U: okCell({ who: inDb(WHO1, { st: 'ok' }), exp: NOW + 7 * DAY }) } }, db_allow: { U: pass('cone', OPEN, { appExp: { cone: NOW + 7 * DAY }, exp: NOW + 7 * DAY }) } });
    j = await s.act('U', 'set', 'cone', { until: NOW + 3 * DAY }); ok(j.code === 200 && s.db.at('db_allow/U/exp') === NOW + 3 * DAY && s.db.at('db_req/cone/U/exp') === NOW + 3 * DAY && s.db.at('db_allow/U/apps/cone') === OPEN, '1주일을 3일로 줄인다', s.db.tree());
    j = await s.act('U', 'set', 'cone', { until: NOW + 3 * DAY }); ok(j.code === 200 && s.log('U').length === 1, '  같은 것을 다시 눌러도 기록 하나');
    await s.act('U', 'ok', 'cone', { renew: true }); ok(s.db.at('db_allow/U/exp') === NOW + 3 * DAY, '  18시간보다 많이 남았으면 renew 로 줄지 않는다(지금 그대로)');
    const l = mk({ db_req: { cone: { U: okCell({ exp: null, who: inDb(WHO2, { st: 'ok' }) }) } }, db_allow: { U: lifePass() } }); j = await l.act('U', 'set', 'cone', { until: NOW + 3 * DAY });
    ok(j.code === 200 && j.row.life === 0 && !l.db.at('db_allow/U/life') && l.db.at('db_req/cone/U/exp') === NOW + 3 * DAY, '기간 제한 없음을 3일로', [j, l.db.tree()]); at(NOW + 3 * DAY - 1); const a = await admit(l); at(NOW + 3 * DAY + 1); const b = await admit(l); ok(a.admitted && !('life' in a) && !b.admitted && !canRead(l.db), '  3일 뒤 닫힌다', [a, b]);
    //  열린 폰이 이름·연락처를 냄
    at(NOW); const o = mk({ db_req: { cone: { U: okCell() } }, db_allow: { U: pass('cone', OPEN) } }), p0 = JSON.stringify(o.db.at('db_allow/U')); j = await o.ask('U', 'who', { promise: true, who: WHO2 }); q = o.db.at('db_req/cone/U');
    ok(j.code === 200 && j.kind === 'who' && JSON.stringify(o.db.at('db_allow/U')) === p0 && q.st === 'ok' && q.exp === OPEN + 18 * H && q.who.st === 'wait' && q.who.mode === 'term' && q.name === '박 터미널' && q.at === OPEN - H, '열린 폰의 신청 — 쓰던 시간은 그대로', [j, q]);
    j = await o.act('U', 'set', 'cone', { until: NOW + 7 * DAY }); ok(j.code === 200 && o.db.at('db_req/cone/U/who/st') === 'ok' && j.row.exp === NOW + 7 * DAY, '  1주일로 — 신청이 끝난다', j);
    //  renew 가 연장 요청을 끝낸다
    const n = mk({ db_req: { cone: { U: okCell({ ext: EXT }) } }, db_allow: { U: pass('cone', OPEN) } }); await n.act('U', 'ok', 'cone', { renew: true }); q = n.db.at('db_req/cone/U'); ok(q.ext.st === 'ok' && q.ext.exp === NOW + 18 * H && q.exp === NOW + 18 * H, '옛 관리앱의 [새 18시간] — 기다리던 연장 요청이 끝난다', q);
  });

  await part('[5] 막는 것 — 번호와 한글 까닭 · DB 는 한 글자도 안 바뀐다', async () => {
    at(NOW);
    const T = () => mk({ db_req: { cone: { W: C({ at: NOW - H }), WC: C({ at: NOW - H, who: inDb() }), WT: C({ at: NOW - H, who: inDb(WHO2) }), G: okCell({ ext: EXT }), N: okCell(), CT: okCell({ who: inDb() }), LF: okCell({ exp: null, who: inDb(WHO2, { st: 'ok' }) }), CUT: C({ st: 'revoked' }), NO: C({ st: 'no' }), RE: C({ at: NOW - MIN }), EX: okCell({ at: NOW - 3 * DAY, exp: NOW - DAY }) }, tally: { T: R({ st: 'ok' }), TW: R() } },
      db_allow: { G: pass('cone', OPEN), N: pass('cone', OPEN), CT: pass('cone', OPEN), LF: lifePass(), EX: pass('cone', NOW - DAY - 18 * H), RE: pass('cone', NOW - DAY), T: pass('tally', OPEN), OWN: { owner: true, at: 1, apps: { tally: 1, cone: 1, somi: 1 } }, NX: { at: OPEN, apps: { cone: OPEN } } } });
    const m = T(), b0 = tree(m); let good = 0, tot = 0;
    const see = (name, code, re, j) => { tot++; const c = j.code === code || j.b === code, fine = c && j.ok === false && /[가-힣]/.test(j.why || '') && (!re || re.test(j.why)) && tree(m) === b0 && !has(j); if (fine) good++; else ok(false, `${name} — ${code}`, [j, tree(m) === b0]); };
    const ask = async (name, code, uid, kind, x, re) => { G.clk += MIN; see(`폰 ${name}`, code, re, await m.ask(uid, kind, x)); G.clk = NOW; }, q = { promise: true };
    let u = 0; const nu = () => `N${++u}`;
    for (const [w, x] of [['약속 없음', {}], ['약속이 글자', { promise: 'true' }], ['이름 한 자', { ...q, who: { ...WHO1, nm: '홍' } }], ['이름 21자', { ...q, who: { ...WHO1, nm: '가'.repeat(21) } }], ['이름에 기호', { ...q, who: { ...WHO1, nm: '홍<b>길동' } }], ['이름에 번호', { ...q, who: { ...WHO1, nm: PH } }], ['이름 없음', { ...q, who: { mode: 'contact', ph: PH } }],
      ['번호 짧음', { ...q, who: { ...WHO1, ph: '0109876543' } }], ['번호 김', { ...q, who: { ...WHO1, ph: PH + '1' } }], ['번호 011', { ...q, who: { ...WHO1, ph: '01198765432' } }], ['번호에 글자', { ...q, who: { ...WHO1, ph: '010-9876-54a2' } }], ['번호 없음', { ...q, who: { mode: 'contact', nm: '홍길동' } }], ['터미널 없음', { ...q, who: { ...WHO1, mode: 'term' } }], ['터미널 21자', { ...q, who: { ...WHO2, tm: 'P'.repeat(21) } }], ['터미널에 번호', { ...q, who: { ...WHO2, tm: PH } }],
      ['모드 낯섦', { ...q, who: { ...WHO1, mode: 'boss' } }], ['who 가 글자', { ...q, who: '홍길동' }], ['want 지남', { ...q, want: NOW - H }], ['want 글자', { ...q, want: '내일' }], ['want 3일 넘음', { ...q, want: NOW + 3 * DAY + 12 * MIN }], ['want 92일 넘음', { ...q, who: WHO1, want: NOW + 92 * DAY + 12 * MIN }]]) await ask(`새 요청 ${w}`, 400, nu(), 'req', x);
    await ask('일반이 1주일을 원함', 400, nu(), 'req', { ...q, want: NOW + 7 * DAY }, /이름과 연락처가 없는 폰은 3일까지/);
    await ask('종류 낯섦', 400, nu(), 'zz', q); await ask('종류 없음', 400, nu(), undefined, q);
    await ask('신청에 who 없음', 400, 'N', 'who', q); await ask('신청에 약속 없음', 400, 'N', 'who', { who: WHO1 });
    for (const [w, x] of [['사유 없음', { until: NOW + DAY }], ['사유 빈칸', { why: ' \n ', until: NOW + DAY }], ['사유 201자', { why: '가'.repeat(201), until: NOW + DAY }], ['때 없음', { why: '더' }], ['닫히는 때보다 앞', { why: '더', until: OPEN + 18 * H }], ['3일 넘음', { why: '더', until: NOW + 3 * DAY + 12 * MIN }], ['때가 글자', { why: '더', until: String(NOW + DAY) }]]) await ask(`연장 ${w}`, 400, 'N', 'ext', x);
    await ask('열린 폰의 새 요청', 409, 'G', 'req', q); await ask('닫힌 폰의 신청', 409, 'EX', 'who', { ...q, who: WHO1 }); await ask('처음 폰의 연장', 409, nu(), 'ext', { why: '더', until: NOW + DAY }); await ask('닫힌 폰의 연장', 409, 'EX', 'ext', { why: '더', until: NOW + DAY }); await ask('기간 제한 없는 폰의 연장', 409, 'LF', 'ext', { why: '더', until: NOW + DAY }); await ask('기간 제한 없는 폰의 신청', 409, 'LF', 'who', { ...q, who: WHO1 }); await ask('만료 칸 없는 폰의 연장', 409, 'NX', 'ext', { why: '더', until: NOW + DAY });
    for (const [k, x] of [['req', q], ['who', { ...q, who: WHO1 }], ['ext', { why: '더', until: NOW + DAY }]]) await ask(`소유자 묶음의 ${k}`, 409, 'OWN', k, x);
    for (const app of ['tally', 'somi', undefined]) see(`앱 ${app}의 ask`, 400, null, await m.raw({ op: 'ask', app, kind: 'req', idToken: token('N90'), ...q }));
    see('증표 없는 ask', 401, null, await m.raw({ op: 'ask', app: 'cone', kind: 'req', ...q }));
    const act = async (name, code, uid, a, x, re, app = 'cone') => see(name, code, re, await m.act(uid, a, app, x));
    await act('일반 요청을 1주일로', 400, 'W', 'ok', { until: NOW + 7 * DAY }, /이름과 연락처가 없는 폰은 3일까지/); await act('일반 폰을 1주일로', 400, 'G', 'set', { until: NOW + 7 * DAY }, /이름과 연락처가 없는 폰은 3일까지/);
    await act('이름·연락처 요청을 1년 넘게', 400, 'WC', 'ok', { until: NOW + 366 * DAY + 12 * MIN }, /까지/); await act('터미널 근무자를 1년 넘게', 400, 'LF', 'set', { until: NOW + 366 * DAY + 12 * MIN }, /까지/);
    for (const [w, v] of [['지난 때', NOW - 1], ['지금', NOW], ['글자', '내일'], ['0', 0], ['글자 숫자', String(NOW + H)], ['소수', NOW + 0.5]]) { await act(`until ${w} · ok`, 400, 'W', 'ok', { until: v }); await act(`until ${w} · set`, 400, 'G', 'set', { until: v }); }
    await act('until 없는 set', 400, 'G', 'set', {});
    for (const uid of ['W', 'WC', 'G', 'N', 'CT']) await act(`터미널 근무자가 아닌 ${uid} 를 기간 제한 없이`, 409, uid, 'life', {});
    for (const uid of ['CUT', 'NO', 'EX', 'X0', 'RE', 'W', 'OWN']) await act(`${uid} 의 닫히는 때 바꾸기`, 409, uid, 'set', { until: NOW + H }); await act('새 요청을 낸 폰에 extAt', 409, 'RE', 'set', { until: NOW + H, extAt: EXT.at }); await act('막힌 폰에 extAt', 409, 'CUT', 'set', { until: NOW + H, extAt: EXT.at });
    for (const uid of ['CUT', 'NO', 'EX', 'OWN']) await act(`${uid} 를 기간 제한 없이`, 409, uid, 'life', {}); await act('요청이 없는 폰을 기간 제한 없이', 404, 'X0', 'life', {});
    await act('다른 extAt 의 set', 409, 'G', 'set', { until: NOW + DAY, extAt: EXT.at + 1 }); await act('다른 extAt 거부', 409, 'G', 'extno', { extAt: EXT.at + 1 }); await act('연장 요청 없는 거부', 409, 'N', 'extno', { extAt: EXT.at }); await act('extAt 없는 거부', 400, 'G', 'extno', {});
    await act('다른 whoAt 거부', 409, 'CT', 'whono', { whoAt: 1 }); await act('whoAt 없는 거부', 400, 'CT', 'whono', {}); await act('기다리는 요청의 신청 거부', 409, 'WC', 'whono', { whoAt: NOW - H }); await act('끝난 신청 거부', 409, 'LF', 'whono', { whoAt: NOW - H });
    await act('앱이 본 at 이 다름', 409, 'G', 'set', { until: NOW + H, at: 1, st: 'ok' }); await act('앱이 본 st 가 다름', 409, 'G', 'extno', { extAt: EXT.at, st: 'wait' }); await act('기간 제한 없는 폰의 renew', 409, 'LF', 'ok', { renew: true });
    for (const a of ['life', 'set', 'extno', 'whono']) await act(`검수앱의 ${a}`, 400, 'T', a, { until: NOW + H, extAt: 1, whoAt: 1 }, null, 'tally'); await act('renew 와 set', 400, 'G', 'set', { until: NOW + H, renew: true });
    ok(good === tot, `막는 것 ${tot}가지 — 정해진 번호·한글 까닭·DB 그대로(${good}/${tot})`);
    //  한도 끝과 10분
    const edge = async (uid, a, x) => (await T().act(uid, a, 'cone', x)).code; ok(await edge('W', 'ok', { until: NOW + 3 * DAY + 9 * MIN }) === 200 && await edge('WC', 'ok', { until: NOW + 366 * DAY + 9 * MIN }) === 200 && await edge('G', 'set', { until: NOW + 3 * DAY }) === 200 && (await T().ask('G', 'ext', { why: '더', until: NOW + 3 * DAY + 9 * MIN })).code === 200 && (await T().ask('CT', 'ext', { why: '더', until: NOW + 92 * DAY + 9 * MIN })).code === 200, '한도에 10분은 봐준다');
    //  반복 제한 — admit 과 따로
    const r = mk({}), got = []; for (let i = 0; i < 7; i++) got.push((await r.ask('U', 'req', q)).code); ok(got.join() === '200,200,200,200,200,200,429' && (await admit(r)).ok === true, '1분에 여섯 번 · admit 과 따로 센다', got);
  });

  await part('[6] 거부 — 출입증은 글자까지 같다', async () => {
    at(NOW); const m = mk({ db_req: { cone: { U: okCell({ who: inDb(), ext: EXT, name: '홍길동' }) } }, db_allow: { U: pass('cone', OPEN, { n: '홍길동', seen: { cone: NOW - MIN } }) } }), p0 = JSON.stringify(m.db.at('db_allow/U'));
    let j = await m.act('U', 'extno', 'cone', { extAt: EXT.at }), q = m.db.at('db_req/cone/U'); ok(j.code === 200 && q.ext.st === 'no' && q.ext.doneAt === NOW && q.who.st === 'wait' && q.st === 'ok' && JSON.stringify(m.db.at('db_allow/U')) === p0 && j.row.ext.st === 'no', '연장 거부 — 신청은 그대로 기다린다', [j, q]);
    const L = m.log('U')[0]; ok(L.act === 'extno' && L.ask === EXT.until && L.reason === EXT.why && !('exp' in L), '  기록', L); ok((await m.act('U', 'extno', 'cone', { extAt: EXT.at })).code === 409 && m.log('U').length === 1, '  다시 누르면 409 · 기록 하나');
    j = await m.act('U', 'whono', 'cone', { whoAt: NOW - H }); q = m.db.at('db_req/cone/U'); ok(j.code === 200 && q.who.st === 'no' && !('ph' in q.who) && q.who.nm === '홍길동' && JSON.stringify(m.db.at('db_allow/U')) === p0 && !has(tree(m)) && j.row.mode === 'general' && m.log('U').length === 2, '신청 거부 — 번호를 지운다', [j, q]);
    at(NOW + MIN); j = await admit(m); ok(j.admitted, '  쓰던 폰은 그대로 열려 있다', j);
    at(NOW); const w = mk({ db_req: { cone: { U: C({ at: NOW - H, who: inDb(WHO2) }) } } }); j = await w.act('U', 'no', 'cone'); q = w.db.at('db_req/cone/U'); ok(j.code === 200 && q.st === 'no' && q.who.st === 'no' && q.who.nm === '박 터미널' && !has(tree(w)) && phoneCan(w.db, 'cone', 'U'), '새 요청 거부 — 번호를 지우고 이름은 남긴다', q);
  });

  await part('[7] 남의 칸 · 주인이 아닌 표', async () => {
    at(NOW); const m = mk({ db_req: { cone: { V: okCell(), U: okCell() } }, db_allow: { V: pass('cone', OPEN), U: pass('cone', OPEN) } }), v0 = JSON.stringify([m.db.at('db_req/cone/V'), m.db.at('db_allow/V')]);
    for (const [k, x] of [['ext', { why: '더', until: EXT.until }], ['who', { promise: true, who: WHO1 }]]) await m.ask('U', k, { uid: 'V', ...x }); await m.ask('Z', 'req', { uid: 'V', promise: true });
    ok(JSON.stringify([m.db.at('db_req/cone/V'), m.db.at('db_allow/V')]) === v0 && m.db.at('db_req/cone/U/ext') && m.db.at('db_req/cone/U/who') && m.db.at('db_req/cone/Z/st') === 'wait', '몸통에 남의 uid 를 적어도 자기 칸만 바뀐다', m.db.tree());
    const b0 = tree(m), codes = []; for (const gid of [undefined, '', 'x.y.z', token('U')]) for (const [a, x] of [['ok', {}], ['life', {}], ['set', { until: NOW + H }], ['extno', { extAt: NOW }], ['whono', { whoAt: NOW }], ['revoke', {}]]) codes.push((await m.raw({ op: 'approve', app: 'cone', uid: 'U', act: a, gid, ...x })).code);
    ok(codes.every((c) => c === 403) && tree(m) === b0, '구글 증표가 아닌 gid 로는 아무것도 처리되지 않는다', codes);
  });

  await part('[8] 두 번 누름 · 답을 잃음 · 늦게 닿음 · 누르는 사이 바뀜', async () => {
    const base = () => ({ db_req: { cone: { U: okCell({ who: inDb(WHO2), ext: EXT }) } }, db_allow: { U: pass('cone', OPEN) } }), waitT = () => ({ db_req: { cone: { U: C({ at: NOW - H, who: inDb(WHO2) }) } } }); at(NOW);
    const ACTS = [['life', base, {}], ['life', waitT, {}], ['set', base, { until: EXT.until, extAt: EXT.at }], ['set', base, { until: NOW + H }], ['extno', base, { extAt: EXT.at }], ['whono', base, { whoAt: NOW - H }], ['ok', waitT, { until: NOW + 7 * DAY }]];
    const done = (m, a, x) => { const q = m.db.at('db_req/cone/U'), p = m.db.at('db_allow/U') || {}, e = (p.appExp || {}).cone || 0; return m.log('U').length === 1 && m.log('U')[0].act === a && { life: () => !!p.life && !e && !q.exp, set: () => e === x.until && q.exp === e, ok: () => e === x.until && q.exp === e, extno: () => q.ext.st === 'no', whono: () => q.who.st === 'no' && !('ph' in q.who) }[a](); };
    for (const [a, st, x] of ACTS) {
      const name = `${a}${st === waitT ? '(기다리는 요청)' : ''}${x.extAt && a === 'set' ? '(연장)' : ''}`;
      let m = mk(st()), js = await Promise.all([1, 2, 3].map(() => m.act('U', a, 'cone', x))); ok(js.some((j) => j.code === 200) && js.every((j) => [200, 409].includes(j.code)) && done(m, a, x), `${name} — 동시에 세 번 눌러도 결과와 기록이 하나`, [js.map((j) => j.code), m.db.tree()]);
      m = mk(st()); const two = mk(null, { db: m.db }); js = await Promise.all([m.act('U', a, 'cone', x), two.act('U', a, 'cone', x)]); ok(js.some((j) => j.code === 200) && js.every((j) => [200, 409].includes(j.code)) && done(m, a, x), `  창구가 둘이어도 결과와 기록이 하나`, [js, m.db.tree()]);
      for (const spot of ['db_allow', 'db_req/']) for (const how of ['lost', 'late', 'fail']) { if (spot === 'db_allow' && /no$/.test(a)) continue; m = mk(st()); let once = true; m.db.fault = (y, p) => (once && y !== 'GET' && p.startsWith(spot) ? ((once = false), how) : ''); const j = await m.act('U', a, 'cone', x); await wait(12); ok(!once && j.code === 200 && done(m, a, x), `${name} — ${spot === 'db_allow' ? '출입증' : '요청 칸'} 쓰기 ${how} 여도 그 자리에서 끝난다`, [j, m.db.tree()]); }
      m = mk(st()); m.db.fault = (y, p) => (y !== 'GET' && p.startsWith('db_req/') ? 'fail' : ''); let j = await m.act('U', a, 'cone', x); const n0 = m.log('U').length; m.db.fault = null; const k = await m.act('U', a, 'cone', x); ok(j.code === 503 && /[가-힣]/.test(j.why) && !n0 && k.code === 200 && done(m, a, x), `${name} — 요청 칸을 끝내 못 적으면 503, 다시 누르면 끝난다`, [j, k, m.log('U')]);
      { let good = 0; for (let d = 0; d < 16; d++) { const z = mk(st()), v = mk(null, { db: z.db }), later = async () => { for (let i = 0; i < d; i++) await new Promise((r) => setImmediate(r)); return v.act('U', a, 'cone', x); }; const r2 = await Promise.all([z.act('U', a, 'cone', x), later()]); if (r2.every((y) => [200, 409].includes(y.code)) && done(z, a, x)) good++; else console.log('    어긋남', a, d, JSON.stringify([r2.map((y) => [y.code, y.why]), z.log('U')]).slice(0, 500)); } ok(good === 16, `  두 창구가 어느 차례로 겹쳐도 결과와 기록이 하나(${good}/16)`); }
      for (const spot of ['db_allow', 'db_req/']) { if (spot === 'db_allow' && /no$/.test(a)) continue; if (a === 'ok' && spot === 'db_req/') continue; m = mk(st()); m.db.fault = (y, p) => (y !== 'GET' && p.startsWith(spot) ? 'drop' : ''); j = await m.act('U', a, 'cone', x); ok(j.code === 500 && !m.log('U').length, `${name} — ${spot === 'db_allow' ? '출입증' : '요청 칸'} 쓰기가 됐다는데 되읽으면 그대로면 500`, j); }
      if (!/no$/.test(a)) { m = mk(st()); let w = 0; m.db.fault = (y, p) => { if (!/^db_allow/.test(p)) return ''; if (y !== 'GET') { w = 1; return ''; } return w ? 'lie' : ''; }; j = await m.act('U', a, 'cone', x); ok([500, 409].includes(j.code) && !m.log('U').length, `${name} — 되읽은 출입증이 다르면 잘된 것으로 답하지 않는다`, j); }
    }
    //  기간을 골라 연 승인(ok + until) — 이미 열려 있는 폰
    { const CW = { db_req: { cone: { U: C({ at: NOW - H, who: inDb() }) } } }, U30 = NOW + 30 * DAY;
      let m = mk(CW); m.db.fault = (y, p) => (y !== 'GET' && p.startsWith('db_req/') ? 'fail' : ''); let j = await m.act('U', 'ok', 'cone'); m.db.fault = null; at(NOW + MIN); const half = copy(m.db.tree()), done30 = (z, r) => r.code === 200 && r.exp === U30 && z.db.at('db_allow/U/exp') === U30 && z.db.at('db_req/cone/U/exp') === U30 && z.db.at('db_req/cone/U/who/st') === 'ok' && z.log('U').length === 1 && z.log('U')[0].exp === U30;
      let k = await m.act('U', 'ok', 'cone', { until: U30, at: NOW - H, st: 'wait' }); ok(j.code === 503 && done30(m, k), '끊긴 승인 뒤 30일로 다시 — 30일로 마저 연다', [j, k, m.db.tree()]);
      m = mk(half); k = await m.act('U', 'ok', 'cone', { at: NOW - H, st: 'wait' }); ok(k.code === 200 && k.exp === NOW + 18 * H, '  옛 몸통(until 없음)은 지금처럼 있던 때로 마저 연다', k);
      m = mk(half); k = await Promise.all([1, 2, 3].map(() => m.act('U', 'ok', 'cone', { until: U30 }))); ok(k.every((r) => r.code === 200) && done30(m, k[0]), '  동시에 세 번 — 하나', k);
      for (const spot of ['db_allow', 'db_req/']) for (const how of ['lost', 'late', 'fail']) { m = mk(half); let once = true; m.db.fault = (y, p) => (once && y !== 'GET' && p.startsWith(spot) ? ((once = false), how) : ''); k = await m.act('U', 'ok', 'cone', { until: U30 }); await wait(12); ok(!once && done30(m, k), `  ${spot === 'db_allow' ? '출입증' : '요청 칸'} 쓰기 ${how} 여도 끝난다`, k); }
      m = mk(half); const b1 = tree(m); k = await m.act('U', 'ok', 'cone', { until: NOW + 400 * DAY }); ok(k.code === 400 && tree(m) === b1, '  한도를 넘으면 400', k);
      at(NOW); m = mk(CW); await m.act('U', 'ok', 'cone'); at(NOW + MIN); const b0 = tree(m); k = await m.act('U', 'ok', 'cone', { until: U30, at: NOW - H, st: 'wait' }); ok(k.code === 409 && /그새 바뀌었습니다/.test(k.why) && tree(m) === b0, '이미 18시간으로 연 폰을 옛 목록에서 30일로 — 409 · 그대로', k);
      k = await m.act('U', 'ok', 'cone', { until: NOW + 18 * H, at: NOW - H, st: 'wait' }); const z = await m.act('U', 'ok', 'cone', { at: NOW - H, st: 'wait' }); ok(k.code === 200 && z.code === 200 && z.exp === NOW + 18 * H && tree(m) === b0, '  닫히는 때가 같거나 until 이 없으면 지금처럼 잘된 것', [k, z]);
      m = mk({ db_req: { cone: { U: okCell({ ext: EXT, exp: U30, who: inDb(WHO1, { st: 'ok' }) }) } }, db_allow: { U: pass('cone', OPEN, { appExp: { cone: U30 }, exp: U30 }) } }); const b2 = tree(m); k = await m.act('U', 'ok', 'cone', { until: U30 }); ok(k.code === 200 && tree(m) === b2, '  못 본 연장 요청을 끝내지 않는다', k); at(NOW);
      //  소유자로 묶인 폰의 콘앱 요청 — until 이 있어도 없는 것과 같다
      const OW = () => mk({ db_req: { cone: { O: C({ at: NOW - H }) } }, db_allow: { O: { owner: true, at: 1, apps: { tally: 1, cone: 1, somi: 1 } } } }), o1 = OW(), o2 = OW(); j = await o1.act('O', 'ok', 'cone', { until: U30, at: NOW - H, st: 'wait' }); k = await o2.act('O', 'ok', 'cone', { at: NOW - H, st: 'wait' }); ok(j.code === 200 && JSON.stringify(j) === JSON.stringify(k) && tree(o1) === tree(o2) && o1.db.at('db_req/cone/O/st') === 'ok', '소유자로 묶인 폰의 ok + until — until 없이 온 것과 같다', [j, k]); }
    //  쓰지 못했는데 됐다고 답하지 않는다 — 칸의 at 이 창구보다 앞서 있어도
    for (const how of ['fail', 'timeout', 'drop']) for (const [kind, x] of [['req', { promise: true, who: WHO1 }], ['who', { promise: true, who: WHO1 }], ['ext', { why: '더', until: EXT.until }]]) {
      const m = mk(kind === 'req' ? { db_req: { cone: { U: C({ at: NOW + 50e3 }) } } } : { db_req: { cone: { U: okCell({ at: NOW + 50e3 }) } }, db_allow: { U: pass('cone', OPEN) } }), b0 = tree(m); m.db.fault = (y) => (y !== 'GET' ? how : ''); const j = await m.ask('U', kind, x);
      ok(j.code === (how === 'drop' ? 500 : 503) && tree(m) === b0, `폰의 ${kind} — 칸의 at 이 앞서 있고 쓰기 ${how} 면 ${how === 'drop' ? 500 : 503}`, j); m.db.fault = null; at(NOW + 11e3); const k = await m.ask('U', kind, x); ok(k.code === 200 && /"wait"/.test(JSON.stringify(kind === 'req' ? m.db.at('db_req/cone/U/who') : m.db.at(`db_req/cone/U/${kind}`))), '  다시 보내면 된다', k); at(NOW);
    }
    { const m = mk(base()); let once = true; m.db.fault = (y, p) => { if (once && y !== 'GET') { once = false; m.db.set('db_req/cone/U/who', { ...WHO1, ph: PH2, at: NOW + 5, st: 'wait' }); return 'fail'; } return ''; }; const j = await m.ask('U', 'who', { promise: true, who: WHO1 }); ok(j.code === 409 && m.db.at('db_req/cone/U/who/ph') === PH2, '쓰기가 안 된 사이 더 새 신청이 적혔으면 409 — 옛것으로 덮지 않는다', [j, m.db.at('db_req/cone/U/who')]); }
    //  폰의 부탁
    for (const [kind, st, x, see] of [['req', () => ({}), { promise: true, who: WHO1 }, (q) => q && q.st === 'wait' && q.who.ph === PH], ['who', base, { promise: true, who: { ...WHO1, ph: PH2 } }, (q) => q.who.ph === PH2 && q.st === 'ok'], ['ext', base, { why: '고침', until: EXT.until + H }, (q) => q.ext.why === '고침' && q.ext.st === 'wait']]) {
      for (const how of ['lost', 'late', 'fail']) { const m = mk(st()); let once = true; m.db.fault = (y) => (once && y !== 'GET' ? ((once = false), how) : ''); const j = await m.ask('U', kind, x); await wait(12); ok(j.code === 200 && see(m.db.at('db_req/cone/U')) && !m.log('U').length, `폰의 ${kind} — 쓰기 ${how} 여도 하나로 끝난다`, [j, m.db.tree()]); }
      const m = mk(st()), b0 = tree(m); m.db.fault = (y) => (y !== 'GET' ? 'timeout' : ''); const j = await m.ask('U', kind, x); ok(j.code === 503 && /[가-힣]/.test(j.why) && tree(m) === b0 && !has(j), '  끝내 못 적으면 503 — 됐다고 답하지 않는다', j);
      const g = mk(st()); g.db.fault = (y) => (y !== 'GET' ? 'drop' : ''); ok((await g.ask('U', kind, x)).code === 500, '  됐다는데 되읽으면 없으면 500');
      const h = mk(st(), { budgetMs: 300 }); h.db.fault = () => 'hang'; const s0 = Date.now(), k = await h.ask('U', kind, x); ok(k.code === 503 && Date.now() - s0 < 1500, '  멈추면 제 시간에 503', k);
    }
    //  늦게 닿은 부탁이 그 뒤 처리를 되돌리지 않는다
    { const m = mk(base()); let once = true; m.db.lateMs = 700; m.db.fault = (y, p) => (y !== 'GET' && /^db_req\//.test(p) ? (once ? ((once = false), 'late') : 'fail') : ''); const j = await m.ask('U', 'who', { promise: true, who: { ...WHO1, ph: PH2 } }); m.db.fault = null; const k = await m.act('U', 'revoke', 'cone'); await wait(750); ok(j.code === 503 && k.code === 200 && !has(tree(m)) && !canRead(m.db) && phoneCan(m.db, 'cone', 'U'), '503 으로 끝난 신청이 막은 뒤 늦게 닿아도 번호가 살아나지 않는다', [j, k, m.db.tree()]); }
    { const m = mk(base()), two = mk(null, { db: m.db }); let once = true; m.db.lateMs = 60; m.db.fault = (y, p) => (once && y === 'PUT' && /^db_req\//.test(p) ? ((once = false), 'late') : ''); const a = m.act('U', 'set', 'cone', { until: EXT.until, extAt: EXT.at }); await wait(10); const k = await two.act('U', 'revoke', 'cone'), j = await a; await wait(90); ok(k.code === 200 && !m.db.at('db_allow/U') && phoneCan(m.db, 'cone', 'U') && !has(tree(m)), '연장의 요청 칸 쓰기가 막은 뒤 늦게 닿아도 폰을 막지 않는다', [j, k, m.db.tree()]); }
    { const m = mk({ db_req: { cone: { U: C({ at: NOW - 1000, who: inDb(WHO2) }) } }, db_allow: { U: pass('cone', OPEN) } }), two = mk(null, { db: m.db }); let once = true; m.db.lateMs = 90; m.db.fault = (y, p) => (once && y === 'PUT' && /^db_req\//.test(p) ? ((once = false), 'late') : ''); const a = m.act('U', 'life', 'cone'); await wait(15); const k = await two.act('U', 'revoke', 'cone'), j = await a; await wait(120); ok(!once && k.code === 200 && j.code === 409 && !m.db.at('db_allow/U') && phoneCan(m.db, 'cone', 'U') && m.db.at('db_req/cone/U/st') === 'wait', '기간 제한 없이의 요청 칸 쓰기가 막은 뒤 늦게 닿아도 폰을 막지 않는다 · 새 요청은 남는다', [j, k, m.db.tree()]); }
    { const m = mk({ db_req: { cone: { U: okCell() } }, db_allow: { U: pass('cone', OPEN) } }); let once = true; m.db.fault = (y, p) => { if (once && y === 'PUT' && /^db_req\//.test(p)) { once = false; m.db.set('db_req/cone/U/ext', { ...EXT, at: NOW + 5 }); } return ''; }; const j = await m.act('U', 'set', 'cone', { until: NOW + H }); ok(j.code === 200 && m.db.at('db_req/cone/U/ext/st') === 'wait' && m.db.at('db_req/cone/U/exp') === NOW + H, '처리하는 사이 새로 온 연장 요청은 끝난 것으로 적지 않는다', [j, m.db.tree()]); }
    //  누르는 사이 — 출입증을 쓰기 직전에 다른 일이 끝난다
    const mid = async (st, a, x, change) => { const m = mk(st()); let once = true; m.db.fault = (y, p) => { if (once && y !== 'GET' && (p.startsWith('db_allow') || /no$/.test(a))) { once = false; change(m); } return ''; }; return { m, j: await m.act('U', a, 'cone', x) }; };
    { const { m, j } = await mid(base, 'set', { until: EXT.until, extAt: EXT.at }, (z) => { z.db.set('db_allow/U', null); z.db.set('db_req/cone/U/st', 'revoked'); }); ok(j.code === 409 && !canRead(m.db) && !m.log('U').length, '누르는 사이 막힘 — 409 · 다시 열리지 않는다', [j, m.db.tree()]); }
    { const { m, j } = await mid(base, 'set', { until: EXT.until, extAt: EXT.at }, (z) => { z.db.set('db_allow/U/seen/cone', NOW); z.db.set('db_req/cone/U/ext', { ...EXT, at: NOW, why: '새 요청' }); }); ok(j.code === 409 && m.db.at('db_req/cone/U/ext/st') === 'wait' && m.db.at('db_allow/U/exp') === OPEN + 18 * H, '누르는 사이 연장 요청을 고쳐 보냄 — 409 · 새 연장 요청은 기다린다', [j, m.db.tree()]); }
    { const { m, j } = await mid(base, 'whono', { whoAt: NOW - H }, (z) => z.db.set('db_req/cone/U/who', { ...inDb(WHO2), ph: PH2, at: NOW })); ok(j.code === 409 && m.db.at('db_req/cone/U/who/ph') === PH2 && !m.log('U').length, '누르는 사이 신청을 다시 보냄 — 409 · 새 신청은 남는다', j); }
    { at(OPEN + 18 * H + 1); const m = mk({ db_req: { cone: { U: C({ at: OPEN + 18 * H, who: inDb() }) } }, db_allow: { U: pass('cone', OPEN) } }), j = await m.act('U', 'set', 'cone', { until: G.clk + H, extAt: EXT.at }); ok(j.code === 409 && m.db.at('db_req/cone/U/st') === 'wait' && !canRead(m.db), '시간이 지나 닫히고 새 요청을 낸 폰 — 409 · 새 요청은 기다린다', j); at(NOW); }
    //  신청과 처리가 겹침(같은 창구 · 둘)
    { let good = 0, tot = 0; for (const tw of [false, true]) for (let d = 0; d < 12; d++) for (const [a, x] of [['revoke', {}], ['set', { until: EXT.until }], ['extno', { extAt: EXT.at }]]) { const m = mk(base()), v = tw ? mk(null, { db: m.db }) : m; const later = async (k, f) => { for (let i = 0; i < k; i++) await new Promise((r) => setImmediate(r)); return f(); }; const [j, k] = await Promise.all([later(d, () => m.act('U', a, 'cone', x)), later(6, () => v.ask('U', 'ext', { why: '고침', until: EXT.until + H }))]); const q = m.db.at('db_req/cone/U'), open = !!m.db.at('db_allow/U'); tot++; if ([200, 409].includes(j.code) && [200, 409].includes(k.code) && (a !== 'revoke' || (j.code === 200 ? !open && !has(tree(m)) && phoneCan(m.db, 'cone', 'U') : true)) && (k.code !== 200 || a === 'revoke' || q.ext.why === '고침') && m.log('U').length <= 1) good++; else console.log('    어긋남', tw, d, a, JSON.stringify([j, k, m.db.tree()]).slice(0, 700)); } ok(good === tot, `폰의 연장 요청과 처리가 어느 차례로 겹쳐도 어긋나지 않는다(${good}/${tot})`); }
    at(G.T0); await G.chaos({ term: true });
  });

  await part('[9] 전화번호는 who.ph 와 who.prev.ph 에만', async () => {
    at(NOW); const all = [], start = said.length, FORMS = ['010-9876-5432', '01098765432', '010 9876 5432', '010.9876.5432', '010 - 9876 - 5432', '+82 10-9876-5432', '821098765432', '０１０-９８７６-５４３２', '010)9876-5432', '번호는01098765432입니다',
      '+82 (0)10-9876-5432', '+82(0)10 9876 5432', '0082-10-9876-5432', '0 1 0 9 8 7 6 5 4 3 2', '0-1-0-9-8-7-6-5-4-3-2', '01 0 9876 5432', '0 10 9876 5432', '010\u200b9876\u200b5432', '0\u200b1\u200b0\u200b98765432', '010 -- 9876 -- 5432', '010----9876----5432', '10-9876-5432', '010-98-76-54-32', '010:9876:5432', '010/9876/5432', '(010) 9876-5432', '010 (9876) (5432)', 'tel01098765432', 'TEL:010-9876-5432', 'x010-98765432', '010-9876-5432-1', '010ㅡ9876ㅡ5432', '010ㆍ9876ㆍ5432', '010ー9876ー5432', '010ᆞ9876ᆞ5432', '010ㅣ9876ㅣ5432', '010ㅤ9876ㅤ5432', '0109876 5432', '010 98765432', '+82 010 9876 5432', '+8210-9876-5432', '8210/9876/5432', '0082 (0)10 9876 5432', '01-12 010-9876-5432', '3호기 02 010-9876-5432', '02-010-9876-5432', '031 010 9876 5432', '12/30 010-9876-5432', '12-30 06:30 01098765432', 'TCLU1234567 010 9876 5432', '𝟎𝟏𝟎𝟗𝟖𝟕𝟔𝟓𝟒𝟑𝟐', '031-123-4567', '02-987-6543', '02)123-4567', '(031) 123-4567', '12/30 031-123-4567'];
    const m = mk({}); let j; for (const f of FORMS) { at(G.clk + MIN); j = await m.ask('A', 'req', { promise: true, memo: `전화 ${f} 주세요`, ver: '3.18' }); const s = m.db.at('db_req/cone/A/memo'); const left = s.normalize('NFKC').replace(/TCLU1234567/, '').replace(/\D/g, ''); ok(j.memo === s && /\(번호 가림\)/.test(s) && !/9876|5432|6543|5678|4567|98765/.test(left), `하고 싶은 말의 ${f} 를 가린다`, s); }
    at(NOW); const s = mk({ db_req: { cone: { U: okCell() } }, db_allow: { U: pass('cone', OPEN) } }); j = await s.ask('U', 'ext', { why: `연락 ${FORMS[0]} · TCLU0101234 · 12-30 06:30 까지`, until: EXT.until }); ok(j.why === '연락 (번호 가림) · TCLU0101234 · 12-30 06:30 까지' && s.db.at('db_req/cone/U/ext/why') === j.why, '사유의 번호만 가리고 컨번호와 때는 그대로 둔다', j);
    await s.act('U', 'set', 'cone', { until: EXT.until, extAt: NOW }); ok(!has(tree(s)), '  처리 기록의 사유에도 없다', s.log('U'));
    { const KEEP = ['12/29 08시부터 12/30 06:30까지', '2026-12-30 06:30', '10/30 06:30~10/31 08:00', '3번 선석 12시', 'TCLU1234567', 'TCLU0101234 · 12-30 06:30', 'TCLU0109876543', 'BMOU 010987 6 12-30 06:30', '01/02 08:00~01/03 06:30', '01/02 8:00~01/03', '01-06 08:30~01-07 9:00', '1/10 2000~0600', '01/02 2000~0600', '01-02 2000-0600', '10/30 2000~2200', '0102 0800~0103 0630', '0102 8:00~0103', '2026-12-30 10:10~12-31 08:00', '01:06 10:20 11:30 1:05', '양하 82, 선적 10/30 06:30~10/31', '82, 10/30 06:30~10/31', 'PCSZ 2637E 010', 'SWSP2609S', '010 부두', '40피트 12대 20피트 30대', '20261230 0630',
      '2027.01.12 - 2027.01.13 연장', '2027-01-12, 2027-01-13', '01.12 1800 - 01.13 0630 까지', '01-01 1030, 01-02 0800', '10 2000 2200', '1/10 2000 2200', '01 10-1800-2200', '1/2-1800-2200', '01.02-1000-2200', '8.21 1030-0600', '1.8 2010 01.09 0600까지', '베이 01 11 12 13 14', '010-9876-54321', '010-9876-543', '011-234-5678', '컨 1098765432', '끝번호 0101 2345 6789', '0101, 1234, 5678 세 대'], bad = [];
      for (const f of KEEP) { at(G.clk + MIN); const y = await m.ask('K', 'req', { promise: true, memo: f }); if (y.memo !== f) bad.push([f, y.memo || y.why]); } ok(!bad.length, `번호가 아닌 것 ${KEEP.length}가지는 그대로 둔다`, bad); at(NOW);
      //  날짜 전수 — 1월 한 달 × 나누는 글자 × 네 자리 시각(하나짜리는 1분마다, 범위는 30분마다 × 끝 시각 여섯)
      { const p2 = (v) => String(v).padStart(2, '0'), hm = (z) => p2(Math.floor(z / 60)) + p2(z % 60), wrong = []; let tot = 0; const see = (f) => { tot++; if (A.hideTel(f) !== f) wrong.push(f); };
        for (let d = 1; d <= 31; d++) for (const c of ['.', '-', ' ', '/']) for (const day of [`01${c}${p2(d)}`, `1${c}${d}`, `2027${c}01${c}${p2(d)}`]) for (let z = 0; z < 1440; z++) {
          see(`${day} ${hm(z)}`); see(`${day}${c}${hm(z)}`); if (z % 30) continue;
          for (const to of ['0600', '0630', '1010', '1800', '2000', '2200']) for (const g of [' ', '-', ' - ', '~', ', ']) { see(`${day} ${hm(z)}${g}${to}`); see(`${day}${c}${hm(z)}${g}${to}`); see(`${day} ${hm(z)}${g}01${c}${p2(d % 31 + 1)} ${to}까지`); see(`${day}${g}2027${c}01${c}${p2(d % 31 + 1)} ${to}`); }
        }
        ok(!wrong.length && tot > 1e6, `1월 날짜 ${tot}글 — 하나도 가리지 않는다`, [wrong.length, wrong.slice(0, 6)]); }
      ok(A.hideTel('01-12 010-9876-5432 로 연락') === '01-12 (번호 가림) 로 연락' && A.hideTel('호기 02 010-9876-5432, 010 1234 5678') === '호기 02 (번호 가림), (번호 가림)', '날짜는 남고 번호만 통째로 가린다', A.hideTel('01-12 010-9876-5432 로 연락'));
      const t0 = Date.now(); for (const big of ['0'.repeat(5e6), '010 '.repeat(1.2e6), '8-'.repeat(2e6), '0 1 '.repeat(1e6)]) { at(G.clk + MIN); await m.ask('B', 'req', { promise: true, memo: big, ver: big }); } ok(Date.now() - t0 < 20000, '큰 글도 오래 걸리지 않는다', Date.now() - t0); at(NOW); }
    //  이름 자리의 번호 · 글자가 아닌 값
    { const q = async (x) => { const y = mk({}), r = await y.ask('Q', 'req', { promise: true, ...x }); return [r.code, y.db.at('db_req/cone/Q')]; }, W = (o) => ({ who: { ...WHO2, ...o } });
      for (const nm of ['01 098765432', '0109876 5432', '9876 5432', '홍 98765432']) { const [c, z] = await q(W({ nm })); ok(c === 400 && !z, `이름 «${nm}» — 400`, [c, z]); } ok((await q(W({ nm: '홍길동 1234567' })))[0] === 200, '  숫자 일곱 자까지는 이름');
      for (const tm of ['\u200b', '--', 'ㅤ', '01 098765432', '부두 ０１０９８７６５４３２', '\u202e', ['PCTC'], { a: 1 }, 5]) { const [c, z] = await q(W({ tm })); ok(c === 400 && !z, `터미널 ${JSON.stringify(tm)} — 400`, [c, z]); } ok((await q(W({ tm: '3부두' })))[0] === 200 && (await q(W({ tm: 'PCTC (동)' })))[0] === 200, '  보통 터미널 이름은 받는다');
      for (const o of [['fcm:APA91b_Ab-0123456789'], { a: 1 }, 1234567890, true]) { const [c, z] = await q({ tok: o, dev: Array.isArray(o) ? ['conedev00001'] : o, ver: o }); ok(c === 200 && !('tok' in z) && !('dev' in z) && !('ver' in z), `글자가 아닌 tok·dev·ver(${JSON.stringify(o)})는 적지 않는다`, z); } }
    //  모든 길 · 고장 난 저장소가 칸 내용을 되돌려 줄 때(412 는 실제로 지금 값을 돌려준다)
    const clean = (t) => { const x = copy(t); for (const q of Object.values((x.db_req || {}).cone || {})) if (q.who) { delete q.who.ph; if (q.who.prev) delete q.who.prev.ph; } return x; };
    const seen = [], keep = (mm, name) => { if (has(clean(mm.db.tree()))) seen.push([name, 'DB', mm.db.tree()]); for (const { op, b } of mm.said) { const c = copy(b); if (op === 'reqList') for (const r of c.rows || []) { if (r.who) delete r.who.ph; } if (op === 'approve' && c.row && c.row.who) delete c.row.who.ph; if (has(c)) seen.push([name, op, c]); } mm.said.length = 0; };
    const STEPS = [['ask', 'req', { promise: true, who: WHO2, memo: '010-9876-5432' }], ['act', 'life', {}], ['act', 'set', { until: NOW + DAY }], ['ask', 'who', { promise: true, who: WHO1 }], ['ask', 'ext', { why: PH, until: NOW + 2 * DAY }], ['act', 'extno', { extAt: 0 }], ['act', 'ok', { renew: true }], ['act', 'whono', { whoAt: 0 }], ['ask', 'who', { promise: true, who: WHO1 }], ['act', 'revoke', { why: 'promise' }], ['ask', 'req', { promise: true, who: WHO1, want: NOW + DAY }], ['act', 'no', {}]];
    for (const how of ['', 'echo', 'lost', '412']) {
      const x = mk(how === 'echo' ? { db_req: { cone: { U: okCell({ who: inDb(WHO2), ext: EXT }) } }, db_allow: { U: pass('cone', OPEN) } } : {}); let k = 0; x.db.fault = (y, p, body) => { if (!how || y === 'GET' || /_log/.test(p) || (how !== 'echo' && k++ % 2)) return ''; if (how === '412') { x.db.set(`${p}/hold`, k); return ''; } return how; };
      for (const [w, a, b] of STEPS) { at(G.clk + 11e3); const c = { ...b }, q = x.db.at('db_req/cone/U') || {}; if ('extAt' in c) c.extAt = (q.ext || {}).at || 1; if ('whoAt' in c) c.whoAt = (q.who || {}).at || 1; await (w === 'ask' ? x.ask('U', a, c) : x.act('U', a, 'cone', c)); keep(x, `${how || '보통'} ${a}`); if (['revoke', 'no'].includes(a) && ['', '412', 'lost'].includes(how) && has(tree(x))) seen.push([how, a, '번호가 남음', x.db.tree()]); }
      x.db.fault = null; await x.call('reqList'); await x.call('waitN'); await x.call('past'); await admit(x); keep(x, `${how} 목록`); at(NOW);
    }
    ok(!seen.length, 'who.ph·who.prev.ph 와 주인에게 가는 목록·처리 답 밖에는 0 건 · 거부와 막기 뒤에는 어디에도 0 건', seen.slice(0, 2)); ok(said.length > start && !said.some(has), `창구가 콘솔에 찍은 ${said.length}줄에도 0 건`, said.filter(has).slice(0, 2));
    { const x = mk({ db_req: { cone: { U: okCell({ memo: `제 번호 ${PH}` }) } }, db_allow: { U: pass('cone', OPEN) } }); await x.act('U', 'revoke', 'cone', { why: 'promise' }); ok(!has(x.log('U')) && /번호 가림/.test(x.log('U')[0].memo), '앞 판 폰이 직접 적은 말의 번호도 처리 기록에는 가려 적는다', x.log('U')); }
  });

  await part('[10] waitN — 하나에 하나, 처리하면 준다', async () => {
    at(NOW); const m = mk({ db_req: { cone: { U: okCell(), V: okCell(), EX: okCell({ exp: NOW - 1 }) }, tally: { T: R({ at: NOW - H }) } }, db_allow: { U: pass('cone', OPEN), V: pass('cone', OPEN) } }), n = async () => { const j = await m.call('waitN'); return [j.n, j.oldest]; }, eq = (x, y) => JSON.stringify(x) === JSON.stringify(y);
    ok(eq(await n(), [1, NOW - H]), '검수앱 요청 하나', await n());
    at(NOW + 1); await m.ask('N', 'req', { promise: true, who: WHO1 }); ok((await n())[0] === 2, '이름·연락처가 붙은 새 요청 — 하나'); await m.ask('U', 'who', { promise: true, who: WHO1 }); ok((await n())[0] === 3, '열린 폰의 신청 — 하나'); await m.ask('U', 'ext', { why: '더', until: EXT.until }); await m.ask('U', 'ext', { why: '더더', until: EXT.until }); ok((await n())[0] === 4, '연장 — 두 번 보내도 하나');
    await m.act('T', 'ok', 'tally'); ok(eq(await n(), [3, NOW + 1]), '검수앱 요청을 처리 — 오래된 때는 남은 것들에서', await n()); await m.act('U', 'extno', 'cone', { extAt: NOW + 1 }); ok((await n())[0] === 2, '연장을 거부하면 준다'); await m.act('U', 'whono', 'cone', { whoAt: NOW + 1 }); ok((await n())[0] === 1, '신청을 거부하면 준다'); await m.act('N', 'ok', 'cone', { until: NOW + 7 * DAY }); ok(eq(await n(), [0, 0]), '모두 처리하면 0', await n());
    m.db.calls.length = 0; await m.call('waitN'); ok(m.db.calls.every((c) => /^db_req\//.test(c.p)), '  출입증·접속 기록을 읽지 않는다'); ok(!m.db.specErr.length, '실제 규격이 거절할 읽기·쓰기가 없다', m.db.specErr);
  });

  await part('[12] 기다리는 사이 시간이 지나 닫힌 폰(계약 7절)', async () => {
    const LATE = OPEN + 18 * H + 10 * MIN, W0 = NOW - H;
    const T = (w, o = {}) => () => ({ db_req: { cone: { U: okCell({ who: inDb(w), ...o }) } }, db_allow: { U: pass('cone', OPEN) } });
    const CASES = [['터미널 신청을 life 로', T(WHO2), 'life', { whoAt: W0 }, 0], ['신청·연장을 함께 낸 터미널 근무자를 life 로', T(WHO2, { ext: EXT }), 'life', { whoAt: W0, extAt: EXT.at }, 0], ['연장 요청(extAt)으로 life', T(WHO2, { ext: EXT }), 'life', { extAt: EXT.at }, 0], ['이름·연락처 신청을 1주일로', T(WHO1), 'set', { whoAt: W0, until: LATE + 7 * DAY }, LATE + 7 * DAY]];
    const fin = (m, a, exp) => { const q = m.db.at('db_req/cone/U'), p = m.db.at('db_allow/U') || {}; return canRead(m.db) && !phoneCan(m.db, 'cone', 'U') && ((p.appExp || {}).cone || 0) === exp && (q.exp || 0) === exp && !!(p.life || {}).cone === !exp && p.apps.cone === OPEN && q.st === 'ok' && q.who.st === 'ok' && (!q.ext || q.ext.st === 'ok') && m.log('U').length === 1 && m.log('U')[0].act === a && m.log('U')[0].was === OPEN + 18 * H; };
    const waitN = async (m) => (await m.call('waitN')).n;
    for (const [name, st, a, x, exp] of CASES) {
      at(LATE); let m = mk(st()); const n0 = await waitN(m), r = await m.row('U', 'cone'), shut = !canRead(m.db); let j = await m.act('U', a, 'cone', { ...x, at: r.at, st: r.st });
      ok(shut && !r.passed && n0 === (st().db_req.cone.U.ext ? 2 : 1) && j.code === 200 && j.row.passed && fin(m, a, exp) && await waitN(m) === 0 && (await admit(m)).admitted, `${name} — 닫혀도 수와 목록에 남고, 누르면 열리고 0 이 된다`, [n0, j, m.db.tree()]);
      for (const [w, y] of [['값 없이', { until: x.until }], ...Object.keys(x).filter((k) => k !== 'until').map((k) => [`다른 ${k}`, { ...x, [k]: x[k] + 1 }])]) { m = mk(st()); const b0 = tree(m); j = await m.act('U', a, 'cone', y); ok(j.code === 409 && tree(m) === b0, `  ${w} — 409 · 그대로`, j); }
      //  그 사이 새 요청(이름·연락처를 다시 써도) · 막힘
      m = mk(st()); await m.ask('U', 'req', { promise: true, keep: true }); let b0 = tree(m); const one = await waitN(m); j = await m.act('U', a, 'cone', x); ok(one === 1 && j.code === 409 && tree(m) === b0, '  새 요청을 냈으면 409 · 수는 새 요청 하나', [one, j]);
      at(NOW); m = mk(st()); await m.act('U', 'revoke', 'cone'); at(LATE); b0 = tree(m); const zero = await waitN(m); j = await m.act('U', a, 'cone', x); ok(zero === 0 && j.code === 409 && tree(m) === b0 && !canRead(m.db), '  막혔으면 409 · 수는 0', [zero, j]);
      m = mk(st()); let js = await Promise.all([1, 2, 3].map(() => m.act('U', a, 'cone', x))); ok(js.some((y) => y.code === 200) && js.every((y) => [200, 409].includes(y.code)) && fin(m, a, exp), '  동시에 세 번 눌러도 결과와 기록이 하나', js);
      let good = 0; for (let d = 0; d < 16; d++) { const z = mk(st()), v = mk(null, { db: z.db }); js = await Promise.all([z.act('U', a, 'cone', x), (async () => { for (let i = 0; i < d; i++) await new Promise((f) => setImmediate(f)); return v.act('U', a, 'cone', x); })()]); if (js.every((y) => [200, 409].includes(y.code)) && fin(z, a, exp)) good++; } ok(good === 16, `  창구가 둘이어도 하나(${good}/16)`);
      for (const spot of ['db_allow', 'db_req/']) for (const how of ['lost', 'late', 'fail']) { m = mk(st()); let once = true; m.db.fault = (y, p) => (once && y !== 'GET' && p.startsWith(spot) ? ((once = false), how) : ''); j = await m.act('U', a, 'cone', x); await wait(12); ok(!once && j.code === 200 && fin(m, a, exp), `  ${spot === 'db_allow' ? '출입증' : '요청 칸'} 쓰기 ${how} 여도 그 자리에서 끝난다`, [j, m.db.tree()]); }
      m = mk(st()); m.db.fault = (y, p) => (y !== 'GET' && p.startsWith('db_req/') ? 'fail' : ''); j = await m.act('U', a, 'cone', x); m.db.fault = null; const k = await m.act('U', a, 'cone', x); ok(j.code === 503 && k.code === 200 && m.log('U').length === 1 && await waitN(m) === 0, '  요청 칸을 끝내 못 적으면 503, 같은 단추를 다시 누르면 끝난다', [j, k]);
      m = mk(st()); let once = true; m.db.fault = (y, p) => { if (once && y !== 'GET' && p.startsWith('db_allow')) { once = false; m.db.set('db_allow/U', null); m.db.set('db_req/cone/U', C({ at: LATE, who: inDb(WHO2) })); } return ''; }; j = await m.act('U', a, 'cone', x); ok(j.code === 409 && !m.db.at('db_allow/U') && m.db.at('db_req/cone/U/st') === 'wait', '  누르는 사이 출입증이 거둬지고 새 요청이 와도 409 · 열리지 않는다', [j, m.db.tree()]);
    }
    at(LATE); let m = mk(T(WHO1)()); let j = await m.act('U', 'life', 'cone', { whoAt: W0 }); ok(j.code === 409 && !canRead(m.db), '이름·연락처만 낸 폰은 닫힌 뒤에도 기간 제한 없이 열지 못한다', j);
    j = await m.act('U', 'whono', 'cone', { whoAt: W0 }); ok(j.code === 200 && !has(tree(m)) && await waitN(m) === 0, '  닫힌 뒤의 신청 거부 — 번호가 지워지고 수가 준다', j);
    //  끝난 줄 200건에 밀리지 않는다
    m = mk({ db_req: { cone: { ...Object.fromEntries(Array.from({ length: 230 }, (_, i) => [`E${i}`, C({ st: 'no', at: NOW - i, dev: `manydev${String(i).padStart(5, '0')}` })])), U: okCell({ at: OPEN - 90 * DAY, who: inDb() }) } }, db_allow: { U: pass('cone', OPEN) } }); ok(!!(await m.row('U', 'cone')) && await waitN(m) === 1, '끝난 줄이 많아도 답을 기다리는 닫힌 폰의 줄은 목록에 남는다');
  });

  await part('[13] 이미 받은 이름·연락처 위에 낸 새 신청(계약 8절)', async () => {
    const PH3 = '01022223333', EXP = NOW + 5 * DAY, P = { mode: 'contact', nm: '홍길동', ph: PH, at: NOW - 3 * H, doneAt: NOW - 2 * H }, NEW = { mode: 'term', nm: '박 터미널', ph: PH2, tm: 'PCTC' }, W0 = NOW - H;
    const cell = (who, o = {}) => ({ db_req: { cone: { U: okCell({ name: who.nm, who, exp: EXP, ...o }) } }, db_allow: { U: pass('cone', OPEN, { appExp: { cone: EXP }, exp: EXP }) } });
    const got = () => cell({ ...P, st: 'ok' }), asked = (o) => cell({ ...NEW, at: W0, st: 'wait', prev: P }, o);   // 받아 준 폰 · 그 위에 새 신청을 낸 폰
    const q = (m) => m.db.at('db_req/cone/U') || {}, same = (x, y) => JSON.stringify(Object.entries(x || {}).sort()) === JSON.stringify(Object.entries(y).sort()), num0 = (m, ...ns) => !ns.some((x) => tree(m).includes(x));
    const restored = (m, t = NOW) => same(q(m).who, { ...P, st: 'ok', noAt: t }) && q(m).name === '홍길동' && num0(m, PH2, PH3), p0 = JSON.stringify(got().db_allow.U), waitN = async (m) => (await m.call('waitN')).n, passSame = (m) => JSON.stringify(m.db.at('db_allow/U')) === p0;
    at(NOW); let m = mk(got()), j = await m.ask('U', 'who', { promise: true, who: NEW }); ok(j.code === 200 && same(q(m).who.prev, P) && q(m).who.st === 'wait' && q(m).who.ph === PH2 && q(m).who.mode === 'term' && q(m).name === '박 터미널' && passSame(m) && await waitN(m) === 1, '새 신청 — 받은 이름·연락처를 prev 로 남기고 쓰던 시간은 그대로', [j, q(m)]);
    const r = await m.row('U', 'cone'); ok(r.mode === 'term' && r.who.ph === PH2 && !('prev' in r.who) && !JSON.stringify(m.said).includes(PH), '  목록의 줄에는 prev 가 없다', r);
    at(NOW + MIN); j = await m.ask('U', 'who', { promise: true, who: { ...NEW, ph: PH3 } }); ok(j.code === 200 && same(q(m).who.prev, P) && q(m).who.ph === PH3 && num0(m, PH2), '  다시 내면 앞의 prev 를 그대로 옮긴다', q(m).who);
    j = await m.act('U', 'whono', 'cone', { whoAt: NOW }); ok(j.code === 409 && q(m).who.st === 'wait', '  앞 신청을 본 거부는 409', j);
    at(NOW + 2 * MIN); j = await m.act('U', 'whono', 'cone', { whoAt: NOW + MIN }); ok(j.code === 200 && restored(m, NOW + 2 * MIN) && passSame(m) && j.row.mode === 'contact' && j.row.name === '홍길동' && !('prev' in j.row.who) && m.log('U').length === 1 && m.log('U')[0].act === 'whono' && await waitN(m) === 0, '거부 — 받은 것으로 되돌리고 거부된 번호는 사라진다', [j, q(m)]);
    ok((await admit(m)).admitted && (await m.act('U', 'whono', 'cone', { whoAt: NOW + MIN })).code === 409 && m.log('U').length === 1, '  쓰던 폰은 그대로 열려 있고, 다시 거부하면 409');
    at(NOW + 4 * MIN); j = await m.ask('U', 'ext', { why: '더 씁니다', until: NOW + 93 * DAY }); const k = await m.ask('U', 'ext', { why: '더 씁니다', until: NOW + 91 * DAY }); ok(j.code === 400 && /석 달/.test(j.why) && k.code === 200, '  석 달까지 연장을 청할 수 있다', [j, k]);
    j = await m.act('U', 'life', 'cone'); ok(j.code === 409, '  기간 제한 없이는 열 수 없다(터미널 근무자가 아니다)', j);
    at(NOW + 6 * MIN); await m.ask('U', 'who', { promise: true, who: NEW }); ok(same(q(m).who.prev, P), '  또 신청하면 prev 에 noAt 이 섞이지 않는다', q(m).who);
    //  앞의 것이 없으면 지금 그대로
    at(NOW); m = mk(cell({ ...NEW, at: W0, st: 'wait' })); await m.act('U', 'whono', 'cone', { whoAt: W0 }); ok(q(m).who.st === 'no' && !q(m).who.noAt && num0(m, PH2), '받은 것이 없던 폰의 거부는 지금 그대로 — 번호를 지우고 st no', q(m).who);
    m = mk(cell({ ...P, ph: null, st: 'no' })); await m.ask('U', 'who', { promise: true, who: NEW }); ok(!q(m).who.prev, '  거부된 것 위의 신청에는 prev 가 없다', q(m).who);
    //  받아 줌 · 막기 · 소유자 묶음 거두기 · 요청 거부
    for (const [a, x] of [['life', {}], ['life', { whoAt: W0 }], ['set', { until: NOW + 7 * DAY, whoAt: W0 }], ['ok', { renew: true }]]) { m = mk(a === 'ok' ? cell({ ...NEW, at: W0, st: 'wait', prev: P }, { exp: NOW + H }) : asked()); if (a === 'ok') { m.db.set('db_allow/U/exp', NOW + H); m.db.set('db_allow/U/appExp/cone', NOW + H); } j = await m.act('U', a, 'cone', x); ok(j.code === 200 && q(m).who.st === 'ok' && !q(m).who.prev && q(m).who.ph === PH2 && num0(m, PH) && j.row.mode === 'term', `받아 줌(${a}${x.renew ? ' renew' : x.whoAt ? ' whoAt' : ''}) — 앞의 이름·연락처를 지운다`, [j, q(m)]); }
    m = mk(asked()); j = await m.act('U', 'revoke', 'cone'); ok(j.code === 200 && num0(m, PH, PH2) && q(m).who.st === 'cut' && !q(m).who.prev && phoneCan(m.db, 'cone', 'U'), '막기 — 두 번호 모두 지운다', q(m));
    m = mk({ ...asked(), db_allow: { U: { owner: true, at: 1, apps: { tally: 1, cone: 1, somi: 1 } } } }); j = await m.act('U', 'unowner'); ok(j.code === 200 && num0(m, PH, PH2), '소유자 묶음 거두기도 그렇다', q(m));
    m = mk({ db_req: { cone: { U: C({ at: W0, who: { ...NEW, at: W0, st: 'wait', prev: P } }) } } }); j = await m.act('U', 'no', 'cone'); ok(j.code === 200 && num0(m, PH, PH2), '요청 거부도 그렇다', q(m));
    //  시간이 지나 닫힌 뒤 — 거부 · keep
    at(EXP + MIN); m = mk(asked()); j = await m.act('U', 'whono', 'cone', { whoAt: W0 }); ok(j.code === 200 && restored(m, EXP + MIN), '닫힌 뒤의 거부도 받은 것으로 되돌린다', q(m).who);
    j = await m.ask('U', 'req', { promise: true, keep: true, want: G.clk + 80 * DAY }); ok(j.code === 200 && same(q(m).who, { ...P, st: 'ok' }) && q(m).name === '홍길동', '  keep — 받은 who 만 옮긴다(noAt 없음)', q(m));
    m = mk(asked()); j = await m.ask('U', 'req', { promise: true, keep: true }); ok(j.code === 200 && !q(m).who.prev && q(m).who.ph === PH2 && num0(m, PH), '  답을 못 받은 신청의 keep — 그 신청만 옮기고 앞의 것은 두지 않는다', q(m)); at(NOW);
    //  겹침 — 거부 · 신청 다시 냄 · 막기는 창구 하나와 둘, 거부와 받아 줌은 창구 하나(둘이면 주인이 두 단추를 같은 때 눌러야 난다 — 보고에 적음)
    const later = async (z, f) => { for (let i = 0; i < z; i++) await new Promise((s) => setImmediate(s)); return f(); }, AGAIN = { promise: true, who: { ...NEW, ph: PH3 } };
    const PAIR = { '신청 다시 냄': [(v) => v.ask('U', 'who', AGAIN), (z, a, b) => num0(z, PH2) && (b.code === 200 ? q(z).who.st === 'wait' && q(z).who.ph === PH3 && same(q(z).who.prev, P) : restored(z)) && z.log('U').length === (a.code === 200 ? 1 : 0) && passSame(z)],
      막기: [(v) => v.act('U', 'revoke', 'cone'), (z, a, b) => b.code === 200 && num0(z, PH, PH2) && !z.db.at('db_allow/U') && phoneCan(z.db, 'cone', 'U') && z.log('U').filter((l) => l.act === 'whono').length === (a.code === 200 ? 1 : 0)],
      '기간 제한 없이': [(v) => v.act('U', 'life', 'cone', { whoAt: W0 }), (z, a, b) => (a.code === 200) !== (b.code === 200) && z.log('U').length === 1 && (b.code === 200 ? !!z.db.at('db_allow/U/life') && q(z).who.mode === 'term' && !q(z).who.prev && num0(z, PH) : restored(z) && passSame(z))],
      '또 거부': [(v) => v.act('U', 'whono', 'cone', { whoAt: W0 }), (z, a, b) => (a.code === 200) !== (b.code === 200) && restored(z) && z.log('U').length === 1 && passSame(z)] };
    for (const [name, [go, fine]] of Object.entries(PAIR)) { let good = 0, tot = 0; for (const tw of name === '기간 제한 없이' ? [false] : [false, true]) for (const lag of [0, 3, 8]) for (let d = 0; d < 16; d++) { const z = mk(asked()), v = tw ? mk(null, { db: z.db }) : z, [a, b] = await Promise.all([later(d, () => z.act('U', 'whono', 'cone', { whoAt: W0 })), later(lag, () => go(v))]); tot++; if ([a, b].every((y) => [200, 409].includes(y.code)) && fine(z, a, b)) good++; else console.log('    어긋남', name, tw, lag, d, JSON.stringify([a.code, a.why, b.code, b.why, z.log('U').map((l) => l.act), q(z)]).slice(0, 700)); } ok(good === tot, `거부 · ${name} — 어느 차례로 겹쳐도 결과가 하나(${good}/${tot})`); }
    //  답을 잃음 · 늦게 닿음 · 실패 · 되읽기 불일치
    for (const how of ['lost', 'late', 'fail']) { m = mk(asked()); let once = true; m.db.fault = (y, p) => (once && y !== 'GET' && p.startsWith('db_req/') ? ((once = false), how) : ''); j = await m.act('U', 'whono', 'cone', { whoAt: W0 }); await wait(15); ok(!once && j.code === 200 && restored(m) && m.log('U').length === 1 && passSame(m), `거부의 쓰기 ${how} 여도 그 자리에서 끝나고 기록 하나`, [j, q(m)]);
      m = mk(got()); once = true; m.db.fault = (y) => (once && y !== 'GET' ? ((once = false), how) : ''); j = await m.ask('U', 'who', { promise: true, who: NEW }); await wait(15); ok(!once && j.code === 200 && same(q(m).who.prev, P) && q(m).who.ph === PH2, `  새 신청의 쓰기 ${how} 여도 prev 는 받은 것 그대로`, q(m)); }
    m = mk(asked()); m.db.fault = (y, p) => (y !== 'GET' && p.startsWith('db_req/') ? 'drop' : ''); j = await m.act('U', 'whono', 'cone', { whoAt: W0 }); ok(j.code === 500 && !m.log('U').length, '  됐다는데 되읽으면 그대로면 500', j);
    m = mk(asked()); m.db.fault = (y) => (y !== 'GET' ? 'fail' : ''); j = await m.act('U', 'whono', 'cone', { whoAt: W0 }); m.db.fault = null; const k2 = await m.act('U', 'whono', 'cone', { whoAt: W0 }); ok(j.code === 503 && k2.code === 200 && restored(m) && m.log('U').length === 1, '  끝내 못 적으면 503, 다시 누르면 끝난다', [j, k2]);
    for (const [name, act, fine] of [['거부', (z) => z.act('U', 'whono', 'cone', { whoAt: W0 }), (z) => restored(z)], ['막기', (z) => z.act('U', 'revoke', 'cone'), (z) => num0(z, PH, PH2, PH3) && !z.db.at('db_allow/U') && phoneCan(z.db, 'cone', 'U')]]) { m = mk(asked()); let n0 = 0; m.db.lateMs = 700; m.db.fault = (y, p) => (y !== 'GET' && /^db_req\//.test(p) ? (n0++ ? 'fail' : 'late') : ''); j = await m.ask('U', 'who', AGAIN); m.db.fault = null; const y = await act(m); await wait(750); ok(j.code === 503 && y.code === 200 && fine(m), `503 으로 끝난 새 신청이 ${name} 뒤 늦게 닿아도 번호가 살아나지 않는다`, [j, y, q(m)]); }
  });

  await part('[11] 보통 폰은 앞 판 창구와 글자까지 같다', async () => {
    let src = ''; try { src = require('child_process').execFileSync('git', ['show', 'da31aeff:server/claude-proxy/admit.js'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { console.log('  — 앞 판(da31aeff)을 꺼낼 수 없는 사본이라 이 묶음을 건너뜀'); return; }
    const mod = new Module('/old/admit.js'); mod.paths = module.paths; mod._compile(src, '/old/admit.js'); const OLD = mod.exports;
    const NEWROW = ['mode', 'life', 'noExp', 'who', 'ext', 'want', 'msg', 'alarm'], NEWLOG = ['exp', 'was', 'ask', 'reason', 'life'];
    const strip = (v) => { const x = copy(v); for (const r of [...(x.rows || []), ...(x.row ? [x.row] : [])]) if (r.app === 'cone') NEWROW.forEach((k) => delete r[k]); for (const mo of x.months || []) for (const r of mo.rows) if (r.app === 'cone') NEWLOG.forEach((k) => delete r[k]); if (x.code === 'expired') delete x.why; return JSON.stringify(x); };
    const bare = (t) => { const x = copy(t); for (const l of Object.values(x.db_req_log || {})) for (const r of Object.values(l)) if (r.app === 'cone') NEWLOG.forEach((k) => delete r[k]); return JSON.stringify(x); };
    const S = { db_req: { tally: { TW: R({ at: NOW - H }), TN: R({ at: NOW - H, dev: 'tallydev0002' }), TO: R({ st: 'ok', at: OPEN, memo: `번호 ${PH}` }), B: R({ st: 'ok', at: OPEN }) }, cone: { CW: C({ at: NOW - H }), CN: C({ at: NOW - H }), CO: okCell(), CE: okCell({ exp: NOW - 1 }), CR: C({ st: 'revoked' }), NX: C({ st: 'ok' }), B: okCell(), OW2: C({ at: NOW - H }), CL: okCell({ exp: NOW + 5 * DAY }) } },
      db_allow: { TO: pass('tally', OPEN), CO: pass('cone', OPEN), CE: pass('cone', NOW - 19 * H), NX: { at: OPEN, apps: { cone: OPEN } }, CL: pass('cone', OPEN, { appExp: { cone: NOW + 5 * DAY }, exp: NOW + 5 * DAY }), B: { at: OPEN, apps: { tally: OPEN, cone: OPEN }, appExp: { cone: OPEN + 18 * H } }, OWN: { owner: true, at: 1, apps: { tally: 1, cone: 1, somi: 1 } }, OW2: { owner: true, at: 1, apps: { tally: 1 } } }, access_log: { [A.kstDay(NOW)]: { a: { t: 'usage', k: 'tally', d: 'tallydev0001', n: '이형출', at: NOW - H } } } };
    const BODY = []; for (const uid of ['TW', 'TN', 'TO', 'B', 'CW', 'CN', 'CO', 'CE', 'CR', 'NX', 'CL', 'OWN', 'OW2', 'ZZ']) for (const app of ['tally', 'cone']) { for (const act of ['ok', 'no', 'revoke', 'zz']) BODY.push([{ op: 'approve', app, uid, act }]); BODY.push([{ op: 'approve', app, uid, act: 'ok', renew: true }], [{ op: 'approve', app, uid, act: 'revoke', why: 'promise' }, { op: 'approve', app, uid, act: 'revoke' }], [{ op: 'approve', app, uid, act: 'ok', at: NOW - H, st: 'wait' }, { op: 'approve', app, uid, act: 'ok', renew: true }, { op: 'approve', app, uid, act: 'revoke' }], [{ op: 'admit', app, uid }], [{ op: 'approve', app, uid, act: 'unowner' }]); } for (const op of ['reqList', 'waitN', 'past', 'zz']) BODY.push([{ op }]); BODY.push([{ op: 'admit', app: 'somi', uid: 'OWN' }], [{ op: 'admit', app: 'somi', uid: 'CO' }], [{ op: 'admit', app: 'zz', uid: 'CO' }]);
    let good = 0, tallySame = 0, tallyTot = 0; const bad = []; for (const seq of BODY) { at(NOW); const a = mk(S, { A: OLD }), b = mk(S), ra = [], rb = []; for (const x of [...seq, { op: 'reqList' }, { op: 'past' }, { op: 'waitN' }]) { G.clk += 7; const { uid, ...rest } = x, body = x.op === 'admit' ? { ...rest, idToken: token(uid) } : { ...x, gid: token('GOWN', true) }; ra.push(await a.raw(body)); rb.push(await b.raw(body)); if (x.app === 'tally') { tallyTot++; if (JSON.stringify(ra.at(-1)) === JSON.stringify(rb.at(-1))) tallySame++; } if (x.op === 'reqList') { const T = (r) => JSON.stringify((r.at(-1).rows || []).filter((y) => y.app === 'tally')); tallyTot++; if (T(ra) === T(rb)) tallySame++; } }
      if (ra.map(strip).join('\n') === rb.map(strip).join('\n') && bare(a.db.tree()) === bare(b.db.tree())) good++; else bad.push([seq, ra.map(strip).find((v, i) => v !== strip(rb[i])), rb.map(strip).find((v, i) => v !== strip(ra[i]))]); }
    ok(good === BODY.length, `옛 몸통 ${BODY.length}묶음 — 답과 DB 나무가 같다(콘앱 줄의 새 칸 · 콘앱 처리 기록의 새 칸 · 닫힌 글만 다름)`, bad.slice(0, 2)); ok(tallySame === tallyTot, `  검수앱의 답과 줄은 하나도 안 다르다(${tallySame}/${tallyTot})`); at(NOW);
    //  2.2 로 되돌린 때 — 이미 열린 폰은 닫히지 않는다
    const back = mk({ db_req: { cone: { L: okCell({ exp: null }), M: okCell({ exp: NOW + 30 * DAY }) } }, db_allow: { L: lifePass(), M: pass('cone', OPEN, { appExp: { cone: NOW + 30 * DAY }, exp: NOW + 30 * DAY }) } }, { A: OLD }); at(NOW + 20 * DAY); ok((await admit(back, 'L')).admitted && (await admit(back, 'M')).admitted, '창구를 2.2 로 되돌려도 기간 제한 없는 폰과 늘린 폰은 열려 있다'); at(NOW);
  });

  const { n, bad } = G.score; console.log(`\n${bad ? '⛔' : '✅'} 창구 콘앱 사용 기간 연막검사 ${n - bad}/${n}`);
  process.exit(bad ? 1 : 0);
})();
