// 5.42 사용 요청 연막검사용 메모리 DB — 시험장 memfb.js 를 그대로 쓰되, 시험이 window.__ur542Fail 을 켜면 use_req 쓰기만 실패시킨다(«저장 실패를 화면에 알리는가»를 재려고)
import * as M from '../src/sandbox/memfb.js';
export * from '../src/sandbox/memfb.js';
const failing = (r) => typeof window !== 'undefined' && window.__ur542Fail && r && /^use_req(\/|$)/.test(String(r.path || ''));
export const set = (r, v) => (failing(r) ? Promise.reject(new Error('연막 — 저장 실패(일부러 낸 오류)')) : M.set(r, v));
export const remove = (r) => (failing(r) ? Promise.reject(new Error('연막 — 지우기 실패(일부러 낸 오류)')) : M.remove(r));
//  읽기 기록 — «첫 화면이 접속 기록을 읽지 않는가»·«소유자가 아니면 아무것도 읽지 않는가»를 재려고 읽은 자리를 window.__ur542Reads 에 남긴다
const reads = (typeof window !== 'undefined') ? (window.__ur542Reads = window.__ur542Reads || []) : [];
export const get = (r) => { reads.push(String(r && r.path)); return M.get(r); };
export const onValue = (r, ...a) => { reads.push('sub:' + String(r && r.path)); return M.onValue(r, ...a); };
