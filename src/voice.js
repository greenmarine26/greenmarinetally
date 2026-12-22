// V37 음성 함수 100% 이식 — 검증된 한 글자씩 한국어 발음
// 숫자: 공/일/이/삼/사/오/육/칠/팔/구
// 알파벳: 에이/비/씨/디/...
// M3.1: speak() 시 좌표 패턴(16-01-86)을 자동으로 한국어로 변환

import { spellPosString, currentVolume } from './utils.js';   // 2.40: 볼륨은 utils 단일 소스

// V7.99-15: 가장 자연스러운 한국어 TTS 목소리를 골라 캐시한다.
//   기존엔 u.lang='ko-KR'만 줘서 브라우저가 멋대로 첫 번째(보통 가장 기계적인)
//   목소리를 썼다 — 딱딱함의 주원인. getVoices()에서 향상된/네트워크 음성을 우선 선택.
//   getVoices는 비동기 로드라 onvoiceschanged로 갱신(앱 시작 시 1회 준비).
let _koVoice = null;        // 선택된 한국어 목소리 (없으면 null = 브라우저 기본)
let _koVoiceReady = false;
function pickKoreanVoice() {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const all = window.speechSynthesis.getVoices() || [];
    const ko = all.filter(v => v.lang && v.lang.toLowerCase().startsWith('ko'));
    if (!ko.length) return null;
    // 자연스러움 우선순위: 향상/네트워크 음성 → Google → 그 외 ko → 첫 번째
    const score = (v) => {
      const n = (v.name || '').toLowerCase();
      let s = 0;
      if (/enhanced|premium|natural|neural|wavenet|네트워크|향상/.test(n)) s += 4;
      if (/google/.test(n)) s += 3;            // 안드로이드 Google 한국어가 대체로 부드러움
      if (/yuna|nara|sora|시리|유나/.test(n)) s += 2; // iOS 한국어 음성명
      if (v.localService === false) s += 1;    // 네트워크 음성(대개 더 자연스러움)
      return s;
    };
    return ko.slice().sort((a, b) => score(b) - score(a))[0] || ko[0];
  } catch { return null; }
}
function ensureKoVoice() {
  if (_koVoiceReady) return _koVoice;
  _koVoice = pickKoreanVoice();
  if (_koVoice) _koVoiceReady = true;          // 잡히면 확정, 아니면 다음 호출에 재시도
  return _koVoice;
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  // 목소리 목록은 비동기로 채워짐 — 준비되면 한 번 더 선택
  try {
    window.speechSynthesis.onvoiceschanged = () => { _koVoiceReady = false; ensureKoVoice(); };
    ensureKoVoice();
  } catch { /* 음성 합성을 못 쓰는 기기 — 소리 없이 진행 */ }
}

const NUM_KO = ['공', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
const ALPHA_KO = {
  A: '에이', B: '비', C: '씨', D: '디', E: '이', F: '에프', G: '지',
  H: '에이치', I: '아이', J: '제이', K: '케이', L: '엘', M: '엠',
  N: '엔', O: '오', P: '피', Q: '큐', R: '알', S: '에스', T: '티',
  U: '유', V: '브이', W: '더블유', X: '엑스', Y: '와이', Z: '지',
};

// 한 글자씩 한국어로 풀어 읽기 (공백으로 구분)
export function spellKo(text) {
  if (!text) return '';
  return String(text).toUpperCase().split('').map(ch => {
    if (/\d/.test(ch)) return NUM_KO[parseInt(ch)];
    if (ALPHA_KO[ch]) return ALPHA_KO[ch];
    return ch;
  }).join(' ');
}

//  ★ 5.34 — 컨번호는 전체를 부른다(검수사 2026-12-01 14:05 «끝자리 네자리로 불러주면 검수원들이 앞자리 알파벳4자와 앞자리 3자리를 알수 있을까요?» ·
//    14:09 «표기는 전체를 다 보여줘야 합니다. 불러주는것은 다 불러줘야 합니다» · 14:11 «뒤도 마찬가지 입니다. 알파벳 + 3자리 + 4자리»).
//    열한 자(알파벳 4 + 숫자 7)면 «엠 에스 케이 유, 칠 팔 구, 공 구 일 공» 으로 알파벳·세 자리·네 자리를 끊어 읽는다. 열한 자가 아니면(자리 예약·끝자리만 아는 번호) 한 자씩.
//  ★ 5.35 — 컨번호의 알파벳 네 자는 **영어 음성**으로, 숫자는 한국어로 읽는다(검수사 2026-12-01 20:53 «알파벳 있는 소리가 어색합니다. 영어는 영어로 숫자는 한글로 읽어줘야 할듯 합니다»).
//    cnSpoken 이 알파벳 묶음 앞에 EN_MARK 를 붙이고, 발화를 만드는 자리(_enPiece)가 그 조각만 영어 발화로 바꾼다. 기기에 영어 음성이 없다고 확인되면 종전 한글 이름(«디, 더블유…»)으로 읽는다.
export const EN_MARK = '🔤';
let _enVoice = null; let _enVoiceReady = false; let _enNone = false;
function ensureEnVoice() {
  if (_enVoiceReady) return _enVoice;
  try {
    const all = (typeof window !== 'undefined' && window.speechSynthesis && typeof window.speechSynthesis.getVoices === 'function' && window.speechSynthesis.getVoices()) || [];
    if (!all.length) return null;   // 목록이 아직 안 왔다 — 언어만 en-US 로 걸고 다음에 다시 본다
    const en = all.filter((v) => v.lang && /^en/i.test(v.lang));
    if (!en.length) { _enNone = true; _enVoiceReady = true; return null; }
    const score = (v) => (/^en[-_]us/i.test(v.lang) ? 4 : 0) + (/google/i.test(v.name || '') ? 2 : 0) + (v.localService ? 1 : 0);   // 글자 넷은 짧다 — 기기 안 음성이 지연이 적다
    _enVoice = en.slice().sort((a, b) => score(b) - score(a))[0]; _enVoiceReady = true; return _enVoice;
  } catch (e) { console.warn('[소리] 영어 음성 고르기 실패', e); return null; }
}
//  표식 뒤에는 **원문 알파벳**(«D, W, S, U»)이 온다 — 한글 이름에서 되돌리지 않는다(G 와 Z 가 둘 다 «지» 라 되돌릴 수 없다 · 감사 2026-12-01).
export function _enPiece(pz) {
  const t = String(pz == null ? '' : pz);
  if (t.indexOf(EN_MARK) < 0) return { text: t, en: false, voice: null };
  const raw = t.split(EN_MARK).join('').replace(/^[\s,]+/, '').trim();
  const ko = raw.replace(/[A-Za-z]/g, (ch) => ALPHA_KO[ch.toUpperCase()] || ch);
  const voice = ensureEnVoice();
  if (_enNone || t.trim().indexOf(EN_MARK) !== 0 || !/^[A-Z](,\s*[A-Z])*$/.test(raw)) return { text: ko, en: false, voice: null };
  return { text: raw, en: true, voice };
}
export const CN_GAP = ' ⏸ ';   // 발화를 나누는 표식 — 소리로 읽히지 않는다(나눈 뒤 버린다)
const _gapSplit = (t) => String(t == null ? '' : t).split('⏸').map((x) => x.replace(/^[\s,.]+|[\s,]+$/g, '').trim()).filter(Boolean);
//  ★ 5.34-02 — 컨번호를 부르는 속도는 검수원이 고른다(느리게·보통·빠르게). 5.34-01 의 1.0 고정은 «지금은 너무 느려요»(검수사 2026-12-01 19:23), 그 앞의 1.3~1.5 는 «템포도 한단계 느리게».
//    귀로 맞추는 값이라 판을 올릴 때마다 고치지 않게 기기에 기억한다(gm_cn_rate_step). 기본은 보통.
export const CN_RATES = [['느리게', 1.0], ['보통', 1.2], ['조금 빠르게', 1.3], ['빠르게', 1.4]];   // 5.35: «지금의 보통보다는 빠르고 빠르게보다는 조금 늦은 버전»(검수사 2026-12-01 20:53)
let _cnRateMem = null;   // 5.35: 저장이 막힌 기기에서도 고른 속도가 그 자리에서는 먹게 메모리에 한 벌
//    5.35: 단계가 셋에서 넷으로 늘었다 — 5.34-02 에 «빠르게»(2)를 고른 기기는 한 번만 3 으로 옮긴다(gm_cn_rate_v). 저장값이 먼저고, 저장을 못 읽을 때만 메모리 값.
function _cnRateMigrate() { try { if (localStorage.getItem('gm_cn_rate_v') === '2') return; if (localStorage.getItem('gm_cn_rate_step') === '2') localStorage.setItem('gm_cn_rate_step', '3'); localStorage.setItem('gm_cn_rate_v', '2'); } catch (e) { /* 저장을 못 쓰는 기기 — 옮길 값도 없다 */ } }
export function cnRateStep() { try { _cnRateMigrate(); const r = localStorage.getItem('gm_cn_rate_step'); const v = Number(r); if (r == null && _cnRateMem != null) return _cnRateMem; return r != null && r !== '' && v >= 0 && v < CN_RATES.length && Number.isInteger(v) ? v : 1; } catch (e) { return _cnRateMem != null ? _cnRateMem : 1; } }
export function cnRate() { return CN_RATES[cnRateStep()][1]; }
export function setCnRateStep(i) { const L = CN_RATES.length; const n = ((Number(i) % L) + L) % L; _cnRateMem = Number.isFinite(n) ? n : 1; try { localStorage.setItem('gm_cn_rate_step', String(_cnRateMem)); localStorage.setItem('gm_cn_rate_v', '2'); } catch (e) { console.warn('[소리] 속도 기억 실패(이 화면에서는 고른 속도로 부른다)', e); } try { window.dispatchEvent(new CustomEvent('gm-cn-rate')); } catch (e) { /* 화면 없는 곳(검사) */ } return cnRateStep(); }
export function cnSpoken(cn) {
  if (/^__/.test(String(cn || ''))) return '번호 없는 자리';   // 자리표(__SLOT_·__BOOK_)는 번호가 아니다
  const s = String(cn || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const m = s.match(/^([A-Z]{4})(\d{3})(\d{4})$/);
  //  ★ 5.34-01 — 글자마다 쉼표로 끊는다. 붙여 읽으면 «일 일 공» 이 «일 이 공» 으로, «씨 비 엘 유» 가 «씨 피 에이 유» 로 들렸다(검수사 2026-12-01 18:07 «발음이 정확하지 않습니다» — CBLU1107945 를 받아쓰기 앱이 «cpau 120 7945» 로 적음).
  const sp = (t) => spellKo(t).split(' ').join(', ');
  //  ★ 5.34-02 — 묶음(알파벳 네 자 · 세 자리 · 네 자리) 사이는 쉼표가 아니라 **발화 경계**(CN_GAP)다. 글자 사이 쉼과 묶음 사이 쉼이 비슷해
  //    «DWSU 240 0750» 이 «DW SU2 400 750» 으로 들렸다(검수사 2026-12-01 19:22 «원칙은 DWSU 2400 750 또는 DWSU 240 0750»). speak·speakLong·speakContainer 가 CN_GAP 에서 발화를 나눠 큐에 쌓는다.
  return m ? `${CN_GAP}${EN_MARK}${m[1].split('').join(', ')}${CN_GAP}${sp(m[2])}${CN_GAP}${sp(m[3])}` : sp(s);   // 5.35: 알파벳 묶음은 앞말과도 끊어 영어 발화로
}
//  트윈 — «앞 … , 뒤 …» 둘 다 전체.
export function twinSpoken(front, back) { return `앞${CN_GAP}${cnSpoken(front)}${CN_GAP}뒤${CN_GAP}${cnSpoken(back)}`; }
//  문장 속 열한 자 컨번호를 읽는 말로 바꾼다 — 미르 답·알림 문구를 소리로 읽을 때(speak·speakLong 이 부른다). 영문 낱말로 읽거나 숫자를 천만 단위로 읽지 않게.
const CN_IN_SPEECH = /(?<![A-Z0-9])([A-Z]{4}\d{7})(?![0-9])/g;
export function spellCnInText(text) { return String(text == null ? '' : text).replace(CN_IN_SPEECH, (m) => `${CN_GAP}${cnSpoken(m)}${CN_GAP}`); }

// 음성 인식용: 한국어 숫자 → 아라비아
const KOR_DIGITS_RECOGNIZE = [
  ['영','0'],['공','0'],['일','1'],['이','2'],['삼','3'],['사','4'],
  ['오','5'],['육','6'],['칠','7'],['팔','8'],['구','9'],
  ['하나','1'],['둘','2'],['셋','3'],['넷','4'],['다섯','5'],
  ['여섯','6'],['일곱','7'],['여덟','8'],['아홉','9'],['열','']
];

//  3.71: 말한 숫자 전부(자르지 않는다) — 엠티실 뒷 세 자리·여섯 자리를 받는 esealVoice 가 쓴다. parseSpokenDigits 는 이것의 뒤 4자리다.
export function spokenDigitsRaw(text) {
  if (!text) return '';
  let s = text.toLowerCase();
  const ENG = [['zero','0'],['oh','0'],['one','1'],['two','2'],['three','3'],
               ['four','4'],['five','5'],['six','6'],['seven','7'],['eight','8'],['nine','9']];
  for (const [k, v] of ENG) s = s.split(k).join(v);
  s = s.replace(/\s+/g, '');
  const sorted = [...KOR_DIGITS_RECOGNIZE].sort((a,b) => b[0].length - a[0].length);
  for (const [k, v] of sorted) s = s.split(k).join(v);
  const matches = s.match(/\d+/g);
  if (!matches) return '';
  return matches.join('');
}
//  5.28 건의(보통 23 · 2차 60) — 말 속의 한글 숫자 낱말(«사칠이일 어디»)을 숫자로 바꾼다. 낱말 전체가 숫자 소리이고 4~11자일 때만(«이삼일» 같은 말은 그대로).
const _KD = { 공: '0', 영: '0', 일: '1', 이: '2', 삼: '3', 사: '4', 오: '5', 육: '6', 륙: '6', 칠: '7', 팔: '8', 구: '9' };
export function spokenDigitsInText(text) {
  const KEEP = /^(?:사이사이|삼삼오오|일일이|오일오일|이삼일일)$/;   // 숫자 소리로만 된 우리말
  return String(text || '').replace(/(^|[\s,.?!])([공영일이삼사오육륙칠팔구]{4,11})(?=$|[\s,.?!])/g, (m, p, w) => (KEEP.test(w) ? m : p + [...w].map((ch) => _KD[ch]).join('')));
}
export function parseSpokenDigits(text) {
  const allDigits = spokenDigitsRaw(text);
  if (allDigits.length >= 4) return allDigits.slice(-4);
  return allDigits;
}

// 일반 텍스트 음성 (디바운스 X — V37처럼 즉시)
// M3.1: 좌표 패턴(16-01-86) 발견 시 "십육번 베이 공일에 팔육"으로 자동 변환
// M5.20: priority='high'면 현재 'high' 음성을 cancel 못 함 (완료 음성 보호용)
//   - speakDone은 priority='high'로 호출 → 진단/검색 음성이 와도 끊기지 않음
//   - 일반 speak (opts 없이)는 기존 동작 그대로 (새 음성이 이전 cancel)
let currentSpeakPriority = null;  // 현재 출력 중인 음성의 priority

export function speak(text, opts = {}) {
  if (!text) return;
  //  2.40: 「소리 끔」이면 말하지 않는다. 검수사가 미르에게 «조용히 해» 라고 할 수 있다.
  if (opts.volume == null && currentVolume() === 0) return;
  try {
    const isHigh = opts.priority === 'high';
    if (window.speechSynthesis.speaking && !opts.append) {
      // 현재 'high' 음성이 출력 중이고 새 음성은 'high'가 아니면 무시 (높은 우선순위 보호)
      if (currentSpeakPriority === 'high' && !isHigh) {
        return;
      }
      window.speechSynthesis.cancel();
    }
    currentSpeakPriority = isHigh ? 'high' : null;
    // M3.1: 좌표 자동 한국어화 (AI 답변 등 자유 텍스트에서 좌표를 자연스럽게 읽기)
    let spoken = spellPosString(spellCnInText(text));   // 5.34: 문장 속 컨번호는 전체를 끊어 읽는다
    // V8.13: 붙어 있는 4자리 이상 연속 숫자(컨번호 끝자리)는 한 자 한 자 또박또박 읽는다.
    //   "1250"→"일 이 오 공". 수량(20대)·시각(17시)·온도(18도)·베이(38번)는 1~3자리라 보존.
    //   좌표(spellPosString)가 먼저 처리된 뒤라 좌표 숫자와 충돌 없음.
    spoken = spoken.replace(/\d{4,}/g, m => m.split('').map(d => NUM_KO[parseInt(d)]).join(' '));
    //  5.34-02: CN_GAP 에서 발화를 나눠 차례로 큐에 쌓는다(묶음 사이가 또렷이 끊긴다 · 한 덩이가 길어 잘리는 일도 없다). 표식이 없으면 종전처럼 한 발화.
    const pieces = _gapSplit(spoken);
    if (!pieces.length) { currentSpeakPriority = null; return; }
    // V7.99-15: 골라둔 자연스러운 한국어 목소리 적용 (없으면 브라우저 기본 — 회귀 없음)
    const kov = ensureKoVoice();
    pieces.forEach((pz, i) => {
      const z = _enPiece(pz); const u = new SpeechSynthesisUtterance(z.text);
      u.lang = z.en ? 'en-US' : 'ko-KR';
      if (z.en) { if (z.voice) u.voice = z.voice; } else if (kov) u.voice = kov;
      // V7.99-15: 대화 모드 — 검수 호출은 빠르게(기본 1.3), 말 거는 대화는 느긋·부드럽게.
      if (opts.conversational) {
        u.rate = opts.rate || 1.0;
        u.pitch = opts.pitch || 1.08;   // 살짝 높여 덜 무뚝뚝하게
      } else {
        u.rate = opts.rate || 1.3;
        u.pitch = opts.pitch || 1.0;
      }
      //  2.40: 종전엔 여기 1.0 이 박혀 있어 소리를 줄일 방법이 없었다.
      //    ⚠ opts.volume 을 명시로 넘긴 호출부는 그대로 존중한다(회귀 없음).
      u.volume = opts.volume != null ? opts.volume : currentVolume();
      if (i === pieces.length - 1) {
        u.onend = () => { currentSpeakPriority = null; };
        u.onerror = () => { currentSpeakPriority = null; };
      }
      window.speechSynthesis.speak(u);
    });
  } catch (e) { currentSpeakPriority = null; }
}

//  ★ 2.65 — **여러 토막을 차례로 끝까지 읽는다** (브리핑 낭독).
//    ⚠ 크롬은 한 덩이가 길면 15초쯤에서 잘라 먹는다 — 그래서 한 문장에 몰아넣지 않고
//      토막마다 발화를 만들어 **큐에 쌓는다**(엔진이 차례로 읽는다).
//    ⚠ 크롬은 큐가 길면 스스로 멈추기도 한다 — 읽는 동안 resume() 을 8초마다 두드린다(keepalive).
//    우선순위 'high' 로 잡아 진단·알림 음성이 낭독을 중간에 자르지 못하게 한다.
//    검수사가 새 질문을 하면 그때는 stopSpeak() 로 멈추고 새 답을 읽는다.
let _keepAlive = null;
function _clearKeepAlive() { if (_keepAlive) { clearInterval(_keepAlive); _keepAlive = null; } }

export function speakLong(lines, opts = {}) {
  const arr0 = (Array.isArray(lines) ? lines : String(lines || '').split('\n')).map((x) => String(x || '').trim()).filter(Boolean);
  const arr = arr0.flatMap((x) => _gapSplit(spellCnInText(x)));   // 5.34-02: 컨번호 묶음은 따로 발화
  if (!arr.length) return;
  if (opts.volume == null && currentVolume() === 0) return;   // 2.40: 「소리 끔」이면 말하지 않는다
  try {
    stopSpeak();
    currentSpeakPriority = 'high';
    const kov = ensureKoVoice();
    const vol = opts.volume != null ? opts.volume : currentVolume();
    arr.forEach((line, i) => {
      let spoken = spellPosString(line);   // 5.34-02: 컨번호는 위에서 이미 풀었다
      spoken = spoken.replace(/\d{4,}/g, (m) => m.split('').map((d) => NUM_KO[parseInt(d)]).join(' '));
      const z = _enPiece(spoken); const u = new SpeechSynthesisUtterance(z.text);
      u.lang = z.en ? 'en-US' : 'ko-KR';
      if (z.en) { if (z.voice) u.voice = z.voice; } else if (kov) u.voice = kov;
      u.rate = opts.rate || 1.15;   // 낭독은 조회 안내(1.3)보다 조금 느리게 — 받아 적을 수 있게
      u.pitch = opts.pitch || 1.0;
      u.volume = vol;
      if (i === arr.length - 1) {
        u.onend = () => { _clearKeepAlive(); currentSpeakPriority = null; };
        u.onerror = () => { _clearKeepAlive(); currentSpeakPriority = null; };
      }
      window.speechSynthesis.speak(u);
    });
    _clearKeepAlive();
    _keepAlive = setInterval(() => {
      try {
        if (!window.speechSynthesis.speaking && !window.speechSynthesis.pending) { _clearKeepAlive(); currentSpeakPriority = null; return; }
        window.speechSynthesis.resume();
      } catch (e) { _clearKeepAlive(); }
    }, 8000);
  } catch (e) { _clearKeepAlive(); currentSpeakPriority = null; }
}

// 컨테이너 음성 — V37 speakContainer 100% 이식
// 컨번호, 실번호, 위치, X-RAY 모두 안내
export function speakContainer(c, opts = {}) {
  if (!c) return;
  try {
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }

    const cn = c.cn || '';
    const cnSpokenTxt = cnSpoken(cn || c.l4);   // 5.34: 전체

    const parts = [];

    // X-RAY 우선 안내
    if (opts.xray) {
      parts.push('엑스레이 대상');
    }

    // 컨번호 전체(5.34)
    parts.push(cnSpokenTxt);

    // 위치 (M3.1: 베이는 정수, row/tier는 자릿수별 발음)
    if (c.bay) {
      const bayN = parseInt(c.bay, 10);
      if (!isNaN(bayN)) parts.push(`${bayN}번 베이`);
      if (c.row) parts.push(spellKo(c.row) + '에');
      if (c.tier) parts.push(spellKo(c.tier));
    }

    // 실번호 (있으면)
    if (c.sl && c.sl.trim()) {
      parts.push(`실번호 ${spellKo(c.sl.trim())}`);
    } else if (c.eseal && String(c.eseal).trim().length >= 4) {
      // V9.20-02: 엠티실도 읽어준다 (엠티에 실 붙는 선박 — 사용자 요청)
      parts.push(`엠티실 ${spellKo(String(c.eseal).trim())}`);
    }

    // 특수 화물
    if (c.dg) parts.push(`디지`);
    if (c.mkcon) parts.push('제작 컨테이너');   // V9.23: 컨 자체가 상품(빈 컨)
    if (c.rf && c.rfdry) parts.push('리퍼드라이 넌플러그');   // V9.20-03
    else if (c.rf && c.tmp) parts.push(`리퍼 ${c.tmp}도`);
    else if (c.rf && !c.mkcon) parts.push('리퍼');
    if (c.fr) parts.push('에프알');
    if (c.ot) parts.push('오티');
    if (c.tk) parts.push('탱크');

    // POD (선적 모드일 때 유용)
    if (opts.suffix) parts.push(opts.suffix);

    const kov = ensureKoVoice();   // V7.99-15: 자연스러운 한국어 목소리 적용
    _gapSplit(parts.join(', ')).forEach((pz) => {   // 5.34-02: 컨번호 묶음마다 발화를 나눈다
      const z = _enPiece(pz); const u = new SpeechSynthesisUtterance(z.text);
      u.volume = currentVolume();   // 2.40: 이 갈래도 같은 단일 소스를 쓴다
      u.lang = z.en ? 'en-US' : 'ko-KR';
      if (z.en) { if (z.voice) u.voice = z.voice; } else if (kov) u.voice = kov;
      u.rate = opts.rate || cnRate();   // 5.34-02
      u.pitch = 1.0;
      window.speechSynthesis.speak(u);
    });
  } catch (e) { /* 음성 합성 실패는 무해(소리만 안 난다) */ }
}

// 검수 완료 — 짧고 빠르게
// M5.20: priority='high'로 보호 — 진단/검색 등 다른 음성이 와도 끊기지 않음
//  ★ 5.34 — 두 대 이상은 한 번에 이어 부른다. 전체 번호는 한 대에 3~4초라, 종전처럼 0.9초 간격으로 따로 부르면 뒤 컨이 앞 컨을 끊는다(감사).
//  5.64: 완료 음성 끝에 한 번 붙는 말(키자리 «아래는 키자리입니다») — 화면(KeySlotNotice.KeySlotHost)이 넣는다. 없으면 종전 그대로.
let _doneSuffix = null;
export function setDoneSuffix(fn) { _doneSuffix = typeof fn === 'function' ? fn : null; }
const _sfx = (cns) => { try { const t = _doneSuffix ? _doneSuffix(cns) : ''; return t ? `${CN_GAP}${t}` : ''; } catch (e) { return ''; } };
export function speakDoneMany(cns) {
  const a = (cns || []).filter(Boolean);
  if (!a.length) return;
  speak(`${a.map((x) => cnSpoken(x)).join(CN_GAP)}${CN_GAP}완료${_sfx(a)}`, { rate: cnRate(), priority: 'high' });
}
export function speakDone(c) {
  if (!c) return;
  speak(`${cnSpoken(c.cn || c.l4 || '')}${CN_GAP}완료${_sfx([c.cn])}`, { rate: cnRate(), priority: 'high' });
}


export function stopSpeak() {
  //  2.65: 낭독(speakLong) 의 keepalive 와 우선순위도 같이 내린다 — 안 내리면 다음 음성이 막힌다.
  try { _clearKeepAlive(); currentSpeakPriority = null; window.speechSynthesis.cancel(); } catch { /* 무시 */ }
}

// 음성인식(STT) 항만 용어 교정 — 크롬 STT가 도메인 단어를 일반어로 오인식하는 것 보정 (V7.56)
//   예: 양하→양아/양화/향하, 선적→성적, 베이→배이. 보수적 치환만 (일반 대화어 오염 금지).
const SPEECH_FIX_MAP = [
  [/양\s*아|양화|향하|얀하/g, '양하'],
  [/성적/g, '선적'],
  [/(\d)\s*번\s*배(?![이가])/g, '$1번 베이'],
  [/배이|배\s*이|베\s*이|뱅이/g, '베이'],
  [/니퍼|리포(?!트)|리퍼드/g, '리퍼'],
  [/엑스래이|엑스 래이/g, '엑스레이'],
  [/콘테이너|컨태이너|컨테이나/g, '컨테이너'],
  [/댁콘|대크콘|덱콘|데크\s+콘/g, '데크콘'],
  [/코끼리\s+콘/g, '코끼리콘'],
  [/홀드\s+콘|홀두콘|올드콘/g, '홀드콘'],
  [/홀두/g, '홀드'],
  [/갑반/g, '갑판'],
  [/앰티|엠\s+티/g, '엠티'],
];
const SPEECH_DOMAIN_WORDS = ['양하','선적','베이','리퍼','엑스레이','위험물','엠티','풀','컨테이너','갑판','홀드','데크콘','코끼리콘','홀드콘','피트','몇','위치','어디','남','모자','전체','완료'];
export function fixSpeechDomain(text) {
  let t = String(text || '');
  for (const [re, to] of SPEECH_FIX_MAP) t = t.replace(re, to);
  return t;
}
// STT 후보들 중 항만 용어가 가장 많이 든 후보 선택 (교정 후 반환)
export function pickSpeechAlternative(alts) {
  const list = (alts || []).filter(Boolean);
  if (!list.length) return '';
  let best = fixSpeechDomain(list[0]), bestScore = -1;
  for (const a of list) {
    const fixed = fixSpeechDomain(a);
    let score = 0;
    for (const w of SPEECH_DOMAIN_WORDS) if (fixed.includes(w)) score++;
    if (score > bestScore) { bestScore = score; best = fixed; }
  }
  return best;
}
