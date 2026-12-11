// 개발 서버(npm run dev)에서 골드를 채우는 값. .env.development의 VITE_DEV_GOLD를 읽는다.
// 빌드에서는 import.meta.env.DEV가 false라 0이다. 테스트(vitest)는 DEV가 true지만
// .env.development를 읽지 않아 값이 없으니 0이다. 셸이나 .env.local·.env.test에 값을 두면 켜진다.
import type { Progress } from '../types/progress.ts';

/** 개발 서버에서 채울 골드. 꺼져 있거나 값이 양의 정수가 아니면 0. */
export function devGoldFloor(): number {
  if (!import.meta.env.DEV) return 0;
  const n = Number(import.meta.env.VITE_DEV_GOLD);
  return Number.isInteger(n) && n > 0 ? n : 0;
}

/** 골드가 floor보다 적으면 floor로 올린 진행. 이미 많으면 같은 객체를 돌려준다. */
export function withDevGold(progress: Progress, floor: number): Progress {
  return progress.gold < floor ? { ...progress, gold: floor } : progress;
}
