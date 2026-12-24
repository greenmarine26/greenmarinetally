// 시험장 시나리오 — 5.70 RZOR 선적 중 자동 덱플랜. 고정본(보관 항차 JSON)을 그 시각으로 되감아 열고, 덱플랜 글·예측 칸·조회창·취소·[이 칸에 선적]·확정·출력까지 눌러 본다.
//   쓰는 법: FIX=<항차 JSON 폴더> V=RZOR_R142E AT="2026-12-24T00:30:00+09:00" RAW=1 SHOTS=<사진 폴더> node tools/sandbox/run.cjs /tmp/gm_sandbox tools/sandbox/scenario_rzorseq570.cjs
//   실 DB 를 읽지 않는다 — 데이터베이스 주소로 가는 요청을 모두 이 파일이 고정본으로 답한다.
const fs = require('fs'); const path = require('path');
const lib = require('./lib.cjs');
const KEY = process.env.V || 'RZOR_R142E'; const AT = Date.parse(process.env.AT || '2026-12-24T00:30:00+09:00'); const T = KEY.replace('RZOR_', '');
function rewound() {
  const v = JSON.parse(fs.readFileSync(path.join(process.env.FIX, KEY + '.json'), 'utf8')); const L = v.loading;
  for (const [cn, w] of Object.entries(L.completed)) if (!(w.at <= AT)) delete L.completed[cn];
  for (const [cn, r] of Object.entries(L.records)) if (!L.completed[cn]) for (const k of ['bay_actual', 'row_actual', 'tier_actual', 'actual_at', 'actual_by']) delete r[k];
  for (const cn of Object.keys(L.termSeen || {})) if (!L.completed[cn]) delete L.termSeen[cn];
  delete L.stowagePlan;   // 마감 플랜은 작업이 끝난 뒤에 온다
  for (const k of ['loadingDone', 'loadingDoneAt', 'loadingDoneNote', 'loadingDoneAuto', 'departBadgeAt', 'workEndAt', 'inspectorDone']) delete v.info[k];
  v.info.terminalStatus = 'working';
  return v;
}
module.exports = async (p, shot) => {
  const data = rewound(); const nDone = Object.keys(data.loading.completed).length;
  await p.route(/firebasedatabase\.app/, (r) => {
    const u = decodeURIComponent(new URL(r.request().url()).pathname);
    const body = u === `/archive/${KEY}.json` ? data : u === '/staffList.json' ? { 클로드: { name: '클로드', role: '테스터' } } : null;
    return r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(body) });
  });
  const B = lib.B(p); const need = (name, c, d = '') => { console.log(c ? '✔' : '✘', name, d); if (!c) process.exitCode = 1; };
  const text = () => p.locator('body').innerText();
  const db = () => p.evaluate((k) => { const L = window.__sbx.db.voyages[k].loading; return { a: (L.stowagePlan || {}).assign || {}, c: L.completed || {} }; }, KEY);
  await lib.enter(p, KEY, 'loading').catch((e) => console.log('들어가기', e.message.split('\n')[0])); await lib.register(p, '3호기').catch((e) => console.log('호기 등록', e.message.split('\n')[0])); await shot(T + '_01_작업화면');   // 테스터는 그 배에 호기를 등록해야 작업이 적힌다
  await p.getByRole('tab', { name: /LOLO/ }).first().click({ timeout: 6000 }).catch(async () => { await B(/LOLO/).click({ timeout: 6000 }); }); await p.waitForTimeout(1200);
  await p.locator('[data-deckplan-screen]').scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
  const t = await text(); const line = (t.match(/실은 순서로 덱을[^\n]*/) || t.match(/아직 실은 기록[^\n]*/) || [''])[0];
  need('글과 대수', nDone ? line.includes(`실은 컨 ${nDone}대`) : line.startsWith('아직 실은 기록이 없습니다'), line);
  const lineN = Number((line.match(/크레인 (\d+)대/) || [0, 0])[1]), van = Number((t.match(/갠트리 (\d+)van/) || [0, 0])[1]);
  need('글의 크레인 대수 = 갠트리 단추 대수', lineN === van, `${lineN} · ${van}`);
  console.log('  덱 칩', (t.match(/[DCU]덱 \d+\/\d+/g) || []).join(' · '), '| 완료', nDone);
  await p.evaluate(() => { const e = document.querySelector('[data-deckplan-screen]'); if (e) { window.scrollTo(0, 0); e.parentElement.scrollIntoView({ block: 'start' }); } }); await p.waitForTimeout(300); await shot(T + '_02_덱플랜');
  await p.setViewportSize({ width: 1360, height: 1000 }); await p.waitForTimeout(500); await p.locator('[data-zoom="fit"]').click(); await p.waitForTimeout(400);
  for (const d of ['D', 'C', 'U']) { await p.locator('button:visible').filter({ hasText: new RegExp('^' + d + '덱 \\d') }).first().click(); await p.waitForTimeout(400); await p.locator('[data-deckplan-screen]').screenshot({ path: `${process.env.SHOTS}/${T}_03_${d}덱.png` }); }
  await p.setViewportSize({ width: 390, height: 800 }); await p.waitForTimeout(400);
  await p.locator('button:visible').filter({ hasText: /^D덱 \d/ }).first().click(); await p.waitForTimeout(400);
  if (!nDone) return;
  const before = JSON.stringify(await db());
  const seatMap = () => p.evaluate(() => [...document.querySelectorAll('[data-deckplan-screen] g[data-pos]')].map((g) => g.getAttribute('data-pos') + ' ' + (g.querySelector('title').textContent.match(/[A-Z]{4}\d{7}|SAWTBP\d+/) || [''])[0]).sort().join());
  const map0 = await seatMap();
  const cell = p.locator('g[data-state="pred"]').nth(4); const pos = await cell.getAttribute('data-pos');
  await cell.click(); await p.waitForTimeout(500);
  const cn = await p.locator('input[placeholder^="컨번호 끝자리 (예"]').inputValue();
  need('예측 칸 누름 → 조회창 · 그 칸 · 그 컨', (await text()).includes('📍 ' + pos) && /^[A-Z]{4}\d{7}$/.test(cn) && (await p.locator('[data-picked="1"]').count()) === 1, `${pos} ${cn}`);
  need('누르기만 해서는 아무것도 안 적힌다', JSON.stringify(await db()) === before); await shot(T + '_04_조회창');
  await p.locator('[data-pred-cancel]').click(); await p.waitForTimeout(400);
  need('취소 — 아무것도 안 적힌다', JSON.stringify(await db()) === before && !(await p.locator('[data-pred-load]').count()));
  await cell.click(); await p.waitForTimeout(400); await p.locator('[data-pred-load]').click(); await p.waitForTimeout(1500); await shot(T + '_05_선적누른뒤');
  const a = await db(); const hit = Object.entries(a.a).find(([, w]) => w.cn === cn);
  need('[이 칸에 선적] → 그 칸에 그 컨이 적힌다', !!hit && hit[0] === pos.replace(/^([DCU])덱 (\d)줄 (\d+)칸$/, '$1-$2-$3') && !!a.c[cn] && !!a.c[cn].by, JSON.stringify([hit, a.c[cn]]));
  need('나머지 예측 칸은 하나도 안 움직인다', (await seatMap()) === map0);
  need('확정 표시', (await p.locator(`g[data-state="sure"][data-pos="${pos}"]`).count()) === 1); await shot(T + '_06_확정');
  const seats = () => p.evaluate(() => [...document.querySelectorAll('[data-deckplan-screen] g[data-pos]')].map((g) => (g.querySelector('title').textContent.match(/[A-Z]{4}\d{7}|SAWTBP\d+/) || [''])[0]).filter(Boolean).sort().join());
  const onScreen = (await seats()).split(',');
  await p.setViewportSize({ width: 1360, height: 1000 });
  await p.getByRole('tab', { name: /출력/ }).click(); await p.waitForTimeout(1200); console.log('  출력 단추', await lib.btns(p, 500));
  await B(/PLAN/).click({ timeout: 5000 }); await p.waitForTimeout(1800);
  const paper = await p.evaluate(() => [...document.querySelectorAll('svg')].filter((s) => !s.closest('[data-deckplan-screen]') && s.querySelector('.dp-cell')).map((s) => s.textContent).join('|'));
  need('출력 창의 덱플랜도 같은 그림(D덱 컨이 모두 있다)', paper.length > 0 && onScreen.every((x) => paper.includes(x.slice(0, 6)) && paper.includes(x.slice(6))), `D덱 ${onScreen.length}대`); await shot(T + '_07_출력');
};
