// TallyOne 1.0: 보조기능 허브(AuxPage) — 사용 매뉴얼·검수 용어집·영어 회화집·맛집 수첩·항차 건강 점검·
//   오늘의 브리핑 다시 보기·장비 번호 안내를 카드 그리드 한 화면에 모은 페이지 (판2 팀M 신설).
//   계약 — App이 <AuxPage inspector isChief isOwner voyages collectorHb />로 렌더. 모든 prop 옵셔널 방어.
//   화면 이동은 window.location.hash 직접 변경(#/food, #/health, #/). 라우트 등록(#/aux)은 팀K 소관.
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { isTester } from '../staffList.js';   // 1.79: 테스터 호칭
import { ChevronLeft, BookOpen, Languages, MessageCircle, Dices, Activity,
  Sun, Wrench, Search, X, RefreshCw, NotebookPen, Bell, BellOff, MessageSquareReply, QrCode } from 'lucide-react';   // TallyOne 1.1: 클로드 메모 아이콘 추가 / 1.22: 오답노트
import HelpModal from '../components/HelpModal.jsx';
import ContainerPhrasebook from '../components/ContainerPhrasebook.jsx';
import ClaudeMemoModal from '../components/ClaudeMemoModal.jsx';   // TallyOne 1.1: 클로드에게 메모 모달
import { HELP_DATA, HELP_COURSE } from '../data/helpData.js';
import { pushState, enablePush, disablePush, onPushChange, pushWasOn } from '../push.js';   // TallyOne 1.20: 폰 알림
import { pushCard } from '../pushRefresh.js';
import { buildGreetingMessage, fetchPyeongtaekWeather } from '../greeting.js';
import { heartbeatState, healthSummary } from '../health.js';
import { equipNumbersForPier, getEquipNumber } from '../utils.js';
import { shortVer } from '../verShort.js';
import { INSTALL_QR_SVG, INSTALL_QR_URL } from '../data/installQr.js';   // 4.14: 설치 QR
import { fbSubscribeFeedback } from '../firebase.js';   // TallyOne 1.22: 오답노트 — 내가 신고한 오답과 클로드 회신

// 테일윈드 정적 클래스 (동적 생성 금지 — purge 회피, HelpModal ACCENT 패턴과 동일)
const ACCENT = {
  amber:   { card: 'bg-gradient-to-br from-amber-900/40 to-ink-900 border-amber-700/40 hover:border-amber-500',     icon: 'text-amber-300',   title: 'text-amber-100' },
  emerald: { card: 'bg-gradient-to-br from-emerald-900/40 to-ink-900 border-emerald-700/40 hover:border-emerald-500', icon: 'text-emerald-300', title: 'text-emerald-100' },
  sky:     { card: 'bg-gradient-to-br from-sky-900/40 to-ink-900 border-sky-700/40 hover:border-sky-500',           icon: 'text-sky-300',     title: 'text-sky-100' },
  violet:  { card: 'bg-gradient-to-br from-violet-900/40 to-ink-900 border-violet-700/40 hover:border-violet-500',   icon: 'text-violet-300',  title: 'text-violet-100' },
  teal:    { card: 'bg-gradient-to-br from-teal-900/40 to-ink-900 border-teal-700/40 hover:border-teal-500',         icon: 'text-teal-300',    title: 'text-teal-100' },
  rose:    { card: 'bg-gradient-to-br from-rose-900/40 to-ink-900 border-rose-700/40 hover:border-rose-500',         icon: 'text-rose-300',    title: 'text-rose-100' },
  cyan:    { card: 'bg-gradient-to-br from-cyan-900/40 to-ink-900 border-cyan-700/40 hover:border-cyan-500',         icon: 'text-cyan-300',    title: 'text-cyan-100' },
  orange:  { card: 'bg-gradient-to-br from-orange-900/40 to-ink-900 border-orange-700/40 hover:border-orange-500',   icon: 'text-orange-300',  title: 'text-orange-100' },
  // TallyOne 1.1: 클로드에게 메모 카드용 (정적 문자열 유지 — purge 회피 규칙 동일)
  violetDeep: { card: 'bg-gradient-to-br from-violet-950/60 to-ink-900 border-violet-700/40 hover:border-violet-500', icon: 'text-violet-300', title: 'text-violet-100' },
};

// 시간대별 인사 한 줄 — 상단을 따뜻하게 (greeting.js의 시간대 구분과 같은 기준)
function greetLine(name) {
  const who = name ? `${name} 검수사님` : '검수사님';
  const h = new Date().getHours();
  if (h >= 5 && h < 9) return `${who}, 좋은 아침입니다 ☀️`;
  if (h >= 9 && h < 12) return `${who}, 오전 작업 화이팅입니다 💪`;
  if (h >= 12 && h < 14) return `${who}, 점심은 드셨나요 🍱`;
  if (h >= 14 && h < 18) return `${who}, 오후도 안전하게 부탁드립니다 🌤`;
  if (h >= 18 && h < 22) return `${who}, 오늘도 수고 많으십니다 🌆`;
  return `${who}, 야간 작업은 안전이 최우선입니다 🌙`;
}

// 카드 한 장 — 터치 타깃 충분히(min-h 104px, 전체가 버튼)
function AuxCard({ icon: Icon, accent, title, sub, badge, onClick }) {
  const a = ACCENT[accent] || ACCENT.sky;
  return (
    <button onClick={onClick}
      className={`text-left border-2 rounded-card p-3.5 min-h-[104px] flex flex-col transition active:scale-95 ${a.card}`}>
      <div className="flex items-start justify-between">
        <Icon className={`w-7 h-7 mb-2 ${a.icon}`} />
        {badge || null}
      </div>
      <div className={`text-sm font-black leading-snug ${a.title}`}>{title}</div>
      <div className="text-xxs text-dim-300 mt-0.5 leading-snug">{sub}</div>
    </button>
  );
}

// 서브뷰 공통 헤더 (뒤로 = 카드 그리드로 복귀)
function SubHeader({ title, onBack }) {
  return (
    <div className="flex items-center gap-1 mb-2">
      <button onClick={onBack} className="p-2.5 -ml-2 hover:bg-ink-750 rounded-pill" aria-label="뒤로">
        <ChevronLeft className="w-5 h-5 text-dim-200" />
      </button>
      <div className="text-base font-black text-dim-100">{title}</div>
    </div>
  );
}

// ── 검수 용어집 전용 뷰 — HelpModal 3단계 깊이의 terms를 1급으로 승격 ────────
function TermsView({ onBack }) {
  const [q, setQ] = useState('');
  const terms = HELP_DATA?.terms || [];
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return terms;
    return terms.filter(t =>
      String(t.term || '').toLowerCase().includes(s) || String(t.desc || '').toLowerCase().includes(s));
  }, [q, terms]);
  return (
    <div>
      <SubHeader title="검수 용어집" onBack={onBack} />
      <div className="relative mb-2.5">
        <Search className="w-4 h-4 text-dim-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="용어 검색 (예. POL, 트윈)"
          className="w-full h-11 pl-9 pr-9 bg-ink-800 border-2 border-line focus:border-emerald-500 focus:outline-none rounded-btn text-sm text-dim-100 placeholder-dim-400" />
        {q && (
          <button onClick={() => setQ('')} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-dim-300" aria-label="지우기">✕</button>
        )}
      </div>
      <div className="space-y-1.5">
        {list.map((t, i) => (
          <div key={i} className="bg-ink-800/50 border border-line rounded-btn px-3 py-2.5 flex gap-3">
            <div className="text-sm font-black text-emerald-300 mono shrink-0 min-w-[5.5rem]">{t.term}</div>
            <div className="text-xs sm:text-sm text-dim-200 leading-relaxed">{t.desc}</div>
          </div>
        ))}
        {list.length === 0 && (
          <div className="text-center text-xs text-dim-400 py-10">검색 결과가 없습니다.</div>
        )}
      </div>
    </div>
  );
}

// ── 장비 번호 안내 뷰 — Header의 부두별 호기 정보(utils.equipNumbersForPier)를 참고 카드로 ──
function EquipView({ onBack }) {
  const mine = getEquipNumber();   // localStorage — 실패 시 '' (utils 내부에서 방어)
  const piers = [
    { code: 'PCTC', label: 'PCTC (동부두 6~9번선석)', note: '갠트리 4대 운영' },
    { code: 'PNCT', label: 'PNCT (동부두 13~16번선석)', note: '갠트리 5대 운영 — 여객석 RORO 작업으로 1대 더' },
  ];
  return (
    <div>
      <SubHeader title="장비 번호 안내" onBack={onBack} />
      <div className="space-y-2.5">
        <div className="bg-ink-800/60 border border-line rounded-btn px-3 py-2.5 flex items-center gap-2">
          <Wrench className="w-4 h-4 text-orange-300 shrink-0" />
          <span className="text-xs text-dim-200">
            내가 저장한 호기 — {mine
              ? <b className="text-orange-200">{mine}</b>
              : <span className="text-dim-400">아직 없음 (상단 메뉴에서 선택하면 여기 표시됩니다)</span>}
          </span>
        </div>
        {piers.map(p => (
          <div key={p.code} className="bg-ink-900 border border-line rounded-btn p-3">
            <div className="text-sm font-black text-dim-100">{p.label}</div>
            <div className="text-xxs text-dim-400 mb-2">{p.note}</div>
            <div className="flex flex-wrap gap-1.5">
              {equipNumbersForPier(p.code).map(n => (
                <span key={n} className="px-2.5 py-1.5 rounded-pill bg-ink-800 border border-line text-xs font-bold text-orange-200 mono">{n}</span>
              ))}
            </div>
          </div>
        ))}
        <div className="text-2xs text-dim-500 leading-relaxed px-1">
          부두를 모르면 최대 기준(1~5호기)으로 봅니다. 작업 보고·워킹 리포트의 호기 선택과 같은 목록입니다.
        </div>
      </div>
    </div>
  );
}

// ── 오늘의 인사·날씨 브리핑 모달 — greeting.js 재사용, 하루 1회 자동 인사와 무관하게 수동 재열람 ──
// ─── TallyOne 1.22: 오답노트 — 검수사가 신고한 오답과 **클로드 회신을 검수사 화면에서** 본다 ───
//   종전에는 회신이 수석 대시보드에만 있었다. 검수사는 답이 왔는지조차 알 수 없었다
//   (검수사 지적 2026-08-07: "클로드님이 답장을 보낸걸 사용자가 볼수 없습니다").
function ClaudeReplyView({ inspector, isOwner = false, onBack }) {
  const [fb, setFb] = useState({});
  const [openKey, setOpenKey] = useState(null);
  useEffect(() => {
    let unsub = null;
    try { unsub = fbSubscribeFeedback(setFb); } catch (_) { /* 오프라인이면 빈 목록 */ }
    return () => { try { unsub && unsub(); } catch (_) { /* 구독 해제 실패는 무해 */ } };
  }, []);
  const rows = useMemo(() => {
    const arr = Object.entries(fb || {}).map(([k, v]) => ({ ...(v || {}), _key: k }));
    const mine = arr.filter(f => isOwner || !inspector || f.inspector === inspector);
    return mine.sort((a, b) => (b.ts || b.at || 0) - (a.ts || a.at || 0));
  }, [fb, inspector, isOwner]);
  const waiting = rows.filter(f => !f.claudeStatus && !f.resolved).length;

  const stTone = (st) => st === 'fixed'
    ? { box: 'border-emerald-700/50 bg-emerald-950/30', head: 'text-emerald-300', icon: '✅', label: '반영 완료' }
    : st === 'built' ? { box: 'border-sky-700/50 bg-sky-950/25', head: 'text-sky-300', icon: '📦', label: '수정 완료 · 배포 대기' }
    : st === 'wontfix' ? { box: 'border-line bg-ink-900/60', head: 'text-dim-200', icon: '↩', label: '수정 안 함' }
    : { box: 'border-sky-700/50 bg-sky-950/25', head: 'text-sky-300', icon: '🔧', label: '처리 예정' };

  return (
    <div className="space-y-2">
      <SubHeader title="오답노트 — 개발 회신" onBack={onBack} />
      <div className="text-xxs text-dim-300 px-1">
        신고 {rows.length}건 · 회신 대기 {waiting}건 {isOwner ? '· (전체 검수사)' : '· (내 신고분)'}
      </div>
      {rows.length === 0 && (
        <div className="text-xs text-dim-400 text-center py-6">신고한 오답이 없습니다.</div>
      )}
      {rows.map(f => {
        const t = stTone(f.claudeStatus || '');
        const when = new Date(f.ts || f.at || 0).toLocaleString('ko-KR', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
        return (
          <div key={f._key} className={`bg-ink-950 border rounded-pill p-2.5 ${f.resolved ? 'border-line opacity-70' : 'border-red-900/40'}`}>
            <div className="flex items-center gap-1.5 flex-wrap mb-1">
              <span className="text-2xs text-dim-400">{when}</span>
              {f.voyageVsl && <span className="text-2xs text-dim-400">{f.voyageVsl}</span>}
              <span className="text-3xs text-dim-500 mono">v{shortVer(f.appVersion) || '-'}</span>
            </div>
            <div className="text-xs text-amber-200 mono break-all mb-1">Q: {f.query}</div>
            {!f.claudeStatus && !f.claudeAnswer && (
              <div className="text-xxs text-dim-400 bg-ink-900/60 border border-line rounded px-2 py-1">
                🕐 개발 확인 대기 — 아직 회신이 없습니다
              </div>
            )}
            {(f.claudeAnswer || f.claudeStatus) && (
              <div className={`text-xxs rounded px-2 py-1.5 border leading-relaxed ${t.box}`}>
                {f.claudeAnswer && (
                  <div className="mb-1.5 pb-1.5 border-b border-line">
                    <div className="text-2xs font-bold text-amber-300 mb-0.5">💬 답</div>
                    <div className="text-xxs text-dim-100 whitespace-pre-wrap leading-snug">{f.claudeAnswer}</div>
                  </div>
                )}
                <div className={`font-bold ${t.head}`}>
                  {t.icon} 개발 — {t.label}
                  {f.claudeEta && f.claudeStatus !== 'fixed' && <span className="ml-1 text-dim-200">· {f.claudeEta}분 예정</span>}
                  {f.fixedVersion && f.claudeStatus === 'fixed' && <span className="ml-1 text-dim-200 mono">· {f.fixedVersion}</span>}
                </div>
                {f.claudePlan && <div className="text-dim-200 mt-0.5 whitespace-pre-wrap">{f.claudePlan}</div>}
              </div>
            )}
            <button onClick={() => setOpenKey(openKey === f._key ? null : f._key)}
              className="mt-1 text-2xs text-dim-400 hover:text-dim-200">
              {openKey === f._key ? '▼ 앱 답변 숨기기' : '▶ 그때 앱이 한 답 보기'}
            </button>
            {openKey === f._key && (
              <div className="mt-1 text-xxs text-dim-300 whitespace-pre-wrap leading-relaxed bg-ink-900/40 rounded p-2 max-h-40 overflow-y-auto">
                {f.answerText || '(없음)'}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function BriefingModal({ inspector, onClose }) {
  const [state, setState] = useState({ loading: true, msg: null, weatherOk: false });
  const load = async () => {
    setState({ loading: true, msg: null, weatherOk: false });
    let weather = null;
    try {
      weather = await fetchPyeongtaekWeather();   // 실패 시 null 반환 (throw 안 함)
    } catch (e) {
      weather = null;
    }
    const msg = buildGreetingMessage(inspector || '', weather);
    setState({ loading: false, msg, weatherOk: !!weather });
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);
  const { loading, msg, weatherOk } = state;
  return (
    <div className="fixed inset-0 z-[150] bg-black/70 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ink-900 border-2 border-sky-700/60 rounded-card w-full max-w-sm p-4 space-y-3" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <div className="font-black text-sky-200 flex items-center gap-2"><Sun className="w-5 h-5 text-amber-300" />오늘의 브리핑</div>
          <button onClick={onClose} className="p-2 hover:bg-ink-750 rounded-pill" aria-label="닫기">
            <X className="w-5 h-5 text-dim-300" />
          </button>
        </div>
        {loading ? (
          <div className="text-center text-xs text-dim-400 py-8">평택항 날씨를 조회하는 중...</div>
        ) : (
          <>
            <div className="space-y-1">
              {(msg?.lines || []).map((l, i) => (
                <div key={i} className={`leading-relaxed ${i === 0 ? 'text-base font-bold text-dim-100' : 'text-sm text-dim-100'}`}>{l}</div>
              ))}
            </div>
            {!weatherOk && (
              <div className="bg-amber-950/40 border border-amber-700/50 rounded-pill px-3 py-2 text-xxs text-amber-200 leading-relaxed">
                ⚠ 날씨 조회에 실패했습니다 — 네트워크 확인 후 아래 [다시 조회]를 눌러 주세요.
              </div>
            )}
            {weatherOk && (msg?.workForecast || []).length > 0 && (
              <div className="bg-ink-800/60 border border-line rounded-pill px-3 py-2">
                <div className="text-2xs font-black text-sky-300/80 mb-1">근무 시간대 예보</div>
                {msg.workForecast.map((l, i) => (
                  <div key={i} className="text-xs text-dim-100 mono leading-relaxed">{l}</div>
                ))}
              </div>
            )}
            <div className="text-2xs text-dim-500">하루 1회 자동 인사와 별개로 언제든 다시 볼 수 있어요.</div>
            <div className="flex gap-2">
              <button onClick={load} className="flex-1 h-11 rounded-pill bg-sky-800 hover:bg-sky-700 text-white text-sm font-bold flex items-center justify-center gap-1.5">
                <RefreshCw className="w-4 h-4" />다시 조회
              </button>
              <button onClick={onClose} className="flex-1 h-11 rounded-pill bg-ink-800 text-dim-200 text-sm font-bold">닫기</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// 4.14: 설치 QR — 다른 검수원 폰에 검수앱을 깔아 줄 때 사진을 찾지 않고 여기서 바로 보여 준다(검수사 2026-10-09 06:13).
function InstallQrModal({ onClose }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(INSTALL_QR_URL); setCopied(true); }
    catch (e) { setCopied(false); window.prompt('주소를 길게 눌러 복사하세요', INSTALL_QR_URL); }
  };
  return (
    <div className="fixed inset-0 z-[150] bg-black/70 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-ink-900 border-2 border-emerald-700/60 rounded-card w-full max-w-sm p-4 space-y-3" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <div className="font-black text-emerald-200 flex items-center gap-2"><QrCode className="w-5 h-5 text-emerald-300" />검수앱 설치 QR</div>
          <button onClick={onClose} className="p-2 hover:bg-ink-750 rounded-pill" aria-label="닫기"><X className="w-5 h-5 text-dim-300" /></button>
        </div>
        <div className="mx-auto rounded-card p-2" style={{ background: '#fff', width: 260, maxWidth: '100%' }}>
          <img alt="검수앱 설치 QR" style={{ width: '100%', display: 'block' }}
            src={'data:image/svg+xml;utf8,' + encodeURIComponent(INSTALL_QR_SVG)} />
        </div>
        <div className="text-xs text-dim-200 leading-relaxed text-center">설치할 폰의 카메라로 찍으면 그 폰에 맞는 설치 안내가 열립니다. 아이폰은 사파리, 갤럭시는 크롬으로 열면 됩니다.</div>
        <button onClick={copy} className="w-full py-3 rounded-btn bg-emerald-800 hover:bg-emerald-700 text-dim-100 font-bold text-sm">
          {copied ? '주소가 복사됐습니다' : '주소 복사하기 (카톡으로 보낼 때)'}
        </button>
      </div>
    </div>
  );
}

export default function AuxPage({ inspector, isChief = false, isOwner = false, voyages, collectorHb = null }) {
  const [view, setView] = useState('grid');        // 'grid' | 'terms' | 'equip'
  const [helpOpen, setHelpOpen] = useState(false);
  const [phraseOpen, setPhraseOpen] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);
  const [memoOpen, setMemoOpen] = useState(false);   // TallyOne 1.1: 클로드에게 메모 모달
  const [qrOpen, setQrOpen] = useState(false);   // 4.14: 설치 QR

  // TallyOne 1.20: 폰 알림(FCM) — 화면을 안 열어도 미회신 오답을 폰이 알려 준다.
  //   상태는 push.pushState 한 벌(허락·구독·서버 명단을 본 것) — 글은 pushRefresh.pushCard. 결과는 문구로 그대로 보여준다(조용한 실패 금지).
  const [pushSt, setPushSt] = useState(() => (pushWasOn() ? 'check' : 'off'));
  const [pushMsg, setPushMsg] = useState({ st: '', text: '' });   // 방금 누른 결과 — 그때의 상태에서만 보인다(상태가 바뀌면 옛 글을 보이지 않는다)
  const [pushBusy, setPushBusy] = useState(false);
  const pushSeq = useRef(0);   // 늦게 온 앞 확인이 새 상태를 덮지 않게
  useEffect(() => {
    const look = () => { const n = ++pushSeq.current; pushState(inspector).then((st) => { if (n === pushSeq.current) setPushSt(st); }); };
    look();
    const off = onPushChange(look);   // 뒤에서 되살리기가 끝나면 다시 본다
    const seen = () => { if (document.visibilityState === 'visible') look(); };   // 폰 설정에서 허락을 바꾸고 돌아왔을 때
    document.addEventListener('visibilitychange', seen);
    return () => { pushSeq.current++; off(); document.removeEventListener('visibilitychange', seen); };
  }, [inspector]);
  const togglePush = async () => {
    setPushBusy(true);
    try {
      let st = 'off', text = '폰 알림을 껐습니다.';
      if (pushSt === 'on') await disablePush(inspector);
      else {
        const r = await enablePush(inspector);
        if (r.ok) { st = 'on'; text = '✅ 켜졌습니다. 이 기기로 알림이 옵니다.'; }
        else { st = await pushState(inspector); text = '⚠ ' + r.reason; }
      }
      pushSeq.current++;
      setPushSt(st); setPushMsg({ st, text });
    } finally { setPushBusy(false); }
  };
  const pushUi = pushCard(pushSt, pushMsg.st === pushSt ? pushMsg.text : '');

  // 수집기 하트비트 상태 — 30초마다 경과 재계산 (HomePage와 같은 주기)
  const [now, setNow] = useState(Date.now());
  // TallyOne 1.22: 오답노트 배지 — 회신이 온 건수 / 아직 회신 없는 건수를 카드에 그대로 보여준다.
  const [fbAll, setFbAll] = useState({});
  useEffect(() => {
    let unsub = null;
    try { unsub = fbSubscribeFeedback(setFbAll); } catch (_) { /* 오프라인이면 빈 목록 */ }
    return () => { try { unsub && unsub(); } catch (_) { /* 구독 해제 실패는 무해 */ } };
  }, []);
  const { replyBadge, waitingBadge } = useMemo(() => {
    const arr = Object.values(fbAll || {}).filter(v => v && (isOwner || !inspector || v.inspector === inspector));
    return {
      replyBadge: arr.filter(v => v.claudeAnswer).length,
      waitingBadge: arr.filter(v => !v.claudeStatus && !v.resolved).length,
    };
  }, [fbAll, inspector, isOwner]);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);
  const hb = heartbeatState(collectorHb, now);
  const issueCount = useMemo(() => healthSummary(voyages).issueCount, [voyages]);

  const go = (hash) => { try { window.location.hash = hash; } catch (e) { /* SSR·테스트 환경 방어 */ } };

  // 보조기능은 전원 공개 — isChief/isOwner는 인사 옆 역할 표시에만 사용 (권한 게이트 없음)
  const isTesterName = isTester(inspector);   // 1.79: 표시 전용 — 권한은 isChief prop 그대로
  const roleTag = isOwner ? '소유자' : (isChief ? (isTesterName ? '테스터' : '수석') : '');   // 1.79: 테스터 호칭 분리

  const hbBadge = hb.state === 'ok'
    ? <span className="px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-700/50 text-emerald-300 text-2xs font-bold shrink-0">수집기 정상</span>
    : hb.state === 'down'
      ? <span className="px-1.5 py-0.5 rounded bg-red-950 border border-red-700/60 text-red-300 text-2xs font-bold shrink-0">수집기 끊김</span>
      : <span className="px-1.5 py-0.5 rounded bg-ink-800 border border-line text-dim-400 text-2xs font-bold shrink-0">기록 없음</span>;

  return (
    <div className="max-w-3xl mx-auto px-3 py-3 space-y-3">
      {/* 상단 — 홈 복귀 + 타이틀 */}
      <div className="flex items-center justify-between">
        <button onClick={() => go('#/')} className="flex items-center gap-1 py-2.5 pr-3 text-sm text-dim-300 hover:text-sky-300">
          <ChevronLeft className="w-4 h-4" />홈
        </button>
        <div className="font-black text-dim-100">🧰 보조기능</div>
        <div className="w-12" />
      </div>

      {/* 인사 한 줄 */}
      <div className="bg-ink-900/70 border border-line rounded-btn px-3.5 py-3 flex items-center gap-2">
        <span className="text-sm text-dim-100 leading-relaxed flex-1">{greetLine(inspector)}</span>
        {roleTag && <span className="px-1.5 py-0.5 rounded bg-amber-950 border border-amber-700/50 text-amber-300 text-2xs font-bold shrink-0">{roleTag}</span>}
      </div>

      {view === 'terms' ? (
        <TermsView onBack={() => setView('grid')} />
      ) : view === 'equip' ? (
        <EquipView onBack={() => setView('grid')} />
      ) : view === 'reply' ? (
        <ClaudeReplyView inspector={inspector} isOwner={isOwner} onBack={() => setView('grid')} />
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          <AuxCard icon={BookOpen} accent="amber" title="사용 매뉴얼"
            sub={`하루 작업 순서 ${(HELP_COURSE || []).length}단계 + 기능 사전`}
            onClick={() => setHelpOpen(true)} />
          <AuxCard icon={Search} accent="emerald" title="검수 용어집"
            sub={`현장 용어 ${(HELP_DATA?.terms || []).length}개 풀이 · 검색`}
            onClick={() => setView('terms')} />
          <AuxCard icon={Languages} accent="sky" title="영어 회화집"
            sub="외국 선원 응대 표현 · 음성 재생"
            onClick={() => setPhraseOpen(true)} />
          <AuxCard icon={Dices} accent="violet" title="평택항 맛집 수첩"
            sub="지역별·종류별 식당 · 지금 여는 곳 · 🎰 돌림판"
            onClick={() => go('#/food')} />
          <AuxCard icon={Activity} accent="teal" title="항차 건강 점검"
            sub={issueCount ? `⚠ 검증 필요 항차 ${issueCount}건` : '수집기·항차 자료 이상 점검'}
            badge={hbBadge}
            onClick={() => go('#/health')} />
          <AuxCard icon={Sun} accent="cyan" title="오늘의 브리핑"
            sub="인사 · 평택항 날씨 다시 보기"
            onClick={() => setBriefOpen(true)} />
          <AuxCard icon={Wrench} accent="orange" title="장비 번호 안내"
            sub="부두별 갠트리 호기 참고표"
            onClick={() => setView('equip')} />
          {/* TallyOne 1.20: 폰 알림 — 미회신 오답이 생기면 폰이 울린다. 화면을 열어 볼 필요가 없다. */}
          <AuxCard icon={pushUi.on ? Bell : BellOff} accent={pushUi.on ? 'teal' : 'orange'}
            title={pushBusy ? '처리 중…' : pushUi.title} sub={pushUi.sub}
            onClick={pushBusy || pushUi.still ? undefined : togglePush} />
          {/* TallyOne 1.22: 오답노트 — 내가 신고한 오답에 클로드가 뭐라고 답했는지 여기서 본다.
              종전엔 수석 대시보드에만 있어 검수사가 회신을 볼 수 없었다(검수사 지적 2026-08-07). */}
          <AuxCard icon={MessageSquareReply} accent="rose" title="오답노트"
            sub={replyBadge ? `개발 회신 ${replyBadge}건 · 눌러서 보기` : '내가 신고한 오답 · 개발 답'}
            badge={waitingBadge ? `대기 ${waitingBadge}` : null}
            onClick={() => setView('reply')} />
          {/* 4.14: 설치 QR — 다른 폰에 검수앱을 깔아 줄 때 */}
          <AuxCard icon={QrCode} accent="emerald" title="설치 QR"
            sub="다른 폰에 검수앱 깔아 주기 · 카메라로 찍으면 됩니다"
            onClick={() => setQrOpen(true)} />
          {/* TallyOne 1.1: 클로드에게 메모 — 발견한 문제·요청 기록, 클로드 세션이 나중에 처리 */}
          <AuxCard icon={NotebookPen} accent="violetDeep" title="개발 요청 · 미르에게 원함"
            sub="발견한 문제·개발 요청, 미르가 더 해줬으면 하는 것"
            onClick={() => setMemoOpen(true)} />
        </div>
      )}

      {view === 'grid' && (
        <div className="text-2xs text-dim-500 text-center flex items-center justify-center gap-1">
          <MessageCircle className="w-3 h-3" />보조기능은 모든 검수사에게 열려 있습니다
        </div>
      )}

      {/* 모달들 — HelpModal·ContainerPhrasebook은 open prop */}
      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} inspector={inspector} />
      <ContainerPhrasebook open={phraseOpen} onClose={() => setPhraseOpen(false)} />
      {briefOpen && <BriefingModal inspector={inspector} onClose={() => setBriefOpen(false)} />}
      {/* TallyOne 1.1: 클로드에게 메모 — AuxPage는 route·version prop이 없어 모달 내부 해시 파싱·APP_VERSION 폴백으로 동작 */}
      {qrOpen && <InstallQrModal onClose={() => setQrOpen(false)} />}
      {memoOpen && <ClaudeMemoModal inspector={inspector} onClose={() => setMemoOpen(false)} />}
    </div>
  );
}
