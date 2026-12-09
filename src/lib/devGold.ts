// 개발 서버(npm run dev)에서 골드를 채우는 값. .env.development의 VITE_DEV_GOLD를 읽는다.
// 빌드에서는 import.meta.env.DEV가 false라 0이 되고, 테스트는 이 파일을 읽지 않아 0이다.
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
