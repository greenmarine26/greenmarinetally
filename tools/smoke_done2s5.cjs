// «끝난 배» 연막검사 — 검수에서 돌려보낸 일곱(2026-12-26): 마감 줄의 서류 · 색인 전 줄 · 마감 줄 대수 · 죽은 뒤 · 되돌리기 글과 끊긴 답 · 조사 · 로그아웃.
const fs = require('fs');
const path = require('path');
module.exports = async (h) => {
  const { ok, open, settle, q, qa, click, btn, tab, draw, writes, text, tick, DB, VOY, voyage, NOW, CHIEF, oldCode, newCode, brokenCode, spyCode, ROOT } = h;
  const KEY = 'ATPR_2650E';
  const files = async (s) => { const out = []; for (const f of s.files) out.push([f.name, (await text(s, f)).toString('base64')]); return JSON.stringify(out); };
  const msg = (s) => (q(s, '[data-done-restore-msg]') || q(s, '[data-done-result]') || {}).textContent || '';
  const openRow = async (s, v = {}, key = KEY) => { await draw(s, CHIEF, v); await tab(s, 'progress'); await click(s, q(s, `[data-done-open="${key}"]`)); };
  const goRestore = async (s) => { await click(s, q(s, '[data-done-restore]')); await click(s, q(s, '[data-done-restore-next]')); await click(s, q(s, '[data-done-restore-go]')); for (let i = 0; i < 30; i++) await tick(10); await settle(s); };

  console.log('■ 마감 줄에서 서류 · 터미널 실적 · 일정');
  {
    const v = () => { const a = voyage({ planDate: '2026/12/23 08:00 ~ 2026/12/23 20:00' }); a.discharge.termWork = { XXXU0000099: { at: NOW - 100000, equip: 'GC101' } }; return { ATPR_2657E: a }; };
    const out = [];
    for (const [code, on] of [[oldCode, false], [newCode, true]]) {
      const s = open(code, { on }); await draw(s, CHIEF, v()); await tab(s, 'progress');
      if (on) await click(s, q(s, '[data-done-papers="ATPR_2657E"]'));
      const box = on ? q(s, '[data-done-closing-detail="ATPR_2657E"]') : q(s, '[data-chief-pane="progress"]');
      const t = (box || {}).textContent || '';
      const names = ['실선적 EDI', '실선적 ASC', '수정 엑셀', '엑셀→EDI'];
      const b = [...((box || s.W.document.createElement('div')).querySelectorAll('button'))];
      const edi = b.find((x) => x.textContent === '실선적 EDI');
      if (edi) await click(s, edi);
      for (let i = 0; i < 100 && !s.files.length; i++) await tick(10);
      out.push({ has: names.every((n) => b.some((x) => x.textContent === n)), term: /터미널 실적 반영 1/.test(t), sched: /12\/23|12-23|08:00/.test(t), save: b.filter((x) => /완료 저장/.test(x.textContent)).length, f: await files(s) });
    }
    ok(out[1].has && out[1].term && out[1].sched, '마감 줄을 펼치면 서류 넷 · 터미널 실적 반영 · 일정', JSON.stringify({ ...out[1], f: '' }));
    ok(out[0].f !== '[]' && out[0].f === out[1].f, '마감 줄의 실선적 EDI 파일이 앞 판과 같다');
    ok(out[1].save === 0, '펼친 안에는 [완료 저장]을 또 두지 않는다');
  }
  console.log('■ 마감 줄의 셈은 줄에 넣을 항차만 · 자료가 바뀔 때만');
  {
    const busy = voyage({ dischargeDone: false, loadingDone: false }); busy.discharge.completed = {}; busy.loading.completed = {};
    const v = { ATPR_2657E: voyage(), BUSY_1E: busy };
    const s = open(spyCode, { on: true }); await draw(s, CHIEF, v); await tab(s, 'progress');
    const n = () => (s.W.__counted || []).length;
    const first = n(), who = [...new Set(s.W.__counted || [])].join();
    const el = q(s, '[data-done-search]');
    for (const t of ['A', 'AT', 'ATP', 'ATPR', '']) { Object.getOwnPropertyDescriptor(s.W.HTMLInputElement.prototype, 'value').set.call(el, t); el.dispatchEvent(new s.W.Event('input', { bubbles: true })); await settle(s); }
    ok(first === 1 && who === 'ATPR_2657E' && n() === first, '줄에 넣을 항차만 한 번 세고, 찾기 글자를 쳐도 다시 세지 않는다', `${first} → ${n()} ${who}`);
    const next = JSON.parse(JSON.stringify(v)); next.ATPR_2657E.discharge.ediContainers.ZZZU0000001 = { cn: 'ZZZU0000001', pod: 'KRPTK', pol: 'CNDLC', iso: '22G1', fe: 'F', bay: '02', row: '02', tier: '82' }; next.ATPR_2657E.discharge.completed.ZZZU0000001 = { at: NOW - 600000, by: '가' };
    await draw(s, CHIEF, next);
    ok(n() > first && /양하 4(?!\d)/.test(q(s, '[data-done-closing="ATPR_2657E"]').textContent), '자료가 바뀌면 다시 센다', `${first} → ${n()} ${(q(s, '[data-done-closing="ATPR_2657E"]') || {}).textContent}`);
  }
  console.log('■ 되살린 배의 보관본 서류');
  {
    const lv = { [KEY]: voyage({ restoredAt: NOW - 1000 }) };
    const s = open(newCode, { on: true }); await openRow(s, lv);
    const t = (q(s, `[data-done-detail="${KEY}"]`) || {}).textContent || '';
    const a = t.indexOf('지금 작업 중인 항차가 있습니다. 이 서류는 보관본입니다.');
    ok(a >= 0 && a < t.indexOf('실선적 EDI'), '열린 항차면 서류 위에 보관본이라고 적는다', t.slice(0, 120));
  }
  console.log('■ 색인 전 줄 — 색인을 못 읽어도 [마감텔리]가 없다');
  {
    const db = DB(); db.tally_pending = {}; db.ships = { X: { voyages: { ATPR_2501E: { discharge_ptk: 1, loading_ptk: 1, completed_at: Date.parse('2026-07-10T12:00:00+09:00'), vsl: 'ATPR' } } } };
    for (const mode of ['fail', 'wait']) {
      const s = open(newCode, { on: true, db });
      s.W.__hook = (n, p) => (n === 'get' && /^tally_pending/.test(p) ? (mode === 'fail' ? Promise.reject(new Error('x')) : new Promise(() => {})) : null);
      await draw(s, CHIEF, {}); await tab(s, 'progress');
      const el = q(s, '[data-done-search]'); Object.getOwnPropertyDescriptor(s.W.HTMLInputElement.prototype, 'value').set.call(el, '2501'); el.dispatchEvent(new s.W.Event('input', { bubbles: true })); await settle(s);
      ok(!!q(s, '[data-done-row="ATPR_2501E"]') && !q(s, '[data-done-make="ATPR_2501E"]') && (mode !== 'fail' || !!q(s, '[data-done-pendfail]')), `색인 ${mode === 'fail' ? '읽기 실패' : '읽는 중'} — 7월 줄에 단추가 없다`);
    }
  }
  console.log('■ 마감 줄의 대수');
  {
    const f = h.VOYDIR && path.join(h.VOYDIR, 'OBWH_2821E.json');
    if (f && fs.existsSync(f)) {
      const one = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(f, 'utf8'))).filter(([k]) => !k.startsWith('_')));
      delete one.info.restoredAt;
      const s = open(newCode, { on: true }); await draw(s, CHIEF, { OBWH_2821E: one }); await tab(s, 'progress');
      const t = (q(s, '[data-done-closing="OBWH_2821E"]') || {}).textContent || '';
      ok(/선적 260(?!\d)/.test(t), 'OBWH 2821E 선적 260 — 앞 판의 진행 줄·마감텔리와 같은 수', t.slice(0, 120));
    } else console.log('  (보관본 없음 — OBWH 2821E 건너뜀)');
  }
  console.log('■ 새 화면이 멈춘 뒤');
  {
    const k = open(brokenCode, { on: true }), o = open(oldCode, {});
    for (const s of [k, o]) { await draw(s, CHIEF); await tab(s, 'progress'); }
    k.W.__healed = true;   // 한 번만 죽는다 — 탭을 갔다 와도 반만 새 화면이 되면 안 된다
    await tab(k, 'manage'); await tab(k, 'progress');
    const label = q(k, '[data-chief-tab="progress"]').textContent;
    const pane = async (s) => { for (const b of qa(s, '[data-fold] > button[aria-expanded="false"]')) await click(s, b); return (q(s, '[data-chief-pane="progress"]') || {}).innerHTML || ''; };
    const a = await pane(k), b = await pane(o);
    ok(/진행·마감/.test(label) && !!q(k, '[data-done2-failed]') && !q(k, '[data-done2]') && a === b && /작업 보고/.test(a), '탭을 갔다 와도 탭 글·진행 판이 앞 판 그대로(작업 보고 포함)', label + ' ' + a.length + '/' + b.length);
    await tab(k, 'manage');
    ok(!q(k, '[data-done-cleanup]'), '[도구]에 새 화면의 묶음이 남지 않는다');
  }
  console.log('■ 되돌리기 — 둘째 물음과 끊긴 답');
  {
    const db = () => { const d = DB(); d.archive[KEY] = { ...voyage(), _archivedAt: NOW - 86400000 }; return d; };
    const s = open(newCode, { on: true, db: db() }); await openRow(s);
    await click(s, q(s, '[data-done-restore]')); await click(s, q(s, '[data-done-restore-next]'));
    const t = q(s, '[data-done-detail]').textContent;
    ok(!/고친 것은 없습니다/.test(t) && /보관본에 있는 그대로 돌아옵니다\./.test(t), '확인할 수 없는 말을 적지 않는다');
    for (const [name, written, readFail, want] of [['써졌는데 답이 끊김', 'mine', false, /작업 중으로 돌렸습니다/], ['답도 읽기도 안 됨', 'mine', true, /되돌려졌는지 확인하지 못했습니다\. 홈에서 그 배가 있는지 보세요/], ['안 써지고 끊김', '', false, /되돌리지 못했습니다/], ['안 써지고 끊긴 사이 다른 데서 열림', 'other', false, /이미 열려 있습니다/]]) {
      const c = open(newCode, { on: true, db: db() }); await openRow(c);
      c.W.__hook = (n, p) => {
        if (n !== 'runTransaction' || p !== `voyages/${KEY}`) return null;
        if (written) c.d.sbx.state.db.voyages = { [KEY]: { info: written === 'mine' ? { vsl: 'ATPR', restoredAt: NOW } : { vsl: 'ATPR' } } };
        if (readFail) c.W.__rest = (x) => (x === `voyages/${KEY}` ? { ok: false, status: 503, json: async () => null } : null);
        return c.W.Promise.reject(new c.W.Error('disconnect'));
      };
      await goRestore(c);
      ok(want.test(msg(c)) && !/disconnect|실패/.test(msg(c)), name, msg(c));
    }
    const d = DB(); d.ships.X.voyages.MCAP_649N = { discharge_ptk: 3, loading_ptk: 3, completed_at: NOW - 3600000, vsl: 'MCAP' }; d.archive.MCAP_649N = { ...voyage({ vsl: 'MCAP', voy_d: '649N', voy_l: '649N' }), _archivedAt: NOW - 3600000 };
    const m = open(newCode, { on: true, db: d }); await openRow(m, {}, 'MCAP_649N'); await goRestore(m);
    ok(/649N을 작업 중으로/.test(msg(m)), '조사 — 649N을', msg(m));
  }
  console.log('■ 손 로그아웃 뒤 수석 자리');
  {
    const code = (await require(path.join(ROOT, 'node_modules/esbuild')).build({ stdin: { contents: "export * from './src/lastPlace.js'; export * from './src/chiefSpot.js'; export { setScreenOn } from './src/screenPick.js';", resolveDir: ROOT, loader: 'js' }, bundle: true, write: false, format: 'cjs', platform: 'node', logLevel: 'error', absWorkingDir: ROOT })).outputFiles[0].text;
    const mem = () => { const m = new Map(); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } }; };
    const keep = [global.localStorage, global.sessionStorage, global.window];
    global.localStorage = mem(); global.sessionStorage = mem(); global.window = { dispatchEvent() {}, addEventListener() {}, removeEventListener() {} };
    const M = { exports: {} }; new Function('module', 'exports', 'require', code)(M, M.exports, require); const L = M.exports;
    L.setScreenOn('find', true); L.setScreenOn('done', true);
    L.openLastPlace('가수석'); L.writeChiefSpot('가수석', { tab: 'progress' });
    const had = !!localStorage.getItem('t1_chiefSpot');
    L.shutLastPlace('가수석'); L.writeChiefSpot('가수석', { top: 1 });
    ok(had && !localStorage.getItem('t1_chiefSpot'), '로그아웃 뒤 화면이 내려가며 이름 든 칸이 다시 생기지 않는다');
    L.openLastPlace('가수석'); L.writeChiefSpot('가수석', { tab: 'board' });
    ok(!!localStorage.getItem('t1_chiefSpot'), '다시 로그인하면 적는다');
    [global.localStorage, global.sessionStorage, global.window] = keep;
  }
};
