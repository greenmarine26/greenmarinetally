# 시험장 — 클로드 전용 시험 도구

검수사 2026-11-30 «시험장을 만들어 보시죠 일반 검수사에게는 안보이고 클로드와 저만 볼수있는 시험장을» · «앱이 수정될때마다 그시험장에서 테스트 할수있게 지침에도 넣어주시기 바랍니다».

- **무엇인가.** 본 앱 소스를 그대로 묶되 DB 연결만 메모리 DB(`src/sandbox/memfb.js`)로 바꿔 끼운 판이다. 보관된 완료 항차를 읽기 전용으로 받아 «작업 전» 상태로 올리고, 누른 것은 메모리에만 적는다. 실 DB 로 쓰는 통로가 없다.
- **어디서 도나.** 빌드한 자리(클라우드 컨테이너·로컬 VM)에서 돈다. 라이브에 올리지 않는다 — 본 앱 번들과 일반 검수원 화면은 한 줄도 바뀌지 않는다.
- **언제 쓰나.** 앱을 고쳤으면 **배포 전에** 그 기능을 시험장에서 끝까지 눌러 본다(규범 §6). 숫자 시뮬·단추 개수 검사는 이것을 대신하지 못한다.

## 쓰는 법
```
bash build.sh                                   # CSS 가 dist/assets 에 있어야 한다
node tools/sandbox/bundle.mjs /tmp/gm_sandbox local
V=PCSZ_2635E M=discharge NODE_PATH=/opt/npm-tools/node_modules node tools/sandbox/run.cjs /tmp/gm_sandbox tools/sandbox/scenario_basic.cjs
V=PCSZ_2635E M=loading   NODE_PATH=/opt/npm-tools/node_modules node tools/sandbox/run.cjs /tmp/gm_sandbox tools/sandbox/scenario_basic.cjs
```
- 화면 사진은 `/tmp/gm_sandbox/shots/` 에 쌓인다. **사진을 열어 눈으로 본다.** 이름만 보고 넘기지 않는다(2026-11-30 — «베이모드»라고 이름 붙인 사진이 일반 화면이었다).
- 끝줄 «GET 아닌 요청 0» 이 아니면 실패다.
- 항차는 보관소(`archive`)의 키를 `V=` 로 준다. 고친 기능이 걸리는 배를 고른다.
- 새 기능은 `scenario_*.cjs` 를 하나 더 써서 그 기능의 단추를 실제로 누른다.
- `local` 판은 로그인 화면을 건너뛴다(자동 시험 기기는 신뢰 기기가 아니라 비밀번호를 묻는다). 로그인까지 보려면 `local` 없이 묶어 `page.html` 을 연다 — 테스터·소유자만 통과한다.

## 시험 기록
결과는 `G:\내 드라이브\CLAUDE_SHARED\★시험장_시험기록.md` 에 날짜순으로 남긴다 — 어느 배 · 어느 조건 · 어느 화면 · 무엇이 걸렸나 · 고쳤나 그대로 두었나.

## 한계
- PDF 베이플랜 읽기는 빈 모듈이다. 엑셀 내보내기·사진 올리기·폰 알림은 나가지 않는다.
- 터미널 실적·작업 보고·보류 기록은 지우고 연다. 실적 재생은 없다.

## 재생 시험 (2026-11-30 추가)

끝난 항차의 터미널 실적(`loading.completed` 시각 + `loading.records` 의 `*_actual` 자리)을 그 순서대로 앱 화면에서 다시 싣는다. 계획 자리가 아니라 **실제 자리** 순서다.

```
node tools/sandbox/bundle.mjs /tmp/gm_sandbox
V=PCSZ_2635E EQ=3호기 CAP=900 NODE_PATH=/opt/npm-tools/node_modules node tools/sandbox/run.cjs /tmp/gm_sandbox tools/sandbox/scenario_replay.cjs
```

- `EQ` 한 호기만 화면에서 누르고 나머지 호기는 메모리에 완료로 넣는다. `CAP` 은 초. 188대에 8분쯤 걸린다(물음 창이 많으면 더).
- 순서 설정을 바꿔 돌릴 때 `ROW=land` · `LO=로우` · `LO=포트` · `PREF=…`, 결과 이름은 `TAG=`.
- 결과 `/tmp/gm_sandbox/replay_<EQ>_<TAG>.json` — out(집계)·log(대마다 카드·다음 예정·결과).
- 스크립트가 처리하는 앱 창 — «이 자리 화물이 아닙니다 [그래도 넣는다]» · «순서가 3번 연속 달랐습니다 [자동 그대로]» · «이 베이는 다른 갱도 작업했습니다 [N호기 그대로]» · 베이를 바꾼 뒤 «작업할 단을 선택하세요».
- 알려진 한계 — 끝 4자리 후보가 여러 대일 때 못 고르는 일이 있다(PCSZ 2635E 2호기 7건). `scenario_full.cjs` 는 양하 «해치커버 오픈» 단계에서 멈춘다(미완).
- `lib.cjs` — `enter`(?as=클로드 로그인 → 항차 → 작업 시작) · `register`(작업 보고에서 호기 등록).
