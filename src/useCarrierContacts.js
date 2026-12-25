// 담당자 명부(carrierContacts — 수집기 1.8-03 업로드) 1회 로드 공용 훅. TallyOne 1.89.
import { useEffect, useState } from 'react';
import { fbGetSimple } from './firebase.js';

//  한 번 잘 읽으면 앱이 켜 있는 동안 기억한다. **못 읽은 것은 기억하지 않는다** — { __error: true } 를 돌려 화면이 «못 읽었다» 고 말하고,
//  그 칸을 다시 열거나(다시 그려짐) retryKey 가 바뀌면 다시 읽는다. retryKey 가 그대로면 다시 읽지 않아 렌더마다 도는 고리가 없다.
function onceNode(path) {
  let cache = null;
  let reading = null;   // 읽는 중인 약속 한 벌 — 같이 부른 화면이 같은 읽기를 기다린다
  const read = () => {
    if (cache) return Promise.resolve(cache);
    if (!reading) {
      reading = fbGetSimple(path)
        .then((v) => { cache = v || {}; return cache; })
        .catch((e) => { console.warn(`[${path}] 읽기 실패 —`, e); return { __error: true }; })
        .finally(() => { reading = null; });
    }
    return reading;
  };
  function useNode(retryKey) {
    const [value, setValue] = useState(cache);
    useEffect(() => {
      let alive = true;
      read().then((v) => { if (alive) setValue(v); });
      return () => { alive = false; };
    }, [retryKey]);
    return value;
  }
  useNode.read = read;   // 답을 만들기 전에 기다려 읽는 화면(떠 있는 미르)용 — 같은 기억·같은 읽기
  return useNode;
}

//  떠 있는 미르가 답하기 전의 읽기. 다시 읽기는 늘 시작한다. wait 가 아니면(그 표 없이도 답이 나오는 물음) 화면에 쥔 값을 바로 낸다.
//  wait 면 MIR_WAIT_MS 까지만 기다리고, 넘기면 쥔 값이 멀쩡할 때는 그것, 아니면 «못 읽음»({ __error: true }) — «아직 없음» 이라고 말하지 않게.
export const MIR_WAIT_MS = 2500;
export function readWithin(read, wait, held) {
  const p = read();
  if (!wait) return Promise.resolve(held);
  const late = held && !held.__error ? held : { __error: true };
  return new Promise((resolve) => {
    const tm = setTimeout(() => resolve(late), MIR_WAIT_MS);
    p.then((v) => { clearTimeout(tm); resolve(v); }, (e) => { console.warn('[미르] 읽기 실패 —', e); clearTimeout(tm); resolve(late); });
  });
}

export const useCarrierContacts = onceNode('carrierContacts');
// 1.92: 선박별 작업 속도(shipSpeed — 텔리 리포트 배치 분석, 이후 수집기 축적).
export const useShipSpeed = onceNode('shipSpeed');
// 1.97: EDI 도착 패턴(ediPattern — 수집기록 배치 분석).
export const useEdiPattern = onceNode('ediPattern');

// 2.03: 데미지 색인(damageIndex — 컨번호·날짜로 과거 데미지 조회) 1회 로드.
//   전체가 메타만이라 가볍다(사진 제외). 새 데미지 저장 직후엔 페이지 재진입 시 갱신된다.
let _dmgIdx = null;
let _dmgP = null;   // 4.22-04: 읽는 중인 약속 한 벌 — 카드가 질문마다 새로 그려져도(key) 같은 읽기를 기다린다(중복 GET 없음)
export function useDamageIndex() {
  const [di, setDi] = useState(_dmgIdx);
  useEffect(() => {
    //  4.22-04: 이미 읽었으면 그 값을 쓴다 — 종전엔 그냥 돌아가서, 읽는 도중에 새로 그려진 카드는 «불러오는 중» 에 머물렀다(통합검색 화면 카드 key 를 주며 드러남).
    if (_dmgIdx) { setDi(_dmgIdx); return undefined; }
    if (!_dmgP) {
      _dmgP = import('./firebase.js').then(({ fbGetDamageIndex }) => fbGetDamageIndex())
        .then((v) => { _dmgIdx = v || {}; return _dmgIdx; })
        .finally(() => { _dmgP = null; });   // 실패는 기억하지 않는다 — 카드를 다시 그리면 다시 읽는다
    }
    _dmgP.then((v) => setDi(v))
      //  4.22-04: 못 읽으면 «불러오는 중» 에 멈춰 있지 않고 카드가 «못 읽었습니다» 를 말한다.
      .catch((e) => { console.warn('[데미지 색인] 읽기 실패 —', e); setDi({ __error: true }); });
    return undefined;
  }, []);
  return di;
}
