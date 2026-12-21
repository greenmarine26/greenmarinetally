import React, { useState } from 'react';
import { Search, Mic, MoreVertical, Ship, Sparkles, X } from 'lucide-react';

import { IconButton } from './Button.jsx';
import { HeaderMenu } from './HeaderMenu.jsx';

/* ============================================================================
   TallyOne ui/Header — 머리줄 (의뢰 20261219-01 · 미르 독자안 · 교체본 -2)

   한 줄에: 앱 표시 · 앱 제목 «TallyOne» · ⋮ 메뉴 단추
   - 교체본 -2: 머리줄에 늘 떠 있던 «테마 · 글자» 칩을 ⋮ 메뉴(HeaderMenu 시트)
     안으로 옮겼다. 제목 줄은 flex-wrap 하지 않고, 제목에 flex-1 · min-w-0 ·
     whitespace-nowrap 을 주어 폰 360~400px 에서도 «TallyOne» 이 «Tally…»
     로 잘리지 않는다.
   그 아래: (tabs) 항차 홈 | 자료 센터 · 검색줄 + 마이크
   마이크를 눌러 부를 때만 «미르» 패널이 검색줄 아래에 나타난다.
   - 미르 얼굴은 평소에 두지 않는다. 부르는 단추를 따로 만들지 않는다(마이크 하나뿐).
   - 미르 패널은 화면 위에 겹쳐 띄우지 않고 줄 안에 자리를 차지한다 → 작업 단추를 가리지 않는다.

   props (교체본 -1 의 이름 그대로 — 2차 화면도 그대로 쓴다)
     title, subtitle
     theme: 'dark' | 'light'            textSize: 'normal' | 'large'
     onOpenMenu                         ⋮ 메뉴를 열 때 (앱 메뉴 연동용 · 선택)
     onThemeChange(theme)               ⋮ 메뉴에서 테마를 고를 때 (선택)
     onTextSizeChange(size)             ⋮ 메뉴에서 글자 크기를 고를 때 (선택)
     menuExtra                          ⋮ 메뉴 아래에 이어 넣을 앱 메뉴 항목 (선택)
     tabs                               MenuTabs 같은 노드 (선택)
     searchValue, onSearchChange, onSearchSubmit, searchPlaceholder
     onMic, micActive                   검색줄 마이크 → 미르
     mirOpen, mirText, mirSource, mirArt, mirSlot   미르 패널 (mic 로 부를 때만)
   ========================================================================== */

const cx = (...parts) => parts.filter(Boolean).join(' ');

export function Header({
  title = 'TallyOne',
  subtitle = '평택항 컨테이너 검수',
  theme = 'dark',
  textSize = 'normal',
  onOpenMenu,
  onThemeChange,
  onTextSizeChange,
  menuExtra = null,
  tabs = null,
  searchValue = '',
  onSearchChange,
  onSearchSubmit,
  searchPlaceholder = '컨번호 · 선박명 · 질문 검색',
  onMic,
  micActive = false,
  mirOpen = false,
  mirText,
  mirSource,
  mirArt,
  mirSlot,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = () => {
    const next = !menuOpen;
    setMenuOpen(next);
    if (next && onOpenMenu) onOpenMenu();
  };

  const submit = (e) => {
    e.preventDefault();
    if (onSearchSubmit) onSearchSubmit(searchValue);
  };

  return (
    <header className="min-w-0">
      {/* ① 앱 표시 · 제목 «TallyOne» · ⋮ 메뉴 — 제목은 절대 잘리지 않는다 */}
      <div className="flex min-w-0 items-center gap-t1-2 pb-t1-2">
        <span className="inline-flex h-t1-7 w-t1-7 shrink-0 items-center justify-center rounded-t1-chip border border-t1-accent bg-t1-accent-soft text-t1-accent-hi">
          <Ship aria-hidden="true" strokeWidth={2.25} className="h-t1-5 w-t1-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="whitespace-nowrap text-t1-xl font-bold leading-tight text-t1-ink">{title}</div>
          <div className="text-t1-xs font-medium break-keep text-t1-ink-3">{subtitle}</div>
        </div>
        <IconButton
          icon={MoreVertical}
          label="메뉴"
          variant="secondary"
          onClick={toggleMenu}
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
        />
      </div>

      {/* ② 화면 전환 — 항차 홈 | 자료 센터 */}
      {tabs ? <div className="pb-t1-2">{tabs}</div> : null}

      {/* ③ 검색줄 + 마이크 */}
      <form onSubmit={submit} role="search" className="flex min-w-0 items-stretch gap-t1-2">
        <div className="flex min-h-[48px] min-w-0 flex-1 items-center gap-t1-2 rounded-t1-btn border-2 border-t1-line bg-t1-panel px-t1-3 focus-within:border-t1-accent">
          <Search aria-hidden="true" strokeWidth={2.25} className="h-t1-5 w-t1-5 shrink-0 text-t1-ink-3" />
          <input
            type="search"
            aria-label="검색"
            value={searchValue}
            onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="min-w-0 flex-1 bg-transparent py-t1-2 text-t1-md text-t1-ink outline-none placeholder:text-t1-ink-3"
          />
          {searchValue ? (
            <button
              type="button"
              aria-label="검색어 지우기"
              onClick={() => onSearchChange && onSearchChange('')}
              className="inline-flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-t1-btn text-t1-ink-2 hover:bg-t1-panel-2"
            >
              <X aria-hidden="true" strokeWidth={2.25} className="h-t1-5 w-t1-5" />
            </button>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onMic}
          aria-pressed={micActive || mirOpen}
          aria-label={mirOpen ? '미르 닫기' : '미르에게 말하기 (마이크)'}
          title={mirOpen ? '미르 닫기' : '미르에게 말하기 (마이크)'}
          className={cx(
            'inline-flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center gap-t1-2 rounded-t1-btn border-2 px-t1-3 text-t1-md font-semibold transition-colors duration-t1',
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-t1-accent',
            micActive || mirOpen
              ? 'border-t1-accent bg-t1-accent text-t1-accent-on'
              : 'border-t1-accent bg-t1-accent-soft text-t1-accent-hi hover:bg-t1-panel-3',
          )}
        >
          <Mic aria-hidden="true" strokeWidth={2.25} className="h-t1-5 w-t1-5 shrink-0" />
        </button>
      </form>

      {/* ④ 미르 — 검색줄 마이크로 부를 때만 여기에 나타난다 */}
      {mirOpen ? (
        <div className="mt-t1-2 min-w-0" data-t1="mir-panel">
          {mirSlot || (
            <div className="flex min-w-0 items-start gap-t1-3 rounded-t1-card border-2 border-t1-accent bg-t1-panel p-t1-3 shadow-t1-card">
              {mirArt ? (
                <img
                  src={mirArt}
                  alt="미르"
                  className="h-t1-7 w-t1-7 shrink-0 rounded-t1-pill border border-t1-accent object-cover"
                />
              ) : (
                <span className="inline-flex h-t1-7 w-t1-7 shrink-0 items-center justify-center rounded-t1-pill border border-t1-accent bg-t1-accent-soft text-t1-accent-hi">
                  <Sparkles aria-hidden="true" strokeWidth={2.25} className="h-t1-5 w-t1-5" />
                </span>
              )}
              <div className="min-w-0 flex-1 space-y-t1-1">
                <div className="text-t1-md font-bold text-t1-ink">미르</div>
                <p className="text-t1-sm break-keep text-t1-ink-2">
                  {mirText || '무엇을 찾으시나요? 컨번호 끝 네 자리나 선박 이름을 말해 보세요.'}
                </p>
                {mirSource ? (
                  <div className="text-t1-xs break-keep text-t1-ink-3">근거 · {mirSource}</div>
                ) : null}
              </div>
            </div>
          )}
        </div>
      ) : null}

      {/* ⑤ ⋮ 메뉴 시트 — 테마 · 글자 칩이 여기(메뉴 안)로 들어왔다 */}
      <HeaderMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        theme={theme}
        textSize={textSize}
        onThemeChange={onThemeChange}
        onTextSizeChange={onTextSizeChange}
      >
        {menuExtra}
      </HeaderMenu>
    </header>
  );
}

export default Header;
