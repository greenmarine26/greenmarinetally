// 연말 인사 카드 화면 한 벌 — 영상 위로 글이 한 줄씩, [확인]은 왼쪽 아래, 그 오른쪽에 [소리 켜기](영상은 소리 없음 · 노래는 따로 파일). 검수앱(CardHost)과 콘앱(coneCard.entry)이 같이 쓴다(React 없음).
//   카드를 열 때만 영상·그림·글꼴을 받는다. 영상이 3초 안에 안 돌거나 끊기면 그림과 글, 그림도 없으면 색 바탕과 글.
//   폰: 그림은 아래에 붙인다 — 화면이 길면 하늘 색으로 채우고 짧으면 하늘부터 자른다(많아야 1/4, 더 짧으면 폭을 줄인다). 컴: 가운데 세로, 양옆 어둡게.
import { CARDS, SIGN, purgeCardFiles } from './cardCore.js';

const START_MS = 3000;
const SOUND_MS = 8000;   // 노래가 이 안에 시작하지 않으면 못 받은 것으로 본다
const CSS = `
[data-gm-card]{position:fixed;inset:0;z-index:2147482000;background:#070d18;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none}
[data-gm-card] [data-card-col]{position:absolute;top:0;bottom:0;overflow:hidden}
[data-gm-card] .gmc-m{position:absolute;left:0;bottom:0;width:100%;display:block;object-fit:cover;transition:opacity .4s}
[data-gm-card] .gmc-fade{position:absolute;left:0;width:100%;height:56px;pointer-events:none;display:none}
[data-gm-card] .gmc-tx{position:absolute;left:0;right:0;top:max(9%,calc(env(safe-area-inset-top) + 16px));padding:0 24px;text-align:center;color:#fff;font-weight:700;line-height:1.5;text-shadow:0 1px 10px rgba(10,20,43,.7);word-break:keep-all;text-wrap:balance;pointer-events:none}
[data-gm-card] .gmc-tx p{margin:0;opacity:0;transition:opacity .9s}
[data-gm-card] .gmc-tx p.on{opacity:1}
[data-gm-card] .gmc-tx p.sign{font-size:.74em;font-weight:400;margin-top:12px}
[data-gm-card] [data-card-confirm]{position:absolute;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));min-width:84px;min-height:44px;border:0;border-radius:6px;background:rgba(255,255,255,.94);color:#1c2b36;font:600 16px/1 inherit;font-family:inherit;cursor:pointer}
[data-gm-card] [data-card-sound]{position:absolute;left:108px;bottom:calc(12px + env(safe-area-inset-bottom));min-width:92px;min-height:44px;border:1px solid rgba(255,255,255,.63);border-radius:6px;background:rgba(10,28,54,.69);color:#fff;font:600 15px/1 inherit;font-family:inherit;cursor:pointer}
[data-gm-card] [data-card-col].gmc-narrow [data-card-sound]{left:12px;bottom:calc(64px + env(safe-area-inset-bottom))}
`;

function loadFonts(base) {
  const added = [];
  if (typeof window.FontFace !== 'function' || !document.fonts) return added;
  for (const w of ['400', '700']) {
    try {
      const f = new window.FontFace('gmCardFont', `url(${base}card/card${w}.woff2)`, { weight: w });
      document.fonts.add(f);
      added.push(f);
      f.load().catch((e) => console.warn('[인사 카드] 글꼴을 못 받음 — 앱 글꼴로 보입니다', w, e && e.message));
    } catch (e) { console.warn('[인사 카드] 글꼴을 못 씀', e && e.message); }
  }
  return added;
}
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

/** 카드를 덮어 띄운다 — { close }. [확인]을 누르면 onConfirm() (닫기는 부른 쪽이 close 로). */
export function openCardView({ id, onConfirm, base = '' }) {
  const card = CARDS[id];
  if (!card) return { close() {} };
  const still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  let closed = false, video = null, startTm = 0, watch = 0, started = false, last = -1, stuck = 0, ticks = 0;

  const root = el('div');
  root.setAttribute('data-gm-card', id);
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', card.lines[0]);
  root.appendChild(el('style', '', CSS));
  const col = el('div'); col.setAttribute('data-card-col', '1'); col.style.background = card.top;
  const img = el('img', 'gmc-m'); img.setAttribute('data-card-img', '1'); img.alt = ''; img.style.opacity = still ? '1' : '0';
  img.onerror = () => { console.warn('[인사 카드] 그림을 못 받음 — 색 바탕과 글로'); img.remove(); };
  img.src = `${base}card/${id}.jpg`;
  col.appendChild(img);
  const fade = el('div', 'gmc-fade');
  const tx = el('div', 'gmc-tx');
  const ps = [...card.lines.map((t) => el('p', '', t)), el('p', 'sign', SIGN)];
  for (const p of ps) { p.setAttribute('data-card-line', '1'); tx.appendChild(p); }
  const showAll = () => ps.forEach((p) => p.classList.add('on'));
  const btn = el('button', '', '확인'); btn.type = 'button'; btn.setAttribute('data-card-confirm', '1');
  btn.onclick = (ev) => { ev.stopPropagation(); if (!closed && onConfirm) onConfirm(); };

  //  소리 — 카드는 늘 소리 없이 시작한다. 노래는 단추를 눌렀을 때 처음 받고, 누를 때마다 영상·글·노래가 처음부터다.
  const snd = el('button', '', '소리 켜기'); snd.type = 'button'; snd.setAttribute('data-card-sound', '1');
  let audio = null, soundTm = 0;
  const stopSound = () => {
    clearTimeout(soundTm);
    const a = audio; audio = null;
    if (a) { a.pause(); a.removeAttribute('src'); a.load(); a.remove(); }
    snd.textContent = '소리 켜기';
  };
  const noSound = (why) => { console.warn('[인사 카드] 소리를 낼 수 없어 단추를 뺍니다:', why); stopSound(); snd.remove(); };
  const armStart = () => { clearTimeout(startTm); startTm = setTimeout(() => fallback(`${START_MS / 1000}초 안에 시작하지 못함`), START_MS); };
  const rewind = () => {
    const v = video;
    if (!v) return;   // 그림 카드 — 글은 다 나온 채
    ps.forEach((p) => p.classList.remove('on'));
    v.currentTime = 0;
    last = -1; stuck = 0; ticks = 0;   // 처음으로 되돌린 것은 멈춤이 아니다
    if (!started) armStart();
    v.play().catch((e) => { if (!closed && video === v && !document.hidden) fallback(`재생 거절 ${e && e.name}`); });
  };
  snd.onclick = (ev) => {
    ev.stopPropagation();   // «화면을 누르면 글이 다 나온다»에 걸리지 않게
    if (closed) return;
    if (audio) { stopSound(); return; }
    const a = el('audio'); a.setAttribute('data-card-audio', '1'); a.preload = 'auto';
    audio = a; snd.textContent = '소리 끄기';
    a.addEventListener('playing', () => clearTimeout(soundTm));
    a.addEventListener('ended', () => { if (audio === a) stopSound(); });
    a.addEventListener('error', () => { if (audio === a) noSound('파일을 받지 못함'); });
    a.src = `${base}card/${card.sound}`;
    root.appendChild(a);
    soundTm = setTimeout(() => { if (audio === a) noSound(`${SOUND_MS / 1000}초 안에 시작하지 못함`); }, SOUND_MS);
    a.play().catch((e) => { if (audio === a && !document.hidden) noSound(`재생 거절 ${e && e.name}`); });
    rewind();
  };

  const sky = (color) => { col.style.background = color; fade.style.background = `linear-gradient(${color}, transparent)`; };
  const fallback = (why) => {
    if (closed || !video) return;
    console.warn('[인사 카드] 영상 대신 그림으로:', why);
    const v = video; video = null;
    clearTimeout(startTm); clearInterval(watch);
    v.pause(); v.removeAttribute('src'); v.load(); v.remove();
    sky(card.top); img.style.opacity = '1'; showAll();
  };

  if (!still) {
    video = el('video', 'gmc-m'); video.setAttribute('data-card-video', '1');
    video.muted = true; video.defaultMuted = true; video.playsInline = true; video.setAttribute('playsinline', ''); video.setAttribute('muted', ''); video.preload = 'auto';
    video.style.opacity = '0';
    const v = video;
    v.addEventListener('playing', () => { started = true; clearTimeout(startTm); v.style.opacity = '1'; });
    v.addEventListener('timeupdate', () => ps.forEach((p, i) => { if (v.currentTime >= card.at[i]) p.classList.add('on'); }));
    v.addEventListener('ended', () => showAll());
    v.addEventListener('error', () => fallback('영상 오류'));
    v.src = `${base}card/${id}.mp4`;
    col.appendChild(v);
  } else showAll();
  col.appendChild(fade); col.appendChild(tx); col.appendChild(btn);
  if (card.sound) col.appendChild(snd);
  root.appendChild(col);
  root.addEventListener('click', showAll);

  const layout = () => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const w = Math.min(vw, vw > vh ? vh * 9 / 16 : vh * 0.75);
    const h = w * 16 / 9;
    col.style.left = `${(vw - w) / 2}px`; col.style.width = `${w}px`;
    col.classList.toggle('gmc-narrow', w < 300);   // 좁으면 [확인] 위로 올린다(오른쪽 아래 별 표시를 가리지 않게)
    img.style.height = `${h}px`; if (video) video.style.height = `${h}px`;
    tx.style.fontSize = `${Math.max(16, Math.min(26, w * 0.064, vh * 0.045))}px`;
    fade.style.display = vh > h + 1 ? 'block' : 'none';
    fade.style.top = `${vh - h - 1}px`;
  };
  //  앱이 뒤로 가면(홈·화면 잠금) 노래를 끈다. 영상은 돌아오면 이어 돈다.
  const resume = () => {
    if (document.hidden) { stopSound(); return; }
    if (video && !video.ended) video.play().catch((e) => console.warn('[인사 카드] 다시 재생 실패', e && e.message));
  };
  const fonts = loadFonts(base);
  const close = () => {
    if (closed) return;
    closed = true;
    clearTimeout(startTm); clearInterval(watch);
    window.removeEventListener('resize', layout);
    window.removeEventListener('pagehide', stopSound);
    stopSound();
    document.removeEventListener('visibilitychange', resume);
    if (video) { video.pause(); video.removeAttribute('src'); video.load(); video = null; }
    img.onerror = null; img.removeAttribute('src');
    for (const f of fonts) document.fonts.delete(f);
    root.remove();
    purgeCardFiles();
  };

  try {
    sky(card.top);
    layout();
    document.body.appendChild(root);
    //  앱의 글꼴 — 카드 글꼴이 안 오면 이것으로 보인다
    tx.style.fontFamily = `gmCardFont, ${getComputedStyle(document.body).fontFamily || 'sans-serif'}`;
    window.addEventListener('resize', layout);
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('pagehide', stopSound);
    if (video) {
      armStart();
      video.play().catch((e) => { if (!document.hidden) fallback(`재생 거절 ${e && e.name}`); });
      //  도중에 끊김(4초 동안 안 나아감) · 위쪽 하늘이 남는 화면은 영상 맨 위 색을 따라 칠한다
      const cv = el('canvas'); cv.width = 1; cv.height = 1;
      watch = setInterval(() => {
        if (!video || video.ended || document.hidden || !started) return;
        if (fade.style.display === 'block' && video.videoWidth) {
          try { const g = cv.getContext('2d'); g.drawImage(video, 0, 0, video.videoWidth, 8, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; sky(`rgb(${d[0]},${d[1]},${d[2]})`); }
          catch (e) { console.warn('[인사 카드] 하늘 색을 못 읽음', e && e.message); }
        }
        if (++ticks % 4) return;   // 1초마다
        stuck = video.currentTime === last ? stuck + 1 : 0;
        last = video.currentTime;
        if (stuck >= 4) fallback('영상이 멈춤');
      }, 250);
    }
  } catch (e) { close(); throw e; }
  return { close };
}
