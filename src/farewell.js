// 로그아웃 마침 화면의 글과 숫자 한 벌 — 지우기 전에 떠 두는 사본, 머문 시간, 인사 둘째 줄, 날씨 네 칸. 저장소·DB·화면을 부르지 않는다.
import { describeWeather, getTimeOfDay } from './greeting.js';
import { kstIsoOf } from './meToday.js';

const HOUR = 3600000;
const kstHourOf = (t) => Number(kstIsoOf(t).slice(11, 13));
const hhmm = (t) => kstIsoOf(t).slice(11, 16);

/** 지우기 전에 부른다 — 화면에 쓸 것만 기억에 뜬다. 작업자로 고른 사람만 배·양하나 선적·호기를 적는다. */
export function farewellSnapshot({ name, role = '', workChoice = null, route = null, voyages = {}, lastPlace = null, equip = '', loginAt = 0, now = Date.now() }) {
  const vk = (workChoice && workChoice.mode === 'work' && workChoice.voyageKey) || '';
  const info = (vk && voyages[vk] && voyages[vk].info) || {};
  let mode = '';
  if (vk && route && route.name === 'voyage' && route.voyageKey === vk) mode = route.mode || '';
  if (vk && !mode && lastPlace && lastPlace.name === name && lastPlace.voyageKey === vk) mode = lastPlace.mode || '';
  return {
    name, role,
    ship: vk ? String(info.vsl || '') : '',
    mode: mode === 'loading' ? '선적' : mode === 'discharge' ? '양하' : '',
    equip: vk ? String(equip || workChoice.equip || '') : '',
    loginAt: Number(loginAt) || 0,
    logoutAt: now,
  };
}

/** 머문 시간 — 로그인 때를 모르거나 앞뒤가 안 맞거나 24시간이 넘으면(로그아웃을 잊은 때) 시간을 말하지 않는다. */
export function stayOf(loginAt, logoutAt) {
  const mins = loginAt > 0 ? Math.floor((logoutAt - loginAt) / 60000) : 0;
  if (!(mins > 0 && mins <= 1440)) return { lamps: 8, say: '나가시는 길에 등을 켜 두었습니다.', inAt: '', outAt: '' };
  const h = Math.floor(mins / 60), m = mins % 60;
  const len = [h ? `${h}시간` : '', m ? `${m}분` : ''].filter(Boolean).join(' ');
  return { lamps: Math.max(1, h), say: h ? `등 하나가 한 시간, 모두 ${len}입니다.` : `로그인해 계신 시간은 ${len}입니다.`, inAt: hhmm(loginAt), outAt: hhmm(logoutAt) };
}

const kindOf = (code) => (code === undefined || code === null ? 'unknown' : describeWeather(code).kind);
const BY_TIME = { night: '밤늦도록 애쓰셨습니다.', dawn: '부두에 날이 밝았습니다.', day: '오늘도 고맙습니다.', evening: '부두에 해가 졌습니다.' };
/** 하늘빛 — night | dawn | day | evening */
export function skyOf(now) {
  const t = getTimeOfDay(kstHourOf(now));
  return t === 'night' || t === 'dawn' || t === 'evening' ? t : 'day';
}
/** 인사 둘째 줄 — 날씨가 있으면 날씨, 없거나 궂지 않으면 시각 */
export function byeLine(weather, now) {
  const k = kindOf(weather && weather.weatherCode);
  if (k === 'snow') return '눈길 살펴 가십시오.';
  if (k === 'rain' || k === 'drizzle' || k === 'thunder') return '빗길 살펴 가십시오.';
  if (k === 'fog') return '안갯길 살펴 가십시오.';
  if (weather && weather.windSpeed >= 12) return '바람이 셉니다. 살펴 가십시오.';
  return `${BY_TIME[skyOf(now)]} 살펴 가십시오.`;
}

const WORD = { clear: '맑음', partly: '구름', cloudy: '흐림', fog: '안개', drizzle: '이슬비', rain: '비', snow: '눈', thunder: '천둥' };
const wordOf = (code, wind) => {
  const k = kindOf(code);
  if (wind >= 12 && k !== 'rain' && k !== 'snow' && k !== 'thunder') return '강풍';
  return WORD[k] || '—';
};
/** 지금 · 4 · 8 · 12시간 뒤. 날씨를 못 받았으면 빈 목록, 그 시각 예보가 없으면 칸에 «—» */
export function weatherSlots(weather, now) {
  if (!weather) return [];
  return [0, 4, 8, 12].map((h) => {
    const key = kstIsoOf(now + h * HOUR).slice(0, 13);
    const x = h === 0 ? weather : (weather.hourly || []).find((r) => String(r.time).slice(0, 13) === key);
    const has = x && x.temp !== null && x.temp !== undefined && Number.isFinite(Number(x.temp));
    return { label: h ? `${h}시간 뒤` : '지금', temp: has ? `${Math.round(x.temp) || 0}°` : '—', word: has ? wordOf(x.weatherCode, x.windSpeed) : '—' };
  });
}
