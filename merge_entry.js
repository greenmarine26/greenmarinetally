// 수집기 merge_helper 전용 엔트리 — MailPilot 1.8-06 (2026-08-20)
// 정체: GMmerge/GMleg 는 V8.85 시절 앱 mergeApi.js(수집기 계약 — listTotal/gap/partialEdi/선사별 집계)가 정본.
//   앱 쪽 mergeApi.js 는 V9.57 에서 재작성돼 이 필드들이 없다 — 앱판으로 갈아끼우면 merge.py 가 깨진다 (2026-08-20 실측).
// 이 엔트리는 그 수집기 로직을 그대로 두고 **파서만 앱 최신**(utils.js parseListExcel 등)을 물린다.
//   → 연운항(LYG) SZ·REMARK 온도가 자동 수집 합본에 반영된다. 로직 변경점은 합본 열 Temp·EmptySeal 추가뿐.
// 재생성: 앱 저장소에서  npx vite build --config vite.merge.config.js  → dist_merge/gm_merge.js → HTML 래핑.
import { parseBAPLIE, parseAscFile, loadSheetJS, parseListExcel, parseXrayList, normalizeCarrierCode, APP_VERSION, isPyeongtaekPort } from './src/utils.js';
import { cnChangePairs, ckBadCns, isoCheckDigit, virtualPassOf } from './src/utils.js';   // 5.39: 묶음 잇기(plan)·검산 틀림 보고 — 등록·앱과 한 벌   // 5.38-01: 선사 컨번호 변경 짝 — 판정 한 벌(자동 등록·앱 EDI 다시 읽기와 같은 함수)   // 4.88: isPyeongtaekPort — 평택 판정 한 벌
import { opFromListFileName } from './src/data/tallyFormats.js';   // 3.60-21: 선사별 리스트는 파일 이름이 선사(합본이 op 를 비워 마감텔리가 CSC/DSL 을 못 갈랐다)
import { listRevRank, listRevisionDrops, listPartialRevisionDrops, listBaseKey, newerListRev } from './src/listRevision.js';   // 3.61-02: 개정판 판정 한 벌(양하 자동 등록과 같이 쓴다)

  // ../gmt2/src/mergeApi.js
  function classify(name) {
    const n = (name || "").toLowerCase();
    const ext = n.split(".").pop();
    if (ext === "edi") return "edi";
    if (ext === "asc") return "asc";
    if (ext === "xls" || ext === "xlsx") {
      if (/recap|cbf|cdl|memo/.test(n) || /loadlist\.xlsx$/.test(n)) return "skip";
      if (/조회|\(pctc\)|\(pnct\)|선적목록|양하목록/.test(n)) return "skip"; // v2.17.4: 터미널 조회/목록 export는 합본 오염원(STMJ 2636W 13대 사건)
      if (/restow|리스토우|재적부/.test(n)) return "skip"; // v2.17.11-15: 쉬프팅(재적부) 목록은 통과화물 — 선적 합본 오염원(MCSN 629S: RESTOW 29대 혼입)
      if (/xray|x-ray/.test(n)) return "xray";
      return "list";
    }
    return "skip";
  }
  async function asArrayBuffer(f) {
    if (f.arrayBuffer) return await f.arrayBuffer();
    if (f.buffer) return f.buffer;
    return f;
  }
  async function asText(f) {
    const ab = await asArrayBuffer(f);
    try {
      return new TextDecoder("latin1").decode(new Uint8Array(ab));
    } catch (e) {
      return "";
    }
  }
  var isBook = (cn) => String(cn || "").toUpperCase().startsWith("__BOOK_");
  //  ★ 4.88 — 평택 판정 한 벌(utils.isPyeongtaekPort). 종전 이 파일만의 사본은 끝 글자 접미만 봐서 «PTK02»(부두 번호)·«PYONGTAEK,KOREA»·«KRPTK1» 같은
  //    리스트 표기를 평택이 아니라고 셌다 — 합본의 평택분 대수(ptk·_ptkPol·_ptkPod)가 앱 화면과 갈렸다. 앱과 같은 함수를 부른다.
  const isPtkPort = (code) => isPyeongtaekPort(code);   // 4.88
  var carrierOf = (c) => normalizeCarrierCode(c.op) || normalizeCarrierCode(c.bl) || (c.cn && !isBook(c.cn) ? String(c.cn).slice(0, 3).toUpperCase() : "?") || "?";
  async function mergeFolder(files, opts = {}) {
    const XLSX = await loadSheetJS();
    const list = {};
    const xray = {};
    const perFile = [];
    let bestEdi = null, bestScore = -1, ediName = "", bestEdiM = -1, bestEdiR = -1, bestEdiS = -1;   // bestEdiS: 자리(적부도) 여부 — TallyOne 1.70
    // v2.17.4 · 2.17.5 · 2.17.5b · 2.17.9 개정판 판정(기본이름·개정 서열·컨 겹침)은 TallyOne 3.61-02 부터 src/listRevision.js 한 벌 —
    //   양하 자동 등록(autoRegApi)도 같은 판정을 쓴다. 규칙 설명과 사건 기록은 그 파일 머리에 옮겼다.
    const revRank = listRevRank;
    const listRecCache = {}, listCnSet = {};
    for (const f of files) {
      if (classify(f.name || "") !== "list") continue;
      try {
        const _out = await parseListExcel(await asArrayBuffer(f));
        const _recs = (_out && _out.records) || [];
        listRecCache[f.name] = _recs;
        const _cs = new Set();
        _recs.forEach((r) => { if (r.cn && !isBook(r.cn)) _cs.add(String(r.cn).toUpperCase()); });
        listCnSet[f.name] = _cs;
      } catch (e) {
        listRecCache[f.name] = null;
        listCnSet[f.name] = new Set();
      }
    }
    const dropList = listRevisionDrops(files.filter((f) => classify(f.name || "") === "list"), (n) => listCnSet[n]);
    // TallyOne 4.07-02: 공컨만 고친 개정판(«REVISED EMPTY CONTAINERLIST»)은 같은 계열 옛 리스트의 공컨 중 빠진 것만 뺀다(취소분).
    //   옛 리스트의 풀 컨은 그대로 둔다. 판정은 src/listRevision.js 한 벌 — 머리 설명(STSE 2678W 512 → 427)을 본다.
    const _listFiles = files.filter((f) => classify(f.name || "") === "list");
    const listFe = {};
    for (const f of _listFiles) {
      const _m = {};
      (listRecCache[f.name] || []).forEach((r) => { if (r.cn && !isBook(r.cn)) _m[String(r.cn).toUpperCase()] = String(r.fe || "").toUpperCase(); });
      listFe[f.name] = _m;
    }
    const partDrop = listPartialRevisionDrops(_listFiles, (n) => listCnSet[n], (n, c) => (listFe[n] || {})[c] || "", dropList);
    const revDropped = new Set();   // 개정판으로 취소된 컨(합본에서 뺀 것) — 다른 리스트에 또 있으면 아래에서 거른다
    const revRows = new Map();      // 취소로 뺀 행 자체(컨 → { rec, file }) — 실번호 EDI 에 있는 컨이면 아래에서 되살린다(EDI 가 내용의 진실)
    for (const f of files) {
      const name = f.name || "";
      const kind = classify(name);
      if (kind === "list" && dropList.has(name)) {
        perFile.push({ name, kind: "list(구판 제외)", count: 0 });
        continue;
      }
      try {
        if (kind === "edi") {
          const r = parseBAPLIE(await asText(f));
          const cs = r && r.containers || [];
          const ptk = cs.filter((c) => isPtkPort(c.pol));
          // v2.17.5b: EDI도 개정 서열 우선 — RE)/REVISED EDI가 옛 EDI(평택분 최다)를 이긴다.
          //   기존 '평택분 최다' 규칙은 취소가 반영된 새 EDI(대수 감소)를 영원히 무시했다(RE)STMJ 2636W 341<361).
          //   서열 동률이면 mtime, 그다음 평택분 많은 쪽.
          const fr = revRank(name), fm = f.mtime || 0;
          // TallyOne 1.70: **자리 있는 적부도가 먼저다.** COPRAR(선적리스트)는 자리(LOC+147)가 없다.
          //   1.70 에서 COPRAR 를 읽게 되자 파일명에 "Final" 이 들어가 개정서열 99 로 대표를 뺏었고,
          //   그 결과 「EDI 기대 60·부분본」 판정이 되어 커트분 정리가 멈췄다(MAMP 633S 합본 309→310 회귀).
          const slotted = cs.some((c) => c.bay) ? 1 : 0;
          if (ptk.length > 0 && (!bestEdi || slotted > bestEdiS ||
              (slotted === bestEdiS && (fr > bestEdiR ||
              (fr === bestEdiR && (fm > bestEdiM || (fm === bestEdiM && ptk.length > bestScore))))))) {
            bestScore = ptk.length;
            bestEdiS = slotted;
            bestEdi = ptk;
            ediName = name;
            bestEdiM = fm;
            bestEdiR = fr;
          }
          perFile.push({ name, kind, count: cs.length });
        } else if (kind === "asc") {
          const r = parseAscFile(await asText(f));
          perFile.push({ name, kind, count: (r && r.containers || []).length });
        } else if (kind === "list") {
          const recs = (listRecCache[name] != null) ? listRecCache[name] : (((await parseListExcel(await asArrayBuffer(f))) || {}).records || []);
          // v2.17.11-18: 양하 리스트 오합본 가드 (SWAT 2607S 864 사건 2026-07-19).
          //   직전 기항 입항 CLL(본선 전량 적재현황)이 선적 폴더에 들어오면 864대가 통째로
          //   선적 합본이 됐다(평택 POL 0 · 평택 POD 195). 파일 자체의 평택 POL/POD를 세어
          //   POD 평택이 더 많으면 그 파일은 양하 자료 — 선적 합본에서 제외한다.
          //   판정 규칙은 GMleg(legOfFiles)와 동일 — 새 규칙 아님, 합본에 미적용이던 것을 적용.
          //   ※ 행 단위 POL 필터는 쓰지 않는다: MAMP·MCAP·MCAT·MCSN 계열은 POL에 화물
          //     출발지(CNTAO·PHDVO·CNDLC)를 적어 정상 선적분이 전멸한다(실측 MAMP 629S 197→0,
          //     MCAP 626S 231→0, MCSN 629S 287→100).
          //   기존 합본 50건 10,939행 실측: 평택 POD 행은 SWAT 2607S 195건이 전부 — 오발동 0건.
          let _ptkPol = 0, _ptkPod = 0;
          recs.forEach((r) => { if (isPtkPort(r.pol)) _ptkPol++; if (isPtkPort(r.pod)) _ptkPod++; });
          if (_ptkPod > _ptkPol) {
            perFile.push({ name, kind: "list(양하자료 제외)", count: 0, dischargeList: true, ptkPod: _ptkPod, ptkPol: _ptkPol });
            continue;
          }
          let n = 0, _pdN = 0;
          const _pd = partDrop.get(name);   // 4.07-02: 이 파일에서 개정판이 취소한 공컨
          const _fop = opFromListFileName(name);   // 3.60-21: 빈 op 에만 파일명 선사(실제 선사 칸이 있으면 그것이 이긴다)
          recs.forEach((r) => {
            if (r.cn && !isBook(r.cn)) {
              if (_pd && _pd.cns.has(String(r.cn).toUpperCase())) {
                _pdN++; const _rc = String(r.cn).toUpperCase(); revDropped.add(_rc);
                if (!revRows.has(_rc)) { r._source = name; if (!r.fe && /empty/i.test(name)) r.fe = "E"; revRows.set(_rc, { rec: r, file: name }); }
                return;
              }
              r._source = name;
              if (_fop && !(r.op && String(r.op).trim())) { r.op = _fop; r._opFromFile = true; }
              if (!r.fe && /empty/i.test(name)) r.fe = "E";   // v2.17.11-17: 엠티 출처 파일(MAE EMPTY LOAD LIST 등)인데 F/E 공란이면 E로 채움 — 합본 F/E 공란 287행 실측(629S), 검수앱 E확정 판정 근거
              // MailPilot 1.8-06: 다른 소스 리스트는 덮어쓰지 않고 **빈칸만 채운다** (autoreg records 와 동일 규칙).
              //   TNJP 26360E 실측 — 터미널 목록조회(Excel_*.xls 151건)가 나중에 병합되며 선사 CNTR LIST 의
              //   규격 148·리퍼온도 30 을 통째로 덮어 지웠다(iso 148→56, temp 30→0). 같은 basename 개정판은
              //   위의 dropList(구판 제외)가 이미 걸러내므로, 여기 오는 서로 다른 소스는 필드 합집합이 정답.
              const _K = r.cn.toUpperCase();
              const _prev = list[_K];
              if (!_prev) { list[_K] = r; }
              else { for (const _e of Object.entries(r)) {
                if (_e[0] === "op" && _prev._opFromFile && !r._opFromFile && _e[1]) { _prev.op = _e[1]; _prev._opFromFile = false; continue; }   // 3.60-21: 실제 선사 칸이 파일명 선사를 이긴다
                if (_e[0] === "_opFromFile") continue;
                if (_prev[_e[0]] == null || _prev[_e[0]] === "") _prev[_e[0]] = _e[1]; } }
              n++;
            }
          });
          perFile.push(_pdN ? { name, kind, count: n, revDropped: _pdN, revBy: Array.from(_pd.by) } : { name, kind, count: n });
        } else if (kind === "xray") {
          const out = await parseXrayList(await asArrayBuffer(f));
          const arr = out && out.containers || (out && out.records ? out.records.map((r) => r && r.cn) : []) || [];
          (Array.isArray(arr) ? arr : []).forEach((cn) => {
            if (cn) xray[String(cn).toUpperCase()] = true;
          });
          perFile.push({ name, kind, count: Array.isArray(arr) ? arr.length : 0 });
        }
      } catch (e) {
        perFile.push({ name, kind, error: String(e && e.message || e) });
      }
    }
    bestEdi = bestEdi || [];
    const ediByCarrier = {};
    bestEdi.forEach((c) => {
      const k = carrierOf(c);
      ediByCarrier[k] = (ediByCarrier[k] || 0) + 1;
    });
    const ediTotal = bestEdi.length;
    const ediReal = bestEdi.filter((c) => c.cn && !isBook(c.cn));
    const ediHasCn = ediReal.length > 0;
    // v2.17.4: 완성본 EDI가 있으면 EDI에 없는 리스트 컨은 '제외분(커트·잔존)'으로 분리 — EDI가 단일 진실.
    // v2.17.11-13: EDI 부분본 가드(TNJP 26349W 사건 2026-07-13) — 제외 대상이 EDI 실번호 총수보다
    //   많으면 그 EDI는 리스트 일부(한 선사분·구판)만 담은 부분본으로 판정하고 아무것도 제외하지 않는다.
    //   (최종 리스트 313 vs LYG EDI 46 — 267대가 커트 잔존으로 오분류돼 합본에서 잘려나갔음.)
    //   STMJ형 커트 정리(제외 13 « EDI 수백)는 그대로 동작.
    const extraCns = [];
    let extraRows = [];
    let partialEdi = false;
    // v2.17.11-15: 가상엠티(DUME·CASP 등 — 실번호 미배정 엠티 자리) 인식 (MCSN 629S 사건 2026-07-17).
    //   선사가 최종 엠티를 EDI 아닌 엑셀(MAE EMPTY LOAD LIST)로만 주면 EDI엔 DUME 더미만 있고
    //   리스트엔 엠티 실번호(187)가 온다. 이 엠티들은 'EDI밖 잔재'가 아니라 '엠티 확정분'이므로
    //   보존하며(emptyConfirmed 집계), 커트·구판 정리와 부분본 판정은 풀 화물에만 적용한다.
    const isDummyE = (cn) => { const _s = String(cn || "").toUpperCase().replace(/\s+/g, ""); return /^[A-Z]{4}\d{7}$/.test(_s) && !/^[A-Z]{3}[UJZ]/.test(_s); };   // v2.17.11-17: DUME 프리픽스 → ISO 6346 규칙(실번호는 4번째 글자 U/J/Z) — CASP69 플래너 가상번호(CASP0000001…) 77대 오집계 수정 (MCSN 629S 2026-07-18)
    const ediDummy = ediReal.reduce((n, c) => n + (isDummyE(c.cn) ? 1 : 0), 0);
    const ediRealCns = ediReal.filter((c) => !isDummyE(c.cn));
    // 4.07-02(독립 감사): 개정판이 뺀 컨이라도 **실번호 EDI 에 있으면 취소가 아니다** — EDI 는 내용의 진실이라 종전대로 합본에 남긴다.
    //   (남기지 않으면 EDI 에는 있고 합본에는 없는 «부족» 이 생기고, 수집기가 보관소의 그 행까지 지운다.)
    if (ediRealCns.length && revRows.size) {
      const _es = new Set(ediRealCns.map((c) => String(c.cn).toUpperCase()));
      revRows.forEach((v, cn) => {
        if (!_es.has(cn) || list[cn]) return;
        list[cn] = v.rec;
        const _pf = perFile.find((p) => p.name === v.file && p.revDropped);
        if (_pf) { _pf.revDropped--; _pf.count++; if (!_pf.revDropped) { delete _pf.revDropped; delete _pf.revBy; } }
      });
    }
    let emptyConfirmed = 0;
    let cnChanges = [];   // 5.38-01
    const ckHeld = [];   // 5.39-01: 검산 틀린 리스트 전용 번호(합본에 남김 · 세지 않음)
    if (ediHasCn) {
      const eset = new Set(ediRealCns.map((c) => String(c.cn).toUpperCase()));
      const _virt = virtualPassOf(Object.keys(list));   // 5.82: 가상번호 판정은 utils 한 벌(리스트 전체를 보고)
      for (const cn of Object.keys(list)) {
        if (eset.has(cn)) continue;
        const _c = list[cn] || {};
        const _isE = String(_c.fe || "").toUpperCase() === "E" || /empty/i.test(String(_c._source || ""));
        if (ediDummy > 0 && _isE) { emptyConfirmed++; continue; }
        //  5.39-01 — 검산 틀린 리스트 전용 번호는 «EDI 밖»으로 자르지 않고 합본에 남긴다(세지는 않는다 — listTotal 에서 뺀다). 자동등록 문지기(GMautoPayload ckGate)가
        //    «검산 틀림»으로 기록하게 — 앱 리스트 올리기(listGateForSave)와 같은 결과(클로드3 결함 2 · 두 입구 한 벌).
        if (isoCheckDigit(cn) === false && !_virt(cn)) { ckHeld.push(cn); continue; }   // 5.82: 가상번호는 검산을 묻지 않는다(ckBadCns 와 같은 뜻)
        extraCns.push(cn);
      }
      if (extraCns.length > ediRealCns.length) {
        partialEdi = true;
        extraCns.length = 0;
      } else {
        //  ★ 5.38-01 — 선사 컨번호 변경은 새 판 번호가 이긴다. EDI 밖 새 번호와 EDI 에만 있는 옛 번호가 같은 실번호(서로 하나뿐)·같은 선사·같은 규격이면
        //    새 번호를 «EDI 밖»으로 자르지 않고 합본에 남겨 PrevCn(옛 번호)을 단다. 옛 번호는 부족에서 뺀다(같은 한 대다).
        //    실측 OBWH 2810W — 1차 판·EDI DYSU0061696 → 2차 판 DSYU0061696, 종전 합본 279·부족 1·EDI 밖 1. 판정은 utils.cnChangePairs 한 벌.
        const _rows = [];
        for (const [_fn, _rs] of Object.entries(listRecCache)) (_rs || []).forEach((r) => { if (r && r.cn && !isBook(r.cn)) _rows.push({ ...r, _file: _fn }); });
        const _ediM = {}; ediRealCns.forEach((c) => { _ediM[String(c.cn).toUpperCase()] = c; });
        const _ex = {}; extraCns.forEach((cn) => { _ex[cn] = list[cn]; });
        //  판 순서 — 같은 계열(listBaseKey) 리스트를 개정 서열(newerListRev — 차수 먼저)로 옛 판 → 새 판. 구판으로 뺀 판도 순서에 든다(사슬의 근거).
        const _ord = {}, _grp = {};
        _listFiles.forEach((f) => { const g = listBaseKey(f.name); (_grp[g] = _grp[g] || []).push(f); });
        for (const [g, fs] of Object.entries(_grp)) fs.slice().sort((a, b) => (newerListRev(a, b) ? 1 : -1)).forEach((f, i) => { _ord[f.name] = [g, i]; });
        cnChanges = cnChangePairs({ extra: _ex, missing: ediRealCns.map((c) => String(c.cn).toUpperCase()).filter((cn) => !list[cn]), rows: _rows, edi: _ediM, order: _ord, inList: new Set(Object.keys(list)), plan: (opts && opts.planLoad) || null });   // 5.39: 터미널 선적 계획(카토스·동방) — 묶음 잇기 근거
        if (cnChanges.length) {
          const _to = new Set(cnChanges.map((p) => p.to));
          cnChanges.forEach((p) => { list[p.to].prevCn = p.chain.filter((c) => c !== p.to).join(","); if (p.kind === "group") list[p.to].prevCnWhy = p.why; });   // 5.39: 묶음 잇기는 근거(리스트 개정·터미널 계획)도 남긴다   // 사슬의 옛 번호 전부(EDI 의 옛 번호 포함)
          for (let i = extraCns.length - 1; i >= 0; i--) if (_to.has(extraCns[i])) extraCns.splice(i, 1);
        }
        extraCns.sort();
        extraRows = extraCns.map((cn) => { const c = list[cn]; return { "Cntr No": cn, "Line": c.op || "", "F/E": c.fe || "", "POD": c.pod || "", "출처파일": c._source || "" }; });
        extraCns.forEach((cn) => { delete list[cn]; });
      }
    }
    const listKeys = Object.keys(list);
    const listTotal = listKeys.length - ckHeld.filter((c) => c in list).length;   // 5.39-01: 검산 틀린 리스트 전용 번호는 세지 않는다
    // 4.07-02: 개정판이 취소한 컨 중 합본에 정말 없는 것(다른 리스트에 또 있으면 취소가 아니다) — 수집기가 보관소에서 같이 뺀다.
    const revCancelCns = Array.from(revDropped).filter((c) => !(c in list)).sort();
    let missingByCarrier = {};
    const missingCns = [];
    if (ediHasCn) {
      const lset = new Set(listKeys);
      const _chFrom = new Set(cnChanges.map((p) => p.from));   // 5.38-01: 새 번호로 이어진 옛 번호는 부족이 아니다
      ediRealCns.forEach((c) => {   // v2.17.11-15: DUME 더미는 부족 대상 아님
        const cn = String(c.cn).toUpperCase();
        if (!lset.has(cn) && !_chFrom.has(cn)) {
          const k = carrierOf(c);
          missingByCarrier[k] = (missingByCarrier[k] || 0) + 1;
          missingCns.push(cn);
        }
      });
    }
    const rows = Object.values(list).map((c) => Object.assign({ "Cntr No": c.cn || "", "ISO": c.iso || "", "Line": c.op || "", "F/E": c.fe || "", "POL": c.pol || "", "POD": c.pod || "", "Seal": c.sl || "", "EmptySeal": c.eseal || "", "Weight": c.wt || "", "Temp": c.tmp || "", "XRAY": xray[(c.cn || "").toUpperCase()] ? "Y" : "" },
      c.prevCn ? { "PrevCn": c.prevCn } : {}, c.prevCnWhy ? { "PrevCnWhy": c.prevCnWhy } : {}));   // 5.38-01: 번호 변경 행만 옛 번호 칸(자동 등록이 EDI 칸을 잇는다) — 변경 없는 항차의 합본 엑셀은 종전과 같다
    const carrierRows = Object.keys(ediByCarrier).sort().map((k) => ({ "\uC120\uC0AC": k, "EDI\uAE30\uB300": ediByCarrier[k], "\uBD80\uC871(\uC2E4\uBC88\uD638\uAE30\uC900)": ediHasCn ? missingByCarrier[k] || 0 : "" }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), "LOADING_LIST");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(carrierRows), "\uC120\uC0AC\uBCC4");
    if (extraRows.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(extraRows), "\uC81C\uC678\uBD84(EDI\uBC16)");   // v2.17.4
    const xlsxBase64 = XLSX.write(wb, { bookType: "xlsx", type: "base64" });
    const report = {
      ediFile: ediName,
      ediHasCn,
      ediTotal,
      // 부킹 EDI 기대 총계
      ediByCarrier,
      // {선사: 기대 갯수}
      listTotal,
      // 수집 CLL 중복제거 총계
      gap: ediTotal - listTotal,
      // 총계 부족(1차)
      missingByCarrier,
      // {선사: 부족 갯수} (완성본 있을 때만)
      missingCns: missingCns.slice(0, 300),
      extraTotal: extraCns.length,
      // v2.17.4: EDI 밖 잔존(커트·구판) — LOADING_LIST에서 분리됨
      extraCns: extraCns.slice(0, 300),
      revCancelCns,
      cnChanges,
      // 5.39: 합본·EDI 에 남은 검산 틀린 번호(utils.ckBadCns 한 벌) — 합본 숫자는 그대로, 등록(GMautoPayload)이 세는 컨에서 뺀다. 수집기 대조 리포트 «[검산 틀림]»
      ckBad: Array.from(new Set([...ckBadCns(list), ...ckBadCns(Object.fromEntries(ediRealCns.map((c) => [String(c.cn).toUpperCase(), c])))])).filter((c) => !cnChanges.some((p) => p.chain.includes(c))).sort(),   // 새 판 번호로 이어진 옛 번호는 뺀다(등록에서 없어진다)
      planN: (opts && opts.planLoad) ? Object.keys(opts.planLoad).length : 0,
      // 5.38-01: 선사 컨번호 변경 [{from, to, chain, seal, file}] — 수집기 대조 리포트 «[컨번호 변경]»
      // 4.07-02: 공컨 개정판이 취소한 컨(전부 — 자르지 않는다. 수집기가 보관소 records 에서 이 컨들을 뺀다)
      partialEdi,
      // v2.17.11-13: EDI 부분본 판정(제외 대상 > EDI 총수) — 리스트 전체 보존됨
      emptyConfirmed,
      // v2.17.11-15: 엠티 확정(EDI 가상엠티 자리를 채우는 선사 엑셀 실번호 수) — 검수앱 info 기록용
      ediDummy,
      dischargeSkipped: perFile.filter((p) => p.dischargeList).map((p) => ({ name: p.name, pod: p.ptkPod, pol: p.ptkPol })),
      // v2.17.11-18: 양하 자료로 판정돼 선적 합본에서 제외된 리스트 파일
      perFile
    };
    return { xlsxBase64, report };
  }
  async function legOfFiles(files) {
    await loadSheetJS();
    const out = [];
    for (const f of files) {
      const name = f.name || "";
      const kind = classify(name);
      let pol = 0, pod = 0, leg = "";
      try {
        let recs = [];
        if (kind === "edi") { const r = parseBAPLIE(await asText(f)); recs = (r && r.containers) || []; }
        else if (kind === "asc") { const r = parseAscFile(await asText(f)); recs = (r && r.containers) || []; }
        else if (kind === "list") { const o = await parseListExcel(await asArrayBuffer(f)); recs = (o && o.records) || []; }
        recs.forEach((c) => { if (isPtkPort(c.pol)) pol++; if (isPtkPort(c.pod)) pod++; });
        leg = pol > pod ? "\uC120\uC801" : (pod > pol ? "\uC591\uD558" : "");
      } catch (e) { leg = ""; }
      out.push({ name, kind, leg, pol, pod });
    }
    return out;
  }
  if (typeof window !== "undefined") {
    window.GMmerge = mergeFolder;
    window.GMleg = legOfFiles;
    window.GM_HELPER_VERSION = APP_VERSION;
  }

