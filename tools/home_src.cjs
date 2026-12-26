// 연막이 «홈 화면 소스»를 읽을 때 쓰는 한 곳 — HomePage.jsx 를 속·옛 그림·새 그림·문패로 갈랐으므로 그 파일들을 이어 붙여 돌려준다.
const fs = require('fs'), path = require('path');
const HOME_FILES = ['src/home/homeCore.js', 'src/home/useHome.js', 'src/home/useShipEffects.js', 'src/old/HomeOld.jsx', 'src/new/HomeNew.jsx', 'src/pages/HomePage.jsx'];
const homeSrc = (root = path.join(__dirname, '..')) => HOME_FILES.map((f) => fs.readFileSync(path.join(root, f), 'utf8')).join('\n');
module.exports = { HOME_FILES, homeSrc };
