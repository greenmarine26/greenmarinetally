# 배포 후 라이브가 새 버전이 될 때까지 한 번에 기다린다 — «라이브 반영 확인»(0) 또는 «시간 초과»(1) 한 줄로 반드시 끝난다(DEPLOY.md §4-0).
# 쓰는 법: bash tools/wait_live.sh 'TallyOne 5.31-04'            (sw.js 의 const VERSION)
#          bash tools/wait_live.sh 'ConeOne 3.06-06' 540 cone.html (콘앱만 올린 판 — window.__CONEV)
# 둘째 인자는 기다릴 초(기본 540 = 9분). 클로드 셸은 앞에서 도는 명령을 10분(컴퓨터 쪽 셸은 3분)에 끊는다 — 그보다 짧게 잡아야 «시간 초과» 줄이 찍힌다.
# 컴퓨터 쪽 셸(device_bash)에서는 둘째 인자를 150 이하로 주고, 끝나지 않았으면 한 번 더 부른다.
NEW="$1"; LIMIT="${2:-540}"; FILE="${3:-sw.js}"
[ -n "$NEW" ] || { echo "버전 문자열을 주십시오 — 예: bash tools/wait_live.sh 'TallyOne 5.31-04'"; exit 2; }
[[ $LIMIT =~ ^[0-9]+$ ]] && [ "$LIMIT" -ge 1 ] || { echo "기다릴 초는 1 이상 숫자로 주십시오 — 받은 값 «$LIMIT»"; exit 2; }
B=https://greenmarine26.github.io/greenmarinetally
end=$((SECONDS+LIMIT))
while :; do
  left=$((end-SECONDS)); [ $left -le 0 ] && break
  t=$(( left<15 ? left : 15 ))        # 남은 시간보다 오래 읽지 않는다(셸 상한에 안 잘리게)
  if [ "$FILE" = cone.html ]; then
    v=$(curl -s -m $t "$B/cone.html?cb=$(date +%s)" | grep -oE "^window\.__CONEV='[^']+'" | head -1 | cut -d"'" -f2 || true)
  else
    v=$(curl -s -m $t "$B/sw.js?cb=$(date +%s)" | grep -oE "^const VERSION = '[^']+'" | head -1 | cut -d"'" -f2 || true)
  fi
  echo "$(TZ=Asia/Seoul date +%H:%M:%S) 라이브=${v:-읽기 실패}"
  [ "$v" = "$NEW" ] && { echo "라이브 반영 확인 — $NEW"; exit 0; }
  left=$((end-SECONDS)); [ $left -le 0 ] && break
  sleep $(( left<20 ? left : 20 ))
done
echo "시간 초과 — ${LIMIT}초 안에 라이브가 $NEW 로 바뀌지 않음(Actions 결론부터 확인)"; exit 1
