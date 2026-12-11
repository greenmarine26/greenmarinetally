// 연막검사용 비밀번호 창구 흉내 — 5.52 부터 앱은 admin_guard 를 창구(/guard)로만 읽고 쓴다. 연막은 메모리 DB 의 admin_guard 칸으로 같은 일을 한다(가리기·권한은 창구 본체 claudeproxy 가 맡는다).
const crypto = require('crypto');
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
function entryOf(g, n) { return (g && g.admins && g.admins[n]) || (g && g.locks && g.locks[n]) || (n === '김성일' && g && g.pwHash ? g : null); }
module.exports = function guardLocal(getGuard, patchGuard, rootKeys) {
  return async (b) => {
    const g = (await getGuard()) || null;
    if (b.op === 'get') return { ok: true, guard: g ? JSON.parse(JSON.stringify(g)) : null };
    if (b.op === 'keys') return { ok: true, keys: rootKeys ? await rootKeys() : [] };
    if (b.op === 'verify') { const e = entryOf(g, b.name); const ok = !!(e && e.pwHash && e.salt && sha(`${e.salt}::${b.pw}`) === e.pwHash); return ok ? { ok, token: 't:' + b.name } : { ok: false }; }
    if (b.op === 'recover') {
      const r = g && g.recovery && g.recovery[b.name];
      if (!r || !r.hash) return { ok: false, why: '복구 코드를 만든 적이 없습니다.' };
      if (r.usedAt) return { ok: false, why: '이미 사용한 코드입니다.' };
      const code = String(b.code || '').trim().toUpperCase().replace(/-/g, '');
      if (sha(`${r.salt}::${code}`) !== r.hash) return { ok: false, why: '코드가 맞지 않습니다.' };
      await patchGuard({ [`recovery/${b.name}/usedAt`]: Date.now() });
      return { ok: true, token: 't:' + b.name };
    }
    if (b.op === 'patch') { await patchGuard(b.patch || {}); return { ok: true }; }
    return { ok: false, why: '모르는 요청' };
  };
};
