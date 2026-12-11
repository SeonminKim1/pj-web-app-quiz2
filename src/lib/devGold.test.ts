import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { createProgressStore } from '../data/progressRepository.ts';
import { useProgressState } from '../hooks/useProgressState.ts';
import { devGoldFloor, withDevGold } from './devGold.ts';
import { initialProgress } from './progress.ts';

afterEach(() => vi.unstubAllEnvs());

describe('devGoldFloor', () => {
  it('값이 없으면 0', () => {
    vi.stubEnv('DEV', true);
    vi.stubEnv('VITE_DEV_GOLD', '');
    expect(devGoldFloor()).toBe(0);
  });

  it('개발 서버에서 VITE_DEV_GOLD가 양의 정수면 그 값', () => {
    vi.stubEnv('DEV', true);
    vi.stubEnv('VITE_DEV_GOLD', '10000');
    expect(devGoldFloor()).toBe(10000);
  });

  it('값이 0·글자·소수면 0', () => {
    vi.stubEnv('DEV', true);
    for (const v of ['0', 'abc', '1.5', '-3']) {
      vi.stubEnv('VITE_DEV_GOLD', v);
      expect(devGoldFloor()).toBe(0);
    }
  });

  it('빌드(DEV false)에서는 값이 있어도 0', () => {
    vi.stubEnv('DEV', false);
    vi.stubEnv('VITE_DEV_GOLD', '10000');
    expect(devGoldFloor()).toBe(0);
  });
});

describe('withDevGold', () => {
  it('적으면 floor로 올리고, 많으면 같은 객체', () => {
    const p = { ...initialProgress(), gold: 50 };
    expect(withDevGold(p, 10000).gold).toBe(10000);
    const rich = { ...p, gold: 20000 };
    expect(withDevGold(rich, 10000)).toBe(rich);
    expect(withDevGold(p, 0)).toBe(p);
  });
});

describe('useProgressState와 개발 골드', () => {
  it('켜져 있으면 불러올 때 골드를 채우고, 저장은 처음 바뀔 때', () => {
    vi.stubEnv('DEV', true);
    vi.stubEnv('VITE_DEV_GOLD', '10000');
    const store = createProgressStore({ storage: null });
    store.save({ ...initialProgress(), gold: 50 });
    const { result } = renderHook(() => useProgressState(store));
    expect(result.current.progress.gold).toBe(10000);
    expect(store.load().gold).toBe(50);
    act(() => {
      result.current.recordCorrect({ topicId: 'nonsense', itemId: '1' });
    });
    expect(store.load().gold).toBe(10010);
  });

  it('꺼져 있으면 저장된 골드 그대로', () => {
    vi.stubEnv('VITE_DEV_GOLD', '');
    const store = createProgressStore({ storage: null });
    store.save({ ...initialProgress(), gold: 50 });
    const { result } = renderHook(() => useProgressState(store));
    expect(result.current.progress.gold).toBe(50);
  });
});
