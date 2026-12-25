// 보는 호기(viewCrane.js)를 화면이 따라 그리게 하는 훅 — 보는 중이 아니면 ''.
import { useSyncExternalStore } from 'react';
import { subscribeViewCrane, viewCraneNow } from './viewCrane.js';
export const useViewCrane = () => useSyncExternalStore(subscribeViewCrane, viewCraneNow, () => '');
