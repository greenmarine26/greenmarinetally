# firebase.js 메모리 스텁(tools/fb_stub_search.js) 생성기 — src 가 firebase.js 에서 가져오는 이름 전부를 무해한 함수로 낸다(3.2-01)
#   실행: python3 tools/gen_fb_stub.py  (저장소 루트에서). 새 fb* 이름이 생겨 렌더 연막 번들이 «is not exported» 로 막히면 다시 돌린다.
import re, glob
names = set()
for f in glob.glob('src/**/*.js*', recursive=True):
    s = open(f, encoding='utf-8').read()
    for m in re.finditer(r"import\s*\{([^}]*)\}\s*from\s*'(\.\./|\./)firebase\.js'", s):
        for n in re.sub(r'//[^\n]*', '', m.group(1)).split(','):   # 괄호 안 주석 제거
            n = n.strip().split(' as ')[0].strip()
            if re.fullmatch(r'[A-Za-z_$][\w$]*', n): names.add(n)
fb = open('src/firebase.js', encoding='utf-8').read()
def body(fn):
    m = re.search(r"export function " + fn + r"\([^)]*\)\s*\{", fb)
    i = m.start(); depth = 0; j = m.end() - 1
    while True:
        if fb[j] == '{': depth += 1
        elif fb[j] == '}':
            depth -= 1
            if depth == 0: break
        j += 1
    return fb[i:j + 1].replace('export function', 'function')
special = {
    'STORAGE_BAY': "export const STORAGE_BAY = '__STG__';", 'app': "export const app = {};", 'db': "export const db = {};",
    'fbCompleteContainer': "export const fbCompleteContainer = async (vk, mode, cn, by, flag, note, equip) => { window.__calls.push({ fn: 'complete', vk, mode, cn, by, equip }); return true; };",
    'fbCompleteContainersAtomic': "export const fbCompleteContainersAtomic = async (vk, mode, cns, by, equip) => { window.__calls.push({ fn: 'completeAtomic', vk, mode, cns, by, equip }); return true; };",
    'fbReassignContainerPosition': "export const fbReassignContainerPosition = async (vk, mode, cn, b, r, t, by, opts) => { window.__calls.push({ fn: 'reassign', cn, to: `${b}-${r}-${t}`, opts: opts || null }); return { ok: true }; };",
    'fbSwapTwinPositions': "export const fbSwapTwinPositions = async (vk, mode, a, b, by) => { window.__calls.push({ fn: 'swapTwin', vk, mode, a, b, by }); return { ok: true, pos: {} }; };   // 5.67-01: 앞뒤 맞교환",
    'fbGetSimple': "export const fbGetSimple = async () => null;",
    'fbSetShipBayDictNote': "export const fbSetShipBayDictNote = async (code, note, by) => { window.__calls.push({ fn: 'note', code, note, by }); return true; };",
    'fbTrashShipBayDict': "export const fbTrashShipBayDict = async (code, by) => { window.__calls.push({ fn: 'trash', code, by }); return true; };",
    'fbSetShipBayDictSpare': "export const fbSetShipBayDictSpare = async (code, on, by) => { window.__calls.push({ fn: 'spare', code, on, by }); return true; };",
    'fbUpdateVoyageInfo': "export const fbUpdateVoyageInfo = async (vk, patch) => { window.__calls.push({ fn: 'updateInfo', vk, patch }); return true; };",
    #  3.49: 해치 자동 기록(reports)·활동 기록 — 베이뷰·해치 연막이 «적었는가/안 적었는가»를 센다.
    'fbAddWorkReport': "export const fbAddWorkReport = async (vk, report) => { const ts = Date.now(); window.__calls.push({ fn: 'report', vk, ts, report }); return ts; };",
    'fbSetInspectorActivity': "export const fbSetInspectorActivity = async (name, vk, mode, detail) => { window.__calls.push({ fn: 'activity', name, vk, mode, detail: detail || null }); return true; };",
    'fbSetInspectorChoice': "export const fbSetInspectorChoice = async (name, choice) => { window.__calls.push({ fn: 'choice', name, choice }); return true; };",   # 3.50
    'fbSetWorkOrder': "export const fbSetWorkOrder = async (vk, equip, order, by) => { window.__calls.push({ fn: 'workOrder', vk, equip, order: order || null, by }); return order || null; };   // 4.09: 양하 순서 조건 저장 기록",
    'fbGetTermSnapshot': "export const fbGetTermSnapshot = async (by) => { window.__getBy = by; return (window.__snap || {}); };   // 4.11: 교대 시각 터미널 스냅샷 — 시험이 window.__snap 에 넣는다",
    'fbApplyTermSnapshot': "export const fbApplyTermSnapshot = async (vk, mode, by) => { window.__calls.push({ fn: 'applySnap', vk, mode, by }); return { ok: true, applied: window.__applyN || 0, basis: window.__applyBasis || '' }; };   // 4.11",
    'fbRequestTermSnapshot': "export const fbRequestTermSnapshot = async (by) => { window.__calls.push({ fn: 'reqSnap', by }); return true; };   // 4.11",
    'fbSetXraySeal': "export const fbSetXraySeal = async (vk, cn, seal, eseal, by, opt) => { (window.__calls = window.__calls || []).push({ fn: 'xseal', vk, cn, seal, eseal, by, opt: opt === undefined ? null : opt }); if (typeof window.__onXseal === 'function') await window.__onXseal(cn, window.__calls.length); if ((window.__failSeal || []).includes(cn)) throw new Error('시뮬 저장 실패 ' + cn); return true; };   // 4.50: 파트너 몫 일괄 등록 시험이 호출 모양을 센다 — window.__failSeal 에 컨번호를 넣으면 그 컨만 실패 · window.__onXseal(cn, 번째) 는 저장 도중 다른 기기가 값을 바꾸는 상황을 흉내",
    'fbGetAiCost': "export const fbGetAiCost = async (keys, by) => { window.__calls.push({ fn: 'getAiCost', keys, by }); if (window.__aiErr) throw new Error(window.__aiErr); const W = window.__aiDays || {}; return { days: keys.filter((k) => W[k]).map((k) => ({ day: k, ...W[k] })), cfg: window.__aiCfg || {}, console: window.__aiConsole || null }; };   // 4.37: AI 비용 — 시험이 window.__aiDays 에 날짜별 기록을 넣는다",
    'fbSaveAiConsole': "export const fbSaveAiConsole = async (patch, by) => { window.__calls.push({ fn: 'saveAiConsole', patch, by }); window.__aiConsole = { ...(window.__aiConsole || {}), ...patch, at: Date.now(), by }; return window.__aiConsole; };   // 4.37",
    'fbFetchPrevPorts': "export const fbFetchPrevPorts = async () => ({ rows: {}, failed: [] });   // 5.80: 다른 항차의 앞 항구 — 빈 결과",
    'fbFetchVoyageBoxCounts': "export const fbFetchVoyageBoxCounts = async () => ({});   // 4.08-01: 선택 화면 «N대» — 빈 결과(항차마다 못 셌음)로 둔다",
    #  5.42: 구독 함수는 «끊는 함수»를 돌려준다 — 관리앱 «출입»(OwnerPage·useStaffActions)이 효과 정리 때 그것을 부른다(Promise 를 돌려주면 화면을 내릴 때 던진다). 시험이 window.__xxx 에 넣은 값이 있으면 한 번 넘긴다.
    'fbSubscribeUseReqs': "export const fbSubscribeUseReqs = (by, cb) => { if (typeof window !== 'undefined' && window.__useReqs && typeof cb === 'function') cb(window.__useReqs); return () => {}; };   // 5.42: 사용 요청 목록(소유자)",
    'fbSubscribeMyUseReq': "export const fbSubscribeMyUseReq = (kind, id, cb) => { if (typeof cb === 'function') cb((typeof window !== 'undefined' && window.__myUseReq) || null); return () => {}; };   // 5.42: 내 요청 칸",
    'fbSendUseReq': "export const fbSendUseReq = async (input) => { (window.__calls = window.__calls || []).push({ fn: 'sendUseReq', input }); return { ok: true, rec: { ...input, st: 'wait', at: 1 } }; };   // 5.42",
    'fbApproveUseReq': "export const fbApproveUseReq = async (by, kind, id) => { (window.__calls = window.__calls || []).push({ fn: 'approveUseReq', by, kind, id }); return { ok: true }; };   // 5.42",
    'fbRejectUseReq': "export const fbRejectUseReq = async (by, kind, id) => { (window.__calls = window.__calls || []).push({ fn: 'rejectUseReq', by, kind, id }); return { ok: true }; };   // 5.42",
    'fbGetConeAllow': "export const fbGetConeAllow = async () => ((typeof window !== 'undefined' && window.__coneAllow) || {});   // 5.42: 콘앱 사용 기기 수 — 빈 목록",
    'fbSubscribeStaffOff': "export const fbSubscribeStaffOff = (cb) => { if (typeof window !== 'undefined' && window.__staffOff && typeof cb === 'function') cb(window.__staffOff); return () => {}; };   // 5.42: 끊는 함수를 돌려준다",
    'fbSubscribeDevAccess': "export const fbSubscribeDevAccess = (cb) => { if (typeof window !== 'undefined' && window.__devAccess && typeof cb === 'function') cb(window.__devAccess); return () => {}; };   // 5.42: 끊는 함수를 돌려준다",
    'fbSubscribeExecView': "export const fbSubscribeExecView = (cb) => { if (typeof window !== 'undefined' && window.__execView && typeof cb === 'function') cb(window.__execView); return () => {}; };   // 5.54: 끊는 함수를 돌려준다(감사 지적)",
    'fbSubscribeMatrixEditors': "export const fbSubscribeMatrixEditors = (cb) => { if (typeof window !== 'undefined' && window.__matrixEditors && typeof cb === 'function') cb(window.__matrixEditors); return () => {}; };   // 5.42: 끊는 함수를 돌려준다",
    'resolveSeqMode': body('resolveSeqMode') + "\nexport { resolveSeqMode };",
    'tallyVoyagesByShip': body('tallyVoyagesByShip') + "\nexport { tallyVoyagesByShip };",
}
out = ["// 검색·완료 렌더 연막검사용 firebase 메모리 스텁(3.2-01) — src 가 firebase.js 에서 가져오는 이름 전부를 무해한 함수로. 실제 쓰기 없음.",
       "//   fbCompleteContainer·fbCompleteContainersAtomic·fbReassignContainerPosition·fbAddWorkReport·fbSetInspectorActivity 만 window.__calls 에 남긴다.",
       "//   ⚠ 새 이름이 firebase.js 에 생기면 tools/gen_fb_stub.py 로 다시 만든다(빌드가 «is not exported» 로 막는다)."]
#  4.46(독립 감사 상-1): 다시 만들 때 **손으로 고친 스텁 줄을 지우지 않는다** — 지금 스텁에 있는 이름은 그 줄을 그대로 살리고(special 이 이긴다),
#    여기서 못 찾은 이름(정규식이 놓친 import · resolveSeqMode 같은 본문 복사)도 남긴다. 새 이름만 기본 함수로 붙인다.
import os
existing = {}
if os.path.exists('tools/fb_stub_search.js'):
    for line in open('tools/fb_stub_search.js', encoding='utf-8').read().split('\n'):
        m2 = re.match(r'export const ([A-Za-z_$][\w$]*)\s*=', line)
        if m2 and m2.group(1) not in existing: existing[m2.group(1)] = line
        m3 = re.match(r'export \{\s*([A-Za-z_$][\w$]*)\s*\}', line)   # 본문을 복사한 이름(resolveSeqMode 등) — special 이 다시 만든다
        if m3 and m3.group(1) not in existing: existing[m3.group(1)] = None
for n in sorted(names | set(existing)):
    if n in special: out.append(special[n])
    elif existing.get(n): out.append(existing[n])
    else: out.append(f"export const {n} = async () => true;")
open('tools/fb_stub_search.js', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('fb_stub_search.js exports', len(names))
