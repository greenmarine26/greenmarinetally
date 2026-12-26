// 검수앱에서 연말 인사 카드를 띄우는 자리 — 화면은 cardView, 판정·저장은 cardCore. 뒤로가기는 «닫기만»(확인 아님).
//   App 은 카드 때의 손 로그인에서만 이 조각을 받는다(import()). 서버 칸을 쓸지는 cardCore 의 CARD_SERVER_ON 한 곳.
import { useEffect, useRef } from 'react';
import { openCardView } from './cardView.js';
import { confirmCard, decideCard } from './cardCore.js';
import { cardServer } from './cardServer.js';
import { useBackLayer } from '../backHandler.js';
import { serverNow } from '../workShift.js';
import { isSharedPc, loginStorage } from '../sharedPc.js';
import { isExecOnly, staffRolesReady } from '../staffList.js';

//  확인 표시에는 이름이 들어간다 — 공용 PC 에서는 sessionStorage 에만(sharedPc.loginStorage). 읽고 쓸 때마다 고른다(판정이 늦게 오는 사이 공용으로 바뀔 수 있다).
const marks = { getItem: (k) => loginStorage().getItem(k), setItem: (k, v) => loginStorage().setItem(k, v) };

//  임원진은 서버에 쓰지 않는다(5.54). 명단을 아직 못 받았으면 임원진인지 모르니 지금은 보내지 않고 다음 로그인에 다시 본다.
const mayWrite = (name) => staffRolesReady() && !isExecOnly(name);

/** 로그인 뒤 — 이 사람에게 뜰 카드 이름 또는 null. 어떤 고장에도 로그인을 막지 않는다. */
export function loginCard(name) {
  return decideCard({ name, now: serverNow(), storage: marks, shared: isSharedPc(), server: cardServer, mayWrite: mayWrite(name) })
    .catch((e) => { console.warn('[인사 카드] 판정 실패 — 띄우지 않습니다', e && e.message); return null; });
}

/** preview = 관리앱 미리보기 — [확인]이 아무 표시도 남기지 않는다 */
export default function CardHost({ id, name = '', preview = false, onDone }) {
  const done = useRef(onDone); done.current = onDone;
  useBackLayer(() => done.current(), { carry: !preview });   // 로그인 카드는 밑 화면이 자리를 잡는 중에 뜬다 — 걷은 뒤 주소·양하/선적이 카드 없던 때와 같게
  useEffect(() => {
    const view = openCardView({
      id,
      onConfirm: () => {
        if (!preview) confirmCard(id, { name, storage: marks, server: cardServer, now: serverNow(), mayWrite: mayWrite(name) });
        view.close();
        done.current();
      },
    });
    return () => view.close();
  }, [id, name, preview]);
  return null;
}
