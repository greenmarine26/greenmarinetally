// «끝난 배» 연막검사 3단계(smoke_done2ui.cjs 가 부른다) — 열어 보기 · 되돌리기(열린 항차 막기) · 두 판의 서류·[복원]·[정리]·완료 저장 실패가 같은가 · 크게·임원진.
module.exports = async (h) => {
  const { ok, open, settle, q, qa, click, btn, tab, draw, writes, text, tick, DB, VOY, voyage, meta, NOW, CHIEF, oldCode, newCode } = h;
  const KEY = 'ATPR_2650E';
  const stored = () => ({ ...voyage(), _archivedAt: NOW - 86400000, _discharge_ptk: 3, photos: { 1: { data: 'x' } }, reports: { 2: { ts: 2, message: '둘째 보고' }, 1: { ts: 1, message: '첫 보고' } } });
  const db2 = () => { const d = DB(); d.archive[KEY] = stored(); d.ships.X.voyages.ATPR_2640E = meta(1, 0, NOW - 2 * 86400000); d.archive.ATPR_2640E = { ...stored(), info: { ...stored().info, voy_d: '2640E' } }; return d; };
  const wrote = (s) => s.d.sbx.state.log.filter((x) => /^(voyages|archive|tally_pending|ships)/.test(x.path));
  const openRow = async (s, v = {}, who = CHIEF, key = KEY) => { await draw(s, who, v); await tab(s, 'progress'); await click(s, q(s, `[data-done-open="${key}"]`)); s.d.sbx.state.log.length = 0; };
  const goRestore = async (s) => { await click(s, q(s, '[data-done-restore]')); await click(s, q(s, '[data-done-restore-next]')); await click(s, q(s, '[data-done-restore-go]')); for (let i = 0; i < 20; i++) await tick(10); await settle(s); };
  const msg = (s) => (q(s, '[data-done-restore-msg]') || q(s, '[data-done-result]') || {}).textContent || '';

  console.log('■ 열어 보기');
  {
    const s = open(newCode, { on: true, db: db2() }); await openRow(s);
    ok(!!q(s, `[data-done-detail="${KEY}"]`) && s.rest.filter((p) => /^(archive|voyages)/.test(p)).join() === `archive/${KEY}`, '펼치면 그 한 건만 읽는다', s.rest.join());
    const rep = (q(s, '[data-done-reports]') || {}).textContent || '';
    ok(rep.indexOf('첫 보고') >= 0 && rep.indexOf('첫 보고') < rep.indexOf('둘째 보고') && qa(s, '[data-done-paper]').length === 4, '서류 넷 · 보고는 시각 차례');
    //  앞 줄의 늦은 답
    const m = open(newCode, { on: true, db: db2() }); let release;
    m.W.__rest = (p) => (p === `archive/${KEY}` && !release ? new Promise((r) => { release = () => r(null); }) : null);
    await draw(m, CHIEF, {}); await tab(m, 'progress'); await click(m, q(m, `[data-done-open="${KEY}"]`)); await click(m, q(m, '[data-done-open="ATPR_2640E"]'));
    release(); for (let i = 0; i < 20; i++) await tick(10); await settle(m);
    ok(qa(m, '[data-done-detail]').length === 1 && !!q(m, '[data-done-detail="ATPR_2640E"]') && /2640E/.test(q(m, '[data-done-detail]').getAttribute('data-done-doc')), '늦게 온 앞 답은 버린다');
    const g = open(newCode, { on: true, db: { ...db2(), archive: {} } }); await openRow(g);
    ok(/보관본이 없습니다/.test((q(g, '[data-done-detail]') || {}).textContent || '') && !q(g, '[data-done-paper]'), '없는 보관본 — 서류와 되돌리기가 없다');
  }
  console.log('■ 되돌리기');
  {
    const a = open(newCode, { on: true, db: db2() }); await openRow(a);
    await click(a, q(a, '[data-done-restore]')); await click(a, q(a, '[data-done-restore-stop]'));
    ok(!wrote(a).length && !!q(a, '[data-done-restore]'), '첫 물음에서 그만두면 쓰기 0');
    const b = open(newCode, { on: true, db: db2() }); await openRow(b); await goRestore(b);
    const want = stored(); for (const k of Object.keys(want)) if (k.startsWith('_')) delete want[k];
    delete want.photos;
    const got = JSON.parse(JSON.stringify(b.d.sbx.getAt(`voyages/${KEY}`) || {}));
    const extra = got.info ? [got.info.restoredAt, got.info.lastActive] : [];
    if (got.info) { delete got.info.restoredAt; delete got.info.lastActive; } delete got.photos;
    ok(JSON.stringify(got) === JSON.stringify(want) && extra.every((x) => x > 0), '닫힌 항차 — 보관본 그대로 돌아오고 info 에 두 칸만 늘었다', msg(b));
    ok(/작업 중으로 돌렸습니다/.test(msg(b)) && !!b.d.sbx.getAt(`archive/${KEY}`) && !!b.d.sbx.getAt(`tally_pending/${KEY}`), '결과 줄 · 보관본과 색인은 남는다', msg(b));
    const busy = voyage({ extra: 1 });
    const c = open(newCode, { on: true, db: { ...db2(), voyages: { [KEY]: busy } } }); await openRow(c, { [KEY]: busy });
    const lock = q(c, '[data-done-restore]'); if (lock) await click(c, lock);
    ok((!lock || lock.disabled) && !wrote(c).length && /이미 열려 있습니다/.test(q(c, '[data-done-detail]').textContent), '열린 항차 — 단추가 잠기고 쓰기 0');
    //  SDK get() 은 «없음»(memfb 에는 없다)인데 서버(REST)는 «있음»
    const d = open(newCode, { on: true, db: db2() }); await openRow(d);
    d.W.__rest = (p) => (p === `voyages/${KEY}` ? { ok: true, status: 200, json: async () => ({ info: true }) } : null);
    await goRestore(d);
    ok(!wrote(d).length && /이미 열려 있습니다/.test(msg(d)) && d.rest.includes(`voyages/${KEY}`), 'get() 이 «없음» 이어도 REST 가 «있음» 이면 멈춘다', msg(d));
    const e = open(newCode, { on: true, db: db2() }); await openRow(e);
    e.W.__rest = (p) => { if (p !== `voyages/${KEY}`) return null; e.d.sbx.state.db.voyages = { [KEY]: { info: { vsl: 'ATPR', mark: '새로 열림' } } }; return { ok: true, status: 200, json: async () => null }; };
    const before = '{"info":{"vsl":"ATPR","mark":"새로 열림"}}';
    await goRestore(e);
    ok(JSON.stringify(e.d.sbx.getAt(`voyages/${KEY}`)) === before && !wrote(e).length && /이미 열려 있습니다/.test(msg(e)), '확인과 쓰기 사이에 생긴 항차를 덮지 않는다', msg(e));
    const f = open(newCode, { on: true, db: db2() }); await openRow(f);
    f.W.__rest = (p) => (p === `voyages/${KEY}` ? { ok: false, status: 500, json: async () => null } : null);
    await goRestore(f);
    ok(!wrote(f).length && /확인하지 못해 되돌리지 않았습니다/.test(msg(f)), 'REST 를 못 읽으면 멈춘다', msg(f));
    const g = open(newCode, { on: true, db: db2() }); await openRow(g, {}, '홍길동');
    const gb = q(g, '[data-done-restore]'); if (gb) await click(g, gb);
    ok(gb && gb.disabled && !q(g, '[data-done-restore-next]') && !wrote(g).length, '수석이 아니면 잠긴다');
  }

  //  두 판에서 같은 단추를 눌러 쓰기와 파일을 견준다.
  const files = async (s) => { const out = []; for (const f of s.files) out.push([f.name, (await text(s, f)).toString('base64')]); return JSON.stringify(out); };
  console.log('■ 서류 넷 — 지금 화면(앞 판·지금)과 새 화면');
  {
    const out = [];
    for (const [code, on] of [[oldCode, false], [newCode, false], [newCode, true]]) {
      const s = open(code, { on });
      if (on) await openRow(s); else { await draw(s, CHIEF); await tab(s, 'progress'); }
      s.d.sbx.state.log.length = 0;
      for (const [re, id] of [[/^실선적 EDI$/, 'edi'], [/^실선적 ASC$/, 'asc'], [/^수정 엑셀$/, 'xlsx']]) {
        const n = s.files.length;
        await click(s, on ? q(s, `[data-done-paper="${id}"]`) : btn(s, re));
        for (let i = 0; i < 300 && s.files.length === n; i++) await tick(10);
      }
      //  엑셀→EDI — 방금 받은 엑셀을 그대로 올린다.
      const xl = s.files[2];
      if (xl) {
        await click(s, on ? q(s, '[data-done-paper="x2e"]') : btn(s, /^엑셀→EDI$/));
        const input = q(s, 'input[type="file"][accept=".xlsx,.xls"]');
        const buf = await text(s, xl);
        const file = { name: 'a.xlsx', arrayBuffer: async () => new s.W.Uint8Array(buf).buffer };
        Object.defineProperty(input, 'files', { configurable: true, value: [file] });
        input.dispatchEvent(new s.W.Event('change', { bubbles: true }));
        for (let i = 0; i < 300 && s.files.length === 3; i++) await tick(10);
      }
      out.push({ n: s.files.length, f: await files(s), w: writes(s), names: s.files.map((x) => x.name).join() });
    }
    ok(out[0].n === 4 && out[1].f === out[0].f && out[1].w === out[0].w, `지금 화면 — 파일 ${out[0].n}개와 쓰기가 앞 판과 같다`, out.map((o) => o.names).join(' / '));
    ok(out[2].f === out[0].f && out[2].w === out[0].w, '새 화면 펼친 «서류» — 파일 이름·바이트와 쓰기가 같다', out.map((o) => o.names).join(' / '));
  }
  console.log('■ [복원] · [정리] — 앞 판과 지금');
  {
    const out = [];
    for (const code of [oldCode, newCode]) {
      const d = db2(); d.archive.OLD_1E = { info: { vsl: 'OLD' }, _archivedAt: NOW - 400 * 86400000 };
      const s = open(code, { db: d }); await draw(s, CHIEF, {}); await tab(s, 'progress');
      await click(s, q(s, '[data-fold="restore"] > button')); await click(s, btn(s, /^목록 불러오기$/)); s.d.sbx.state.log.length = 0;
      await click(s, btn(s, /^복원$/)); const r = writes(s); s.d.sbx.state.log.length = 0;
      await click(s, btn(s, /1년 지난 것 정리/)); for (let i = 0; i < 20; i++) await tick(10); await settle(s);
      out.push({ r, c: writes(s) });
    }
    ok(/voyages\//.test(out[0].r) && out[0].r === out[1].r, '[복원] 쓰기가 앞 판과 같다', out[1].r.slice(0, 150));
    ok(/archive\/OLD_1E/.test(out[0].c) && out[0].c === out[1].c, '[정리] 쓰기가 앞 판과 같다', out[1].c.slice(0, 150));
    const d = db2(); d.archive.OLD_1E = { info: { vsl: 'OLD' }, _archivedAt: NOW - 400 * 86400000 };
    const s = open(newCode, { on: true, db: d }); await draw(s, CHIEF, {}); await tab(s, 'manage'); s.d.sbx.state.log.length = 0;
    await click(s, q(s, '[data-done-cleanup]')); for (let i = 0; i < 20; i++) await tick(10); await settle(s);
    ok(writes(s) === out[0].c, '새 화면 [도구] 의 정리 — 쓰기가 같다', writes(s).slice(0, 150));
  }
  console.log('■ 완료 저장 — 실패 · 60초 넘김');
  for (const [label, hook] of [['백업 실패', (op, p) => (op === 'set' && p.startsWith('archive/') ? Promise.reject(new Error('시험 실패')) : null)], ['60초 넘김', (op, p) => (op === 'set' && p.startsWith('archive/') ? new Promise(() => {}) : null)]]) {
    const out = [];
    for (const [code, on] of [[oldCode, false], [newCode, false], [newCode, true]]) {
      const s = open(code, { on }); await draw(s, CHIEF); await tab(s, 'progress'); s.d.sbx.state.log.length = 0;
      const st = s.W.setTimeout.bind(s.W); s.W.setTimeout = (f, ms, ...a) => st(f, ms === 60000 ? 40 : ms, ...a);
      s.W.__hook = hook;
      if (on) { await click(s, q(s, '[data-done-save="ATPR_2657E"]')); await click(s, q(s, '[data-done-save-yes="ATPR_2657E"]')); }
      else { await click(s, btn(s, /수석 완료 저장/)); await click(s, btn(s, /^예$/)); }
      for (let i = 0; i < 20; i++) await tick(10); await settle(s);
      const said = on ? (q(s, '[data-done-result="bad"]') || {}).textContent || '' : s.W.document.querySelector('[data-chief-pane="progress"]').textContent;
      out.push({ w: writes(s), said: (said.match(/완료 저장(이 끝나지 않았습니다| 실패| 중 오류)[^✕]{0,30}/) || [''])[0] });
    }
    ok(out[0].w === out[1].w && out[0].w === out[2].w && !/voyages/.test(out[0].w) && out[0].said && out[1].said === out[0].said && out[2].said === out[0].said, `${label} — 세 곳의 쓰기·글이 같고 항차를 지우지 않는다`, out.map((o) => o.said).join(' / '));
  }
  console.log('■ 끈 화면 — 글자 크게 · 임원진');
  {
    const diffs = []; let n = 0;
    for (const [width, large, who, exec] of [[1600, true, CHIEF, false], [390, true, CHIEF, false], [1600, true, '홍길동', false], [1600, false, '홍길동', true], [390, true, '홍길동', true]]) {
      const sides = [open(oldCode, { width, large }), open(newCode, { width, large })];
      for (const s of sides) { if (exec) s.d.exec({ 홍길동: { name: '홍길동' } }); await draw(s, who); }
      for (const id of ['board', 'progress', 'manage']) {
        const hs = [];
        for (const s of sides) { await tab(s, id); for (const b of qa(s, '[data-fold] > button[aria-expanded="false"]')) await click(s, b); hs.push(await settle(s)); }
        n++; if (hs[0] !== hs[1]) diffs.push(`${width} ${who} ${id}`);
      }
    }
    ok(!diffs.length, `${n}번 같다`, diffs.join(', '));
  }
};
