// 콘앱 사용 요청 번들 입구 — build.sh 가 public/cone-usereq.js(window.TallyUseReq)로 묶는다. 글·판정은 useReq.js, 약속 위반 까닭 판정은 dbReqCut.js 의 cutNoticeOf 한 벌(검수앱 막힌 화면과 같은 손)
//  쓰는 것만 골라 싣는다(번들 20KB 한도)
export { USE_REQ_TEXT, USE_REQ_MEMO_MAX, REQ_PERM_MS, askNotifyPerm, buildUseReq, coneNoticeLines, useReqAttachTok, useReqCarryCut, useReqCutNotice, useReqHead, useReqLogLine, useReqLogPath, useReqNotifyNote, useReqPath, useReqPushToken, useReqSendFailText, useReqState, useReqView,
  CONE_WHO_MODES, CONE_SEND_LATER, coneDateTime, coneWhen, coneLeft, coneToInput, coneFromInput, coneInputText, conePhone, coneModeOf, coneWho, coneLimit, coneUntilWhy } from './useReq.js';
export { cutNoticeOf } from './dbReqCut.js';
