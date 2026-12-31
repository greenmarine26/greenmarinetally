// 업로드(자료) 탭 새 그림 — 지금은 옛 그림과 같은 모양이다. 저장·셈·판정은 src/data-tab/useDataTab.js 한 벌.
import React from 'react';
import { shortVer } from '../verShort.js';
import VoyFixWidget from '../components/VoyFixWidget.jsx';
import TestLabModal from '../components/TestLabModal.jsx';
import StowageReviewModal from '../components/StowageReviewModal.jsx';
import MailboxFilePicker from '../components/MailboxFilePicker.jsx';
import { FileText, FileSpreadsheet } from 'lucide-react';
import ConflictReviewModal from '../components/ConflictReviewModal.jsx';
import ChoiceModal from '../components/ChoiceModal.jsx';

//  등록 한 칸(그림) — 파일 가르기·올리기와 그 상태는 속(useOneDrop). 여기는 받은 값(drop)을 그리기만 한다.
export function OneDropBox({ drop }) {
  const { over, setOver, rows, busy, note, inRef, go } = drop;
  return (
    <div className="mb-3" data-onedrop="1">
      <label className={`drop-zone ${over ? 'is-over' : ''}`} style={over ? { borderColor: '#38bdf8' } : undefined}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); go(e.dataTransfer && e.dataTransfer.files); }}>
        <input ref={inRef} type="file" multiple accept="*/*" className="hidden"
          onChange={(e) => { go(e.target.files); try { e.target.value = ''; } catch (err) { /* 같은 파일을 다시 고를 수 있게 비우기만 한다 */ } }}/>
        <span style={{ fontSize: 26 }}>🗂️</span>
        <span>{busy ? '올리는 중…' : '여기에 한꺼번에 놓으세요 (EDI · 세관 리스트 · X-RAY · 사진)'}</span>
      </label>
      <div className="text-2xs text-dim-400 mt-1">파일 이름으로 EDI·리스트·X-RAY 칸에 나눠 올립니다. 이름으로 모르는 TXT 파일은 내용을 읽어 EDI면 EDI 칸에 올립니다. 그래도 모르는 파일은 건너뛰고 이유를 보여 드립니다.</div>
      {note && <div className="mt-1 text-2xs text-amber-300 font-bold" data-onedrop-note="1">{note}</div>}
      {rows.length > 0 && (
        <div className="mt-1 text-2xs text-dim-200 space-y-0.5" data-onedrop-result="1">
          {rows.map((r, i) => <div key={i}>{r}</div>)}
        </div>
      )}
    </div>
  );
}

export default function DataNew(v) {
  const {
    voyageKey, mode, voyage, inspector, status, conflictData, choiceState, stowagePdfFile,
    setStowagePdfFile, ediRef, listRef, cameraRef, xrayRef, rawMeta, handleReprocess, handleEdiUpload,
    handleListUpload, handleXrayUpload, applyConflictResolution, otherMode, hasOther, otherVoyInput,
    setOtherVoyInput, showTestLab, setShowTestLab, showTools, setShowTools, ediN, listN, xrayN, modeKoD,
    onStowageRegistered, cancelConflict, um, cleanUnmatched, addOtherSection, execOnly, isOwnerDev, drop,
  } = v;

  return (
    <div className="space-y-3">
      {/* M6.46: 항차 번호 확인/정정 위젯 — 정확한 voy_d/voy_l 보장 */}
      {!execOnly && <VoyFixWidget voyage={voyage} voyageKey={voyageKey}/>}
      {/* ★ TallyOne 1.60: 업로드 화면에서 **베이사전 라이브러리·매트릭스 빌더·베이사전 진단**을 전부 뺐다.
          검수사 지시 2026-08-13: *"업로드를 누르면 일반 검수사도 보이기 때문에 건드릴수 있습니다."*
            · *"올리기 전에 업로드 화면에서 이건 안보이게 해주세요 **검수사에겐 필요 없는 기능입니다.**"*
          → 셋 다 수석 대시보드 「🧱 베이매트릭스」(권한 화면)로 옮겼다.
          업로드 화면에는 검수원이 실제로 쓰는 자료 올리기만 남는다.
          ★ 4.00: 「검수 자료 출력」 카드도 이 화면에서 뺐다 — 출력은 독의 「🖨️ 출력」(출력 센터) 한 곳이다.
            검수사 2026-10-04 — «업로드 기능은 EDI나 세관 리스트 선사리스트 를 넣기 위한곳인데 그안에 검수리스트 출력과 카고플랜 베이상세를 출력하는곳도 있습니다.» */}
      <div className="px-1">
        <div className="text-lg font-black flex items-center gap-2">📤 자료 올리기</div>
        <div className="text-xs2 text-dim-300 mt-0.5 leading-snug">
          EDI · 세관 리스트 · 선사 리스트 · X-RAY 리스트를 넣는 곳입니다. 다 올렸으면 아래 탭의 <b className="text-amber-300">🖨️ 출력</b>에서 검수 리스트·양하/선적 PLAN을 뽑습니다.
        </div>
      </div>
      {showTestLab && isOwnerDev && (
        <TestLabModal voyage={voyage} voyageKey={voyageKey} onClose={() => setShowTestLab(false)}/>
      )}
      {/* M6.14: STOWAGE PDF 자동 분석 검토 모달 */}
      {stowagePdfFile && (
        <StowageReviewModal
          file={stowagePdfFile}
          inspector={inspector}
          voyage={voyage}  /* M6.14e: 항차 정보 자동 채우기용 */
          onClose={() => setStowagePdfFile(null)}
          onRegistered={onStowageRegistered}
        />
      )}
      {/* TallyOne 1.60: STOWAGE PDF·ASC **일괄 등록**도 여기서 뺐다.
          여는 버튼(베이사전 라이브러리)이 사라져 트리거가 없는 죽은 코드가 됐고,
          내용상으로도 자동 생성본을 대량으로 만드는 경로라 1.58-02 의 정본 원칙과 맞지 않는다
          (검수사 확정: 베이매트릭스 하나가 정본이고 사본이 정본을 고칠 수 없다).
          베이 구조는 수석 대시보드 「🧱 베이매트릭스」에서 한 척씩 만들고 확정한다. */}
      {/* V9.46: 이 항차의 메일함 폴더를 바로 펼친다 — 파일 창에서 찾아 들어갈 필요가 없다.
          지원 안 되는 브라우저(폰 등)에서는 아무것도 안 그리고 아래 파일 입력이 그대로 쓰인다. */}
      <div className="space-y-3 lg:space-y-0 lg:flex lg:gap-3 lg:items-start lg:[&>*]:flex-1 lg:[&>*]:min-w-0" data-drop-row="1">
      <MailboxFilePicker
        vessel={(voyage?.info?.vsl || String(voyageKey || '').split('_')[0] || '').trim()}
        voy={(mode === 'discharge' ? voyage?.info?.voy_d : voyage?.info?.voy_l)
             || voyage?.info?.voy
             || String(voyageKey || '').split('_').slice(1).join('_')}
        voyageKey={voyageKey}
        mode={mode}
        onEdi={handleEdiUpload}
        onList={handleListUpload}
        onXray={handleXrayUpload}
      />

      {/*  ★ 4.34 — 등록 한 칸. 검수사 «등록 한 칸 드롭» — 종류를 몰라도 한꺼번에 놓으면 파일 이름으로 EDI·리스트·X-RAY 칸에 나눠 **아래 세 칸이 쓰는 같은 핸들러**로 올린다(둘째 업로드 길을 만들지 않는다).
          이름으로 못 가린 TXT 는 내용 첫머리로 가르고(5.65), 그래도 모르는 파일은 건너뛰고 이유를 보여 준다. 조회만(쓰기 금지)이면 핸들러가 막는다. */}
      <OneDropBox drop={drop}/>
      </div>

      {/* 컴 화면은 세 칸을 나란히(폭이 넓다), 폰은 위에서 아래로 한 칸씩 — 배치가 다르다 */}
      <div className={`grid grid-cols-1 gap-3 items-start ${mode === 'discharge' ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}`}>
      {/* ── 1. EDI / ASC ── */}
      <div className={`quest-card ${ediN > 0 ? 'is-done' : 'is-todo'}`}>
        <div className="quest-head flex items-center gap-3 mb-3">
          <span className="step-badge">{ediN > 0 ? '✓' : '1'}</span>
          <div className="flex-1 min-w-0">
            <div className="text-sm2 font-black flex items-center gap-2 flex-wrap">
              <FileText className="w-4 h-4 text-blue-400"/>
              EDI / ASC <span className="sticker text-2xs text-amber-300">필수</span>
            </div>
            <div className="text-2xs text-cyan-400">+ .def / STOWAGE PDF</div>
          </div>
          <span className={`status-pill ${ediN > 0 ? 'status-ok' : 'status-todo'}`}>{ediN > 0 ? `${ediN}대 ✓` : '아직 없음'}</span>
        </div>
        <label className="drop-zone">
          <input ref={ediRef} type="file" multiple accept="*/*"
            onChange={e => handleEdiUpload(e.target.files)}
            className="hidden"/>
          <span style={{ fontSize: 26 }}>📥</span><span>EDI 파일 고르기</span>
        </label>
        <div className="text-2xs text-dim-400 mt-2 leading-snug">
          현재 EDI 컨테이너: {ediN}대
          <br/>지원: .edi .asc .txt (확장자 무관, 내용으로 판별)
          <br/><span className="text-cyan-400">📚 .def 같이 올리면 베이사전 자동 등록</span>
        </div>

        {/* M6.43: PDF 등록 + 베이사전 라이브러리 현황 통합 위젯 (자료 탭 상단으로 이동) */}

        {/* M5.11: 보관된 EDI 원본 + 재처리 버튼 */}
        {rawMeta?.text ? (
          <div className="mt-3 pt-3 border-t border-line-soft">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xxs text-emerald-400 font-bold">💾 EDI 원본 보관됨</span>
              <span className="text-2xs text-dim-400 mono">
                {(rawMeta.sizeBytes / 1024).toFixed(1)}KB
                · {shortVer(rawMeta.parserVersion) || '?'}
                {rawMeta.uploadedAt && ` · ${new Date(rawMeta.uploadedAt).toLocaleString('ko-KR', {month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})}`}
              </span>
            </div>
            <button onClick={handleReprocess}
              className="pop-btn pop-slate w-full mt-2" style={{ minHeight: 'var(--tap)', fontSize: 'var(--fs-btn-sm)' }}>
              🔄 EDI 다시 분석 <span className="text-dim-300 font-normal">(선택사항)</span>
            </button>
            <div className="text-2xs text-dim-400 mt-1 leading-tight">
              필요시에만. 검수 입력(실번호/사진/완료/X-RAY)은 항상 보존됨.
            </div>
          </div>
        ) : null /* M5.27: "다음 EDI 업로드부터..." 안내 메시지 제거 — 사용자 혼란 유발 */}
      </div>

      {/* ── 2. 리스트(세관 리스트 · 선사 리스트) ── */}
      <div className={`quest-card ${listN > 0 ? 'is-done' : 'is-todo'}`}>
        <div className="quest-head flex items-center gap-3 mb-3">
          <span className="step-badge">{listN > 0 ? '✓' : '2'}</span>
          <div className="flex-1 min-w-0">
            <div className="text-sm2 font-black flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-400"/>
              {modeKoD} 리스트
            </div>
            <div className="text-2xs text-dim-300">세관 리스트 · 선사 리스트</div>
          </div>
          <span className={`status-pill ${listN > 0 ? 'status-ok' : 'status-todo'}`}>{listN > 0 ? `${listN}대 ✓` : '아직 없음'}</span>
        </div>
        <div className="flex items-stretch gap-2">
          <label className="drop-zone flex-1">
            <input ref={listRef} type="file" multiple
              accept="*/*"
              onChange={e => handleListUpload(e.target.files)}
              className="hidden"/>
            <span style={{ fontSize: 26 }}>📥</span><span>리스트 파일 고르기</span>
          </label>
          <button
            onClick={() => cameraRef.current?.click()}
            className="pop-btn pop-violet flex-shrink-0" style={{ minHeight: 64, padding: '0 14px', flexDirection: 'column', gap: 2, fontSize: 'var(--fs-xs)' }}
            title="카메라로 종이 리스트 촬영"
          >
            📷 촬영
          </button>
          <input ref={cameraRef} type="file" accept="image/*" capture="environment"
            onChange={e => { handleListUpload(e.target.files); if (cameraRef.current) cameraRef.current.value = ''; }}
            className="hidden"/>
        </div>
        <div className="text-2xs text-dim-400 mt-2 leading-snug">
          현재 리스트: {listN}대
          <br/>📊 엑셀 (.xls .xlsx .csv) · 📄 PDF · 📷 사진 (자동 인식)
        </div>
      </div>

      {/* ── 3. X-RAY 리스트(양하만) ── */}
      {mode === 'discharge' && (
        <div className={`quest-card ${xrayN > 0 ? 'is-done' : ''}`}>
          <div className="quest-head flex items-center gap-3 mb-3">
            <span className="step-badge">{xrayN > 0 ? '✓' : '3'}</span>
            <div className="flex-1 min-w-0">
              <div className="text-sm2 font-black">🔍 X-RAY 리스트</div>
              <div className="text-2xs text-dim-300">양하만 · 세관 검사 대상</div>
            </div>
            <span className={`status-pill ${xrayN > 0 ? 'status-ok' : ''}`} style={xrayN > 0 ? undefined : { color: 'rgb(var(--dim-300))', borderColor: 'rgb(var(--ink-700))' }}>{xrayN > 0 ? `${xrayN}대 ✓` : '없으면 건너뜀'}</span>
          </div>
          <label className="drop-zone">
            <input ref={xrayRef} type="file" multiple
              accept=".xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,*/*"
              onChange={e => handleXrayUpload(e.target.files)}
              className="hidden"/>
            <span style={{ fontSize: 26 }}>🩻</span><span>X-RAY 파일 고르기</span>
          </label>
          <div className="text-2xs text-dim-400 mt-2 leading-snug">
            현재 X-RAY: {xrayN}대
            {um.length > 0 && (
              <span className="text-red-400 font-bold"> · ⚠미매칭 {um.length}대: {um.join(', ')} (EDI/리스트에 없는 번호)
                <button onClick={cleanUnmatched}
                  className="ml-2 px-2 py-0.5 rounded bg-red-800 hover:bg-red-700 text-red-100 font-bold">
                  🧹 미매칭 삭제
                </button>
              </span>
            )}
            <br/>지원: .xls .xlsx
          </div>
        </div>
      )}
      </div>

      {!hasOther && (
        <div className="quest-card space-y-2">
          <div className="text-xs2 font-bold text-dim-200">이 항차에 {otherMode === 'discharge' ? '양하' : '선적'} 작업이 같이 있나요?</div>
          {/* M6.46: voy 입력 받기 — 추측하지 않음 */}
          <input
            type="text"
            value={otherVoyInput}
            onChange={e => setOtherVoyInput(e.target.value.toUpperCase())}
            placeholder={`${otherMode === 'discharge' ? '양하' : '선적'} 항차 번호 (예: ${otherMode === 'discharge' ? '0521E' : '0521W'})`}
            className="w-full bg-ink-800 border-2 border-line-strong rounded-pill px-3 py-2.5 text-sm uppercase mono focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={addOtherSection}
            disabled={!otherVoyInput.trim()}
            className={`pop-btn w-full ${otherMode === 'discharge' ? 'pop-blue' : 'pop-amber'} disabled:opacity-40`}
            style={{ minHeight: 'calc(var(--tap) + 2px)', fontSize: 'var(--fs-sm)' }}
          >
            + {otherMode === 'discharge' ? '양하' : '선적'} 섹션 추가
          </button>
        </div>
      )}

      {status && (
        <pre className="bg-ink-950 border-2 border-line rounded-pill p-3 text-xxs text-dim-200 whitespace-pre-wrap mono">
{status}
        </pre>
      )}

      {/* V9.25: 🧪 검증 모드 — 검수원 '김성일' 선택 시에만 노출 (사용자 요청: "저만 보이게").
          ★ 4.00: 개발·점검 도구는 맨 아래 «🛠 점검 도구» 안에 접어 둔다 — 일반 검수원 화면은 올리기만 남는다. */}
      {isOwnerDev && (
        <div className="quest-card">
          <button onClick={() => setShowTools(v => !v)} className="w-full flex items-center gap-2 text-left">
            <span className="text-xl">🛠</span>
            <span className="flex-1 text-sm2 font-black text-dim-200">점검 도구 <span className="text-2xs font-normal text-dim-400">성일님 전용</span></span>
            <span className="text-dim-400 text-xs2">{showTools ? '▲ 접기' : '▼ 펼치기'}</span>
          </button>
          {showTools && (
            <button onClick={() => setShowTestLab(true)} className="pop-btn pop-violet w-full mt-3" style={{ minHeight: 'calc(var(--tap) + 2px)', fontSize: 'var(--fs-sm)' }}>
              🧪 검증 모드 (테스트 랩) <span className="font-normal text-2xs opacity-80">검수확인 전체 취소 등 재검수 도구</span>
            </button>
          )}
        </div>
      )}

      {/* M3.5.4-fix2: 충돌 검토 모달 */}
      <ConflictReviewModal
        open={!!conflictData}
        conflicts={conflictData?.conflicts}
        onClose={cancelConflict}
        onResolve={applyConflictResolution}
      />

      {/* M3.74: prompt() 대체 - EDI/리스트 업로드 충돌 처리 */}
      <ChoiceModal {...choiceState} />
    </div>
  );
}
