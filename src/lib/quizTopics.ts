import type { PlayMode, QuizTopic, QuizTopicId } from '../types/quiz.ts';
import { MBTI_REWARDS, NONSENSE_REWARDS } from './rewards.ts';

/** 퀴즈 데이터 JSON 형식 버전. 필드 의미가 바뀌면 올리고, 앱은 다른 버전이면 에러 화면을 보여 준다. */
export const QUIZ_DATA_VERSION = 1;

/** 카테고리 단위가 아닌 주제는 이 수 이상 문제가 있어야 플레이할 수 있다(한 판 규칙은 게임 기능에서 확정). */
export const PLAYABLE_MIN_COUNT = 30;

/**
 * 주제 설정 목록. 이 순서로 manifest에 나열한다.
 * 주제를 추가할 때 data/<id>.json과 여기 한 덩어리를 함께 추가한다(CLAUDE.md "고유 모듈"의 quizTopics, docs/development.md "새 주제 추가하기").
 */
export const QUIZ_TOPICS: readonly QuizTopic[] = [
  {
    id: 'nonsense',
    label: '넌센스',
    play: ['typing'],
    hints: [
      { type: 'text', paid: false },
      { type: 'revealLetter', paid: true },
      { type: 'text', paid: true },
    ],
    round: { byCategory: false, stageSize: 10 },
    titles: {
      levels: [
        { name: '넌센스 새싹', min: 0 },
        { name: '말장난 꿈나무', min: 10 },
        { name: '웃음 사냥꾼', min: 30 },
        { name: '센스 장인', min: 60 },
        { name: '아재개그 박사', min: 120 },
        { name: '넌센스 달인', min: 250 },
        { name: '넌센스 전설', min: 400 },
      ],
      master: '넌센스 정복자',
    },
    rewards: { byStage: NONSENSE_REWARDS },
    share: { prefix: 'q', card: 'question' },
  },
  {
    id: 'mbti',
    label: 'MBTI',
    play: ['mbtiAxes'],
    // 축 공개: 앞 축부터 하나씩 정답 글자를 고정한다(E/I → S/N → T/F).
    hints: [
      { type: 'revealLetter', paid: false },
      { type: 'revealLetter', paid: true },
      { type: 'revealLetter', paid: true },
    ],
    // 카테고리 하나(16유형이 한 번씩)가 한 스테이지.
    round: { byCategory: true, size: 16 },
    titles: {
      levels: [
        { name: '성향 구경꾼', min: 0 },
        { name: '눈치 새내기', min: 10 },
        { name: '성향 탐정', min: 25 },
        { name: '유형 감별사', min: 45 },
        { name: '마음 읽기 고수', min: 70 },
        { name: '성격 박사', min: 95 },
      ],
      master: 'MBTI 마스터',
    },
    rewards: { byCategory: MBTI_REWARDS },
    // 문제 문장이 길어(69~90자) 카드에 들어가지 않으므로 MBTI 공통 카드를 쓴다.
    share: { prefix: 'm', card: 'topic' },
  },
];

const TOPIC_IDS: ReadonlySet<string> = new Set(
  QUIZ_TOPICS.map((topic) => topic.id),
);

/** 공유 링크가 있는 주제(QUIZ_TOPICS 순서). */
export type ShareTopic = QuizTopic & { share: NonNullable<QuizTopic['share']> };

export const SHARE_TOPICS: readonly ShareTopic[] = QUIZ_TOPICS.filter(
  (topic): topic is ShareTopic => topic.share !== undefined,
);

/** 공유 주소 앞부분(q, m)으로 주제를 찾는다. */
export function findShareTopic(prefix: string): ShareTopic | undefined {
  return SHARE_TOPICS.find((topic) => topic.share.prefix === prefix);
}

/** 값이 등록된 주제 id인지 확인한다. */
export function isQuizTopicId(value: unknown): value is QuizTopicId {
  return typeof value === 'string' && TOPIC_IDS.has(value);
}

/** 주제 id로 설정을 찾는다. 목록에 없는 id는 타입상 들어올 수 없다. */
export function getQuizTopic(id: QuizTopicId): QuizTopic {
  const found = QUIZ_TOPICS.find((topic) => topic.id === id);
  if (!found) {
    // QuizTopicId와 QUIZ_TOPICS가 어긋났을 때만 온다(테스트로 막는다).
    throw new Error(`알 수 없는 주제 id: ${id}`);
  }
  return found;
}

/** 데이터·생성 파일 이름(<주제 id>.json). */
export function getQuizTopicFileName(id: QuizTopicId): string {
  return `${id}.json`;
}

/** 지금 구현된 풀이 방식 부품. 부품을 만들면 여기에 추가한다. */
const IMPLEMENTED_PLAY_MODES: ReadonlySet<PlayMode> = new Set([
  'typing',
  'mbtiAxes',
]);

/** 화면에서 들어갈 수 있는 주제인지: 기본 풀이 방식(play[0])이 구현된 부품이어야 한다. */
export function isEnterableTopic(topic: QuizTopic): boolean {
  const main = topic.play[0];
  return main !== undefined && IMPLEMENTED_PLAY_MODES.has(main);
}

/** 주소의 주제 id가 들어갈 수 있는 주제인지(스테이지형·카테고리 단위 모두). */
export function isEnterableTopicId(id: string | undefined): boolean {
  return (
    findStageTopic(id) !== undefined || findCategoryTopic(id) !== undefined
  );
}

/** 고정 스테이지로 나뉘는 주제(카테고리 단위가 아님). */
export type StageTopic = QuizTopic & {
  round: { byCategory: false; stageSize: number };
};

/**
 * 주소의 주제 id로 화면에서 들어갈 수 있는 스테이지형 주제를 찾는다.
 * 등록되지 않았거나, 기본 풀이 방식이 아직 없거나, 카테고리 단위 주제면 undefined.
 */
export function findStageTopic(id: string | undefined): StageTopic | undefined {
  if (!isQuizTopicId(id)) return undefined;
  const topic = getQuizTopic(id);
  if (!isEnterableTopic(topic) || topic.round.byCategory) return undefined;
  return topic as StageTopic;
}

/** 그 주제의 문장 힌트(text) 단계 수 = 문제마다 쓸 수 있는 hints 최대 개수. */
export function textHintCount(topic: QuizTopic): number {
  return topic.hints.filter((step) => step.type === 'text').length;
}

/** 카테고리로 나뉘는 주제(카테고리 하나의 문제 size개가 한 판). */
export type CategoryTopic = QuizTopic & {
  round: { byCategory: true; size: number };
};

/**
 * 주소의 주제 id로 화면에서 들어갈 수 있는 카테고리 단위 주제를 찾는다(findStageTopic과 짝).
 * 등록되지 않았거나, 기본 풀이 방식이 아직 없거나, 스테이지형 주제면 undefined.
 */
export function findCategoryTopic(
  id: string | undefined,
): CategoryTopic | undefined {
  if (!isQuizTopicId(id)) return undefined;
  const topic = getQuizTopic(id);
  if (!isEnterableTopic(topic) || !topic.round.byCategory) return undefined;
  return topic as CategoryTopic;
}

/**
 * 보상을 주는 판의 이름(잠긴 모자 안내, 설계 D10·D23). 보상 표에서 거꾸로 찾는다.
 * 스테이지 주제는 "3스테이지", 카테고리 주제는 "MBTI 일상". 어느 표에도 없으면 없음.
 */
export function rewardSourceLabel(id: string): string | undefined {
  for (const topic of QUIZ_TOPICS) {
    const table = topic.rewards;
    if (!table) continue;
    if ('byStage' in table) {
      const index = table.byStage.indexOf(id);
      if (index >= 0) return `${index + 1}스테이지`;
    } else {
      const name = Object.keys(table.byCategory).find(
        (category) => table.byCategory[category] === id,
      );
      if (name !== undefined) return `${topic.label} ${name}`;
    }
  }
  return undefined;
}
