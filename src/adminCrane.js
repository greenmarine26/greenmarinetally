// 작업자이면서 관리자(소유자)가 호기를 바꾸는 한 문 — 조 등록(info.craneCrew)을 함께 옮기고, 남의 호기면 먼저 묻는다
//   검수사 2026-12-28 «또하나는 장비를 변경하는데 애를 먹음». 일반 검수원에게는 아무것도 하지 않는다(adminCranePick 이 null).
import { adminWorkRegNow, canViewCranes, activeChoiceName } from './workChoice.js';
import { craneAskHolderOf, crewPoolNamesOf } from './equipHold.js';
import { fbClaimCraneAsAdmin, fbRelieveCrane } from './firebase.js';
import { registerCranePick } from './craneAsk.js';

let _host = null;   // { data() → { voyages, inspectors }, ask({ num, holder, now }) → Promise<why> }
let _busy = false;
export function registerAdminCrane(host) { _host = host || null; registerCranePick(adminCranePick); return () => { if (_host === host) _host = null; }; }

const say = (message) => { try { window.dispatchEvent(new CustomEvent('writeNotice', { detail: { message } })); } catch (e) { console.warn('[5.85-01] 알림 띠 실패', e); } };

/** 그 조에 내 등록이 남은 다른 배들 — 옮기면 그쪽에도 떠난 표시를 붙인다. */
export function myOtherShips(voyages, voyageKey, shiftKey, me) {
  return Object.keys(voyages || {}).filter((k) => {
    const c = voyages[k] && voyages[k].info && voyages[k].info.craneCrew && voyages[k].info.craneCrew[shiftKey];
    return k !== voyageKey && c && Object.values(c).some((v) => v && String(typeof v === 'object' ? v.name || '' : v).trim() === me && !(typeof v === 'object' && Number(v.leftAt) > 0));
  });
}

/** 물음에서 «교대·장비 교체·상대가 잘못 누름» 을 골랐을 때. 물은 뒤 임자가 바뀌었으면 쓰지 않고 던진다. */
export async function takeCraneAsAdmin({ voyageKey, shiftKey, equip, me, holder, why, voyages, inspectors }) {
  const info = voyages && voyages[voyageKey] && voyages[voyageKey].info;
  const nowH = craneAskHolderOf(inspectors, info, voyageKey, equip, me, shiftKey);
  if (nowH.name !== holder.name) throw new Error(`${equip}는 그 사이 ${nowH.name ? `${nowH.name} 님이 받았습니다` : '비었습니다'}. 다시 눌러 주세요.`);
  return fbRelieveCrane(voyageKey, shiftKey, equip, holder.name, me, why, { asAdmin: true, reg: holder.reg, others: myOtherShips(voyages, voyageKey, shiftKey, me) });
}

/** 사람이 호기를 골랐다. 이 문이 맡지 않으면 null(부른 쪽이 종전대로). 맡으면 Promise<옮겼는가> — 부른 쪽은 아무것도 하지 않는다. */
export function adminCranePick(voyageKey, equip) {
  if (!_host || !voyageKey || !equip || !canViewCranes()) return null;
  const reg = adminWorkRegNow();
  if (!reg || reg.voyageKey !== voyageKey || reg.equip === equip) return null;
  const me = String(activeChoiceName() || '').trim();
  const { voyages, inspectors } = _host.data();
  const info = voyages && voyages[voyageKey] && voyages[voyageKey].info;
  const holder = craneAskHolderOf(inspectors, info, voyageKey, equip, me, reg.shiftKey);
  const pool = crewPoolNamesOf(info);
  if (pool.includes(me) && (!holder.name || pool.includes(holder.name))) return null;   // 5.16 공동 담당은 종전 넘겨받기 길
  if (_busy) return Promise.resolve(false);
  _busy = true;
  return (async () => {
    try {
      if (holder.name) {
        const why = await _host.ask({ num: equip, holder: holder.name, now: holder.now });
        if (why === 'cancel') return false;
        const d = _host.data();
        await takeCraneAsAdmin({ voyageKey, shiftKey: reg.shiftKey, equip, me, holder, why, voyages: d.voyages, inspectors: d.inspectors });
      } else {
        await fbClaimCraneAsAdmin(voyageKey, reg.shiftKey, parseInt(equip, 10), me, myOtherShips(voyages, voyageKey, reg.shiftKey, me));
      }
      return true;
    } catch (e) {
      console.warn('[5.85-01] 호기 옮기기 실패', equip, e);
      say(e && e.unsure ? e.message : `호기를 바꾸지 못했습니다 — ${(e && e.message) || '다시 눌러 주세요.'}`);
      return false;
    } finally { _busy = false; }
  })();
}
