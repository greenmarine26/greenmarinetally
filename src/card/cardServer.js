// 연말 인사 카드 확인을 서버에 남기는 칸 — card_seen/{카드}/{이름열쇠}. 검수앱만 쓴다(콘앱은 기기마다). DB 규칙은 «$other»(허락받은 기기) 그대로.
//   임원진은 쓰지 않는다(firebase.js 5.54 «조회·출력만») — 부르는 쪽(CardHost)이 staffList.isExecOnly 로 거른다. 그 밖의 사람은 그 사람 칸 하나만 쓴다.
import { getDatabase, ref, get, set } from 'firebase/database';

const slot = (id, key) => ref(getDatabase(), `card_seen/${id}/${key}`);   // 기본 앱은 firebase.js 가 세운다

export const cardServer = {
  read: (id, key) => get(slot(id, key)).then((s) => (s.exists() ? s.val() : null)),
  write: (id, key, rec) => set(slot(id, key), rec),
};
