// «알릴 것» 한 줄 판정(5.73, 순수) — 흩어진 상자와 진단 줄을 건수와 한 줄 글로. 빨강은 출항 2시간·키자리 의심·한 칸에 두 대 셋뿐이다. 설계 02a 4절.
// 진단 한 줄의 짧은 이름 · ref = 설명일 뿐이라 건수에 넣지 않는다
const D = {
  reefer_no_temp: ['리퍼 온도', '대'], unknown_iso: ['모르는 규격', '대'], dg_no_class: ['위험물 클래스 없음', '대'], dg_no_un: ['위험물 UN 번호 없음', '대'],
  imdg_violation: ['위험물 격리 의심', '건'], dg8_hold: ['클래스 8 홀드 선적', '대'], source_recon: ['자료 어긋남', '대'], list_short: ['리스트 부족', '대'], list_extra: ['리스트에만 있는 컨', '대'],
  cancel_pending: ['선사 취소 요청', '대'], fe_conflict: ['풀·엠티 다름', '건'], iso_ot_check: ['오픈탑 높이 확인', '건'], iso_conflict: ['규격 다름', '건'], seal_diff: ['실번호 다름', '건'],
  cn_typo: ['번호 오타 짝', '건'], seal_error: ['실오류', '건'], seal_format: ['예상 실오류', '건'], seal_kind: ['씰 모양', '건'], xray_no_location: ['X-RAY 자리 없음', '대'], empty_seal_pending: ['엠티 실 남음', '대'],
  bundle_doc: ['묶음 목록 안 맞음', '건'], keep_onboard: ['본선 잔류 예정', '대', 'ref'], empty_confirmed: ['엠티 확정', '대', 'ref'], shift_in_list: ['시프팅이 리스트에 있음', '대', 'ref'],
  bundle_member: ['빈 FR 묶음', '곳', 'ref'], luggage: ['수화물 별도', '대', 'ref'],
};
const RECON = ['source_recon', 'list_short', 'list_extra'];

/** «알릴 것» 한 줄 판정(순수). level = red | warn | count | ref. N 은 ref 를 뺀 줄 수다. */
export function noticesOf(x = {}) {
  const red = [], warn = [], cnt = [], ref = [];
  const put = (to, key, label, n, unit = '대', text = '') => to.push({ key, n, text: text || `${label} ${n}${unit}` });
  const al = x.alerts || [], has = (c) => al.some((a) => a && a.code === c), s = x.summary || null, off = !!x.cancelled;
  if (!off && x.depart) put(red, 'depart', '', x.depart.parts.length, '', x.depart.line);
  if (!off && x.keySuspectN > 0) put(red, 'key', '키자리 의심', x.keySuspectN, '대 — 다시 실어야 합니다');
  if (!off && s && s.dupPos && s.dupPos.length) put(red, 'dup', '한 칸에 두 대', s.dupPos.length, '곳');
  if (x.liveHold) put(cnt, 'hold', x.keyDoubtN > 0 ? '키자리인지 확인' : '터미널 완료 보류', x.keyDoubtN > 0 ? x.keyDoubtN : x.liveHold.n);
  if (x.ckBad) put(cnt, 'ckbad', '검산 틀림', x.ckBad.n);
  if (x.madeLeft) put(cnt, 'made', '제작컨 수기 확인', x.madeLeft.n);
  if (x.cancelSusp) put(cnt, 'susp', '캔슬 의심', x.cancelSusp.n);
  const rf = !off && !x.rfSkip ? x.rf : null, rfN = rf ? rf.nNoBase + rf.nUnverified : 0;
  if (rfN > 0) put(rf.nNoBase > 0 ? warn : cnt, 'rf', '리퍼 온도', rfN);
  else if (rf && rf.nGaps > 0) put(cnt, 'rf', '리퍼 온도 차이', rf.nGaps);
  if (!off && s && s.reeferNoPos > 0) put(warn, 'rfpos', '리퍼 자리 모름', s.reeferNoPos);
  if (!off && s && s.unknownPos && s.unknownPos.length) put(cnt, 'nopos', '자리 없이 완료', s.unknownPos.reduce((a, [, v]) => a + v.cns.length, 0));
  for (const a of al) {
    if (!a || a.code === 'key_suspect' || (a.code === 'reefer_no_temp' && rfN > 0)) continue;   // 위에서 이미 한 줄로 셌다
    const d = D[a.code], n = Number(a.count) || 0;
    const to = d && d[2] === 'ref' ? ref : a.level === 'critical' ? warn : cnt;
    if (d && n > 0) put(to, 'diag:' + a.code, d[0], n, d[1]); else put(to, 'diag:' + a.code, '', n, '', String(a.msg || a.code).split(/ — | · /)[0]);
  }
  const v = !off && x.valid, vN = v ? v.missing + v.extra + v.listOnly + v.planOnly : 0;
  if (vN > 0 && !RECON.some(has)) put(cnt, 'valid', '자료 대조', vN);
  if (!off && x.esealMissing) put(cnt, 'eseal', '', 1, '', '엠티실 구간 비었음');
  if (!off && x.lugN > 0) put(cnt, 'lug', '수화물 미정', x.lugN);
  if (!off && x.mfnN > 0) put(cnt, 'mfn', 'MFN', x.mfnN);
  if (x.termFix) put(ref, 'termfix', '터미널 자료로 고침', x.termFix.n);
  if (x.prePlan) put(ref, 'preplan', '', 1, '', '선적 예정(확정 전)');
  if (!off && x.forecastN != null) put(ref, 'fc', '', x.forecastN, '', x.forecastN ? `예보 ${x.forecastN}대` : '예보');
  if (!off && s && s.frBundles && s.frBundles.length) put(ref, 'fr', '빈 FR 묶음', s.frBundles.length, '곳');
  const items = [...red.map((i) => ({ ...i, level: 'red' })), ...warn.map((i) => ({ ...i, level: 'warn' })), ...cnt.map((i) => ({ ...i, level: 'count' }))];
  const refs = ref.map((i) => ({ ...i, level: 'ref' }));
  const n = items.length, two = items.slice(0, 2).map((i) => i.text).join(', ');
  const tone = red.length ? 'red' : warn.length ? 'warn' : n ? 'count' : 'none';
  const wait = !off && x.hasData === false;
  const line = n ? `알릴 것 ${n} · ${two}${n > 2 ? ` 외 ${n - 2}` : ''}`
    : wait ? `자료를 기다립니다${x.forecastN ? ` · 예보 ${x.forecastN}대` : ''}`
    : refs.length ? `알릴 것 없음 · 참고 ${refs.length}` : off ? '' : '알릴 것 없음';
  return { n, tone, line, items, refs, canOpen: n + refs.length > 0 || (!off && x.hasData !== false) };
}
