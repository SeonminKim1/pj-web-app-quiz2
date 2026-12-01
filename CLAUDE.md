# CLAUDE.md

이 프로젝트에만 해당하는 내용만 둔다. 사용법·빌드 단계·데이터 레시피는 `README.md`가 기준이다.

## 프로젝트 개요

"게임 놀이터": 넌센스 퀴즈 546문제와 MBTI 퀴즈 112문제를 스테이지로 풀고, 어느 문제든 링크(넌센스 `/q/<id>/`, MBTI `/m/<id>/`)로 단톡방에 낼 수 있는 웹앱. 사용자가 고른 방해꾼 동물이 풀이를 훼방 놓는다(시간 제한 없음). 무료, 광고(Google AdSense) 수익 예정.

- 스택: React + TypeScript(Vite) + react-router, CSS Modules. 서버·DB 없는 정적 사이트.
- 이전 저장소 `web-app-quiz`(비공개)에서 넌센스 주제와 MBTI 데이터를 옮겨 왔다. 필요한 정보는 거기서 가져와 쓰되 이 저장소만으로 돌아가게 옮겨 둔다(아래 Skill routing "Old repo"). 남은 개발 할 일은 `TODOS.md`.
- 정식 주소: https://quiz-noriteo.netlify.app (`site.config.json`의 `SITE_ORIGIN`. 첫 링크를 보낸 뒤에는 바꾸지 않는다)

## 요청은 /request, 기획·디자인은 Notion

- **요청**: 사용자가 바꾸고 싶은 것을 말하면(기능, 수치·규칙, 디자인, 버그, 문제 추가) `/request`(`.claude/skills/request/SKILL.md`)로 처리한다. 요청 한 건 = GitHub 이슈 한 장(요청서: 원문, 문답, 처리 경로, 처리 기록). 갈래(아이디어·큰 기획·작은 기획·디자인·버그·콘텐츠)는 스킬의 표를 따르고, **표에 없거나 애매하면 정하지 말고 사용자에게 묻는다.** 문서 반영 뒤 사용자가 확인해야 코드로 간다.
- **기획·디자인 문서**: 원본은 Notion "게임 놀이터"(https://app.notion.com/p/429347b9722481039065e54009801f0c), Notion MCP로 읽고 쓴다. 기획서(개요, 콘셉트, 콘텐츠 규칙, 기능 지도, 원칙, 지표, 열린 질문) / 디자인 가이드(전체에 걸친 색·글꼴·모양·그림·움직임·접근성) / 기능 DB(앱의 한 영역 = 페이지 하나: 풀이, 힌트와 골드, 방해꾼, 공유, 칭호, 스테이지 목록, 스티커첩 보상, 모자, 놀이터. 속성 `상태` 운영 중 · 만드는 중).
- 한 내용은 한 곳에만 쓴다. 기능별 규칙·수치는 기능 페이지, 여러 기능에 걸친 것만 기획서·디자인 가이드.
- Notion에는 기획·디자인만 쓴다. 이슈·PR 번호, 브랜치, 파일 경로, 구현 방법은 쓰지 않는다. 저장소에는 기획·디자인 문장을 두지 않는다(코드, `docs/eng/` 구현 기록, `TODOS.md` 기술 부채만).
- 기능을 만들거나 고치기 전에 해당 기능 페이지와 기획서·디자인 가이드를 읽는다. 코드와 Notion이 다르면 사용자에게 묻는다.
- 코드 주석의 "설계 Dn"·"Sn"은 Notion 기능 페이지의 같은 번호다. 번호는 바꾸지 않는다. "Rn"과 구현 결정은 `docs/eng/<기능>.md`다.
- 개발 중 나온 기능 아이디어·디자인 개선 후보는 GitHub 이슈(`idea` 또는 `디자인` 라벨, 요청서 형식)로, 기술 부채는 `TODOS.md`에 적는다.

## 명령

```sh
npm run dev            # 데이터·글꼴 생성 후 Vite
npm run lint           # oxlint --deny-warnings
npm run format:check
npm run typecheck      # tsc -b
npm test               # vitest run
npm run build          # 데이터 → 글꼴 → 앱 → OG 페이지 → 서비스 워커 → dist 검사
```

커밋 전에 lint, format:check, typecheck, test를 모두 통과시킨다.

## 고유 모듈

- `data/nonsense.json`: 문제 데이터의 기준. `scripts/quiz-data/`가 검사하고 `public/data/quiz/`(생성물, 커밋 안 함)를 만든다.
- `data/share/published-ids.json`(넌센스), `data/share/mbti-published-ids.json`(MBTI): 주제별 공개 id 등록부(`scripts/share/topics.ts`). 추가만 하고 손으로 고치지 않는다(`npm run register-ids`). 공개한 문제의 정답은 바꿀 수 없다.
- `scripts/og/`, `scripts/og-pages.ts`: 공유 문제마다 `dist/<q|m>/<id>/index.html`과 카드 PNG(satori + resvg, Jua TTF 동봉). 넌센스는 문제 문장 카드, MBTI는 공통 카드 한 장(문제는 미리보기 설명 줄). 주제 설정 `share.card`.
- `src/lib/quizTopics.ts`: 주제 설정(풀이 방식, 힌트 단계, 한 판 단위, 칭호 표, 보상 표, 공유 주소). 주제마다 화면 코드를 따로 만들지 않고 공유 부품을 골라 쓴다. 화면은 주제 id가 아니라 설정으로 분기한다.
- MBTI(`data/mbti.json`): 풀이 방식 `mbtiAxes`(`src/lib/mbti.ts`, `MbtiAxesPicker`), 카테고리 하나(16유형 한 번씩) = 스테이지 하나(`/topics/mbti/categories/<번호>`), ⓘ 설명 `MbtiGuide`.
- 스티커첩 보상(기획·디자인: Notion 기능 "스티커첩 보상"·"모자"·"놀이터", 구현 기록 `docs/eng/rewards-playground.md`): 판(스테이지·카테고리)을 다 풀면 받는 보상. 보상 목록 `src/lib/rewards.ts`(보상 id는 진행 `earnedRewards`에 남으므로 이름을 바꾸거나 지우지 않는다), 칸 계산 `src/lib/album.ts`, 받기 기록 `src/hooks/useClaimRewards.ts`(판 목록 hook `useTopicStages`·`useTopicCategories`·`useTopicRounds`가 불러, 목록·풀이·첫 화면·문제 하나 화면에서 기록. 방해꾼 시트와 놀이터는 `ClaimTopics`로 모든 주제를 읽어 기록), 그림 `src/components/RewardArt.tsx`. 넌센스 스테이지 목록과 MBTI 카테고리 목록은 같은 `StickerAlbum`을 쓰고(목록 제목은 화면이 `heading`으로 넘긴다. 디자인 Notion 기능 "스테이지 목록", 구현 기록 `docs/eng/stage-cells.md`), 새 보상은 결과 카드 `StageResult`, 결과로 못 본 보상은 `CollectedSheet`가 보여 준다.
  - 모자: 진행 `equipped`(동물별 모자 id), 규칙 `hatOf`·`equipHat`(`src/lib/progress.ts`, 받은 모자만 씌운다), 고르기 `HatRow`(방해꾼 시트 `PetPicker` 안, 잠긴 모자의 판 이름은 `quizTopics.ts`의 `rewardSourceLabel`), 그리기 `PetPortrait`의 `hat`(`RewardArt`의 `HatShape`). 내 동물 그림에만 넘기고 앱 아이콘·공유 카드에는 넘기지 않는다.
  - 놀이터(`/playground`, `src/pages/YardPage.tsx`. 풀이 화면 위쪽 띠 `Playground.tsx`와는 다르다): 마당 6칸 `YardScene`, 아래 탭(내 물건·상점·모자) `ItemShelf`. 진행 `ownedItems`(산 물건)·`placed`(칸 → 물건 id), 규칙 `buyItem`·`placeItem`·`unplaceItem`·`unseenYardItems`(`src/lib/progress.ts`), 상점 목록·값·기본 물건·좋아하는 동물 `SHOP_ITEM_IDS`·`SHOP_PRICE`·`STARTER_ITEM_ID`·`likedBy`(`src/lib/rewards.ts`). 한 번도 놓지 않았으면 기본 물건이 0번 칸에 있고, 다 치운 빈 `placed`는 지우지 않는다. 마당 동물 움직임은 `src/hooks/useYardMotion.ts`(네 마리를 rAF 하나로), 자리·범위·일정 계산은 `pestMotion.ts`의 순수 함수 `standingPoint`·`yardBounds`·`nextYardLeg`·`yardRestMs`. 동물 자리는 CSS가 아니라 이 hook이 정한다.
- 방해꾼: 규칙·대사 `src/lib/pest.ts`, 동물 `src/lib/pestAnimals.ts`, 움직임 계산(순수 함수) `src/lib/pestMotion.ts`, 상태 `src/hooks/usePest.ts`(reducer), 프레임 루프 `src/hooks/usePestMotion.ts`, 그리기 `src/components/PestLayer.tsx`. 몸 모양 `figurePose`(`pestMotion.ts`)는 마당 동물과 같이 쓴다. 동작 줄이기 확인은 `prefersReducedMotion`(`src/lib/reducedMotion.ts`) 한 곳에서 읽고(동전·골드 숫자·스티커첩 스크롤도 이것을 쓴다), 두 움직임 hook은 `src/hooks/useReducedMotion.ts`로 기기 설정을 따라가서 보는 도중에 바꿔도 바로 멈추거나 다시 움직인다.
- PWA: `public/manifest.webmanifest`, 아이콘 `scripts/app-icon.ts` → `public/icons/`, 서비스 워커 본문 `scripts/sw/worker.js` → 빌드가 `dist/sw.js`로(`scripts/sw.ts`).
- 안드로이드(TWA, 패키지 `com.quiznoriteo.app`): `android/` (Bubblewrap 설정·스토어 자료, 절차는 `android/README.md`). 개인정보처리방침 `/privacy`(`src/pages/PrivacyPage.tsx`)는 저장·통계·공유·광고를 바꿀 때 같이 고친다.
- 에러 코드: `docs/errors.md`.

## 서비스 요구사항

코드를 고칠 때 늘 지키는 제약이다(Notion을 못 읽는 세션에서도 지킨다).

- **정적 서비스**: 서버 없이 정적 파일만 배포한다. 진행 상황(푼 문제, 골드, 설정)은 이 기기 `localStorage`에만 저장한다.
- **게임 규칙·수치**(골드, 힌트, 방해꾼 동작, 칭호, 보상): Notion 기능 페이지가 기준이고, 코드의 값은 `src/lib/quizTopics.ts`·`src/lib/pest.ts`·`src/lib/rewards.ts`에 있다. 여기에 다시 적지 않는다.
- **움직임 줄이기**: 기기 설정이 켜져 있으면 방해꾼·마당 동물·애니메이션이 움직이지 않는다.
- **모바일 우선**: 360px 폭 세로 화면 기준, 터치 영역 44px 이상, 데스크톱에서도 깨지지 않게.
- **개인정보**: 원본 데이터의 Slack ID·실명·사내 전용 문제는 저장소와 앱에 넣지 않는다. `data/raw/`, `data/excluded/`는 커밋하지 않는다. 저장소가 공개이므로 커밋 작성자 이메일은 GitHub noreply 주소를 쓴다.
- **광고 정책 준수 콘텐츠**: 혐오·차별·선정성 문제는 넣지 않는다. 특정 집단을 소재로 한 말장난도 제외한다.
- **저작권**: 출처·이용 허락이 확인되지 않은 이미지·에셋·글꼴은 넣지 않는다(글꼴은 OFL).

## 배포와 트래커

- 저장소: https://github.com/SeonminKim1/pj-web-app-quiz2 (공개)
- 배포: `main`에 push → Netlify가 `npm run build`로 자동 배포(`netlify.toml`). 끌어다 놓기·CLI 배포는 정식 사이트에 쓰지 않는다.
- 이슈 트래커: GitHub Project `SeonminKim1` #4 (`pj-web-app-quiz`). 요청서 이슈는 등록할 때 Todo, 작업 중 In Progress, PR 머지로 닫히면 Done. 요청서 없이 한 작업도 끝나면 이슈로 남긴다. 라벨: `기획`·`디자인`·`콘텐츠`·`bug`·`idea`.

## Skill routing

When the user's request matches an available skill, invoke it via the Skill tool. gstack is set to `proactive: all`, so any matching gstack skill may run without being typed.

**Required (not optional):** these steps run through the named skill, not an ad-hoc substitute (curl, a hand-written browser script, a manual checklist). Skip one only when the user says so, and say in the report which one was skipped and why.

| When                                                                  | Skill (required)                                      |
| --------------------------------------------------------------------- | ----------------------------------------------------- |
| Before building a new feature or topic (new `feat/` branch)           | /plan-eng-review (or /autoplan for the full pipeline) |
| Checks before every commit                                            | /verify                                               |
| UI changed (`src/components`, `src/pages`, CSS, icons), before the PR | /design-review                                        |
| Checking behavior in a browser, finding bugs                          | /qa (report only: /qa-only), not /browse alone        |
| Every PR                                                              | /ship (it runs the review, the docs audit and the PR) |
| After a production deploy (merge to `main`)                           | /canary on https://quiz-noriteo.netlify.app           |

Also use when they match:

- Product ideas, brainstorming, "is this worth building" → /office-hours
- Strategy or scope → /plan-ceo-review; UX plan → /plan-design-review
- Reviewing a diff or branch outside /ship → /review
- Security concerns → /cso
- Performance → /benchmark
- Docs out of date outside /ship → /document-release

**Where each skill's output goes (위 "요청은 /request, 기획·디자인은 Notion"):** gstack skills write their docs to `~/.gstack/projects/` or the repo by default. For skills in the Notion rows, after the skill finishes, put its decisions into Notion in plain words (no paths, branches or PRs), and do not commit planning or design text to the repo.

| 분류             | 스킬                                                                                                           | 결과를 두는 곳                                                                     |
| ---------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| 기획             | /office-hours, /plan-ceo-review                                                                                | 정한 내용은 기능 페이지·기획서, 아직 안 정한 아이디어는 이슈(`idea`)               |
| 기획             | /spec                                                                                                          | 쓰지 않는다. 요청서 이슈는 /request가 만든다                                       |
| 디자인           | /plan-design-review, /design-shotgun(고른 시안과 이유)                                                         | Notion 기능 페이지의 디자인 부분                                                   |
| 디자인           | /design-consultation                                                                                           | Notion 디자인 가이드(`DESIGN.md`를 만들지 않는다). 토큰 값은 `src/index.css`       |
| 기획+디자인+개발 | /autoplan                                                                                                      | CEO·디자인 결과는 Notion, eng 결과는 `docs/eng/<기능>.md`                          |
| 개발             | /plan-eng-review                                                                                               | `docs/eng/<기능>.md` (구현 결정 R·D번호. 기획·디자인 결정은 Notion을 가리킨다)     |
| 개발(코드 고침)  | /design-review                                                                                                 | 코드. 이번에 고치지 않은 디자인 지적은 이슈(`디자인` 라벨), 기술 지적은 `TODOS.md` |
| 개발             | /verify, /review, /ship, /qa, /qa-only, /canary, /cso, /benchmark, /health, /retro                             | 저장소·GitHub만. Notion에 쓰지 않는다                                              |
| 개발(문서)       | /document-release                                                                                              | README·CLAUDE.md·`docs/eng/`만. 기획·디자인 문장을 저장소에 다시 쓰지 않는다       |
| 해당 없음        | iOS 스킬(/ios-*), /devex-review, /plan-devex-review, /benchmark-models, /ubicloud, /setup-gbrain, /sync-gbrain | 이 프로젝트에서 쓰지 않는다                                                        |

요청 접수·처리는 gstack 스킬이 아니라 프로젝트 스킬 `/request`가 맡는다. gstack 스킬은 `/request`의 갈래 표에서 부른다.

**Old repo:** `~/Vscode/web-app-quiz` may be used as a source (specs, data, past designs) when quiz2 lacks something. Port what is needed into quiz2's own files so quiz2 stands alone; never depend on or point to the old repo.

**Hooks (`.claude/settings.json`):**

- `.claude/hooks/log-skill.sh` writes one line per skill use to `.gstack/skill-log.jsonl` (git-ignored): `by: "claude"` (Skill tool), `by: "read"` (a `SKILL.md` read directly; subagents use skills this way), `by: "user"` (typed `/command`). `agent`/`agent_type` say which subagent, when the hook input has them.
- `.claude/hooks/skill-nudge.sh` reminds after `gh pr merge` (/canary), a fresh commit (made in the last 2 minutes) with UI files, test files not counted (/design-review), and a new `feat/` or `feature/` branch (/plan-eng-review).
- To answer "which skills ran", read `.gstack/skill-log.jsonl` together with gstack's own `~/.gstack/projects/web-app-quiz2/timeline.jsonl` (skill start/end, including runs inside subagents).

## Health Stack

- typecheck: npm run typecheck
- lint: npm run lint
- test: npm test
- deadcode: npx --yes knip
