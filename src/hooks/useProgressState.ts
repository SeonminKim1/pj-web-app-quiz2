// 앱 전체가 공유하는 진행 상태(골드·푼 문제·연 힌트). App.tsx의 ProgressProvider가 Context로 내려 준다.
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  createProgressStore,
  type ProgressStore,
} from '../data/progressRepository.ts';
import {
  claimRewards as applyClaimRewards,
  buyItem as applyBuyItem,
  equipHat as applyEquipHat,
  placeItem as applyPlaceItem,
  unplaceItem as applyUnplaceItem,
  markRewardsSeen as applyMarkRewardsSeen,
  openHint as applyOpenHint,
  openedHintCount,
  recordCorrect as applyRecordCorrect,
} from '../lib/progress.ts';
import { devGoldFloor, withDevGold } from '../lib/devGold.ts';
import type { Progress } from '../types/progress.ts';
import type { ProgressContextValue } from './progressContext.ts';

/** 진행 상태와 바꾸는 동작. 바뀔 때마다 바로 저장한다. store가 없으면 브라우저 저장소. */
export function useProgressState(
  givenStore?: ProgressStore,
): ProgressContextValue {
  const store = useMemo(
    () => givenStore ?? createProgressStore(),
    [givenStore],
  );
  const [progress, setProgress] = useState<Progress>(() => {
    const loaded = store.load();
    // 개발 서버에서만 골드를 채운다(빌드·테스트에서는 floor가 0이라 그대로).
    const topped = withDevGold(loaded, devGoldFloor());
    if (topped !== loaded) store.save(topped);
    return topped;
  });
  // 같은 렌더 안에서 동작이 연달아 불려도 최신 값을 쓰도록 ref에도 둔다(연타 대비).
  const latest = useRef(progress);

  const commit = useCallback(
    (next: Progress) => {
      latest.current = next;
      setProgress(next);
      store.save(next);
    },
    [store],
  );

  const recordCorrect = useCallback<ProgressContextValue['recordCorrect']>(
    ({ topicId, itemId }) => {
      const result = applyRecordCorrect({
        progress: latest.current,
        topicId,
        itemId,
      });
      if (result.progress !== latest.current) commit(result.progress);
      return result.goldEarned;
    },
    [commit],
  );

  const openHint = useCallback<ProgressContextValue['openHint']>(
    ({ topicId, itemId, step, paid }) => {
      const opened = openedHintCount({
        progress: latest.current,
        topicId,
        itemId,
      });
      if (step !== opened) return false;
      const result = applyOpenHint({
        progress: latest.current,
        topicId,
        itemId,
        paid,
      });
      if (!result.ok) return false;
      commit(result.progress);
      return true;
    },
    [commit],
  );

  const claimRewards = useCallback<ProgressContextValue['claimRewards']>(
    ({ topic, rounds }) => {
      const next = applyClaimRewards({
        progress: latest.current,
        topic,
        rounds,
      });
      if (next !== latest.current) commit(next);
    },
    [commit],
  );

  const markRewardsSeen = useCallback<ProgressContextValue['markRewardsSeen']>(
    (ids) => {
      const next = applyMarkRewardsSeen({ progress: latest.current, ids });
      if (next !== latest.current) commit(next);
    },
    [commit],
  );

  const equipHat = useCallback<ProgressContextValue['equipHat']>(
    (pet, hatId) => {
      const next = applyEquipHat({ progress: latest.current, pet, hatId });
      if (next !== latest.current) commit(next);
    },
    [commit],
  );

  const buyItem = useCallback<ProgressContextValue['buyItem']>(
    (itemId) => {
      const result = applyBuyItem({ progress: latest.current, itemId });
      if (result.ok) commit(result.progress);
      return result;
    },
    [commit],
  );

  const placeItem = useCallback<ProgressContextValue['placeItem']>(
    (itemId, cell) => {
      const next = applyPlaceItem({ progress: latest.current, itemId, cell });
      if (next !== latest.current) commit(next);
    },
    [commit],
  );

  const unplaceItem = useCallback<ProgressContextValue['unplaceItem']>(
    (cell) => {
      const next = applyUnplaceItem({ progress: latest.current, cell });
      if (next !== latest.current) commit(next);
    },
    [commit],
  );

  return useMemo(
    () => ({
      progress,
      recordCorrect,
      openHint,
      claimRewards,
      markRewardsSeen,
      equipHat,
      buyItem,
      placeItem,
      unplaceItem,
    }),
    [
      progress,
      recordCorrect,
      openHint,
      claimRewards,
      markRewardsSeen,
      equipHat,
      buyItem,
      placeItem,
      unplaceItem,
    ],
  );
}
