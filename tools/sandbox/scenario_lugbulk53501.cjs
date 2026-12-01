// 시험장 시나리오 — 5.35-01 수화물·벌크. 항차 화면을 열어 주의 박스에 «풀/엠티가 EDI 와 리스트에서 다름»·«자료별 대조 … 어긋남» 이 수화물·벌크 때문에 서지 않는지 본다.
module.exports = async (p, shot) => {
  const M = process.env.M || 'discharge';
  await p.goto('http://127.0.0.1:' + (process.env.PORT || 8765) + '/local.html?v=' + (process.env.V || 'OBWH_2805E') + '&m=' + M, { waitUntil: 'load' });
  await p.waitForTimeout(10000);
  await shot('항차_처음');
  const body = await p.locator('body').innerText();
  const fe = /풀\/엠티가 EDI 와 리스트에서 다름/.test(body);
  const rec = (body.match(/자료별 대조[^\n]*/) || [''])[0];
  const bulk = (body.match(/벌크 화물[^\n]*/) || [''])[0];
  const lug = (body.match(/수화물[^\n]{0,60}/g) || []).slice(0, 4);
  console.log('풀엠티 불일치 줄', fe ? '있음' : '없음', '| 자료별 대조 줄', rec || '없음', '| 벌크 줄', bulk || '없음', '| 수화물 글', JSON.stringify(lug));
  const cand = p.locator('text=/주의|알림|진단/').first();
  if (await cand.count()) { await cand.click().catch(() => {}); await p.waitForTimeout(1200); await shot('주의_펼침'); const b2 = await p.locator('body').innerText(); console.log('펼친 뒤 풀엠티', /풀\/엠티가 EDI 와 리스트에서 다름/.test(b2) ? '있음' : '없음', '| 자료별', (b2.match(/자료별 대조[^\n]*/) || ['없음'])[0], '| 벌크', (b2.match(/벌크 화물[^\n]*/) || ['없음'])[0]); }
  if (fe) throw new Error('수화물이 풀·엠티 불일치로 떴다');
};
