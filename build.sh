#!/usr/bin/env bash
# M6.86.7.2 빌드 자동화 스크립트

#  ★ 3.45 — **검사는 한국 시각으로 돈다.** 이 앱의 시각은 전부 KST(평택항)이고,
#    연막검사 픽스처도 KST 로 적힌 실항차다. 빌드 기계가 UTC 면 «자정을 넘긴 야간 배»가
#    UTC 에서는 같은 날이 되어 smoke_pace ⑪(분자를 오늘 것만 자르면 분모도 자른다)이
#    **잴 것이 없어져 실패한다**(2026-09-14 실측 — 검사를 끄지 않고 환경을 맞춘다).
export TZ=Asia/Seoul
#
# 운영 실측 (사용자 확인):
#   - GitHub Pages는 main 브랜치 루트의 index.html을 직접 서빙하는 흐름으로 운영됨
#   - workflow의 빌드 색깔은 사이트 작동과 무관
#   - 사용자는 누적 ZIP을 repo 루트에 통째로 덮어쓴 후 commit & push 만 함
#
# 결론: 루트 index.html은 반드시 "빌드본"이어야 사이트 작동
#   - 루트 index.html = dist/index.html 복사본 (./assets/index-XXX.js 참조, base:'./')
#   - 절대 소스형(/src/main.jsx 진입점)으로 두지 말 것 — 그러면 production에서 모듈 404
#
# M6.86.7.1의 핫픽스(소스형 루트 index.html)는 잘못된 진단이었음 → 본 스크립트로 회귀

set -e
cd "$(dirname "$0")"
#  2027-01-02 — 시험자료(실제 배·컨번호)는 공개 저장소에서 뺐다. 없으면 PC 의 비공개 묶음을 풀어 쓰고, 그것도 없으면 검사를 빼지 않고 여기서 멈춘다.
_fxn() { { find tools/fixtures -type f 2>/dev/null; ls tools/fixtures_*.json 2>/dev/null; } | wc -l; }   # 지금 283개 — 새로 더하면 아래 수도 올린다
if [ -z "$GM_MACHINE" ] && [ "$(_fxn)" -lt 283 ]; then
  if [ -n "$GM_FIXTURES" ]; then _fx="$GM_FIXTURES"; else _fx=$(ls -t ./시험자료_*.tgz ../시험자료_*.tgz "$HOME"/mnt/TALLYTEST/_claude/data/시험자료_비공개/시험자료_*.tgz 2>/dev/null | head -1); fi
  if [ -f "$_fx" ] && tar -tzf "$_fx" >/dev/null 2>&1; then tar -xzf "$_fx" && echo "· 시험자료를 풀었다 — $_fx"; fi
  if [ "$(_fxn)" -lt 283 ]; then echo "✗ 시험자료가 모자라다($(_fxn)/283) — C:\\TALLYTEST\\_claude\\data\\시험자료_비공개 의 시험자료_*.tgz 를 저장소 옆에 두거나 GM_FIXTURES 로 알린다(DEPLOY.md 1절)"; exit 1; fi
fi
#  5.61 — 빌드 머신(tools/build_machine.py). 여기부터는 머신이 아래 «#@» 자리표대로 갈라 돌린다: 묶기 → 검사(멈추지 않고 끝까지 · 걸린 것만 다시) → 마무리.
#    부르는 법은 그대로 `bash build.sh`. 새 검사도 그대로 아래 «#@ 검사» 자리에 한 줄 넣는다. 검수사 2026-12-22 «빌드시스템을 만들고 그후에 빌드를 하세요».
if [ -z "$GM_MACHINE" ]; then exec python3 tools/build_machine.py "$@"; fi
#@ 묶기 — 판 맞춤

#  ★ 3.60-06 (진단 M39): 연막검사 여러 곳이 src/firebase.js 를 메모리 스텁으로 잠시 갈아 끼운다.
#    그 사이 끊기면(Ctrl-C·set -e) 스텁이 «진짜 소스»로 남아 다음 빌드가 스텁 Firebase 를 배포한다 — 빠져나갈 때 되돌린다.
_restore_fb() { for b in /dev/shm/hometmp/_smoke*.fbbak; do [ -f "$b" ] || continue; cp "$b" src/firebase.js && rm -f "$b" && echo "⚠ src/firebase.js 스텁을 되돌렸다 ($b)"; done; }
trap '_restore_fb' EXIT; trap 'exit 130' INT TERM   # 감사 지적 — 신호를 받으면 멈추고(EXIT 가 되돌린다), 멈추지 않은 채 다음 빌드와 겹치지 않게
_restore_fb
if ! grep -q "initializeApp(firebaseConfig)" src/firebase.js; then echo "✗ src/firebase.js 가 스텁이다(진짜 소스가 아니다) — 빌드 중단"; exit 1; fi

# ─── 2026-08-06: 판 쪼개기 게이트 (GitHub Pages 배포 거부 사고 재발 방지) ───
#   사고: 1.11~1.20 을 하루 15판으로 나눠 올렸다. 각 판은 작았고 검증도 했지만
#         묶었어야 할 것들이었다(화면 수정 셋=1.15, 표기 둘=1.19·1.20).
#         푸시마다 워크플로 2개가 돌아 하루 ~30 배포가 걸렸고, 13번째 판(1.20)부터
#         Pages 의 deploy 단계가 죽기 시작했다. build 는 22초에 통과하고 아티팩트도
#         9.4MB 로 정상인데 **배포 호출만** 거부됐다:
#             #1022  "Timeout reached, aborting!"
#             #1023  "Deployment failed, try again later."   ← GitHub 이 직접 나중에 하라고 한다
#         커밋·푸시가 전부 정상이라 원인이 안 보였고, 라이브는 1.19 에 멈춰 있었다.
#   교훈: 판을 나누는 비용은 내 시간이 아니라 **배포 파이프라인 예산**이다.
#         작게 나눈 판은 하나하나는 안전해 보인다. 예산을 다 쓰면 라이브가 통째로 멈춘다.
#
#   임계치는 그날 실데이터로 잡았다:
#       시간당  최대 3판  → 시간당으로는 못 잡는다. 경고만.
#       24시간  15판      → 여기서 터졌다. 8판에서 끊으면 그날 9번째 판에서 멈췄다.
#
# ★★★ 2026-08-13 정정 — **판수가 원인이 아니었다.** 차단을 경고로 낮춘다.
#   그날 하루 배포 **18판**을 올렸고 8판째부터 `TALLY_BATCH_OK=1` 로 다섯 번 넘겼는데
#   **Actions 16건이 전부 success, 실패 0건**이었다(로그인 없이 API 로 실측).
#   검수사 관찰: *"깃헙을 보니 제한이 아니라 **트래픽** 같습니다. 시간대에 여러 곳에서 올리면
#     실패가 뜨는듯 합니다."* · *"클로드가 안된다고 할때도 **다시 진행을 누르면 되었던 적이
#     여러 차례**입니다."*
#   즉 8/06 의 실패는 **일시적**이었고(재실행하면 통과), 진짜 원인은 판수보다
#   ① 그 시간대 GitHub 혼잡 ② 그날 저장소가 1,337MB 로 Pages 1GB 한도를 넘긴 것
#   쪽일 가능성이 크다(그 뒤 assets 정리가 들어가 지금은 여유가 있다).
#   ⚠ 판수 게이트를 **차단으로 두면 다음 클로드가 "8판이 한계"라며 그날 할 일을 미룬다.**
#     그것이 미완 이월 금지(작업표준 §2-3)와 정면으로 부딪힌다.
#   → 차단 폐지. 경고만 남긴다. 판을 묶는 것은 여전히 좋은 습관이므로 안내는 유지한다.
#   → 실제로 거부당하면 새 커밋을 만들지 말고 **Actions 에서 「재실행」** 을 누른다(1.55-01 실측: 24초 만에 성공).
if git rev-parse --git-dir >/dev/null 2>&1; then
  if [ "$(git rev-parse --is-shallow-repository 2>/dev/null)" = "true" ]; then
    git fetch --deepen=40 --quiet 2>/dev/null || true
  fi
  N1H=$(git log --since="1 hour ago"   --pretty=%H 2>/dev/null | wc -l | tr -d ' ')
  N24=$(git log --since="24 hours ago" --pretty=%H 2>/dev/null | wc -l | tr -d ' ')
  if [ "${N24:-0}" -ge 8 ]; then
    echo ""
    echo "⚠ 판이 많다 — 최근 24시간 ${N24}판 (최근 1시간 ${N1H}판)."
    echo "   **막지는 않는다.** 2026-08-13 실측 — 하루 18판을 올려 Actions 16건 전부 성공,"
    echo "   실패 0건이었다. 판수가 배포 실패의 원인이 아니다(그날 8/06 실패는 일시적이었고,"
    echo "   재실행하면 통과한다 · 진짜 원인은 그 시간대 혼잡과 1GB 한도 쪽이다)."
    echo ""
    echo "   그래도 묶을 수 있으면 묶는 편이 낫다 — 검수사가 새로고침을 그만큼 덜 한다:"
    echo "     · ★인계함_밀린작업.md 에 지금 같이 갈 항목이 있나?"
    echo "     · 이번 세션에서 '나중에' 로 미룬 화면 수정·표기 수정이 있나?"
    echo ""
    echo "   배포가 실제로 거부되면 → 새 커밋 만들지 말고 Actions 에서 「재실행」."
    echo ""
  elif [ "${N24:-0}" -ge 6 ] || [ "${N1H:-0}" -ge 3 ]; then
    echo "⚠ 판이 쌓인다 — 최근 1시간 ${N1H}판 · 24시간 ${N24}판. 묶을 수 있으면 묶어라(차단은 없다)."
  fi
fi


# 캐시 자동 무효화: sw.js의 VERSION을 utils.js의 APP_VERSION과 동기화.
# sw.js VERSION이 바뀌면 서비스워커가 새 버전으로 인식 → 옛 캐시 삭제 + 자동 새로고침.
# (이전: sw.js가 V7.13에 멈춰 새 배포해도 캐시 안 비워지던 문제 해결)
APPVER=$(grep -E "^export const APP_VERSION" src/utils.js | sed -E "s/.*=\s*['\"]([^'\"]+)['\"].*/\1/")
# ⛔ 2.26-07 사고 — APP_VERSION 주석에 따옴표가 들어가면 위 sed 가 **주석 속 문자열**을 잡는다.
#   실측: 주석에 kind===<작은따옴표>X-RAY<작은따옴표> 를 적었더니 APPVER 가 "X-RAY" 가 됐고
#   sw.js 와 콘앱 캐시키(__APPV)가 통째로 "X-RAY" 로 동기화됐다(배포 직전 발견).
#   ⇒ 형식(옛 «이름 숫자.숫자[-숫자]» 또는 새 «이름 해.달.세자리»)에 안 맞으면 여기서 멈춘다. 조용히 나가면 캐시가 통째로 어긋난다.
if ! echo "$APPVER" | grep -qE "^[A-Za-z][A-Za-z ]* ([1-9]\.[0-9]+(-[0-9]+)?|(2[7-9]|[3-9][0-9])\.(0[1-9]|1[0-2])\.(00[1-9]|0[1-9][0-9]|[1-9][0-9]{2}))$"; then
  echo "✗ APP_VERSION 추출 실패 — 뽑힌 값: '"'"'$APPVER'"'"'"
  echo "   src/utils.js 의 APP_VERSION 줄 주석에 따옴표가 있는지 확인하십시오."
  exit 1
fi
if [ -n "$APPVER" ]; then
  sed -i "s/^const VERSION = '.*';/const VERSION = '$APPVER';/" public/sw.js
  echo "✓ sw.js VERSION → $APPVER 동기화"
  # 2.99-03: 변경 내용 한 줄(APP_NOTE)도 sw.js NOTE 로 — 업데이트 배너가 «무엇이 바뀌었는지» 보여 준다(검수사 요청).
  APPNOTE=$(grep -E "^export const APP_NOTE" src/utils.js | sed -E "s/.*=\s*'([^']*)'.*/\1/")
  if [ -n "$APPNOTE" ]; then
    #  ⚠ LC_ALL=C — C.UTF-8 로케일의 sed 가 한글·«—» 가 든 줄에서 '.*' 를 못 맞춰 조용히 안 바꾼다(3.0 빌드 실측). grep 은 -F 로 문자 그대로.
    LC_ALL=C sed -i "s|^const NOTE = '.*';.*|const NOTE = '$APPNOTE';   // build.sh 가 utils APP_NOTE 로 채운다|" public/sw.js
    LC_ALL=C grep -qF "const NOTE = '$APPNOTE';" public/sw.js && echo "✓ sw.js NOTE → $APPNOTE" || { echo "✗ sw.js NOTE 동기화 실패 — 배포 금지"; exit 1; }
  fi
  # 콘앱 화면 버전 라벨도 동기화 — 라벨로 신/구버전 구분 가능하게.
  #   (이전: 코드는 고쳐도 라벨이 V7.01로 박혀 업데이트 여부를 화면에서 알 수 없었음)
  # V7.91: V[0-9.]* → V[0-9.-]* — 빌드번호 하이픈을 패턴이 못 잡아 라벨이 누적 오염되던 버그 수정.
  # ConeOne 1.0: 콘앱 라벨은 검수앱 버전이 아니라 콘앱 자체 버전(__CONEV, cone.html 단일 소스)에서 동기화.
  CONEVER=$(grep -oE "window.__CONEV='[^']*'" public/cone.html | head -1 | sed -E "s/.*'([^']*)'.*/\\1/")
  sed -i "s/(주)그린마린 · \(V[0-9.-]*\|ConeOne [0-9.-]*\)/(주)그린마린 · $CONEVER/" public/cone.html
  echo "✓ cone.html 화면 버전 → $CONEVER 동기화(콘앱 자체 버전)"
  # V8.98-05: 콘앱 카고플랜 모듈 캐시키(__APPV)도 버전과 동기화 — 고정값(C7.67)이라
  #   cone-cargoplan.js를 새로 배포해도 폰이 옛 번들을 캐시로 계속 쓰던 사고 방지.
  sed -i "s/window.__APPV='[^']*'/window.__APPV='$APPVER'/" public/cone.html
  echo "✓ cone.html 모듈 캐시키(__APPV) → $APPVER 동기화"
  # 새해 번호(27.01.001): 콘앱 머리에는 «해.달» 만 보인다 — 줄이는 셈은 src/verShort.js 한 벌을 그대로 부른다(여기서 다시 셈하지 않는다).
  APPSHOW=$(node --input-type=module -e "import { shortVer } from './src/verShort.js'; process.stdout.write(shortVer(process.argv[1]));" "$APPVER")
  [ -n "$APPSHOW" ] && grep -q "window.__APPSHOW='" public/cone.html || { echo "✗ 콘앱 화면 판 번호(__APPSHOW) 동기화 실패 — 배포 금지"; exit 1; }
  sed -i "s/window.__APPSHOW='[^']*'/window.__APPSHOW='$APPSHOW'/" public/cone.html
  echo "✓ cone.html 머리 판 번호(__APPSHOW) → $APPSHOW 동기화"
  # __CONEV(콘앱 화면 자동갱신 감지 키)도 동기화 — V8.46에 멈춰 폰이 새 cone.html을 감지 못 하던 문제.
  # ConeOne 1.0: __CONEV는 콘앱 자체 버전 단일 소스 — 검수앱 버전으로 덮지 않는다(콘앱 수정 시 수동으로 올림).
  echo "✓ cone.html 화면 갱신키(__CONEV) = $CONEVER (콘앱 단일 소스, 동기화 안 함)"
  # V9.05-03: README 제목 버전도 동기화 — V8.09-03에 멈춰 있던 불일치 재발 방지.
  sed -i "s/^# \(Tallyman Master\|TallyOne\).*/# $APPVER (구 Tallyman Master)/" README.md
  echo "✓ README.md 제목 버전 → $APPVER 동기화"
  # V9.07-05 정리: 벌크탤리 버전 라벨도 동기화 — 이전엔 버전 문자열 자체가 없어
  #   벌크탤리만 "언제 판인지" 알 수 없었다(지침서에 '2026-06-12판'으로 방치).
  sed -i "s/<meta name=\"app-version\" content=\"(주)그린마린 · [^\"]*\">/<meta name=\"app-version\" content=\"(주)그린마린 · $APPVER\">/" bulk_tally.html
  echo "✓ bulk_tally.html 버전 라벨 → $APPVER 동기화"
  # V9.07-05 정리: 통합지침서는 최신 1개만 남긴다 — 누적 재발(저장소 48개·드라이브 28개) 원천 차단.
  KEEPGUIDE="평택항_검수_통합지침서_3앱통합본_$APPVER.md"
  if [ -f "$KEEPGUIDE" ]; then
    find . -maxdepth 1 -name '평택항_검수_통합지침서_3앱통합본_V*.md' ! -name "$KEEPGUIDE" -delete
    echo "✓ 구버전 통합지침서 정리 — $KEEPGUIDE 만 유지"
  else
    echo "⚠ $KEEPGUIDE 없음 — 지침서 파일명 버전을 APP_VERSION에 맞춰 갱신할 것"
  fi
  # V9.07-05 정리: 한글 파일명이 '#Uxxxx'로 깨진 채 커밋된 사본 제거(정상 파일과 중복된 낡은 사본).
  find . -maxdepth 2 -name '*#U*' -not -path './.git/*' -delete 2>/dev/null && echo "✓ 깨진 파일명(#Uxxxx) 정리"
else
  echo "⚠ APP_VERSION 추출 실패 — sw.js 수동 확인 필요"
fi

#@ 맞춤 끝
echo "[1/6] 옛 빌드 산출물 / vite 캐시 제거..."
rm -rf dist assets node_modules/.vite

echo "[2/6] 의존성 확인..."
[ ! -d node_modules ] && npm install --silent

# M6.94.5: vite build는 root index.html을 진입점으로 사용.
# 운영용 root index.html은 빌드본 (./assets/index-XXX.js 참조)이라
# vite가 이미 삭제된 옛 해시 파일을 import하려다 빌드 실패함.
# 해결: 빌드 직전에 진입 소스형 _index.entry.html을 root로 임시 복사.
# 빌드 후 dist/index.html (vite 생성 빌드본)을 root로 복원.
echo "[3/6] 빌드 직전: 진입 소스형으로 임시 교체..."
[ -f index.html ] && cp index.html index.html.production.bak
if [ ! -f _index.entry.html ]; then
  echo "✗ _index.entry.html 없음 — 진입 소스형 파일 누락"
  exit 1
fi
cp _index.entry.html index.html

echo "[4/6] vite build..."
npx vite build

echo "[5/6] dist → root 복사 (assets + index.html 모두)..."
cp -r dist/assets ./
cp dist/index.html ./
# V9.19-02: 마감 텔리 템플릿도 루트로 — Pages는 두 워크플로(Actions dist / 브랜치 루트)가
#   경합해 마지막에 끝난 쪽이 서빙된다(2026-07-28 실측). 루트·dist 양쪽 다 완전해야 한다.
[ -d dist/tally_templates ] && rm -rf ./tally_templates && cp -r dist/tally_templates ./
# 4.07 / 2.63: 실사 미르 전신 사진(public/mir_art/pNN.webp) — public/ 아래 폴더라 위의 «최상위 파일» 복사에 안 걸린다. 루트에도 있어야 Pages 가 서빙한다(콘앱·검수앱 둘 다 ./mir_art/ 를 부른다).
[ -d dist/mir_art ] && rm -rf ./mir_art && cp -r dist/mir_art ./
# 콘앱(독립 파일): dist의 cone.html을 루트로 복사 (Pages가 루트 서빙). 검수앱과 무관.
[ -f dist/cone.html ] && cp dist/cone.html ./
# 5.47-01: 폰 솜이(검수사 개인 비서 화면, 메뉴에 길 없음) — 루트에도 둬야 Pages 브랜치 서빙에서 열린다.
[ -f dist/somi.html ] && cp dist/somi.html ./
[ -d dist/somi-sprite ] && rm -rf ./somi-sprite && cp -r dist/somi-sprite ./   # 5.48 폰 솜이 움직임 그림(PC 솜이와 같은 몰티즈)
[ -d dist/card ] && rm -rf ./card && cp -r dist/card ./   # 5.84 연말 인사 카드 영상·그림·글꼴(public/card — 카드 때만 받는다 · sw 저장분에 넣지 않는다)
for _f in bye2026.mp4 bye2026.jpg new2027.mp4 new2027.jpg card400.woff2 card700.woff2; do [ -f "card/$_f" ] || { echo "⛔ card/$_f 가 루트에 없습니다 — 연말 인사 카드가 빈 바탕이 됩니다. 배포 금지"; exit 1; }; done
#   노래(mp3)는 src/card/cardCore.js 의 sound 줄에 적힌 것만 있어야 한다 — 노래를 빼면 그 줄만 지우면 된다
for _f in $(sed -n "s/^ *sound: '\([^']*\)'.*/\1/p" src/card/cardCore.js); do [ -f "card/$_f" ] || { echo "⛔ card/$_f(노래)가 없습니다 — public/card 에 넣거나 cardCore 의 sound 줄을 지우십시오. 배포 금지"; exit 1; }; done
for _f in somi.webmanifest somi-icon-192.png somi-icon-512.png somi-icon-maskable-512.png; do [ -f "dist/$_f" ] && cp "dist/$_f" ./; done   # 5.48 폰 솜이 자기 이름표·아이콘(검수사 사진)
# V7.46: 콘앱용 본체 카고플랜 V2 번들 — 같은 소스(PrintableCargoPlanV2+cargoPlanCore+사전)를 React째 번들
echo "[+] 콘앱 카고플랜 V2 번들 생성 (cone-cargoplan.js)..."
node_modules/.bin/esbuild src/coneCargoPlan.entry.jsx --bundle --outfile=public/cone-cargoplan.js \
  --format=iife --loader:.js=jsx --jsx=automatic --define:process.env.NODE_ENV='"production"' --minify --target=es2017 --log-level=error
cp public/cone-cargoplan.js dist/ 2>/dev/null || true
cp public/cone-cargoplan.js ./
echo "✓ cone-cargoplan.js 생성·복사 ($(du -h public/cone-cargoplan.js | cut -f1))" 
# ★ ConeOne 2.13: 미르 본체 번들 — 검수앱 엔진 + 콘 지식을 콘앱이 쓰게 한다.
#   ⛔ `export * from utils.js` 로 싸지 마라 — **xlsx 엑셀 라이브러리 1,219KB** 가 딸려온다(실측).
#     mirCore.entry.js 가 쓰는 것만 골라 import 하고 있으니 그 원칙을 깨지 말 것.
#   ⚠ React 를 안 싣는다(엔진이 순수 JS다) — 그래서 카고플랜 번들보다 훨씬 작다.
echo "[+] 미르 본체 번들 생성 (mir-core.js)..."
node_modules/.bin/esbuild src/mirCore.entry.js --bundle --outfile=public/mir-core.js \
  --format=iife --global-name=ConeMir --loader:.js=jsx --jsx=automatic \
  --define:process.env.NODE_ENV='"production"' --minify --target=es2017 --log-level=error
cp public/mir-core.js dist/ 2>/dev/null || true
cp public/mir-core.js ./
_MIRKB=$(du -k public/mir-core.js | cut -f1)
echo "✓ mir-core.js 생성·복사 (${_MIRKB} KB)"
# ★ ConeOne 3.17 (TallyOne 5.84): 연말 인사 카드 — 검수앱과 같은 판정·화면(src/card)을 콘앱용으로 묶는다(React·firebase 없음).
echo "[+] 콘앱 인사 카드 번들 생성 (cone-card.js)..."
node_modules/.bin/esbuild src/card/coneCard.entry.js --bundle --outfile=public/cone-card.js \
  --format=iife --minify --target=es2017 --log-level=error \
  --banner:js="// 콘앱 연말 인사 카드(src/card 를 build.sh 가 묶은 것 — 손으로 고치지 않는다)." \
  || { echo "⛔ cone-card.js 번들 실패 — 콘앱 인사 카드가 뜨지 않습니다. 배포 금지"; exit 1; }
cp public/cone-card.js dist/ 2>/dev/null || true
cp public/cone-card.js ./
_CCKB=$(du -k public/cone-card.js | cut -f1)
echo "✓ cone-card.js 생성·복사 (${_CCKB} KB)"
if [ "$_CCKB" -gt 30 ]; then
  echo "⛔ cone-card.js 가 30KB 를 넘었다 — src/card 가 React·firebase·utils 를 끌어들였는지 확인하십시오. 배포 금지"; exit 1
fi
# ★ ConeOne 3.08 (TallyOne 5.42): 사용 요청 글·판정 한 벌 — src/useReq.js(순수 함수)를 그대로 묶어 콘앱 문지기가 쓴다(window.TallyUseReq).
#   5.75: 입구는 src/coneUseReq.entry.js — 약속 위반 까닭 판정(dbReqCut.cutNoticeOf)을 함께 싣는다(나머지 손은 묶을 때 떨어진다).
#   콘앱은 번들이 따로라 글·판정을 cone.html 에 다시 적으면 두 벌이 된다 — 그래서 손으로 적지 않고 여기서 묶는다. 막힌 폰에서만 받는다.
echo "[+] 사용 요청 한 벌 번들 생성 (cone-usereq.js)..."
node_modules/.bin/esbuild src/coneUseReq.entry.js --bundle --outfile=public/cone-usereq.js \
  --format=iife --global-name=TallyUseReq --minify --target=es2017 --log-level=error \
  --banner:js="// 사용 요청 글·판정 한 벌(src/useReq.js 를 build.sh 가 묶은 것 — 손으로 고치지 않는다 · 약속 위반 까닭은 dbReqCut.js). 콘앱 막힌 화면이 쓴다." \
  || { echo "⛔ cone-usereq.js 번들 실패 — 콘앱 막힌 화면의 사용 요청서가 뜨지 않습니다. 배포 금지"; exit 1; }
cp public/cone-usereq.js dist/ 2>/dev/null || true
cp public/cone-usereq.js ./
_URKB=$(du -k public/cone-usereq.js | cut -f1)
echo "✓ cone-usereq.js 생성·복사 (${_URKB} KB)"
if [ "$_URKB" -gt 20 ]; then
  echo "⛔ cone-usereq.js 가 20KB 를 넘었다 — useReq.js 가 React·firebase·utils 를 끌어들였는지 확인하십시오(순수 함수만). 배포 금지"; exit 1
fi
# ★ ConeOne 3.09 (TallyOne 5.44): 사용 요청 결과 알림 부품 — 콘앱 서비스워커(cone-sw.js) 등록으로 FCM 토큰을 받는다(window.ConePush).
#   firebase/app·messaging 만 싣는다. 막힌 폰이 [사용 요청하기]를 누르고 알림을 허락했을 때만 받는다(콘앱 본체·첫 화면은 부르지 않는다).
echo "[+] 콘앱 결과 알림 부품 번들 생성 (cone-push.js)..."
node_modules/.bin/esbuild src/conePush.entry.js --bundle --outfile=public/cone-push.js \
  --format=iife --minify --target=es2017 --log-level=error \
  --banner:js="// 콘앱 사용 요청 결과 알림 부품(src/conePush.entry.js 를 build.sh 가 묶은 것 — 손으로 고치지 않는다). 막힌 폰이 알림을 허락했을 때만 받는다." \
  || { echo "⛔ cone-push.js 번들 실패 — 콘앱 막힌 폰이 결과 알림을 받지 못합니다. 배포 금지"; exit 1; }
cp public/cone-push.js dist/ 2>/dev/null || true
cp public/cone-push.js ./
_CPKB=$(du -k public/cone-push.js | cut -f1)
echo "✓ cone-push.js 생성·복사 (${_CPKB} KB)"
if [ "$_CPKB" -gt 120 ]; then
  echo "⛔ cone-push.js 가 120KB 를 넘었다 — firebase/app·messaging 말고 다른 것(database·React)이 딸려 왔는지 확인하십시오. 배포 금지"; exit 1
fi
if ! grep -q "cone-push.js" public/cone.html || ! grep -q "window.ConePush" public/cone.html; then
  echo "⛔ cone.html 문지기가 cone-push.js·window.ConePush 를 부르지 않는다 — 콘앱 결과 알림이 끊긴다. 배포 금지"; exit 1
fi
# ★ TallyOne 5.56 (ConeOne 3.11): DB 출입증 한 벌 — src/dbPass.js(검수앱이 쓰는 그 파일)를 묶어 콘앱·폰 솜이가 쓴다(window.DbPass).
#   익명 로그인(REST) → 대리 창구 /admit → 이 페이지의 DB REST 요청에 토큰. 판정은 창구 한 벌 — 손으로 cone.html 에 다시 적지 않는다.
echo "[+] DB 출입증 번들 생성 (db-pass.js)..."
node_modules/.bin/esbuild src/dbPass.entry.js --bundle --outfile=public/db-pass.js \
  --format=iife --minify --target=es2017 --log-level=error \
  --banner:js="// DB 출입증 한 벌(src/dbPass.js·dbPass.entry.js 를 build.sh 가 묶은 것 — 손으로 고치지 않는다). 콘앱·폰 솜이가 쓴다." \
  || { echo "⛔ db-pass.js 번들 실패 — 콘앱·폰 솜이가 DB 출입증을 받지 못합니다. 배포 금지"; exit 1; }
cp public/db-pass.js dist/ 2>/dev/null || true
cp public/db-pass.js ./
_DPKB=$(du -k public/db-pass.js | cut -f1)
echo "✓ db-pass.js 생성·복사 (${_DPKB} KB)"
if [ "$_DPKB" -gt 20 ]; then
  echo "⛔ db-pass.js 가 20KB 를 넘었다 — dbPass.js 가 firebase·React·utils 를 끌어들였는지 확인하십시오. 배포 금지"; exit 1
fi
for _pg in public/cone.html public/somi.html; do
  if ! grep -q "db-pass.js" "$_pg" || ! grep -q "DbPass.start" "$_pg"; then echo "⛔ $_pg 가 db-pass.js·DbPass.start 를 부르지 않는다 — 출입증이 빠진다. 배포 금지"; exit 1; fi
done
#  3.41: 답 고르기 한 벌(mirAnswer + chiefAnswers·cargoPlanCore)이 실려 747KB → 약 930KB. 베이사전(twin→shipStructure 1.2MB)·
#    마감텔리(tallyReport)·PORT-MIS 매처는 검수앱이 ctx 로 실어 주고 번들에는 안 싣는다 — 이 선을 넘으면 그것이 딸려 온 것이다.
if [ "$_MIRKB" -gt 1000 ]; then
  echo "  ⚠ 미르 번들이 1000KB를 넘었다 — xlsx·베이사전(twin/shipStructure)·tallyReport 가 딸려 들어왔는지 --analyze 로 확인할 것"
fi
# M7.18b: sw.js·manifest도 루트로 복사. 이게 빠져서 루트 sw.js가 V7.13에 멈춰
#   새 배포해도 캐시 무효화가 안 되던 문제 해결. 서비스워커 버전 갱신은 루트 sw.js 기준.
[ -f dist/sw.js ] && cp dist/sw.js ./ && echo "  ✓ 루트 sw.js 갱신 (캐시 무효화 반영)"
[ -f dist/manifest.webmanifest ] && cp dist/manifest.webmanifest ./

# ★ TallyOne 1.61-01: public/ 의 루트 자산을 **목록에 기대지 않고** 전부 복사한다.
#   사고 2026-08-13 — 검수사가 CASP 플랜 PDF 를 올리자
#     `Failed to fetch dynamically imported module: .../pdf.worker.min.mjs` 로 막혔다.
#   원인: `public/pdf.worker.min.mjs` 는 있는데 **루트로 복사하는 줄이 없었다.**
#     이 위 복사문들은 sw.js·manifest·cone.html 처럼 **파일 이름을 하나씩 적어 둔** 방식이라,
#     public/ 에 새 파일이 생기면 누가 여기 한 줄을 더 적어야만 배포된다. 워커는 그 줄이 없었다.
#     (1GB 정리 커밋 3e36816 이 dist/pdf.worker.min.mjs 를 지운 뒤로 루트에도 없는 상태였다.)
#   pdfBayParser.js:15 는 `BASE_URL + 'pdf.worker.min.mjs'` 로 **루트**를 찾으므로 404 였다.
#   → 이름을 적는 대신 public/ 의 최상위 파일을 통째로 민다. 다음에 무엇이 추가돼도 안 빠진다.
echo "[+] public/ 루트 자산 복사..."
_pub=0
for f in public/*; do
  [ -f "$f" ] || continue                       # 디렉터리는 위에서 개별 처리(tally_templates 등)
  b=$(basename "$f")
  cp "$f" ./ && cp "$f" dist/ 2>/dev/null
  _pub=$((_pub+1))
done
echo "  ✓ public 루트 파일 ${_pub}개 복사 (pdf.worker.min.mjs 포함)"
# ★ 4.89 판 C: 처음 열 때 받는 화면 조각도 서비스워커 설치 때 미리 받게 — dist/assets 의 js·css 전부를 sw.js PRECACHE_EXTRA 한 줄에 박는다.
#   (public/sw.js 는 빈 목록 그대로 — 위 복사 뒤에 dist/sw.js·루트 sw.js 만 채운다. 목록이 비면 오프라인에서 수석 화면이 막히므로 빌드를 세운다.)
_PRE=$(cd dist && ls assets/*.js assets/*.css 2>/dev/null | sed 's|^|./|' | awk 'BEGIN{ORS=""} {printf "%s\x27%s\x27", (NR>1?", ":""), $0}')
if [ -z "$_PRE" ]; then echo "⛔ 4.89 sw 미리받기 목록이 비었습니다 — dist/assets 를 확인하십시오."; exit 1; fi
for _SW in dist/sw.js sw.js; do
  LC_ALL=C sed -i "s|^const PRECACHE_EXTRA = \[\];.*|const PRECACHE_EXTRA = [$_PRE];   // build.sh 4.89 가 채운다|" "$_SW"
  LC_ALL=C grep -q "^const PRECACHE_EXTRA = \['\./assets/" "$_SW" || { echo "⛔ 4.89 $_SW 미리받기 목록 채우기 실패 — 배포 금지"; exit 1; }
done
echo "  ✓ 4.89 sw 미리받기 목록 — 조각 $(echo "$_PRE" | tr ',' '\n' | wc -l)개 (dist/sw.js · 루트 sw.js)"
# 워커는 PDF 파싱의 필수 자산이라 없으면 빌드를 세운다 — 조용히 나가면 현장에서 막힌다.
if [ ! -f ./pdf.worker.min.mjs ]; then
  echo "⛔ pdf.worker.min.mjs 가 루트에 없습니다 — CASP 플랜 PDF 읽기가 통째로 막힙니다."
  exit 1
fi
# 1.61-02: 파일이 있어도 **번들이 찾는 경로**가 틀리면 소용없다(그래서 한 번 놓쳤다).
#   base:'./' 라 `workerSrc="./pdf.worker.min.mjs"` 가 박히면 브라우저가 assets/ 안을 찾아 404 다.
#   문서 기준 절대 URL(new URL(...,document.baseURI))이 박혔는지 번들에서 직접 본다.
#  4.87-10: PDF 해석기가 본체에서 떨어진 동적 청크가 됐다 — 본체 한 파일이 아니라 assets/*.js 전부를 본다.
for _WJS in assets/*.js; do
  [ -f "$_WJS" ] || continue
  if grep -q 'workerSrc="\./pdf\.worker\.min\.mjs"' "$_WJS"; then
    echo "⛔ 번들($_WJS)에 상대 경로 workerSrc 가 박혔습니다 — assets/ 안을 찾아 404 가 납니다(2026-08-13 사고)."
    exit 1
  fi
done

echo "[6/6] 검증..."
JSFILE=$(ls assets/index-*.js 2>/dev/null | head -1)
if [ -z "$JSFILE" ]; then
  echo "✗ assets/index-*.js 없음 - 빌드 실패"
  exit 1
fi
echo "✓ 빌드 산출물: $JSFILE"

# 루트 index.html이 빌드본인지 확인
if ! grep -q '\./assets/index-' index.html; then
  echo "✗ 루트 index.html이 빌드본 아님 — production에서 작동 안 함"
  exit 1
fi
if grep -q '/src/main.jsx' index.html; then
  echo "✗ 루트 index.html에 소스형 진입점이 남아있음"
  exit 1
fi
echo "✓ 루트 index.html: 빌드본 (./assets/index-XXX.js 참조, production 작동)"

# 루트 index.html이 참조하는 해시 파일이 실제 assets/에 존재하는지
# M6.94.5: grep을 script/link 태그 안으로 한정. 주석 안 placeholder 매칭 방지.
REFJS=$(grep -oE '<script[^>]*src="\./assets/index-[a-zA-Z0-9_-]+\.js"' index.html | grep -oE 'assets/index-[a-zA-Z0-9_-]+\.js' | head -1)
REFCSS=$(grep -oE '<link[^>]*href="\./assets/index-[a-zA-Z0-9_-]+\.css"' index.html | grep -oE 'assets/index-[a-zA-Z0-9_-]+\.css' | head -1)
if [ ! -f "$REFJS" ]; then
  echo "✗ 참조 $REFJS 가 실제 파일 없음"
  exit 1
fi
if [ ! -f "$REFCSS" ]; then
  echo "✗ 참조 $REFCSS 가 실제 파일 없음"
  exit 1
fi
echo "✓ 루트 참조 파일 존재 확인: $REFJS, $REFCSS"
#  ★ 4.87-10: 청크 고정(vite manualChunks) — index.html 이 본체 말고도 vendor·baydict 를 modulepreload 로 부른다.
#    본체·CSS 하나만 확인하면 vendor 가 빠져도 통과한다 — index.html 이 부르는 assets 전부가 실재하는지 본다.
_NREF=0
for _f in $(grep -oE '<(script|link)[^>]*(src|href)="\./assets/[A-Za-z0-9_.-]+\.(js|css)"' index.html | grep -oE 'assets/[A-Za-z0-9_.-]+\.(js|css)'); do
  [ -f "$_f" ] || { echo "✗ index.html 이 부르는 $_f 가 실제 파일 없음"; exit 1; }
  _NREF=$((_NREF+1))
done
for _c in vendor baydict; do
  grep -qE "\./assets/$_c-[A-Za-z0-9_-]+\.js" index.html || { echo "✗ index.html 이 $_c 청크를 안 부른다 — vite.config.js manualChunks 확인"; exit 1; }
done
echo "✓ index.html 이 부르는 assets ${_NREF}개 전부 실재 (본체·vendor·baydict·css)"

#@ 검사
node tools/smoke_shiftname27003.cjs "$PWD" || { echo "✗ 근무자 이름(고른 조 끝+30분)·관리자 사진 연막검사 실패 — 배포 금지"; exit 1; }
# 5.77-01 미르 «몇 시에 끝나» 남은 대수 — 전체는 선석배정(없으면 앱), 야드 준비분은 전체로 쓰지 않는다 · 검수앱 두 길·콘앱 같은 글
node tools/smoke_card583.cjs "$PWD" || { echo "✗ 연말 인사 카드 연막검사 실패 — 배포 금지"; exit 1; }
# 새해 번호 27.01.001 — 화면은 «27.01» · 업데이트 배너 · 콘앱 머리 · 번호 꼴 검사
node tools/smoke_yearver.cjs "$PWD" || { echo "✗ 새해 번호 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_mireta577.cjs "$PWD" || { echo "✗ 미르 남은 대수 연막검사 실패 — 배포 금지"; exit 1; }
# 창구 돈 셈(2.1부터) — 클로드 하루 3달러·한 달 30달러 셈을 DB 칸에 적고, 셈이 안 되면 부르지 않는가(가짜 RTDB REST · ETag 412 · 소스와 묶음 둘 다)
node tools/smoke_spend_gate.cjs "$PWD" || { echo "✗ 창구 돈 셈 연막검사 실패 — 배포 금지"; exit 1; }
# 창구 2.2 — 클로드 길은 로그인 증표가 맞고 출입증이 산 기기만 연다(가짜 공개키·가짜 DB · 소스와 묶음 둘 다)
node tools/smoke_gate22.cjs "$PWD" || { echo "✗ 창구 2.2 문지기 연막검사 실패 — 배포 금지"; exit 1; }
# 5.76 수석 상황판 새 화면 — 지금 화면이 앞 판과 글자까지 같은가 · 미르 «몇 시에 끝나» 답이 앞 판과 같은가 · 새 화면의 셈
node tools/smoke_board2.cjs "$PWD" || { echo "✗ 수석 상황판 새 화면 연막검사 실패 — 배포 금지"; exit 1; }
node tools/regress_board2head.cjs "$PWD" || { echo "✗ 수석 상황판 머리 한 줄 검사 실패 — 배포 금지"; exit 1; }
node tools/regress_board2tiles.cjs "$PWD" || { echo "✗ 수석 상황판 숫자판 검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_board2short.cjs "$PWD" || { echo "✗ 수석 상황판 낮은 창 네 척 글 검사 실패 — 배포 금지"; exit 1; }
# 5.77-01 오류 화면을 30분 넘게 두면 로그인 이름을 맡기지 않는다(자동 로그아웃이 없는 수석은 그대로)
node tools/smoke_ebkeep57701.cjs "$PWD" || { echo "✗ 오류 화면 이름 맡김 연막검사 실패 — 배포 금지"; exit 1; }
# 5.77 새 화면에서 지금 화면으로 돌아오는 길
node tools/smoke_screenback577.cjs "$PWD" || { echo "✗ 새 화면에서 돌아오는 길 연막검사 실패 — 배포 금지"; exit 1; }
# 5.77 뒤 «끝난 배» 새 화면 — 옮긴 처리기의 쓰기·파일이 앞 판과 같은가 · 끈 화면이 같은가 · 새 셈
node tools/smoke_done2.cjs "$PWD" || { echo "✗ «끝난 배» 새 화면 연막검사 실패 — 배포 금지"; exit 1; }
node tools/regress_done2chips584.cjs "$PWD" || { echo "✗ «끝난 배» 달 단추 줄 세로 스크롤 검사 실패 — 배포 금지"; exit 1; }
# 5.85-05 마감 텔리와 맞댄 뒤 보관 — 맞대는 중이 아니면 앞 판 그대로 · 같음/다름/기다림 · 3분 쉼 · 서버에서 다시 읽은 판정 · 끝난 배 글 (메모리 DB 스텁)
SMOKE_TM=$(mktemp /dev/shm/hometmp/_smoketm_XXXXXX.cjs)
npx esbuild tools/smoke_tallymatch58505_entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_TM" --loader:.js=jsx --loader:.png=dataurl --jsx=automatic --log-level=error \
    --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js --alias:pdfjs-dist/build/pdf="$(pwd)/tools/stub_pdfjs.js" \
  && NODE_PATH="$PWD/node_modules" TZ=Asia/Seoul node tools/smoke_tallymatch58505.cjs "$SMOKE_TM" || { rm -f "$SMOKE_TM"; echo "✗ 5.85-05 마감 텔리 맞댐 연막검사 실패 — 배포 금지"; exit 1; }
rm -f "$SMOKE_TM"
# V9.23-06: 렌더 연막검사 — 실제로 한 번 그려 본다.
#   빌드 성공·번들 grep 통과에도 앱이 죽은 사고(hidden→issues TDZ)를 겪었다.
echo "[+] 렌더 연막검사 (BayGridEditor)..."
SMOKE_OUT=$(mktemp /dev/shm/hometmp/_smoke_XXXXXX.js)   # V9.24: 고정 경로가 타 세션 잔재(권한 다른 uid)와 충돌해 검사가 통째로 건너뛰어졌다
if npx esbuild tools/smoke_entry.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --jsx=automatic \
     --outfile="$SMOKE_OUT" --define:process.env.NODE_ENV='"development"' --log-level=error; then
  node tools/smoke_render.cjs "$SMOKE_OUT" || { echo "✗ 렌더 연막검사 실패 — 배포 금지"; exit 1; }
  SMOKE_BP=$(mktemp /dev/shm/hometmp/_smokebp_XXXXXX.js)
  if npx esbuild tools/smoke_bayplan.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --jsx=automatic \
       --outfile="$SMOKE_BP" --define:process.env.NODE_ENV='"development"' --log-level=error; then
    node tools/smoke_bayplan.cjs "$SMOKE_BP" || { echo "✗ BayPlan 연막검사 실패 — 배포 금지"; exit 1; }
  else
    echo "✗ BayPlan 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; exit 1
  fi
  # 3.2: 선적 플랜 목적지(POD)별 무늬 — 실데이터 두 항차(ATPR 2640W 전체선적·MCSC 633N 일부선적)로 세 화면을 그려 무늬 배정·제외 규칙을 센다.
  SMOKE_HL=$(mktemp /dev/shm/hometmp/_smokehl_XXXXXX.js)
  if npx esbuild tools/smoke_podpat.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
       --outfile="$SMOKE_HL" --define:process.env.NODE_ENV='"development"' --log-level=error; then
    node tools/smoke_podpat.cjs "$SMOKE_HL" || { echo "✗ 목적지색 연막검사 실패 — 배포 금지"; exit 1; }
  # 3.33: 콘앱 카고플랜 베이 차례 뒤집기 — 같은 번들을 실렌더해 BAY 차례를 읽는다
  node tools/smoke_coneflip.cjs "$SMOKE_HL" || { echo "✗ 콘앱 카고플랜 뒤집기 연막검사 실패 — 배포 금지"; exit 1; }
  # ConeOne 2.46: 콘앱이 «호기가 안 오는 동방»에서 검수앱과 같은 호기를 쓰는가 — 배선과 판정 한 벌을 잰다.
  SMOKE_CCM=$(mktemp /dev/shm/hometmp/_ccm_XXXXXX.mjs)
  SMOKE_CCO=$(mktemp /dev/shm/hometmp/_cco_XXXXXX.cjs)
  printf 'export { craneBaysByTime } from "%s/src/utils.js";\n' "$PWD" > "$SMOKE_CCM"
  if npx esbuild "$SMOKE_CCM" --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_CCO" --log-level=error; then
    node tools/smoke_conecrane.cjs "$SMOKE_CCO" || { echo "✗ 콘앱 호기 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CCM" "$SMOKE_CCO"; exit 1; }
    rm -f "$SMOKE_CCM" "$SMOKE_CCO"
  else
    echo "✗ 콘앱 호기 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_CCM" "$SMOKE_CCO"; exit 1
  fi
  # 3.53-07: 호기·장 짝짓기 — KKAK 2609N(동방) 실적·QC 사본으로 craneBaysByTime 이 대수로 짝을 고르는지(1호기→38 · 3호기→26) 잰다.
  SMOKE_CPM=$(mktemp /dev/shm/hometmp/_cpm_XXXXXX.mjs)
  SMOKE_CPO=$(mktemp /dev/shm/hometmp/_cpo_XXXXXX.cjs)
  printf 'export { craneBaysByTime, craneBoardOf, pairCranesByCount, pairCranesForGroups } from "%s/src/utils.js";\n' "$PWD" > "$SMOKE_CPM"
  if npx esbuild "$SMOKE_CPM" --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_CPO" --log-level=error; then
    node tools/smoke_cranepair.cjs "$SMOKE_CPO" || { echo "✗ 호기·장 짝짓기 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CPM" "$SMOKE_CPO"; exit 1; }
    rm -f "$SMOKE_CPM" "$SMOKE_CPO"
  else
    echo "✗ 호기·장 짝짓기 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_CPM" "$SMOKE_CPO"; exit 1
  fi
  # 3.49: 해치커버 자동 판정 — SWTD 9013E(PCTC)·KKLC 2608N(동방) 실적 사본으로 utils.hatchEventsOf 를 실소스 그대로 돌려 열림·닫힘 사건 24건을 실측 판독과 대조한다.
  #   따라가기는 이 판정을 묻지 않고 reports 에 적으므로 판정이 소리 없이 바뀌면 타임시트가 틀린다. 문지기(해치 제외 배·미래 실적·workEndAt+2h)·보고 상태 한 벌도 같이 잰다.
  SMOKE_HAM=$(mktemp /dev/shm/hometmp/_ham_XXXXXX.mjs)
  SMOKE_HAO=$(mktemp /dev/shm/hometmp/_hao_XXXXXX.cjs)
  printf 'export { hatchEventsOf, hatchReportedOf, isHatchSkipShipInfo } from "%s/src/utils.js";\nexport { buildBayPagesFromSummary } from "%s/src/cargoPlanCore.js";\n' "$PWD" "$PWD" > "$SMOKE_HAM"
  if npx esbuild "$SMOKE_HAM" --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_HAO" --log-level=error; then
    node tools/smoke_hatchauto.cjs "$SMOKE_HAO" || { echo "✗ 해치 자동 판정 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_HAM" "$SMOKE_HAO"; exit 1; }
    rm -f "$SMOKE_HAM" "$SMOKE_HAO"
  else
    echo "✗ 해치 자동 판정 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_HAM" "$SMOKE_HAO"; exit 1
  fi
  # 3.60: 엠티실 기록지 사진 — ATPR 2643W 실사진 AI 실응답 두 번으로 src/esealPhoto.js 를 실소스 그대로 돌려 세 자리→여섯 자리와 틀린 짝 자동 0 을 잰다.
  SMOKE_ESM=$(mktemp /dev/shm/hometmp/_esm_XXXXXX.mjs)
  SMOKE_ESO=$(mktemp /dev/shm/hometmp/_eso_XXXXXX.cjs)
  printf 'export * from "%s/src/esealPhoto.js";\nexport { esealSheetPages, esealSizeOf, esealSheetHTML } from "%s/src/esealSheet.js";\n' "$PWD" "$PWD" > "$SMOKE_ESM"
  if npx esbuild "$SMOKE_ESM" --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_ESO" --log-level=error; then
    node tools/smoke_esealphoto.cjs "$SMOKE_ESO" || { echo "✗ 엠티실 사진 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_ESM" "$SMOKE_ESO"; exit 1; }
    rm -f "$SMOKE_ESM" "$SMOKE_ESO"
  else
    echo "✗ 엠티실 사진 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_ESM" "$SMOKE_ESO"; exit 1
  fi
  # 3.71: 엠티실 음성 입력 — ATPR 2644W 실항차 372대로 src/esealVoice.js 를 실소스 그대로 돌려 위해행 엠티 184대 판별·뒷 세 자리→여섯 자리·다른 배 불간섭을 잰다.
  SMOKE_EVM=$(mktemp /dev/shm/hometmp/_evm_XXXXXX.mjs)
  SMOKE_EVO=$(mktemp /dev/shm/hometmp/_evo_XXXXXX.cjs)
  printf 'export * from "%s/src/esealVoice.js";\n' "$PWD" > "$SMOKE_EVM"
  if npx esbuild "$SMOKE_EVM" --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_EVO" --log-level=error; then
    NODE_PATH="$PWD/node_modules" node tools/smoke_esealvoice.cjs "$SMOKE_EVO" || { echo "✗ 엠티실 음성 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_EVM" "$SMOKE_EVO"; exit 1; }
    rm -f "$SMOKE_EVM" "$SMOKE_EVO"
  else
    echo "✗ 엠티실 음성 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_EVM" "$SMOKE_EVO"; exit 1
  fi
  # 3.71: 엠티실 음성 막대 화면 — 같은 실항차 컨으로 EsealVoiceBar 를 그려 ATPR 위해행 엠티 선적에서만 뜨는지(양하·다롄행·다른 배·카드 없음은 빈 화면) 잰다.
  NODE_PATH="$PWD/node_modules" node tools/smoke_esealvoicebar.cjs || { echo "✗ 엠티실 음성 막대 연막검사 실패 — 배포 금지"; exit 1; }
  # 3.75: 수동 트윈 선적 — 앞 자리를 정하면 뒤가 짝꿍 자리로 자동 배정되고 뒤 카드가 따라 바뀌는지, 끄거나 뒤 컨이 없으면 종전 그대로인지. 실항차 ATPR 2644W 실 BAPLIE 로 PositionEditModal 을 jsdom 에 띄워 눌러 본다.
  NODE_PATH="$PWD/node_modules" node tools/smoke_twinauto.cjs || { echo "✗ 수동 트윈 자동 짝꿍 연막검사 실패 — 배포 금지"; exit 1; }
  # 3.76: 인원 접근 온오프 — 실소스(staffList·firebase)를 메모리 DB 로 돌려 켜고 끄는 규칙(관리자만·소유자 불가·본인 불가·되돌리면 복원)을 잰다. 로그인·확정·실시간·화면은 배선 문자열 확인뿐(동작은 사람이 눌러 본다).
  NODE_PATH="$PWD/node_modules" node tools/smoke_staffoff.cjs || { echo "✗ 접근 온오프 연막검사 실패 — 배포 금지"; exit 1; }
  NODE_PATH="$PWD/node_modules" node tools/smoke_exec554.cjs || { echo "✗ 5.54 임원진 자격 연막검사 실패 — 배포 금지"; exit 1; }
  node tools/smoke_rowtime464.mjs || { echo "✗ 항차 목록 시간·출항 배지 연막검사 실패 — 배포 금지"; exit 1; }   # 4.64-04
  # 3.77: 자동 가이드 «베이 먼저» — 실소스 buildGuidedQueue 로 DPRT 2611N 3호기 33·34·35번 베이 실제 순서를 재생(대조군 포함)하고 양하·선적 물리 종속을 잰다.
  NODE_PATH="$PWD/node_modules" node tools/smoke_bayfirst.cjs || { echo "✗ 베이 먼저 연막검사 실패 — 배포 금지"; exit 1; }
  NODE_PATH="$PWD/node_modules" node tools/smoke_baysplit442.cjs || { echo "✗ 자동 가이드 23번·(24)25번 나눠 고르기 연막검사 실패 — 배포 금지"; exit 1; }   # 4.42
  NODE_PATH="$PWD/node_modules" node tools/smoke_dischargeswap442.cjs || { echo "✗ 양하 실제 내린 자리 맞바꿈 연막검사 실패 — 배포 금지"; exit 1; }   # 4.42-04
  NODE_PATH="$PWD/node_modules" node tools/smoke_dischargeinfer455.cjs || { echo "✗ 양하 내린 순서 칸 추정 연막검사 실패 — 배포 금지"; exit 1; }   # 4.55-03
  NODE_PATH="$PWD/node_modules" node tools/smoke_pbt456.cjs || { echo "✗ 속성(무작위 입력) 연막검사 실패 — 배포 금지"; exit 1; }   # 4.56: 양하 칸 추정·양하 정확도·자동 맞교환 + 변이 점검
  node tools/smoke_cnfull534.mjs || { echo "✗ 컨번호 전체 표기·호출 연막검사 실패 — 배포 금지"; exit 1; }   # 5.34
  node tools/smoke_simple560.cjs || { echo "✗ 5.60 작업 단순화 연막검사 실패 — 배포 금지"; exit 1; }   # 5.60 양하 완료하고 선적 시작 · 이 홀드 바로 선적
  node tools/smoke_closing561.cjs || { echo "✗ 5.61 마감 점검 연막검사 실패 — 배포 금지"; exit 1; }
  node tools/smoke_simple561.cjs || { echo "✗ 5.61 작업 단순화 연막검사 실패 — 배포 금지"; exit 1; }
  node tools/smoke_autobay562.cjs || { echo "✗ 5.62 시작 보고 뒤 베이모드 연막검사 실패 — 배포 금지"; exit 1; }
  node tools/smoke_keyslot564.cjs || { echo "✗ 5.64 키자리 연막검사 실패 — 배포 금지"; exit 1; }   # 5.64 연태배 키자리 — 자료에 없는 20피트 빈 컨
  node tools/smoke_activity566.cjs || { echo "✗ 5.66 한 일·상황판 이름 연막검사 실패 — 배포 금지"; exit 1; }   # 5.66 관리앱 활동 «한 일»(출력·입력 기록) · 상황판 호기 이름(미르 등록)·맨 밑 줄 보고 이름
  node tools/smoke_ownact565.cjs || { echo "✗ 5.65 입력한 일·TXT 가르기 연막검사 실패 — 배포 금지"; exit 1; }   # 5.65 관리앱 활동 «입력한 일» · 한꺼번에 놓는 칸이 TXT 내용으로 가르기
  node tools/smoke_bb567.cjs || { echo "✗ 5.67 BB 화물·FR 사진 연막검사 실패 — 배포 금지"; exit 1; }   # 5.67 엠티 FR 위 벌크 등록 = 풀 · 사진 필요 알림(막지 않음)
  node tools/smoke_frshots27.cjs || { echo "✗ FR 사진 세 칸 연막검사 실패 — 배포 금지"; exit 1; }   # FR 사진 칸 셋 — 옛 한 장·옛 판 덮어쓰기·두 폰·BB 되돌리기·관리자·보관 · 사진 0장에도 작업은 막지 않음
  node tools/smoke_swapfix571.cjs || { echo "✗ 5.70-04 맞교환 계획 자리 연막검사 실패 — 배포 금지"; exit 1; }   # 5.70-04 컨 맞교환 — 카드·베이 그림·미르·선적확인 저장이 한 자리 · 겹침·빈칸 0 · STSE 2699E·OBWH 2825E
  node tools/smoke_twinswap56701.cjs || { echo "✗ 5.67-01 트윈 앞뒤 맞교환 연막검사 실패 — 배포 금지"; exit 1; }   # 5.67-01 ATPR 2657W 13·15-02-02 — 두 컨만 한 번에 · 카드 유지 · 확인 한 번
  node tools/smoke_swaptwin27004.cjs || { echo "✗ 27.01.004 밀려난 컨 트윈 연막검사 실패 — 배포 금지"; exit 1; }   # 27.01.004 앞뒤가 둘 다 밀려난 쌍은 묶고 한쪽만 밀려난 쌍은 안 묶음 · DXQD 2649W
  node tools/smoke_reportequip56701.cjs || { echo "✗ 5.67-01 보고의 내 호기 연막검사 실패 — 배포 금지"; exit 1; }   # 5.67-01 ATPR 2657W 04:30 — 등록보다 늦게 고른 호기 · 새로고침·재로그인
  node tools/smoke_mirreport568.cjs || { echo "✗ 5.68 미르에게 알리는 보고 연막검사 실패 — 배포 금지"; exit 1; }   # 5.68 ATPR 2657W 04:21 — 누가·몇 시 몇 분·몇 호기·무엇을 · 철수 구간 · 동방 짐작 호기 · 두 미르 칸
  node tools/smoke_portmisfit569.cjs || { echo "✗ 5.69 PORT-MIS 신고 판정 연막검사 실패 — 배포 금지"; exit 1; }   # 5.69 지난·다음 기항 신고가 이번 항차에 안 붙는다 — 실자료 51항차 · 경계 앞뒤 1분 · 다섯 길 · 홈·항차·X-RAY 화면 · 미르(검수앱·콘앱)
  node tools/smoke_prevport.cjs || { echo "✗ 5.74 앞 항구 출항 연막검사 실패 — 배포 금지"; exit 1; }   # 5.74 인천 출항 한 줄 — 판정 갈래·실자료 표본·항로표 KMV·미르·홈(옛·새)·항차 화면
  node tools/smoke_rzorseq570.cjs || { echo "✗ 5.70 RZOR 순번 재료 연막검사 실패 — 배포 금지"; exit 1; }   # 5.70 R137E~R142E — 터미널 실적 없이 완료 기록으로 덱 짐작 · 크레인 베이 22/14 · 가3~가7
  node tools/smoke_workfix57002.cjs || { echo "✗ 5.70-02 작업 화면 수리 연막검사 실패 — 배포 금지"; exit 1; }   # 5.70-02 닫기 뒤 데크 · 선적 홀드 끝 · 두 번 누름 · 호기 물음 한 번 · 중단 뒤 재개 띠 · 양하 취소 글 · 베이모드 첫 테두리
  NODE_PATH="$PWD/node_modules:$(npm root -g)" node tools/smoke_conebright31203.cjs || { echo "✗ 콘앱 3.12-03 밝은 화면 연막검사 실패 — 배포 금지"; exit 1; }   # 3.12-03 콘 타이밍 카드·위 띠·배 목록 — 4단계 대비 4.5 이상 · 1~3단계 색 그대로
  node tools/smoke_chiefidle533.mjs || { echo "✗ 수석 상황판 대기 화면 연막검사 실패 — 배포 금지"; exit 1; }   # 5.33
  node tools/smoke_lugbulk53501.mjs || { echo "✗ 수화물·벌크 마감텔리 기준 연막검사 실패 — 배포 금지"; exit 1; }   # 5.35-01
  node tools/smoke_crewhead53602.mjs || { echo "✗ 로그인 현황판 검수원 수 연막검사 실패 — 배포 금지"; exit 1; }   # 5.36-02
  node tools/smoke_kakaocrew53503.mjs || { echo "✗ 카톡 보고 → 호기 검수원 기록 연막검사 실패 — 배포 금지"; exit 1; }   # 5.35-03
  node tools/smoke_kakaochief54403.mjs || { echo "✗ 5.44-03 카톡 보고로 수석 호기 등록 막기 연막검사 실패 — 배포 금지"; exit 1; }   # 5.44-03: 수석 등록·교대·작업자 안 씀 · 일반 그대로 · AI 칩 · 헬퍼(서버 직책 없음)
  node tools/smoke_somiask546.mjs || { echo "✗ 5.46 미르→솜이 세관 자료 부탁 판정 연막검사 실패 — 배포 금지"; exit 1; }   # 5.46: 실자료 16:18 항차 9개 — 작업 일정 어제~5일 뒤·양하·출항 전·세관 줄 0·XRAY 0(0건 확인·다시 보기 작업 시작 1시간 전후 한 번)·솜이 쉼 1시간·자유 열람 기기만·도움말 없음
  node tools/smoke_somilist548.mjs || { echo "✗ 5.48 MFN·리스트 부족 세관리스트 다시 받기 판정 연막검사 실패 — 배포 금지"; exit 1; }   # 5.48: DJCT 0230E 실자료 · 부족 6 · 1시간/시작 2시간 전부터 30분 · 맞으면 멈춤
  node tools/smoke_somibase549.mjs || { echo "✗ 5.49-01 선사 자료 전 솜이 부탁 금지 연막검사 실패 — 배포 금지"; exit 1; }   # 5.49-01: 12-10 12:55 실자료 부탁 8건 — EDI·리스트 있는 ATPR·DPRT 만
  node tools/smoke_bundledone547.mjs || { echo "✗ 5.47 빈 FR 묶음 대표번호 완료 따라가기 연막검사 실패 — 배포 금지"; exit 1; }   # 5.47: 실자료 PCSZ 2637E 13묶음 — 리스트 경고 39 → 안내 · 대표 완료 → 나머지 39 · 작업량 묶음 1대 · 취소 같이 풀림
  node tools/smoke_bundleview548_01.mjs || { echo "✗ 5.49-01 빈 FR 묶음 표기(자료별 대조) 연막검사 실패 — 배포 금지"; exit 1; }   # 5.49-01: 실자료 PCSZ 2637E — 묶음 나머지 어긋남 39 → 0 · 정보·소리 없음 · 묶음 13줄 전부·대표 맨 앞·열한 자 · 깨진 서류면 나머지 남김
  node tools/smoke_listbox54902.mjs || { echo "✗ 5.49-04 리스트 탭 자료 점검 상자 빈 FR 묶음 나머지 연막검사 실패 — 배포 금지"; exit 1; }   # 5.49-04: 실자료 PCSZ 2637E — EDI 추가 필요 39 → 묶음 나머지 한 줄 · 숫자 그대로
  node tools/smoke_freemodel54905.cjs || { echo "✗ 5.49-05 무료 제미나이 모델 연막검사 실패 — 배포 금지"; exit 1; }   # 5.49-05: 사진 읽기·엠티실·키 시험 창이 무료 키로 되는 모델만
  node tools/smoke_guard552.cjs "$PWD" || { echo "✗ 5.52 비밀번호 창구 연막검사 실패 — 배포 금지"; exit 1; }   # 5.52: admin_guard 는 창구로만
  node tools/smoke_claudeproxy550.cjs "$PWD" || { echo "✗ 5.50 클로드 대리 창구 연막검사 실패 — 배포 금지"; exit 1; }   # 5.50: 키 없이 창구로만
  node tools/smoke_claudepass.cjs "$PWD" || { echo "✗ 클로드 창구 로그인 증표 연막검사 실패 — 배포 금지"; exit 1; }   # 검수앱·콘앱의 클로드 부름에 증표 · 못 얻어도 보냄 · 몸통은 앞 판 그대로 · 다른 곳으로 안 샘 · 창구 묶음 200
  node tools/smoke_aicfg58506.cjs "$PWD" || { echo "✗ 5.85-06 AI 설정 못 읽음 연막검사 실패 — 배포 금지"; exit 1; }   # 5.85-06: 못 읽음과 키 없음을 가름 · 다시 읽기 · 콘앱 묶음에 출입증 코드 없음
  node tools/smoke_manual53508.mjs || { echo "✗ 사용 매뉴얼 앱 사용법 연막검사 실패 — 배포 금지"; exit 1; }   # 5.35-08
  NODE_PATH="$PWD/node_modules" node tools/smoke_silentfail456.cjs || { echo "✗ 조용한 실패 눈금 연막검사 실패 — 배포 금지"; exit 1; }   # 4.56: 빈 catch·빈 .catch·signal 없는 fetch 가 기준선보다 늘면 막는다
  NODE_PATH="$PWD/node_modules" node tools/smoke_orphanswap456.cjs || { echo "✗ 선적 계획 밖 칸 사슬 닫기 연막검사 실패 — 배포 금지"; exit 1; }   # 4.56-03: 실린 컨이 계획 밖·사람 칸과 겹친 칸에 앉으면 사슬이 닫히는 빈 계획 칸으로 돌린다
  NODE_PATH="$PWD/node_modules" node tools/smoke_crewequip456.cjs || { echo "✗ 조 등록 뒤 기기 호기 맞춤 연막검사 실패 — 배포 금지"; exit 1; }   # 4.56-04: 조 등록에 내 이름이 한 호기에만 있으면 gm_equip_no 가 따라간다
  NODE_PATH="$PWD/node_modules" node tools/smoke_personallock443.cjs || { echo "✗ 개인 비밀번호 잠금 연막검사 실패 — 배포 금지"; exit 1; }   # 4.43
  # 4.00: 메뉴 구조 — 독(양하·선적/작업 시작/베이/출력/업로드/더보기)·출력 단일 경로(출력 센터)·업로드 올리기 전용·매뉴얼 옛 낱말 잔재(▶ 작업 시작·인쇄 ▾·카고 플랜 V2·헤더 ⋯)를 소스에서 잰다.
  node tools/smoke_menu400.cjs || { echo "✗ 4.00 메뉴 구조 연막검사 실패 — 배포 금지"; exit 1; }
  # 4.01: 홈 자료 대기 — 자료 없는 배는 목록에서 빼 맨 아래 한 줄에 접고(지우지 않는다), 접어도 언마운트하지 않으며, 펼치면 종전 카드 그대로인지 소스 배선을 잰다.
  node tools/smoke_home401.cjs || { echo "✗ 4.01 홈 자료 대기 연막검사 실패 — 배포 금지"; exit 1; }
  # 4.01: 예상 작업 시간 — 실항차 ATPR(양하 EDI 위치·무게 있음)·DJCT(선적 예약 슬롯만 있음) 사본으로 src/mir.js 의 트윈 가능 쌍·한 대씩 수·무브 수·시간당 25/30 속도·갱 수 나눗셈을 실소스 그대로 돌리고, 검수사 규칙(트윈은 55톤 이하·무게차 한도·무브는 대수가 아니다)과 대조한다. 위치·무게를 모르는 20피트는 범위로 나오는지, 화면·미르 답이 같은 속도 규칙을 쓰는지도 소스로 잰다.
  SMOKE_ET=$(mktemp /dev/shm/hometmp/_smoket_XXXXXX.cjs)
  if npx esbuild tools/smoke_eta401_entry.js --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_ET" --loader:.js=jsx --jsx=automatic --log-level=error; then
    node tools/smoke_eta401.cjs "$SMOKE_ET" "$PWD" || { echo "✗ 4.01 예상 작업 시간 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_ET"; exit 1; }
    # 5.00-01: 갱 수 한 벌 — 이 조에 등록된 호기 수(craneCrew)가 갱 수 · 말로 정한 수(gangsShift)가 이김 · 근거 «호기 등록 N대 → N갱»(검수사 2026-11-13 13:49 STMJ 2671E)
    node tools/smoke_gangs50001.cjs "$SMOKE_ET" "$PWD" || { echo "✗ 5.00-01 갱 수 한 벌 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_ET"; exit 1; }
    rm -f "$SMOKE_ET"
  else
    echo "✗ 4.01 예상 작업 시간 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_ET"; exit 1
  fi
  # 4.02: 콘앱·검수앱 미르 답 일치 + 콘 첫 화면 배선 — 실항차 SWMM 2609N(양하 223·선적 191·X-RAY 1)·ATPR·DJCT 로 콘앱 모양 ctx(항차에 EDI 묶음 없이 컨 행만)와 검수앱 모양 ctx 에 같은 질문(총 무브수·X-RAY 조별·갱 분배·최초 양하·교대 브리핑)을 던져 답이 한 글자도 안 갈리는지 실소스 mir.js 로 잰다. 콘 첫 화면(카고플랜 양하|선적)·실시간 화면 안내 문구·콘 타이밍 빈 문구·미르 사전 받기 배선은 소스에서 잰다.
  # 5.01: «나 오늘» — 오늘 보관소로 넘어간 배까지 합치고 배별 양하·선적으로 나눈다. 실데이터(2026-11-13 PCSZ 2634E 96 · STMJ 2671E 39 · 합 135)로 잰다(검수사 2026-11-13 21:09).
  SMOKE_MT=$(mktemp /dev/shm/hometmp/_smokemt_XXXXXX.cjs)
  #  5.02 모션(베이 묶음·트윈 싱글·별첨 결론) 연막검사
  SMOKE_MO="$(mktemp -t smoke_motion502.XXXXXX.cjs)"
  if npx esbuild tools/smoke_motion502_entry.js --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_MO" --loader:.js=jsx --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --log-level=error; then
    NODE_PATH="$PWD/node_modules" node tools/smoke_motion502.cjs "$SMOKE_MO" "$PWD" || { echo "✗ 5.02 모션 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_MO"; exit 1; }
  else echo "✗ 5.02 모션 연막검사 번들 실패"; rm -f "$SMOKE_MO"; exit 1; fi
  rm -f "$SMOKE_MO"
  if npx esbuild tools/smoke_mytoday501_entry.js --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_MT" --loader:.js=jsx --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --log-level=error; then
    NODE_PATH="$PWD/node_modules" node tools/smoke_mytoday501.cjs "$SMOKE_MT" "$PWD" || { echo "✗ 5.01 나 오늘 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_MT"; exit 1; }
    rm -f "$SMOKE_MT"
  else
    echo "✗ 5.01 나 오늘 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_MT"; exit 1
  fi
  SMOKE_A5=$(mktemp /dev/shm/hometmp/_smokea5_XXXXXX.cjs)
  if npx esbuild tools/smoke_a50300_entry.js --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_A5" --loader:.js=jsx --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --log-level=error; then
    NODE_PATH="$PWD/node_modules" node tools/smoke_a50300.cjs "$SMOKE_A5" "$PWD" || { echo "✗ 5.03 자동 완료·나 오늘 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_A5"; exit 1; }
  else echo "✗ 5.03 연막 번들 실패 — 배포 금지"; rm -f "$SMOKE_A5"; exit 1; fi
  rm -f "$SMOKE_A5"
  node tools/smoke_a50300_baymini.cjs "$PWD" || { echo "✗ 5.03 베이모드 칩 연막검사 실패 — 배포 금지"; exit 1; }
  node tools/smoke_b50300.cjs "$PWD" || { echo "✗ 5.03 사진·플랜 맞춤 연막검사 실패 — 배포 금지"; exit 1; }
  node tools/smoke_c50300.cjs "$PWD" || { echo "✗ 5.03 한도 이월 연막검사 실패 — 배포 금지"; exit 1; }
  node tools/smoke_d50300.cjs /nonexistent_tnjp.json || { echo "✗ 5.03 갱 규격표·실번호 연막검사 실패 — 배포 금지"; exit 1; }
  SMOKE_C4=$(mktemp /dev/shm/hometmp/_smokec4_XXXXXX.cjs)
  if npx esbuild tools/smoke_cone402_entry.js --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_C4" --loader:.js=jsx --jsx=automatic --log-level=error; then
    node tools/smoke_cone402.cjs "$SMOKE_C4" "$PWD" || { echo "✗ 4.02 콘앱 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_C4"; exit 1; }
    rm -f "$SMOKE_C4"
  else
    echo "✗ 4.02 콘앱 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_C4"; exit 1
  fi
  # 4.03: 터미널 본선 현황 — 검수사가 보내 준 PCTC 본선작업현황(MCSC 7B·SWMM 6B 2026-10-04 16:21)과 동방 RZOR 보관본 숫자를 기준으로 src/termBoard.js(수석 보드·콘앱 한 벌)를 실소스로 돌리고, 수석 보드·콘앱·미르 번들·매뉴얼 배선과 버전을 소스에서 확인한다.
  SMOKE_TB=$(mktemp /dev/shm/hometmp/_smoketb_XXXXXX.cjs)
  if npx esbuild src/termBoard.js --bundle --platform=node --format=cjs --outfile="$SMOKE_TB" --log-level=error; then
    node tools/smoke_termboard403.cjs "$SMOKE_TB" "$PWD" || { echo "✗ 4.03 터미널 본선 현황 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_TB"; exit 1; }
    rm -f "$SMOKE_TB"
  else
    echo "✗ 4.03 터미널 본선 현황 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_TB"; exit 1
  fi
  # 3.58: 선적 기록지 사진 — XTPG 541E 실사진 AI 실응답 세 번으로 src/sheetPhoto.js 를 실소스 그대로 돌려 두 번 읽기가 틀린 자리를 자동으로 넣지 않는지 잰다.
  SMOKE_SPM=$(mktemp /dev/shm/hometmp/_spm_XXXXXX.mjs)
  SMOKE_SPO=$(mktemp /dev/shm/hometmp/_spo_XXXXXX.cjs)
  printf 'export { parseSheetResponse, matchSheetItems, matchSheetRuns, isoOk, sheetSlotOk } from "%s/src/sheetPhoto.js";\nexport { loadingNoPosAsk } from "%s/src/utils.js";\n' "$PWD" "$PWD" > "$SMOKE_SPM"
  if npx esbuild "$SMOKE_SPM" --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_SPO" --log-level=error; then
    node tools/smoke_sheetphoto.cjs "$SMOKE_SPO" || { echo "✗ 기록지 사진 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_SPM" "$SMOKE_SPO"; exit 1; }
    rm -f "$SMOKE_SPM" "$SMOKE_SPO"
  else
    echo "✗ 기록지 사진 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_SPM" "$SMOKE_SPO"; exit 1
  fi
  # 3.59: 세관 검수예정 목록 — 2026-09-23 실파일 22줄 × 진행 14항차로 src/inspectCheck.js 를 실소스 그대로 돌려 양하 MRN 12척 매칭·빈 항차 줄·다른 파일 거부를 잰다.
  SMOKE_ICM=$(mktemp /dev/shm/hometmp/_icm_XXXXXX.mjs)
  SMOKE_ICO=$(mktemp /dev/shm/hometmp/_ico_XXXXXX.cjs)
  printf 'export { parseInspectCheckRows, matchInspectCheck, inspectStatusText } from "%s/src/inspectCheck.js";\n' "$PWD" > "$SMOKE_ICM"
  if npx esbuild "$SMOKE_ICM" --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_ICO" --log-level=error; then
    node tools/smoke_inspectcheck.cjs "$SMOKE_ICO" || { echo "✗ 검수예정 목록 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_ICM" "$SMOKE_ICO"; exit 1; }
    rm -f "$SMOKE_ICM" "$SMOKE_ICO"
  else
    echo "✗ 검수예정 목록 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_ICM" "$SMOKE_ICO"; exit 1
  fi
  # 3.56: 미르 기분 — 실 RTDB 스냅샷(2026-09-22 항차 14·하트비트)으로 src/mir.js [mirMood] 를 실소스 그대로 돌려 검수사 규칙(배고픔 10분 전·식후 배부름·기쁨=작업 선택/완료·슬픔=못 답함/방치·심심함=작업 없음/30분·초조함=자료 안 옴)과 대조한다. 콘앱도 같은 벌을 쓴다.
  SMOKE_MMM=$(mktemp /dev/shm/hometmp/_mmm_XXXXXX.mjs)
  SMOKE_MMO=$(mktemp /dev/shm/hometmp/_mmo_XXXXXX.cjs)
  printf 'export { mirMoodNow, currentMirMood, noteMirAsk, noteMirOpen, mirMoodEvent, subscribeMirMood, mirMoodState, mealWindows, mealPhase, anxiousReasons, angryReasons, isUpcomingWork, MIR_MOODS } from "%s/src/mir.js";\nexport { mirPhotoHtml, mirHeroHtml, mirHeroSrc, mirPoseNo, mirPhotoKey, ensureMirPhotoCss, MIR_PHOTO_KEYS, MIR_POSES, MIR_PHOTO_CSS } from "%s/src/components/mirPhotoArt.js";\nexport { isWorkingNow } from "%s/src/utils.js";\n' "$PWD" "$PWD" "$PWD" > "$SMOKE_MMM"
  if npx esbuild "$SMOKE_MMM" --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --loader:.png=dataurl --outfile="$SMOKE_MMO" --log-level=error; then
    node tools/smoke_mirmood.cjs "$SMOKE_MMO" || { echo "✗ 미르 기분 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_MMM" "$SMOKE_MMO"; exit 1; }
    rm -f "$SMOKE_MMM" "$SMOKE_MMO"
  else
    echo "✗ 미르 기분 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_MMM" "$SMOKE_MMO"; exit 1
  fi
  # 3.73-02: 카고플랜 컬러/흑백 인쇄 — 실소스의 인쇄 CSS·단추 배선을 읽어 잰다(번들 불필요).
  node tools/smoke_cargobw.cjs || { echo "✗ 카고플랜 컬러/흑백 연막검사 실패 — 배포 금지"; exit 1; }
  # 3.73-01: 리퍼 규격 대조 — NSDC 2609N 양하 실자료 사본(163대)으로 «40피트 리퍼 42·45 는 같은 규격» 과 «다른 규격은 여전히 잡힘» 을 실소스 그대로 잰다.
  SMOKE_IRM=$(mktemp /dev/shm/hometmp/_irm_XXXXXX.mjs)
  SMOKE_IRO=$(mktemp /dev/shm/hometmp/_iro_XXXXXX.cjs)
  printf 'export { isoConflictOf, isoTriad } from "%s/src/utils.js";\n' "$PWD" > "$SMOKE_IRM"
  if npx esbuild "$SMOKE_IRM" --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_IRO" --log-level=error; then
    node tools/smoke_isoreefer.cjs "$SMOKE_IRO" || { echo "✗ 리퍼 규격 대조 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_IRM" "$SMOKE_IRO"; exit 1; }
    rm -f "$SMOKE_IRM" "$SMOKE_IRO"
  else
    echo "✗ 리퍼 규격 대조 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_IRM" "$SMOKE_IRO"; exit 1
  fi
  # 3.73: 머스크 엠티 찾기 — MCSC 638N/640S 실자료 사본(보관소 EDI 230건)으로 실번호 엠티 183대·묶음·BAPLIE 대조·CSV 를 실소스 그대로 잰다.
  SMOKE_EFM=$(mktemp /dev/shm/hometmp/_efm_XXXXXX.mjs)
  SMOKE_EFO=$(mktemp /dev/shm/hometmp/_efo_XXXXXX.cjs)
  printf 'export { isMaerskVoyage, maerskEmptyCards, groupBy, emptyCsv, realEmptyRows } from "%s/src/emptyFind.js";\n' "$PWD" > "$SMOKE_EFM"
  if npx esbuild "$SMOKE_EFM" --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_EFO" --log-level=error; then
    node tools/smoke_emptyfind.cjs "$SMOKE_EFO" || { echo "✗ 머스크 엠티 찾기 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_EFM" "$SMOKE_EFO"; exit 1; }
    rm -f "$SMOKE_EFM" "$SMOKE_EFO"
  else
    echo "✗ 머스크 엠티 찾기 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_EFM" "$SMOKE_EFO"; exit 1
  fi
  # 3.50-02: 캔슬 리스트 — SWSP 2609S 실자료 사본(records 400 · EDI 813 · 취소 요청 13)으로 «취소분은 EDI에 없는 컨이 아니다»·파일명 판정·리스트에서 빼기·자동 등록 분류를 실소스 그대로 잰다.
  SMOKE_CLM=$(mktemp /dev/shm/hometmp/_clm_XXXXXX.mjs)
  SMOKE_CLO=$(mktemp /dev/shm/hometmp/_clo_XXXXXX.cjs)
  printf 'export { isCancelListName, cancelListKind, removeCancelledFromMap, isPyeongtaekPort } from "%s/src/utils.js";\nexport { runDiagnostics } from "%s/src/diagnostics.js";\nexport { classifyTallyFile } from "%s/src/autoRegApi.js";\n' "$PWD" "$PWD" "$PWD" > "$SMOKE_CLM"
  if npx esbuild "$SMOKE_CLM" --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_CLO" --log-level=error; then
    node tools/smoke_cancellist.cjs "$SMOKE_CLO" || { echo "✗ 캔슬 리스트 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CLM" "$SMOKE_CLO"; exit 1; }
    rm -f "$SMOKE_CLM" "$SMOKE_CLO"
  else
    echo "✗ 캔슬 리스트 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_CLM" "$SMOKE_CLO"; exit 1
  fi
  # 3.66-04: 리스트 번호 오타 짝 — RZOR R106W 선적 실리스트 두 판(CLL 2차 WKIU·최종 WIKU)으로 수집기 자동등록 실소스(buildAutoPayload)가 오타 쪽을 빼는지·가상번호 묶음은 안 건드리는지 잰다.
  SMOKE_LTM=$(mktemp /dev/shm/hometmp/_ltm_XXXXXX.mjs)
  SMOKE_LTO=$(mktemp /dev/shm/hometmp/_lto_XXXXXX.cjs)
  printf 'export { listTypoTwins, isoCheckDigit, loadSheetJS } from "%s/src/utils.js";\nexport { buildAutoPayload } from "%s/src/autoRegApi.js";\n' "$PWD" "$PWD" > "$SMOKE_LTM"
  if npx esbuild "$SMOKE_LTM" --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_LTO" --log-level=error; then
    node tools/smoke_listtypo.cjs "$SMOKE_LTO" || { echo "✗ 리스트 번호 오타 짝 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_LTM" "$SMOKE_LTO"; exit 1; }
    rm -f "$SMOKE_LTM" "$SMOKE_LTO"
  else
    echo "✗ 리스트 번호 오타 짝 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_LTM" "$SMOKE_LTO"; exit 1
  fi
  # 5.38-01: 선사 컨번호 변경 — OBWH 2810W 선적 실리스트 두 판(CLL 1차2 DYSU0061696·2차1 DSYU0061696)+EDI 로 합본(merge_entry)·자동등록(buildAutoPayload)·앱 EDI 다시 읽기(ediMapFromRaw)가 같은 판정(cnChangePairs)으로 새 번호를 남기는지 잰다.
  SMOKE_CHM=$(mktemp /dev/shm/hometmp/_chm_XXXXXX.mjs)
  SMOKE_CHO=$(mktemp /dev/shm/hometmp/_cho_XXXXXX.cjs)
  printf 'export { cnChangePairs, cnChangeOf, applyCnChange, cnAliasOf, cnSlotOf, cnSlotPickKey, cancelFailNotice, foldCnChange, restoreStaleRawEdi, progressOf, CHG_SEAL_MIN, ediMapFromRaw, fullEdiMapOf, loadSheetJS } from "%s/src/utils.js";\nexport { listRevRank, listRevisionDrops } from "%s/src/listRevision.js";\nexport { buildAutoPayload } from "%s/src/autoRegApi.js";\nimport "%s/merge_entry.js";\n' "$PWD" "$PWD" "$PWD" "$PWD" > "$SMOKE_CHM"
  if npx esbuild "$SMOKE_CHM" --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_CHO" --log-level=error; then
    node tools/smoke_cnchange.cjs "$SMOKE_CHO" || { echo "✗ 선사 컨번호 변경 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CHM" "$SMOKE_CHO"; exit 1; }
    rm -f "$SMOKE_CHM" "$SMOKE_CHO"
  else
    echo "✗ 선사 컨번호 변경 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_CHM" "$SMOKE_CHO"; exit 1
  fi
  # 5.39: 검산 틀린 컨번호 문지기(§5.3-B) — OBWH 2810W 선적 실자료 두 경우(2차 판 오기 전 · 전 자료)와 동방 적하목록으로 수집기 자동등록(buildAutoPayload)·앱 올리기(ediGateForSave·listGateForSave)가 같은 판정(ckGate)을 쓰는지 잰다.
  #       + 선사 리스트 개정·터미널 계획 묶음 잇기(§5.3-C) — SWSR 2613S 선적 실자료(리스트 세 판·플랜 EDI·카토스 선적 계획 815·마감텔리 EDI).
  SMOKE_CKM=$(mktemp /dev/shm/hometmp/_ckm_XXXXXX.mjs)
  SMOKE_CKO=$(mktemp /dev/shm/hometmp/_cko_XXXXXX.cjs)
  printf 'export * from "%s/src/utils.js";\nexport { buildAutoPayload } from "%s/src/autoRegApi.js";\nimport "%s/merge_entry.js";\n' "$PWD" "$PWD" "$PWD" > "$SMOKE_CKM"
  if npx esbuild "$SMOKE_CKM" --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_CKO" --log-level=error; then
    node tools/smoke_ckgate.cjs "$SMOKE_CKO" || { echo "✗ 검산 틀린 컨번호 문지기 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CKM" "$SMOKE_CKO"; exit 1; }
    node tools/smoke_listrev_swsr.cjs "$SMOKE_CKO" || { echo "✗ 리스트 개정·터미널 계획 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CKM" "$SMOKE_CKO"; exit 1; }
    node tools/smoke_regseal26402.cjs "$SMOKE_CKO" || { echo "✗ 수집기 양하 실 맞대기 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CKM" "$SMOKE_CKO"; exit 1; }   # MailPilot 2.64-02
    rm -f "$SMOKE_CKM" "$SMOKE_CKO"
  else
    echo "✗ 검산 문지기 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_CKM" "$SMOKE_CKO"; exit 1
  fi
  # 3.39: 선적 칸에서 «칠한 칸=풀 · 테두리만=엠티» 가 실제로 그려지는가 — 같은 번들(ATPR 366대·엠티 361)로 실렌더한다.
  node tools/smoke_feborder.cjs "$SMOKE_HL" || { echo "✗ 풀·엠티 구분 연막검사 실패 — 배포 금지"; exit 1; }
  # 3.36: 카고플랜 해치커버가 세로 한가운데인가 — 세 척(ATPR·MCSC·MAMP)을 실렌더한다. MAMP 만 «데크 전용 베이» 를 갖는다.
  for _SHIP in ATPR MCSC MAMP; do
    node tools/smoke_hatchmid.cjs "$SMOKE_HL" "$_SHIP" || { echo "✗ 카고플랜 해치 한가운데 연막검사 실패($_SHIP) — 배포 금지"; exit 1; }
  done
  else
    echo "✗ 목적지색 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; exit 1
  fi
  # 3.43-03 · ConeOne 2.49-03: FR 이 FR 로 그려지는가 — SWTD 9013E 실데이터(양하 859·선적 105)로 카고플랜·베이플랜을 그리고 콘앱 행(_ediRowOf)을 꺼내 돌린다.
  #   검수사 2026-09-11 «SWTD 카고플랜에서 FR을 OT로 오류 표기 수정바람» — ASC FR(fr 없음·oog)이 칸에서 OT 로 떨어졌다(수정 전 OT 5칸·FR 0칸).
  SMOKE_FR=$(mktemp /dev/shm/hometmp/_smokefr_XXXXXX.js)
  if npx esbuild tools/smoke_frmark.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
       --outfile="$SMOKE_FR" --define:process.env.NODE_ENV='"development"' --log-level=error; then
    node tools/smoke_frmark.cjs "$SMOKE_FR" || { echo "✗ FR 표기 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_FR"; exit 1; }
    rm -f "$SMOKE_FR"
  else
    echo "✗ FR 표기 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_FR"; exit 1
  fi
  # 4.12-04: 출력허브 카고플랜이 선박 전체(평택분 글자 · 나머지 회색 음영 · 시프팅 ◆)를 그리는가 — MCAP 639N 실데이터로 출력허브를 열어 카고플랜을 누른다.
  #   검수사 2026-10-09 03:13 «베이플랜에는 보이는데 카고플랜에서는 보이지 않는군요» · 03:20 «콘앱은 표기하고 검수앱은 표기가 안되게 한 이유» · 03:27 «콘앱처럼 되어 있어야 합니다» (수정 전 ◆ 0칸 · 통과화물 회색 칸 빠짐).
  SMOKE_SB=$(mktemp /dev/shm/hometmp/_smokesb_XXXXXX.js)
  if npx esbuild tools/smoke_shiftbay.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --external:fs \
       --outfile="$SMOKE_SB" --define:process.env.NODE_ENV='"development"' --log-level=error; then
    node tools/smoke_shiftbay.cjs "$SMOKE_SB" || { echo "✗ 출력허브 카고플랜 선박 전체·시프팅 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_SB"; exit 1; }
    rm -f "$SMOKE_SB"
  else
    echo "✗ 출력허브 카고플랜 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_SB"; exit 1
  fi
  # 4.13: 시프팅 근거 표시 — MCAP 639N 실자료(선사 서류 5대 · 양하/선적 BAPLIE · 터미널 working · 이적 10모브)로 상태(미확정→확정→불일치)·근거 한 줄(메일 시각·파일명)·컨별 ✓/⚠·미르 답을 잰다.
  #   검수사 2026-10-09 03:00 «시프팅건은 근거를 앱에 제시 하여야 한다는것입니다. 메일이 존재한다는것.» · 03:02 «미확정이라고 표기 한후 터미널이 확정을 하면 확정된 대로 표기를 수정해야 합니다».
  SMOKE_SE=$(mktemp /dev/shm/hometmp/_smokese_XXXXXX.js)
  if npx esbuild tools/smoke_shiftevid.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
       --external:fs --external:path --external:url \
       --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
       --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --outfile="$SMOKE_SE" --log-level=error; then
    node tools/smoke_shiftevid.cjs "$SMOKE_SE" || { echo "✗ 시프팅 근거 표시 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_SE"; exit 1; }
    rm -f "$SMOKE_SE"
  else
    echo "✗ 시프팅 근거 표시 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_SE"; exit 1
  fi
  # 회귀 기준표 — tools/REGRESS_BASELINE.md · 검수사 2026-10-09 «찾은 것이 고정되지 않는 것이 문제»
  #   지난 감사 지적(R1~R11)을 실항차 픽스처·실소스로 잰다. 검사가 스스로 esbuild 로 묶는다 — 번들이 실패해도 종료코드 1 이라 배포 금지(«건너뜀» 없음).
  node tools/smoke_regress.cjs "$PWD" 본문 || { echo "✗ 회귀 기준표 연막검사 실패(본문) — 배포 금지"; exit 1; }
  node tools/smoke_regress.cjs "$PWD" r33 || { echo "✗ 회귀 기준표 연막검사 실패(r33) — 배포 금지"; exit 1; }
  node tools/smoke_regress.cjs "$PWD" r34 || { echo "✗ 회귀 기준표 연막검사 실패(r34) — 배포 금지"; exit 1; }
  node tools/smoke_regress.cjs "$PWD" r35 || { echo "✗ 회귀 기준표 연막검사 실패(r35) — 배포 금지"; exit 1; }
  node tools/smoke_regress.cjs "$PWD" r36 || { echo "✗ 회귀 기준표 연막검사 실패(r36) — 배포 금지"; exit 1; }
  node tools/smoke_regress.cjs "$PWD" r37 || { echo "✗ 회귀 기준표 연막검사 실패(r37) — 배포 금지"; exit 1; }
  node tools/smoke_regress.cjs "$PWD" r38 || { echo "✗ 회귀 기준표 연막검사 실패(r38) — 배포 금지"; exit 1; }
  node tools/smoke_regress.cjs "$PWD" r39 || { echo "✗ 회귀 기준표 연막검사 실패(r39) — 배포 금지"; exit 1; }
  node tools/smoke_regress.cjs "$PWD" r40 || { echo "✗ 회귀 기준표 연막검사 실패(r40) — 배포 금지"; exit 1; }
  node tools/smoke_regress.cjs "$PWD" r41 || { echo "✗ 회귀 기준표 연막검사 실패(r41) — 배포 금지"; exit 1; }
  node tools/smoke_regress.cjs "$PWD" r42 || { echo "✗ 회귀 기준표 연막검사 실패(r42) — 배포 금지"; exit 1; }
  node tools/smoke_regress.cjs "$PWD" r43 || { echo "✗ 회귀 기준표 연막검사 실패(r43) — 배포 금지"; exit 1; }
  node tools/smoke_regress.cjs "$PWD" r44 || { echo "✗ 회귀 기준표 연막검사 실패(r44) — 배포 금지"; exit 1; }
  node tools/smoke_regress.cjs "$PWD" r45 || { echo "✗ 회귀 기준표 연막검사 실패(r45) — 배포 금지"; exit 1; }
  node tools/smoke_regress.cjs "$PWD" r46 || { echo "✗ 회귀 기준표 연막검사 실패(r46) — 배포 금지"; exit 1; }
  node tools/smoke_regress.cjs "$PWD" r47 || { echo "✗ 회귀 기준표 연막검사 실패(r47) — 배포 금지"; exit 1; }
  # 3.44: 선사 RESTOW LIST 가 시프팅 정본이 되는가 — MCAT 635N 실서류 14행 + 실 BAPLIE 두 벌로 실소스를 돌린다.
  #   검수사 2026-09-11 «카토스에 있는 MCAT 시프팅 자료를 찾아서 검수앱과 맞춰주세요 2개 차이납니다» — 서류 14 vs 앱 추정 12.
  SMOKE_RSM=$(mktemp /dev/shm/hometmp/_rsm_XXXXXX.mjs)
  SMOKE_RSO=$(mktemp /dev/shm/hometmp/_rso_XXXXXX.cjs)
  printf 'export { computeShiftingMapCached, shiftingMapForDisplay, restowMapFromDoc } from "%s/src/utils.js";\n' "$PWD" > "$SMOKE_RSM"
  if npx esbuild "$SMOKE_RSM" --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_RSO" --log-level=error; then
    node tools/smoke_restow.cjs "$SMOKE_RSO" || { echo "✗ 선사 시프팅 정본 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_RSM" "$SMOKE_RSO"; exit 1; }
    rm -f "$SMOKE_RSM" "$SMOKE_RSO"
  else
    echo "✗ 선사 시프팅 정본 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_RSM" "$SMOKE_RSO"; exit 1
  fi
  # 3.45: X-RAY 세관봉인이 검수 리스트 종이에 나오고 그 줄이 노랗게 칠해지는가 — PCSZ 2620E 실데이터(양하 608 · X-RAY 12)로 실소스를 그린다.
  #   검수사 2026-09-14 «xray 실번호가 입력되면 검수리스트에 기입해주고 그대상컨테이너 줄을 노란색으로 색칠해 주세요».
  SMOKE_XSM=$(mktemp /dev/shm/hometmp/_xsm_XXXXXX.mjs)
  SMOKE_XSO=$(mktemp /dev/shm/hometmp/_xso_XXXXXX.cjs)
  printf 'export { generateInspectionListHTML, buildInspectionListDoc, openInspectionListPrint, memoFitOf } from "%s/src/inspectionList.js";\n' "$PWD" > "$SMOKE_XSM"   # 3.62: 장 나누기 판(buildInspectionListDoc)도 모양을 잰다
  if npx esbuild "$SMOKE_XSM" --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --loader:.png=dataurl --outfile="$SMOKE_XSO" --log-level=error; then
    node tools/smoke_xrayseal.cjs "$SMOKE_XSO" || { echo "✗ X-RAY 세관봉인 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_XSM" "$SMOKE_XSO"; exit 1; }
    #  3.45: 종이의 «모양» — 크로뮴으로 실제로 그려 칸이 넘치는지 잰다.
    #    문자열만 파는 검사는 폭을 못 본다(초판이 머리 8칸·몸 7칸으로 어긋난 채 통과했고,
    #    table-layout:fixed 를 넣으며 순번 칸이 좁아 괘선을 물은 것도 문자열 검사는 못 봤다).
    node tools/smoke_ilistfit.cjs "$SMOKE_XSO" || { echo "✗ 검수 리스트 모양 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_XSM" "$SMOKE_XSO"; exit 1; }
    rm -f "$SMOKE_XSM" "$SMOKE_XSO"
  else
    echo "✗ X-RAY 세관봉인 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_XSM" "$SMOKE_XSO"; exit 1
  fi
  # 3.46: 베이 상세 칸에 X-RAY 세관봉인 실번호가 나오는가 — 실데이터로 그리고 크로뮴으로 폭까지 잰다.
  #   검수사 2026-09-14 «베이상세(출력포함)에도 XRAY 실번호는 표기 바랍니다 … 외관을 해치지 않게».
  #   ⚠ 이 화면은 createPortal 로 body 에 붙어 세 경로를 한 자리에 못 그린다 — 검사가 세 번 나눠 돈다.
  SMOKE_BDX=$(mktemp /dev/shm/hometmp/_bdx_XXXXXX.js)
  if npx esbuild tools/smoke_baydetailxray.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
       --external:fs --external:path --external:url \
       --outfile="$SMOKE_BDX" --define:process.env.NODE_ENV='"development"' --log-level=error; then
    node tools/smoke_baydetailxray.cjs "$SMOKE_BDX" || { echo "✗ 베이 상세 X-RAY 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_BDX"; exit 1; }
    rm -f "$SMOKE_BDX"
  else
    echo "✗ 베이 상세 X-RAY 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_BDX"; exit 1
  fi
  # 3.39-03: 출력 허브가 열리고 검수 리스트 종이가 나오는가 — 실데이터 항차(KBTR 2606E)를 그려 단추를 눌러 본다.
  #   3.31 이 넣은 «선언 전 참조» 한 줄 때문에 이 화면이 여덟 판 동안 **열리지도 않았다**
  #   (검수사 2026-09-09 «검수앱에서 검수용리스트 출력 크러쉬»). 다른 화면은 다 그려 보면서 여기만 안 그려 봤다.
  SMOKE_PH=$(mktemp /dev/shm/hometmp/_smokeph_XXXXXX.js)
  if npx esbuild tools/smoke_printhub.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
       --external:fs --external:path --external:url \
       --outfile="$SMOKE_PH" --define:process.env.NODE_ENV='"development"' --log-level=error; then
    node tools/smoke_printhub.cjs "$SMOKE_PH" || { echo "✗ 출력 허브 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_PH"; exit 1; }
    rm -f "$SMOKE_PH"
  else
    echo "✗ 출력 허브 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_PH"; exit 1
  fi
  # 4.31: 수석 전용 자료(VGM·작업 보고서·특수화물 별첨·베이사전 진단)가 검수원 화면에 안 나오는가 — 검수원·소유자 두 사람 눈으로 같은 항차를 그려 비교한다.
  SMOKE_CP=$(mktemp /dev/shm/hometmp/_smokecp_XXXXXX.js)
  if npx esbuild tools/smoke_chiefprint431.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
       --external:fs --external:path --external:url \
       --outfile="$SMOKE_CP" --define:process.env.NODE_ENV='"development"' --log-level=error; then
    node tools/smoke_chiefprint431.cjs "$SMOKE_CP" || { echo "✗ 수석 전용 출력 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CP"; exit 1; }
    rm -f "$SMOKE_CP"
  else
    echo "✗ 수석 전용 출력 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_CP"; exit 1
  fi
  # 4.32: 카고플랜 머리줄 «# ___ , 이름» · 인쇄 직전 짝 이름 질문 · 한 장 더(복제 인쇄) — SWTD 9013E 선적 실자료로 그려 인쇄 순간의 장 수와 이름을 잰다.
  SMOKE_WP=$(mktemp /dev/shm/hometmp/_smokewp_XXXXXX.js)
  if npx esbuild tools/smoke_workerprint432.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
       --external:fs --external:path --external:url \
       --outfile="$SMOKE_WP" --define:process.env.NODE_ENV='"development"' --log-level=error; then
    node tools/smoke_workerprint432.cjs "$SMOKE_WP" || { echo "✗ 카고플랜 작업자 이름 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_WP"; exit 1; }
    rm -f "$SMOKE_WP"
  else
    echo "✗ 카고플랜 작업자 이름 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_WP"; exit 1
  fi
  # 4.33: 출력센터 X-RAY 리스트 출구(양하만) · X-RAY 탭 자동 출력 — 양하·선적 두 허브를 그려 단추를 세고, 숨긴 탭이 인쇄를 한 번 내는지 잰다.
  SMOKE_XH=$(mktemp /dev/shm/hometmp/_smokexh_XXXXXX.js)
  #  5.57-01: firebase 는 메모리 스텁으로(실 RTDB 를 읽어 왔다 — DB 잠금 뒤 PERMISSION_DENIED 로 자동 출력이 멈춰 실패)
  if npx esbuild tools/smoke_xrayhub433.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
       --external:fs --external:path --external:url \
       --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
       --outfile="$SMOKE_XH" --define:process.env.NODE_ENV='"development"' --log-level=error; then
    node tools/smoke_xrayhub433.cjs "$SMOKE_XH" || { echo "✗ 출력센터 X-RAY 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_XH"; exit 1; }
    rm -f "$SMOKE_XH"
  else
    echo "✗ 출력센터 X-RAY 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_XH"; exit 1
  fi
  # 4.34-03: 시프팅 대상이 양하 리스트에 섞인 경우(MCAT 640N 실데이터) — 경고에서 빼고 총 작업은 한 번만.
  SMOKE_SL=$(mktemp /dev/shm/hometmp/_smokesl_XXXXXX.js)
  if npx esbuild tools/smoke_shiftlist434.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
       --external:fs --external:path --external:url \
       --outfile="$SMOKE_SL" --define:process.env.NODE_ENV='"development"' --log-level=error; then
    node tools/smoke_shiftlist434.cjs "$SMOKE_SL" || { echo "✗ 시프팅 리스트 겹침 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_SL"; exit 1; }
    rm -f "$SMOKE_SL"
  else
    echo "✗ 시프팅 리스트 겹침 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_SL"; exit 1
  fi
  # 4.34: 자료 센터 화면·출력 허브 바로 열기·주소·대기 저장소.
  SMOKE_DC=$(mktemp /dev/shm/hometmp/_smokedc_XXXXXX.js)
  if npx esbuild tools/smoke_datacenter434.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
       --external:fs --external:path --external:url \
       --outfile="$SMOKE_DC" --define:process.env.NODE_ENV='"development"' --log-level=error; then
    node tools/smoke_datacenter434.cjs "$SMOKE_DC" || { echo "✗ 자료 센터 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_DC"; exit 1; }
    rm -f "$SMOKE_DC"
  else
    echo "✗ 자료 센터 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_DC"; exit 1
  fi
  # 4.33-01: 카고플랜 데크만 있는 베이 — MCAT 실사전·양하 321대로 그려 데크 몫·단 표기 칸을 잰다.
  SMOKE_DO=$(mktemp /dev/shm/hometmp/_smokedo_XXXXXX.js)
  if npx esbuild tools/smoke_deckonly434.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
       --external:fs --external:path --external:url \
       --outfile="$SMOKE_DO" --define:process.env.NODE_ENV='"development"' --log-level=error; then
    node tools/smoke_deckonly434.cjs "$SMOKE_DO" || { echo "✗ 데크만 있는 베이 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_DO"; exit 1; }
    rm -f "$SMOKE_DO"
  else
    echo "✗ 데크만 있는 베이 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_DO"; exit 1
  fi
  # 3.36: 시작보고 호기 = 앱 호기 — 작업 보고 창을 실제로 그려 단추를 눌러 본다.
  SMOKE_EQ=$(mktemp /dev/shm/hometmp/_smokeeq_XXXXXX.js)
  if npx esbuild tools/smoke_equipone.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
       --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
       --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --outfile="$SMOKE_EQ" --log-level=error; then
    node tools/smoke_equipone.cjs "$SMOKE_EQ" || { echo "✗ 시작보고 호기 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_EQ"; exit 1; }
    node tools/smoke_manualdone4332.cjs "$SMOKE_EQ" || { echo "✗ 수동 보고 양하완료·선적완료 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_EQ"; exit 1; }   # 4.33-02
    rm -f "$SMOKE_EQ"
  else
    echo "✗ 시작보고 호기 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_EQ"; exit 1
  fi
  # 3.63: 카페리 17시 갱별 주간 작업보고 — 계산 한 벌(buildGangShiftReport·ferry1700Due)과 알림 창을 보관 실데이터로 그려 잰다.
  SMOKE_F17=$(mktemp /dev/shm/hometmp/_smokef17_XXXXXX.js)
  if npx esbuild tools/smoke_ferry1700.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
       --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
       --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --outfile="$SMOKE_F17" --log-level=error; then
    node tools/smoke_ferry1700.cjs "$SMOKE_F17" || { echo "✗ 카페리 17시 갱별 보고 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_F17"; exit 1; }
    rm -f "$SMOKE_F17"
  else
    echo "✗ 카페리 17시 갱별 보고 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_F17"; exit 1
  fi
  # 3.64-01: 수석 대시보드 «오늘 장비별 작업 보고» 부두별 줄 — 09-28 새벽 4호기 PCTC·PNCT 실보고와 보고 273건 전수로 세고 실제 카드를 그린다.
  SMOKE_EQP=$(mktemp /dev/shm/hometmp/_smokeeqp_XXXXXX.js)
  if npx esbuild tools/smoke_equippier.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
       --external:fs --external:path --external:url \
       --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
       --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --outfile="$SMOKE_EQP" --log-level=error; then
    node tools/smoke_equippier.cjs "$SMOKE_EQP" || { echo "✗ 장비별 작업 보고 부두별 줄 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_EQP"; exit 1; }
    rm -f "$SMOKE_EQP"
  else
    echo "✗ 장비별 작업 보고 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_EQP"; exit 1
  fi
  # 3.65: 시프팅 목록 «양하 · 선적 · 실제» — MCSN 639S 20대(마감텔리 EDI·ASC 기준표)·XTPG 541W 50대 카토스 사본으로 세고 리스트 탭·검증 박스·인쇄를 그린다.
  SMOKE_SA=$(mktemp /dev/shm/hometmp/_smokesa_XXXXXX.js)
  if npx esbuild tools/smoke_shiftactual.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
       --external:fs --external:path --external:url \
       --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
       --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --outfile="$SMOKE_SA" --log-level=error; then
    node tools/smoke_shiftactual.cjs "$SMOKE_SA" || { echo "✗ 시프팅 목록 양하·선적·실제 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_SA"; exit 1; }
    rm -f "$SMOKE_SA"
  else
    echo "✗ 시프팅 목록 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_SA"; exit 1
  fi
  # 3.66: 주야간 작업보고 갱별 — OBWH 2751E · RZOR R106E 09-28 12:36 실자료로 작업 보고 창을 실제로 그려 호기 카드·내 갱·배 전체 합계를 잰다.
  SMOKE_DN=$(mktemp /dev/shm/hometmp/_smokedn_XXXXXX.js)
  if npx esbuild tools/smoke_daynightgang.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
       --external:fs --external:path --external:url \
       --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
       --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --outfile="$SMOKE_DN" --log-level=error; then
    node tools/smoke_daynightgang.cjs "$SMOKE_DN" || { echo "✗ 주야간 작업보고 갱별 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_DN"; exit 1; }
    rm -f "$SMOKE_DN"
  else
    echo "✗ 주야간 작업보고 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_DN"; exit 1
  fi
  # 2.18: 리스트 탭 연막검사 — PC 2단 배치(우측 고정 상세 칼럼)가 실제로 그려지는지 본다.
  #   이 판에서 1,300줄짜리 상세 렌더를 함수로 들어내 두 자리에서 같이 쓰게 바꿨다.
  #   빌드와 번들 grep 은 «어디에 그려지는가»를 모른다 — 그려 봐야 안다.
  SMOKE_LT=$(mktemp /dev/shm/hometmp/_smokelt_XXXXXX.js)
  #  ⚠ 2.46 — X-RAY 와 **같은 병**이 여기서도 조용히 돌고 있었다.
  #    inspectionList → tallyExcel 로 이어지는 경로에 Node 전용 `await import('fs')` 가 있어
  #    esbuild 번들이 «Could not resolve fs» 로 깨졌고, 이 자리는 그걸 «건너뜀» 으로 삼켰다.
  #    X-RAY 쪽은 2.45 에서 고쳤는데 **여기는 안 고쳤다** — 한쪽만 고치고 같은 병을 남긴 것이다.
  if npx esbuild tools/smoke_listtab.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --jsx=automatic \
       --external:fs --external:path --external:url \
       --outfile="$SMOKE_LT" --define:process.env.NODE_ENV='"development"' --log-level=error; then
    node tools/smoke_listtab.cjs "$SMOKE_LT" || { echo "✗ 리스트 탭 연막검사 실패 — 배포 금지"; exit 1; }
  else
    #  ⛔ «건너뜀» 금지 — 검사가 안 돌면 검증이 없는 것이다(3금지 ③).
    echo "✗ 리스트 탭 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; exit 1
  fi
  # 2.26-10: 미르가 «EDI 가 아직 안 와서 위치를 모른다» 고 답하는가 (검수사 확정 — 경보는 빼되 물으면 답한다)
  node --input-type=module -e "
    const N = await import('$PWD/src/nlSearch.js');
    const q = N.parseNaturalQuery('1200 어디야');
    const noPos = [{ cn: 'GWSU8001200', iso: '40DC', fe: 'F', pod: 'KRPTK' }];
    const yesPos = [{ cn: 'GWSU8001200', bay: '07', row: '02', tier: '84', iso: '40DC', fe: 'F', pod: 'KRPTK' }];
    const a1 = N.generateLocalAnswer(q, noPos, noPos) || '';
    const a2 = N.generateLocalAnswer(q, yesPos, yesPos) || '';
    if (!/EDI.*아직 안 와서/.test(a1)) { console.log('✗ EDI 없을 때 사유를 안 알려준다'); process.exit(1); }
    if (/EDI.*아직 안 와서/.test(a2)) { console.log('✗ EDI 있는데도 사유를 붙인다 — 잔소리'); process.exit(1); }
    console.log('✓ 미르 EDI 미도착 안내 통과 (없을 때 알림 O · 있을 때 조용 O)');
  " || { echo "✗ 미르 EDI 안내 검사 실패 — 배포 금지"; exit 1; }
  # 2.26: X-RAY 탭 연막검사 — 조인이 넷(xrayList·EDI·xraySeals·completed)이라 그려 봐야 안다.
  #   정렬(베이별순+우선양하순)·화물구분 4종·«미입력» 표시가 살아 있는지 본다.
  SMOKE_XR=$(mktemp /dev/shm/hometmp/_smokexr_XXXXXX.js)
  #  ⚠ --external:fs — inspectionList 가 2.41 부터 tallyExcel(ExcelJS) 을 동적 import 하는데
  #    그 안에 Node 전용 `await import('fs')` 가 있다(템플릿 읽기용, 브라우저에서는 안 탄다).
  #    브라우저 빌드(vite)는 갈라 내지만 esbuild 연막 번들은 못 갈라 «Could not resolve fs» 로 깨진다.
  if npx esbuild tools/smoke_xray.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --jsx=automatic \
       --external:fs --external:path --external:url \
       --outfile="$SMOKE_XR" --define:process.env.NODE_ENV='"development"' --log-level=error; then
    node tools/smoke_xray.cjs "$SMOKE_XR" || { echo "✗ X-RAY 탭 연막검사 실패 — 배포 금지"; exit 1; }
  else
    #  ⛔ «건너뜀» 으로 넘어가지 않는다 — 검사가 안 돌면 검증이 없는 것이다(3금지 ③).
    #    실제로 2.41 은 이 자리가 조용히 건너뛴 채 배포됐다(2026-08-25).
    echo "✗ X-RAY 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; exit 1
  fi
  # 2.40: 화면 밝기·소리 연막검사 — 색은 «빌드 통과»로 증명되지 않는다.
  #   변수가 안 걸리면 화면만 캄캄한 채로 빌드는 성공한다. 눌러서 실제로 갈리는지 본다.
  SMOKE_BR=$(mktemp /dev/shm/hometmp/_smokebr_XXXXXX.cjs)
  if npx esbuild tools/smoke_bright_entry.js --bundle --platform=node --format=cjs \
       --outfile="$SMOKE_BR" --log-level=error; then
    BUILT_CSS=$(ls -t assets/index-*.css 2>/dev/null | head -1)
    node tools/smoke_bright.cjs "$SMOKE_BR" "$BUILT_CSS" || { echo "✗ 밝기·소리 연막검사 실패 — 배포 금지"; exit 1; }
  else
    echo "✗ 밝기·소리 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; exit 1
  fi
  # 4.12-01: 글자색 밝기 연동 연막검사 — 밝기 4단계(사무실, 흰 바탕)에서 흰 글자·입력칸 글자가 묻히지 않는지.
  #   검수사 2026-10-08 06:38 «화면을 밝게 하니 입력하는 글자가 보이지 않습니다» · 07:02 «화면 밝기에 따라서 글자색도 바뀌게 했으면 좋겠습니다».
  #   brightLight.css 가 생성기와 같은지(밀리면 새 색 클래스가 어두운 섬이 된다) · 4단계 text-white 규칙 · 입력칸 전수를 본다.
  node tools/smoke_brighttext.cjs . "$BUILT_CSS" || { echo "✗ 글자색 밝기 연동 연막검사 실패 — 배포 금지"; exit 1; }
  # 4.23: 글자 두 모드(보통·크게) — 토큰 13개가 변수를 읽는지·보통(가장 작은 셋 +1)·크게(+2)·그림/인쇄 4.22-04 고정 값·저장이 막혀도 안 죽는지·미르 «글자 크게»(업무 질문 가로채기 0)·빌드 CSS 에 변수가 살아남았는지.
  #   검수사 2026-10-12 «수석들이 노안이 심한 사람이 많습니다. 두가지 모드로 했으면 합니다». 화면에 그려 재는 쪽(폰 390 «크게» 머리띠·독·진행 줄·인쇄)은 회귀 기준표 R33(smoke_regress).
  SMOKE_TM=$(mktemp /dev/shm/hometmp/_smoketm_XXXXXX.cjs)
  if npx esbuild tools/smoke_textmode_entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_TM" --log-level=error; then
    node tools/smoke_textmode.cjs "$SMOKE_TM" "$BUILT_CSS" || { echo "✗ 글자 두 모드 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_TM"; exit 1; }
    rm -f "$SMOKE_TM"
  else
    echo "✗ 글자 두 모드 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_TM"; exit 1
  fi
  # 5.00: 화면 고르기 세 안(1 어두운 고대비 · 2 밝은 간결 · 3 큰 글자 현장) — 컴·폰 주요 화면을 크로뮴에 그려 오류 0 · 12px 아래 글자 0 · 대비 AA(컨 번호 AAA) · 누르는 자리 44 · 크게 모드 · 단추 순서 불변을 잰다.
  #   검수사 2026-11-12 «시인성이 뛰어나야 하고 보기도 좋아야 합니다» · «1안 2안 3안이 있다면 다 넣었으면 합니다» · «최상품을 만들어 주세요».
  NODE_PATH="$PWD/node_modules" node tools/smoke_skin500.cjs "$BUILT_CSS" 1/6 || { echo "✗ 화면 고르기 세 안 연막검사 실패(1/6) — 배포 금지"; exit 1; }
  NODE_PATH="$PWD/node_modules" node tools/smoke_skin500.cjs "$BUILT_CSS" 2/6 || { echo "✗ 화면 고르기 세 안 연막검사 실패(2/6) — 배포 금지"; exit 1; }
  NODE_PATH="$PWD/node_modules" node tools/smoke_skin500.cjs "$BUILT_CSS" 3/6 || { echo "✗ 화면 고르기 세 안 연막검사 실패(3/6) — 배포 금지"; exit 1; }
  NODE_PATH="$PWD/node_modules" node tools/smoke_skin500.cjs "$BUILT_CSS" 4/6 || { echo "✗ 화면 고르기 세 안 연막검사 실패(4/6) — 배포 금지"; exit 1; }
  NODE_PATH="$PWD/node_modules" node tools/smoke_skin500.cjs "$BUILT_CSS" 5/6 || { echo "✗ 화면 고르기 세 안 연막검사 실패(5/6) — 배포 금지"; exit 1; }
  NODE_PATH="$PWD/node_modules" node tools/smoke_skin500.cjs "$BUILT_CSS" 6/6 || { echo "✗ 화면 고르기 세 안 연막검사 실패(6/6) — 배포 금지"; exit 1; }
  # 5.59: 새 화면 홈(화면 개편 1판) — 스위치 켠 기기에서 실제 사본 17척을 12조합으로 그려 오류 0 · 옆 넘침 0 · 숫자 한 벌 · 스위치 끄면 옛 홈 그대로. 검수사 2026-12-21 «검수앱 화면 전면 개편».
  NODE_PATH="$PWD/node_modules:$(npm root -g)" node tools/smoke_newhome559.cjs . "$BUILT_CSS" || { echo "✗ 5.59 새 화면 홈 연막검사 실패 — 배포 금지"; exit 1; }
  NODE_PATH="$PWD/node_modules:$(npm root -g)" node tools/smoke_homegap57502.cjs . "$BUILT_CSS" || { echo "✗ 새 홈 빈틈 연막검사 실패 — 배포 금지"; exit 1; }   # 2026-12-25 총괄 지시 #19: 폰 360·390·412 × 보통·크게에서 단추 줄·배 상세 단추·베이 표 끝이 칸 끝과 1px 안 · 1280 단추는 제 폭
  # 5.72: «돌아오기와 찾기» — 화면 고르기 한 벌 · 마지막 자리 · 이어서 열지 않는 경우 · 찾은 결과 꼴 · «알릴 것» 한 줄. 검수사 2026-12-25 «화면 선택에 4개를 다 넣고 선택하게 하면?».
  TZ=Asia/Seoul node tools/smoke_find571.cjs . || { echo "✗ 5.73 돌아오기와 찾기 연막검사 실패 — 배포 금지"; exit 1; }
  # 5.76: 검수원 작업 새 화면 — 지금 화면 쓰기와 같은가 · 확인 단추 · 두 번 누름 · 되돌리기 · 상태 줄·경고 줄 차례 · 알림 자리. 손대기 전 사본 비교(①)는 W571_BASE 를 줄 때만 돈다.
  TZ=Asia/Seoul node tools/smoke_work571.cjs || { echo "✗ 5.76 검수원 작업 새 화면 연막검사 실패 — 배포 금지"; exit 1; }
  # 5.85-02: 작업 화면의 «남은 대수» 나눔(remainCount 한 벌) — 합 = 합계 · 시프팅·모름·예정 · 선적 · 0 일 때.
  node tools/smoke_remain58502.cjs || { echo "✗ 5.85-02 남은 대수 연막검사 실패 — 배포 금지"; exit 1; }
  node tools/smoke_baytools584.cjs || { echo "✗ 새 작업 화면 도구 줄의 «고르는 자리» 글 연막검사 실패 — 배포 금지"; exit 1; }
  # 2단: 길 잇기(작업 쪽) — 새 작업 화면을 켠 채 옛 그림이 나오는 길(수동·첫 순간·LOLO)을 열어 옛 표지 0개 · 하던 자리 · 옛 수동과 새 수동의 쓰기가 같은지.
  TZ=Asia/Seoul node tools/smoke_facepath.cjs || { echo "✗ 2단 길 잇기(작업 쪽) 연막검사 실패 — 배포 금지"; exit 1; }
  TZ=Asia/Seoul node tools/smoke_sharedopen.cjs . || { echo "✗ 함께 쓰는 화면 열림 연막검사 실패 — 배포 금지"; exit 1; }   # 5.78 새 화면 넷 켬·끔에서 업로드·출력·베이·통계·결과·작업 보고·마감 점검·컨 상세
  # 5.76: 관리자 호기 보기 — 1→2→3호기를 오가도 쓰기 0 · 등록 종전대로 · 보는 동안 기록 문 닫힘 · 배 끝에 홀드 선적이 남으면 «양하 끝» 먼저.
  TZ=Asia/Seoul node tools/smoke_adminview576.cjs || { echo "✗ 5.76 관리자 호기 보기 연막검사 실패 — 배포 금지"; exit 1; }
  # 5.85-01: 관리자(소유자)의 호기 받기·옮기기(🛠 창·머리줄·새·옛 작업 화면) · 새 작업 화면 머리줄 👑 · 일반 검수원의 DB 쓰기는 그대로. 검수사 2026-12-28.
  TZ=Asia/Seoul node tools/smoke_admincrane58501.cjs || { echo "✗ 5.85-01 관리자 호기·👑 연막검사 실패 — 배포 금지"; exit 1; }
  # 신구 화면 2단: 길 잇기 — 'work' 를 켠 폰에서 옛 «기존 방식»으로 가던 길 ①~⑨ 를 'find' 켬·끔 둘 다로 열어 옛 화면 표식 0 · 완료한 컨 · 하던 자리 이름.
  TZ=Asia/Seoul node tools/smoke_facepath_voy.cjs || { echo "✗ 신구 화면 길 잇기(항차 쪽) 연막검사 실패 — 배포 금지"; exit 1; }
  node tools/smoke_coneskin300.cjs || { echo "✗ 콘앱 3.00 화면 고르기 연막검사 실패 — 배포 금지"; exit 1; }   # ConeOne 3.00: 콘앱 머리 코드 = 검수앱 skin.js 같은 답
  node tools/smoke_conevoy30002.cjs || { echo "✗ 콘앱 3.00-02 항차 목록(양하·선적 번호 다른 배) 연막검사 실패 — 배포 금지"; exit 1; }   # ConeOne 3.00-02: STMJ 2671E/2672W 꼴 · 못 읽은 것과 없는 것을 가른다
  node tools/smoke_conemir30003.cjs || { echo "✗ 콘앱 3.00-03 미르 단추 연막검사 실패 — 배포 금지"; exit 1; }   # ConeOne 3.00-03: 아래 줄 오른쪽 끝 «🐱 미르»
  NODE_PATH="$PWD/node_modules:$(npm root -g)" TZ=Asia/Seoul node tools/smoke_conehome313.cjs || { echo "✗ ConeOne 3.13 첫 화면 연막검사 실패 — 배포 금지"; exit 1; }   # 3.13: 실제 cone.html 을 크로뮴에 띄워 호기 카드·아래 탭·401·플랜 맞춤·막힌 화면을 본다
  NODE_PATH="$PWD/node_modules:$(npm root -g)" TZ=Asia/Seoul node tools/smoke_lateship.cjs || { echo "✗ 늦는 배 알림 연막검사 실패 — 배포 금지"; exit 1; }   # 5.81 콘앱·검수앱의 늦는 배 알림
  NODE_PATH="$PWD/node_modules:$(npm root -g)" TZ=Asia/Seoul node tools/smoke_sameapp.cjs || { echo "✗ 콘앱·검수앱 같은 대수·같은 글 연막검사 실패 — 배포 금지"; exit 1; }   # 5.82: 17척의 대수·작업·도선 시각 글이 두 앱에서 한 글자도 다르지 않음 · 가상번호 검산
  NODE_PATH="$PWD/node_modules:$(npm root -g)" TZ=Asia/Seoul node tools/smoke_conegate314.cjs || { echo "✗ ConeOne 3.14 승인 전 화면 연막검사 실패 — 배포 금지"; exit 1; }   # 3.14: 처음 폰·10초 끊김·보내기 실패·거부·한 번에 다시 요청·약속 위반·만료·저절로 열림(02c G1~G24)
  NODE_PATH="$PWD/node_modules:$(npm root -g)" TZ=Asia/Seoul node tools/smoke_coneterm.cjs || { echo "✗ 콘앱 사용 기간 연막검사 실패 — 배포 금지"; exit 1; }   # 콘앱 사용 기간: 모드 셋 · 보내기 · 연장 · 1시간 전 · 앞 판과 같은 칸 · 번호는 화면 밖에 없다(진짜 admit.js · 가짜 시계)
  NODE_PATH="$PWD/node_modules:$(npm root -g)" TZ=Asia/Seoul node tools/smoke_conemsg_cone.cjs || { echo "✗ 콘앱 메시지·알림 안내 연막검사 실패 — 배포 금지"; exit 1; }   # ConeOne 3.19: 관리자 메시지·[확인] · 알림 허용 안내 · 검수앱 알림 폰 막음 · 360·390 화면
  node tools/smoke_legend50204.cjs || { echo "✗ 5.02-04 별첨3·4 그림 연막검사 실패 — 배포 금지"; exit 1; }   # TallyOne 5.02-04: 별첨3 규격별·별첨4 목적지별 모션
  # 2.27: 매뉴얼 연막검사 — 두 권을 **눌러서** 열어 본다.
  #   2.27 이전 판에서 수석 권 버튼이 setView('chief') 로 가는데 그 화면이 없어 **눌러도 아무 데도 안 갔다.**
  #   매뉴얼은 «있는 줄도 모르면 안 만든 것과 같다»(CLAUDE.md 0-B) — 안 열리는 권은 없는 권이다.
  SMOKE_HP=$(mktemp /dev/shm/hometmp/_smokehelp_XXXXXX.js)
  if npx esbuild tools/smoke_help.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --jsx=automatic \
       --outfile="$SMOKE_HP" --define:process.env.NODE_ENV='"development"' --log-level=error; then
    node tools/smoke_help.cjs "$SMOKE_HP" || { echo "✗ 매뉴얼 연막검사 실패 — 배포 금지"; exit 1; }
  else
    echo "✗ 매뉴얼 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; exit 1
  fi
  # 2.27: 수석 전용 항목이 공용 권에 되돌아왔는지 — 검수원이 보면 안 되는 서류다(V9.19-01).
  for _t in "마감 텔리 (DEP.TALLY REPORT)" "베이매트릭스 만들기"; do
    if grep -qF "$_t" src/data/helpData.js; then
      echo "✗ 수석 전용 «$_t» 이 공용 매뉴얼(helpData.js)에 있다 — 배포 금지"; exit 1
    fi
  done
  echo "   ✓ 수석 전용 항목 공용 권 이탈 0건"
  # 2.29: 로고 — 아이콘 6장이 다 있고 «옛 자리표시 그림»이 아닌지 본다.
  #   종전 아이콘은 1.7KB·4.3KB 짜리 단색 그림이었다. 새것은 배지 사진이라 10KB 아래로 내려올 수 없다.
  for _i in icon-192 icon-512 icon-maskable-512 cone-icon-192 cone-icon-512 cone-icon-maskable-512; do
    _f="public/$_i.png"
    [ -f "$_f" ] || { echo "✗ 아이콘 없음: $_f — 배포 금지"; exit 1; }
    _sz=$(wc -c < "$_f")
    [ "$_sz" -gt 10000 ] || { echo "✗ 아이콘이 너무 작다($_sz B): $_f — 옛 자리표시 그림일 수 있다"; exit 1; }
  done
  echo "   ✓ 아이콘 6장 확인"
  # 콘앱 매니페스트가 파일로 빠졌는지 (data: URL 로 되돌아가면 아이콘 base64 가 다시 박힌다)
  grep -q 'rel="manifest" href="./cone.webmanifest"' public/cone.html \
    || { echo "✗ cone.html 매니페스트가 파일 참조가 아니다 — 배포 금지"; exit 1; }
  [ -f public/cone.webmanifest ] || { echo "✗ public/cone.webmanifest 없음 — 배포 금지"; exit 1; }
  echo "   ✓ 콘앱 매니페스트 파일 참조"
  # 2.30: 미르 교관 — 매뉴얼을 **가르치는지** 본다.
  #   매뉴얼이 단일 소스다(nlSearch 가 helpData·helpDataChief 를 읽는다).
  #   전 블록에 「왜」가 있는지, 실제로 순서·경고까지 답하는지, 수석 전용을 검수원에게 펴지 않는지 본다.
  node tools/smoke_teach.mjs || { echo "✗ 미르 교관 연막검사 실패 — 배포 금지"; exit 1; }
  # 2.29: 빌드본 파비콘이 **public 의 새 아이콘**을 가리키는지.
  #   실측 — 진입 html 이 "./icon-192.png" 였을 때 vite 가 **루트에 남은 직전 판 아이콘**을 집어
  #   해시 자산으로 만들어 버렸다(assets/icon-192-Cf9ehjsD.png, 1.2KB 짜리 옛 그림).
  #   public/ 자산은 "/" 로 시작해야 해시 없이 그대로 나간다.
  if grep -q 'rel="icon"[^>]*href="./assets/icon-' index.html; then
    echo "✗ 빌드본 파비콘이 해시 자산을 가리킨다 — 루트에 남은 옛 아이콘을 집었다. 배포 금지"; exit 1
  fi
  grep -q 'rel="icon"[^>]*href="./icon-192.png"' index.html \
    || { echo "✗ 빌드본에 파비콘 링크가 없다 — 배포 금지"; exit 1; }
  echo "   ✓ 빌드본 파비콘 = ./icon-192.png"
  # 2.22: 로그인 목록 연막검사 — «지금 로그인한 사람 ∪ 오늘의 본인» 규칙이 살아 있는지 본다.
  #   검수사가 두 번 교정한 규칙이라(2.12-01 → 2.22) 조용히 되돌아가면 매번 이름을 쳐야 한다.
  SMOKE_LG=$(mktemp /dev/shm/hometmp/_smokelg_XXXXXX.js)
  if npx esbuild tools/smoke_login.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --jsx=automatic \
       --outfile="$SMOKE_LG" --define:process.env.NODE_ENV='"development"' --log-level=error; then
    node tools/smoke_login.cjs "$SMOKE_LG" || { echo "✗ 로그인 목록 연막검사 실패 — 배포 금지"; exit 1; }
  else
    echo "✗ 로그인 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; exit 1
  fi
  # 2.46: **작업중 판정 전수 회귀** — 고친 배 하나가 아니라 **그날 떠 있는 배 전부**를 돌린다.
  #   검수사 — «하나가 살면 하나가 죽고 시뮬레이션은 하는 건가요?»
  #   실제로 그랬다: KBTR 을 고친 2.44 가 NSFR 을 죽였고, 그 판은 **KBTR 자신도** 19시 이후 영영
  #   「예정」이 되게 만들고 있었는데 아무도 못 봤다. 한 척만 돌려 보면 그렇게 된다.
  #   ⇒ RTDB 실항차 스냅샷 전부 × 하루 13시각을 기준표와 대조하고, 한 척이라도 바뀌면 **여기서 선다.**
  #     그 위에 검수사가 확답한 12건은 절대 조항이라 기준표를 다시 떠도 통과 못 한다.
  #   ⚠ 「건너뜀」 금지 — X-RAY 검사가 2.41~2.44 동안 조용히 건너뛰어져 버그를 놓친 전례가 있다.
  # 2.50-02: **스코프 전수 검사** — 정의 안 된 변수는 문법 오류가 아니라 실행 시점 크래시다.
  #   2026-08-25 하루에 앱 전체 크래시를 두 번 냈다(`manualBayPairs`·`voyage`). 둘 다 빌드·연막·회귀·번들 grep·
  #   라이브 바이트 대조가 **전부 통과한 뒤** 검수사가 버튼을 누른 지 3초 만에 드러났다.
  #   ⚠ 두 번째는 스코프 검사를 돌리고도 통과했다 — `hasGlobal` 로 같은 파일 다른 컴포넌트의 같은 이름을 셌기 때문.
  #   ⇒ `hasBinding(name, noGlobals=true)` 로 엄격하게 본다. 작업표준 §2-2-D 가 요구하는 그 전수 대조다.
  TZ=Asia/Seoul node tools/smoke_virtcount58401.cjs || { echo "✗ 5.84-01 가상번호 대수 연막검사 실패 — 배포 금지"; exit 1; }
  TZ=Asia/Seoul node tools/smoke_sealred58401.cjs || { echo "✗ 5.84-01 빠진 실 글자 적색·실오류 연막검사 실패 — 배포 금지"; exit 1; }
  node tools/smoke_scope.cjs || { echo "✗ 스코프 전수 검사 실패 — 배포 금지"; exit 1; }
  #  ★ 3.53 — **훅 의존 배열의 선언 순서(TDZ).** 스코프 검사는 «바인딩이 있다» 며 0건을 내지만,
  #    `useEffect(fn,[x])` 를 `const x` 위에 두면 렌더 중 그 자리에서 평가돼 화면이 통째로 죽는다.
  #    재감사 실측 2026-09-16 — 3.53 이 VoyagePage 에 그 실수를 넣어 어느 항차도 못 여는 상태였다.
  node tools/smoke_tdz.cjs || { echo "✗ 훅 의존 배열 TDZ 검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_hooks.cjs || { echo "✗ 훅 순서 검사 실패 — 배포 금지"; exit 1; }
  node tools/smoke_voyage_state.cjs || { echo "✗ 작업중 판정 전수 회귀 실패 — 배포 금지"; exit 1; }
node tools/smoke_termapply.cjs || { echo "✗ 터미널 실적 반영 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_rzsy.cjs || { echo "✗ 신규 취항선(.def 사전) 연막검사 실패 — 배포 금지"; exit 1; }
# 3.31: 마감텔리 선사 칸(선적 DWS → CSC·DSL)·규격 칸(40HC → HC)
node tools/smoke_opalias.cjs || { echo "✗ 마감텔리 선사·규격 칸 연막검사 실패 — 배포 금지"; exit 1; }
# 3.52-01: 양하 PORT 칸 — «양하 직전 마지막 항구». 되돌아온 화물만 세관 적재항으로 바꾸고 환적분은 EDI 그대로
node tools/smoke_dischargepol.cjs || { echo "✗ 양하 PORT 칸 연막검사 실패 — 배포 금지"; exit 1; }
#  3.53-01: 카톡 작업기록 붙여넣기 — «[오후 10:16]» 이 한 줄도 안 읽혀 전량 0건이던 것(검수사 «여기에 왜 추가가 안되죠?»).
#    실소스 파서를 불러 오전·오후·폰 내보내기·네 자리 연도를 동작으로 잰다(글자 검사 아님).
node tools/smoke_kakaolog.cjs || { echo "✗ 카톡 작업기록 파서 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_kakaolive529.cjs || { echo "✗ 카톡 방 읽기 연막검사 실패 — 배포 금지"; exit 1; }   # 5.29
#  3.53: POD 확정 — 자료가 갈릴 때 수석·검수사가 고른 목적지가 EDI 를 이긴다(대수가 바뀐다).
#    두 번째 번들은 src/firebase.js **실소스**에 SDK 만 스텁을 끼워 «누가 막히고 무엇이 써지는지» 를 잰다.
SMOKE_PP=$(mktemp /dev/shm/hometmp/_smokepp_XXXXXX.js)
if npx esbuild tools/smoke_podpick_fb.js --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
     --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' \
     --external:fs --external:path --external:url --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" \
     --alias:firebase/app="$PWD/tools/stub_fb_sdk.js" --alias:firebase/database="$PWD/tools/stub_fb_sdk.js" --alias:firebase/storage="$PWD/tools/stub_fb_sdk.js" \
     --outfile="$SMOKE_PP"; then
  node tools/smoke_podpick.cjs "$PWD" "$SMOKE_PP" || { echo "✗ POD 확정 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_PP"; exit 1; }
  rm -f "$SMOKE_PP"
else
  echo "✗ POD 확정 문지기 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_PP"; exit 1
fi
# 3.32: 리퍼 온도 사진 판독 — 양식 비의존·여러 장·판독 검산
node tools/smoke_reeferphoto.cjs || { echo "✗ 리퍼 사진 판독 연막검사 실패 — 배포 금지"; exit 1; }
# 4.56-05: 리퍼 사진 — 칸 안 위아래 두 값 규칙·참고 목록·범위 검산·클로드 재시도(스텁 응답 — 프롬프트·후처리·배선을 잰다)
node tools/smoke_reeferocr456.cjs "$PWD" || { echo "✗ 리퍼 사진 4.56-05 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_reeferlist457.cjs "$PWD" || { echo "✗ 리퍼 온도 리스트 4.57 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_mfn.cjs "$PWD" || { echo "✗ MFN 목록 4.58 연막검사 실패 — 배포 금지"; exit 1; }   # 4.58: 양하 278 = 리스트 234 + MFN 44 · 표식 · 주의 박스 · 목록 출력 · 엑셀 (실스냅샷 MCSN 642N)
node tools/smoke_photoshare4571.cjs "$PWD" || { echo "✗ 앨범 사진 카톡 공유 4.57-01 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_photovoy4592.cjs "$PWD" || { echo "✗ 보고 항차 4.59-02 연막검사 실패 — 배포 금지"; exit 1; }
NODE_PATH="$PWD/node_modules" node tools/smoke_shiftwhy460.cjs || { echo "✗ 시프팅 설명 한 줄 4.60 연막검사 실패 — 배포 금지"; exit 1; }   # 4.60
NODE_PATH="$PWD/node_modules" node tools/smoke_cranestop461.cjs || { echo "✗ 쉰 호기 줄 빼기 4.61 연막검사 실패 — 배포 금지"; exit 1; }   # 4.61
NODE_PATH="$PWD/node_modules" node tools/smoke_qcrose.cjs || { echo "✗ 호기 표가 오르는 호기 남기기 연막검사 실패 — 배포 금지"; exit 1; }
NODE_PATH="$PWD/node_modules" node tools/smoke_berthalt462.cjs || { echo "✗ 배정 작업예정 병기 4.62 연막검사 실패 — 배포 금지"; exit 1; }   # 4.62
NODE_PATH="$PWD/node_modules" node tools/smoke_photonorm46202.cjs || { echo "✗ 사진 읽기 막힘 4.62-02 연막검사 실패 — 배포 금지"; exit 1; }   # 4.62-02
NODE_PATH="$PWD/node_modules" node tools/smoke_sharecache48706.cjs || { echo "✗ 4.87-06(카톡 공유 창 시간 초과 뒤 다시 누르기) 연막검사 실패 — 배포 금지"; exit 1; }   # 4.87-06
node tools/smoke_cranename48707.cjs "$PWD" || { echo "✗ 4.87-07(상황판 호기 이름 — 로그인한 사람만) 연막검사 실패 — 배포 금지"; exit 1; }   # 4.87-07
NODE_PATH="$PWD/node_modules" node tools/smoke_cranefin46203.cjs || { echo "✗ 철수한 호기 접기 4.62-03 연막검사 실패 — 배포 금지"; exit 1; }   # 4.62-03
NODE_PATH="$PWD/node_modules" node tools/smoke_workresume46204.cjs || { echo "✗ 작업 재개 단추 4.62-04 연막검사 실패 — 배포 금지"; exit 1; }   # 4.62-04
NODE_PATH="$PWD/node_modules" TZ=Asia/Seoul node tools/smoke_pausereason.cjs || { echo "✗ 작업 중단 사유 연막검사 실패 — 배포 금지"; exit 1; }   # 5.78 쉬는 시간·식사시간·악천후
NODE_PATH="$PWD/node_modules" node tools/smoke_coverlink46206.cjs || { echo "✗ 함께 열리는 커버 4.62-06 연막검사 실패 — 배포 금지"; exit 1; }   # 4.62-06
# 2.41: 콘앱 베이뷰 — 컨번호 잘림·단추 겹침·진입 배율·항구 코드 한 벌
node tools/smoke_conebayfit.cjs || { echo "✗ 콘앱 베이뷰 연막검사 실패 — 배포 금지"; exit 1; }
  # 2.43: 콘 트윈 — 트윈을 자료로 가리고 두 베이를 같이 적는가 · 전체 화면이 한 화면에 다 드는가(jsdom 실렌더)
  node tools/smoke_conetwin.cjs || { echo "✗ 콘 트윈 연막검사 실패 — 배포 금지"; exit 1; }
  #  ConeOne 2.70-03 (TallyOne 4.40-01): 콘앱 실시간 화면 — 실시간 수집이 호기를 적어 넣은 터미널 완료도 그 호기로 그린다(검수사 2026-10-20 «2호기 4호기가 보여야 하는데 한호기 밖에»). 소스에서 ctCompute 를 꺼내 ATPR 2646E·DJCT 0226E GET 사본으로.
  node tools/smoke_conelive27003.cjs || { echo "✗ 콘앱 실시간 화면(수집기 호기) 연막검사 실패 — 배포 금지"; exit 1; }
  #  ConeOne 2.70-04 (TallyOne 4.42-01): 콘앱 선종은 배마다 한 번 — 보관소 coneShipTypes/{배 코드} · 모든 폰 같이 · 바꾸기 전까지 다시 묻지 않는다(검수사 2026-10-21 13:05).
  node tools/smoke_conetype27004.cjs || { echo "✗ 콘앱 선종(배마다 한 번) 연막검사 실패 — 배포 금지"; exit 1; }
# 3.5-01: 작업 속도 페이스 — 몰아 입력에 속지 않는가(NSDC 2608N 선적 실완료 114대)
SMOKE_PC=$(mktemp /dev/shm/hometmp/_smokepace_XXXXXX.cjs)
if npx esbuild src/nlSearch.js --bundle --platform=node --format=cjs \
     --external:firebase --external:firebase/* --outfile="$SMOKE_PC" --log-level=error; then
  node tools/smoke_pace.cjs "$SMOKE_PC" || { echo "✗ 작업 속도 페이스 연막검사 실패 — 배포 금지"; exit 1; }
else
  echo "✗ 페이스 번들 실패 — 배포 금지"; exit 1
fi
rm -f "$SMOKE_PC"
# 3.5-01: 통계 탭 제목이 «시간당 몇천 대»를 못 찍는지 실제 DOM 으로
SMOKE_PR=$(mktemp /dev/shm/hometmp/_pacerender_XXXXXX.js)
if npx esbuild tools/smoke_pacerender.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
     --outfile="$SMOKE_PR" --log-level=error; then
  node tools/smoke_pacerender.cjs "$SMOKE_PR" || { echo "✗ 페이스 화면 연막검사 실패 — 배포 금지"; exit 1; }
else
  echo "✗ 페이스 화면 번들 실패 — 배포 금지"; exit 1
fi
rm -f "$SMOKE_PR"
# 3.6: 컨번호 검산(ISO 6346) — 실번호 120개 + 화면
SMOKE_IS=$(mktemp /dev/shm/hometmp/_iso_XXXXXX.cjs)
if npx esbuild src/utils.js --bundle --platform=node --format=cjs \
     --external:firebase --external:firebase/* --outfile="$SMOKE_IS" --log-level=error; then
  node tools/smoke_isocheck.cjs "$SMOKE_IS" || { echo "✗ 컨번호 검산 연막검사 실패 — 배포 금지"; exit 1; }
else
  echo "✗ 검산 번들 실패 — 배포 금지"; exit 1
fi
SMOKE_IR=$(mktemp /dev/shm/hometmp/_isor_XXXXXX.js)
if npx esbuild tools/smoke_isorender.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
     --outfile="$SMOKE_IR" --log-level=error; then
  node tools/smoke_isorender.cjs "$SMOKE_IR" || { echo "✗ 검산 화면 연막검사 실패 — 배포 금지"; exit 1; }
else
  echo "✗ 검산 화면 번들 실패 — 배포 금지"; exit 1
fi
rm -f "$SMOKE_IR"
# 3.6-02: PDF 표 머리글을 항구로 삼지 않는가
SMOKE_PP=$(mktemp /dev/shm/hometmp/_pdfport_XXXXXX.cjs)
if npx esbuild src/mixerUpload.js --bundle --platform=node --format=cjs \
     --external:firebase --external:firebase/* --outfile="$SMOKE_PP" --log-level=error; then
  node tools/smoke_pdfport.cjs "$SMOKE_PP" || { echo "✗ PDF 항구 연막검사 실패 — 배포 금지"; exit 1; }
else
  echo "✗ PDF 항구 번들 실패 — 배포 금지"; exit 1
fi
rm -f "$SMOKE_PP"
# 3.6-02: 카고플랜 특수화물 표기가 화면마다 갈리지 않는가
node tools/smoke_special.cjs "$SMOKE_IS" || { echo "✗ 특수화물 연막검사 실패 — 배포 금지"; exit 1; }
rm -f "$SMOKE_IS"
# 3.8-01: 휴지통에 있는 배가 어떤 저장 경로로도 보관소에 되살아나지 않는가(firebase 는 메모리 스텁 — 실제 쓰기 없음)
SMOKE_BT=$(mktemp /dev/shm/hometmp/_bt_XXXXXX.cjs)
if npx esbuild src/firebase.js --bundle --platform=node --format=cjs --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js --outfile="$SMOKE_BT" --log-level=error; then
  node tools/smoke_baytrash.cjs "$SMOKE_BT" || { echo "✗ 베이사전 휴지통 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_BT"; exit 1; }
  rm -f "$SMOKE_BT"
else
  echo "✗ 베이사전 휴지통 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_BT"; exit 1
fi
# 3.7-08: 터미널 앱(CATOS) 실제 자리가 실적으로 얹히는가 · 3.9: X-RAY 봉인자(터미널 표기 금지·조 등록 근무자·없으면 빈칸)
SMOKE_CP=$(mktemp /dev/shm/hometmp/_cp_XXXXXX.cjs)
if npx esbuild src/utils.js --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_CP" --log-level=error; then
  node tools/smoke_deckrelayer.cjs "$SMOKE_CP" || { echo "✗ 양하 한 층 통째 맞춤 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CP"; exit 1; }   # 5.06-01
  node tools/smoke_catospos.cjs "$SMOKE_CP" || { echo "✗ CATOS 자리 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CP"; exit 1; }
  node tools/smoke_conepos.cjs "$SMOKE_CP" || { echo "✗ 콘앱 자리 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CP"; exit 1; }   # ConeOne 2.44: 콘앱 자리 = 검수앱 자리
  node tools/smoke_xraysealer.cjs "$SMOKE_CP" || { echo "✗ X-RAY 봉인자 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CP"; exit 1; }
  node tools/smoke_craneboard.cjs "$SMOKE_CP" || { echo "✗ 작업 보드 호기별 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CP"; exit 1; }   # 3.10
  node tools/smoke_craneswap.cjs "$SMOKE_CP" || { echo "✗ 호기 교체 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CP"; exit 1; }   # 4.58
  node tools/smoke_ptk.cjs "$SMOKE_CP" || { echo "✗ 평택 선적분 판정·규격 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CP"; exit 1; }   # 3.14
  node tools/smoke_rawvoy437.cjs "$SMOKE_CP" || { echo "✗ 다른 항차 EDI 걸러내기 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CP"; exit 1; }   # 4.37-02
  node tools/smoke_planvoy484.cjs "$SMOKE_CP" || { echo "✗ 다른 항차 덱플랜 걸러내기 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CP"; exit 1; }   # 4.84-01
  node tools/smoke_bookingfill.cjs "$SMOKE_CP" || { echo "✗ 부킹 자리·실번호 중복 계산 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CP"; exit 1; }   # 3.26
  SMOKE_HK=$(mktemp /dev/shm/hometmp/_hk_XXXXXX.cjs)   # 3.15: 해치 한 벌(cargoPlanCore.hatchEvenOf) — 기준표를 «그리는 장»에서 뽑는다
  npx esbuild src/cargoPlanCore.js --bundle --platform=node --format=cjs --outfile="$SMOKE_HK" --log-level=error \
    || { echo "✗ 해치 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_CP" "$SMOKE_HK"; exit 1; }
  node tools/smoke_boardbays.cjs "$SMOKE_CP" "$SMOKE_HK" || { echo "✗ 동방 지금 작업 베이 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CP" "$SMOKE_HK"; exit 1; }   # 3.15
  node tools/smoke_baydone441.cjs "$SMOKE_CP" "$SMOKE_HK" || { echo "✗ 수석 상황판 완료·남은 베이 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CP" "$SMOKE_HK"; exit 1; }   # 4.41
  node tools/smoke_termby.cjs "$SMOKE_CP" "$PWD" || { echo "✗ 완료자 표기(터미널 업체 글자) 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CP" "$SMOKE_HK"; exit 1; }   # 3.16
  rm -f "$SMOKE_HK"
  rm -f "$SMOKE_CP"
else
  echo "✗ CATOS 자리 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_CP"; exit 1
fi
# 3.37: 특수제작컨은 리퍼 온도 대상이 아니다 — 표기(utils)와 경고(diagnostics)를 한 번들로 묶어야 한다
SMOKE_MK=$(mktemp /dev/shm/hometmp/_mk_XXXXXX.mjs)
SMOKE_MKO=$(mktemp /dev/shm/hometmp/_mko_XXXXXX.cjs)
printf 'export { tagForecastMarks, reeferTempOf, applySpecialMarks, isISO403 } from "%s/src/utils.js";\nexport { runDiagnostics } from "%s/src/diagnostics.js";\n' "$PWD" "$PWD" > "$SMOKE_MK"
if npx esbuild "$SMOKE_MK" --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_MKO" --log-level=error; then
  node tools/smoke_mkcon.cjs "$SMOKE_MKO" || { echo "✗ 특수제작컨 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_MK" "$SMOKE_MKO"; exit 1; }
  rm -f "$SMOKE_MK" "$SMOKE_MKO"
else
  echo "✗ 특수제작컨 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_MK" "$SMOKE_MKO"; exit 1
fi
# 3.7-07: 리스트 파서가 ISO 전용 열·F/E·무게를 읽는가 (머스크 StandardLoadList)
SMOKE_LP=$(mktemp /dev/shm/hometmp/_lp_XXXXXX.cjs)
if npx esbuild src/utils.js --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --outfile="$SMOKE_LP" --log-level=error; then
  node tools/smoke_listparse.cjs "$SMOKE_LP" || { echo "✗ 리스트 파서 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_LP"; exit 1; }
  # 3.47: 규격이 EDI·선사리스트·세관리스트에서 갈리면 실제로 알림이 뜨는가 — ATPR 2641E 실 3종 자료.
  #   검수사 «규격이 틀렸는데 어느곳에서도 알림이 없었습니다» — 종전 코드로는 여기서 0건이 나온다.
  #   ⚠ 이 검사는 **진짜 runDiagnostics 를 부른다** — utils 만 넘기면 호출부 인자식을 검사 안에
  #     베껴 재게 되고, 그러면 diagnostics 가 딴 값을 봐도 통과한다(3.35-01 에서 겪은 모양).
  SMOKE_IT=$(mktemp /dev/shm/hometmp/_it_XXXXXX.mjs)
  SMOKE_ITO=$(mktemp /dev/shm/hometmp/_ito_XXXXXX.cjs)
  printf 'export * from "%s/src/utils.js";\nexport { runDiagnostics, isoConflictText } from "%s/src/diagnostics.js";\n' "$PWD" "$PWD" > "$SMOKE_IT"
  if npx esbuild "$SMOKE_IT" --bundle --platform=node --format=cjs --external:firebase --external:firebase/* --loader:.png=dataurl --outfile="$SMOKE_ITO" --log-level=error; then
    node tools/smoke_isotriad.cjs "$SMOKE_ITO" || { echo "✗ 규격 3자 대조 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_LP" "$SMOKE_IT" "$SMOKE_ITO"; exit 1; }
    rm -f "$SMOKE_IT" "$SMOKE_ITO"
  else
    echo "✗ 규격 3자 대조 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_LP" "$SMOKE_IT" "$SMOKE_ITO"; exit 1
  fi
  rm -f "$SMOKE_LP"
else
  echo "✗ 리스트 파서 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_LP"; exit 1
fi
# 3.7-05: 별첨이 최대 발생조건(선사·포트·특수화물 많음)에서도 안 넘치는가
SMOKE_LF=$(mktemp /dev/shm/hometmp/_lf_XXXXXX.cjs)
if npx esbuild src/cargoPlanCore.js --bundle --platform=node --format=cjs --outfile="$SMOKE_LF" --log-level=error; then
  node tools/smoke_legendfit.cjs "$SMOKE_LF" || { echo "✗ 별첨 맞춤 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_LF"; exit 1; }
  rm -f "$SMOKE_LF"
# 3.29: 종이로 나가는 서류가 «조용히» 잘리지 않는가 (WORKING REPORT 한 장 · 탤리 엑셀 창 · 검수 리스트 단)
node tools/smoke_docfit.cjs || { echo "✗ 서류 맞춤 연막검사 실패 — 배포 금지"; exit 1; }
else
  echo "✗ 별첨 맞춤 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_LF"; exit 1
fi
# 3.7-04: 업데이트 새로고침에 로그인이 살아남는가(검수사 «업데이트 마다 자동 로그아웃»)
SMOKE_UR=$(mktemp /dev/shm/hometmp/_ur_XXXXXX.cjs)
if npx esbuild src/updateResume.js --bundle --platform=node --format=cjs --outfile="$SMOKE_UR" --log-level=error; then
  node tools/smoke_updatelogin.cjs "$SMOKE_UR" || { echo "✗ 업데이트 로그인 유지 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_UR"; exit 1; }
  rm -f "$SMOKE_UR"
else
  echo "✗ 업데이트 로그인 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_UR"; exit 1
fi
#  3.25: 리퍼 온도 판정 한 벌 — 세팅과 실측은 짝이라야 뜻이 있다(검수사 확정 2026-09-07).
#    «리스트대로» 로 베낀 값이 실측으로 세지지 않는지를 여기서 막는다(2026-09-07 DXQD 19대 사고).
SMOKE_RT=$(mktemp /dev/shm/hometmp/_rt_XXXXXX.cjs)
if npx esbuild src/utils.js --bundle --platform=node --format=cjs \
     --external:firebase --external:firebase/* --external:xlsx --external:exceljs \
     --outfile="$SMOKE_RT" --log-level=error; then
  node tools/smoke_reefertemp.cjs "$SMOKE_RT" || { echo "✗ 리퍼 온도 연막검사 실패 — 배포 금지"; exit 1; }
  rm -f "$SMOKE_RT"
else
  echo "✗ 리퍼 온도 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; exit 1
fi
node tools/smoke_shiftberth.cjs || { echo "✗ 시프팅 대수(배정표 정본) 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_pregone.cjs || { echo "✗ 항로 사전 제외 되돌림(배정표 심판) 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_hatchspans.cjs || { echo "✗ 해치 폭(커버 경계) 연막검사 실패 — 배포 금지"; exit 1; }
#  2.99-02: X-RAY 엑셀 첫 장 기본 양식(굴림체 10·가운데·실선) — 실제 파일을 열어 32칸 전부 잰다.
node tools/smoke_xrayxlsx.cjs || { echo "✗ X-RAY 엑셀 양식 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_progress.cjs || { echo "✗ 작업량 고정(2.89-07) 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_markfont.cjs || { echo "✗ 카고플랜 글자(2.89-08) 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_list6.cjs || { echo "✗ 목록 기본 6개 연막검사 실패 — 배포 금지"; exit 1; }
#  4.51: **홈·로그인 «순서» 한 벌** — 같은 실데이터(2026-10-26 08:09 KST 실 15항차 + 옛 데이터 SWBT + 끝난 배)로 실제 홈과 로그인 현황판을 그려 배 순서를 비교한다.
#    검수사 2026-10-26 06:47 «틀린 배정 순서 왜 일까요? 같은 앱인데 틀린 배정 화면?» · 07:33 «지난배가 아니고 작업배정이 뒤로 밀린것입니다.» firebase 는 메모리 스텁(실제 쓰기 없음).
SMOKE_PO=$(mktemp /dev/shm/hometmp/_smokepo_XXXXXX.js)
cp src/firebase.js "$SMOKE_PO.fbbak" && cp tools/fb_stub_search.js src/firebase.js
if npx esbuild tools/smoke_planorder451.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
     --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' \
     --external:fs --external:path --external:url \
     --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --outfile="$SMOKE_PO"; then
  cp "$SMOKE_PO.fbbak" src/firebase.js && rm -f "$SMOKE_PO.fbbak"
  node tools/smoke_planorder451.cjs "$SMOKE_PO" || { echo "✗ 4.51 홈·로그인 순서 한 벌 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_PO"; exit 1; }
  rm -f "$SMOKE_PO"
else
  cp "$SMOKE_PO.fbbak" src/firebase.js; rm -f "$SMOKE_PO.fbbak"
  echo "✗ 4.51 홈·로그인 순서 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_PO"; exit 1
fi
node tools/smoke_scrolltop.cjs || { echo "✗ TOP 버튼 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_conepick.cjs || { echo "✗ 콘앱 선박 접기 연막검사 실패 — 배포 금지"; exit 1; }
#  3.60-03: 전체 진단 뒤 기록 오염 수리 8건 — 기록지 자리 유지·startSet·42RH·key·unsub·SW 범위·엠티실 «바꾸는 칸만»(실소스 실행, 스텁 Firebase).
node tools/smoke_fix36003.cjs "$PWD" || { echo "✗ 3.60-03 수리 연막검사 실패 — 배포 금지"; exit 1; }
#  3.60-04: 판정 한 벌 셋 — 미르 재료 EDI 핵심 칸 보호(utils.EDI_PROTECTED_KEYS) · 검수 리스트 20/40 묶음은 규격 라벨 · 엠티 리퍼는 엠티 묶음.
node tools/smoke_fix36004.cjs "$PWD" || { echo "✗ 3.60-04 판정 한 벌 연막검사 실패 — 배포 금지"; exit 1; }
#  3.60-05: 미르 파서·답 — 숫자 오인(단위·크기 결합어·날짜·전화·R104W) · 디지/플랫 · 출항은 도선 예보 먼저 · 자료 미착 · 조회 말은 경고에 안 가로채임 · 끝네자리 답.
node tools/smoke_fix36005.cjs "$PWD" || { echo "✗ 3.60-05 미르 파서 연막검사 실패 — 배포 금지"; exit 1; }
#  3.60-06: 업데이트 배너 정리·크래시 신고 판 번호·AI 판독 안전장치·배포 직후 자산·빌드 스텁 되돌리기.
node tools/smoke_fix36006.cjs "$PWD" || { echo "✗ 3.60-06 안정 연막검사 실패 — 배포 금지"; exit 1; }
#  3.67: RZOR 선적 덱플랜 — 검수사 STOWAGE PLAN 파서(실물 R106W·R079W) · 자동 덱플랜(실적 189대) · 엑셀 왕복 · 화면 배선.
node tools/smoke_rzorplan.cjs "$PWD" || { echo "✗ RZOR 선적 덱플랜 연막검사 실패 — 배포 금지"; exit 1; }
# 4.44: 미르 «RZOR 학습 현황» — 수집기 2.45 자가 학습 채점 요약(rzor_learn/summary, 2026-10-23 씨앗 17항차 실물) · 수석만 · 두 읽기 자리 · 매뉴얼 · 배너.
node tools/smoke_rzorlearn444.cjs "$PWD" || { echo "✗ 4.44 RZOR 학습 현황 연막검사 실패 — 배포 금지"; exit 1; }
# 3.70: RZOR 선적 덱플랜 빈자리 조회창 — 리스트 없어도 덱플랜 · 끝자리로 찾아 맞는 컨 다 보여 주고 고르면 선적(실소스를 jsdom 에서 실제로 누른다)
node tools/smoke_rzorslotpick.cjs "$PWD" || { echo "✗ RZOR 빈자리 조회창 연막검사 실패 — 배포 금지"; exit 1; }
# 3.72: RZOR 양하(선적) 덱플랜 — 완료 칸이 눌러 보지 않고도 보인다(밝은 초록 + ✓ 배지 · 방금 양하 줄 · 남음) — R107E 실데이터(196대·완료 116대)로 실소스를 jsdom 에서 그린다
node tools/smoke_deckdone.cjs "$PWD" || { echo "✗ RZOR 덱플랜 완료 표시 연막검사 실패 — 배포 금지"; exit 1; }
# 4.04: RZOR 카고플랜 덱플랜 출력(인쇄·PDF·Excel)·앱 화면 — 집계표 = 선사·마감텔리 파일 자신의 집계 · 엑셀 병합 칸 겹침 없음·빈줄 없음 · 서명란은 출력에만(실물 R109E·R106E·R106W)
node tools/smoke_deckprint404.cjs "$PWD" || { echo "✗ RZOR 덱플랜 출력 연막검사 실패 — 배포 금지"; exit 1; }
# 4.04-01: RZOR X-RAY 탭 선내위치 = 덱플랜 좌표(C_8_21 · D_5_04) — 화면 표 · 인쇄 · 엑셀 상세 장, 실물 R109E·R106E 파일 + 보관소 실측 좌표
node tools/smoke_xraydeckpos.cjs "$PWD" || { echo "✗ RZOR X-RAY 선내위치 연막검사 실패 — 배포 금지"; exit 1; }
# X-RAY 봉인 새 화면(설정 → 화면 · 기본은 지금 화면) — 저장 거절·15초·차례·조회만 · 지금 화면은 adb002e0 과 글자까지 같음(사본 35항차). 실 Firebase 요청 없음.
node tools/smoke_xray2.cjs "$PWD" || { echo "✗ X-RAY 새 화면 연막검사 실패 — 배포 금지"; exit 1; }
# 옛·새 가르기 — 옛 문(src/old)·새 문(src/new)·속이 서로를 안 부름 · 그림에 저장 없음 · 한쪽 문을 비워도 묶임(홈·X-RAY·업로드)
node tools/smoke_split.cjs "$PWD" || { echo "✗ 옛·새 화면 가르기 연막검사 실패 — 배포 금지"; exit 1; }
# 4.04-02: RZOR 선내위치 «덱_줄_칸» 한 가지 — 미르 답 · 통계 탭 · CSV · 검색 목록 · 항차 화면 목록 · 콘앱 미르(실물 R109E 148대 + 보관소 실측 좌표, 비 RZOR 실항차 불변)
node tools/smoke_deckposall402.cjs "$PWD" || { echo "✗ RZOR 선내위치 좌표 통일 연막검사 실패 — 배포 금지"; exit 1; }
# 4.04-05: RZOR 선적(마감텔리) 출력·Excel CHASSIS 대수 = 마감텔리 파일 자신의 CHASSIS 표 — 실물 R106W·R079W·R075W·R091W·R070W · 생성 덱플랜 크레인 표시(R107E·R106E 실적)
node tools/smoke_chassis405.cjs "$PWD" || { echo "✗ RZOR 선적 CHASSIS 대수 연막검사 실패 — 배포 금지"; exit 1; }
# 4.04-02: RZOR 엑셀(양하 카고플랜·선적 마감텔리 양식) 파일 안 인쇄 설정 — 가로 A4 · 덱마다 한 쪽 · 쪽 나눔(시트 XML 짜임·병합 불변·왕복·내려받기 배선)
node tools/smoke_xlsxprint402.cjs "$PWD" || { echo "✗ RZOR 엑셀 인쇄 설정 연막검사 실패 — 배포 금지"; exit 1; }
#  3.70-01: 수화물 리퍼는 온도 대상이 아니다 · 기록에 없던 칸을 처음 고쳐도 저장(실데이터 RZOR R107E · 컨 상세·큰 카드 jsdom)
node tools/smoke_luggtemp.cjs "$PWD" || { echo "✗ 수화물 리퍼 온도 제외 연막검사 실패 — 배포 금지"; exit 1; }
#  3.72-02: 리퍼 체크 안 하는 배(머스크 계열 선사 MAE · 선박 정책) — 마감 점검·진단 알람·출항 배너·베이 사진 배지가 같은 한 벌을 읽는다(실데이터 MAMP 636N 192대 · 사전 64척 · 마감 점검 jsdom)
node tools/smoke_rfskip.cjs "$PWD" || { echo "✗ 리퍼 체크 안 하는 배 연막검사 실패 — 배포 금지"; exit 1; }
#  3.60-07: 선적 EDI 회신 규격(H≠리퍼·선사 약어) · 씰체결 번호 규격별 · 현황 탭 특수화물 한 벌.
node tools/smoke_fix36007.cjs "$PWD" || { echo "✗ 3.60-07 연막검사 실패 — 배포 금지"; exit 1; }
#  3.60-08: 기존 records 를 못 읽으면 리스트 저장을 멈춘다(병합 없이 통째 덮어 현장 기록을 지우던 갈래 · 진단 T8) — 실소스 + 메모리 스텁.
node tools/smoke_fix36008.cjs "$PWD" || { echo "✗ 3.60-08 연막검사 실패 — 배포 금지"; exit 1; }
#  3.60-09: 완료는 «비었을 때만»(transaction — 이미 완료된 컨·초과 컨 덮기 금지 · 진단 T10) · 항차 삭제 확인에 완료 기록 수(T11) — 실소스 + 메모리 스텁.
node tools/smoke_fix36009.cjs "$PWD" || { echo "✗ 3.60-09 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_cnslot.cjs "$PWD" || { echo "✗ 5.38-01 번호 변경 완료 칸(취소·다시 완료·자리) 연막검사 실패 — 배포 금지"; exit 1; }
#  3.60-10: 리퍼 판정 한 벌(진단 M6) — 자체 정규식 lint · 45피트·숫자 리퍼 · 플랫랙 아님 · 마감텔리 RF condition·미르 걸러내기 실소스 실행.
node tools/smoke_fix36010.cjs "$PWD" || { echo "✗ 3.60-10 연막검사 실패 — 배포 금지"; exit 1; }
#  3.60-11: 베이플랜 칸 규격 글자(진단 M10) · 3자 항구 코드 정규화(M9) · 검수 리스트 리퍼 한 줄 — 실소스 실행.
node tools/smoke_fix36011.cjs "$PWD" || { echo "✗ 3.60-11 연막검사 실패 — 배포 금지"; exit 1; }
#  3.60-12: 규격 길이 분류 한 벌(진단 M5) — 장비코드 라벨 · 마감텔리 = WORKING REPORT · 검수 리스트 DCHC 40 묶음 — 실소스 실행.
node tools/smoke_fix36012.cjs "$PWD" || { echo "✗ 3.60-12 연막검사 실패 — 배포 금지"; exit 1; }
#  3.60-13: 만능 리스트 파서(동진 Type/Size·Cargo Type P · KMTC SZ+TY · 옛 ISO 숫자 · 머리말 POD · 헤더 없는 EMPTY LIST · 제목줄 머리 …) · 수정안 A(EDI 칸이 비었을 때만 리스트) — 실소스 실행.
node tools/smoke_fix36013.cjs "$PWD" || { echo "✗ 3.60-13 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_fix36014.cjs "$PWD" || { echo "✗ 3.60-14 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_fix36015.cjs "$PWD" || { echo "✗ 3.60-15 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_fix36016.cjs "$PWD" || { echo "✗ 3.60-16 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_fix36017.cjs "$PWD" || { echo "✗ 3.60-17 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_fix36018.cjs "$PWD" || { echo "✗ 3.60-18 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_mirhaiku536.cjs "$PWD" || { echo "✗ 5.36 미르 번역 하이쿠 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_rzorload537.cjs "$PWD" || { echo "✗ 5.37 RZOR 선적 입력 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_fix36019.cjs "$PWD" || { echo "✗ 3.60-19 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_fix36020.cjs "$PWD" || { echo "✗ 3.60-20 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_fix36022.cjs "$PWD" || { echo "✗ 3.60-22 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_ascnospec.cjs || { echo "✗ ASC 규격 없는 컨 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_fix361.cjs "$PWD" || { echo "✗ 3.61 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_fix36101.cjs "$PWD" || { echo "✗ 3.61-01 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_fix36102.cjs "$PWD" || { echo "✗ 3.61-02 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_fix40702.cjs "$PWD" || { echo "✗ 4.07-02 공컨 개정판 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_voyscope408.cjs "$PWD" || { echo "✗ 4.08 항차 구독 범위(고른 선박 본문만) 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_boxcount40801.cjs "$PWD" || { echo "✗ 4.08-01 폰 선택 화면 N대(키만 세기) 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_boxcount40801_render.cjs "$PWD" || { echo "✗ 4.08-01 폰 선택 화면 N대 렌더 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_ilistsplit.cjs "$PWD" || { echo "✗ 3.62 장 나누기 연막검사 실패 — 배포 금지"; exit 1; }
SMOKE_SL=$(mktemp /dev/shm/hometmp/_smokesl_XXXXXX.js)
#  ⚠ 이 검사는 «화면이 떴다»에서 멈추지 않고 **후보를 실제로 눌러** 무엇이 어떤 인자로 불렸는지 본다.
#    그래서 firebase 를 메모리 스텁(tools/fb_stub_slotmode.js)으로 잠시 갈아 끼운다 — 실제 쓰기는 없다.
#    2.80 사고의 재발 방지: 화면만 보고 «이론상 된다»로 넘기면 밀려난 계획 컨이 창고로 뜬다.
cp src/firebase.js "$SMOKE_SL.fbbak" && cp tools/fb_stub_slotmode.js src/firebase.js
if npx esbuild tools/smoke_slotmode.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --jsx=automatic \
     --platform=browser --format=iife --log-level=error --outfile="$SMOKE_SL"; then
  cp "$SMOKE_SL.fbbak" src/firebase.js && rm -f "$SMOKE_SL.fbbak"
  node tools/smoke_slotmode.cjs "$SMOKE_SL" || { echo "✗ 자리 확인 모드 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_SL"; exit 1; }
  rm -f "$SMOKE_SL"
else
  cp "$SMOKE_SL.fbbak" src/firebase.js; rm -f "$SMOKE_SL.fbbak"
  echo "✗ 자리 확인 모드 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_SL"; exit 1
fi
#  3.2-01: **끝4자리 중복** — NSDC 2608N 실데이터(0320 = 평택 FFAU4440320 vs 부산 SEGU2520320)로 SearchPanel 을 그려
#    평택 것만 완료 카드가 되고, 완료 뒤 부산 것이 승격되지 않는지 실제로 쳐 본다(김성일 메모 09-03 «컨번호 중복적으로 문제»).
#    firebase 는 tools/fb_stub_search.js(전수 스텁, tools/gen_fb_stub.py 가 만든다).
SMOKE_D4=$(mktemp /dev/shm/hometmp/_smoked4_XXXXXX.js)
cp src/firebase.js "$SMOKE_D4.fbbak" && cp tools/fb_stub_search.js src/firebase.js
if npx esbuild tools/smoke_dup4.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
     --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_D4"; then
  cp "$SMOKE_D4.fbbak" src/firebase.js && rm -f "$SMOKE_D4.fbbak"
  node tools/smoke_dup4.cjs "$SMOKE_D4" || { echo "✗ 끝4자리 중복 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_D4"; exit 1; }
  rm -f "$SMOKE_D4"
else
  cp "$SMOKE_D4.fbbak" src/firebase.js; rm -f "$SMOKE_D4.fbbak"
  echo "✗ 끝4자리 중복 번들 실패 — 검사를 못 돌렸다(스텁에 이름이 빠졌으면 python3 tools/gen_fb_stub.py). 배포 금지"; rm -f "$SMOKE_D4"; exit 1
fi
#  3.3: **양하 «해상부터» 칩** — NSDC 2608N 10번 실데이터로 자동 가이드를 그려 칩을 누르고(확인 모달 → 저장 {seqRowFrom:sea}) 첫 카드가 바뀌는지 본다.
SMOKE_RF=$(mktemp /dev/shm/hometmp/_smokerf_XXXXXX.js)
cp src/firebase.js "$SMOKE_RF.fbbak" && cp tools/fb_stub_search.js src/firebase.js
if npx esbuild tools/smoke_rowfrom.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
     --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_RF"; then
  cp "$SMOKE_RF.fbbak" src/firebase.js && rm -f "$SMOKE_RF.fbbak"
  node tools/smoke_rowfrom.cjs "$SMOKE_RF" || { echo "✗ 양하 해상부터 칩 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_RF"; exit 1; }
  rm -f "$SMOKE_RF"
else
  cp "$SMOKE_RF.fbbak" src/firebase.js; rm -f "$SMOKE_RF.fbbak"
  echo "✗ 양하 해상부터 칩 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_RF"; exit 1
fi
#  4.10: **해치커버 보고 직전 «장수 확인»** — 장수 계산이 4.09 와 같은가(격자 5760건) · 사전 상한 경고 · 자동 가이드에서 단추를 눌러 확인 창이 뜨고
#    취소하면 보고도 «열렸다» 표시도 안 남는가(NSDC 2608N 10번 실데이터). 검수사 2026-10-07 «보고 직전에 커버 장수를 맞는지 확인하고 보고».
SMOKE_HC=$(mktemp /dev/shm/hometmp/_smokehc_XXXXXX.js)
cp src/firebase.js "$SMOKE_HC.fbbak" && cp tools/fb_stub_search.js src/firebase.js
if npx esbuild tools/smoke_hatchcount410.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
     --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
     --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_HC"; then
  cp "$SMOKE_HC.fbbak" src/firebase.js && rm -f "$SMOKE_HC.fbbak"
  node tools/smoke_hatchcount410.cjs "$(pwd)" "$SMOKE_HC" || { echo "✗ 4.10 해치 장수 확인 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_HC"; exit 1; }
  rm -f "$SMOKE_HC"
else
  cp "$SMOKE_HC.fbbak" src/firebase.js; rm -f "$SMOKE_HC.fbbak"
  echo "✗ 4.10 해치 장수 확인 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_HC"; exit 1
fi
#  4.45-01: **선적 «홀드 선적 완료 → 커버 닫을까요» 가 보고 기록을 보는가 · 작업 보고의 호기는 앱 호기가 기본인가** — XTPG 545W 실데이터(23:01 작업 보고 창 닫힘 뒤 가이드가
#    01·04·09(10)11 을 다시 물어 닫힘이 세 번 더 나감)와 STSE 2677E(홀드 선적 전 닫힘은 세지 않는 경계). 검수사 2026-10-23 «수동 작업 보고한것을 자동가이드에서 인식을 못하고» · «모든 보고에도 그 호기를 기본으로».
SMOKE_HE=$(mktemp /dev/shm/hometmp/_smokehe_XXXXXX.js)
cp src/firebase.js "$SMOKE_HE.fbbak" && cp tools/fb_stub_search.js src/firebase.js
if npx esbuild tools/smoke_hatchequip44501.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
     --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
     --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_HE"; then
  cp "$SMOKE_HE.fbbak" src/firebase.js && rm -f "$SMOKE_HE.fbbak"
  node tools/smoke_hatchequip44501.cjs "$(pwd)" "$SMOKE_HE" || { echo "✗ 4.45-01 해치·호기 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_HE"; exit 1; }
  rm -f "$SMOKE_HE"
else
  cp "$SMOKE_HE.fbbak" src/firebase.js; rm -f "$SMOKE_HE.fbbak"
  echo "✗ 4.45-01 해치·호기 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_HE"; exit 1
fi
#  4.45-02: **주의 박스 «예상 실오류»는 자릿수 부족·컨번호와 같은 씰만 · 대표 모양과 다른 씰 계열은 «씰 모양 다름»(참고)** — MAMP 641N 실데이터(4.45-01 «예상 실오류 28건» →
#    다른 씰 계열 28: 화주 씰 숫자 8자리 18 · ID+7 9 · MLPH+7 1)와 정답지 MCAP 639N(자릿수 부족 1 · 컨번호와 같은 씰 1 그대로). 검수사 2026-10-24 «씰모양이 다른거랑 … 실오류 와는 다른 관점으로».
SMOKE_SK=$(mktemp /dev/shm/hometmp/_smokesk_XXXXXX.js)
cp src/firebase.js "$SMOKE_SK.fbbak" && cp tools/fb_stub_search.js src/firebase.js
if npx esbuild tools/smoke_sealkind44502.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
     --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
     --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_SK"; then
  cp "$SMOKE_SK.fbbak" src/firebase.js && rm -f "$SMOKE_SK.fbbak"
  node tools/smoke_sealkind44502.cjs "$(pwd)" "$SMOKE_SK" || { echo "✗ 4.45-02 씰 모양 다름 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_SK"; exit 1; }
  rm -f "$SMOKE_SK"
else
  cp "$SMOKE_SK.fbbak" src/firebase.js; rm -f "$SMOKE_SK.fbbak"
  echo "✗ 4.45-02 씰 모양 다름 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_SK"; exit 1
fi
#  4.46: **잘못 보낸 작업 보고를 고치고 지운다 — 보낸 사람만** — XTPG 545E 실보고 17건(보관소 그대로, 이름을 넣은 사본)과 실소스 firebase.js(SDK 만 메모리 DB)로
#    누가(보낸 사람만 · 이름 없는 옛 보고는 아무도) · 베이 숫자만(«10번베이»→10) · 고친 기록(orig·edits) · 타임시트 · 진행 중 작업 줄·해치 표시 맞추기 · 쓰는 자리 문지기 · 화면(고치기→확인→저장·지우기→지운 보고) · 작업 보고 창 «내가 보낸 보고».
#    검수사 2026-10-23 «잘못된 보고는 수정이 가능해야 합니다» · 2026-10-24 «잘못된 보고 수정기능은 보고자만 수정또는 삭제 할수 있게».
SMOKE_RE=$(mktemp /dev/shm/hometmp/_smokere_XXXXXX.js)
if npx esbuild tools/smoke_reportedit446.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
     --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
     --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_RE"; then
  node tools/smoke_reportedit446.cjs "$(pwd)" "$SMOKE_RE" || { echo "✗ 4.46 보고 고치기 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_RE"; exit 1; }
  rm -f "$SMOKE_RE"
else
  echo "✗ 4.46 보고 고치기 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_RE"; exit 1
fi
#  4.47: **같은 호기에서 양하↔선적을 바꿀 때 중단 사유는 앱이 적고 카톡은 한 번** — 보관 실보고 흐름(XTPG 545E 21:23 양하 중단 «선적»→선적 시작 · 21:44 «양하재개»→양하 재개 ·
#    TMPZ 2023E 선적 시작 뒤 양하 완료)을 실소스 작업 보고 창으로 재생 · 다른 호기는 안 묻는다 · 중단 빠른 선택 · 수동 보고 작업 종류 = 화면 작업. 검수사 2026-10-24 «따로 적는게 불편합니다».
SMOKE_SW=$(mktemp /dev/shm/hometmp/_smokesw_XXXXXX.js)
if npx esbuild tools/smoke_switch447.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
     --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
     --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_SW"; then
  node tools/smoke_switch447.cjs "$(pwd)" "$SMOKE_SW" || { echo "✗ 4.47 양하·선적 바꿈 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_SW"; exit 1; }
  rm -f "$SMOKE_SW"
else
  echo "✗ 4.47 양하·선적 바꿈 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_SW"; exit 1
fi
#  4.48: **선사 지시 «본선 잔류» — 평택 양하에서 빼고, 아래 평택 컨을 막으면 시프팅 예보(노란 ◆)** — MAMP 641N 22베이 실자료(베이플랜·리스트·선사 시프팅 목록·베이사전)를
#    실소스 판정·컨 상세·검증 상자·실 firebase.js(메모리 DB)로 잰다. 검수사 2026-10-24 «메일대로 315» · «노란 다이아 몬드로» · «플래너가 확정하면 그떄 같이 바뀌게».
SMOKE_KP=$(mktemp /dev/shm/hometmp/_smokekp_XXXXXX.js)
if npx esbuild tools/smoke_keep448.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --external:fs --external:path --external:url \
     --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
     --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_KP"; then
  node tools/smoke_keep448.cjs "$(pwd)" "$SMOKE_KP" || { echo "✗ 4.48 본선 잔류 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_KP"; exit 1; }
  rm -f "$SMOKE_KP"
else
  echo "✗ 4.48 본선 잔류 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_KP"; exit 1
fi
#  5.29-01: **선적 EDI 오기 전(리스트만) 빈 베이 고르기·빈 칸 넣기** — OBWH 2801E 보관본(RTDB GET) 리스트 279대를 선적 전으로 되돌린 사본으로 항차 화면 본체를 그린다(실 firebase.js · 메모리 DB).
#    베이 칩 = 사전 해치 묶음 수 · 베이 탭/베이뷰 빈 그림 ＋ = 사전 칸 · ＋ → 끝 4자리 → 자리 + 선적 완료 · 20/40 짝홀 · 🅿 배치 후보 칸 · 실 EDI 배는 그대로. 검수사 2026-11-28 «선적 자료가 없다고 빈베이도 안보여준다는건 이해가 안됩니다».
SMOKE_LB=$(mktemp /dev/shm/hometmp/_smokelb_XXXXXX.js)
if npx esbuild tools/smoke_listbay52901.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --external:fs --external:path --external:url \
     --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
     --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_LB"; then
  node tools/smoke_listbay52901.cjs "$(pwd)" "$SMOKE_LB" || { echo "✗ 5.29-01 리스트만 선적 빈 베이 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_LB"; exit 1; }
  rm -f "$SMOKE_LB"
else
  echo "✗ 5.29-01 리스트만 선적 빈 베이 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_LB"; exit 1
fi
#  5.29-05: 통계 시간대 정렬 · 마감 점검 갱 미기록 주의 · 운영 화면 개발용 글자 · 1안 설명(소스 단언).
node tools/smoke_fix52905.cjs "$(pwd)" || { echo "✗ 5.29-05 연막검사 실패 — 배포 금지"; exit 1; }
#  5.29-02: **선사 시프팅 목록에 있어도 양하 리스트 등록분은 양하분** — MAMP 646N 실자료(RTDB GET)로 양하 187 · 시프팅 1 · 배정표 일치 · 변이 넷 · 콘앱 두 자리.
#    검수사 2026-11-28 12:48 «양하리스트에 양하로 등록되어 있다면 양하분입니다. 추후 재선적 하더라도».
SMOKE_RL=$(mktemp /dev/shm/hometmp/_smokerl_XXXXXX.js)
if npx esbuild tools/smoke_reload52902.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --external:fs --external:path --external:url \
     --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
     --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_RL"; then
  node tools/smoke_reload52902.cjs "$(pwd)" "$SMOKE_RL" || { echo "✗ 5.29-02 선사 메일 불일치 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_RL"; exit 1; }
  rm -f "$SMOKE_RL"
else
  echo "✗ 5.29-02 선사 메일 불일치 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_RL"; exit 1
fi
#  5.23: **시프팅 예정(◇에 더함) · 선적 예정 대 리스트 · 화면 글에 출처 이름 없음** — XTPG 550E 실자료(RTDB GET)로 실소스를 잰다.
#    검수사 2026-11-23 21:45 «다만 예정입니다 확정이 아닙니다» · 22:07 «검수앱에선 카토스라는 문자가 노출되면 안됩니다. 그냥 예정으라고 해야 합니다».
SMOKE_P523=$(mktemp /dev/shm/hometmp/_smokep523_XXXXXX.js)
if npx esbuild tools/smoke_plan523.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --external:fs --external:path --external:url \
     --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
     --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_P523"; then
  node tools/smoke_plan523.cjs "$(pwd)" "$SMOKE_P523" || { echo "✗ 5.23 시프팅·선적 예정 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_P523"; exit 1; }
  rm -f "$SMOKE_P523"
else
  echo "✗ 5.23 시프팅·선적 예정 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_P523"; exit 1
fi
#  5.23-04: **다른 AI 진단 실측 재현 수리** — XTPG 550E 실자료(RTDB GET)로 검색줄 X-RAY 셈·선박 실 정책 척수·일반 물음·추천 단추·브리핑 출항·출력 창 맞춤·목록 칼럼을 잰다.
node tools/smoke_fix52304.cjs "$(pwd)" || { echo "✗ 5.23-04 진단 수리 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_offgrid524.cjs "$(pwd)" || { echo "✗ 5.24 베이매트릭스 문지기 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_crewearly52401.cjs "$(pwd)" || { echo "✗ 5.24-01 조 근무자 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_myequip52403.cjs "$(pwd)" || { echo "✗ 5.24-03 내 호기 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_modeswitch526.cjs "$(pwd)" || { echo "✗ 5.26 관리자·작업자 그 자리 바꾸기 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_fc52701.cjs "$(pwd)" || { echo "✗ 5.28-03 카톡 예보 배·항차 붙은 줄 연막검사 실패 — 배포 금지"; exit 1; }
node tools/smoke_mgn52804.cjs "$(pwd)" || { echo "✗ 5.28-04 MGN 대상 표기 연막검사 실패 — 배포 금지"; exit 1; }
#  4.53: **선사 지시 «본선 잔류» 확정 — 출항 선적 EDI 에 다른 자리로 실려 오면 양하 315 · 시프팅 파란 ◆ 64** — MAMP 641N 실자료(10-25·10-26 두 시점 항차 사본 · 선적 EDI 원문)를
#    실소스 판정(keepConfirmedOf)·홈 카드·수석 보드·항차 화면·진단·컨 상세·카고플랜·미르·콘앱 함수·실 firebase.js(메모리 DB)로 잰다.
#    검수사 2026-10-26 14:50 «양하는 315 시프팅은 64개로 확정된듯합니다» · 15:02 «시프팅 예정건이 선적플랜 10번 데크에 존재하는걸 볼수있습니다. 이로서 확정합니다.»
SMOKE_KC=$(mktemp /dev/shm/hometmp/_smokekc_XXXXXX.js)
if npx esbuild tools/smoke_keepconf453.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --external:fs --external:path --external:url \
     --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
     --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_KC"; then
  node tools/smoke_keepconf453.cjs "$(pwd)" "$SMOKE_KC" || { echo "✗ 4.53 본선 잔류 확정 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_KC"; exit 1; }
  rm -f "$SMOKE_KC"
else
  echo "✗ 4.53 본선 잔류 확정 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_KC"; exit 1
fi
#  4.54: **빈 FR 묶음 — 터미널은 같은 칸의 빈 플랫랙 2대 이상을 1대로 센다** — ATPR 2647E 실자료(양하 282 · 터미널 배정 276)를 실소스 묶음 판정(bundleKeyOf)·
#    sourceRecon·진단·홈 상세 «배정 276(+6)»·항차 요약 칩·마감 점검 «한 칸에 두 대»·서류 Final Work 로 잰다(섞인 칸·다른 선사·다른 항구는 그대로 빨강).
#    검수사 2026-10-26 19:14 «4개 한묶음 2개로 그래야 양쪽 갯수가 맞는거고 알림을 붉은색으로 보여줄 필요도 없는것입니다» · 19:17 «동방은 176(+6)으로 표기하고 FR묶음 설명을 붙이면 됩니다»(276 의 오타로 읽음).
SMOKE_B4=$(mktemp /dev/shm/hometmp/_smokeb4_XXXXXX.js)
if npx esbuild tools/smoke_bundle454.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --external:fs --external:path --external:url \
     --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
     --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_B4"; then
  node tools/smoke_bundle454.cjs "$(pwd)" "$SMOKE_B4" || { echo "✗ 4.54 빈 FR 묶음 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_B4"; exit 1; }
  rm -f "$SMOKE_B4"
else
  echo "✗ 4.54 빈 FR 묶음 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_B4"; exit 1
fi
#  4.55: **빈 FR 묶음은 터미널이 보낸 BUNDLE LIST 서류가 정본** — 서류가 있는 항차는 서류의 묶음을 묶음으로 센다(자리로 짐작하지 않음 · 서류 없으면 4.54 그대로). ATPR 2647E 실 RTDB 읽기 사본 + 실서류(수집기 2.48 이 읽어 올린 모양)를
#    실소스 tallyReport(bundleDocOf·tagBundleDoc·bundleKeyOf 셋째 인자·emptyFrBundlesOf 서류 가지·bundleDocNote)·sourceRecon·진단·홈 상세·항차 요약 칩·마감 점검·서류 Final Work 로 잰다(3대·2대 묶음 · 서류 밖 컨 · 서류와 앱이 어긋난 곳 · 이상한 서류).
#    검수사 2026-10-26 21:00 «갯수가 4개 묶음이 아닐때에는 이메일이나 다른 문서로 갯수가 기록되어서 올것입니다. 2개 나 3개 묶음 표시로해서....» · 21:09 «재가동보다 정확한 데이터가 더 중요합니다».
SMOKE_B5=$(mktemp /dev/shm/hometmp/_smokeb5_XXXXXX.js)
if npx esbuild tools/smoke_bundledoc455.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --external:fs --external:path --external:url \
     --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
     --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_B5"; then
  node tools/smoke_bundledoc455.cjs "$(pwd)" "$SMOKE_B5" || { echo "✗ 4.55 빈 FR 묶음 서류 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_B5"; exit 1; }
  rm -f "$SMOKE_B5"
else
  echo "✗ 4.55 빈 FR 묶음 서류 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_B5"; exit 1
fi
#  4.55-02: **EDI 올리기 «다른 선박 EDI» 판정 한 벌** — 실사례 NSDC2611SKRPTK SI.edi(선박명 STASRHIP DRACO ≠ 등록 STARSHIP DRACO)가 «다른 선박 EDI» 로 막혔던 건.
#    실소스 utils.ediShipVerdict(순수 함수 — 파서 실소스로 실파일 TDT 줄을 읽음) + 실제 선박 사전 61척 1,830쌍 대조(한 글자 허용이 다른 배를 새로 같게 보는 쌍 0) + 올리기 문지기 배선·매뉴얼·판 표시. 실 Firebase 는 건드리지 않는다.
#    검수사 2026-10-27 18:19 «⛔ NSDC2611SKRPTK SI.edi: 다른 선박 EDI (선박명 STARSHIP DRACO ≠ EDI STASRHIP DRACO) — 적용 안 함.»
node tools/smoke_edishipcheck4552.cjs || { echo "✗ 4.55-02 EDI 선박 확인 연막검사 실패 — 배포 금지"; exit 1; }
#  4.49: **실번호 판정 한 벌** — ML Seal 주실 · 보조실 · 다른 자료 실(하나만 맞으면 맞음) · 큰 실은 세관 값 · 신고 끝자리 빠짐은 실오류 —
#    MAMP 641N 선사·세관 리스트 실파일 사본(파서) · 실 firebase.js(메모리 DB) 추가 병합 · 보관 항차 정답지 10대 · RZOR R117E EDI 실 · 마감텔리·미르·인계·컨 상세가 같은 답.
#    검수사 2026-10-24 12:50 «다 보이고 하나만 맞으면 맞음» · «큰 글씨 실은 세관 값» · «MLPH 끝자리 빠짐은 실오류로 센다».
SMOKE_S9=$(mktemp /dev/shm/hometmp/_smokes9_XXXXXX.js)
if npx esbuild tools/smoke_seal449.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --external:fs --external:path --external:url \
     --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
     --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_S9"; then
  node tools/smoke_seal449.cjs "$(pwd)" "$SMOKE_S9" || { echo "✗ 4.49 실번호 판정 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_S9"; exit 1; }
  rm -f "$SMOKE_S9"
else
  echo "✗ 4.49 실번호 판정 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_S9"; exit 1
fi
#  4.52: **오픈탑 표기 한 벌** — 연태(YTF) 오픈탑 실 컨(OBWH 2775E 양하 3대 RTDB 실 읽기 · 2765E 실서비스 사본)으로 컨 상세 화면(실소스)을 그려
#    «20OT»·«40OT» 한 가지 + 하이큐일 때만 «하이큐 오픈탑» 글자 · EDI V코드(22V7·42V1)와 세관 HT/U6 는 «규격이 자료마다 다릅니다» 카드를 안 띄우는지 잰다. 실 firebase.js(SDK 만 메모리 DB — 실제 쓰기 없음).
#    검수사 2026-10-26 08:51 «오픈탑중에 일반 20OT와 20 하이큐 OT이 있는데 표기가 여러개 입니다» · 09:16 «오픈탑으로 잡고 하이큐 오픈탑으로 표기 하먄되는것인데».
SMOKE_OT=$(mktemp /dev/shm/hometmp/_smokeot_XXXXXX.js)
if npx esbuild tools/smoke_ot452.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic --external:fs --external:path --external:url \
     --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
     --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_OT"; then
  node tools/smoke_ot452.cjs "$(pwd)" "$SMOKE_OT" || { echo "✗ 4.52 오픈탑 표기 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_OT"; exit 1; }
  rm -f "$SMOKE_OT"
else
  echo "✗ 4.52 오픈탑 표기 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_OT"; exit 1
fi
#  4.11: **교대 시각(06:30·17:30) 터미널 기준 패널** — 반영 판정이 computeTermApply 와 한 벌이고 추가만 하는가 · 동방 선적만 «계획 기준» 표식 · 소유자 메뉴 안에만 있고 구독이 없는가 ·
#    수집기 shiftsnap 이 실제 동방 서버에서 읽어 만든 스냅샷(ATPR 2645W 선적)으로 패널을 그려 [반영] 단추와 안내 문구를 본다. 검수사 2026-10-07 «자동으로 읽어서 승인을 버튼을 누르면 적용되게».
SMOKE_SS=$(mktemp /dev/shm/hometmp/_smokess_XXXXXX.js)
cp src/firebase.js "$SMOKE_SS.fbbak" && cp tools/fb_stub_search.js src/firebase.js
if npx esbuild tools/smoke_shiftsnap411.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
     --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
     --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_SS"; then
  cp "$SMOKE_SS.fbbak" src/firebase.js && rm -f "$SMOKE_SS.fbbak"
  node tools/smoke_shiftsnap411.cjs "$(pwd)" "$SMOKE_SS" || { echo "✗ 4.11 교대 시각 터미널 기준 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_SS"; exit 1; }
  rm -f "$SMOKE_SS"
else
  cp "$SMOKE_SS.fbbak" src/firebase.js; rm -f "$SMOKE_SS.fbbak"
  echo "✗ 4.11 교대 시각 터미널 기준 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_SS"; exit 1
fi
#  4.11(2): **실소스 firebase.js** 로 스냅샷 읽기·요청·반영 함수를 친다(메모리 RTDB) — 소유자가 아니면 셋 다 막히고 아무것도 안 쓰는가 · 반영은 completed/{컨} 추가뿐이고 검수원 기록은 그대로인가 · 두 번째는 0건인가.
SMOKE_SSF=$(mktemp /dev/shm/hometmp/_smokessf_XXXXXX.cjs)
if npx esbuild src/firebase.js --bundle --platform=node --format=cjs --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js --outfile="$SMOKE_SSF" --log-level=error; then
  node tools/smoke_shiftsnap411_fb.cjs "$SMOKE_SSF" || { echo "✗ 4.11 교대 시각 스냅샷 반영 함수 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_SSF"; exit 1; }
  rm -f "$SMOKE_SSF"
else
  echo "✗ 4.11 교대 시각 스냅샷 반영 함수 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_SSF"; exit 1
fi
#  4.37: **소유자 «💳 AI 비용»** — 단가·합산(aiCost.js)이 실기록 원자료를 따로 센 값과 같은가 · 소유자 메뉴 안 한 곳·구독 없음·키 안 그림 · 웹 검색 단가 한 벌·콘앱 절반 멈춤 ·
#    실소스 firebase.js 로 소유자만 읽고 적는가(키 칸 안 돌려줌) · 2026-10-19 실기록으로 그린 패널. 검수사 2026-10-19 «비용관리 보고는 소유자 관리 안에둡니다».
SMOKE_AC=$(mktemp /dev/shm/hometmp/_smokeac_XXXXXX.js)
SMOKE_ACF=$(mktemp /dev/shm/hometmp/_smokeacf_XXXXXX.cjs)
cp src/firebase.js "$SMOKE_AC.fbbak" && cp tools/fb_stub_search.js src/firebase.js
if npx esbuild tools/smoke_aicost437.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
     --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
     --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_AC"; then
  cp "$SMOKE_AC.fbbak" src/firebase.js && rm -f "$SMOKE_AC.fbbak"
  if npx esbuild src/firebase.js --bundle --platform=node --format=cjs --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js --outfile="$SMOKE_ACF" --log-level=error; then
    node tools/smoke_aicost437.cjs "$(pwd)" "$SMOKE_AC" "$SMOKE_ACF" || { echo "✗ 4.37 AI 비용 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_AC" "$SMOKE_ACF"; exit 1; }
    rm -f "$SMOKE_AC" "$SMOKE_ACF"
  else
    echo "✗ 4.37 AI 비용 firebase 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_AC" "$SMOKE_ACF"; exit 1
  fi
else
  cp "$SMOKE_AC.fbbak" src/firebase.js; rm -f "$SMOKE_AC.fbbak"
  echo "✗ 4.37 AI 비용 패널 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_AC" "$SMOKE_ACF"; exit 1
fi
#  4.39: **🏁 마감적용을 메뉴째 없앴다** — 검수사 2026-10-19 21:25 «마감 적용기능은 없애주세요 앱을 사용하게 되면 필요 없어지는 기능입니다» · 21:26 «메뉴 자체도 없애주세요».
#    (4.12·4.17 마감적용 연막 셋을 이것으로 갈음) 기능·메뉴·쓰는 함수가 남지 않았는가 · 이미 남은 지난 항차 «마감 EDI 적용» 기록은 그대로 읽히고 사람 [완료]가 덮는가 — 실소스 firebase.js(메모리 RTDB).
SMOKE_ER=$(mktemp /dev/shm/hometmp/_smokeer_XXXXXX.cjs)
if npx esbuild src/firebase.js --bundle --platform=node --format=cjs --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js --outfile="$SMOKE_ER" --log-level=error; then
  node tools/smoke_ediread439.cjs "$(pwd)" "$SMOKE_ER" || { echo "✗ 4.39 마감적용 없앰 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_ER"; exit 1; }
  rm -f "$SMOKE_ER"
else
  echo "✗ 4.39 마감적용 없앰 firebase 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_ER"; exit 1
fi
#  4.63: **소유자 메뉴를 관리앱 화면(#/owner)으로 분리** — 수석 대시보드에 없고, 헤더 단추·라우트가 소유자 문지기를 지나는가
node tools/smoke_owner463.cjs "$(pwd)" || { echo "✗ 4.63 관리앱 분리 연막검사 실패 — 배포 금지"; exit 1; }
#  4.63: 관리앱 화면을 실제로 그려 본다 — 소유자는 메뉴 전부, 비소유자는 «소유자 전용» 안내만(스텁은 활동 로그·보고 구독만 이 검사용으로 바꾼다)
SMOKE_OW=$(mktemp /dev/shm/hometmp/_smokeow_XXXXXX.js)
cp src/firebase.js "$SMOKE_OW.fbbak" && cp tools/fb_stub_search.js src/firebase.js
sed -i 's#^export const fbGetActivityDays = async () => true;#export const fbGetActivityDays = async () => [];#; s#^export const fbSubscribeAllReports = async () => true;#export const fbSubscribeAllReports = (cb) => { cb([{ ts: 1 }]); return () => {}; };#' src/firebase.js
if npx esbuild tools/smoke_owner463_render.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
     --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
     --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_OW"; then
  cp "$SMOKE_OW.fbbak" src/firebase.js && rm -f "$SMOKE_OW.fbbak"
  node tools/smoke_owner463_render.cjs "$(pwd)" "$SMOKE_OW" || { echo "✗ 4.63 관리앱 렌더 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_OW"; exit 1; }
  rm -f "$SMOKE_OW"
else
  cp "$SMOKE_OW.fbbak" src/firebase.js; rm -f "$SMOKE_OW.fbbak"
  echo "✗ 4.63 관리앱 렌더 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_OW"; exit 1
fi
#  4.18-02: **45피트 규격(950E·9500·L5G1·L5GE)이 비지 않는가** — 실제 마감텔리 EDI·OBWH 2762W 실제 선적으로. 검수사 2026-10-09 22:10 «규격을 놓쳐서는 안된다».
node tools/smoke_l5spec418.cjs "$(pwd)" || { echo "✗ 4.18-02 45피트 규격 연막검사 실패 — 배포 금지"; exit 1; }
#  4.20-01: **풀·엠티 표식 코드(453E)가 화면에 그대로 나오지 않는가**(정본 규격 글자 45RE·45R1) — 검수사 2026-10-10.
node tools/smoke_isoshown420.cjs "$(pwd)" || { echo "✗ 4.20-01 규격 표시 연막검사 실패 — 배포 금지"; exit 1; }
#  3.40: **접안 현측이 한 벌인가** — 수집기가 적는 한글(«좌현»·«우현»)과 앱이 적는 영문이 같은 답을 내는지,
#    그리고 검수사가 고친 것이 수집 사이클에 안 밀리는지. 표시뿐 아니라 첫 카드 자리(작업 순서)까지 잰다.
#    검수사 2026-09-09 «선박이 좌현으로 고정됨 바꿔도 다시바뀜» — 우현 5척이 좌현 기준으로 줄 서고 있었다.
SMOKE_BS=$(mktemp /dev/shm/hometmp/_smokebs_XXXXXX.js)
cp src/firebase.js "$SMOKE_BS.fbbak" && cp tools/fb_stub_search.js src/firebase.js
if npx esbuild tools/smoke_berthside.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
     --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_BS"; then
  cp "$SMOKE_BS.fbbak" src/firebase.js && rm -f "$SMOKE_BS.fbbak"
  node tools/smoke_berthside.cjs "$SMOKE_BS" || { echo "✗ 접안 현측 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_BS"; exit 1; }
  rm -f "$SMOKE_BS"
else
  cp "$SMOKE_BS.fbbak" src/firebase.js; rm -f "$SMOKE_BS.fbbak"
  echo "✗ 접안 현측 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_BS"; exit 1
fi
#  4.50: **X-RAY 봉인자 두 단계 등록** — ① 내 몫 먼저 ② 파트너 이름 한 번 넣고 남은 컨 한 번에(파트너가 다시 로그인하지 않는다). 실 XrayTab·실 utils.js ·
#    실 항차 DXQD 2642E X-RAY 12대(tools/fixtures/xray_dxqd2642e.json). firebase 는 기록 스텁(fbSetXraySeal 호출만 센다) — 실 Firebase 쓰기 없음.
#    검수사 2026-10-26 05:52·06:10 «실번호를 등록후 일단 실번호 등록자 본인것을 다 등록후 파트너가 할 부분을 등록할수 있게» · «마지막 봉인자는 실 양하자 명으로 하면 됩니다».
SMOKE_SB=$(mktemp /dev/shm/hometmp/_smokesb_XXXXXX.js)
cp src/firebase.js "$SMOKE_SB.fbbak" && cp tools/fb_stub_search.js src/firebase.js
if npx esbuild tools/smoke_sealerbulk450.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
     --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' \
     --external:fs --external:path --external:url --outfile="$SMOKE_SB"; then
  cp "$SMOKE_SB.fbbak" src/firebase.js && rm -f "$SMOKE_SB.fbbak"
  node tools/smoke_sealerbulk450.cjs "$SMOKE_SB" || { echo "✗ X-RAY 봉인자 두 단계 등록 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_SB"; exit 1; }
  rm -f "$SMOKE_SB"
else
  cp "$SMOKE_SB.fbbak" src/firebase.js; rm -f "$SMOKE_SB.fbbak"
  echo "✗ X-RAY 봉인자 두 단계 등록 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_SB"; exit 1
fi
  # 2.47: **미르의 눈** — 「끝4자리 + 실번호/온도/중량」을 답하는가, 그리고 옛 미르를 안 가로채는가.
  #   ⚠ 뒤쪽 8건이 더 중요하다 — 겹을 앞에 세우면 **멀쩡하던 기능을 가로채는** 사고가 난다.
  #     실제로 첫 판이 「12번 베이」의 12 를 컨 끝자리로 읽어 베이 질문 다섯을 죽였다(파급 검증이 잡았다).
  SMOKE_ME=$(mktemp /dev/shm/hometmp/_smokeme_XXXXXX.cjs)
  if npx esbuild src/mir.js --bundle --platform=node --format=cjs --outfile="$SMOKE_ME" --log-level=error; then
    node tools/smoke_mireyes.cjs "$SMOKE_ME" || { echo "✗ 미르의 눈 연막검사 실패 — 배포 금지"; exit 1; }
    #  2.52-03: 무게 병합 — 리스트의 «빈칸/0» 이 EDI 무게를 지우면 안 된다(소스 직접 검사, 번들 불필요)
    node tools/smoke_weight_merge.cjs || { echo "✗ 무게 병합 연막검사 실패 — 배포 금지"; exit 1; }
    #  4.08-02: 트윈 무게는 총중량으로 재고 경보뿐 · 컨 하나 40톤 초과는 무게 없음 · 싱글 한 대 뒤 짝이 다음 카드(STSE 2677E 실데이터)
    node tools/smoke_twinwt40802.cjs "$(pwd)" || { echo "✗ 4.08-02 트윈 무게 연막검사 실패 — 배포 금지"; exit 1; }
    #  4.09: 양하 순서 조건 — 조건 없으면 종전과 같다 · 물리 규칙 불변 · 고른 부류 먼저 · 호기별 저장 · 미르 같은 칸(실서버 항차 4척 양하 EDI)
    node tools/smoke_workorder409.cjs "$(pwd)" || { echo "✗ 4.09 양하 순서 조건 연막검사 실패 — 배포 금지"; exit 1; }
    #  5.11: 양하 순서 검토 다섯(보류 되묻지 않음 · 50톤·27톤 · 싱글 그 베이 이어 감 · 앞/뒤 먼저 · 오버하이 OT · 선적 대상 장) — 지금 작업 중 KSKM 2621N·YKTD 2617E 실데이터
    node tools/smoke_unload511.cjs "$(pwd)" || { echo "✗ 5.11 양하 순서 검토 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_fc512.cjs "$(pwd)" || { echo "✗ 5.12 예보 별첨·관리자 기록 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_mirwr513.cjs "$(pwd)" || { echo "✗ 5.13 미르 작업보고 전달 연막검사 실패 — 배포 금지"; exit 1; }
    TZ=Asia/Seoul node tools/smoke_mirpause52903.cjs "$(pwd)" || { echo "✗ 5.29-04 작업 중단 알림·멈춘 지 얼마나 연막검사 실패 — 배포 금지"; exit 1; }   # 5.29-03 STMJ 2675E 실측
    TZ=Asia/Seoul node tools/smoke_mirresume52907.cjs "$(pwd)" || { echo "✗ 5.29-07 미르 다시 시작한 때 연막검사 실패 — 배포 금지"; exit 1; }   # 5.29-07 STMJ 2675E 05:17 오답
    TZ=Asia/Seoul node tools/smoke_loadbaymode530.cjs "$(pwd)" || { echo "✗ 5.30 선적 베이모드 연막검사 실패 — 배포 금지"; exit 1; }   # 5.30 검수사 2026-11-29 09:58
    TZ=Asia/Seoul node tools/smoke_loadorder531.cjs "$(pwd)" || { echo "✗ 5.31 선적 순서 연막검사 실패 — 배포 금지"; exit 1; }   # 5.31 검수사 2026-11-29 11:10 NSFR
    TZ=Asia/Seoul node tools/smoke_order532.cjs "$(pwd)" || { echo "✗ 5.32 양하·선적 순서 한 벌 연막검사 실패 — 배포 금지"; exit 1; }   # 5.32 검수사 2026-11-30 «양하따로 선적 따로 버튼위치가 틀리지 않게» · 선적 육상부터·포트 블록·위험물부터
    node tools/smoke_band55202.cjs "$(pwd)" || { echo "✗ 5.52-03 양하 기본 순서 연막검사 실패 — 배포 금지"; exit 1; }   # 5.52-03 검수사 2026-12-12 12:50 맨 위 단 육상→해상 다음 단
    TZ=Asia/Seoul node tools/smoke_reporthang53101.cjs "$(pwd)" || { echo "✗ 5.31-01 보고 멈춤 연막검사 실패 — 배포 금지"; exit 1; }   # 5.31-01 MAMP 646N 14:53
    TZ=Asia/Seoul node tools/smoke_listdrop53102.cjs "$(pwd)" || { echo "✗ 5.31-02 타항 리스트 연막검사 실패 — 배포 금지"; exit 1; }   # 5.31-02 KKLC 2611N 19:04
    TZ=Asia/Seoul node tools/smoke_shipmove514.cjs "$(pwd)" || { echo "✗ 5.14 호기 다른 배로 옮김 연막검사 실패 — 배포 금지"; exit 1; }
  else
    echo "✗ 미르의 눈 번들 실패 — 검사를 못 돌렸다. 배포 금지"; exit 1
  fi
  #  2.54: **작업속도** — 앱 기록이 아니라 터미널 실적으로, 쉬는 시간을 빼고 재는가.
  SMOKE_NS=$(mktemp /dev/shm/hometmp/_smokens_XXXXXX.cjs); SMOKE_CA=$(mktemp /dev/shm/hometmp/_smokeca_XXXXXX.cjs)
  if npx esbuild src/nlSearch.js --bundle --platform=node --format=cjs --outfile="$SMOKE_NS" --log-level=error \
     && npx esbuild src/chiefAnswers.js --bundle --platform=node --format=cjs --outfile="$SMOKE_CA" --log-level=error; then
    node tools/smoke_workspeed.cjs "$SMOKE_NS" "$SMOKE_CA" || { echo "✗ 작업속도 연막검사 실패 — 배포 금지"; exit 1; }
    #  3.2-01: **플랜 명령(동사 없음)·항차번호≠끝자리·«미르 점심은?»** — 받은함 08-29 무응답 7건 재생.
    SMOKE_PCM="tools/_smokepcm_tmp.cjs"; SMOKE_MCH="tools/_smokemch_tmp.cjs"
    npx esbuild src/planCommand.js --bundle --platform=node --format=cjs --outfile="$SMOKE_PCM" --log-level=error \
      && npx esbuild src/mir.js --bundle --platform=node --format=cjs --outfile="$SMOKE_MCH" --log-level=error \
      && node tools/smoke_plancmd.cjs "$SMOKE_PCM" "$SMOKE_NS" "$SMOKE_MCH" \
      || { rm -f "$SMOKE_PCM" "$SMOKE_MCH"; echo "✗ 플랜 명령 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_PCM" "$SMOKE_MCH"
    #  3.2-01: **통과분 판정 한 벌**(isTransitContainer·canCompleteContainer) — 항구 빈칸·리스트 등재·시프팅·초과는 작업분(감사 P1-1·P1-2).
    SMOKE_TRU="tools/_smoketru_tmp.cjs"
    npx esbuild src/utils.js --bundle --platform=node --format=cjs --outfile="$SMOKE_TRU" --log-level=error \
      && node tools/smoke_transit.cjs "$SMOKE_TRU" \
      || { rm -f "$SMOKE_TRU"; echo "✗ 통과분 판정 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_TRU"
    #  3.4: **고려해운 클래스 8 홀드 선적 경고** — 실데이터(KSKM 2613N·2615N 위반 2건 · KKAK·SWDN 대조군)로 게이트·판정·미르 설명·매뉴얼까지.
    SMOKE_D8U="tools/_smoked8u_tmp.cjs"; SMOKE_D8D="tools/_smoked8d_tmp.cjs"
    npx esbuild src/utils.js --bundle --platform=node --format=cjs --outfile="$SMOKE_D8U" --log-level=error \
      && npx esbuild src/diagnostics.js --bundle --platform=node --format=cjs --outfile="$SMOKE_D8D" --log-level=error \
      && node tools/smoke_dg8hold.cjs "$SMOKE_D8U" "$SMOKE_D8D" "$SMOKE_NS" \
      || { rm -f "$SMOKE_D8U" "$SMOKE_D8D"; echo "✗ 고려해운 클래스 8 홀드 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_D8U" "$SMOKE_D8D"
    #  3.5: **베이매트릭스 관리 화면** — 상태 칩·고르는 칸·휴지통·비고를 실제로 눌러 본다(실사전 표본 10척).
    SMOKE_BM=$(mktemp /dev/shm/hometmp/_smokebm_XXXXXX.js)
    cp src/firebase.js "$SMOKE_BM.fbbak" && cp tools/fb_stub_search.js src/firebase.js
    if npx esbuild tools/smoke_baymatrix.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
         --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' \
         --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --outfile="$SMOKE_BM"; then
      cp "$SMOKE_BM.fbbak" src/firebase.js && rm -f "$SMOKE_BM.fbbak"
      node tools/smoke_baymatrix.cjs "$SMOKE_BM" || { echo "✗ 베이매트릭스 관리 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_BM"; exit 1; }
      rm -f "$SMOKE_BM"
    else
      cp "$SMOKE_BM.fbbak" src/firebase.js; rm -f "$SMOKE_BM.fbbak"
      echo "✗ 베이매트릭스 관리 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_BM"; exit 1
    fi
    #  3.10: **실시간 작업 보드 카드** — DJCT 실데이터로 한 척을 그려 «왼쪽 통계 · 오른쪽 호기별 작업 베이(1호기 BAY 20 · 2호기 BAY 4)»·포커스/닫기/항차 열기를 실제로 눌러 본다.
    SMOKE_LB=$(mktemp /dev/shm/hometmp/_smokelb_XXXXXX.js)
    cp src/firebase.js "$SMOKE_LB.fbbak" && cp tools/fb_stub_search.js src/firebase.js
    if npx esbuild tools/smoke_liveboard.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
         --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' \
         --external:fs --external:path --external:url \
         --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --outfile="$SMOKE_LB"; then
      cp "$SMOKE_LB.fbbak" src/firebase.js && rm -f "$SMOKE_LB.fbbak"
      node tools/smoke_liveboard.cjs "$SMOKE_LB" || { echo "✗ 실시간 작업 보드 카드 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_LB"; exit 1; }
      #  3.41: **미르 시트(MirFab)** — 4.89 부터 앱에는 얼굴 단추가 없고 검색줄에서 «미르야» 로 부른다(이 검사는 혼자 그린 제자리 단추로 연다). 실데이터(KBTR·NSFR)로 MirFab 을 그려 얼굴→시트→질문→답·항차 재료·플랜 덮개·고백·닫기를 실제로 눌러 본다.
      SMOKE_MF=$(mktemp /dev/shm/hometmp/_smokemf_XXXXXX.js)
      cp src/firebase.js "$SMOKE_MF.fbbak" && cp tools/fb_stub_search.js src/firebase.js
      if npx esbuild tools/smoke_mirfab.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
           --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' \
           --external:fs --external:path --external:url \
           --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --outfile="$SMOKE_MF"; then
        cp "$SMOKE_MF.fbbak" src/firebase.js && rm -f "$SMOKE_MF.fbbak"
        node tools/smoke_mirfab.cjs "$SMOKE_MF" || { echo "✗ 미르 시트(MirFab) 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_MF"; exit 1; }
        rm -f "$SMOKE_MF"
      else
        cp "$SMOKE_MF.fbbak" src/firebase.js; rm -f "$SMOKE_MF.fbbak"
        echo "✗ 미르 시트(MirFab) 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_MF"; exit 1
      fi
      # 3.35: BayPlan 훅 순서 — 자료가 «없다 ↔ 있다» 로 바뀌어도 화면이 안 죽는가(두 방향)
      for _HK in smoke_bphooks smoke_bphooks_rev; do
        SMOKE_HK=$(mktemp /dev/shm/hometmp/_smokehk_XXXXXX.js)
        cp src/firebase.js "$SMOKE_HK.fbbak" && cp tools/fb_stub_search.js src/firebase.js
        if npx esbuild tools/$_HK.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
             --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' \
             --external:fs --external:path --external:url \
             --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --outfile="$SMOKE_HK"; then
          cp "$SMOKE_HK.fbbak" src/firebase.js && rm -f "$SMOKE_HK.fbbak"
          node tools/smoke_bphooks.cjs "$SMOKE_HK" $([ "$_HK" = smoke_bphooks_rev ] && echo rev) \
            || { echo "✗ BayPlan 훅 순서 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_HK"; exit 1; }
          rm -f "$SMOKE_HK"
        else
          cp "$SMOKE_HK.fbbak" src/firebase.js && rm -f "$SMOKE_HK.fbbak"
          echo "✗ 훅 순서 연막 번들 실패 — 배포 금지"; exit 1
        fi
      done
      rm -f "$SMOKE_LB"
      #  3.15: **동방(PNCT) 보드 카드** — OBWH 2731E 실데이터로 «지금 작업 중인 베이» 칸과 그 베이 그림이 서는지 본다(호기 칸이 아니어야 한다).
      SMOKE_LP=$(mktemp /dev/shm/hometmp/_smokelp_XXXXXX.js)
      cp src/firebase.js "$SMOKE_LP.fbbak" && cp tools/fb_stub_search.js src/firebase.js
      if npx esbuild tools/smoke_liveboard_pnct.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
           --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' \
           --external:fs --external:path --external:url \
           --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --outfile="$SMOKE_LP"; then
        cp "$SMOKE_LP.fbbak" src/firebase.js && rm -f "$SMOKE_LP.fbbak"
        node tools/smoke_liveboard_pnct.cjs "$SMOKE_LP" || { echo "✗ 동방 보드 카드 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_LP"; exit 1; }
        rm -f "$SMOKE_LP"
      else
        cp "$SMOKE_LP.fbbak" src/firebase.js; rm -f "$SMOKE_LP.fbbak"
        echo "✗ 동방 보드 카드 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_LP"; exit 1
      fi
      #  4.41: **수석 상황판 «완료·남은 베이» 한 줄** — TMPZ 2035E·DXQD 2641E·STSE 2681E 실데이터로 배 카드를 그려 확정 글자(관문 4)대로 서는지 본다.
      SMOKE_BD=$(mktemp /dev/shm/hometmp/_smokebd_XXXXXX.js)
      cp src/firebase.js "$SMOKE_BD.fbbak" && cp tools/fb_stub_search.js src/firebase.js
      if npx esbuild tools/smoke_baydone441_render.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
           --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' \
           --external:fs --external:path --external:url \
           --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --outfile="$SMOKE_BD"; then
        cp "$SMOKE_BD.fbbak" src/firebase.js && rm -f "$SMOKE_BD.fbbak"
        node tools/smoke_baydone441_render.cjs "$SMOKE_BD" || { echo "✗ 수석 상황판 완료·남은 베이 렌더 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_BD"; exit 1; }
        rm -f "$SMOKE_BD"
      else
        cp "$SMOKE_BD.fbbak" src/firebase.js; rm -f "$SMOKE_BD.fbbak"
        echo "✗ 수석 상황판 완료·남은 베이 렌더 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_BD"; exit 1
      fi
      #  4.03: **터미널 본선 현황 표** — 검수원 기록이 없는 PCTC(MCSC 7B 실값)·동방(RZOR 보관본) 카드에 표가 서고, 호기 그림이 그려지는 배(DJCT)·숨은 호기에 그림이 있는 배에는 안 서는지 실제로 그려 본다.
      SMOKE_TBR=$(mktemp /dev/shm/hometmp/_smoketbr_XXXXXX.js)
      cp src/firebase.js "$SMOKE_TBR.fbbak" && cp tools/fb_stub_search.js src/firebase.js
      if npx esbuild tools/smoke_termboard403_render.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
           --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' \
           --external:fs --external:path --external:url \
           --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --outfile="$SMOKE_TBR"; then
        cp "$SMOKE_TBR.fbbak" src/firebase.js && rm -f "$SMOKE_TBR.fbbak"
        node tools/smoke_termboard403_render.cjs "$SMOKE_TBR" || { echo "✗ 4.03 수석 보드 터미널 현황 렌더 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_TBR"; exit 1; }
        rm -f "$SMOKE_TBR"
      else
        cp "$SMOKE_TBR.fbbak" src/firebase.js; rm -f "$SMOKE_TBR.fbbak"
        echo "✗ 4.03 수석 보드 터미널 현황 렌더 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_TBR"; exit 1
      fi
      #  4.05: **작업 현황 표시** — 수석 보드(앱 입력이 멈춘 OBWH 2757E 실데이터는 터미널 표 · 접속 검수원 있음·방금 찍음은 그림)와 항차 목록 카드(터미널 작업중 · 본선 집계 = 동방 화면 15:10:42 숫자)를 실제로 그려 본다.
      SMOKE_W5=$(mktemp /dev/shm/hometmp/_smokew405_XXXXXX.js)
      cp src/firebase.js "$SMOKE_W5.fbbak" && cp tools/fb_stub_search.js src/firebase.js
      if npx esbuild tools/smoke_work405.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
           --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' \
           --external:fs --external:path --external:url \
           --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --outfile="$SMOKE_W5"; then
        cp "$SMOKE_W5.fbbak" src/firebase.js && rm -f "$SMOKE_W5.fbbak"
        node tools/smoke_work405.cjs "$SMOKE_W5" || { echo "✗ 4.05 작업 현황 표시 렌더 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_W5"; exit 1; }
        rm -f "$SMOKE_W5"
      else
        cp "$SMOKE_W5.fbbak" src/firebase.js; rm -f "$SMOKE_W5.fbbak"
        echo "✗ 4.05 작업 현황 표시 렌더 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_W5"; exit 1
      fi
      #  3.48: **베이뷰 작업** — DXQD 2636E 실자료로 선택 화면 → 따라가기 → 자동 카드·장 그림(완료 초록·남은 흰 칸·다른 단 흐리게) → 데크⇄홀드 → 수동 게이트 → ✕ 를 실제로 누른다.
      #    완료 지도(앱 ∪ 터미널)·불일치 세 갈래(pos·cell·noterm)·따라가기(4호기 BAY (20)21·실적 없는 배) 판정도 같은 번들에서 센다.
      SMOKE_BV=$(mktemp /dev/shm/hometmp/_smokebv_XXXXXX.js)
      cp src/firebase.js "$SMOKE_BV.fbbak" && cp tools/fb_stub_search.js src/firebase.js
      if npx esbuild tools/smoke_bayview.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
           --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' \
           --external:fs --external:path --external:url \
           --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --outfile="$SMOKE_BV"; then
        cp "$SMOKE_BV.fbbak" src/firebase.js && rm -f "$SMOKE_BV.fbbak"
        node tools/smoke_bayview.cjs "$SMOKE_BV" || { echo "✗ 베이뷰 작업 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_BV"; exit 1; }
        rm -f "$SMOKE_BV"
      else
        cp "$SMOKE_BV.fbbak" src/firebase.js; rm -f "$SMOKE_BV.fbbak"
        echo "✗ 베이뷰 작업 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_BV"; exit 1
      fi
      #  3.50: **로그인 뒤 작업자/조회만 선택** — 실 명단·항차 15척 사본(tools/fixtures/workchoice_live.json)으로 LoginPage 선택 단계를 실제로 누른다
      #    (검수원 → 선박·호기 필수, 자유 열람 → 조회만/작업자). 두 번째 번들은 src/firebase.js **실소스**에 SDK 만 스텁(tools/stub_fb_sdk.js)을 끼워
      #    조회만 활동 기록이 항차·호기를 null 로 쓰는지(문지기가 데이터 들어오는 자리에 서 있는지) 잰다.
      SMOKE_WC=$(mktemp /dev/shm/hometmp/_smokewc_XXXXXX.js)
      SMOKE_WF=$(mktemp /dev/shm/hometmp/_smokewf_XXXXXX.js)
      cp src/firebase.js "$SMOKE_WC.fbbak" && cp tools/fb_stub_search.js src/firebase.js
      if npx esbuild tools/smoke_workchoice.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
           --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' \
           --external:fs --external:path --external:url \
           --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --outfile="$SMOKE_WC"; then
        cp "$SMOKE_WC.fbbak" src/firebase.js && rm -f "$SMOKE_WC.fbbak"
        if npx esbuild tools/smoke_workchoice_fb.js --bundle --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' \
             --external:fs --external:path --external:url \
             --alias:firebase/app="$PWD/tools/stub_fb_sdk.js" --alias:firebase/database="$PWD/tools/stub_fb_sdk.js" --alias:firebase/storage="$PWD/tools/stub_fb_sdk.js" \
             --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --outfile="$SMOKE_WF"; then
          node tools/smoke_workchoice.cjs "$SMOKE_WC" "$SMOKE_WF" || { echo "✗ 작업자/조회만 선택 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_WC" "$SMOKE_WF"; exit 1; }
          rm -f "$SMOKE_WC" "$SMOKE_WF"
        else
          echo "✗ 조회만 문지기(firebase 실소스) 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_WC" "$SMOKE_WF"; exit 1
        fi
      else
        cp "$SMOKE_WC.fbbak" src/firebase.js; rm -f "$SMOKE_WC.fbbak"
        echo "✗ 작업자/조회만 선택 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_WC" "$SMOKE_WF"; exit 1
      fi
    else
      cp "$SMOKE_LB.fbbak" src/firebase.js; rm -f "$SMOKE_LB.fbbak"
      echo "✗ 실시간 작업 보드 카드 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_LB"; exit 1
    fi
    #  2.77: **밀린 버그 셋** — X-RAY MRN 입력 · 복구 코드 안내 · 컨 상세 두 값.
    SMOKE_PD="tools/_smokepd_tmp.cjs"
    npx esbuild src/adminGuard.js --bundle --platform=node --format=cjs --outfile="$SMOKE_PD" --log-level=error \
      && node tools/smoke_pending.cjs "$SMOKE_PD" "$(pwd)" \
      || { rm -f "$SMOKE_PD"; echo "✗ 밀린 버그 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_PD"

    #  2.76: **시프팅 판정 — 기본이 리스트다.**
    SMOKE_SF="tools/_smokesf_tmp.cjs"
    npx esbuild src/utils.js --bundle --platform=node --format=cjs --outfile="$SMOKE_SF" --log-level=error \
      && node tools/smoke_shifting.cjs "$SMOKE_SF" "$(pwd)" \
      || { rm -f "$SMOKE_SF"; echo "✗ 시프팅 판정 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_SF"

    #  2.75: **자동 가이드 — 양하 불가(보류)·해제·되묻기·트윈 싱글 전환.**
    SMOKE_GG="tools/_smokegg_tmp.cjs"; SMOKE_GC="tools/_smokegc_tmp.cjs"
    npx esbuild src/guidedQueue.js --bundle --platform=node --format=cjs --outfile="$SMOKE_GG" --log-level=error \
      && npx esbuild src/chiefAnswers.js --bundle --platform=node --format=cjs --outfile="$SMOKE_GC" --log-level=error \
      && node tools/smoke_guided.cjs "$SMOKE_GG" "$SMOKE_GC" "$(pwd)" \
      || { rm -f "$SMOKE_GG" "$SMOKE_GC"; echo "✗ 자동 가이드 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_GG" "$SMOKE_GC"

    #  2.73: **시작 시각 알림** — 말로 알린 작업 시작을 알아듣고 그 시각부터 계산하는가.
    SMOKE_SU="tools/_smokesu_tmp.cjs"; SMOKE_SN="tools/_smokesn_tmp.cjs"; SMOKE_SC="tools/_smokesc_tmp.cjs"
    npx esbuild src/utils.js --bundle --platform=node --format=cjs --outfile="$SMOKE_SU" --log-level=error \
      && npx esbuild src/nlSearch.js --bundle --platform=node --format=cjs --outfile="$SMOKE_SN" --log-level=error \
      && npx esbuild src/chiefAnswers.js --bundle --platform=node --format=cjs --outfile="$SMOKE_SC" --log-level=error \
      && node tools/smoke_startset.cjs "$SMOKE_SU" "$SMOKE_SN" "$SMOKE_SC" "$(pwd)" \
      || { rm -f "$SMOKE_SU" "$SMOKE_SN" "$SMOKE_SC"; echo "✗ 시작 시각 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_SU" "$SMOKE_SN" "$SMOKE_SC"

    #  2.71: **MRN** — X-RAY 서류 머리표가 레그(입항 I·출항 E)를 지키는가.
    node tools/smoke_mrn.cjs "$(pwd)" || { echo "✗ MRN 연막검사 실패 — 배포 금지"; exit 1; }

    #  2.68: **항차별 갱 수** — 근무배정으로 정해진 갱 수를 기억하는가.
    SMOKE_G="tools/_smokeg_tmp.cjs"
    npx esbuild src/nlSearch.js --bundle --platform=node --format=cjs --outfile="$SMOKE_G" --log-level=error \
      && npx esbuild src/utils.js --bundle --platform=node --format=cjs --outfile="tools/_smokegu_tmp.cjs" --log-level=error \
      && node tools/smoke_gangfix.cjs "$SMOKE_G" "$(pwd)" "tools/_smokegu_tmp.cjs" || { rm -f "$SMOKE_G" tools/_smokegu_tmp.cjs; echo "✗ 갱 수 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_G" tools/_smokegu_tmp.cjs

    #  2.66: **전량 캔슬** — 배정목록이 0이라고 말하는 쪽을 앱이 세지 않는가.
    SMOKE_U="tools/_smokeu_tmp.cjs"; SMOKE_N="tools/_smoken_tmp.cjs"
    npx esbuild src/utils.js --bundle --platform=node --format=cjs --outfile="$SMOKE_U" --log-level=error \
      && npx esbuild src/nlSearch.js --bundle --platform=node --format=cjs --outfile="$SMOKE_N" --log-level=error \
      && node tools/smoke_cancelled.cjs "$SMOKE_U" "$SMOKE_N" "$(pwd)" || { rm -f "$SMOKE_U" "$SMOKE_N"; echo "✗ 전량 캔슬 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_U" "$SMOKE_N"

    #  2.65: **브리핑 낭독** — 첫 줄만 읽고 끝나던 것 재발 금지(검수사: 한번은 정확히 들어야 합니다).
    SMOKE_BV="tools/_smokebv_tmp.cjs"
    npx esbuild src/nlSearch.js --bundle --platform=node --format=cjs --outfile="$SMOKE_BV" --log-level=error \
      && node tools/smoke_briefvoice.cjs "$SMOKE_BV" "$(pwd)" || { rm -f "$SMOKE_BV"; echo "✗ 브리핑 낭독 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_BV"

    #  2.64: **작업 타임라인** — 축 수식·배선(로그인 PC 하단, 검수사 확정 자리).
    #  ⚠ /tmp 에 두면 external react 를 못 찾는다 — repo 안(node_modules 곁)에 임시로 둔다.
    SMOKE_TL="tools/_smoketl_tmp.cjs"; trap 'rm -f "$SMOKE_TL"; _restore_fb' EXIT   # 3.60-06: 스텁 되돌리기도 같이
    npx esbuild src/components/WorkTimeline.jsx --bundle --platform=node --format=cjs --external:react --loader:.jsx=jsx --jsx=automatic --outfile="$SMOKE_TL" --log-level=error \
      && node tools/smoke_timeline.cjs "$SMOKE_TL" "$(pwd)" || { echo "✗ 타임라인 연막검사 실패 — 배포 금지"; exit 1; }
    #  2.63-02: **PORT-MIS 매칭** — 자매선 앞5자 오매칭·낡은 자료 되살아남 금지.
    SMOKE_PM=$(mktemp /dev/shm/hometmp/_smokepm_XXXXXX.cjs)
    npx esbuild src/portMisMatch.js --bundle --platform=node --format=cjs --outfile="$SMOKE_PM" --log-level=error \
      && node tools/smoke_portmis.cjs "$SMOKE_PM" "$(pwd)" || { echo "✗ PORT-MIS 매칭 연막검사 실패 — 배포 금지"; exit 1; }
    #  2.62: **갱 배분** — 조 단위 «내 작업량»이 실데이터에서 서고 실시간으로 줄어드는가.
    node tools/smoke_gangshift.cjs "$SMOKE_CA" "$(pwd)" "$SMOKE_NS" || { echo "✗ 갱 배분 연막검사 실패 — 배포 금지"; exit 1; }
    #  2.55: **두 숫자** — 대수를 물으면 실제(터미널)와 앱 기록이 둘 다 나오는가.
    #    같은 번들을 쓴다. 가로채지 않는 것까지 잰다(겹을 넓히는 판은 그쪽이 더 위험하다).
    node tools/smoke_bothcounts.cjs "$SMOKE_NS" || { echo "✗ 두 숫자 연막검사 실패 — 배포 금지"; exit 1; }
    #  3.0: 미르 자체 학습 — 같은 번들로 실측 순서(못 알아들음→배움→답함)·일반화·무관 짝 거절·뜻풀이·재귀 가드를 잰다.
    node tools/smoke_mirlearn.cjs "$SMOKE_NS" || { echo "✗ 미르 자체 학습 연막검사 실패 — 배포 금지"; exit 1; }
    #  3.41: **미르 한 벌** — 콘앱 번들 진입점(mirCore.entry → mirAnswer)을 그대로 묶어 실데이터(KBTR 2606E·NSFR 2617N)로
    #    창구 15건(끝네자리+온도·실번호·중량… · 마감텔리·현측·시작시각·엠티실·커트씰…)·끝네자리 문지기·다섯 입구 배선을 잰다.
    SMOKE_MO=$(mktemp /dev/shm/hometmp/_smokemo_XXXXXX.cjs)
    npx esbuild src/mirCore.entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_MO" --loader:.js=jsx --jsx=automatic --log-level=error \
      && node tools/smoke_mirone.cjs "$SMOKE_MO" "$(pwd)" || { rm -f "$SMOKE_MO"; echo "✗ 미르 한 벌 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_MO"
    #  3.42 (판 B): **미르 모델 창구** — 규칙이 약할 때만 모델(번역 → 규칙 재실행 → 자료 답), 숫자 문지기·하루 상한·키 없음 침묵·재호출 없음. 모델·보관소는 fetch 스텁(배선·문지기를 잰다).
    SMOKE_MM=$(mktemp /dev/shm/hometmp/_smokemm_XXXXXX.cjs)
    npx esbuild src/mirCore.entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_MM" --loader:.js=jsx --jsx=automatic --log-level=error \
      && node tools/smoke_mirmodel.cjs "$SMOKE_MM" "$(pwd)" || { rm -f "$SMOKE_MM"; echo "✗ 미르 모델 창구 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_MM"
    #  3.43 (판 C): **공용 AI 키 한 벌** — 제미나이 여섯 창구(검색패널·선박 소개·PDF·사진 리스트·리퍼 사진·PORT-MIS)가 resolveAiKey(공용 → 개인)·aiCall(타임아웃·ai_call_log)로만 도는가. fetch 스텁(키 고르기·타임아웃·기록·배선을 잰다).
    SMOKE_AK=$(mktemp /dev/shm/hometmp/_smokeak_XXXXXX.cjs)
    npx esbuild tools/smoke_aikey_entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_AK" --loader:.js=jsx --jsx=automatic --log-level=error \
      && node tools/smoke_aikey.cjs "$SMOKE_AK" "$(pwd)" || { rm -f "$SMOKE_AK"; echo "✗ 공용 AI 키 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_AK"
    #  5.51: 제미나이도 키 없이 대리 창구로(mir_config.geminiProxy) — 실소스 aiCall 이 창구로 키 머리 없이 · 개인 키는 구글로 바로
    SMOKE_GP=$(mktemp /dev/shm/hometmp/_smokegp_XXXXXX.cjs)
    npx esbuild tools/smoke_gemproxy551_entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_GP" --loader:.js=jsx --jsx=automatic --log-level=error \
      && node tools/smoke_gemproxy551.cjs "$SMOKE_GP" "$(pwd)" || { rm -f "$SMOKE_GP"; echo "✗ 5.51 제미나이 대리 창구 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_GP"
    #  4.63-03: **폰 알림 토큰 자동 갱신** — 켜 둔 기기는 앱이 열릴 때 토큰을 스스로 다시 등록한다(죽은 토큰을 사람이 되살리지 않게)
    SMOKE_PR=$(mktemp /dev/shm/hometmp/_smokepr_XXXXXX.cjs)
    npx esbuild tools/smoke_pushrefresh463_entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_PR" --loader:.js=jsx --jsx=automatic --log-level=error \
      && node tools/smoke_pushrefresh463.cjs "$SMOKE_PR" "$(pwd)" || { rm -f "$SMOKE_PR"; echo "✗ 폰 알림 토큰 갱신 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_PR"
    node tools/smoke_pushrevive.cjs "$(pwd)" || { echo "✗ 폰 알림 스스로 되살리기 연막검사 실패 — 배포 금지"; exit 1; }   # 죽은 등록이 명단에서 지워졌거나 7일 갱신이 거절되면 새 번호로 · 껐다 켜도 새 번호 · 칸이 실제 상태 · 6시간 한 번 · 실패 갈래(진짜 메시징 SDK 를 가짜 서버 위에서)
    #  4.63-04: **내 호기 작업 중단** — 다른 호기 터미널 실적이 내 중단을 재개로 지우지 않는다(해치커버 물음을 쉰다)
    SMOKE_OP=$(mktemp /dev/shm/hometmp/_smokeop_XXXXXX.cjs)
    npx esbuild tools/smoke_ownpause464_entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_OP" --loader:.js=jsx --jsx=automatic --log-level=error \
      && node tools/smoke_ownpause464.cjs "$SMOKE_OP" "$(pwd)" || { rm -f "$SMOKE_OP"; echo "✗ 내 호기 작업 중단 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_OP"
    #  4.69: **접속 기록** — 막힌 이름의 접속시도·콘앱 기기 수 요약, 소유자·클로드 제외, 소유자만 읽기·관리앱 접이·콘앱 하루 한 번
    SMOKE_AX=$(mktemp /dev/shm/hometmp/_smokeax_XXXXXX.cjs)
    npx esbuild tools/smoke_access469_entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_AX" --loader:.js=jsx --jsx=automatic --log-level=error \
      && node tools/smoke_access469.cjs "$SMOKE_AX" "$(pwd)" || { rm -f "$SMOKE_AX"; echo "✗ 접속 기록 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_mfnmgn54301.cjs "$(pwd)" || { echo "✗ 5.43-01 터미널 MFN·맞바꿈 의심(MGN 후보) 연막검사 실패 — 배포 금지"; exit 1; }   # 5.43-01: 실자료 고정본 MCSN 647N — 추가분 → MFN · 터미널 계획 자리 · 베이 44 카드 35/35 · 자료 점검 · 수석 상황판 알림 · 시프팅·세관 없는 배·누락 표식 종전 그대로 · 다른 배 셋 전후 같음
    node tools/smoke_usereq542.cjs "$(pwd)" || { echo "✗ 5.42 사용 요청 연막검사 실패 — 배포 금지"; exit 1; }   # 5.42: 실자료 고정본 — 막힌 화면 요청서 → 관리앱 «출입» 승인·거부·다시 막기·급할 때 직접 열기 · 콘앱 문지기 같은 글·판정 · 탭 넷 · 헤더 👑 숫자(실소스 + 메모리 DB · jsdom)
    node tools/smoke_wrongnum.cjs "$(pwd)" || { echo "✗ 틀린 숫자 연막검사 실패 — 배포 금지"; exit 1; }   # 2026-12-25: 호기 줄 말·수 · AI 만료 · 연 화면 수 · 자료 센터 차례 · «선박들» · 요청 실패 글 · 검수원 활동(보관한 배) · 못 읽음(연락처·담당자·속도) · 실패 갈래(가짜 Firebase · jsdom)
    node tools/smoke_craneend57302.cjs "$(pwd)" || { echo "✗ 호기별 끝난 모드 연막검사 실패 — 배포 금지"; exit 1; }   # 2026-12-25 총괄 지시 #15: 한 호기 완료 보고가 다른 호기 폰을 끝난 모드로 만들지 않는다 — 판정 utils.craneModeDoneOf · 자동 가이드 해치 물음(jsdom) · OBWH 2819E·2817E·MCAP 649N·ATPR 2657W·XTPG 545W
    node tools/smoke_owner543.cjs "$(pwd)" || { echo "✗ 5.43 관리앱 2차 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_usereq544.cjs "$(pwd)" || { echo "✗ 5.44 사용 요청 결과 알림·요청 기록·약속 위반으로 다시 막기 연막검사 실패 — 배포 금지"; exit 1; }   # 5.44: 가짜 Notification·FCM 으로 허락·막음·미지원 세 갈래 · 승인·거부 저장 모양 · 보관 기록 · 처리한 요청 판 · 약속 위반 안내(검수앱·콘앱) · 5.43 다음 판 후보 다섯(jsdom · 메모리 DB)   # 5.43: 실자료 고정본(12-07 00:16) — 출입 두 쪽(검수앱 사람·콘앱 기기 칩·판·급할 때) · 퇴사자 판 · 활동 세 칸 · 비용 카드 · 기타 타일 여섯 · 5.42 결함 일곱 · 정답은 원자료에서 따로 센다(jsdom · 메모리 DB)
    node tools/smoke_reqpush57003.cjs "$(pwd)" || { echo "✗ 5.70-03 출입 결과 알림 연막검사 실패 — 배포 금지"; exit 1; }   # 5.70-03: 잠근 판 요청서(db_req)를 먼저 보내고 tok 을 뒤에 붙인다 — 가짜 RTDB·Notification·FCM 으로 허락·거부·무응답·옛 규칙·저절로 보낸 요청·콘앱
    node tools/smoke_ownerover555.cjs "$(pwd)" || { echo "✗ 5.55 관리앱 덮어 띄우기 연막검사 실패 — 배포 금지"; exit 1; }   # 5.55: 실소스 작업 틀·관리앱을 메모리 DB 에 붙여 작업 화면 위 관리앱 — 👑·[✕ 작업으로]·뒤로가기 한 겹씩·두 번 누름·소유자 아닌 사람·인원 관리·AI 검색 키 자리(jsdom)
    node tools/smoke_ownerstaff563.cjs "$(pwd)" || { echo "✗ 5.63 인원 관리 탭 화면 연막검사 실패 — 배포 금지"; exit 1; }   # 5.63: 실소스 관리앱을 메모리 DB 에 붙여 «인원 관리» 탭(팝업 없음 · 두 칸 숫자 · 사람 판 막기/열기/권한 · 요청서 먼저 · 퇴사 처리 · 인원 추가) · 퇴사자는 «기타»에만(jsdom)
    node tools/smoke_mgnpick545.cjs "$(pwd)" || { echo "✗ 5.45 수석 상황판 MGN 확정·맞교환 확정 연막검사 실패 — 배포 금지"; exit 1; }   # 5.45: 실자료 고정본 MCSN 647N 1040·1640 — 단추 전 395/남음 1 → MGN 확정·맞교환 확정 394/0 · 세관 MANIFESTED 393 · DISCHARGED 394 · OVER 2 · SHORT 1 · 풀기 = 단추 전 · 쓰기 문지기(권한·보관소 배·목록 밖·완료 컨·동시 누름·되읽기·시간 초과) · 알림 렌더
    node tools/smoke_dbpass556.cjs "$(pwd)" || { echo "✗ 5.56 DB 출입증 1단계 연막검사 실패 — 배포 금지"; exit 1; }   # 5.56: 창구 admit.js(가짜 RTDB REST · ETag 412 · 토큰 RS256) · dbPass.js · 콘앱 문지기 jsdom · 연결 구조
    node tools/smoke_admit_gate.cjs "$(pwd)" || { echo "✗ 창구 2.0 승인 판정 연막검사 실패 — 배포 금지"; exit 1; }   # 창구 admit.js 가 지금 상태를 보고 처리하는가(가짜 RTDB REST · ETag 412 · 크로뮴)
    node tools/smoke_admit_term.cjs "$(pwd)" || { echo "✗ 창구 2.3 콘앱 사용 기간 연막검사 실패 — 배포 금지"; exit 1; }   # 창구 2.3: 모드 셋 · 기간 제한 없이 · 닫히는 때 바꾸기 · 폰의 부탁(ask) · 번호가 새지 않는가 · 앞 판과 견줌
    TZ=Asia/Seoul node tools/smoke_conemsg.cjs "$(pwd)" || { echo "✗ 콘앱 메시지 창구·관리앱 연막검사 실패 — 배포 금지"; exit 1; }   # 창구 2.4: op msg · ask note · 관리앱 «출입» 두 화면의 메시지 칸
    TZ=Asia/Seoul node tools/smoke_gate571.cjs "$(pwd)" || { echo "✗ 관리앱 출입 새 장 판정 연막검사 실패 — 배포 금지"; exit 1; }   # 5.71: 창구 목록 → 화면 판정(ownerGate.js) · 못 읽음에 0·«없음» 안 씀
    TZ=Asia/Seoul node tools/smoke_gateboard571.cjs "$(pwd)" || { echo "✗ 관리앱 출입 새 장 화면 연막검사 실패 — 배포 금지"; exit 1; }   # 5.71: 실소스 화면(jsdom) + 진짜 admit.js + 메모리 DB — 열기·거부·두 번 눌러 막기·409·늦은 목록·QR·끝난 기록·👑·스위치 꺼짐이면 옛 화면 그대로
    TZ=Asia/Seoul node tools/smoke_gateact57502.cjs "$(pwd)" || { echo "✗ 관리앱 출입·활동 맞춤 연막검사 실패 — 배포 금지"; exit 1; }   # 2026-12-25 총괄 지시 #16~#18: 칩에 사람의 마지막 사용 · 공용 PC로 쓴 사람 · 활동 못 읽음
    TZ=Asia/Seoul node tools/smoke_gatelogin58504.cjs "$(pwd)" || { echo "✗ 관리앱 출입 로그인 안 함 연막검사 실패 — 배포 금지"; exit 1; }   # 5.85-04: 앱만 열고 이름을 안 고른 폰 — 조건을 하나씩 깨 본다 · 두 제목의 색 풀이
    TZ=Asia/Seoul node tools/smoke_conetermgate.cjs "$(pwd)" || { echo "✗ 관리앱 콘앱 사용 기간 화면 연막검사 실패 — 배포 금지"; exit 1; }   # 콘앱 사용 기간: 새 장과 지금 화면 + 진짜 admit.js + 메모리 DB — 모드 셋 고르기·기간 제한 없음·연장과 신청·두 번 누르기·409·답 잃음·옛 창구·번호가 새지 않는가
    node tools/smoke_owner557.cjs "$(pwd)" || { echo "✗ 5.57 관리앱 독립(주인 일은 검수사 구글 계정) 연막검사 실패 — 배포 금지"; exit 1; }   # 5.57: 창구 admit·guard 구글 ID 토큰 확인(위조·다른 계정·만료·aud·iss·email_verified·비밀번호 표·관리자·클로드 거절) · 낮은 틈 넷 · googleOwnerCore 팝업·redirect·실패 글 · 연결 구조
    node tools/smoke_uidkeep55801.cjs "$(pwd)" || { echo "✗ 5.58-01 출입 번호 유지 연막검사 실패 — 배포 금지"; exit 1; }   # 5.58-01: 실제 firebase/auth + 가짜 네트워크(크로뮴) — 계정 확인 503·429·IndexedDB 비움에 같은 uid · 죽은 열쇠만 새 uid · 구글에서 나가기 뒤 안 되살아남 · 두 탭 · 까닭 한 줄
    node tools/smoke_somikey.cjs "$(pwd)" || { echo "✗ 폰 솜이 열쇠 바꿔 끼우기 연막검사 실패 — 배포 금지"; exit 1; }   # 열린 화면에 새 #k= 주소 · 저장소를 못 쓰는 기기(크로뮴 · 가짜 답)
    node tools/smoke_sharedpc55802.cjs "$(pwd)" || { echo "✗ 5.58-02 회사 공용 PC 연막검사 실패 — 배포 금지"; exit 1; }   # 5.58-02: 실소스 앱 + 실제 창구 admit.js(가짜 DB · 크로뮴) — 공용 신청·승인·묶음 · 비밀번호 매번 · 신뢰 기기 없음 · 닫으면 로그아웃·새로 고침 유지 · 개인 기기 앞 판 그대로
    node tools/smoke_coneallow538.cjs "$(pwd)" || { echo "✗ 5.38 콘앱 허가 기기 연막검사 실패 — 배포 금지"; exit 1; }   # 5.38: 콘앱 문지기(jsdom)·QR 주소 ↔ 관리앱 해석·소유자만 쓰기
    node tools/smoke_food539.cjs "$(pwd)" || { echo "✗ 5.40 맛집 수첩 한눈에 보기 연막검사 실패 — 배포 금지"; exit 1; }   # 5.40: 영업 상태·지역 묶음·대표 메뉴(고정본 50곳) · FoodPage jsdom 렌더(접힌 카드에 확인 기록 없음) — 번들 실패도 실패다(건너뜀 없음)
    node tools/smoke_food541.cjs "$(pwd)" || { echo "✗ 5.41 맛집 수첩 수정 연막검사 실패 — 배포 금지"; exit 1; }   # 5.41: 수정 창(입력 꼴·값 숫자·이름 없는 줄 버림·영업시간 미리보기 = foodOpenState) · fbEditFoodSpot 을 메모리 DB 에 붙여 바뀐 칸만 update · FoodPage jsdom 에서 [✏ 수정] 눌러 저장 · 고치지 않은 49곳 화면 불변
    rm -f "$SMOKE_AX"
    #  5.09: **앱이 스스로 완료 저장** — 수석 없으면 끝난 즉시·접속 수석은 마지막 조작 30분·RZOR 가드·소유자는 수석 아님·[수석] 알림 대상·보관소 이동(실소스 번들+메모리 스텁)
    SMOKE_AC=$(mktemp /dev/shm/hometmp/_smokeac_XXXXXX.cjs)
    npx esbuild tools/smoke_autoclose509_entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_AC" --loader:.js=jsx --jsx=automatic --log-level=error \
        --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js --alias:pdfjs-dist/build/pdf="$(pwd)/tools/stub_pdfjs.js" \
      && node tools/smoke_autoclose509.cjs "$SMOKE_AC" || { rm -f "$SMOKE_AC"; echo "✗ 5.09(자동 완료 저장) 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_AC"
    #  5.21: **여객선 작업보고** — 같은 시각 다른 호기 위치 추적(craneTrack) · 마감 5분 전 창(ferryShiftDue) · 수정 보고 얹기(applyShiftEdit · 합계 자동)
    SMOKE_GT=$(mktemp /dev/shm/hometmp/_smokegt_XXXXXX.cjs)
    npx esbuild tools/smoke_gangtrack521_entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_GT" --loader:.js=jsx --jsx=automatic --log-level=error \
        --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js --alias:pdfjs-dist/build/pdf="$(pwd)/tools/stub_pdfjs.js" \
      && node tools/smoke_gangtrack521.cjs "$SMOKE_GT" || { rm -f "$SMOKE_GT"; echo "✗ 5.21(여객선 작업보고 추적·수정 보고) 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_GT"
    #  4.76: 미르 끝나는 시각 = 지금 일하는 호기 수 × 최근 120 실작업분 갱당 속도(KKLC 2610N 재현) · 호기 이동 말(철수·이동·복귀) · 해치 닫는 장수 = 연 합
    SMOKE_MV=$(mktemp /dev/shm/hometmp/_smokemv_XXXXXX.cjs)
    npx esbuild tools/smoke_move476_entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_MV" --loader:.js=jsx --jsx=automatic --log-level=error \
      && node tools/smoke_move476.cjs "$SMOKE_MV" "$(pwd)" || { rm -f "$SMOKE_MV"; echo "✗ 4.76(최근 속도·호기 이동·닫는 장수) 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_MV"
    #  4.80: 검수 리스트 별첨 리퍼 구역 — 베이 순서·셋팅온도 옆 실제 온도 빈칸·그 밖의 특수화물은 아래 따로·리퍼 없으면 종전 그대로(실소스 inspectionList·reeferList 번들)
    SMOKE_RF=$(mktemp /dev/shm/hometmp/_smokerf_XXXXXX.cjs)
    npx esbuild tools/smoke_fix480_reefer_entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_RF" --loader:.js=jsx --jsx=automatic --log-level=error \
      && node tools/smoke_fix480_reefer.cjs "$SMOKE_RF" "$(pwd)" || { rm -f "$SMOKE_RF"; echo "✗ 4.80(별첨 리퍼 구역·실제 온도 빈칸) 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_RF"
    #  4.80: 베이모드 양하(KKLC 2610N 마지막 데크 B37·B38·B39 실자료 — 선택→카드(단일/트윈)→일괄·싱글 변환→앞/뒤 베이부터→해제 복귀→조회만 차단) · 핀치 안정화(공용 훅·적용 화면 배선·실제 touch 이벤트)
    node tools/smoke_fix480_baymode.cjs "$(pwd)" || { echo "✗ 4.80(베이모드 양하) 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_baycenter.cjs "$(pwd)" || { echo "✗ 작업 화면 베이 칸 쏠림 연막검사 실패 — 배포 금지"; exit 1; }   # 검수사 2026-12-31 «베이 화면이 우측으로 쏠림»
    #  4.81-01: 일반 자동 가이드 홀드 단추도 베이모드와 같은 해치 규칙(bayModeDeckGateOf 한 벌) — OBWH 보드 실측 10·11번 베이(이웃 장 데크 16) 양하 잠금·자기 장 잠금·데크 다 내린 뒤 열림·선적 미적용
    #  4.82: 시프팅 수동 표기(voyages/{항차}/shiftManual) — 실 OBWH 2787E SPSU6017307 보관본 위에 표기를 더해 지도·시프팅 분리·평택 양하 254→253·진행 불변·진단/ediGap 소거·선적 EDI 도착 전후 L0~L3·덮지 않음·콘앱 같은 답·문지기/memo 배선
    #  4.83: 선적 화면 «＋ 시프팅 추가»(ShiftAddBox)·시프팅 후보 안내(shiftCandidatesOf) — 실 OBWH 2787E 보관본 위 후보 1대(SPSU6017307)·표기하면 0대·리스트 없으면 0대·상자 재료·소스 배선
    #  4.84: 호기 보정(craneRelabelOf) — 실 OBWH 2787E 보관본(2788W 선적) 위 박진우 31건→2호기·김성일 공유 베이 5건·이형출 28건 입력 유지·호기 줄 relab
    node tools/smoke_crane484.cjs "$(pwd)" || { echo "✗ 4.84(호기 보정) 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_crane485.cjs "$(pwd)" || { echo "✗ 4.85(교대 처리) 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_insp485.cjs "$(pwd)" || { echo "✗ 4.85(검수 리스트 20-40-45 순서) 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_insp48501.cjs "$(pwd)" || { echo "✗ 4.85-01(검수 리스트 규격불일치) 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_insp486.cjs "$(pwd)" || { echo "✗ 4.86(검수 리스트 다섯 단계) 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_insp48601.cjs "$(pwd)" || { echo "✗ 4.86-01(검수 리스트 위험물 특수 묶음 제외) 연막검사 실패 — 배포 금지"; exit 1; }
    #  4.86-02: 정밀 검토 일괄 수리 — 완료 기록 보호·교대·해치 한 칸·약한 신호(8초) / 규격·부두·선박 목록 한 벌 / 미르 날짜 키·별칭 거름
    node tools/smoke_insp487.cjs "$(pwd)" || { echo "✗ 4.87(검수 리스트 선사별·쪽수·실번호 폭·알파벳 빠진 실) 연막검사 실패 — 배포 금지"; exit 1; }
        node tools/smoke_fix48602.cjs "$(pwd)" || { echo "✗ 4.86-02(완료 기록 보호) 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_onebook487.cjs "$(pwd)" || { echo "✗ 4.86-02(판정 한 벌) 연막검사 실패 — 배포 금지"; exit 1; }
    #  4.88: 판정 한 벌 — 베이사전 이름 짐작 문지기·규격 길이·KST 날짜·업로드 충돌 실번호·수집기 평택 판정·X-RAY 실 점검(실 RTDB·보관 X-RAY 실 픽스처)
    node tools/smoke_onebook488.cjs "$(pwd)" || { echo "✗ 4.88(판정 한 벌) 연막검사 실패 — 배포 금지"; exit 1; }
    TZ=America/Los_Angeles node tools/smoke_mirfix487.cjs "$(pwd)" || { echo "✗ 4.86-02(미르 날짜 키·별칭 거름) 연막검사 실패 — 배포 금지"; exit 1; }
    #  4.87-02: 미르 실번호 점검 후속 물음 — 실 TMPZ 2038E 기록으로 «형식이 다른 17개 보여줘» 가 점검 답을 되풀이하지 않고 17대를 한 대씩 적는지
    #  4.87-03: 미르 문제 알림 뒤 «해결 방법»·«해결됐나» — 실 TMPZ 2038E 기록(17대)으로 처음→지금 견줌
    node tools/smoke_sealresult48703.cjs "$(pwd)" || { echo "✗ 4.87-03(미르 해결 방법·해결 결과) 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_sealfollow48702.cjs "$(pwd)" || { echo "✗ 4.87-02(미르 실번호 점검 후속 물음) 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_shiftadd483.cjs "$(pwd)" || { echo "✗ 4.83(선적 화면 시프팅 추가) 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_shiftmanual482.cjs "$(pwd)" || { echo "✗ 4.82(시프팅 수동 표기) 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_underheld4821.cjs "$(pwd)" || { echo "✗ 4.82-01(보류 아래 컨) 연막검사 실패 — 배포 금지"; exit 1; }
    #  4.87-09: «스테이지»=«플랜» — 스테이지·스토우플랜을 플랜 명령으로 읽는지
    node tools/smoke_stage48709.cjs "$(pwd)" || { echo "✗ 4.87-09(스테이지=플랜) 연막검사 실패 — 배포 금지"; exit 1; }
    #  4.88-01: 카고플랜 → 카스피 용어 — 출력 머리·단추 글자·미르 옛 말·새 말 알아듣기·콘앱 같은 답·보이는 «카고플랜» 0
    node tools/smoke_caspterm48801.cjs "$(pwd)" || { echo "✗ 4.88-01(카스피 용어) 연막검사 실패 — 배포 금지"; exit 1; }
    #  5.23-01: 베이플랜 완료 칸이 선적 목적지 엷은 바탕과 갈리는지(명도 차) — 검수사 2026-11-24 «기본색과 선적완료색이 비슷하여»
    node tools/smoke_donecolor52301.cjs "$(pwd)" || { echo "✗ 5.23-01(완료 칸 색) 연막검사 실패 — 배포 금지"; exit 1; }
    #  4.87-08: «미르야?» 물음표 호출 — 인사로 받는지
    node tools/smoke_mirhello48708.cjs "$(pwd)" || { echo "✗ 4.87-08(미르 물음표 호출) 연막검사 실패 — 배포 금지"; exit 1; }
    #  4.87-05: 선적 엠티 가상 자리 트윈 — 실 ATPR 2651W 9·11번 베이 자료로 짝 없는 엠티끼리 묶이는지
    node tools/smoke_twinvirtual48705.cjs "$(pwd)" || { echo "✗ 4.87-05(가상 자리 트윈) 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_boot4822.cjs "$(pwd)" || { echo "✗ 4.82-02(부팅 대책) 연막검사 실패 — 배포 금지"; exit 1; }
    #  4.87-10: 업데이트 미리받기(sw 설치)·청크 고정(vendor·baydict·PDF 동적)·토스트 위로·아이폰 안전 영역·베이 안내 띠 자리·공지 띠 높이(--bc-h)
    node tools/smoke_tidy48710.cjs "$(pwd)" || { echo "✗ 4.87-10(미리받기·청크 고정·화면 가림) 연막검사 실패 — 배포 금지"; exit 1; }
    #  4.89: 미르 얼굴은 머리띠·작업 틀 윗줄에(떠 있는 얼굴 없음) · 시트 바깥 닫힘 · 화면별 지연 조각 · sw 미리받기 목록
    mkdir -p /dev/shm/hometmp
    SMOKE_MH=$(mktemp /dev/shm/hometmp/_smokemh_XXXXXX.js)
    cp src/firebase.js "$SMOKE_MH.fbbak" && cp tools/fb_stub_search.js src/firebase.js
    if npx esbuild tools/smoke_mirhdr489.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
         --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' \
         --external:fs --external:path --external:url \
         --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --outfile="$SMOKE_MH"; then
      cp "$SMOKE_MH.fbbak" src/firebase.js && rm -f "$SMOKE_MH.fbbak"
      node tools/smoke_mirhdr489.cjs "$(pwd)" "$SMOKE_MH" || { echo "✗ 4.89(미르 머리띠·지연 조각) 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_MH"; exit 1; }
      rm -f "$SMOKE_MH"
    else
      cp "$SMOKE_MH.fbbak" src/firebase.js; rm -f "$SMOKE_MH.fbbak"
      echo "✗ 4.89 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_MH"; exit 1
    fi
    #  4.89: 말로 고른 양하/선적 플랜(4.88-01 라이브 확인 PCSZ 2634E) — 항차 화면 실소스(메모리 DB)에 검색줄로 치고 Enter · 출력 머리 선박명
    SMOKE_PM=$(mktemp /dev/shm/hometmp/_smokepm_XXXXXX.js)
    if npx esbuild tools/smoke_planmode489.jsx --bundle --loader:.jsx=jsx --loader:.js=jsx --loader:.png=dataurl --loader:.jpg=dataurl --loader:.webp=dataurl --loader:.json=json --jsx=automatic \
         --external:fs --external:path --external:url \
         --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
         --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_PM"; then
      node tools/smoke_planmode489.cjs "$(pwd)" "$SMOKE_PM" || { echo "✗ 4.89(양하/선적 플랜 · 출력 머리 선박명) 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_PM"; exit 1; }
      rm -f "$SMOKE_PM"
    else
      echo "✗ 4.89 양하/선적 플랜 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_PM"; exit 1
    fi
    node tools/smoke_hold481.cjs "$(pwd)" || { echo "✗ 4.81-01(일반 자동 가이드 홀드 해치 규칙) 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_fix480_pinch.cjs "$(pwd)" || { echo "✗ 4.80(핀치 안정화) 연막검사 실패 — 배포 금지"; exit 1; }
    #  4.79: 주간조/야간조 선택 · 근무시간 밖 조회만 · 연태 OBWH·일조 RZOR 예외 · 관리자 예외 · 옛 로그인 한 번 묻기 · 같은 호기 주간·야간 각 1인(실소스 번들 — firebase 만 메모리 스텁)
    SMOKE_F9=$(mktemp /dev/shm/hometmp/_smokef9_XXXXXX.cjs)
    if npx esbuild tools/smoke_fix479_entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_F9" --loader:.js=jsx --jsx=automatic --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js --log-level=error; then
      node tools/smoke_fix479.cjs "$SMOKE_F9" "$(pwd)" || { rm -f "$SMOKE_F9"; echo "✗ 4.79(주간조·야간조 선택·근무시간 밖 조회만·호기 보유 키) 연막검사 실패 — 배포 금지"; exit 1; }
      rm -f "$SMOKE_F9"
    else
      echo "✗ 4.79 연막검사 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_F9"; exit 1
    fi
    #  4.78: 갈림 칩 «트윈부터/싱글부터»(TW·SG) 판정·물리 종속(KKLC 2610N 마지막 데크 실자료) · 보류 기록 보관(hold_event — 실소스 firebase.js 메모리 RTDB) · 소비처가 hold_event 를 비켜 감 · 미르 배 코드는 대문자만
    SMOKE_F8=$(mktemp /dev/shm/hometmp/_smokef8_XXXXXX.cjs)
    SMOKE_F8B=$(mktemp /dev/shm/hometmp/_smokef8b_XXXXXX.cjs)
    if npx esbuild tools/smoke_fix478_entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_F8" --loader:.js=jsx --jsx=automatic --log-level=error \
       && npx esbuild src/firebase.js --bundle --platform=node --format=cjs --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js --outfile="$SMOKE_F8B" --log-level=error; then
      node tools/smoke_fix478.cjs "$SMOKE_F8" "$(pwd)" "$SMOKE_F8B" || { rm -f "$SMOKE_F8" "$SMOKE_F8B"; echo "✗ 4.78(트윈부터·싱글부터·보류 기록·배 코드 대문자) 연막검사 실패 — 배포 금지"; exit 1; }
      rm -f "$SMOKE_F8" "$SMOKE_F8B"
    else
      echo "✗ 4.78 연막검사 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_F8" "$SMOKE_F8B"; exit 1
    fi
    #  4.78: 갈림 줄에 «트윈부터 N · 싱글부터 N» 이 실제로 그려지고 누르면 보라색·첫 카드가 바뀌는가 — 실소스 VoyagePage → GuidedWorkPanel 을 jsdom 으로 그린다
    node tools/smoke_fix478_ui.cjs "$(pwd)" || { echo "✗ 4.78 화면(트윈부터·싱글부터 칩) 연막검사 실패 — 배포 금지"; exit 1; }
    #  4.77: 호기 이동 단추 보고 · 동방 3호기 실 LOLO 몫(RZOR R123E 36대) · 철수 호기 상황판 · 해치 열림닫힘 화물 추정
    SMOKE_CR=$(mktemp /dev/shm/hometmp/_smokecr_XXXXXX.cjs)
    npx esbuild tools/smoke_crane477_entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_CR" --loader:.js=jsx --jsx=automatic --log-level=error \
      && node tools/smoke_crane477.cjs "$SMOKE_CR" "$(pwd)" || { rm -f "$SMOKE_CR"; echo "✗ 4.77(호기 이동·3호기 LOLO·해치 추정) 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_CR"
    #  4.77-01: 미르 말투 «쌓여요» · 배 코드가 든 설명형 질문(DJCT·MCSC 장비 번호가 뭐야)이 생활회화로 안 샘 · 속도·갱 수 한 함수(paceNowOf)·같은 분 같은 수(KKLC 2610N)
    SMOKE_FX=$(mktemp /dev/shm/hometmp/_smokefx_XXXXXX.cjs)
    npx esbuild tools/smoke_fix47701_entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_FX" --loader:.js=jsx --jsx=automatic --log-level=error \
      && node tools/smoke_fix47701.cjs "$SMOKE_FX" "$(pwd)" || { rm -f "$SMOKE_FX"; echo "✗ 4.77-01(말투·배 코드·속도 한 벌) 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_FX"
    #  4.77-01: 작업 보고 첫 화면 «호기 이동» 단추가 실제로 그려지는가 · 수석 상황판 램프(105) 줄과 QC103 36대(RZOR R123E) — 실소스를 jsdom 으로 그린다
    SMOKE_FU=$(mktemp /dev/shm/hometmp/_smokefu_XXXXXX.js)
    if npx esbuild tools/smoke_fix47701_ui.jsx --bundle --loader:.jsx=jsx --loader:.png=dataurl --loader:.json=json --jsx=automatic \
         --alias:firebase/app=./tools/stub_fbdb_mem.js --alias:firebase/database=./tools/stub_fbdb_mem.js --alias:firebase/storage=./tools/stub_fbdb_mem.js \
         --alias:pdfjs-dist/build/pdf="$PWD/tools/stub_pdfjs.js" --platform=browser --format=iife --log-level=error --define:process.env.NODE_ENV='"development"' --outfile="$SMOKE_FU"; then
      node tools/smoke_fix47701_ui.cjs "$SMOKE_FU" || { echo "✗ 4.77-01 화면(호기 이동 단추·램프 줄) 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_FU"; exit 1; }
      rm -f "$SMOKE_FU"
    else
      echo "✗ 4.77-01 화면 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_FU"; exit 1
    fi
    #  4.74: 베이뷰 호기 막기·배 목록 줄 대기 표시
    node tools/smoke_hold474.cjs || { echo "✗ 베이뷰 호기 막기 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_submit475.cjs || { echo "✗ 검수 리스트 제출용 연막검사 실패 — 배포 금지"; exit 1; }
    #  4.73: 대기 작업자 표시
    node tools/smoke_standby473.cjs || { echo "✗ 대기 작업자 표시 연막검사 실패 — 배포 금지"; exit 1; }
    #  5.44-02: 호기를 고르지 않은 수석검수는 «이름 (수석)» 작업 중 — 수석 네 경우·일반·부수석·로그아웃·근무조 끝 · 실자료 DJCF 0154N · 상황판 보드·폰 카드·홈 줄·상세 렌더(jsdom)
    node tools/smoke_chiefwatch54402.cjs "$(pwd)" || { echo "✗ 5.44-02 수석 «(수석)» 표시 연막검사 실패 — 배포 금지"; exit 1; }
    #  4.72: 로그아웃 없이 쥔 호기는 다른 사람이 못 고른다
    node tools/smoke_equiphold472.cjs || { echo "✗ 호기 점유 연막검사 실패 — 배포 금지"; exit 1; }
    NODE_PATH="$PWD/node_modules" node tools/smoke_crewpool516.cjs || { echo "✗ 호기 공동 담당 연막검사 실패 — 배포 금지"; exit 1; }   # 5.16
    TZ=Asia/Seoul NODE_PATH="$PWD/node_modules" node tools/smoke_crewtimed522.cjs "$(pwd)" || { echo "✗ 5.22 시각이 붙은 교대 연막검사 실패 — 배포 금지"; exit 1; }
    NODE_PATH="$PWD/node_modules" node tools/smoke_ownerlogin52202.cjs "$(pwd)" || { echo "✗ 5.22-02 로그인 화면 검수사 이름 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_baymodemove517.cjs || { echo "✗ 베이모드 장 옮기기 연막검사 실패 — 배포 금지"; exit 1; }   # 5.17
    node tools/smoke_depart5171.cjs || { echo "✗ 출항 시각 한 벌 연막검사 실패 — 배포 금지"; exit 1; }   # 5.17-01
    node tools/smoke_preplan518.cjs || { echo "✗ 확정전 플랜 연막검사 실패 — 배포 금지"; exit 1; }   # 5.18
    node tools/smoke_livehold5236.cjs || { echo "✗ 5.23-06 터미널 반영 보류 연막검사 실패 — 배포 금지"; exit 1; }   # 5.23-06
    node tools/smoke_mfn519.cjs "$PWD" || { echo "✗ MFN(터미널 계획=EDI) · 검수리스트 MFN 뒤 · 선내위치 연막검사 실패 — 배포 금지"; exit 1; }   # 5.19
    node tools/smoke_adminwork520.cjs "$PWD" || { echo "✗ 관리자 작업 선박 연막검사 실패 — 배포 금지"; exit 1; }   # 5.20
    #  로그인 화면 «하던 배로» — 조가 바뀌면 안 뜨고, 관리자는 로그인만으로 작업자가 아니며, 두 기기에서 폰의 호기 칸을 컴이 지우지 않는다
    node tools/smoke_loginback.cjs "$PWD" || { echo "✗ 로그인 화면 이어 열기 연막검사 실패 — 배포 금지"; exit 1; }
    #  27.01.006: 시작·마침 영상 자리 · 로그아웃 순서(지우기 먼저)와 실패 갈래
    node tools/smoke_portshow27006.cjs "$PWD" || { echo "✗ 27.01.006(영상 자리·로그아웃) 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_ownerpick523.cjs || { echo "✗ 검수사 작업자/관리자 선택 연막검사 실패 — 배포 금지"; exit 1; }   # 5.23-02
    #  4.71: 대기자(로그인·지정 호기)가 상황판 호기 칸 이름에서 빠지지 않는다
    node tools/smoke_standby471.cjs || { echo "✗ 대기자 호기 이름 연막검사 실패 — 배포 금지"; exit 1; }
    #  3.43-01: **두 앱 같은 답** — 검수앱(항차 열린 떠 있는 미르)·콘앱(cone.html mirAsk 모양) ctx 로 같은 문장(끝나는 시각·진행·도선·속도·창구) → 같은 답인가. 실데이터 KBTR 2606E + 터미널 실적·배 속도·도선 예보. 콘앱이 재료를 빼먹으면 여기서 갈린다.
    SMOKE_MS=$(mktemp /dev/shm/hometmp/_smokems_XXXXXX.cjs)
    npx esbuild src/mirCore.entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_MS" --loader:.js=jsx --jsx=automatic --log-level=error \
      && node tools/smoke_mirsame.cjs "$SMOKE_MS" "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 두 앱 같은 답 연막검사 실패 — 배포 금지"; exit 1; }
    #  3.74: **미르 본선현황 계산** — «몇 시에 끝나»·«얼마나 남았어»·«작업 속도» 가 PCTC termStat·동방 qcWork 로 나가는지, 없거나 낡으면 종전 계산인지, 두 앱 같은 답인지. 같은 번들.
    node tools/smoke_termeta.cjs "$SMOKE_MS" "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 미르 본선현황 연막검사 실패 — 배포 금지"; exit 1; }
    #  5.49: 미르 «언제 끝나» 무브·야드 — 남은 무브(트윈 뺌)·규칙 갱당 30·야드 한 줄. 실자료 PCSZ 2637E. 같은 번들.
    node tools/smoke_etamoves549.cjs "$SMOKE_MS" "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 미르 무브 끝나는 시각 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_etamoves54903.cjs "$SMOKE_MS" "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 5.49-03 트윈 쌍은 남은 대수 안에서만 연막검사 실패 — 배포 금지"; exit 1; }   # 5.49-03: 14:22 PCSZ 실자료 — 173대에 «1무브» 막음
    #  3.68: **미르 대화**([mirThread]) — 답 뒤 한 마디·«응/두 번째/아니 ○○/그거»·끝맺음·확인 질문·3분 창·같은 접수 재풀이·칩 전수·다섯 창구 배선. 같은 번들(mirCore.entry).
    node tools/smoke_mirthread.cjs "$SMOKE_MS" "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 미르 대화 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_mirshippick.cjs "$SMOKE_MS" "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 미르 배 고르기 연막검사 실패 — 배포 금지"; exit 1; }
    #  5.27: **미르 질문 300** — 현장 문답 원장·여러 갈래 묶음 대수(따로·나눠·별로·합쳐)·컨 한 대 속성·두 앱 같은 답. 실자료 TMPZ 2041E.
    node tools/smoke_field526.cjs "$SMOKE_MS" "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 미르 질문 300 연막검사 실패 — 배포 금지"; exit 1; }   # 5.27
    node tools/smoke_sugg528.cjs "$SMOKE_MS" "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 미르 건의 1차 연막검사 실패 — 배포 금지"; exit 1; }   # 5.28
    #  5.28-05: 클로드2 실앱 시험 320문 오답 — 사전 학습(조건 잃는 짝·토씨 잘림·테스터) · 맞는 답 되묻기 · 중단 오인 · 없는 베이·번호 · 콘 셈 · 다음 기항. mir.js 직접 번들도 같이.
    SMOKE_MB=$(mktemp /dev/shm/hometmp/_smokemb_XXXXXX.cjs)
    npx esbuild src/mir.js --bundle --platform=node --format=cjs --outfile="$SMOKE_MB" --loader:.js=jsx --jsx=automatic --log-level=error \
      && node tools/smoke_mir52805.cjs "$SMOKE_MS" "$(pwd)" "$SMOKE_MB" || { rm -f "$SMOKE_MS" "$SMOKE_MB"; echo "✗ 미르 5.28-05 오답 수리 연막검사 실패 — 배포 금지"; exit 1; }   # 5.28-05
    rm -f "$SMOKE_MB"
    node tools/smoke_mirbusy438.cjs "$SMOKE_MS" "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 미르 작업 중 사담 미루기 연막검사 실패 — 배포 금지"; exit 1; }   # 4.38
    node tools/smoke_workanalysis438.cjs "$SMOKE_MS" "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 미르 작업 분석 연막검사 실패 — 배포 금지"; exit 1; }   # 4.39-01
    node tools/smoke_dischargeacc456.cjs "$SMOKE_MS" "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 미르 양하 정확도 연막검사 실패 — 배포 금지"; exit 1; }   # 4.56
    node tools/smoke_mir43902.cjs "$SMOKE_MS" "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 미르 4.39-02(예상 실오류·장 바꾸기·집에 몇 시) 연막검사 실패 — 배포 금지"; exit 1; }   # 4.39-02
    node tools/smoke_mir440.cjs "$SMOKE_MS" "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 미르 4.40(베이로 옮기기 [이동]·[취소]) 연막검사 실패 — 배포 금지"; exit 1; }   # 4.40 — 화면은 회귀 기준표 R44
    #  4.81: 미르 «N번 베이 정리해줘» — 실항차 네 척(PCSZ 2630E·2628E·STMJ 2659E·OBWH 2743E)의 그 시각 자료로 장·호기·남은 수·터미널 몫·마지막 시각·선적 추정·두 앱 같은 답·말귀·읽기 전용 소스 검사·해치 커버 열까요 물음 증거. 같은 번들.
    node tools/smoke_gang481.cjs "$SMOKE_MS" "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 미르 4.81(베이 정리 현황) 연막검사 실패 — 배포 금지"; exit 1; }
    #  4.40-01: «몇 시에 끝나» 두 앱 같은 답 — 끝나는 시각을 묻는 말은 via eta 강한 답(모델로 안 감) · 도선 갈래·속도 표가 안 가로챔 · 배 작업 아닌 것은 종전대로. 같은 번들.
    node tools/smoke_eta44001.cjs "$SMOKE_MS" "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 미르 4.40-01(몇 시에 끝나 두 앱 같은 답) 연막검사 실패 — 배포 금지"; exit 1; }
    #  4.42-02: 미르가 화났을 때 배 이름 없이 알린 멈춤(«아무래도 강풍대기 인듯 하네») → 화난 그 배들(pauseTargetsOf) · 강한 답 · 답 뒤 칩 없음 · 기쁨에 배 이름(mirDoneUpWhy). RTDB GET 사본. 같은 번들.
    node tools/smoke_mirpause44202.cjs "$SMOKE_MS" "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 미르 4.42-02(화난 배에 멈춤 알림 · 기쁨에 배 이름) 연막검사 실패 — 배포 금지"; exit 1; }
    #  4.42-03: 동방(PNCT)에서 갱이 다른 배에 가 있어 기다리는 배(DXQD 2641E 16:37 — 양하 끝 · 선적 갱 대기 · 연태 OBWH 2갱 · 연운항 TNJP 1갱)에는 미르가 화내지 않는다. 갱이 오면·남은 일 없으면·표 없으면·PCTC 는 종전. GET 사본 mirgang44203.json.
    node tools/smoke_mirgang44203.cjs "$SMOKE_MS" "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 미르 4.42-03(동방 갱 기다리는 배에 화내지 않음) 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_mir436.cjs "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 4.36 생활회화·사진 읽기·예상 실오류 연막검사 실패 — 배포 금지"; exit 1; }
    #  3.69: **미르 야드 상황**([mirYard]) — 말귀 다섯 갈래·터미널 판정어·우리 배 몫 대조·자료 나이·두 터미널·콘앱 ctx.yard·대화 칩. 같은 번들.
    node tools/smoke_mirstop434.cjs "$SMOKE_MS" "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 미르 작업 멈춤 알림 연막검사 실패 — 배포 금지"; exit 1; }   # 4.34-01
    node tools/smoke_yard.cjs "$SMOKE_MS" "$(pwd)" || { rm -f "$SMOKE_MS"; echo "✗ 미르 야드 상황 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_MS"
    #  3.53-11: **미르 한 파일** — 엔진이 src/mir.js 하나뿐인가 · 옛 일곱 파일을 부르는 줄이 없는가 · nlSearch 와 서로 불러도 어느 쪽을 먼저 열든 서는가.
    node tools/smoke_mirfile.cjs "$(pwd)" || { echo "✗ 미르 한 파일 연막검사 실패 — 배포 금지"; exit 1; }
    node tools/smoke_home354.cjs "$(pwd)" || { echo "✗ 홈 화면 정리 연막검사 실패 — 배포 금지"; exit 1; }   # 3.54
    #  3.53-12: **항차 총 잔여** — «몇 시에 끝나»·«작업 속도»·«얼마나 남았어» 가 같은 총 잔여(양하+선적)를 말하는가 · 예약 자리 중복·콘앱(voyage 에 EDI 없음)·열린 탭만 넘기는 화면.
    SMOKE_VC=$(mktemp /dev/shm/hometmp/_smokevc_XXXXXX.cjs)
    npx esbuild src/mir.js --bundle --platform=node --format=cjs --outfile="$SMOKE_VC" --log-level=error \
      && node tools/smoke_voycounts.cjs "$SMOKE_VC" "$(pwd)" || { rm -f "$SMOKE_VC"; echo "✗ 항차 총 잔여 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_VC"
    #  3.8: **호기–검수원 등록**(«주간 1호기 김판석 2호기 송제욱») — 실측 문장 알아듣기·조 키·SWMM 693 실데이터가 조·호기·사람으로 정확히 갈리는가·배선 4화면.
    #    명단(서버 주입)·파서·집계·답이 **같은 모듈 인스턴스**여야 해서 진입점 하나로 묶는다(tools/smoke_crew_entry.js).
    SMOKE_CW=$(mktemp /dev/shm/hometmp/_smokecw_XXXXXX.cjs)
    npx esbuild tools/smoke_crew_entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_CW" --log-level=error \
      && node tools/smoke_crew.cjs "$SMOKE_CW" "$(pwd)" || { rm -f "$SMOKE_CW"; echo "✗ 호기–검수원 연막검사 실패 — 배포 금지"; exit 1; }
    #  3.21: **선수·선미 → 호기** — 검수사 «처음에 호기를 이야기 안한 이유입니다». 그날 실적(DJCF·MCAP)으로
    #    가르는지·못 가리면 되묻는지·호기 꼴 회귀가 그대로인지. 같은 진입점 번들을 쓴다(파서·유도가 한 모듈).
    node tools/smoke_bowstern.cjs "$SMOKE_CW" || { rm -f "$SMOKE_CW"; echo "✗ 선수·선미 연막검사 실패 — 배포 금지"; exit 1; }
    #  4.12-02: **날짜 말**(어제·그제·엊그제·내일·모레·낼모레·글피) — 실사고 문장 «어제 야간 선수 한성호 선미 김판석» 이 어제 조로 들어가는가·갱 수·조회·확인 글.
    node tools/smoke_datewords.cjs "$SMOKE_CW" || { rm -f "$SMOKE_CW"; echo "✗ 날짜 말 연막검사 실패 — 배포 금지"; exit 1; }
    rm -f "$SMOKE_CW"
    #  2.57: **미르 화법 시험지** — 뜻/위치/개수 갈래·요약+후속·가로채기 0·모른다 고백·세 화면 배선.
    #    검수사 지시 «가르치고 시험하고 보강하고 재시험» — 이 시험이 매 빌드 그 반복을 강제한다.
    node tools/smoke_mirspeak.cjs "$SMOKE_NS" "$(pwd)" || { echo "✗ 미르 화법 시험 실패 — 배포 금지"; exit 1; }
    #  2.55-01: **타자** — 문자를 칠 때는 다 받고 답하는가. 숫자 즉답은 살아 있는가.
    #    소스도 같이 본다(옛 판정 잔재 · 인자 하나짜리 기록 호출 = 조용히 실패하던 자리).
    SMOKE_UT=$(mktemp /dev/shm/hometmp/_smokeut_XXXXXX.cjs)
    if npx esbuild src/utils.js --bundle --platform=node --format=cjs --outfile="$SMOKE_UT" --log-level=error; then
      node tools/smoke_typing.cjs "$SMOKE_UT" "$(pwd)" || { echo "✗ 타자 연막검사 실패 — 배포 금지"; exit 1; }
    else
      echo "✗ 타자 번들 실패 — 검사를 못 돌렸다. 배포 금지"; exit 1
    fi
    #  2.55-02: **베이 짝** — 한 홀수 베이가 두 트리오에 들어가지 않는가(SWTD 선미 31 중복).
    SMOKE_CP=$(mktemp /dev/shm/hometmp/_smokecp_XXXXXX.cjs)
    if npx esbuild src/cargoPlanCore.js --bundle --platform=node --format=cjs --outfile="$SMOKE_CP" --log-level=error; then
      node tools/smoke_baypair.cjs "$SMOKE_CP" "$(pwd)" || { echo "✗ 베이 짝 연막검사 실패 — 배포 금지"; exit 1; }
      #  2.56: **베이 격자 한 벌** — 실사전 39척 전 베이에서 buildBayGrid ≡ 카고플랜, 짝 한 벌, SWTD=CASP,
      #        소비 화면(베이플랜·베이상세·콘앱)에 옛 벌이 남지 않았는가. 한 벌만 고치면 여기서 선다.
      node tools/smoke_baygrid.cjs "$SMOKE_CP" "$(pwd)" || { echo "✗ 베이 격자 연막검사 실패 — 배포 금지"; exit 1; }
    else
      echo "✗ 베이 짝 번들 실패 — 검사를 못 돌렸다. 배포 금지"; exit 1
    fi
  else
    echo "✗ 작업속도·두 숫자 번들 실패 — 검사를 못 돌렸다. 배포 금지"; exit 1
  fi
  #  ConeOne 2.3: **콘앱이 약신호에서 영영 멈추지 않는가** — 응답 없는 서버에 실제로 붙여서 잰다.
  node tools/smoke_cone_net.cjs || { echo "✗ 콘앱 약신호 연막검사 실패 — 배포 금지"; exit 1; }
  node tools/smoke_conetiming.cjs || { echo "✗ 콘앱 콘 타이밍(홀드콘·작업량) 연막검사 실패 — 배포 금지"; exit 1; }   # 2.26
  node tools/smoke_coneholdview.cjs || { echo "✗ 콘앱 홀드 그림 연막검사 실패 — 배포 금지"; exit 1; }   # 2.35
  node tools/smoke_conedone.cjs || { echo "✗ 콘앱 완료 화면·쉬는 시간 연막검사 실패 — 배포 금지"; exit 1; }   # 2.27
  node tools/smoke_conestrip.cjs || { echo "✗ 콘앱 위 띠·카드 접기 연막검사 실패 — 배포 금지"; exit 1; }   # 2.38
  node tools/smoke_coneqakey.cjs || { echo "✗ 콘앱 콘 작업표 배 표식 연막검사 실패 — 배포 금지"; exit 1; }   # 2.49-02 배를 바꾸면 미르가 앞 배 콘 작업표로 답하던 것
  #  2.64-01: 미르 «24번 홀드에 콘이 몇개 남았어» — 그 베이의 남은 콘만(완료 기록 기준). 실항차 PCSZ 2631E·XTPG 543E 표 사본 + 콘앱 배선.
  SMOKE_CRO=$(mktemp /dev/shm/hometmp/_cro_XXXXXX.cjs)
  #  입구는 tools/smoke_conerest_entry.js — 콘 엔진 + 미르 창구(askMir·answerOneRaw)를 실소스로 묶는다(⑨ 약한 답으로 새는지).
  if npx esbuild tools/smoke_conerest_entry.js --bundle --platform=node --format=cjs --outfile="$SMOKE_CRO" --loader:.js=jsx --jsx=automatic --log-level=error; then
    node tools/smoke_conerest.cjs "$SMOKE_CRO" || { echo "✗ 미르 남은 콘 연막검사 실패 — 배포 금지"; rm -f "$SMOKE_CRO"; exit 1; }
    rm -f "$SMOKE_CRO"
  else
    echo "✗ 미르 남은 콘 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; rm -f "$SMOKE_CRO"; exit 1
  fi
  node tools/smoke_dupl4bay.cjs || { echo "✗ 끝4 중복 — 고른 베이 우선 검사 실패 — 배포 금지"; exit 1; }   # 3.23
  #  2.53: **복구 코드** — 소유자가 잠기면 아무도 못 여는 구멍을 막은 것이 실제로 도는가.
  #    ⚠ 「건너뜀」 분기를 만들지 않는다(§2-2-M) — 번들이 실패하면 그것도 배포 금지다.
  SMOKE_RC=$(mktemp /dev/shm/hometmp/_smokerc_XXXXXX.cjs)
  if npx esbuild src/adminGuard.js --bundle --platform=node --format=cjs --outfile="$SMOKE_RC" --log-level=error; then
    node tools/smoke_recovery.cjs "$SMOKE_RC" || { echo "✗ 복구 코드 연막검사 실패 — 배포 금지"; exit 1; }
  else
    echo "✗ 복구 코드 번들 실패 — 검사를 못 돌렸다. 배포 금지"; exit 1
  fi
  rm -f "$SMOKE_ME"
else
  echo "✗ 렌더 연막 번들 실패 — 검사를 못 돌렸다. 배포 금지"; exit 1
fi

#@ 마무리
# M6.94.5: 빌드된 JS 안에 APP_VERSION 문자열이 박혀있는지 검증.
# 이전 실패 (M6.94.5 0건): vite 캐시 문제로 옛 코드가 번들에 들어감.
# 매 빌드마다 src/utils.js의 APP_VERSION을 자동 추출해 빌드 산출물에서 grep.
VERSION=$(grep -E "^export const APP_VERSION" src/utils.js | sed -E "s/.*=\s*['\"]([^'\"]+)['\"].*/\1/")
if [ -n "$VERSION" ]; then
  VCOUNT=$(grep -c "$VERSION" "$JSFILE" 2>/dev/null || echo 0)
  if [ "$VCOUNT" -eq 0 ]; then
    echo "✗ 빌드된 JS에 APP_VERSION ($VERSION) 0건 — 캐시 문제 또는 빌드 누락"
    exit 1
  fi
  echo "✓ 빌드된 JS에 APP_VERSION ($VERSION) $VCOUNT건 박힘"
fi

# ─── 2026-08-06: 옛 해시 자산 정리 (GitHub Pages 1GB 한도 사고 재발 방지) ───
#   사고: 빌드 2,103회분 해시 자산이 루트 assets/ 에 누적돼 저장소가 1,337MB 가 됐고
#         Pages 사이트 크기 한도(1GB)를 넘겨 **배포가 통째로 실패**했다(1.20, 2026-08-06).
#         옛 DEPLOY.md 는 "옛 해시 assets 는 지우지 않는다(누적 무해)" 였다 — 무해하지 않았다.
#   규칙: 지금 사이트가 실제로 참조하는 것만 남긴다. 참조는 **파일명 문자열**로 추적한다
#         (Vite 동적 import 는 `./exceljs.min-XXXX.js` 처럼 assets/ 접두어 없이 나온다 —
#          경로로 찾으면 청크를 통째로 놓친다. 한 번 헛짚었다.)
#  ★ 3.60-06 (진단 M34): 빌드 첫머리(rm -rf dist assets)가 직전 판 자산까지 지운다 — 여기서 저장소 HEAD 의 자산을 되살려 둔다.
#    아래 정리는 «지금 판 + 직전 판(HEAD:index.html)» 이 부르는 것만 남기므로 두 판 전 것은 여전히 지워진다.
#    ⚠ 연막검사가 끝난 뒤에 되살린다 — 앞에서 되살리면 `ls assets/index-*.js | head -1` 류 검사가 옛 번들을 집는다.
if git rev-parse --git-dir >/dev/null 2>&1; then
  for f in $(git ls-tree --name-only HEAD assets/ 2>/dev/null); do [ -e "$f" ] || git show "HEAD:$f" > "$f" 2>/dev/null || rm -f "$f"; done
fi
echo "[+] 옛 해시 자산 정리..."
python3 - <<'PRUNE'
import os
seeds=[f for f in ['index.html','cone.html','bulk_tally.html','sw.js','cone-sw.js',
                   'manifest.webmanifest','cone-cargoplan.js'] if os.path.exists(f)]
if os.path.isdir('assets'):
    assets=os.listdir('assets')
    def text(p):
        try: return open(p,'rb').read().decode('utf-8','ignore')
        except Exception: return ''
    keep=set(); frontier=list(seeds); seen=set()
    #  ★ 3.60-06 (진단 M34): **직전 판이 부르던 자산도 한 판 더 남긴다.** 배포 직후 10분(sw.js·index.html max-age=600) 동안
    #    옛 index.html 을 받은 폰이나 열려 있던 탭이 옛 해시 청크(엑셀 등)를 부르면 404 → 흰 화면·«모듈을 못 읽음» 이었다.
    #    직전 판 자산은 다음 빌드에서 지워진다(두 판 전) — 저장소가 불어나지 않는다.
    import subprocess
    try: prev=subprocess.run(['git','show','HEAD:index.html'],capture_output=True,timeout=20).stdout.decode('utf-8','ignore')
    except Exception: prev=''
    for a in assets:
        if a in prev and a not in keep: keep.add(a); frontier.append(os.path.join('assets',a))
    while frontier:
        p=frontier.pop()
        if p in seen: continue
        seen.add(p); t=text(p)
        for a in assets:
            if a not in keep and a in t:
                keep.add(a); frontier.append(os.path.join('assets',a))
    drop=[a for a in assets if a not in keep]; sz=0
    for a in drop:
        fp=os.path.join('assets',a); sz+=os.path.getsize(fp); os.remove(fp)
    print(f"  \u2713 \ucc38\uc870 {len(keep)}\uac1c \uc720\uc9c0 \u00b7 \ubbf8\ucc38\uc870 {len(drop)}\uac1c \uc0ad\uc81c ({sz/1048576:.0f} MB)")
PRUNE

#  ★ 3.47-01 — **수집기 내장 헬퍼를 판마다 굽는다.**
#    2026-09-14 실측 — 라이브 헬퍼가 **TallyOne 3.13 에 멈춰 있었다.** 3.14~3.46-01 동안 앱 파서가
#    바뀐 것을 수집기는 하나도 못 봤다. 지침서에 «파서를 고친 판마다 재생성» 이라고 적혀만 있고
#    **훅이 없어 아무도 안 지켰다** — 규칙을 사람 기억이 아니라 검사에 맡긴다.
#    ⛔ merge_helper 는 여기서 굽지 않는다. 그쪽 GMmerge 는 수집기 계약이 정본이고,
#       앱 mergeApi 로 갈아끼우면 merge.py 가 깨진다(지침서 «계약 필드 대조로 잡아 원복» 사건).
echo ""
echo "[+] 수집기 카톡 헬퍼 굽기(5.29)..."
#  ★ 5.29 — 수집기 MailPilot 2.56 kakaoread 가 카톡 글 판정을 앱과 한 벌로 하려고 부르는 번들. 계약 GMkakaoPlan · 버전이 APP_VERSION 과 같아야 한다.
#    autoreg 헬퍼와 따로 굽는다(autoreg 파서는 4.88 그대로 — 카톡 때문에 등록 파서를 바꾸지 않는다).
if npx vite build --config vite.kakao.config.js >/dev/null 2>&1 && [ -f dist_kakao/gm_kakao.js ]; then
  _KV=$(grep -o "TallyOne [0-9][0-9.-]*" dist_kakao/gm_kakao.js | head -1)
  [ "$_KV" = "$APPVER" ] || { echo "  ✗ 카톡 헬퍼 버전 «$_KV» 가 APP_VERSION «$APPVER» 과 다르다 — 배포 금지"; exit 1; }
  grep -q "GMkakaoPlan" dist_kakao/gm_kakao.js || { echo "  ✗ 카톡 헬퍼에 계약 GMkakaoPlan 이 없다 — 배포 금지"; exit 1; }
  echo "  ✓ dist_kakao/gm_kakao.js ($_KV) — 카톡 판정을 고친 판이면 collector/kakao_helper.html 로 래핑해 기기에 올린다"
else
  echo "  ✗ 카톡 헬퍼 번들 실패 — 배포 금지"; exit 1
fi
echo ""
echo "[+] 수집기 내장 헬퍼(autoreg) 굽기..."
if npx vite build --config vite.helper.config.js >/dev/null 2>&1 && [ -f dist_helper/gm_helper.js ]; then
  _HV=$(grep -o "TallyOne [0-9][0-9.-]*" dist_helper/gm_helper.js | head -1)
  if [ "$_HV" != "$APPVER" ]; then
    echo "  ✗ 헬퍼 번들의 버전이 «$_HV» 로 APP_VERSION «$APPVER» 과 다르다 — 배포 금지"; exit 1
  fi
  for _k in GMautoPayload ptkCount iso_edi; do
    grep -q "$_k" dist_helper/gm_helper.js || { echo "  ✗ 헬퍼 번들에 계약 «$_k» 이 없다 — 배포 금지"; exit 1; }
  done
  echo "  ✓ dist_helper/gm_helper.js ($_HV) · 계약 GMautoPayload·ptkCount·iso_edi 확인"
  #  4.89: 옛 만화 미르(팔이 조끼에 갇힌 그림 — 검수사 2026-11-12 20:30 «이사진은 사용하시면 안됩니다») 가 헬퍼 산출물에도 없어야 한다
  if grep -qF "UklGRi7UAwBXRUJQVlA4WAoAAAAEAAAA7wQAzwYAVlA4IIbSAwAQuwmdASrwBNAGPhkMhUIhBEJjCQQAYSzgGr5l59/s259+f5tfYnqH+j/i/Vn/odd/Y/mG" dist_helper/intro.html 2>/dev/null; then echo "  ✗ dist_helper/intro.html 에 옛 만화 미르 그림이 남았다 — 배포 금지"; exit 1; fi
  echo "  ⚠ 이 판을 배포하면 **헬퍼도 기기에 올려야 한다** —"
  echo "     HTML 래핑 → C:\\TALLYTEST\\TallymanMailCollector_v*\\collector\\autoreg_helper.html (백업 먼저)."
  echo "     안 올리면 수집기는 옛 파서로 돈다. 수집기 재가동은 불요(사이클마다 헬퍼를 새로 연다)."
else
  echo "  ✗ 헬퍼 번들 실패 — 검사를 못 돌렸다. 배포 금지"; exit 1
fi

echo ""
echo "ZIP 패키징 가능 상태 (옛 M6.71 흐름과 동일 구조)."
