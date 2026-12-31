// 사진 보고 모달 (M3.5.6) - 실오류/데미지
import CnText from './CnText';   // 5.00-01: 컨 번호 한 벌 표기
import React, { useState } from 'react';
import { X, Camera, Send, AlertOctagon, AlertTriangle } from 'lucide-react';
import {
  shareWithPhoto,
  normalizeReportPhoto,
  buildSealErrorMessage,
  buildDamageMessage,
  DAMAGE_TYPES,
  DAMAGE_PARTS,
} from '../kakaoShare.js';
import { fbAddWorkReport, fbAddPhotoReport } from '../firebase.js';
import { canWorkNow, isAdminNow } from '../workChoice.js';   // 3.51: 조회만은 보고를 쓰지 않는다
import { viewCraneNow } from '../viewCrane.js';   // 5.76: 관리자 호기 보기
import { sealCheckOf, equipNumbersForPier, voyagePierOf } from '../utils.js';   // 4.49: 기존 실 = 신고 실(판정 한 벌)

// 서류 표기 — tallyReport.js 의 DMG_PART_LABEL 과 같은 값(미리보기용 사본)
const PART_DOC = {
  'ROOF': 'TOP PANEL', 'FLOOR': 'FLOOR', 'LEFT SIDE': 'L/SIDE PANEL', 'RIGHT SIDE': 'R/SIDE PANEL',
  'FRONT END': 'FRONT PANEL', 'BACK END/DOOR': 'REAR DOOR', 'DOOR HANDLE': 'DOOR HANDLE',
  'DOOR LATCH': 'DOOR LATCH', 'DOOR HINGE': 'DOOR HINGE', 'DOOR GASKET': 'DOOR GASKET',
  'CORNER POST': 'CORNER POST', 'LOCK ROD': 'LOCK ROD', 'SEAL': 'SEAL',
};

export default function PhotoReportModal({ open, type, c, voyageKey, voyage, equipNo, onClose, inspector = '' }) {   // 4.46: inspector — 보고에 보낸 사람 이름
  // type: 'seal_error' | 'damage'
  // M5.77: 사진 2장 (컨번호 사진 + 상세 사진 — 데미지부분 or 액츄얼실)
  const [cnPhotoBlob, setCnPhotoBlob] = useState(null);
  const [cnPhotoUrl, setCnPhotoUrl] = useState('');
  const [detailPhotoBlob, setDetailPhotoBlob] = useState(null);
  const [detailPhotoUrl, setDetailPhotoUrl] = useState('');
  const [damageTypes, setDamageTypes] = useState([]);
  const [damageParts, setDamageParts] = useState([]);
  const [note, setNote] = useState('');
  const [adminEquip, setAdminEquip] = useState('');   // 관리자(등록 없음)는 호기를 비워 두고 고른다 — 이 글·이 보고에만
  // TallyOne 1.10: 서류(CARGO DAMAGE REPORT)는 `L/SIDE PANEL 1 POINT DENTED ( 80 x 120 x 20 )` 형식이라
  //   POINT 수와 치수가 필요한데 앱이 안 받고 있었다. 둘 다 선택 입력 — 비우면 그 부분만 빠진다.
  const [points, setPoints] = useState('1');
  const [dimW, setDimW] = useState(''); const [dimH, setDimH] = useState(''); const [dimD, setDimD] = useState('');
  const [sealOrig, setSealOrig] = useState(() => { try { return (c && sealCheckOf(c).from) || c?.sl_orig || c?.sl || ''; } catch (e) { console.warn('[4.49 실번호] 사진 보고 기존실 판정 실패 — sl_orig·sl 로:', c && c.cn, e); return c?.sl_orig || c?.sl || ''; } });   // 4.49 감사(하-7): 기존 실 = 신고 실(판정 한 벌)
  const [sealNew, setSealNew] = useState('');
  const [sending, setSending] = useState(false);
  const [reading, setReading] = useState(0);   // 4.57-01: 사진을 JPEG 로 바꾸는 중인 장 수
  const pickSeq = React.useRef({ cn: 0, detail: 0 });
  const urlRef = React.useRef({ cn: '', detail: '' });
  React.useEffect(() => () => { try { URL.revokeObjectURL(urlRef.current.cn); URL.revokeObjectURL(urlRef.current.detail); } catch (e) { /* 이미 해제 */ } }, []);
  // M5.78: ref 불필요 — label 직접 클릭

  if (!open) return null;
  //  ★ 3.51: 조회만은 보고를 쓰지 않는다 — 열어서 채우다 저장이 막히면 «보냈다»고 오해한다. 들어올 때 말한다(검수사 «조회만으로는 아무 작업을 할수 없습니다. 보기만 할뿐»).
  if (!canWorkNow()) {   // 조회만·«보기만»만 막는다 — 관리자는 사진 보고를 호기 등록 없이 보낸다
    return (
      <div className="fixed inset-0 z-[70] bg-black/70 flex items-center justify-center p-4" onClick={onClose} data-view-only-report="1">
        <div className="bg-ink-900 border-2 border-sky-700 rounded-card p-5 max-w-sm w-full space-y-3 text-center" onClick={(e) => e.stopPropagation()}>
          <div className="text-base font-black text-sky-200">{viewCraneNow() ? `👁 ${viewCraneNow()}를 보기만 하고 있습니다` : '🔍 조회만으로 들어와 있습니다'}</div>
          <div className="text-xs text-dim-300 leading-relaxed">{viewCraneNow() ? '보기만 하는 동안에는 사진 보고를 넣지 않습니다. 보기를 끝내면 넣을 수 있습니다.' : <>보고는 기록되지 않습니다. 화면과 호기는 그대로 보실 수 있고, 작업하려면 헤더의 [🔍 조회만]을 눌러 작업자(선박·호기)로 바꾸세요.</>}</div>
          <button onClick={onClose} className="w-full py-3 rounded-pill bg-ink-800 border border-line text-dim-100 font-bold">닫기</button>
        </div>
      </div>
    );
  }

  const admin = isAdminNow();
  const equip = admin ? adminEquip : equipNo;   // 기기에 남은 옛 호기는 관리자에게 쓰지 않는다
  const vsl = voyage?.info?.vsl || '';
  const dims = [dimW, dimH, dimD].map(x => String(x).trim()).filter(Boolean).join(' x ');
  //  4.59-02: 항차는 보고를 올리는 모드를 따른다 — 양하=voy_d·선적=voy_l(WorkReportModal·ReportEditRow 와 같은 규칙).
  //  종전엔 늘 voy_l 이라 PCSZ(양하 2632E·선적 2633W)의 양하 데미지·실오류 문구가 전부 «2633W»(선적 항차)로 나갔다.
  const _info = voyage?.info || {};
  const voy = voyage?.mode === 'loading' ? (_info.voy_l || _info.voy || '')
    : voyage?.mode === 'discharge' ? (_info.voy_d || _info.voy || '')
    : (_info.voy_l || _info.voy || '');
  const cn = c?.cn || '';

  //  4.57-01: 고른 사진은 그 자리에서 JPEG 로 바꿔 쥔다(앨범 사진이 공유에서 빠지던 것 — kakaoShare.normalizeReportPhoto).
  //   읽는 동안(reading) 전송을 막고, 같은 칸에 연달아 고르면 마지막 것만 반영한다(pickSeq).
  const pickPhoto = (slot, setBlob, setUrl) => async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const mine = ++pickSeq.current[slot];
    setReading((n) => n + 1);
    try {
      const jpg = await normalizeReportPhoto(file);
      if (mine !== pickSeq.current[slot]) return;   // 그 사이 다른 사진을 골랐다
      const url = URL.createObjectURL(jpg);
      if (urlRef.current[slot]) URL.revokeObjectURL(urlRef.current[slot]);
      urlRef.current[slot] = url;
      setBlob(jpg);
      setUrl(url);
    } catch (err) {
      console.error('[PhotoReport] 사진 읽기 실패:', file.type, file.size, err);
      alert('⚠️ 이 사진을 읽지 못했습니다. 다른 사진을 고르거나 직접 촬영해 주세요.\n(' + (err?.message || err) + ')');
    } finally {
      setReading((n) => n - 1);
    }
  };
  const handleCnPhoto = pickPhoto('cn', setCnPhotoBlob, setCnPhotoUrl);
  const handleDetailPhoto = pickPhoto('detail', setDetailPhotoBlob, setDetailPhotoUrl);

  const togglePart = (code) => setDamageParts(p => p.includes(code) ? p.filter(x => x !== code) : [...p, code]);
  const toggleType = (code) => setDamageTypes(t => t.includes(code) ? t.filter(x => x !== code) : [...t, code]);

  const handleSend = async () => {
    // 검증을 명확히 - 어떤 게 빠졌는지 즉시 알려줌
    if (!cnPhotoBlob) {
      alert('⚠️ 컨테이너 번호 사진을 촬영하세요 (필수)');
      return;
    }
    if (!detailPhotoBlob) {
      alert(`⚠️ ${type === 'damage' ? '데미지 부분' : '액츄얼 실'} 사진을 촬영하세요 (필수)`);
      return;
    }
    if (type === 'damage' && damageTypes.length === 0) {
      alert('⚠️ 데미지 종류를 1개 이상 선택하세요');
      return;
    }
    if (type === 'seal_error' && !sealNew.trim()) {
      alert('⚠️ 발견된 실번호를 입력하세요');
      return;
    }

    setSending(true);
    try {
      const time = Date.now();
      let message = '';
      if (type === 'seal_error') {
        message = buildSealErrorMessage({
          vsl, voy, cn, sealOrig, sealNew, time, equip, note,
        });
      } else {
        message = buildDamageMessage({
          vsl, voy, cn, types: damageTypes, parts: damageParts, note, time, equip,
        });
      }

      // 1단계: 카톡 공유 먼저 (검수원에게 즉시 반응)
      console.log('[PhotoReport] 카톡 공유 시작', { message });
      // M5.77: 사진 2장 전송 (컨번호 + 상세)
      const result = await shareWithPhoto(message, [cnPhotoBlob, detailPhotoBlob], type === 'seal_error' ? '실오류' : '데미지');
      console.log('[PhotoReport] 카톡 공유 결과', result);
      if (result?.blocked) { setSending(false); return; }   // 4.57-01: 공유창이 안 열렸다 — 저장·닫기 없이 다시 누르게 한다(중복 저장 방지)

      // 2단계: Firebase 저장 (백그라운드, 실패해도 카톡은 이미 보냄)
      try {
        const toBase64 = (blob) => new Promise((res, rej) => {
          const r = new FileReader();
          r.onload = () => res(r.result);
          r.onerror = () => rej(new Error('파일 읽기 실패'));
          r.readAsDataURL(blob);
        });
        // TallyOne 1.8-13: **저장용은 축소한다.** 카메라 원본(1~2.8MB)을 base64 로 그대로 넣으면
        //   한 건이 수 MB 가 되고, 나중에 「수석 완료 저장」이 항차를 통째로 보관소에 복사할 때
        //   10~20MB 짜리 쓰기가 되어 연결이 끊긴다(2026-08-05 STMJ 2643E 실측 — 집 PC 유선인데
        //   "오프라인" 배너가 뜨고 완료 저장이 멈췄다).
        //   ⚠ 카톡으로 나가는 사진은 건드리지 않는다 — 위에서 이미 원본으로 공유했다.
        //     여기서 줄이는 건 **보관용**이고, 컨번호·손상은 1600px 로도 충분히 읽힌다.
        const shrink = async (blob) => {
          try {
            const { compressForReport } = await import('../mixerUpload.js');
            return await compressForReport(blob, 1600);
          } catch (e) {
            console.warn('[PhotoReport] 보관용 축소 실패 — 원본으로 저장합니다:', e);
            return blob;
          }
        };
        const cnB64 = await toBase64(await shrink(cnPhotoBlob));
        const detailB64 = await toBase64(await shrink(detailPhotoBlob));
        await fbAddPhotoReport(voyageKey, cnB64, {
          photoKind: 'cn',
          detailPhoto: detailB64,
          type, cn, mode: voyage?.mode || 'unknown',
          equip,
          ...(admin ? { by: inspector || '', reg: false } : {}),   // reg:false — 이름·호기 셈에서 뺀다(utils.isNoRegReport)
          damageTypes: type === 'damage' ? damageTypes : null,
          damageParts: type === 'damage' ? damageParts : null,
          points: type === 'damage' ? (String(points).trim() || null) : null,
          dims: type === 'damage' ? (dims || null) : null,
          sealOrig: type === 'seal_error' ? sealOrig : null,
          sealNew: type === 'seal_error' ? sealNew : null,
          note, message,
        });
        await fbAddWorkReport(voyageKey, {
          type, cn, equip, message, hasPhoto: true, by: inspector || '', ...(admin ? { reg: false } : {}),
        });
        console.log('[PhotoReport] Firebase 저장 완료');
      } catch (fbErr) {
        console.error('[PhotoReport] Firebase 저장 실패 (카톡은 이미 발송됨):', fbErr);
      }

      // 결과 안내
      if (result?.cancelled) {
        // 사용자가 공유창에서 취소
        // 모달은 그대로 두기
      } else if (result?.method === 'clipboard' || result?.method === 'alert') {
        // 클립보드 복사됨 - alert가 이미 뜸
        onClose();
      } else {
        // 정상 공유 완료
        onClose();
      }
    } catch (e) {
      console.error('[PhotoReport] 전송 오류:', e);
      alert('전송 중 오류: ' + (e?.message || e));
    } finally {
      setSending(false);
    }
  };

  const isError = type === 'seal_error';

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/80 p-0 md:p-4" onClick={onClose}>
      <div className="bg-ink-900 border-2 border-line rounded-t-2xl md:rounded-card w-full max-w-lg max-h-[95vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className={`sticky top-0 border-b border-line px-4 py-3 flex items-center justify-between ${isError ? 'bg-red-950' : 'bg-amber-950'}`}>
          <div className="flex items-center gap-2">
            {isError ? <AlertOctagon className="w-5 h-5 text-red-300"/> : <AlertTriangle className="w-5 h-5 text-amber-300"/>}
            <span className={`font-bold ${isError ? 'text-red-100' : 'text-amber-100'}`}>
              {isError ? '🚨 실오류 보고' : '⚠️ 데미지 보고'}
            </span>
            {equip && <span className="text-xs bg-ink-800 text-white px-2 py-0.5 rounded font-bold">{equip}</span>}
          </div>
          <button onClick={onClose} className="p-1 hover:bg-ink-750 rounded">
            <X className="w-5 h-5"/>
          </button>
        </div>

        <div className="p-4 space-y-3">
          {/* 컨번호 */}
          <div className="bg-ink-800 rounded-pill p-2">
            <div className="text-2xs text-dim-300 font-bold uppercase">컨번호</div>
            <div className="text-base font-bold mono text-dim-100"><CnText className="text-dim-100" cn={cn}/></div>
          </div>

          {admin && (
            <div>
              <div className="text-2xs text-dim-300 font-bold uppercase mb-1">카톡 글에 쓸 호기 (선택 — 호기 등록은 하지 않습니다)</div>
              <div className="flex gap-1">
                {equipNumbersForPier(voyagePierOf(_info)).map((x) => (
                  <button key={x} type="button" data-photo-equip={x} aria-pressed={adminEquip === x} onClick={() => setAdminEquip(adminEquip === x ? '' : x)}
                    className={`flex-1 py-2 rounded text-xs font-bold border ${adminEquip === x ? 'bg-emerald-800 border-emerald-500 text-emerald-100' : 'bg-ink-800 border-line text-dim-200'}`}>{x}</button>
                ))}
              </div>
            </div>
          )}

          {/* M5.78: label 직접 클릭 — PWA에서 button+ref.click()보다 안정적 */}
          {/* 사진 1: 컨테이너 번호 */}
          <div>
            <div className="text-xs font-bold text-amber-300 mb-1">📷 1/2 컨테이너 번호 (필수)</div>
            {cnPhotoUrl && (
              <div className="relative mb-1">
                <img src={cnPhotoUrl} alt="" className="w-full rounded-pill border-2 border-emerald-700"/>
                <div className="absolute top-1 right-1 bg-emerald-700 text-white text-2xs px-2 py-0.5 rounded font-bold">✓ 촬영됨</div>
              </div>
            )}
            <label className={`w-full block cursor-pointer rounded-pill font-bold text-white text-center flex items-center justify-center gap-2 ${
              cnPhotoUrl ? 'bg-ink-750 hover:bg-ink-700 py-2 text-xs' : (isError ? 'bg-red-700 hover:bg-red-600 py-5' : 'bg-amber-700 hover:bg-amber-600 py-5')
            }`}>
              <input type="file" accept="image/*" capture="environment" onChange={handleCnPhoto} className="hidden"/>
              <Camera className="w-5 h-5"/> {cnPhotoUrl ? '📷 다시 촬영' : '컨테이너 번호 촬영'}
            </label>
            {/* TallyOne 1.2: 찍어둔 사진 등록 — capture 강제로 앨범 선택이 막혀 있던 문제(2026-08-02 파손 보고 실패) */}
            <label className="w-full block cursor-pointer rounded-pill font-bold text-center py-2 mt-1 text-xs bg-ink-750 hover:bg-ink-700 text-dim-100">
              <input type="file" accept="image/*" onChange={handleCnPhoto} className="hidden"/>
              🖼 앨범에서 선택 (찍어둔 사진)
            </label>
          </div>

          {/* 사진 2: 상세 */}
          <div>
            <div className="text-xs font-bold text-amber-300 mb-1">📷 2/2 {isError ? '액츄얼 실 (필수)' : '데미지 부분 (필수)'}</div>
            {detailPhotoUrl && (
              <div className="relative mb-1">
                <img src={detailPhotoUrl} alt="" className="w-full rounded-pill border-2 border-emerald-700"/>
                <div className="absolute top-1 right-1 bg-emerald-700 text-white text-2xs px-2 py-0.5 rounded font-bold">✓ 촬영됨</div>
              </div>
            )}
            <label className={`w-full block cursor-pointer rounded-pill font-bold text-white text-center flex items-center justify-center gap-2 ${
              detailPhotoUrl ? 'bg-ink-750 hover:bg-ink-700 py-2 text-xs' : (isError ? 'bg-red-700 hover:bg-red-600 py-5' : 'bg-amber-700 hover:bg-amber-600 py-5')
            }`}>
              <input type="file" accept="image/*" capture="environment" onChange={handleDetailPhoto} className="hidden"/>
              <Camera className="w-5 h-5"/> {detailPhotoUrl ? '📷 다시 촬영' : (isError ? '액츄얼 실 촬영' : '데미지 부분 촬영')}
            </label>
            <label className="w-full block cursor-pointer rounded-pill font-bold text-center py-2 mt-1 text-xs bg-ink-750 hover:bg-ink-700 text-dim-100">
              <input type="file" accept="image/*" onChange={handleDetailPhoto} className="hidden"/>
              🖼 앨범에서 선택 (찍어둔 사진)
            </label>
          </div>

          {/* 실오류 입력 */}
          {isError && (
            <>
              <div>
                <div className="text-2xs text-dim-300 font-bold uppercase mb-1">기존 실번호</div>
                <input
                  type="text"
                  value={sealOrig}
                  onChange={e => setSealOrig(e.target.value.toUpperCase())}
                  placeholder="기존 실번호"
                  className="w-full bg-ink-800 border border-line-strong rounded px-3 py-2 text-sm mono text-dim-100 focus:outline-none focus:border-red-500"
                />
              </div>
              <div>
                <div className="text-2xs text-dim-300 font-bold uppercase mb-1">발견된 실번호</div>
                <input
                  type="text"
                  value={sealNew}
                  onChange={e => setSealNew(e.target.value.toUpperCase())}
                  placeholder="현장에서 발견한 실번호"
                  className="w-full bg-ink-800 border-2 border-red-700 rounded px-3 py-2 text-sm mono text-red-100 focus:outline-none focus:border-red-400"
                />
              </div>
            </>
          )}

          {/* 데미지 종류 (다중) */}
          {!isError && (
            <>
              <div>
                <div className="text-xs font-bold text-amber-300 mb-2">데미지 종류 (다중 선택)</div>
                <div className="grid grid-cols-2 gap-1">
                  {DAMAGE_TYPES.map(d => (
                    <label key={d.code} className={`flex items-center gap-1.5 px-2 py-1.5 rounded cursor-pointer text-xxs ${
                      damageTypes.includes(d.code) ? 'bg-amber-900/60 border border-amber-500' : 'bg-ink-800 hover:bg-ink-750'
                    }`}>
                      <input type="checkbox" checked={damageTypes.includes(d.code)} onChange={() => toggleType(d.code)} className="w-3.5 h-3.5"/>
                      <span className={`font-bold ${damageTypes.includes(d.code) ? 'text-amber-100' : 'text-dim-200'}`}>{d.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-amber-300 mb-2">부위 (다중 선택)</div>
                <div className="grid grid-cols-2 gap-1">
                  {DAMAGE_PARTS.map(p => (
                    <label key={p.code} className={`flex items-center gap-1.5 px-2 py-1.5 rounded cursor-pointer text-xxs ${
                      damageParts.includes(p.code) ? 'bg-amber-900/60 border border-amber-500' : 'bg-ink-800 hover:bg-ink-750'
                    }`}>
                      <input type="checkbox" checked={damageParts.includes(p.code)} onChange={() => togglePart(p.code)} className="w-3.5 h-3.5"/>
                      <span className={`font-bold ${damageParts.includes(p.code) ? 'text-amber-100' : 'text-dim-200'}`}>{p.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* TallyOne 1.10: 서류용 POINT·치수 — 비워도 된다(그 부분만 문구에서 빠진다) */}
              <div>
                <div className="text-xs font-bold text-amber-300 mb-2">
                  손상 개소 · 크기 <span className="font-normal text-dim-300">(선택 — 적으면 서류에 그대로 들어갑니다)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <input type="number" min="1" inputMode="numeric" value={points} onChange={e => setPoints(e.target.value)}
                    className="w-14 bg-ink-800 border border-line-strong rounded px-2 py-1.5 text-sm text-center text-dim-100 focus:outline-none focus:border-amber-500"/>
                  <span className="text-xxs text-dim-300 font-bold">POINT</span>
                  <span className="text-dim-500 mx-1">·</span>
                  <input type="number" inputMode="numeric" placeholder="가로" value={dimW} onChange={e => setDimW(e.target.value)}
                    className="w-16 bg-ink-800 border border-line-strong rounded px-2 py-1.5 text-sm text-center text-dim-100 focus:outline-none focus:border-amber-500"/>
                  <span className="text-dim-400">x</span>
                  <input type="number" inputMode="numeric" placeholder="세로" value={dimH} onChange={e => setDimH(e.target.value)}
                    className="w-16 bg-ink-800 border border-line-strong rounded px-2 py-1.5 text-sm text-center text-dim-100 focus:outline-none focus:border-amber-500"/>
                  <span className="text-dim-400">x</span>
                  <input type="number" inputMode="numeric" placeholder="깊이" value={dimD} onChange={e => setDimD(e.target.value)}
                    className="w-16 bg-ink-800 border border-line-strong rounded px-2 py-1.5 text-sm text-center text-dim-100 focus:outline-none focus:border-amber-500"/>
                </div>
                {(damageParts.length > 0 || damageTypes.length > 0) && (
                  <div className="mt-2 text-xxs text-dim-200 bg-ink-800/70 border border-line rounded px-2 py-1.5">
                    서류 문구 <span className="text-amber-200 font-bold">
                      {[damageParts.map(x => PART_DOC[x] || x).join(' & '),
                        String(points).trim() ? `${String(points).trim()} POINT` : '',
                        damageTypes.join(' & '),
                        dims ? `( ${dims} )` : ''].filter(Boolean).join(' ')}
                    </span>
                  </div>
                )}
              </div>
            </>
          )}

          {/* 추가 설명 */}
          <div>
            <div className="text-2xs text-dim-300 font-bold uppercase mb-1">추가 설명 (선택)</div>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder={isError ? '추가 설명' : '예: 좌측면 30cm 길이 손상'}
              rows={2}
              className="w-full bg-ink-800 border border-line-strong rounded px-3 py-2 text-sm text-dim-100 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="sticky bottom-0 bg-ink-900 border-t border-line p-3" style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))' }}>{/* 4.87-10: 아이폰 아래 막대에 단추가 가리지 않게(p-3 에 더한다) */}
          {/* 검증 상태 표시 */}
          {(() => {
            const missing = [];
            if (!cnPhotoBlob) missing.push('📷 컨번호 사진');
            if (!detailPhotoBlob) missing.push(`📷 ${type === 'damage' ? '데미지' : '액츄얼 실'} 사진`);
            if (type === 'damage' && damageTypes.length === 0) missing.push('데미지 종류');
            if (type === 'seal_error' && !sealNew.trim()) missing.push('발견 실번호');
            if (missing.length > 0) {
              return (
                <div className="mb-2 px-3 py-2 bg-red-950/40 border border-red-700/50 rounded text-xxs text-red-200 font-bold">
                  ⚠️ 입력 필요: {missing.join(', ')}
                </div>
              );
            }
            return (
              <div className="mb-2 px-3 py-2 bg-emerald-950/40 border border-emerald-700/50 rounded text-xxs text-emerald-200 font-bold">
                ✅ 전송 준비 완료
              </div>
            );
          })()}
          <button onClick={handleSend} disabled={sending || reading > 0}
            className={`w-full py-3 rounded-pill font-bold text-white flex items-center justify-center gap-2 ${
              isError ? 'bg-red-700 hover:bg-red-600 active:bg-red-800' : 'bg-amber-700 hover:bg-amber-600 active:bg-amber-800'
            } disabled:opacity-50`}>
            <Send className="w-5 h-5"/> {sending ? '전송 중...' : (reading > 0 ? '사진 읽는 중...' : '카톡으로 전송')}
          </button>
          <div className="text-2xs text-dim-400 text-center mt-1">
            💡 사진 위에 정보가 합성되어 한 장으로 카톡 발송
          </div>
        </div>
      </div>
    </div>
  );
}
