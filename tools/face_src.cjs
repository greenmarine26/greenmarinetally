// 연막이 옛 이름으로 큰 화면을 읽으면, 가른 파일들을 원래 차례(속 → 함께 창 → 옛 그림 → 문패)로 이어 붙여 준다. 연막 맨 위의 require('./face_src.cjs') 한 줄로 켠다.
//   · 가른 파일이 아직 없으면 원본을 그대로 돌려준다. 글(utf8)로 읽을 때만 잇고, 통째(버퍼)로 읽으면 진짜 파일이다. 진짜 파일 글은 fs.readFileSync.real 로.
//   · 새 그림(src/new)은 잇지 않는다 — «한 번만 있다»를 세는 연막이 두 배로 센다. 새 화면을 재는 연막만 faceSrc(자리, { neu: true }).
//   · esbuild 는 제 손으로 파일을 읽으므로 묶은 것에는 영향이 없다.
//   · src 를 통째로 훑으며 파일마다 문법을 해석하는 연막(tdz·scope·hooks·silentfail456·split577)에는 켜지 않는다(이어 붙인 글은 import 가 겹친다).
const fs = require('fs'), path = require('path'), url = require('url');

//  옛 이름 → 가른 파일. core = 속, shared = 함께 창·딸린 조각, rest = 이 폴더의 나머지도 함께 창으로, old·neu = 그림. 없는 파일은 건너뛴다.
const FACES = {
  'src/pages/VoyagePage.jsx': {
    core: ['src/voyage/voyageCore.js', 'src/voyage/useAsk.js', 'src/voyage/useVoyage.js', 'src/voyage/useListTab.js'],
    shared: ['src/voyage/VoyageBoxes.jsx', 'src/voyage/VoyageWindows.jsx', 'src/voyage/WorkArea.jsx', 'src/voyage/BayTab.jsx', 'src/voyage/PortMisCard.jsx', 'src/voyage/ListTab.jsx', 'src/voyage/LoloTab.jsx',
      'src/voyage/EsealRangeCard.jsx', 'src/voyage/InlineAnswerCard.jsx', 'src/voyage/ForecastCard.jsx', 'src/voyage/WorkReportHistory.jsx'],
    rest: 'src/voyage',
    old: ['src/old/VoyageOld.jsx', 'src/old/ListOld.jsx', 'src/old/LoloOld.jsx', 'src/old/EsealOld.jsx', 'src/old/AnswerOld.jsx', 'src/old/ForecastOld.jsx', 'src/old/HistoryOld.jsx'],
    neu: ['src/new/VoyageNew.jsx', 'src/new/ListNew.jsx', 'src/new/LoloNew.jsx', 'src/new/EsealNew.jsx', 'src/new/AnswerNew.jsx', 'src/new/ForecastNew.jsx', 'src/new/HistoryNew.jsx'],
  },
  'src/components/BayViewWork.jsx': { core: ['src/work/useBayView.js'], shared: [], old: ['src/old/BayOld.jsx'], neu: ['src/new/BayNew.jsx'] },
  'src/components/GuidedWorkPanel.jsx': { core: ['src/work/useGuide.js'], shared: [], old: ['src/old/GuideOld.jsx'], neu: ['src/new/GuideNew.jsx'] },
  'src/components/SearchPanel.jsx': {
    core: ['src/work/equipNo.js', 'src/work/useSearchPane.js', 'src/work/useSingle.js', 'src/work/useTwin.js', 'src/work/useManualTwin.js'],
    shared: ['src/work/SingleSearch.jsx', 'src/work/TwinSearch.jsx', 'src/work/ManualTwinLoad.jsx', 'src/work/SmallResultCard.jsx'],
    old: ['src/old/SearchOld.jsx', 'src/old/SingleOld.jsx', 'src/old/TwinOld.jsx', 'src/old/ManualTwinOld.jsx'],
    neu: ['src/new/SearchNew.jsx', 'src/new/SingleNew.jsx', 'src/new/TwinNew.jsx', 'src/new/ManualTwinNew.jsx'],
  },
};

const real = fs.readFileSync.real || fs.readFileSync.bind(fs);
const toAbs = (p) => { try { if (typeof p === 'string') return path.resolve(p); if (p instanceof URL && p.protocol === 'file:') return url.fileURLToPath(p); } catch (e) { return ''; } return ''; };
//  이 자리를 대신할 파일들(문패가 맨 끝). 가른 것이 하나도 없으면 null. neu: true = 새 그림까지 · 'only' = 옛 그림 대신 새 그림.
function partsOf(file, { neu = false } = {}) {
  const abs = toAbs(file); if (!abs) return null;
  const slash = abs.split(path.sep).join('/');
  const key = Object.keys(FACES).find((k) => slash.endsWith('/' + k)); if (!key) return null;
  const root = abs.slice(0, abs.length - key.length);
  const F = FACES[key];
  let more = [];
  if (F.rest) { try { more = fs.readdirSync(path.join(root, F.rest)).filter((f) => /\.(jsx?|mjs)$/.test(f)).map((f) => `${F.rest}/${f}`).filter((f) => !F.core.includes(f) && !F.shared.includes(f)).sort(); } catch (e) { more = []; } }
  const list = [...F.core, ...F.shared, ...more, ...(neu === 'only' ? [] : F.old), ...(neu ? F.neu : [])].map((f) => path.join(root, f)).filter((f) => fs.existsSync(f));
  return list.length ? [...list, abs] : null;
}
function faceSrc(file, opts) {
  const parts = partsOf(file, opts);
  return parts ? parts.map((f) => real(f, 'utf8')).join('\n') : real(toAbs(file) || file, 'utf8');
}

if (!fs.readFileSync.real) {
  const hooked = function readFileSync(p, opt) {
    const enc = typeof opt === 'string' ? opt : opt && opt.encoding;
    if (enc && /^utf-?8$/i.test(enc)) { const parts = partsOf(p); if (parts) return parts.map((f) => real(f, 'utf8')).join('\n'); }
    return real.apply(fs, arguments);
  };
  hooked.real = real;
  fs.readFileSync = hooked;
  require('module').syncBuiltinESMExports();   // .mjs 의 import { readFileSync } from 'node:fs' 에도 먹게
}

module.exports = { FACES, faceSrc, partsOf };
