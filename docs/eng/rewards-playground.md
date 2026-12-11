# 구현 기록: 스티커첩 보상과 놀이터

기획(문제, 전제, 고른 방향, 성공 기준)과 디자인 결정(D4~D25, D28·D31·D32·D33, D38~D40, D45, D47처럼 화면에 보이는 것)은 Notion "게임 놀이터 › 기능"의 페이지(스티커첩 보상, 모자, 놀이터)에 **같은 D번호로** 있다. 코드 주석의 "설계 Dn"은 그 번호다. 이 파일에는 구현 결정(eng review)만 남긴다.

# Eng review (/plan-eng-review, 2026-11-20)

Target: `docs/eng/rewards-playground.md` (스티커첩 보상과 놀이터 꾸미기, Approach A + 동물 반응). Reviewer: Claude (plan-eng-review).

## Scope record

feature answers: none proposed (scope kept as approved in /office-hours); structure: B Smaller arrangement (D1, user answer 2026-11-20); accepted scope: Approach A + 동물 반응 as written, arranged as about 17 files with 4 new modules — `src/lib/rewards.ts` (reward table + shop items + likedBy), PetPortrait `hat` prop (no separate art file), sticker look as one shared CSS used by StageGrid and CategoryGrid, the reward card inside StageResult, and `YardPage` + `useYardPage` + `useYardMotion`; pending remedies: R1 pr-count.

Scope Challenge result: scope accepted as-is (smaller arrangement, no feature cut).

## Scope Challenge findings

1. [INFORMATIONAL] (confidence 9/10) docs/eng/rewards-playground.md:44 — gold figure counts nonsense only. Factual correction, no behavior change: the maximum is 6,610 gold (546 × 10 + 112 × 10 + 30, no hints) [measured arithmetic] against about 1,200 for 8 shop items [estimated]. Recorded; no question.
2. [INFORMATIONAL] (confidence 8/10) docs/eng/rewards-playground.md:106 — the 7 Next Steps never say how many PRs. No ship policy exists, so the default is one PR per wave. → R1 below.
3. Reviewer minors R2-1, R2-2, R2-4, R2-5, R2-6, R2-10 — clarity corrections that change no approved behavior; applied as wording under "Corrections from review" below.
4. Reviewer minors R2-7, R2-8, R2-9 — each is the necessary implementation of an approved contract, so no new approval row: R2-7 keeps rewards and items as inline SVG components (approved: "the yard works offline", Distribution Plan); R2-8 sanitizes the new optional fields instead of failing `isProgress` (approved: "모르는 id … 불러올 때 무시한다"); R2-9 keys sticker cells and the "새 보상!" card off `earnedRewards` (approved: "다시는 빼앗지 않는다" and "다 푼 순간 바로 알린다").

## Corrections from review

- Hats: `PetPortrait` gets a new optional `hat` prop, default none, so the app icon (`AppIcon`, headOnly) and the build-time OG card stay as they are. The head slot is new work.
- MBTI titles: the title table moves into topic config (`titles: TitleTable | undefined` in `quizTopics.ts`, today `titles: boolean`), and `titles.ts` keeps only `titleFor`; screens never branch on topic id.
- Privacy: check `/privacy` (`PrivacyPage.tsx`) against the four new stored fields and update its wording if it no longer covers them.
- Naming: the new page is `YardPage` (route `/playground`); the existing `src/components/Playground.tsx` (the strip on the play screen) keeps its name.
- The reaction is cheap once the yard loop exists; the loop itself is new work (supersedes "목표 지점만 바꾸면 되는 작은 일").
- Item examples: liked items are 당근 밭, 도토리 나무, 털실 공, 뼈다귀 장난감 (each obtainable from the shop or a stage reward); 방석 is dropped from the examples.
- Sanitizing: a malformed `earnedRewards` / `ownedItems` / `equipped` / `placed` drops only the bad entries; solved questions and gold stay. Test it.
- Sticker cells show "earned" (from `earnedRewards`), not "fully solved"; "새 보상!" shows only when the reward id was not earned before this completion.
- Art ships as inline SVG components inside the JS bundle (already covered by the `/assets/*.js` precache), never as separate `.svg` files.

## Decision ledger

### R1: PR split

Finding: #2, INFORMATIONAL, confidence 8/10, docs/eng/rewards-playground.md:106, reviewer plan-eng-review
Plan baseline: no PR count stated; project default one PR per wave (no .gstack/ship-policy.json)
Runtime evidence: stacked PRs merged into intermediate branches last time (#19, #20), so every PR must branch from main after the previous one merges
Comparison grid:

| Choice                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Current                       | A                        | B         | C               |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ------------------------ | --------- | --------------- |
| R1 PR split                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | unspecified, pending          | 3 PRs in order from main | 1 PR      | 2 PRs from main |
| Scope (D1)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | approved, Smaller arrangement | unchanged                | unchanged | unchanged       |
| Corrections from review                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | approved as necessary work    | unchanged                | unchanged | unchanged       |
| Question D2:                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| D2 — 몇 개 PR로 나눠 낼까요? Project/branch/task: main에서 시작할 스티커첩 보상과 놀이터 꾸미기. ELI10: 한 PR에 다 넣으면 리뷰가 한 번이지만 아주 커지고, 나누면 PR마다 /ship과 /design-review를 다시 돌립니다. 지난번 겹쳐 쌓은 PR이 main에 안 들어간 일이 있어, 나눌 경우 앞 PR이 merge된 뒤 main에서 새로 브랜치를 땁니다. Stakes if we pick wrong: 너무 크면 리뷰가 얕아지고 배포 전까지 아무것도 못 보며, 너무 잘게 나누면 PR마다 30~60분씩 /ship 비용이 듭니다. Recommendation: A 3 PRs because 각 PR이 혼자서 화면에 보이는 결과(스티커첩, 모자, 놀이터)를 내고 리뷰가 깊어집니다. Note: options differ in kind, not coverage — no completeness score. A) 3 PRs (recommended): ① 스티커첩+보상 계산+저장 필드+새 보상 카드+MBTI 칭호 ② 모자(PetPortrait hat, 씌우기) ③ 놀이터 화면(YardPage, 상점, 칸 놓기, 움직임, 첫 화면 버튼, 개인정보처리방침) (human ~4 days / CC ~3 /ship runs). B) 1 PR (human ~4 days / CC 1 /ship run, very large diff). C) 2 PRs: ① 스티커첩+보상+모자 ② 놀이터 화면. Net: 리뷰 깊이와 배포를 자주 하는 것 대 /ship 횟수. |
| Header: PR 나누기                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Options:                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| A) 3 PRs (recommended)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ① 스티커첩+보상 계산+저장 필드+새 보상 카드+MBTI 칭호 → ② 모자(PetPortrait hat, 씌우기) → ③ 놀이터 화면(YardPage, 상점, 칸 놓기, 움직임, 첫 화면 버튼, 개인정보처리방침). 앞 PR이 main에 merge된 뒤 main에서 다음 브랜치를 땁니다. /ship 3번(PR마다 30~60분).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| B) 1 PR                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 전부 한 PR. /ship 1번이지만 변경이 아주 크고, 놀이터까지 다 될 때까지 배포가 없습니다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| C) 2 PRs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ① 스티커첩+보상+모자 ② 놀이터 화면. /ship 2번. 첫 PR이 꽤 큽니다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

State: approved
Actual answer: A) 3 PRs (D2, AskUserQuestion answer 2026-11-20 session 2)
Accepted scope: 3 PRs in order, each branched from main after the previous one merges: ① 스티커첩+보상 계산+저장 필드+새 보상 카드+MBTI 칭호 ② 모자(PetPortrait hat, 씌우기) ③ 놀이터 화면(YardPage, 상점, 칸 놓기, 움직임, 첫 화면 버튼, 개인정보처리방침). /ship 3번.
History: first asked 2026-11-20 session 1; user deferred the question to clarify something, then said there was nothing to clarify.

## Reality rows

| Row               | Verdict            | Receipt                                                                                                                                                                                                                                                                               |
| ----------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| premise-table     | pass, unverified=1 | 546 nonsense / 112 MBTI / 7 categories [measured: `data/*.json`]; 55 stages = 54 × 10 + 6 [measured: `src/lib/stages.ts:20` slices by 10]; head slot absent [`src/components/PetPortrait.tsx:15-19` props have only `headOnly`]; hats fit all 4 animals = unverified (The Assignment) |
| already-done      | pass               | `git log origin/main` after 2026-11-20: 92e31c5 only, none of the named files touched                                                                                                                                                                                                 |
| surface-check     | pass               | routes checked in `src/App.tsx:57-76` (`/privacy`, `/topics/:topicId/stages/:stageNo`, `/topics/:topicId/categories/:categoryNo`); `/playground` is new and falls to `*` → `/` until PR ③ adds it                                                                                     |
| binding-decisions | pass               | D1 Smaller arrangement, D2 3 PRs, memory no-stacked-prs; nothing in this review overrules them                                                                                                                                                                                        |
| numbers           | pass               | max gold 6,610 [measured arithmetic]; shop ≈ 1,200 [estimated]; topic files 139 KB + 36 KB [measured: `public/data/quiz/`]                                                                                                                                                            |
| deferred-asks     | pass               | no linked issue                                                                                                                                                                                                                                                                       |
| pr-count          | pass               | 3 PRs (D2), /ship ×3 at 30~60 min each; each PR branches from main after the previous merge                                                                                                                                                                                           |

REALITY: premise-table pass unverified=1 (hats fit all 4 animals, T1) src/components/PetPortrait.tsx:15
REALITY: already-done pass origin/main has no commit after 92e31c5 touching named files src/lib/progress.ts:1
REALITY: surface-check pass routes checked, /playground new src/App.tsx:57
REALITY: binding-decisions pass D1, D2, D3, D4 and no-stacked-prs honored docs/eng/rewards-playground.md:299
REALITY: numbers pass 546/112/7 measured, 6,610 gold measured, shop 1,200 estimated data/nonsense.json:1
REALITY: deferred-asks pass no linked issue docs/eng/rewards-playground.md:1
REALITY: pr-count pass 3 PRs from main, /ship x3 at 30-60 min each docs/eng/rewards-playground.md:301

## Section 1: Architecture

```
            topic file (fetch, SW precache /data/quiz/*.json)
                       │
         buildStages / buildCategories  (stages.ts:20, categories.ts:15)
                       │
                       ▼
   claimRewards(progress, topic, rounds) ──► { progress, newlyEarned[] }
     │  reward table: rewards.ts (round no → reward id)          │
     │  rounds completed by solvedSet  ∪  earnedRewards (kept)   │
     ▼                                                           ▼
 ProgressContext.commit ── save ──► localStorage        StageResult "새 보상!" card
     │                                                  (only ids in newlyEarned)
     ├── StageGrid / CategoryGrid sticker cells (earned = earnedRewards)
     ├── PetPortrait hat prop  ◄── equipped[petId]   (PR ②)
     └── YardPage: placed[6], ownedItems, buyItem    (PR ③)
             └── useYardMotion: 4 animals, pestMotion pure fns, likedBy target
```

Findings:

1. [CRITICAL] (confidence 9/10) docs/eng/rewards-playground.md:63 — "진행을 불러올 때마다 … 새로 생긴 것을 기록한다" cannot run at progress load. `useProgressState.ts:23` loads progress with `useState(() => store.load())` and has no quiz data; which items make up stage N is only known after `useTopicFile` fetches the topic file and `buildStages` (`stages.ts:20`) slices it. Necessary implementation of the approved contract (line 63 "이미 푼 사용자도 처음 여는 순간 받고", Success Criteria line 89): a `claimRewards` progress action runs wherever a topic file is ready — stage list, category list, the play page at completion, and YardPage, which loads both topic files (precached by `scripts/sw/config.ts:22`, so offline works). No question: claiming only on list pages would leave the yard empty for a user who opens it first, which breaks the approved criterion.
2. [INFORMATIONAL] (confidence 8/10) docs/eng/rewards-playground.md:67 — under D2 the "씌우기" and "놀이터에 놓기" buttons belong to PR ② and PR ③. PR ① ships the "새 보상!" card with the reward picture and no action button; PR ② adds 씌우기, PR ③ adds 놀이터에 놓기. Sticker cells in PR ① still need every reward picture (26 drawings) because unsolved cells preview their reward (line 66).
3. [INFORMATIONAL] (confidence 8/10) docs/eng/rewards-playground.md:98 — The Assignment (12 hat × animal combos) can overturn premise 3 and with it the reward table. It runs before PR ① fixes the table, not inside PR ②.
4. [INFORMATIONAL] (confidence 8/10) src/lib/progress.ts:146 — gold has one owner today (`openHint`, `recordCorrect` in progress.ts). `buyItem` changes gold, so it lives in progress.ts next to `openHint`; `rewards.ts` holds only data (reward table, shop catalog, `likedBy`) and pure lookups. Avoids split ownership of gold.
5. [INFORMATIONAL] (confidence 7/10) src/hooks/useProgressState.ts:27 — a claim that finds nothing new must return the same progress object and skip `commit`, or an effect that claims on every progress change saves and re-renders in a loop. Same pattern as `recordCorrect` (`if (result.progress !== latest.current) commit(...)`, line 43).
6. [INFORMATIONAL] (confidence 7/10) src/data/localStore.ts:29 — `createLocalStore` only validates (`isValid`), it cannot repair. Sanitizing the four new fields (approved, R2-8) goes in `createProgressStore` as `load: () => sanitizeProgress(store.load())`, and `isProgress` ignores the new fields. "Owned" for sanitizing means recorded sets only (`earnedRewards` ∪ `ownedItems`), never a fresh computation, so a hat or placement is never dropped because quiz data has not loaded yet.

Prior learning applied: progress-version-bump-wipes (confidence 9/10, from 2026-11-19) — keep version 1, optional fields, sanitize.

Design-twice (new module `rewards.ts`): Shape 1 (chosen) is data + pure lookups in `rewards.ts`, state transitions (`claimRewards`, `buyItem`, `equip`, `place`) in progress.ts beside the existing gold rules. Shape 2 puts the transitions inside `rewards.ts` too. Shape 1 hides more behind less: one module owns every gold and progress write, and `rewards.ts` exports a table and three lookups. Red flags: (5) split ownership avoided by finding 4; (8) hand-synced list: `likedBy` is typed `PetId`, and a test checks each animal has exactly one liked item; reward and item ids are stored forever in `earnedRewards`/`ownedItems`, so a test pins the id list (removal or rename fails). The three topic-round hooks (`useTopicStages`, `useTopicCategories`, `useTopicRounds`) already duplicate load + build; the claim goes in one shared hook they all call, not three copies.

Failure per new path: topic file fetch fails on the yard → existing `DataErrorView` with retry; quiz data grows past the table (stage 56) → test fails at build (finding in Section 3), cell shows no sticker; two tabs → see NOT in scope.

Dispositions: 1–6 accepted as necessary implementation of approved contracts (D2 for 2; scope record for 3; D1 for 4); no new question.

## Section 2: Code quality

1. [INFORMATIONAL] (confidence 8/10) src/types/quiz.ts:37 — `titles: boolean` becomes `titles: TitleTable | undefined` (already in Corrections). Callers: `useHomePage.ts:108`, `HomePage.tsx:32`, `StagePlayPage.tsx:114`, `useTitleUp.ts:20`; each passes the table to `titleFor` instead of checking a flag.
2. [INFORMATIONAL] (confidence 7/10) src/components/StageResult.tsx:4 — the props list grows (reward card). Pass one `newReward: RewardView | undefined` prop, not separate flags per reward kind.
3. [INFORMATIONAL] (confidence 7/10) src/hooks/useStageSession.ts:41 — "새 보상!" needs the ids that were new at this completion. `claimRewards` returns `newlyEarned`; the session keeps it in state at the moment of the claim. Reading `earnedRewards` after the fact cannot tell new from old once the list page has claimed.

Shared code: sticker cell CSS shared by StageGrid and CategoryGrid is the approved D1 extraction (two verified callers, `StageGrid.tsx:22`, `CategoryGrid.tsx:16`). No other extraction proposed.

Dispositions: 1–3 accepted as necessary implementation (Corrections; approved "다 푼 순간 바로 알린다"); no new question.

## Section 3: Tests

Framework: vitest (`npm test` = `vitest run`, config in `vite.config.ts`).

```
CODE PATHS                                         USER FLOWS
[+] rewards.ts (new)                               [+] Finish a nonsense stage
  ├── rewardFor(topic, round) stage no / MBTI name  ├── [GAP] last correct → result card "새 보상!" (StagePlay test)
  │   ├── [GAP] table = stages 1-55 + 7 categories   ├── [GAP] replay a completed stage → no card
  │   │         stage 56+ → plain cell               └── [GAP] sticker cell shows earned picture
  │   └── [GAP] ids unique + pinned list           [+] Existing user after update
  └── [GAP] each animal has exactly one likedBy      └── [GAP] v1 progress with solved stages → rewards
[+] progress.ts                                           claimed on first list open
  ├── claimRewards                                 [+] Yard (PR ③)
  │   ├── [GAP] completed rounds recorded (no ids out)├── [GAP] buy → gold down, owned, sheet closes
  │   ├── [GAP] nothing new → same object (no save)  ├── [GAP] insufficient gold → button disabled + "골드 N 모자라요"
  │   └── [GAP] earned kept when stage un-completes  ├── [GAP] place / remove / swap; same item one cell
  ├── buyItem                                        ├── [GAP] leave and return → placements kept
  │   ├── [GAP] ok, insufficientGold, owned          └── [GAP] reduced motion → animals still
  ├── equip / place                                [+] Hats (PR ②)
  │   └── [GAP] unknown or unowned id rejected       └── [GAP] equipped hat on home, play, yard
  └── [★★★ TESTED] recordCorrect/openHint — progress.test.ts
[+] progressRepository.ts
  ├── [★★★ TESTED] isProgress v1 shapes — progressRepository.test.ts
  └── sanitizeProgress
      └── [GAP] CRITICAL bad entry dropped, solved + gold kept
[+] PetPortrait hat prop
  └── [GAP] no hat by default (AppIcon / OG unchanged)
[+] useYardMotion
  └── [GAP] liked item placed → target = item cell (pure fn in pestMotion)

COVERAGE: 2/23 paths tested  |  GAPS: 21 (0 E2E, 0 eval; +1 hat picker, D3)
```

Regression (IRON RULE): existing v1 progress must load with solved and gold unchanged. Exact approved contract (line 64 test sentence) carried forward, no new question.

Tests to add (each with value card in the Test Plan artifact):

- `src/lib/rewards.test.ts`: table covers exactly stages 1–55 and the 7 MBTI category names (D4); a stage beyond the table gets no reward; ids unique and equal a pinned list; one liked item per animal.
- `src/lib/progress.test.ts` (extend): `claimRewards` rows (new, nothing new returns same object, earned kept after a stage loses completion, MBTI category), `buyItem` rows (ok, insufficientGold, owned), `equip`/`place` rejections.
- `src/data/progressRepository.test.ts` (extend): v1 fixture without new fields loads unchanged; malformed `earnedRewards`/`ownedItems`/`equipped`/`placed` keep solved + gold.
- `src/hooks/useStagePlay.test.tsx` or `pages.test.tsx` (extend): completing a stage shows the card once (reward id not in the entry snapshot, OV2); replay shows none; a list-page claim before completion does not hide it.
- PR ② hat picker test: earned hats listed, 쓰기 / 벗기 saved, unearned hat not offered (D3).
- `src/lib/pestMotion.test.ts` (extend): liked-item target pick.
- PR ③ `YardPage` page test: buy, place, leave and return.

Tests made obsolete: none.

## Section 4: Performance

1. [INFORMATIONAL] (confidence 7/10) src/hooks/useQuizData.ts:33 — YardPage fetches both topic files (139 KB + 36 KB [measured]) on every visit, network-first. Acceptable for one page view; precached for offline. No change.
2. [INFORMATIONAL] (confidence 7/10) src/hooks/usePestMotion.ts:490 — the yard loop runs one `requestAnimationFrame` for 4 animals; it stops on unmount, on `prefers-reduced-motion` (same check as `usePestMotion.ts:88`) and when the tab is hidden. claimRewards is O(rounds × items) = 546 lookups, trivial.

Dispositions: accepted; no question.

## Outside Voice

Codex not installed (`CODEX_MODE: not_installed`); native fallback: independent Claude Plan subagent, completed within the 5-minute timer, VERDICT: FINDINGS (11 findings). Source: in-host, not outside coverage.

Dispositions (claims checked: `useStagePlayPage.ts:39,73` calls `useTopicStages`/`useTopicCategories`; `HomePage.tsx:42` renders `headOnly` at 28px; `PrivacyPage.tsx:32` lists "푼 문제, 골드, 연 힌트 같은 진행 상황"):

- OV1 (High) PR ② has no way to wear an already-earned hat; the skin tab is in PR ③ → R2 below (question D3).
- OV2 (High) two claimers race, `newlyEarned` can come back empty → accepted as correction: replaces Section 2 finding 3. The session snapshots `earnedRewards` at entry (`useState`, like `plan.solvedBefore`, `stages.ts:73`); the card shows when the stage completes and its reward id was not in the snapshot. `claimRewards` returns only progress. Same approved behavior ("새 보상!" only for not-yet-earned), safer mechanism.
- OV3 (Medium) cells flip from unearned to earned after the claim effect → accepted: cells render `computed ∪ earnedRewards` (line 63 already says so); the claim only persists.
- OV4 (Medium) MBTI keyed by category number moves with data order → accepted: line 65 says "MBTI 카테고리 → 보상 id"; key by category name (`buildCategories` numbers by first appearance, `categories.ts:27`).
- OV5 (Medium) a "table covers every stage" test blocks content PRs until new art exists → R3 below (question D4).
- OV6 (Medium) CLAUDE.md requires `/privacy` updates with storage changes; `earnedRewards` ships in PR ① → accepted: the privacy check moves to PR ① (rewards) and PR ② (hats) as well as PR ③ (items, placements). Required by CLAUDE.md, no question.
- OV7 (Medium) hat may clip in viewBox `8 6 116 116`; `headOnly` is not AppIcon-only → accepted: clipping is part of the 12-combo Assignment; every portrait of the user's own pet (`HomePage.tsx:42,64`, `PestLayer.tsx:178`, `PetPicker`, `QuestionPage.tsx:114`, yard) passes the equipped hat; `AppIcon` and the OG card never do. Corrects "AppIcon, headOnly" in Corrections.
- OV8 (Low) `MASTER_TITLE` must move into the title table → accepted (MBTI master gets its own name).
- OV9 (Low) "NOT in scope" missing; two-tab overwrite → NOT in scope written below; TODO question D5.
- OV10 (Low) gold surplus → already an Open Question; first-version prices are set in PR ③ against real balances (max 6,610). No change now.
- OV11 (Low, simplification) drop claim recording, compute from solved only → not reopened: the approved design records `earnedRewards` (line 63), and the record is what protects rewards when questions are removed for ad policy (CLAUDE.md), which shifts every later stage (`stages.ts:27` sorts by id then slices). Remaining disagreement, recorded.

## Decision ledger (continued)

### R2: hat picker in PR ②

Finding: OV1, High (confidence 9/10), docs/eng/rewards-playground.md:301, reviewer Outside Voice (Claude Plan subagent)
Plan baseline: D2 accepted scope — PR ② = 모자(PetPortrait hat, 씌우기); skin tab in PR ③ (line 69, line 102)
Runtime evidence: none (future code); the card shows only for ids new at this completion (Outside Voice OV2 correction), so hats earned earlier or claimed on a list page have no equip path until PR ③
Comparison grid:

| Choice                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | Current                | A                                                                        | B                                           | C                              | D                                    |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------ | ------------------------------------------- | ------------------------------ | ------------------------------------ |
| R2 hat picker in PR ②                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | none, card button only | small picker (earned hats, 쓰기 / 벗기) in PR ②, PR ③ skin tab reuses it | unchanged, backlog hats wearable after PR ③ | investigate ≤30 min, no change | defer this change, row stays pending |
| R1 PR split (D2)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | approved, 3 PRs        | unchanged                                                                | unchanged                                   | unchanged                      | unchanged                            |
| D1 arrangement                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | approved               | unchanged                                                                | unchanged                                   | unchanged                      | unchanged                            |
| R3 table coverage test                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | pending                | pending                                                                  | pending                                     | pending                        | pending                              |
| Question D3:                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| D3 — 모자 PR(②)에 "모자 고르기"를 넣을까요? Project/branch/task: main에서 시작할 스티커첩 보상과 놀이터 꾸미기, PR ② 모자. ELI10: 지금 계획으로는 PR ②의 모자 씌우기 버튼이 스테이지를 막 깬 순간의 "새 보상!" 카드에만 있습니다. 그래서 전에 받은 모자, 목록에서 조용히 받은 모자, 업데이트 전부터 푼 사용자의 모자는 PR ③(놀이터 스킨 탭)이 나올 때까지 씌울 수도 벗길 수도 없습니다. 작은 모자 고르기 시트를 PR ②에 넣으면 PR ②만으로 모자 기능이 완성됩니다. Stakes if we pick wrong: PR ② 배포 뒤 대부분의 사용자가 가진 모자를 못 쓰고, 한 번 씌운 모자를 벗을 수도 없습니다. Recommendation: A because PR ②가 혼자서 "모자"를 끝까지 보여 주고, 같은 부품을 PR ③ 스킨 탭이 그대로 씁니다. Note: options differ in kind, not coverage — no completeness score. Pros / cons: A) PR ②에 넣기 (recommended) ✅ PR ② 배포 직후부터 이미 받은 모자를 누구나 쓰고 벗을 수 있습니다 ✅ 같은 부품을 PR ③ 스킨 탭이 그대로 써서 일이 겹치지 않습니다 ❌ PR ②에 시트 부품 하나와 테스트가 늘어 리뷰할 양이 조금 커집니다. B) 지금 계획대로 ✅ PR ②가 가장 작고 추가 작업이 전혀 없습니다 ✅ 시트 디자인을 PR ③ 놀이터와 함께 한 번에 정합니다 ❌ PR ②~③ 사이 대부분의 사용자가 가진 모자를 못 쓰고 벗지도 못합니다. C) 먼저 알아보기 ✅ 시트를 어디서 열지 시안을 보고 고를 수 있습니다 ✅ 지금은 아무것도 바꾸지 않아 결정을 되돌릴 일이 없습니다 ❌ PR ② 계획 때 같은 질문을 다시 받아야 합니다. D) 이 변경만 미루기 ✅ 다른 결정은 그대로 두고 이 행만 나중에 봅니다 ✅ 지금 리뷰를 더 빨리 끝낼 수 있습니다 ❌ 미정이 남아 PR ② 범위가 확정되지 않습니다. Net: PR ②가 조금 커지는 것 대 모자를 실제로 쓸 수 있는 시점. |
| Header: 모자 고르기                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Options:                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| A) PR ②에 넣기 (recommended)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 첫 화면 방해꾼 칸(또는 방해꾼 고르기 시트)에서 여는 작은 시트: 받은 모자 목록, 쓰기 / 벗기. PR ③ 놀이터 스킨 탭은 이 부품을 그대로 씁니다. human ~1일 / CC ~30분, 위험 낮음, 부품 하나 늘어남.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| B) 지금 계획대로                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| PR ②는 "새 보상!" 카드의 씌우기만. 전에 받은 모자는 PR ③이 나와야 씌우고 벗깁니다. 추가 작업 없음, PR ②~③ 사이 모자 대부분을 못 씀.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| C) 먼저 알아보기                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| PR ② 브랜치에서 30분 안에 시트 위치(첫 화면 / 방해꾼 고르기)만 시안으로 보고 다시 정합니다. 지금은 아무것도 바꾸지 않습니다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| D) 이 변경만 미루기                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 이 행은 미정으로 남기고 PR ② 계획 때 다시 봅니다. 다른 결정은 그대로.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

State: approved
Actual answer: A) PR ②에 넣기 (D3, AskUserQuestion answer 2026-11-20 session 2)
Accepted scope: PR ② adds a small hat picker sheet (opened from the home pest area or the pest picker sheet): earned hats list, 쓰기 / 벗기, with tests; PR ③ skin tab reuses the same component. R1 PR split and D1 arrangement unchanged.
History: none

### R3: reward table coverage test

Finding: OV5, Medium (confidence 8/10), docs/eng/rewards-playground.md (Section 3 tests, Architecture failure line), reviewer Outside Voice (Claude Plan subagent)
Plan baseline: Section 3 proposal (not user-approved): `rewards.test.ts` fails when any current stage or category has no reward
Runtime evidence: 546 questions = 55 stages, the last has 6 [measured: data/nonsense.json, stages.ts:20]; 4 more questions fill stage 55, the 551st creates stage 56
Comparison grid:

| Choice                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Current                             | A                                                                                               | B                                                              | C                              | D                        |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------ | ------------------------ |
| R3 coverage test                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | proposed strict (fails on stage 56) | pin table to stages 1–55 + 7 categories; a stage beyond the table shows a plain cell, no reward | keep strict: adding question 551+ needs new art in the same PR | investigate ≤15 min, no change | defer, row stays pending |
| R2 hat picker                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | approved, PR ②                      | unchanged                                                                                       | unchanged                                                      | unchanged                      | unchanged                |
| R1 PR split                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | approved, 3 PRs                     | unchanged                                                                                       | unchanged                                                      | unchanged                      | unchanged                |
| Question D4:                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| D4 — 문제가 늘어 보상 표에 없는 스테이지(56번)가 생기면 어떻게 할까요? Project/branch/task: main에서 시작할 스티커첩 보상, PR ① 보상 표 테스트. ELI10: 지금 넌센스는 55스테이지이고 마지막 스테이지는 6문제라, 5문제만 더 넣으면 56번 스테이지가 생깁니다. 리뷰 초안은 "보상 없는 스테이지가 있으면 테스트 실패"였는데, 그러면 문제를 추가하는 PR마다 새 그림을 그려야 통과합니다. 대신 보상 표를 1~55번으로 고정하고, 표 밖 스테이지는 보상 없는 보통 칸으로 보여 줄 수 있습니다. Stakes if we pick wrong: 엄격하게 두면 문제 추가가 그림 작업에 막히고, 느슨하게 두면 56번부터 스티커가 비어 보입니다. Recommendation: A because 문제 추가(데이터 작업)와 그림 작업을 떼어 놓고, 비어 있는 칸은 그림을 더할 때 표에 한 줄 넣으면 채워집니다. Note: options differ in kind, not coverage — no completeness score. Pros / cons: A) 표 고정, 표 밖은 보통 칸 (recommended) ✅ 문제를 몇 개 더 넣어도 테스트가 깨지지 않아 데이터 작업이 막히지 않습니다 ✅ 받은 보상 id는 고정 목록이라 이름을 바꾸거나 지우면 바로 실패합니다 ❌ 56번부터는 그림을 더할 때까지 스티커 없는 칸으로 보입니다. B) 엄격한 테스트 유지 ✅ 모든 스테이지에 늘 보상이 있어 스티커첩이 비지 않습니다 ✅ 표에 빠진 칸을 사람이 잊을 수 없습니다 ❌ 문제 추가 PR이 새 그림을 그릴 때까지 CI에서 막힙니다. C) 먼저 알아보기 ✅ 문제를 언제 얼마나 더 넣을지 확인한 뒤 고를 수 있습니다 ✅ 지금은 아무것도 바꾸지 않습니다 ❌ PR ① 테스트를 쓰기 전에 같은 질문을 다시 받아야 합니다. D) 미루기 ✅ 다른 결정은 그대로 두고 이 행만 나중에 봅니다 ✅ 리뷰를 빨리 끝낼 수 있습니다 ❌ PR ① 테스트 범위가 미정으로 남습니다. Net: 데이터 작업이 막히지 않는 것 대 스티커첩이 늘 꽉 차 보이는 것. |
| Header: 표 밖 스테이지                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Options:                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| A) 표 고정, 표 밖은 보통 칸 (recommended)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 테스트는 표가 1~55번 스테이지와 MBTI 7개 카테고리를 정확히 덮는지, id가 고정 목록과 같은지 본다. 56번 이후는 보상 없는 보통 칸(번호와 진행만). human ~1시간 / CC ~5분, 위험 낮음.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| B) 엄격한 테스트 유지                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 지금 데이터의 모든 스테이지에 보상이 없으면 테스트 실패. 551번째 문제를 넣는 PR은 새 보상 그림과 표 줄을 함께 넣어야 통과.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| C) 먼저 알아보기                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 문제 추가 계획(얼마나, 언제)을 15분 안에 확인하고 다시 정한다. 지금은 아무것도 바꾸지 않는다.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| D) 미루기                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| 이 행만 미정으로 남기고 PR ① 테스트를 쓸 때 다시 본다. 다른 결정은 그대로.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

State: approved
Actual answer: A) 표 고정, 표 밖은 보통 칸 (D4, AskUserQuestion answer 2026-11-20 session 2)
Accepted scope: `rewards.test.ts` checks the table covers stages 1–55 and the 7 MBTI categories (by name) exactly, and that reward ids equal a pinned list; a stage beyond the table renders a plain cell (number + progress, no sticker, no reward). Replaces the strict "every current stage" test in Section 3. R1, R2 unchanged.
History: none

### R4: TODO — progress sync across tabs

Finding: OV9, Low (confidence 7/10), src/hooks/useProgressState.ts:23, reviewer Outside Voice (Claude Plan subagent)
Plan baseline: not in plan; pre-existing behavior (each tab keeps its own copy and overwrites on save)
Runtime evidence: `useProgressState.ts:23` loads once; `localStore.ts:66-71` saves the whole object; no `storage` event listener in src (static read)
Question D5: TODO proposal (A add / B skip / C build now). Header: 탭 동기화. Full brief was sent as asked; only this summary was saved before sending (procedure gap, recorded).
State: approved
Actual answer: A) TODOS.md에 추가 (D5, AskUserQuestion answer 2026-11-20 session 2)
Accepted scope: one TODOS.md entry; no change to the 3 PRs.
History: none

Approval readiness: PASS — R1 (D2 A), R2 (D3 A), R3 (D4 A), R4 (D5 A); Outside Voice OV2–OV4, OV6–OV8 accepted as necessary implementation of approved contracts (line 63, line 65, line 67, CLAUDE.md privacy rule); OV11 not reopened.

## NOT in scope

- Accessory slots for face and neck, free drag placement, a growing shop, recolor (Approach B): deferred to a later PR by /office-hours.
- Sharing the yard as a link (Approach C): deferred by /office-hours.
- Stars: cut by the user (premise 6).
- Progress sync across tabs: same risk as today's gold and solved questions; TODOS.md entry (D5).
- Gold surplus fix (max 6,610 vs shop ≈ 1,200): first-version prices are set in PR ③ against real balances; the shop expansion lands with Approach B.
- Rewards for the partial last stage and for stages past the table: a plain cell until art is added (D4).

## What already exists

- `PetPortrait.tsx`: 4 animals in one coordinate system; gains an optional `hat` prop (reuse, new head slot).
- `pestMotion.ts`: pure roam/step functions; reused by `useYardMotion` (new loop, not `usePestMotion`).
- `progress.ts` `openHint`: the pattern for `buyItem` (gold check, `insufficientGold`) and the home for every gold write.
- `progressRepository.ts` + `localStore.ts`: version 1 store; gains `sanitizeProgress` on load, no version bump.
- `useTopicStages` / `useTopicCategories` / `useTopicRounds`: topic file + rounds; one shared claim hook hangs off them.
- `useModalSheet`: sheet keyboard handling for the hat picker (D3) and the shop sheet.
- SW precache already covers `/assets/*.js` (inline SVG art) and `/data/quiz/*.json` (yard offline).
- `titles.ts` `titleFor`: kept; the table (with its master name) moves to topic config.

## Failure modes

| Path                 | Realistic failure                | Test / handling                    | User sees                                               |
| -------------------- | -------------------------------- | ---------------------------------- | ------------------------------------------------------- |
| Load progress        | a bad new field                  | sanitize drops it; test            | nothing lost                                            |
| Claim on list / yard | topic file fetch fails           | `DataErrorView` + retry (existing) | clear error                                             |
| Completion card      | list page claimed first          | entry snapshot (OV2); test         | card shows                                              |
| Stage 56 appears     | no table row                     | plain cell (D4); test              | no sticker, no crash                                    |
| Buy item             | double tap                       | `owned` check returns early; test  | one purchase                                            |
| Two tabs             | later save overwrites a purchase | none (TODO D5)                     | item gone, gold back (silent, rare, pre-existing class) |
| Hat art              | clips at viewBox top             | 12-combo check incl. clipping (T1) | caught before PR ①                                      |

Critical gaps: 0 (the two-tab case is silent but has a recorded TODO and the same risk exists today).

## Worktree parallelization strategy

| Step                          | Modules touched                          | Depends on  |
| ----------------------------- | ---------------------------------------- | ----------- |
| T1 hat check                  | components/ (test screen)                | —           |
| PR ① rewards + album + titles | lib/, data/, hooks/, components/, pages/ | T1          |
| PR ② hats + picker            | components/, hooks/, pages/              | PR ① merged |
| PR ③ yard                     | pages/, hooks/, lib/, components/        | PR ② merged |

Sequential implementation, no parallelization opportunity: D2 requires each PR to branch from main after the previous one merges, and all three touch `lib/` and `components/`. Art drawing (inline SVG components) can run alongside PR ① code in the same branch.

## Implementation Tasks

Synthesized from this review's findings. Each task derives from a specific finding above. Run with Claude Code or Codex; checkbox as you ship.

- [ ] **T1 (P1, human: ~3h / CC: ~30min)** — PetPortrait — draw 3 hats and check 12 animal combos, including clipping in viewBox `8 6 116 116`
  - Surfaced by: Section 1 finding 3; Outside Voice OV7
  - Files: src/components/PetPortrait.tsx (hat prop), a throwaway test screen
  - Verify: screenshot of 12 combos at full and headOnly sizes
- [ ] **T2 (P1, human: ~1d / CC: ~1h)** — rewards.ts — reward table (stages 1–55 by number, MBTI by category name), shop catalog, `likedBy`
  - Surfaced by: Section 1 design-twice; OV4; D4
  - Files: src/lib/rewards.ts, src/lib/rewards.test.ts
  - Verify: `npm test -- rewards`
- [ ] **T3 (P1, human: ~1d / CC: ~45min)** — progress — `claimRewards` (no-op returns same object), `sanitizeProgress` on load, optional fields
  - Surfaced by: Section 1 findings 1, 5, 6; IRON RULE regression
  - Files: src/types/progress.ts, src/lib/progress.ts, src/data/progressRepository.ts, tests
  - Verify: `npm test -- progress` incl. v1 fixture and malformed fields
- [ ] **T4 (P1, human: ~1d / CC: ~1h)** — album — shared sticker cell, StageGrid + CategoryGrid show `computed ∪ earned`, plain cell past the table, one claim hook
  - Surfaced by: Section 1 finding 1; OV3; D4
  - Files: src/components/StageGrid.tsx, CategoryGrid.tsx, shared CSS, src/hooks/ (claim hook)
  - Verify: page test with old progress; 360px check
- [ ] **T5 (P1, human: ~4h / CC: ~30min)** — result card — "새 보상!" from the entry snapshot of `earnedRewards`, no action buttons in PR ①
  - Surfaced by: Section 1 finding 2; Section 2 finding 3 → OV2
  - Files: src/hooks/useStageSession.ts, src/components/StageResult.tsx
  - Verify: card once, none on replay
- [ ] **T6 (P1, human: ~3h / CC: ~20min)** — titles — table with master name in topic config, MBTI table
  - Surfaced by: Section 2 finding 1; OV8
  - Files: src/types/quiz.ts, src/lib/quizTopics.ts, src/lib/titles.ts, callers
  - Verify: `npm test -- titles`; needs the MBTI title names (Open Question)
- [ ] **T7 (P1, human: ~30min / CC: ~5min)** — privacy — update `/privacy` wording in PR ① (rewards), PR ② (hats), PR ③ (items, placements)
  - Surfaced by: OV6 (CLAUDE.md)
  - Files: src/pages/PrivacyPage.tsx
  - Verify: read the page
- [ ] **T8 (P1, human: ~1d / CC: ~45min)** — PR ② hats — hat prop on every own-pet portrait, card "씌우기", hat picker sheet (쓰기 / 벗기)
  - Surfaced by: D3; OV7
  - Files: src/components/PetPortrait.tsx, PestLayer.tsx, PetPicker.tsx, HomePage.tsx, QuestionPage.tsx, new picker component
  - Verify: picker test; /design-review
- [ ] **T9 (P1, human: ~3d / CC: ~2h)** — PR ③ yard — YardPage, `buyItem` in progress.ts, placement rules, skin tab reusing the picker, `useYardMotion` (reduced motion, hidden tab), home button
  - Surfaced by: Section 1 finding 4; Section 4 finding 2; D3
  - Files: src/pages/YardPage.tsx, src/hooks/useYardPage.ts, useYardMotion.ts, src/lib/progress.ts, src/App.tsx
  - Verify: page test buy/place/return; offline `/playground`; /design-review

_No new tasks from Section 4 beyond T9._

## Unresolved decisions

None from this review. Open product questions carried from /office-hours: MBTI title names (needed by T6), the hat / item split of the 62 cells, the concrete shop and big-item lists.

## Completion summary

- Step 0: Scope Challenge — scope accepted as-is
- Reality rows: 7/7 applicable rows emitted, 1 unverified premise (hats fit all animals, T1)
- Architecture Review: 6 issues found
- Code Quality Review: 3 issues found
- Test Review: diagram produced, 21 gaps identified
- Performance Review: 2 issues found
- NOT in scope: written
- What already exists: written
- TODOS.md updates: 1 item proposed to user (added, D5)
- Failure modes: 0 critical gaps flagged
- Unresolved decisions: 0 in this review
- Outside voice: Codex not installed; native Claude Plan subagent completed (in-host, not outside coverage), 11 findings: 2 questions (D3, D4), 6 accepted as corrections, 1 TODO (D5), 1 kept as an Open Question, 1 not reopened
- Parallelization: 0 lanes, 0 parallel / 4 sequential
- Lake Score: N/A (no answer was scored for completeness; all choices differed in kind)

## Suppressed findings

- (confidence 4/10) category names could also be renamed in data, which would move MBTI rewards the same way numbers do; no rename seen in the 2 commits touching `data/mbti.json` (a94a963, 1b09471), so not reported.

# Design review (/plan-design-review, 2026-11-20)

디자인 결정 D4~D25와 화면 여정은 Notion으로 옮겼다(위 머리말). 모자 × 동물 그림 확인 결과(T1)도 Notion "모자" 페이지에 있다.

## PR ② eng review (2026-11-24, branch feat/sticker-hats)

Target: this document, PR ② scope only. PR ① merged as #25 (`21026e1`).

Approved PR ② scope (carried from earlier answers; no new approval needed):

- D2 (R1): PR ② = 모자: PetPortrait hat, 씌우기. Branched from main after PR ① merged.
- D3 (R2): hat picker in PR ②, reused by the PR ③ skin tab.
- Line 67: an optional progress field `equipped` (per animal). Unknown ids, or hats the user does not own, are ignored on load.
- Corrections / OV7: `PetPortrait` gets an optional `hat` prop, default none. Every portrait of the user's own pets passes its hat; `AppIcon` and the OG card never do.
- OV6 / T7: update `/privacy` for hats.
- Design decisions:
  - D6: a hat card has "씌우기".
  - D9: PetPicker gains a hat row, with a preview, the animal row, and hat tiles in 3 columns ("없음" first). A tap equips the hat at once, and one hat may be worn by several animals.
  - D10: unearned hats are faded with a "3스테이지" label.
  - D23: the hat row is a radiogroup, locked hats read "잠김, 3스테이지", and the sheet uses `useModalSheet`.
- T1: one anchor at (64, 40) fits all 4 animals, and the hat draws last.

### Scope Challenge A: assessment

What already exists:

- **`RewardArt.tsx`**: it already draws all 8 hat shapes at PetPortrait head coordinates (`hat(shape, paint)` at line 38, "머리 꼭대기 64, 40" at line 3). The portrait can reuse this hat drawing; no new art is needed.
- **`rewards.ts`**: 30 hat ids, each used by exactly one stage or category [measured: `grep -oE "'hat-[a-z-]+'" src/lib/rewards.ts`, 30 unique, each once]. A reverse lookup from hat to "3스테이지" or "연애" is therefore unique.
- **`progress.ts` + `progressRepository.ts`**: the pattern for optional fields (`earnedRewards`, `seenRewards`) and their sanitizing is already there. `equipped` follows the same pattern.
- **`PetPicker.tsx`**: a sheet with an animal radiogroup. Today it has its own Escape handler (line 28) and no Tab trap, which D23 requires.

Own-pet portrait call sites [measured: `grep -rn "<PetPortrait" src`]:

- `HomePage.tsx:44` (hero button, headOnly 28px)
- `HomePage.tsx:66` (parade, all 4 animals)
- `PetPicker.tsx:49`
- `PestLayer.tsx:178`
- `QuestionPage.tsx:114` (resting) and `:248` (result)
- `AppIcon.tsx:22` never gets a hat.

Complexity: about 18 changed source files plus tests [estimated from the call sites and modules above]. That reaches the 8-file gate, so the structure question below is required.

TODOS cross-reference: nothing in TODOS.md blocks PR ②. The P1 "likedBy / --color-grass" item stays in PR ③.

Distribution: no new artifact. The OG build (`scripts/og/card.ts`) renders `PetPortrait` without a hat, so its output stays the same.

REALITY: premise-table pass unverified=0 (30 unique hats, 6 own-pet call sites, hat art at head coords) src/components/RewardArt.tsx:3
REALITY: already-done pass origin/main since 2026-11-20 touches PetPortrait/PetPicker/progress only via 779c9e1 (PR ①, no hat prop) src/components/PetPortrait.tsx:15
REALITY: surface-check pass no CLI or route named; component props checked (PetPortrait has animal, mood, headOnly, x, y, size) src/components/PetPortrait.tsx:15
REALITY: binding-decisions pass D2, D3, D6, D9, D10, D23 and OV7 honored; gstack-decision-search returned none for this branch docs/eng/rewards-playground.md:481
REALITY: numbers pass 30 hats measured; file count estimated docs/eng/rewards-playground.md:604
REALITY: deferred-asks pass no linked issue for PR ② docs/eng/rewards-playground.md:604
REALITY: pr-count pass PR ② is the second of 3 approved PRs (D2), no extra split; no .gstack/ship-policy.json docs/eng/rewards-playground.md:308

### Scope record (PR ②)

feature answers: none proposed (PR ② scope as approved in D2, D3, D6, D9, D10, D23); structure: B Smaller arrangement (D26, user answer 2026-11-24); accepted scope: one new component `HatRow` (+ CSS, in PetPicker now, reused by the PR ③ skin tab); `hatOf` / `equipHat` in `src/lib/progress.ts`; hat source lookup ("3스테이지", "연애") in `src/lib/rewards.ts`; `equipped` optional field + sanitize; `PetPortrait` optional `hat` prop drawn with RewardArt's hat shapes; callers read `useProgress` and pass the hat (PestLayer takes a `hat` prop, OV2-11); `progressContext.ts` / `useProgressState.ts` gain `equipHat` (OV2-12); about 20 source files; pending remedies: F1 (resolved D27, superseded by D29).

### Scope Challenge C: findings (PR ②)

1. F1 [INFORMATIONAL] (confidence 8/10) `src/hooks/useClaimRewards.ts:9`. Rewards are recorded only where `useTopicStages` / `useTopicCategories` run, which is the list and play screens (`grep -rn useClaimRewards src`). The home page loads only the continue topic, through `useTopicRounds` (`useHomePage.ts`), and records nothing. The hat row (D9, D10) reads the recorded `earnedRewards`. So a user who finished stages before the update and has not opened a list since sees those hats as locked. The same happens to a user who finished MBTI categories while continuing nonsense. → R5 (D27).
2. F2 [INFORMATIONAL] (confidence 7/10) D6 (line 657) says a hat card has "씌우기" but not which animal gets the hat, or what the button shows afterwards. The play screen's pest is `settings.pet`. → R6 (D28).
3. F3 [INFORMATIONAL] (confidence 9/10) `src/components/PetPicker.tsx:28`. The sheet handles Escape itself and has no Tab trap. D23 already requires `useModalSheet` for every sheet, so this is carried as necessary work with no question.

## Decision ledger (PR ②)

Approval readiness: PASS. Checked: D26 (structure B), D27 superseded by D29 A, D28 amended by D32 A, D30 A, D31 A. OV2-1/2/6/9/11/12/13 and F3 are carried as necessary work of approved contracts (OV7, D10, D23, T7, PR ① claim rule).

### R5: record rewards on the home page

Finding: F1, INFORMATIONAL, 8/10, src/hooks/useClaimRewards.ts:9, plan-eng-review
Plan baseline: no approval; PR ① records rewards on list and play screens only (Eng Section 1 finding 1, `useClaimRewards`).
Runtime evidence: `useClaimRewards` is called from `useTopicStages.ts:46` and `useTopicCategories.ts:41` only. The home page calls `useTopicRounds(topic)` for the continue topic (`useHomePage.ts`). Topic files: nonsense 139 KB, MBTI 36 KB [measured: `ls -la public/data/quiz/`].
Comparison grid:

| Choice         | Current  | A                                                                                                                       | B                                                                              | C                                                        |
| -------------- | -------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------- |
| R5 home claim  | none     | the home page records every enterable topic (loads each topic file; +36 KB MBTI when continuing nonsense, cached after) | the home page records only the continue topic (already loaded, no extra fetch) | none; hats unlock after the user opens that topic's list |
| R6 card 씌우기 | pending  | pending                                                                                                                 | pending                                                                        | pending                                                  |
| D9/D10 hat row | approved | unchanged                                                                                                               | unchanged                                                                      | unchanged                                                |

Question D27:
D27 — 첫 화면에서도 받은 보상을 기록할까요?
Project/branch/task: feat/sticker-hats, PR ② 모자.
ELI10: 지금 보상은 스테이지 목록이나 풀이 화면을 열어야 "받음"으로 저장됩니다. PR ②의 모자 고르기는 첫 화면의 방해꾼 시트에 있어서, 업데이트 전에 스테이지를 깼지만 목록을 아직 안 연 사용자는 받은 모자가 잠겨 보입니다. 첫 화면에서 기록하면 시트를 열자마자 모자가 다 보입니다.
Stakes if we pick wrong: 기존 사용자가 첫 화면에서 시트를 열었다가 "깬 스테이지 모자가 왜 잠겼지?" 하고 헷갈립니다.
Recommendation: A because 시트가 첫 화면에 있으니 기록도 첫 화면에서 해야 기존 사용자의 모자가 처음부터 맞게 보이고, 추가 비용은 처음 한 번 받는 MBTI 파일 36 KB뿐입니다.
Completeness: A=10/10, B=8/10, C=6/10
Pros / cons:
A) 모든 주제 기록 (recommended)
✅ 넌센스와 MBTI 모자가 첫 화면 시트에서 처음부터 모두 맞게 보입니다
✅ 이미 있는 useClaimRewards를 주제마다 한 번씩 부르기만 해 새 규칙이 없습니다
❌ 넌센스를 이어 풀 때도 MBTI 파일(36 KB)을 한 번 더 받습니다(다음부터는 캐시)
B) 이어 풀 주제만
✅ 이미 받은 파일만 써서 요청이 하나도 늘지 않습니다
✅ 대부분의 사용자(넌센스만 푼 사람)는 이것으로 충분합니다
❌ 다른 주제의 모자는 그 목록을 열기 전까지 잠겨 보입니다
C) 그대로 두기
✅ 코드 변경이 전혀 없습니다
✅ 목록을 한 번 열면 저절로 풀립니다
❌ 기존 사용자가 첫 화면 시트에서 받은 모자를 잠긴 것으로 봅니다
Net: 첫 화면에서 파일 하나를 더 받는 것 대 기존 사용자의 모자가 처음부터 맞게 보이는 것.
Header: 첫 화면 기록
Options:
A) 모든 주제 기록 (recommended)
첫 화면이 들어갈 수 있는 주제마다 파일을 받아 useClaimRewards로 기록. 이어 풀 주제가 아니면 파일 하나(MBTI 36 KB)를 더 받음. 테스트: 목록을 안 연 v1 진행으로 첫 화면을 열면 두 주제의 모자가 earnedRewards에 들어감(human: ~2h / CC: ~10min).
B) 이어 풀 주제만
첫 화면이 이미 받는 이어 풀 주제만 기록. 요청 수 그대로. 다른 주제 모자는 그 목록을 열 때 풀림(human: ~1h / CC: ~5min).
C) 그대로 두기
변경 없음. 모자는 목록이나 풀이 화면을 연 뒤 풀림.

State: approved
Actual answer: A) 모든 주제 기록 (D27, AskUserQuestion answer 2026-11-24); superseded by D29 A after Outside Voice OV2-3/4/5
Accepted scope: the home page loads each enterable topic's file and records rewards with the existing `useClaimRewards`. A topic other than the continue topic adds one file request (MBTI is 36 KB; cached afterwards). Test: a v1 progress whose lists were never opened records both topics' hats in `earnedRewards` from the home page.
History: none

### R6: what "씌우기" on the result card does

Finding: F2, INFORMATIONAL, 7/10, docs/eng/rewards-playground.md:657 (D6), plan-eng-review
Plan baseline: D6 says that from PR ② a hat card has "씌우기", and D9 says a tap equips at once with no confirm. Neither names the animal or what the card shows after the tap.
Runtime evidence: the result phase renders `StageResult` and returns before `PestLayer` (`StagePlayPage.tsx:139`), so no pet is on screen when the card shows. The play screen's pest is `settings.pet`.
Comparison grid:

| Choice         | Current              | A                                                                                                                                                                       | B                                                                                    |
| -------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| R6 card 씌우기 | unspecified, pending | puts the hat on `settings.pet` at once; the card art changes to that pet wearing the hat, and the button turns into a pressed "쓰고 있어요" (a second tap takes it off) | opens the pest sheet (D9) with this hat highlighted; the user picks the animal there |
| R5 home claim  | approved A (D27)     | unchanged                                                                                                                                                               | unchanged                                                                            |
| D9 hat row     | approved             | unchanged                                                                                                                                                               | unchanged                                                                            |

Question D28:
D28 — 결과 카드의 "씌우기"는 누구에게, 어떻게 씌울까요?
Project/branch/task: feat/sticker-hats, PR ② 모자.
ELI10: 스테이지를 깨면 "새 보상!" 카드에 모자가 나오고 "씌우기" 버튼이 있습니다. 결과 화면에는 동물이 안 보여서, 누르면 무슨 일이 생기는지 정해야 합니다. 지금 방해꾼에게 바로 씌우고 카드 그림을 "모자 쓴 동물"로 바꾸거나, 방해꾼 시트를 열어 동물을 고르게 할 수 있습니다.
Stakes if we pick wrong: 눌러도 화면이 그대로면 씌워졌는지 모르고, 시트를 열면 한 번에 끝날 일이 두세 번 눌러야 합니다.
Recommendation: A because 방금 깬 판의 방해꾼이 바로 모자를 쓰는 모습이 가장 큰 보상이고, D9의 "누르면 바로 씌운다" 규칙과도 같습니다.
Note: options differ in kind, not coverage — no completeness score.
Pros / cons:
A) 지금 방해꾼에게 바로 (recommended)
✅ 한 번 누르면 끝나고, 카드 그림이 모자 쓴 동물로 바뀌어 결과를 바로 봅니다
✅ 다시 누르면 벗겨져 실수해도 되돌리기 쉽습니다
❌ 다른 동물에게 씌우려면 첫 화면 방해꾼 시트로 가야 합니다
B) 방해꾼 시트 열기
✅ 네 동물 중 누구에게 씌울지 그 자리에서 고릅니다
✅ 모자 줄 부품(HatRow)을 그대로 써서 새 화면이 없습니다
❌ 결과 화면 위에 시트가 하나 더 떠서 누를 일이 두세 번으로 늘어납니다
Net: 한 번에 끝나는 것 대 동물을 고르는 자유.
Header: 씌우기 동작
Options:
A) 지금 방해꾼에게 바로 (recommended)
settings.pet에 바로 씌움. 카드 그림이 그 동물+모자로 바뀌고 버튼은 눌린 "쓰고 있어요"(다시 누르면 벗김). 테스트: 누르면 equipped[pet]이 그 모자, 다시 누르면 없음(human: ~2h / CC: ~10min).
B) 방해꾼 시트 열기
카드 버튼이 방해꾼 시트(D9)를 열고 이 모자를 강조. 동물은 시트에서 고름. 테스트: 시트가 열리고 모자 타일에 포커스(human: ~3h / CC: ~15min).

State: approved
Actual answer: A) 지금 방해꾼에게 바로 (D28, AskUserQuestion answer 2026-11-24)
Accepted scope: "씌우기" on a hat card equips the hat on `settings.pet` at once. The card art becomes that pet wearing the hat, and the button turns into a pressed "쓰고 있어요"; a second tap takes the hat off. Test: a tap sets `equipped[pet]` to the hat, and a second tap clears it.
History: none

Scope Challenge result: scope accepted as-is (smaller arrangement D26; F1 and F2 resolved as additions D27 and D28; F3 carried under D23).

### Section 1 (PR ②): Architecture

```
progress (localStorage, v1)                 settings
  earnedRewards ──┐                            pet ─────────────┐
  equipped? {petId: hatId}  ◄── sanitize on load (drop: not a   │
       │                        hat, unknown pet, not earned)   │
       │                                                        │
  lib/progress.ts                                               │
    hatOf(progress, pet) → Reward | undefined                   │
    equipHat({progress, pet, hat|undefined}) → same object if   │
       no change or hat not earned                              │
       │                                                        │
  useProgress().equipHat(pet, hatId|undefined)  ◄───────────────┤
       │            ▲                 ▲                         │
       │            │                 │                         │
       │     HatRow (PetPicker, D9)   StageResult 씌우기 (D28) ◄─┘
       ▼
  PetPortrait hat={hatOf(progress, animal)}  (HomePage hero + parade, PetPicker,
       │                                      PestLayer, QuestionPage ×2)
       └── draws RewardArt's hat shape last, at head (64, 40)
           AppIcon / scripts/og/card.ts: no hat prop → unchanged

home: useHomePage → each enterable topic file → useClaimRewards (D27)
rewards.ts: rewardSource(hatId) → "3스테이지" | "연애" (derived from the two tables)
```

Design-twice (new public component `HatRow`):

- Shape 1 takes props `{animal, wearing, earned, onWear}`, and each caller (PetPicker now, the yard tab in PR ③) wires progress itself.
- Shape 2 (chosen) is `<HatRow animal={pet} />`. It reads `useProgress` and calls `equipHat` itself.
- Why shape 2: it hides more behind less. The earned check, the locked labels, and the write sit behind one prop, and the PR ③ tab is one line. Both callers already sit under `ProgressProvider`.

Red flags screened:

- **Hand-synced list.** The locked label must be derived from `NONSENSE_REWARDS` / `MBTI_REWARDS` (`rewardSource`), not written as a second table.
- **Two ways to do one task.** Both the card and HatRow go through `equipHat`, with one owner in progress.ts.
- **Split ownership.** None: `equipped` lives in progress and the pet choice in settings, and neither copies the other.
- **Importable internals.** `PetPortrait` imports only the exported hat drawing from `RewardArt`, never its palette internals.
- **Shallow module.** None.
- **Information leakage.** None.
- **Temporal decomposition.** None.
- **Pass-through method.** None; `usePetHat` was dropped by D26.

Production failure per new path:

- A stored `equipped` points to a hat the user does not have (edited storage, or an id renamed by mistake). Load drops it and the pet shows no hat. Test: sanitize.
- "씌우기" runs before the claim is saved. `equipHat` would reject a hat that is not yet earned. The claim runs in the play screen's `useClaimRewards` effect on the completing answer, before the result phase renders. Test: the D28 flow on a stage-finishing answer.
- The home topic fetch fails (offline, first visit). No claim happens, and the hats stay as recorded. No error is shown for the extra topic; the home card's own retry covers the continue topic. Test: an MBTI file error on home leaves the home page usable.

Security: no new data leaves the device. Distribution: none.

Findings: No issues found beyond F1–F3 (resolved above).
Dispositions: F1 accepted (D27 A), F2 accepted (D28 A), F3 carried (D23).

### Section 2 (PR ②): Code quality

1. [INFORMATIONAL] (confidence 7/10) `src/components/PetPicker.tsx:19`. `useEffect(() => selectedRef.current?.focus(), [])` focuses the selected animal. `useModalSheet` (line 9) focuses the sheet itself. When PetPicker moves to `useModalSheet` (D23), keep the focus on the selected animal by focusing it after the hook. Otherwise the radiogroup loses its starting point. This is the necessary implementation of D23, so there is no question.
2. [INFORMATIONAL] (confidence 8/10) `src/data/progressRepository.ts` (`cleanRewardIds`). `equipped` needs its own cleaner, because it is an object and not a list. It keeps only keys that are a `PetId` and values that are a hat id in `earnedRewards`, and it runs after `earnedRewards` is cleaned. Unknown hat ids are dropped here, which differs from `earnedRewards`, which keeps unknown ids. The difference is intended by line 67, because a worn hat must be drawable. Carried from line 67 with no question.
3. [INFORMATIONAL] (confidence 7/10) `src/pages/HomePage.tsx:66`. The parade renders all 4 animals, and each one gets `hatOf(progress, animal.id)`, not only the chosen pet. This follows from "every portrait of the user's own pets passes its hat" (OV7).

No shared-code extraction proposed.
Dispositions: 1–3 carried as necessary work of approved contracts (D23, line 67, OV7).

### Section 3 (PR ②): Tests

Framework: vitest + Testing Library (`npm test`, 53 files).

```
CODE PATHS                                         USER FLOWS
[+] lib/progress.ts                                [+] Hat picker (home 방해꾼 sheet)
  ├── hatOf                                          ├── [GAP] earned hat → tap → pet wears it (preview + home hero)
  │   ├── [GAP] none → undefined                     ├── [GAP] "없음" takes it off
  │   └── [GAP] equipped earned hat → Reward         ├── [GAP] locked hat → "3스테이지를 다 풀면 받아요", nothing saved
  └── equipHat                                       ├── [GAP] no hats yet → "스테이지를 다 풀면 모자가 생겨요"
      ├── [GAP] earned hat → saved                   └── [GAP] Esc closes; Tab stays in sheet (useModalSheet)
      ├── [GAP] undefined → removed                [+] Result card (D28)
      ├── [GAP] not earned / not a hat → same obj    ├── [GAP] 씌우기 → "쓰고 있어요", equipped[pet] set
      └── [GAP] same hat again → same object         ├── [GAP] second tap → removed
[+] data/progressRepository.ts sanitize               └── [GAP] item reward card has no 씌우기
  ├── [GAP] v1 without equipped → unchanged        [+] Home claim (D27)
  └── [GAP] bad keys / unearned / non-hat dropped,   └── [GAP] v1, lists never opened → both topics' hats
      solved + gold kept                                  recorded from home
[+] lib/rewards.ts rewardSource
  └── [GAP] every hat → one stage no. or category
[+] PetPortrait hat prop
  ├── [GAP] no hat by default (AppIcon/OG unchanged)
  └── [GAP] hat drawn after the face (last child)
[+] callers pass hat
  └── [GAP] PestLayer / QuestionPage show equipped hat

COVERAGE: 0/22 paths tested (new code) | GAPS: 22 (0 E2E, 0 eval)
```

Required tests (proof of approved behavior: D9, D10, D23, D27, D28, line 67, OV7):

- `src/lib/progress.test.ts` (extend): `hatOf` / `equipHat` rows.
  Value: protects=only earned hats can be worn and a no-op keeps the same object; fails_when=equipHat accepts an unearned id or always returns a new object (save loop); why_new=no equip rule exists; seam=none; no_claim=none beyond protects
- `src/data/progressRepository.test.ts` (extend): `equipped` sanitize rows.
  Value: protects=a bad equipped value never wipes progress and never draws an unknown hat; fails_when=sanitize throws or keeps a non-hat id; why_new=equipped is new; seam=none; no_claim=real localStorage quota (jsdom storage)
- `src/lib/rewards.test.ts` (extend): `rewardSource` covers all 30 hats with one source each.
  Value: protects=locked labels name the right stage/category; fails_when=the tables change and a hat loses or doubles its source; why_new=no reverse lookup exists; seam=none; no_claim=none beyond protects
- `src/components/PetPicker.test.tsx` (extend): hat row flows (wear, 없음, locked, empty line, radiogroup labels "잠김, 3스테이지", Esc/Tab).
  Value: protects=D9/D10/D23 behavior; fails_when=a locked hat can be worn or the sheet traps no focus; why_new=PetPicker tests cover animals only; seam=none; no_claim=visual fit of hats (T1 images)
- `src/pages/pages.test.tsx` (extend, '스티커 보상'): D28 card flow; item card has no 씌우기; D27 home claim with a v1 fixture.
  Value: protects=one-tap equip from the result and home recording for both topics; fails_when=씌우기 equips the wrong pet or home records nothing; why_new=existing tests cover the card text only; seam=none; no_claim=network caching of the extra topic file (mocked fetch)
- `src/components/RewardArt.test.tsx` or a new `PetPortrait` row: no hat by default, hat as last child when given (regression: AppIcon/OG unchanged).
  Value: protects=icon and OG render stay identical; fails_when=PetPortrait draws a hat or changes markup without a hat prop; why_new=no portrait test exists; seam=none; no_claim=pixel output of the OG PNG

Tests made obsolete: none.

Findings: No issues found beyond the gaps above (all required proof of approved behavior).
Dispositions: tests carried as required proof (no new test policy, no question).

### Section 4 (PR ②): Performance

- The hat row renders 30 small SVGs plus 4 portraits once, when the sheet opens. That is fine at this size [estimated].
- The home page claim (D27) runs `claimRewards` on progress changes. It is a no-op that returns the same object over 62 cells, so it does not save or re-render in a loop (same as PR ①).
- One extra topic file is fetched per first home visit (36 KB MBTI, or 139 KB nonsense when MBTI is the continue topic) [measured: `ls -la public/data/quiz/`]. After that it is served from the HTTP cache or service worker.

Findings: No issues found.

### Outside Voice (PR ②, Claude Plan subagent; Codex not installed, so this is not outside coverage)

The reviewer returned 13 findings (VERDICT: FINDINGS). The parent checked each against the code.

Factual corrections, applied without a question (necessary implementation of approved contracts):

- OV2-1 (High). The hat goes inside `<g data-part="figure">` (`PetPortrait.tsx:359`) as its last child, so it breathes with the pet. The test checks that parent. This corrects "hat as last child" in Section 3.
- OV2-2 (High). `RewardArt` exports a `HatShape({reward})` that does the colour lookup and the stroke group (`RewardArt.tsx:543` sets stroke on the wrapper). `PetPortrait` uses it, never the bare `hat()` or `COLORS`.
- OV2-6 (Medium). The home and PetPicker tests mock `fetchTopicFile` with one nonsense file (`HomePage.test.tsx:25`). Whatever D29 decides, the fixtures become per-topic, and the retry test keeps targeting the continue card.
- OV2-9 (Medium). Locked-hat copy picks 을/를 from the last syllable's final consonant, and MBTI sources read "MBTI 일상을 다 풀면 받아요". The `rewardSource` test checks the sentence for one stage hat and for one MBTI hat of each particle.
- OV2-11 (Low). `PestLayer` takes a `hat` prop and the pages compute it, because `PestLayer.test.tsx` renders without `ProgressProvider`.
- OV2-12 (Low). The privacy line becomes "푼 문제, 골드, 연 힌트, 받은 스티커와 씌운 모자 같은 진행 상황" (`PrivacyPage.tsx:32`, CLAUDE.md rule). The scope record adds `progressContext.ts` and `useProgressState.ts` (the `equipHat` action).
- OV2-13 (Low). `useQuestionPage.ts:119` has rounds ready but never claims. Add `useClaimRewards` there. This is PR ①'s approved rule ("record where the topic data is ready"), so it needs no new approval.

Choices reopened or new (asked below): OV2-3/4/5 → R5 reopened (D29); OV2-7 → R7 (D30); OV2-8 → R8 (D31); OV2-10 → R6 reopened (D32).

Evidence for D29:

- The service worker precaches the data files at install (`scripts/sw/worker.js:22`) and serves `/data/quiz/*` network-first (`worker.js:58`). So the extra cost is one revalidating request on each home visit, and a parse of the file (139 KB for nonsense) when MBTI is the continue topic. It is not a one-time 36 KB download.
- "이어서 풀기" already claims on the play page (`useStagePlayPage`).

### R5 (reopened): where rewards are recorded for the hat sheet

Finding: OV2-3, OV2-4, OV2-5 (Medium, Claude Plan subagent)
Plan baseline: D27 A, "the home page records every enterable topic".
Runtime evidence: precache + network-first as above. One hook per topic over a list breaks the rules of hooks, so A needs a new multi-load hook.

| Choice       | Current (D27)                     | A apply                                                                                                                  | B keep    | C investigate            | D defer                      |
| ------------ | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | --------- | ------------------------ | ---------------------------- |
| R5 recording | home loads every topic each visit | home records the continue topic it already loads; the hat sheet loads and records the other topics only while it is open | unchanged | ≤30 min probe, no change | row stays as D27, unresolved |

Question D29: see the AskUserQuestion of 2026-11-24 (options A apply / B keep D27 / C investigate / D defer; recommendation A).
State: approved
Actual answer: A) 시트 열 때 (D29, AskUserQuestion answer 2026-11-24)
Accepted scope: supersedes D27. The home page records the continue topic it already loads (`useClaimRewards` on the `useTopicRounds` result in `useHomePage`). While the hat sheet is open, HatRow loads each other enterable topic and records it. A locked hat may unlock a moment after the sheet opens. Test: a v1 progress whose lists were never opened shows both topics' hats unlocked once the sheet is open; the home page without the sheet requests only the continue topic.
History: D27 A (2026-11-24), approved on a cost model that the service worker evidence corrects.

### R7: how bad `equipped` entries are handled

Finding: OV2-7 (Medium, Claude Plan subagent), `progressRepository.ts:39` (the unknown-id rule)
Plan baseline: line 67, "ignored on load". Section 2 item 2 proposed deleting them on load.

| Choice               | Current                                    | A apply                                                                                                                                                                                  | B keep                            |
| -------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| R7 equipped cleaning | delete unknown or unearned entries on load | on load, drop only wrongly shaped entries (non-string value, unknown pet key); `hatOf` ignores unknown or unearned hats at read time, so an older build never erases a newer build's hat | delete on load (Section 2 item 2) |

Question D30: see AskUserQuestion; recommendation A.
State: approved
Actual answer: A) 그릴 때 거르기 (D30, AskUserQuestion answer 2026-11-24)
Accepted scope: sanitize `equipped` drops only wrongly shaped entries (a non-string value or an unknown pet key). `hatOf` returns no hat for an unknown, non-hat or unearned id. Test: an unknown hat id stays in storage and is not drawn. This replaces Section 2 item 2.

### R8: hat sheet layout

Finding: OV2-8 (Medium, Claude Plan subagent), `PetPicker.module.css:15` (max-height 92dvh), D9
Plan baseline: D9 says preview on top, the four animals as today (2-column cards with descriptions), then hat tiles in 3 columns.

| Choice    | Current                                                                                  | A apply                                                                                                                          | B keep        | C investigate                              |
| --------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------- | ------------------------------------------ |
| R8 layout | about 1,100 px of content in about 680 px of sheet [estimated]; the preview scrolls away | the preview stays fixed at the top; the animals become one compact row of 4 (portrait + name, ≥44 px); only the hat grid scrolls | D9 as written | a mockup in /design-review before choosing |

Question D31: see AskUserQuestion; recommendation A.
State: approved
Actual answer: A) 미리보기 고정 (D31, AskUserQuestion answer 2026-11-24)
Accepted scope: the sheet keeps the preview fixed at the top. The animals become one row of 4 (portrait and name, each ≥44 px), with one line of description for the selected animal only. Only the hat grid scrolls. This amends D9's middle row; the rest of D9 is unchanged. Checked at 360 px in /design-review.

### R6 (reopened): the card toggle

Finding: OV2-10 (Low, Claude Plan subagent)
Plan baseline: D28 A, with the label changing to "쓰고 있어요" and a second tap taking the hat off.

| Choice    | Current (D28)                                           | A apply                                                                                                                                                                                    | B keep         |
| --------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------- |
| R6 toggle | the label changes, and a second tap leaves the pet bare | the label stays "씌우기" with `aria-pressed` and a status line "○○가 쓰고 있어요"; a second tap puts back the hat worn before; the hat goes on the session's pest (`usePestSession.ts:37`) | D28 as written |

Question D32: see AskUserQuestion; recommendation A.
State: approved
Actual answer: A) 다듬기 (D32, AskUserQuestion answer 2026-11-24)
Accepted scope: amends D28. The button label stays "씌우기", with `aria-pressed`, and a status line under it reads "○○가 쓰고 있어요". A second tap restores the hat worn before the first tap (or none). The hat goes on the session's pest (`usePestSession` animal). Test: wearing X, tap → Y, tap again → X.
History: D28 A (2026-11-24).

### NOT in scope (PR ②)

- The yard hat tab (PR ③, D13). It reuses `HatRow`.
- Per-animal hat anchors. T1 found that one anchor fits all four animals.
- Buying hats. Hats come only from stage rewards (D11); the shop is PR ③ and sells items.
- Hats on the app icon and the share (OG) card. They always show the bare rabbit (OV7).

### Failure modes (PR ②)

| Path                   | Realistic failure                     | Covered by                                                            | User sees                                   |
| ---------------------- | ------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------- |
| `equipped` load        | stored id unknown or unearned         | D30 `hatOf` filter + test                                             | pet without hat (no error, correct)         |
| 씌우기 (D32)           | claim not saved yet                   | claim runs on the finishing answer before the result phase; test      | button works                                |
| sheet topic load (D29) | offline, file fetch fails             | sheet stays usable, hats stay as recorded; test with a rejected fetch | other topic's hats stay locked until online |
| hat drawing            | hat outside the breathing group       | OV2-1 parent test                                                     | hat moves with the pet                      |
| hat stroke             | bare `hat()` without its stroke group | OV2-2 `HatShape` export                                               | outlined hat                                |

Critical gaps: 0. Every failure is either handled or visible.

### Parallelization (PR ②)

Sequential implementation, no parallelization opportunity. lib and data come first (progress, rewards, sanitize); components and pages build on them.

## Implementation Tasks (PR ②)

Synthesized from this review's findings. Each task derives from a specific finding above.

- [ ] **P2-1 (P1, human: ~3h / CC: ~15min)** — progress — `equipped` field, sanitize (shape only), `hatOf` (known + earned), `equipHat` (same object on no-op or unearned), context action
  - Surfaced by: D30, line 67, OV2-12
  - Files: src/types/progress.ts, src/data/progressRepository.ts, src/lib/progress.ts, src/hooks/progressContext.ts, src/hooks/useProgressState.ts
  - Verify: `npm test -- progress progressRepository`
- [ ] **P2-2 (P1, human: ~2h / CC: ~10min)** — rewards — `rewardSource(hatId)` derived from the two tables, plus the locked sentence with 을/를
  - Surfaced by: D10, OV2-9
  - Files: src/lib/rewards.ts
  - Verify: `npm test -- rewards`
- [ ] **P2-3 (P1, human: ~3h / CC: ~15min)** — PetPortrait — `HatShape` export in RewardArt; optional `hat` prop drawn last inside `data-part="figure"`
  - Surfaced by: OV7, OV2-1, OV2-2, T1
  - Files: src/components/RewardArt.tsx, src/components/PetPortrait.tsx
  - Verify: portrait test (no hat by default; hat's parent is the figure group); `npm run build` (OG unchanged)
- [ ] **P2-4 (P1, human: ~1d / CC: ~45min)** — HatRow + PetPicker — fixed preview, compact animal row, scrolling 3-column hat grid ("없음" first), locked tiles, empty line, radiogroup, `useModalSheet` with focus on the selected animal, other-topic claim while open
  - Surfaced by: D9, D10, D23, D29, D31, F3, Section 2 item 1
  - Files: src/components/HatRow.tsx (+ .module.css), src/components/PetPicker.tsx (+ .module.css)
  - Verify: PetPicker tests (per-topic fetch fixtures, OV2-6); 360 px in /design-review
- [ ] **P2-5 (P1, human: ~3h / CC: ~15min)** — callers — pass `hatOf` to every own-pet portrait: HomePage hero + parade, PestLayer `hat` prop (from StagePlayPage), QuestionPage ×2
  - Surfaced by: OV7, OV2-11, Section 2 item 3
  - Files: src/pages/HomePage.tsx, src/components/PestLayer.tsx, src/pages/StagePlayPage.tsx, src/pages/QuestionPage.tsx
  - Verify: page tests show the worn hat
- [ ] **P2-6 (P1, human: ~3h / CC: ~15min)** — result card — 씌우기 with fixed label, `aria-pressed`, status line; a second tap restores the previous hat; goes on the session's pest; no button for items
  - Surfaced by: D6, D28, D32
  - Files: src/components/StageResult.tsx (+ .module.css), src/hooks/useStageSession.ts, src/pages/StagePlayPage.tsx
  - Verify: pages.test.tsx '스티커 보상'
- [ ] **P2-7 (P1, human: ~1h / CC: ~10min)** — claims — the home page claims its continue topic; the question page claims its topic
  - Surfaced by: D29, OV2-13
  - Files: src/hooks/useHomePage.ts, src/hooks/useQuestionPage.ts
  - Verify: v1 fixture tests (home without the sheet requests only the continue topic)
- [ ] **P2-8 (P1, human: ~15min / CC: ~2min)** — privacy — "받은 스티커와 씌운 모자"
  - Surfaced by: T7, OV2-12
  - Files: src/pages/PrivacyPage.tsx
  - Verify: page text

### Completion summary (PR ②)

- Step 0: Scope Challenge — scope accepted as-is (structure B, D26)
- Reality rows: 7/7 tier-1 rows emitted, 0 unverified premises
- Architecture Review: 0 issues found (F1–F3 came from the Scope Challenge)
- Code Quality Review: 3 issues found (all carried as necessary work)
- Test Review: diagram produced, 22 gaps identified (all required proof)
- Performance Review: 0 issues found
- NOT in scope: written
- What already exists: written (Scope Challenge A)
- TODOS.md updates: 0 items proposed
- Failure modes: 0 critical gaps flagged
- Unresolved decisions: 0 in this review
- Outside voice: codex not installed; native Claude Plan subagent completed with 13 findings (7 corrections applied, 4 choices D29–D32 answered). This does not count as outside coverage.
- Parallelization: 0 lanes, sequential
- Lake Score: 1/1 (D27 was the only answer with completeness scores; the 10/10 option was picked, later superseded by D29)

## PR ③ yard mockup (D21, D33)

놀이터 시안(A/B/C, C 선택)과 D13·D17·D18 수정은 Notion "놀이터" 페이지로 옮겼다.

## PR ③ eng review (2026-11-24, branch feat/sticker-yard)

Target: this document, PR ③ scope only. PR ② merged as #27 (`a7097a1`).

Approved PR ③ scope (carried; no new approval needed):

- D2: PR ③ = 놀이터 화면 (YardPage, 상점, 칸 놓기, 움직임, 첫 화면 버튼, 개인정보처리방침).
- Line 67: optional progress fields `ownedItems` (bought items) and `placed` (yard cell → item). Unknown ids, or items the user does not own, are ignored on load.
- Line 73–74: one item per cell, and the same item in only one cell. Shop rule `buyItem` (like `openHint`): `insufficientGold`, `owned`, and a successful buy subtracts gold and adds to `ownedItems`.
- Line 76 animal reaction: each item has `likedBy`. Each of the 4 animals likes one item it can earn: 토끼 당근 밭, 다람쥐 도토리 나무, 고양이 털실 공, 강아지 뼈다귀 장난감. When it is placed, that animal goes there.
- Line 77: the yard needs its own light frame loop built on `pestMotion.ts` pure functions.
- Design decisions:
  - D6: an item card gets "놀이터에 놓기".
  - D13–D20 as amended by D33: the approved variant C layout and the bottom tab bar.
  - D14: the starter item, which needs one new drawing.
  - D15: render first and claim in the background.
  - D16: the shop tile states.
  - D17: placing mode.
  - D19: liked-by faces.
  - D20: the home "놀이터" pill.
  - D22: `--color-grass`.
- Deferred from PR ① (P1 TODO): `likedBy`, the "one liked item per animal" test, and `--color-grass`.
- Reuse from PR ②: `HatRow` for the 모자 tab (D13). `rewardSourceLabel` gives the locked-item source. `useTopicRounds` already claims rewards.

Still open in the plan:

- The shop list (line 82–83: "상점 물건 8개 … 구체적인 목록") and its prices (OV10: "first-version prices are set in PR ③ against real balances (max 6,610)").
- The starter item drawing (D14).

### Scope Challenge A: assessment (PR ③)

What already exists:

- **`rewards.ts`**: 21 small items, 7 shapes × pink, mint and sky [measured: `grep item- src/lib/rewards.ts`], plus 11 big items, all with drawings in `RewardArt`. Yellow, the fourth reward colour (D22), is unused for small items. So 7 yellow small items could be sold with no new art.
- **Liked items**: they are already rewards. The carrot patch and acorn tree are big rewards; yarn and bone are small rewards in three colours.
- **Motion**: `src/lib/pestMotion.ts` (260 lines of pure functions such as `pickRoamTarget` and `clampToArea`). `usePestMotion.ts` (606 lines) is the play-screen loop for one pest and cannot be reused as is (line 77).
- **Progress pattern**: optional fields, sanitize on load, read-time filtering (D30), and context actions that commit only on change.
- **Hats**: `HatRow` reads progress itself (D26 design-twice shape 2), so the 모자 tab needs only one line.
- **Routes**: `App.tsx` has no `/playground` yet (line 57–76). The service worker app shell already covers SPA routes (Distribution Plan).

Complexity: about 22 changed source files plus tests, with about 5 new modules (YardPage, the yard scene, the bottom tab bar with its card row, the buy sheet, and the yard motion hook) [estimated from D13–D20 and T9]. That crosses the 8-file gate.

REALITY: premise-table pass unverified=0 (21 small items in 3 colours with yellow unused, liked items are rewards, no /playground route) src/lib/rewards.ts:63
REALITY: already-done pass origin/main has no yard/shop code (grep YardPage, buyItem: none) src/App.tsx:57
REALITY: surface-check pass no CLI or route beyond the new /playground; Netlify SPA fallback covers it docs/eng/rewards-playground.md:96
REALITY: binding-decisions pass D2, D13–D20, D33 and line 67/73–77 carried; D29/D30 patterns reused docs/eng/rewards-playground.md:1214
REALITY: numbers pass max gold 6,610 [measured: 30 + 546×10 + 112×10]; file count estimated docs/eng/rewards-playground.md:448
REALITY: deferred-asks pass PR ① P1 TODO (likedBy, test, --color-grass) is in scope TODOS.md:1
REALITY: pr-count pass PR ③ is the last of 3 approved PRs (D2); a further split would be a new PR (asked below) docs/eng/rewards-playground.md:308

### Scope record (PR ③)

feature answers: D34 B — the yard motion loop (`useYardMotion`: roaming, walking to liked items, pausing in hidden tabs) moves to a new PR ④. PR ③ shows every animal standing still, using D18's reduced-motion layout: beside its liked item when one is placed, otherwise along the bottom edge.
structure: D35 B Smaller arrangement — 3 new components: `YardPage` (route `/playground`), `YardScene` (the yard, cells, standing animals and placing mode; PR ④ adds motion here) and `ItemShelf` (the bottom tab bar, card row and buy sheet; the 모자 tab is `HatRow`).

- `buyItem` / `placeItem` / `unplaceItem` live in `src/lib/progress.ts`.
- The shop catalog, `likedBy` and the starter item live in `src/lib/rewards.ts`.
- `ownedItems` / `placed` are optional fields with shape-only sanitize and read-time filtering (D30 pattern).
- About 19 source files.
  accepted scope: D36 A — the shop sells the 7 yellow small items (털실 공, 뼈다귀 장난감, 비치볼, 꽃 화분, 버섯 의자, 풍선, 연). They reuse existing drawings and do not overlap the rewards. D37 A — each costs 100 gold.
  pending remedies: none.

Scope Challenge result: scope reduced per recommendation (D34: motion loop to PR ④).

## Decision ledger (PR ③)

Approval readiness: PASS. Checked D34 B, D35 B, D36 A, D37 A, D38 A and D39 A (AskUserQuestion answers 2026-11-24). Everything else is carried from D2, D6, D13–D20, D22, D33, line 67/73–77 and the PR ① P1 TODO.

- D34 (feature cut): answer B — motion loop to PR ④, animals stand still in PR ③.
- D35 (structure): answer B — Smaller arrangement, as above.
- D36 (shop catalog): answer A — 7 yellow small items, no new art, no overlap with rewards.
- D37 (prices): answer A — 100 gold each (700 for all 7). Gold surplus stays an open question for a later version (OV10).

### Section 1 (PR ③): Architecture

```
progress (localStorage v1)
  earnedRewards ─┐  ownedItems? [shopId]   placed? {cell 0-5: itemId}
                 │       ▲ buyItem (gold -100; insufficientGold | owned)
                 │       │                      ▲ placeItem / unplaceItem
  lib/progress.ts: ownedYardItems(progress) = starter ∪ earned items ∪ bought
                   placedItems(progress): filters unknown / unowned / duplicate (read time, D30)
                   starter sits in cell 0 while `placed` was never saved (D14)
                 │
  /playground  YardPage
     ├─ YardScene   yard 360×~300 (D33), 6 cells, standing animals (liked item cell
     │              or bottom edge; hats via hatOf), placing mode (D17)
     ├─ ItemShelf   bottom tab bar 내 물건 / 상점 / 모자, card row, buy sheet
     │              (useModalSheet), "텐트를 샀어요 · 바로 놓기" notice (D16)
     │              모자 tab = <HatRow animal={settings.pet} />
     └─ ClaimTopic per enterable topic, lifted out of HatRow (F6) → background claim + {error, retry} (D15)
home: "놀이터" pill under "방해꾼" (D20), dot = unseen yard item reward (D38)
result card: item/big reward → "놀이터에 놓기" → /playground, item id in router state, placing mode (D6, F7)
```

Design-twice (`ItemShelf`): shape 1 is three tab components that the page switches between. Shape 2 (chosen, D35) is one shelf that owns the tab state and the buy sheet. Shape 2 hides tab, sheet and notice state behind `{onPlace}` and keeps one owner for the "바로 놓기 → placing mode" hand-off.

Red flags:

- **Hand-synced list.** The shop list is derived from shapes × yellow, not typed out item by item.
- **Two ways to own an item.** `ownedYardItems` is the single answer used by both the yard and the shelf.
- **Split ownership.** `placed` is the only owner of positions; YardScene keeps only the transient placing mode.

Production failures:

- A stale `placed` value points to an unknown or unowned item. It is filtered at read time and the cell shows empty. Test.
- A buy is tapped twice fast. `buyItem` returns the same object when the item is already owned, so gold is not taken twice. Test.
- The claim fails offline (D15). Show one line, "새 보상을 확인하지 못했어요 · 다시", and keep the yard usable. Test.

Findings: none beyond the scope decisions.

### Section 2 (PR ③): Code quality

1. [INFORMATIONAL] (confidence 7/10) `src/components/HatRow.tsx:119`. The yard needs the same background claim as the hat sheet. Move `ClaimTopic` to one shared place (the yard page and HatRow both render it), not a copy. Carried as necessary work with no question.
2. [INFORMATIONAL] (confidence 7/10) The likedBy hint (D19) uses `PetPortrait headOnly`, like PR ①'s album faces. There is no new drawing except the starter item (D14).

Dispositions: both carried.

### Section 3 (PR ③): Tests

```
lib/progress: buyItem [ok | insufficientGold | owned → same obj] · placeItem [empty cell | swap returns old item | same item moves cells | not owned → same obj] · unplaceItem · ownedYardItems [starter + earned + bought] · placedItems [unknown/unowned/duplicate filtered; starter default when never saved]
data/progressRepository: ownedItems/placed sanitize (shape only; unknown ids kept)
lib/rewards: shop = 7 yellow items, each likedBy matches line 76 (one liked item per animal; P1 TODO test), starter not in rewards
YardPage (pages test): opens on 내 물건 when there is an unseen yard item else 상점 (D13 as amended by D38); buy flow with gold change and 바로 놓기; short of gold shows "골드 N 모자라요" + disabled 사기; placing mode + / 바꾸기 / 취소 (D17); empty-cell tap with nothing to place shows "스테이지를 깨면 물건이 생겨요" (D14); claim failure line (D15)
StageResult: item card has "놀이터에 놓기" and opens placing mode
HomePage: 놀이터 pill + dot (D20)
```

All of these are required proof of approved behaviour; no new test policy.

### Section 4 (PR ③): Performance

The yard renders at most 6 items and 4 animals, all static in PR ③. The background claim reuses `useTopicRounds` (one request per topic file on yard open, the same as the hat sheet). No issues found.

### NOT in scope (PR ③)

- The yard motion loop and walking toward liked items (D34 → PR ④).
- New shop drawings, and selling reward items early (D36).
- Gold sinks beyond 7 × 100 (OV10, later version).
- Yard sharing (Approach C).

### Implementation Tasks (PR ③)

- [ ] **P3-1 (P1, human: ~3h / CC: ~15min)** — rewards: shop catalog (yellow × 7 shapes, 100 gold), `likedBy` by shape (D39), starter item (colourless big) + its drawing, `getYardItem` (F5)
- [ ] **P3-2 (P1, human: ~4h / CC: ~20min)** — progress: `ownedItems` / `placed` + sanitize (numeric keys, F12), `buyItem` (union result, F8) / `placeItem` / `unplaceItem` (starter copy-in, F4), `ownedYardItems` / `placedItems`, yard seen marking (D38), context actions
- [ ] **P3-3 (P1, human: ~1d / CC: ~45min)** — YardPage + YardScene + ItemShelf on route `/playground` (D13–D19, D33), `--color-grass` token
- [ ] **P3-4 (P1, human: ~2h / CC: ~10min)** — lift ClaimTopic out of HatRow into PetPicker and YardPage, reporting {error, retry} for the D15 failure line (F6)
- [ ] **P3-5 (P1, human: ~2h / CC: ~10min)** — home 놀이터 pill + dot for unseen yard items (D20 as amended by D38, F10); result card "놀이터에 놓기" for item and big rewards (D6, F7)
- [ ] **P3-6 (P1, human: ~15min / CC: ~2min)** — privacy: "산 물건과 놀이터에 놓은 자리"

### Outside Voice (PR ③, Claude Plan subagent; Codex not installed, so this is not outside coverage)

There were 12 findings. Two needed a decision from the user; the other ten were corrections to the plan.

Decisions:

- **D38** (F1, F2), answer A: the home dot shows when there is an unseen yard item reward (`seenRewards`). Opening the yard marks owned yard item ids as seen, and a bought item counts as seen when it is bought. The first tab is 내 물건 when there are new items, otherwise 상점. This replaces the "unplaced" rule in D20 and D13.
- **D39** (F3), answer A: `likedBy` is keyed by shape. The cat likes 털실 공 in every colour, the dog likes 뼈다귀 in every colour, the rabbit likes 당근 밭 and the squirrel likes 도토리 나무. When several liked items are placed, the animal stands by the lowest cell index. The test checks one liked shape per animal.

Corrections (necessary implementation of approved contracts, applied without a question):

- **F4.** `placeItem` and `unplaceItem` first copy the implied `{0: starter}` when `placed` was never saved. An emptied yard keeps `placed: {}`, so the starter does not come back.
- **F5.** One `getYardItem(id)` covers rewards, shop items and the starter. The starter is a colourless `big` with its own drawing. A test checks that no shop id appears in a reward table.
- **F6.** Claiming moves out of `HatRow` into its callers (PetPicker and YardPage), so the files are not fetched twice. `ClaimTopic` reports `{error, retry}` for the D15 line, and "다시" retries every failed topic.
- **F7.** "놀이터에 놓기" appears for `item` and `big` rewards. The item id goes to `/playground` in router state. On refresh or Back the yard simply opens; an item that is already placed opens placing mode to move it.
- **F8.** `buyItem` returns a union like `openHint`: `{ok, progress} | {reason: 'insufficientGold' | 'owned'}`. The context action returns it to the sheet.
- **F9.** Yard height is `min(300px, 42dvh)`. The tab bar uses `env(safe-area-inset-bottom)`. Animals stand behind the cell labels, which sit above the animals.
- **F10.** The home pill gets its own position in `Page.module.css` and is checked at 360px.
- **F11.** Copy and tests use shop item names, for example "노랑 풍선을 샀어요".
- **F12.** Sanitize for `placed` keeps numeric keys ("0", "1", …) with string values; keys beyond the 6 cells are kept so an old tab never deletes a newer version's cells (/ship D6 2026-11-26, was "0"–"5" only). `placeItem` removes every stored copy of the item.

### Completion summary (PR ③)

- Step 0: Scope Challenge — scope reduced per recommendation (D34: motion loop to PR ④); structure B (D35)
- Reality rows: 7/7 tier-1 rows emitted, 0 unverified premises
- Architecture Review: 0 issues found (scope decisions D34–D37)
- Code Quality Review: 2 issues found (carried)
- Test Review: diagram produced, 6 groups of required tests (all proof of approved behaviour)
- Performance Review: 0 issues found
- NOT in scope: written
- What already exists: written
- TODOS.md updates: 0 items proposed (the PR ① P1 TODO is in scope)
- Failure modes: 0 critical gaps flagged
- Unresolved decisions: 0 in this review
- Outside voice: codex not installed; native Claude Plan subagent completed with 12 findings (2 decisions D38/D39, 10 corrections). This does not count as outside coverage.
- Parallelization: sequential (rewards → progress → yard UI → home/result entry)
- Lake Score: N/A (no completeness-scored answers)

## PR ④ eng review (2026-11-26, branch feat/yard-motion)

Target: this document, PR ④ scope only (the yard motion loop that D34 moved out of PR ③). PR ③ merged as #29 (`843d7ff`).

Approved PR ④ scope (carried; no new approval needed):

- D34: `useYardMotion` adds roaming, walking to liked items and pausing in hidden tabs. With reduced motion the animals stand still as in PR ③.
- Line 76 and D39: an animal goes to its liked shape. When several are placed it uses the lowest cell index.
- Line 77: the yard has its own light frame loop on `pestMotion.ts` pure functions, not `usePestMotion`.
- D18 and F9: animals never take taps, stand behind the cell labels, and the chosen pest is drawn in front. Hats show in the yard.
- D35: motion goes into `YardScene` (its file header line 3 says so).
- Performance note (line 429): one `requestAnimationFrame` for all 4 animals. It stops on unmount, under reduced motion and while the tab is hidden.

### Scope Challenge A: assessment (PR ④)

What already exists:

- **`src/lib/pestMotion.ts`**: `pickRoamTarget`, `stepToward`, `travelSpeed`, `isInside` and `clampToArea`, all pure. But `areaBounds` (line 37) hard-codes `PEST_SIZE` (56 to 96 px), and yard animals are 50 or 60 px (`YardScene.tsx:87`).
- **`src/lib/pestAnimals.ts`**: each animal has `speed` (50 to 130 px/s) and `gait`, and `gaitLift` gives the hop height.
- **`src/hooks/usePestMotion.ts`**: the play-screen loop. Its patterns are reused, not the hook: rAF with `MAX_DT` 0.05 s (line 81), `subscribe` so frames do not re-render React (line 76), `prefersReducedMotion` (line 85) and `ResizeObserver` measuring (line 314).
- **`src/components/PestLayer.tsx:150-159`**: facing flip with hysteresis, plus stretch and squash from `hop`.
- **`src/hooks/usePest.ts:371`**: pauses on `visibilitychange`. The yard has no pest reducer, so it needs its own listener.
- **`src/components/YardScene.tsx`**: animals are placed by CSS grid percentages (`YardScene.module.css:116-128`). `standingCell` (line 28) does the D39 lowest-cell rule.

Complexity: 4 changed source files (`pestMotion.ts`, new `useYardMotion.ts`, `YardScene.tsx`, `YardScene.module.css`) plus tests, and 1 new module [estimated from D34 and line 77]. That is under the 8-file and 2-module gate, so B is skipped.

Search check: the rAF, visibility and reduced-motion patterns are already in this repo [Layer 1]. Aside is not installed, and no web search was needed for a pattern the repo already uses.

TODOS cross-reference: nothing in `TODOS.md` blocks this. "Sticker art palette and sizes" (named art sizes) touches the same 50/60 literals but stays separate.

Premise table:

| premise | claim                                                 | receipt                                                               | verdict |
| ------- | ----------------------------------------------------- | --------------------------------------------------------------------- | ------- |
| P1      | yard animals stand still today                        | `YardScene.tsx:3` "움직임은 다음 PR(D34)이 이 부품에 얹는다"          | true    |
| P2      | `useYardMotion` does not exist on main                | `grep -rn useYardMotion src` on `843d7ff`: none                       | true    |
| P3      | reduced motion is only the OS setting (no app toggle) | `usePestMotion.ts:85-89`; `src/types/settings.ts` has no motion field | true    |
| P4      | `areaBounds` cannot be reused for 50/60 px animals    | `pestMotion.ts:38` `const half = PEST_SIZE.near / 2`                  | true    |
| P5      | cells sit above animals                               | `YardScene.module.css:29` `z-index: 2` vs `:111` `z-index: 1`         | true    |

REALITY: premise-table pass unverified=0 (5 premises, all with receipts) src/components/YardScene.tsx:3
REALITY: already-done pass origin/main 843d7ff has no useYardMotion (grep: none) src/components/YardScene.tsx:3
REALITY: surface-check pass no new route or CLI; /playground already exists src/pages/YardPage.tsx:1
REALITY: binding-decisions pass D34, D18, D39, F9 and D35 carried; decision-search (branch) returned none docs/eng/rewards-playground.md:1275
REALITY: numbers pass yard min(300px, 42dvh) [measured: YardScene.module.css:4]; speeds 50–130 px/s [measured: pestAnimals.ts]; sizes 50/60 [measured: YardScene.tsx:87] src/components/YardScene.module.css:4
REALITY: deferred-asks pass no linked issue for PR ④ docs/eng/rewards-playground.md:1275
REALITY: pr-count pass PR ④ is the one extra PR that D34 created; no further split docs/eng/rewards-playground.md:1275

### Scope record (PR ④)

feature answers: none proposed (D34 scope as written); structure: gate not tripped (4 source files, 1 new module); accepted scope: `useYardMotion` + yard pure functions in `pestMotion.ts` + `YardScene` drawing from frames; pending remedies: none.

### Scope Challenge C: findings (PR ④)

1. [INFORMATIONAL] (confidence 9/10) `src/lib/pestMotion.ts:38` `const half = PEST_SIZE.near / 2`. `areaBounds` and `clampToArea` assume a 96 px pest. Yard bounds need the animal's size as an input: the feet stay on the grass below the sky band (20%) and the whole body stays inside the yard. This is a new pure function, a correction with no question.
2. [INFORMATIONAL] (confidence 8/10) `src/components/YardScene.module.css:30-33` `inset: 22% 2% 3%` and `grid-template-rows: 1fr 1.15fr`. JS must not copy these percentages (red flag 8, hand-synced list). The hook measures the cell buttons' rects to get each cell's "beside the item" point. This is a correction with no question.

Dispositions: both carried as necessary implementation.

Scope Challenge result: scope accepted as-is.

### Section 1 (PR ④): Architecture

```
YardPage ── items (placedItems), pet, hatOf ──▶ YardScene
                                                 │ liked: {rabbit: cell?, dog: cell?, cat: cell?, squirrel: cell?}
                                                 │        (standingCell, D39 lowest cell)
                                                 ▼
                     useYardMotion({ yardRef, cellRefs, liked, random })
                       measure (ResizeObserver): yard size, cell rects ──▶ bounds per animal size (finding 1)
                       reduced motion? ──yes──▶ each animal at its standing point, no loop (D18)
                                      └─no──▶ one rAF for 4 animals (dt ≤ 0.05 s)
                                               per animal: walk ─arrive─▶ rest ─timer─▶ next target
                                               target = liked cell point | random grass point
                       visibilitychange hidden ──▶ cancel rAF; visible ──▶ restart (no teleport)
                       subscribe(id, listener) ──▶ frames {x, y, hop, facing}
                                                 ▼
                     YardScene animal <span>: style.transform per frame (no React re-render)
```

Design-twice (`useYardMotion` is a new module):

- Shape 1 (chosen): one hook owns all 4 animals in one ref and one rAF, and returns `subscribe(id, listener)`. The loop, visibility pause, reduced motion and measuring are hidden behind one small surface.
- Shape 2: a per-animal `useYardAnimal` hook used 4 times, each with its own rAF and its own `visibilitychange` listener. Each hook is simpler, but it repeats the loop 4 times and breaks line 429 (one rAF).
- Pick: Shape 1, because it hides more behind less.

Red flags screened on Shape 1:

- **Hand-synced list**: cell geometry is measured, not copied from CSS (Scope finding 2).
- **Split ownership**: positions are owned only by the hook. `placed` stays the only owner of which cell holds what. The hook reads `liked` and never writes progress.
- **Two ways to do one task**: today the CSS grid places standing animals. If the hook also places them, there are two layouts. This is D41.

Production failures:

- Items change while an animal walks (placed, moved, removed). The hook reads `liked` from a ref every frame, so the animal turns toward the new cell, or back to roaming when the item is gone. Test.
- The yard resizes (rotation, or `42dvh` changing when the URL bar hides). Positions and targets are clamped into the new bounds and cell points are measured again. Test.
- The tab is hidden for minutes. The rAF is cancelled; on return `last` resets, so `dt` is never larger than 0.05 s and nothing teleports. Test.

## Decision ledger (PR ④)

### R9: what an animal does at its liked item

Finding: Section 1, design gap, confidence 8/10, `docs/eng/rewards-playground.md:91` "좋아하는 물건을 놓으면 해당 동물이 그쪽으로 간다", reviewer: plan-eng-review (Claude)
Plan baseline: line 76/91 say the animal "goes there". Nothing says what it does after it arrives.
Runtime evidence: PR ③ shows it standing beside the item forever (`YardScene.tsx:69-73`).
Comparison grid:

| Choice                         | Current                      | A                                                  | B                                         |
| ------------------------------ | ---------------------------- | -------------------------------------------------- | ----------------------------------------- |
| R9 behaviour after arriving    | stands still (PR ③)          | stays 8–12 s, roams 1–2 stops, comes back, repeats | stays beside it until the item is removed |
| R10 reduced-motion layout path | CSS grid (PR ③), pending D41 | pending                                            | pending                                   |
| Roam rest between stops        | none yet                     | 1.5–4 s (plan value)                               | 1.5–4 s (plan value)                      |

Question D40:
D40 — 좋아하는 물건에 도착한 동물은 그다음 뭘 하나요?
Project/branch/task: feat/yard-motion, PR ④ 놀이터 움직임(useYardMotion).
ELI10: 설계에는 "좋아하는 물건을 놓으면 그 동물이 그쪽으로 간다"까지만 있고, 도착한 뒤는 없습니다. 계속 옆에 서 있으면 단순하지만, 고양이 털실 공·강아지 뼈다귀(상점 100골드)·토끼 당근 밭·다람쥐 도토리 나무를 다 놓으면 네 마리가 모두 멈춰서 PR ③처럼 정지된 마당이 됩니다.
Stakes if we pick wrong: 다 놓은 사람일수록 마당이 멈춰 보여서 꾸민 보람이 줄거나, 반대로 물건 곁을 너무 자주 떠나 "좋아한다"는 느낌이 약해집니다.
Recommendation: A because 좋아하는 물건을 다 놓아도 마당이 살아 있고, 추가 비용은 상태 하나와 타이머뿐입니다.
Completeness: A=9/10, B=7/10
Pros / cons:
A) 머물다 산책하고 돌아오기 (recommended)
✅ 물건 옆에 8~12초 머물다가 1~2곳을 돌아다니고 다시 물건으로 돌아와서, 다 놓아도 마당이 계속 움직입니다
✅ 대부분의 시간을 물건 곁에서 보내서 "이 물건을 좋아한다"는 느낌이 그대로 남습니다
❌ 상태가 하나 더(돌아오기) 생기고 타이머 테스트가 늘어납니다 (human: ~2h / CC: ~10min 추가)
B) 물건 옆에 계속 있기
✅ 가장 단순합니다: 목표가 물건이면 도착해서 두리번거리기만 하고, 물건을 치우면 다시 돌아다닙니다
✅ 움직임 줄이기 배치(D18)와 도착 뒤 모습이 같아서 설명이 쉽습니다
❌ 좋아하는 물건 네 개를 다 놓으면 네 마리가 모두 멈춰서, 이 PR의 목적인 움직이는 마당이 사라집니다
Net: 다 꾸민 마당이 계속 살아 있는 것 대 상태 하나 적은 단순함.
Header: 물건 곁 동작
Options:
A) 머물다 산책하고 돌아오기 (recommended)
물건 옆에 8~12초 머물다가 마당을 1~2곳 돌아다니고 다시 돌아옵니다. 다 놓아도 마당이 움직입니다. (human: ~2h / CC: ~10min 추가)
B) 물건 옆에 계속 있기
도착하면 물건 옆에서 두리번거리기만 하고, 물건을 치우면 다시 돌아다닙니다. 가장 단순하지만 다 놓으면 마당이 멈춥니다.

State: approved
Actual answer: A) 머물다 산책하고 돌아오기 (AskUserQuestion D40, 2026-11-26)
Accepted scope: An animal whose liked item is placed walks to the point beside it and stays 8–12 s. Then it roams to 1–2 random grass points (resting 1.5–4 s at each) and walks back, and this repeats. Animals with no liked item placed only roam. When the item is removed it goes back to roaming; when it moves while the animal is staying there or heading there, the animal walks to the new cell at once (Section 1 production failure 1). Tests cover the stay, leave and return cycle.
History: none

### R10: one or two ways to place the animals

Finding: Section 1 red flag 6 (two ways to do one task), confidence 8/10, `src/components/YardScene.module.css:116-128` (`.animal` top/left from `--col`/`--row`), reviewer: plan-eng-review (Claude)
Plan baseline: D34: "PR ③ shows every animal standing still, using D18's reduced-motion layout". PR ④ adds motion to `YardScene` (D35). Nothing says who places animals under reduced motion once the hook exists.
Runtime evidence: today only CSS places animals (`YardScene.tsx:70-74` sets `--col`/`--row`; `YardPage.test.tsx:157-163` checks `data-by-item`).
Comparison grid:

| Choice                     | Current        | A                                                                                                                                         | B                                                                                                                             |
| -------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| R9 behaviour at liked item | approved D40 A | D40 A (unchanged)                                                                                                                         | D40 A (unchanged)                                                                                                             |
| R10 who places animals     | CSS grid only  | the hook places every animal, also under reduced motion (standing points from measured cells, no loop); the CSS grid placement is removed | CSS grid under reduced motion and before the first measure; the hook only when moving, starting from the same standing points |
| Start point with motion on | n/a            | standing point (D18)                                                                                                                      | standing point (D18)                                                                                                          |

Question D41:
D41 — 동물 자리를 누가 정하나요(움직임 줄이기일 때 포함)?
Project/branch/task: feat/yard-motion, PR ④ 놀이터 움직임(useYardMotion).
ELI10: 지금은 CSS가 동물을 칸 옆이나 아래 줄에 세웁니다. 움직임을 넣으면 새 hook이 동물 위치를 px로 계산합니다. 두 방법을 같이 두면 움직임 줄이기와 첫 화면은 CSS, 평소는 hook이라서 같은 "서 있는 자리"를 두 곳에서 계산하게 됩니다.
Stakes if we pick wrong: 두 곳이 조금만 달라도 움직임이 시작될 때 동물이 한 번 툭 튀고, 나중에 마당 배치를 바꿀 때 한쪽만 고쳐서 어긋납니다.
Recommendation: A because 서 있는 자리를 한 곳(hook)에서만 계산해서, 움직임 줄이기와 평소 화면이 절대 어긋나지 않습니다.
Completeness: A=9/10, B=7/10
Pros / cons:
A) hook 하나로 (recommended)
✅ 서 있는 자리·돌아다니는 자리 모두 hook이 재서 정하므로 움직임 시작 때 튀는 일이 없습니다
✅ CSS의 --col/--row 배치를 지워서, 마당 배치를 바꿀 때 고칠 곳이 한 곳뿐입니다
❌ 처음 재기 전 한 프레임은 동물을 숨겨야 하고, 테스트에서 칸 크기(getBoundingClientRect)를 흉내 내야 합니다
B) CSS와 hook 둘 다
✅ 움직임 줄이기 화면이 PR ③에서 낸 그대로라서 그 경로의 위험이 0입니다
✅ 칸을 재기 전에도 동물이 제자리에 보여서 숨길 필요가 없습니다
❌ 서 있는 자리를 CSS 퍼센트와 hook px 두 곳에서 계산해서, 어긋나면 움직임 시작 때 동물이 튑니다
Net: 자리 계산 한 곳 대 PR ③ 화면을 그대로 두는 안전함.
Header: 자리 정하기
Options:
A) hook 하나로 (recommended)
움직임 줄이기일 때도 hook이 잰 칸 위치로 동물을 세우고 루프만 돌리지 않습니다. CSS 칸 배치(--col/--row)는 지웁니다. 재기 전 한 프레임은 숨깁니다.
B) CSS와 hook 둘 다
움직임 줄이기와 처음 화면은 지금 CSS 배치 그대로, 움직일 때만 hook이 px로 그립니다. 서 있는 자리를 두 곳에서 계산합니다.

State: approved
Actual answer: A) hook 하나로 (AskUserQuestion D41, 2026-11-26)
Accepted scope: `useYardMotion` places every animal in px from the measured yard and cell rects. Under reduced motion it computes the D18 standing points (beside the liked item at the lowest cell, otherwise a slot on the bottom row) as pure functions, emits one frame per measure, and starts no rAF. With motion on, each animal starts at the same standing point. The `--col`/`--row` placement in `YardScene.module.css:116-128` and `YardScene.tsx:70-74` is removed. Animals stay hidden (`visibility: hidden`) until their first frame. `data-by-item` stays on each animal for the existing test (`YardPage.test.tsx:157-163`). Tests stub `getBoundingClientRect` for the yard and cells.
History: none

### R11: share the hop and facing pose with PestLayer

Finding: Section 2 shared code, confidence 8/10, `src/components/PestLayer.tsx:150-159` (`const side = Math.sin(facing); if (side > 0.35) flip = 1; … figure.style.transform = \`scale(${sx * flip}, ${sy})\``), reviewer: plan-eng-review (Claude)
Plan baseline: line 77 says to build on `pestMotion.ts` pure functions. Nothing says how the yard draws hop, stretch and facing.
Runtime evidence: the pose math lives inline in PestLayer's subscribe callback (about 9 lines, flip hysteresis in a closure variable). Callers: PestLayer.tsx:150-159 (existing), YardScene animal drawing (proposed, D41 A).
Shared-code rubric: 2 callers (1 existing, 1 proposed, an assumption from D41 A). Same inputs (`hop`, `facing`, previous flip) and same output (`flip`, `sx`, `sy`); no side effects. Destination: `pestMotion.ts` `figurePose({ hop, facing, flip })`. Implementation lines: about 9 removed from PestLayer, about 14 added (function + doc), and the yard uses about 3 instead of a 9-line copy. Saved compared with copying: about 4 lines; including tests (one table test replaces two), about 10. Blast radius: a bug changes how both pests hop, which PestLayer.test and the new test both catch.
Comparison grid:

| Choice                     | Current                  | A                                                                                        | B                                           |
| -------------------------- | ------------------------ | ---------------------------------------------------------------------------------------- | ------------------------------------------- |
| R9 behaviour at liked item | approved D40 A           | D40 A                                                                                    | D40 A                                       |
| R10 who places animals     | approved D41 A           | D41 A                                                                                    | D41 A                                       |
| R11 pose math              | inline in PestLayer only | `figurePose` pure fn in `pestMotion.ts`, used by PestLayer and YardScene, one table test | YardScene keeps its own copy of the 9 lines |

Question D42:
D42 — 뛰기·방향 돌리기 계산을 풀이 화면 방해꾼과 같이 쓸까요?
Project/branch/task: feat/yard-motion, PR ④ 놀이터 움직임(useYardMotion).
ELI10: 풀이 화면 방해꾼은 뛸 때 길쭉해지고 내려앉을 때 납작해지며, 옆으로 갈 때만 몸을 돌립니다. 이 계산 9줄이 PestLayer 안에 들어 있습니다. 마당 동물도 똑같이 움직여야 하는데, 이 계산을 함수 하나로 빼서 같이 쓸지, 마당에 한 벌 더 베낄지 정합니다.
Stakes if we pick wrong: 베끼면 나중에 한쪽만 고쳐서 풀이 화면과 마당의 같은 동물이 다르게 뛰고, 빼면 PestLayer(이미 출시된 화면)도 같이 건드립니다.
Recommendation: A because 같은 동물이 두 화면에서 똑같이 움직이는 것이 보장되고, 테스트도 하나로 줄어듭니다.
Completeness: A=9/10, B=7/10
Pros / cons:
A) 함수로 빼서 같이 쓰기 (recommended)
✅ pestMotion.ts의 figurePose 하나를 두 화면이 써서, 뛰는 모양이 어긋날 일이 없습니다
✅ 표 테스트 하나로 늘어남·납작해짐·방향 유지(떨림 방지)를 한 번에 지킵니다
❌ 이미 출시된 PestLayer 코드를 같이 바꿔서, 그 화면의 기존 테스트를 다시 확인해야 합니다 (human: ~1h / CC: ~5min)
B) 마당에 따로 베끼기
✅ PestLayer를 전혀 건드리지 않아 풀이 화면 위험이 0입니다
✅ 마당만 다르게 움직이고 싶을 때 바로 고칠 수 있습니다
❌ 같은 9줄이 두 곳에 생겨서, 한쪽만 고치면 같은 동물이 화면마다 다르게 뜁니다
Net: 두 화면의 같은 움직임 보장 대 출시된 PestLayer를 안 건드리기.
Header: 뛰기 계산
Options:
A) 함수로 빼서 같이 쓰기 (recommended)
pestMotion.ts에 figurePose를 두고 PestLayer와 마당이 함께 씁니다. PestLayer도 이 함수로 바꿉니다. (human: ~1h / CC: ~5min)
B) 마당에 따로 베끼기
PestLayer는 그대로 두고, 마당 그리기에 같은 계산을 한 벌 더 둡니다.

State: approved
Actual answer: A) 함수로 빼서 같이 쓰기 (AskUserQuestion D42, 2026-11-26)
Accepted scope: `figurePose({ hop, facing, flip }) → { flip, sx, sy }` in `pestMotion.ts` with the current numbers (flip only when |sin(facing)| > 0.35, stretch = min(hop, 12) / 12, sy = 1 + 0.08 × stretch and sx = 1 − 0.05 × stretch when hop > 0.5, otherwise 1). PestLayer.tsx:150-159 calls it, and YardScene uses it for each animal. One table test in `pestMotion.test.ts`. The existing PestLayer test (`PestLayer.test.tsx:87-91`: `scale(-1, 1)` facing left, `scale(0.95, 1.08)` mid-hop) stays green unchanged as regression proof.
History: none

### Section 1 (PR ④): findings and dispositions

1. [INFORMATIONAL] (confidence 8/10) `docs/eng/rewards-playground.md:91`: what an animal does after it reaches its liked item. Accepted D40 A (R9).
2. [INFORMATIONAL] (confidence 8/10) `src/components/YardScene.module.css:116-128`: two ways to place animals. Accepted D41 A (R10).

### Section 2 (PR ④): Code quality

1. [INFORMATIONAL] (confidence 8/10) `src/components/PestLayer.tsx:150-159`: the pose math would be copied. Accepted D42 A (R11).
2. [INFORMATIONAL] (confidence 9/10) `src/hooks/usePestMotion.ts:85` `function prefersReducedMotion(): boolean` is private, and the yard needs the same check. Export it and import it (reuse ladder rung 1, no new code). This is a correction with no question.
3. [INFORMATIONAL] (confidence 7/10) Timing for the yard (stay 8–12 s from D40, roam rest 1.5–4 s, 1–2 roam stops) goes in one `YARD_TIMING` constant next to the yard pure functions in `pestMotion.ts`, like `PEST_TIMING` in `pest.ts:35`. Random picks use `randomIntBetween` (`random.ts:4`) with an injected `RandomFn` so tests are fixed. This is a correction with no question.

Pure functions added to `pestMotion.ts` (all take plain values and return values):

- `yardBounds({ area, size, sky })`: the feet range for an animal of `size` px. Feet stay below the sky band; the body and the largest gait lift stay inside the yard. A yard too small gives one centre point (same rule as `areaBounds`).
- `standingPoint({ cell?: Box, slot, bounds })`: beside the liked item's measured cell (feet at the cell's lower part, to the right of the art), otherwise bottom-row slot `slot` of 4, clamped into `bounds`.
- `nextYardLeg({ leg, liked, random })`: the trip state machine from D40: `home` (stay 8–12 s) → `roam` × 1–2 (rest 1.5–4 s each) → `home`. With no liked cell it is `roam` forever.
- `figurePose` (D42).

Dispositions: 1 accepted (D42 A), 2 and 3 carried as corrections.

### Section 3 (PR ④): Tests

```
CODE PATHS                                              USER FLOWS
[+] lib/pestMotion.ts                                   [+] Open /playground (motion on)
  ├── yardBounds                                          ├── [GAP] animals start at standing points, then walk
  │   ├── [GAP] feet below sky, body inside               └── [GAP] cat walks to a placed 털실 공 (after 놓기)
  │   └── [GAP] tiny yard → centre point                [+] Open /playground (reduced motion)
  ├── standingPoint                                       └── [★★ TESTED] cat by item, dog on bottom row
  │   ├── [GAP] liked cell → beside it                        — YardPage.test.tsx:157-163, attribute only, runs
  │   │                                                         with motion on today; add matchMedia stub (O4)
  │   │                                                     └── [GAP] place item → animal moves beside it (O2)
  │   └── [GAP] no liked → bottom slot, clamped          [+] Background tab, back again
  ├── nextYardLeg (D40)                                   └── [GAP] no jump on return (dt ≤ 0.05 s)
  │   ├── [GAP] home stay 8–12 s → roam 1–2 → home      [+] Rotate / URL bar hides
  │   └── [GAP] no liked → roam only                      └── [GAP] positions clamped into new yard
  └── figurePose (D42)
      ├── [★★ TESTED via PestLayer.test.tsx:87-91]
      └── [GAP] hysteresis (|sin| ≤ 0.35 keeps flip), hop ≤ 0.5 → 1
[+] hooks/useYardMotion.ts
  ├── [GAP] reduced motion: one frame per measure, no rAF
  ├── [GAP] liked moved while staying → new cell at once; removed → roam
  ├── [GAP] hidden → rAF cancelled; visible → resumes
  ├── [GAP] resize → clamp positions and targets
  └── [GAP] unmount → rAF, observer and listener cleaned up
[+] components/YardScene.tsx
  └── [GAP] animal hidden until first frame, then transform + figurePose scale

COVERAGE: 2/17 paths tested (12%)  |  Code paths: 1/13  |  User flows: 1/4
QUALITY: ★★★:0 ★★:2 ★:0  |  GAPS: 15 (0 E2E, 0 eval)
```

Every gap is required proof of approved behaviour (D34, D40, D41, D42 and the Section 1 production failures), so no new test policy is asked. Proposed tests:

- `src/lib/pestMotion.test.ts` (extend): one table per pure function above. Value: protects=feet stay on grass and inside the yard for 50/60 px animals; fails_when=bounds reuse PEST_SIZE or ignore the sky band; why_new=no yard bounds test exists; seam=none; no_claim=real CSS layout (numbers only).
- `src/lib/pestMotion.test.ts` (extend): `nextYardLeg` with fixed random. Value: protects=D40 stay 8–12 s, 1–2 roam stops, then home; fails_when=the animal never leaves or never returns; why_new=new state machine; seam=none; no_claim=timing feel on a device.
- `src/hooks/useYardMotion.test.tsx` (new, fake rAF and timers like `usePestMotion.test.tsx:90-100`, stubbed rects like `:19-34`): reduced motion, start points, walk toward liked cell, move/remove item, hidden/visible, resize, unmount. Value: protects=one loop for 4 animals that pauses when hidden and never teleports; fails_when=visibility listener missing or dt not capped; why_new=new hook; seam=none (random and refs are already parameters, like usePestMotion); no_claim=real browser rAF timing (fake timers).
- `src/pages/YardPage.test.tsx` (extend): the existing `data-by-item` test stays; add one check that an animal gets a `transform` after the yard is measured. Value: protects=YardScene draws hook frames; fails_when=subscribe is not wired; why_new=the page test checks attributes only; seam=none; no_claim=visual position (jsdom has no layout).

Tests made obsolete by this plan: none. The `data-by-item` test is kept on purpose.

Test plan artifact: `~/.gstack/projects/web-app-quiz2/smkim-feat-yard-motion-eng-review-test-plan-20261126-142152.md`.

Dispositions: all 15 gaps carried as required proof.

### Section 4 (PR ④): Performance

One rAF for 4 animals. Each frame writes 2 inline styles per animal (position and figure scale), with no React render, no layout read and no allocation beyond small point objects. Rects are read only in the `ResizeObserver` callback and when `placed` changes, never per frame. The loop stops when hidden, under reduced motion and on unmount. Scale: 4 animals × 60 fps = 240 style writes per second [estimated]. No issues found.

### Outside Voice (PR ④, Claude Plan subagent; Codex not installed, so this is not outside coverage)

It returned 10 findings (VERDICT: FINDINGS), and the parent checked each against the code. 6 are corrections of how approved behaviour is built and are applied with no question. 4 need a decision (D44–D47), and the file count reopened the complexity gate (D43).

Corrections (applied to the working plan):

- **O1 (High).** The sky band exists only as the gradient literal `0 20%` (`YardScene.module.css:9`). `yardBounds` takes the grass top from the measured `.cells` rect top (`:30`, `inset: 22%`), never a JS `0.2`. The `sky` parameter becomes `grassTop` in px.
- **O2 (High).** Under reduced motion there are no frames. An effect keyed on the `liked` map recomputes the standing points and emits, and so does the measure. A new test: reduced motion + place 털실 공 → the cat's frame moves beside it.
- **O3 (Medium).** The D40 stay (8–12 s) and roam rests (1.5–4 s) count down from the capped `dt` inside the frame step, not `setTimeout`. Nothing advances while frames stop. `nextYardLeg` stays pure and is tested without timers.
- **O4 (Medium, verified: `src/test/setup.ts` has no `matchMedia`, `usePestMotion.test.tsx:242` stubs it).** Existing `/playground` page tests run with motion on. `YardPage.test.tsx:150-163` gets a reduced-motion stub so it keeps proving the still layout. The Section 3 diagram row "★★ TESTED (reduced motion)" is corrected to "★★ TESTED (attribute only, motion on); add matchMedia stub". Implementation checks that the vitest jsdom environment provides `requestAnimationFrame`. If it does not, the page tests stub it like `usePestMotion.test.tsx:90-100`.
- **O6 (Medium, verified: `PestLayer.module.css:47-56`).** Each yard animal gets an inner figure wrapper: the outer span takes `translate`, and the inner one takes the `figurePose` scale with `transform-origin: 50% 95%` and the same 90 ms ease-out transition.
- **O7 (Low).** The item art size in `standingPoint` comes from `reward.kind` (`big` 64, else 48, `YardScene.tsx:113`), through one exported constant that both YardScene and the hook read. It is not measured.

Reopened by O5 (file count): the honest count is 6 source files (`pestMotion.ts`, `useYardMotion.ts` new, `YardScene.tsx`, `YardScene.module.css`, `PestLayer.tsx` for D42, `usePestMotion.ts` for the export) plus 3 test files = 9. That trips the 8-file gate.

### Scope record (PR ④, revised after O5)

feature answers: none proposed; structure: D43 A Original arrangement (AskUserQuestion D43, 2026-11-26): no smaller arrangement keeps D40–D42; accepted scope: 6 source files + 3 test files, 1 new module (`useYardMotion`), with corrections O1–O4, O6 and O7; pending remedies: D44 (where `prefersReducedMotion` lives), D45 (animal draw order), D46 (`visibilitychange` listener), D47 (reduced-motion positions).

Scope Challenge result: scope accepted as-is (unchanged by D43).

### R12: where `prefersReducedMotion` lives

Finding: Outside Voice O5 (Medium), confidence 7/10, `src/hooks/usePestMotion.ts:85` `function prefersReducedMotion(): boolean` (private), reviewer: Claude Plan subagent. The parent also found 3 inline copies of the same check: `CoinBurst.tsx:14`, `StatusViews.tsx:53`, `StickerAlbum.tsx:190` (`globalThis.matchMedia?.(`).
Plan baseline: Section 2 finding 2 (correction): export it from `usePestMotion.ts` and import it in `useYardMotion.ts`.
Runtime evidence: one private function plus 3 inline copies, verified by grep.
Comparison grid:

| Choice              | Current                               | A Apply                                                                           | B Keep                         | C Investigate                                                                    | D Defer                                   |
| ------------------- | ------------------------------------- | --------------------------------------------------------------------------------- | ------------------------------ | -------------------------------------------------------------------------------- | ----------------------------------------- |
| R12 helper location | export from `usePestMotion.ts` (plan) | new `src/lib/reducedMotion.ts`, used by both hooks; the 3 inline copies untouched | export from `usePestMotion.ts` | look at the 3 inline copies (≤15 min) and come back with a choice; no change yet | stays pending; implementation waits on it |
| D43 structure       | approved A                            | A (10 files, 2 new modules)                                                       | A (9 files)                    | A                                                                                | A                                         |

Question D44:
D44 — "움직임 줄이기" 확인 함수를 어디에 둘까요?
Project/branch/task: feat/yard-motion, PR ④ 놀이터 움직임(useYardMotion).
ELI10: 휴대폰의 "동작 줄이기" 설정을 읽는 5줄짜리 함수가 지금 usePestMotion.ts 안에 숨어 있습니다. 마당 hook도 이 함수가 필요합니다. 계획은 그 파일에서 내보내 쓰는 것이고, 외부 검토는 hook이 다른 hook 파일을 불러오는 것보다 src/lib에 따로 두자고 했습니다. 같은 확인이 CoinBurst·StatusViews·StickerAlbum에도 한 줄씩 따로 들어 있습니다.
Stakes if we pick wrong: lib로 옮기면 파일이 하나 늘고(10개), 그대로 두면 나중에 다른 곳에서 쓰려는 사람이 hook 파일을 불러오게 됩니다. 어느 쪽이든 사용자가 보는 동작은 같습니다.
Recommendation: B because 동작이 같고 가장 작은 변경이며, 5곳을 한 함수로 모으는 일은 그 3곳까지 같이 고치는 따로 하는 정리가 더 맞습니다.
Note: options differ in kind, not coverage — no completeness score.
Pros / cons:
A) lib로 옮기기
✅ src/lib/reducedMotion.ts 하나에 두어, 나중에 CoinBurst 등 3곳도 같은 함수로 바꾸기 쉽습니다
✅ hook 파일이 다른 hook 파일의 도우미를 불러오는 일이 없어집니다
❌ 파일이 10개, 새 모듈이 2개가 되고, 나머지 3곳은 여전히 따로 남습니다 (human: ~20min / CC: ~3min)
B) usePestMotion에서 내보내기 (recommended)
✅ 새 파일 없이 export 한 단어로 끝나서 PR이 가장 작습니다
✅ 풀이 화면 방해꾼 코드의 동작이 한 글자도 바뀌지 않습니다
❌ 마당 hook이 방해꾼 hook 파일을 불러오게 되어, 두 hook이 파일로 엮입니다
C) 먼저 3곳 살펴보기
✅ 3곳의 확인이 정말 같은지 15분 안에 보고 나서 고를 수 있습니다
✅ 5곳을 한 번에 모을지 판단할 근거가 생깁니다
❌ 이 질문이 한 번 더 열리고, 그동안 구현이 이 부분에서 기다립니다
D) 이 제안만 미루기
✅ 지금은 정하지 않고 넘어가서 다른 질문을 먼저 끝낼 수 있습니다
✅ 나중에 정리 작업에서 한 번에 정할 수 있습니다
❌ 정하지 않은 채로 남아서, 구현할 때 이 함수를 어디서 가져올지 막힙니다
Net: 가장 작은 PR 대 나중 정리를 쉽게 하는 파일 하나.
Header: 확인 함수
Options:
A) lib로 옮기기
src/lib/reducedMotion.ts를 새로 두고 두 hook이 씁니다. CoinBurst 등 3곳은 그대로입니다. 파일 10개. (human: ~20min / CC: ~3min)
B) usePestMotion에서 내보내기 (recommended)
지금 계획대로 usePestMotion.ts의 함수에 export만 붙이고 마당 hook이 불러옵니다. 파일 9개.
C) 먼저 3곳 살펴보기
CoinBurst·StatusViews·StickerAlbum의 확인을 15분 안에 비교하고 다시 묻습니다. 그동안 바꾸지 않습니다.
D) 이 제안만 미루기
이 행만 정하지 않은 채로 둡니다. 다른 결정은 그대로입니다.

State: approved
Actual answer: A) lib로 옮기기 (AskUserQuestion D44, 2026-11-26)
Accepted scope: new `src/lib/reducedMotion.ts` exporting `prefersReducedMotion()` (the body from `usePestMotion.ts:85-90`, unchanged). `usePestMotion.ts` imports it instead of its private copy; `useYardMotion.ts` imports it. `CoinBurst.tsx:14`, `StatusViews.tsx:53` and `StickerAlbum.tsx:190` stay as they are. Count becomes 7 source + 3 test files = 10, with 2 new modules (`useYardMotion`, `reducedMotion`). This still fits D43 A, because no smaller arrangement exists and the extra file is the user's choice. No new test: `usePestMotion.test.tsx:241-253` (reduced motion stays still) is the regression proof for the move.
History: Section 2 finding 2 planned the export from `usePestMotion.ts`; replaced by this answer.

### R13: which animal is drawn in front

Finding: Outside Voice O8 (Low), confidence 7/10, `src/components/YardScene.module.css:130-132` (`.animal[data-front='true'] { z-index: 1; }`), reviewer: Claude Plan subagent
Plan baseline: D18 "the chosen pest is drawn in front". In PR ③ animals never overlap much because they stand in fixed spots.
Runtime evidence: draw order is fixed. The chosen pest is drawn last (`YardScene.tsx:45-47`); the others follow `PEST_ANIMALS` order.
Comparison grid:

| Choice                         | Current                       | A Apply                                                                                    | B Keep                                   | C Investigate                                                        | D Defer       |
| ------------------------------ | ----------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------- | -------------------------------------------------------------------- | ------------- |
| R13 draw order                 | fixed: chosen pest last (D18) | per frame z-index from feet `y` (lower on the grass = in front); the chosen pest wins ties | fixed order, chosen pest always in front | check overlap in the browser after building (≤15 min); no change yet | stays pending |
| D18 animals behind cell labels | approved                      | kept (animal z-index stays below `.cells`)                                                 | kept                                     | kept                                                                 | kept          |

Question D45:
D45 — 돌아다니다 겹치면 어느 동물이 앞에 보이나요?
Project/branch/task: feat/yard-motion, PR ④ 놀이터 움직임(useYardMotion).
ELI10: 지금은 고른 방해꾼이 늘 맨 앞이고 나머지는 정해진 순서로 그려집니다. 서 있기만 할 때는 문제가 없었지만, 돌아다니면 풀밭 아래쪽(보는 사람에게 가까운 쪽)에 있는 동물이 위쪽 동물 뒤로 숨는 일이 생깁니다. 발 위치(아래일수록 앞)로 순서를 정할지, 지금처럼 둘지 정합니다.
Stakes if we pick wrong: 순서를 고정하면 가끔 가까운 동물이 먼 동물 뒤로 들어가 어색하고, 발 위치로 정하면 고른 방해꾼이 다른 동물 뒤로 가려질 때가 생깁니다.
Recommendation: A because 깊이에 맞게 겹쳐야 마당이 자연스럽고, 프레임마다 숫자 하나를 쓰는 정도라 비용이 거의 없습니다.
Note: options differ in kind, not coverage — no completeness score.
Pros / cons:
A) 발 위치로 앞뒤 정하기 (recommended)
✅ 풀밭 아래쪽에 있는 동물이 앞에 보여서, 지나가며 겹쳐도 자연스럽습니다
✅ 같은 높이일 때는 고른 방해꾼이 앞이라 D18의 뜻도 지켜집니다
❌ 고른 방해꾼이 다른 동물 뒤로 들어가 잠깐 가려질 때가 있습니다 (human: ~30min / CC: ~3min)
B) 지금처럼 고른 방해꾼 맨 앞
✅ 고른 방해꾼이 언제나 보여서 D18 문장 그대로입니다
✅ 코드가 바뀌지 않고 테스트도 그대로입니다
❌ 가까운 동물이 먼 동물 뒤로 지나가는 어색한 장면이 생깁니다
C) 만든 뒤 브라우저에서 보고 정하기
✅ 실제로 얼마나 자주 겹치는지 보고 나서 정할 수 있습니다
✅ 지금 결정을 미루면서도 확인 방법은 정해 둡니다
❌ 구현 뒤에 이 질문을 다시 열어야 합니다
D) 이 제안만 미루기
✅ 다른 질문을 먼저 끝낼 수 있습니다
✅ 나중 PR에서 정할 수 있습니다
❌ 정하지 않은 채로 남아 구현 때 기본값을 따로 골라야 합니다
Net: 자연스러운 겹침 대 고른 방해꾼이 늘 보이는 것.
Header: 겹침 순서
Options:
A) 발 위치로 앞뒤 정하기 (recommended)
프레임마다 발 높이로 z-index를 정해 아래쪽 동물이 앞에 보입니다. 같은 높이면 고른 방해꾼이 앞입니다. 칸 글자보다는 늘 뒤입니다. (human: ~30min / CC: ~3min)
B) 지금처럼 고른 방해꾼 맨 앞
순서를 바꾸지 않습니다. 고른 방해꾼이 언제나 맨 앞입니다.
C) 만든 뒤 브라우저에서 보고 정하기
구현한 뒤 15분 안에 겹침을 보고 다시 묻습니다. 그동안 순서는 지금 그대로입니다.
D) 이 제안만 미루기
이 행만 정하지 않은 채로 둡니다. 다른 결정은 그대로입니다.

State: approved
Actual answer: A) 발 위치로 앞뒤 정하기 (AskUserQuestion D45, 2026-11-26)
Accepted scope: every frame each animal's outer span gets `z-index` from its feet `y` (rounded px, so lower on the grass is in front). On a tie the chosen pest is in front (a +0.5 rank, or an order tie-break). All animal z-indexes stay inside the `.animals` layer (`z-index: 1`), so cells and their labels stay on top (D18/F9). The `data-front` z-index rule at `YardScene.module.css:130-132` is removed; `data-front` itself stays for size and mood. One hook test: of two animals, the one with the larger `y` gets the higher z-index; on equal `y` the chosen pest is higher.
History: none

### R14: an explicit `visibilitychange` listener

Finding: Outside Voice O9 (Low), confidence 6/10, D34 "pausing in hidden tabs" (`docs/eng/rewards-playground.md:1275`) and `src/hooks/usePest.ts:371` (the play screen's listener), reviewer: Claude Plan subagent. Medium confidence, so verify this is actually an issue: browsers suspend rAF in hidden tabs, and with O3 (frame-time timers) nothing advances without frames.
Plan baseline: Section 1 diagram: `visibilitychange hidden ──▶ cancel rAF; visible ──▶ restart`, with a test.
Runtime evidence: unknown on real in-app browsers (KakaoTalk webview) and TWA; jsdom does not model rAF suspension.
Comparison grid:

| Choice                   | Current                              | A Apply                                                                                                   | B Keep                                 | C Investigate                                                               | D Defer       |
| ------------------------ | ------------------------------------ | --------------------------------------------------------------------------------------------------------- | -------------------------------------- | --------------------------------------------------------------------------- | ------------- |
| R14 hidden-tab pause     | explicit listener cancels rAF (plan) | no listener; rely on browser rAF suspension + `MAX_DT` + O3; test that legs do not advance with no frames | explicit listener, as planned, plus O3 | test in the Android TWA and the KakaoTalk webview (≤20 min) before choosing | stays pending |
| D34 pause in hidden tabs | approved                             | met implicitly                                                                                            | met explicitly                         | pending check                                                               | pending       |

Question D46:
D46 — 다른 탭으로 가면 멈추는 일을 직접 챙길까요?
Project/branch/task: feat/yard-motion, PR ④ 놀이터 움직임(useYardMotion).
ELI10: D34는 "숨긴 탭에서는 멈춘다"고 정했습니다. 보통 브라우저는 안 보이는 탭에서 애니메이션 프레임을 알아서 멈추고, 이번에 머무는 시간도 프레임 시간으로만 세기로 해서(O3) 저절로 멈춥니다. 외부 검토는 그래서 따로 "탭이 숨겨졌다" 신호를 듣는 코드가 거의 필요 없다고 했습니다. 이 코드를 둘지 뺄지 정합니다.
Stakes if we pick wrong: 빼면 카카오톡 같은 앱 안 브라우저가 프레임을 안 멈출 때 숨긴 화면에서도 계속 돌아 배터리를 쓰고, 두면 8줄 정도와 테스트 하나가 늘 뿐입니다.
Recommendation: B because D34가 분명히 정한 동작을 브라우저마다 다른 기본 동작에 맡기지 않고, 풀이 화면(usePest.ts:371)과 같은 방식이라 설명이 쉽습니다.
Note: options differ in kind, not coverage — no completeness score.
Pros / cons:
A) 신호 코드 빼기
✅ 코드 8줄 정도와 테스트 하나가 줄어 hook이 조금 작아집니다
✅ 머무는 시간이 프레임 시간이라, 프레임이 멈추면 저절로 함께 멈춥니다
❌ 앱 안 브라우저가 숨긴 화면에서 프레임을 계속 돌리면 그대로 돌아서 배터리를 씁니다
B) 신호 코드 두기 (recommended)
✅ 숨기면 루프를 직접 끄므로 어느 브라우저에서도 D34대로 멈춥니다
✅ 풀이 화면 방해꾼(usePest.ts:371)과 같은 방식이라 두 화면이 똑같이 행동합니다
❌ 대부분의 브라우저에서는 이미 일어나는 일을 한 번 더 하는 코드입니다
C) 앱 안 브라우저에서 먼저 확인
✅ 안드로이드 앱(TWA)과 카카오톡 브라우저에서 실제로 멈추는지 20분 안에 보고 고릅니다
✅ 근거를 갖고 코드를 넣거나 뺄 수 있습니다
❌ 기기 확인이 필요하고, 그동안 이 질문이 열려 있습니다
D) 이 제안만 미루기
✅ 다른 질문을 먼저 끝낼 수 있습니다
✅ 계획(신호 코드 두기)은 바뀌지 않은 채로 남습니다
❌ 외부 검토의 지적에 답하지 않은 채로 남습니다
Net: 모든 브라우저에서 확실히 멈추기 대 8줄 줄이기.
Header: 숨긴 탭
Options:
A) 신호 코드 빼기
visibilitychange를 듣지 않고, 브라우저의 프레임 멈춤과 프레임 시간 타이머(O3)에 맡깁니다. 프레임이 없으면 일정이 안 넘어가는지 테스트합니다.
B) 신호 코드 두기 (recommended)
계획대로 탭이 숨겨지면 루프를 끄고, 보이면 다시 켭니다(점프 없음). O3도 함께 적용합니다.
C) 앱 안 브라우저에서 먼저 확인
TWA와 카카오톡 브라우저에서 20분 안에 확인하고 다시 묻습니다. 그동안 바꾸지 않습니다.
D) 이 제안만 미루기
이 행만 정하지 않은 채로 둡니다. 다른 결정은 그대로입니다.

State: approved
Actual answer: B) 신호 코드 두기 (AskUserQuestion D46, 2026-11-26)
Accepted scope: as planned in Section 1. `useYardMotion` listens to `visibilitychange`: when hidden it cancels the rAF, and when visible it restarts with `last` reset (`dt` ≤ 0.05 s, no jump). It starts paused if `document.hidden` at mount, like `usePest.ts:279`. O3 also applies. Test: hide → no frames and no leg progress; show → frames resume with no jump.
History: none

### R15: reduced-motion standing positions

Finding: Outside Voice O10 (Low), confidence 8/10, `src/components/YardScene.module.css:116-128` (`top: calc(var(--row) * 50% + 2%)`, `left: calc((var(--col) + 0.55) / 3 * 100%)`, bottom row `left: calc(4% + var(--col) * 23%)`, `bottom: 0`), reviewer: Claude Plan subagent
Plan baseline: D34 "PR ③ shows every animal standing still, using D18's reduced-motion layout"; D41 A moves placement into the hook. Nothing says whether the hook keeps PR ③'s exact spots.
Runtime evidence: PR ③ spots as quoted above, measured against the `.animals` layer (same inset as `.cells`).
Comparison grid:

| Choice                  | Current        | A Apply                                                                                                                                                                                                                                                                | B Keep                                                                         | C Investigate                                      | D Defer       |
| ----------------------- | -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------- | ------------- |
| R15 standing spots      | PR ③ CSS spots | `standingPoint` reproduces PR ③'s spots in px from the measured cell rects (box left at cell left + 0.55 × cell width; box top at row top + 2% of layer height; bottom row at 4% + slot × 23% of layer width, feet at the layer bottom), and one test pins the numbers | new spots "beside the art" (Section 2 plan), and the visual change is recorded | compare both in the browser (≤15 min), then choose | stays pending |
| D41 hook places animals | approved A     | A                                                                                                                                                                                                                                                                      | A                                                                              | A                                                  | A             |

Question D47:
D47 — 움직임 줄이기일 때 동물이 서는 자리를 PR ③과 똑같이 둘까요?
Project/branch/task: feat/yard-motion, PR ④ 놀이터 움직임(useYardMotion).
ELI10: D41에서 동물 자리를 hook이 정하기로 했습니다. 그런데 계획의 새 "물건 옆" 자리는 PR ③의 CSS 자리와 몇 px씩 다릅니다. 그래서 움직임 줄이기를 켠 사람에게는 이번 배포로 동물 자리가 조금 옮겨져 보입니다. PR ③ 숫자를 그대로 hook으로 옮길지, 새 자리로 바꾸고 그 변화를 기록할지 정합니다.
Stakes if we pick wrong: 새 자리로 가면 D34의 "PR ③처럼 서 있다"는 약속과 달라지고, PR ③ 숫자로 가면 계획한 "물건 오른쪽 옆"보다 동물이 칸 가운데 쪽에 조금 더 붙습니다.
Recommendation: A because D34가 약속한 모습이 그대로 남고, CSS는 지워지므로 숫자는 여전히 hook 한 곳에만 있습니다.
Note: options differ in kind, not coverage — no completeness score.
Pros / cons:
A) PR ③ 자리 그대로 (recommended)
✅ 움직임 줄이기 화면이 PR ③과 똑같아서, 이미 디자인 리뷰를 통과한 모습이 그대로 남습니다
✅ 숫자는 잰 칸 크기에 곱해 쓰고 CSS 쪽은 지우므로 여전히 한 곳에만 있습니다
❌ 칸 안 비율(0.55, 2%, 23%)이 JS 상수로 옮겨 오고, 그 값을 지키는 테스트가 하나 늡니다 (human: ~30min / CC: ~3min)
B) 새 자리로 바꾸기
✅ 물건 그림 크기(O7)를 기준으로 "물건 바로 오른쪽"에 서서, 무엇을 좋아하는지 더 잘 보입니다
✅ 움직일 때 쉬는 자리와 계산 방식이 같아 코드가 조금 단순합니다
❌ 움직임 줄이기 화면이 PR ③과 달라져서, D34 약속을 고쳐 적고 화면을 다시 봐야 합니다
C) 브라우저에서 둘 다 보고 정하기
✅ 두 자리를 실제 화면에서 15분 안에 비교하고 고를 수 있습니다
✅ 디자인 판단을 눈으로 확인한 뒤에 합니다
❌ 구현 중에 이 질문을 다시 열어야 합니다
D) 이 제안만 미루기
✅ 다른 질문을 먼저 끝낼 수 있습니다
✅ 구현 뒤 /design-review에서 정할 수 있습니다
❌ 구현할 때 어느 자리로 만들지 정해지지 않은 채로 남습니다
Net: PR ③ 모습 그대로 대 좋아하는 물건 바로 옆에 서기.
Header: 서는 자리
Options:
A) PR ③ 자리 그대로 (recommended)
PR ③의 CSS 비율(칸 너비의 0.55, 줄 높이 2%, 아래 줄 4%+23%)을 잰 칸 크기로 hook이 계산합니다. CSS 배치는 지웁니다. 숫자를 지키는 테스트 하나. (human: ~30min / CC: ~3min)
B) 새 자리로 바꾸기
물건 그림 오른쪽 옆에 서게 하고, 움직임 줄이기 화면이 PR ③과 달라진 것을 기록합니다.
C) 브라우저에서 둘 다 보고 정하기
구현 중 15분 안에 두 자리를 비교하고 다시 묻습니다. 그동안 정하지 않습니다.
D) 이 제안만 미루기
이 행만 정하지 않은 채로 둡니다. 다른 결정은 그대로입니다.

State: approved
Actual answer: A) PR ③ 자리 그대로 (AskUserQuestion D47, 2026-11-26)
Accepted scope: `standingPoint` reproduces PR ③'s spots in px from the measured cell rects and the measured animals layer (same box as `.cells`). Liked cell: the box's left edge is at cell left + 0.55 × cell width, and its top is at (row × 50% + 2%) of layer height. PR ③ uses a flat 50% here, not the measured row top, and that is kept so the spot does not move. In feet coordinates that is x = box left + size / 2 and y = box top + size. No liked item: bottom-row slot `slot` (chosen-pest order as in `YardScene.tsx:45-47`) with box left at 4% + slot × 23% of layer width, and feet at the layer bottom. The ratios live as named constants next to `standingPoint`, and the CSS placement is removed (D41). One table test pins the numbers for a 356 × 220 layer. With motion on these are also the start points. O7 (art size) is no longer needed for standing points; roam rest points remain random grass points.
History: Section 2's "beside the art" spot replaced by this answer.

### Outside Voice dispositions (PR ④)

- O1, O2, O3, O4, O6: accepted as corrections.
- O7: accepted, then made moot by D47 A (standing points do not use art size).
- O5: accepted. The count was corrected to 9, then 10 after D44. Structure was confirmed by D43 A, and the helper moves to `src/lib` per D44 A.
- O8: D45 A (depth order).
- O9: D46 B (keep the listener). The reviewer's suggestion to drop it was declined.
- O10: D47 A (PR ③ spots).
- Remaining disagreements: none.

### R16: TODO — move the 3 inline reduced-motion checks onto the shared helper

Finding: Final planning decisions (TODO), confidence 9/10, `src/components/CoinBurst.tsx:14`, `src/components/StatusViews.tsx:53`, `src/components/StickerAlbum.tsx:190` (`globalThis.matchMedia?.(`), reviewer: plan-eng-review (Claude)
Plan baseline: D44 A creates `src/lib/reducedMotion.ts` for the two hooks and leaves these 3 as they are.
Runtime evidence: 3 inline copies, verified by grep.
TODO card: **What**: make CoinBurst, StatusViews and StickerAlbum call `prefersReducedMotion()` from `src/lib/reducedMotion.ts`. **Why**: one place reads the OS setting, so a later app-level "움직임 줄이기" toggle has one switch. **Pros**: 5 callers, one helper. **Cons**: touches 3 shipped components for no visible change. **Context**: D44 (2026-11-26) moved the helper; these 3 were left out to keep PR ④ small. Start at the grep above. **Depends on**: PR ④ (the helper exists).
Comparison grid:

| Choice                  | Current            | A                    | B        | C                               |
| ----------------------- | ------------------ | -------------------- | -------- | ------------------------------- |
| R16 the 3 inline checks | left as is (D44 A) | add a TODOS.md entry | no entry | migrate them in PR ④ (13 files) |
| D44 helper location     | approved A         | A                    | A        | A                               |

Question D48:
D48 — 남은 "움직임 줄이기" 확인 3곳을 TODO로 남길까요?
Project/branch/task: feat/yard-motion, PR ④ 놀이터 움직임(useYardMotion).
ELI10: D44에서 확인 함수를 src/lib/reducedMotion.ts로 옮기기로 했고, CoinBurst·StatusViews·StickerAlbum 3곳은 그대로 두었습니다. 이 3곳도 나중에 같은 함수를 쓰도록 TODOS.md에 적어 둘지, 적지 않을지, 이번 PR에서 바로 할지 정합니다.
Stakes if we pick wrong: 적지 않으면 나중에 앱 안 "움직임 줄이기" 스위치를 만들 때 3곳을 놓치기 쉽고, 지금 하면 이 PR이 출시된 화면 3개를 더 건드립니다.
Recommendation: A because 화면에 보이는 변화가 없는 정리라 이 PR을 키울 이유가 없고, 적어 두면 잊지 않습니다.
Note: options differ in kind, not coverage — no completeness score.
Pros / cons:
A) TODOS.md에 적기 (recommended)
✅ 3곳과 이유가 기록되어, 나중에 앱 안 스위치를 만들 때 한 번에 찾을 수 있습니다
✅ 이 PR은 계획한 10개 파일 그대로 남습니다
❌ 같은 확인이 당분간 4곳(함수 1 + 인라인 3)에 남습니다
B) 적지 않기
✅ TODO 목록이 길어지지 않습니다
✅ 지금 세 줄 그대로도 동작은 정확합니다
❌ 나중에 이 3곳이 따로 있다는 걸 다시 찾아내야 합니다
C) 이번 PR에서 바로 하기
✅ 5곳이 바로 한 함수를 써서 정리가 끝납니다
✅ 따로 PR을 낼 필요가 없습니다
❌ 파일이 13개가 되고 출시된 화면 3개를 다시 확인해야 합니다 (human: ~30min / CC: ~5min)
Net: 작은 PR과 기록 대 지금 한 번에 정리.
Header: TODO
Options:
A) TODOS.md에 적기 (recommended)
3곳을 공유 함수로 바꾸는 일을 TODOS.md에 적고, 이 PR에서는 하지 않습니다.
B) 적지 않기
TODO로 남기지 않습니다. 3곳은 그대로입니다.
C) 이번 PR에서 바로 하기
CoinBurst·StatusViews·StickerAlbum도 이 PR에서 공유 함수를 쓰게 바꿉니다. 파일 13개. (human: ~30min / CC: ~5min)

State: approved
Actual answer: A) TODOS.md에 적기 (AskUserQuestion D48, 2026-11-26)
Accepted scope: one TODOS.md entry "Shared reduced-motion check" with the card above. No code change in PR ④ for these 3 files.
History: none

Approval readiness: PASS. Checked R9 (D40 A), R10 (D41 A), R11 (D42 A), D43 A (structure), R12 (D44 A), R13 (D45 A), R14 (D46 B), R15 (D47 A) and R16 (D48 A), all AskUserQuestion answers from 2026-11-26. Corrections O1–O4, O6 and O7 and Scope findings 1–2 are necessary implementation of these approved contracts.

### NOT in scope (PR ④)

- Moving CoinBurst, StatusViews and StickerAlbum onto `prefersReducedMotion` (D48, TODO).
- An app-level "움직임 줄이기" toggle (today it is only the OS setting).
- Depth scaling of yard animals (they keep fixed 50/60 px sizes, `YardScene.tsx:87`).
- Animals reacting to taps in the yard (D18: animals never take taps).
- Any new drawings, sounds or speech bubbles in the yard.

### What already exists (PR ④)

- Reused as is: `stepToward`, `travelSpeed`, `pickRoamTarget`, `isInside` (`pestMotion.ts`), `gaitLift` and per-animal `speed` (`pestAnimals.ts`), `randomIntBetween` (`random.ts`), and `likedBy` / `standingCell` (D39).
- Patterns reused without sharing code: rAF + `MAX_DT`, `subscribe` frames, and `ResizeObserver` measuring (`usePestMotion.ts`); `visibilitychange` (`usePest.ts:371`).
- Shared by extraction: `figurePose` (D42), from `PestLayer.tsx:150-159`. `prefersReducedMotion` moves to `src/lib/reducedMotion.ts` (D44), from `usePestMotion.ts:85`.
- New: `yardBounds`, `standingPoint`, `nextYardLeg` and `YARD_TIMING` (`pestMotion.ts`), plus `useYardMotion`.

### Failure modes (PR ④)

| Path                     | Realistic failure                      | Test                | Handling                                                 | User sees                        |
| ------------------------ | -------------------------------------- | ------------------- | -------------------------------------------------------- | -------------------------------- |
| liked map changes        | item placed, moved or removed mid-walk | hook test           | ref read per frame; reduced motion re-emits (O2)         | animal turns toward the new spot |
| resize                   | rotation, URL bar, 42dvh change        | hook test           | re-measure, clamp point and target                       | animals stay inside              |
| hidden tab               | minutes in background                  | hook test           | listener cancels rAF (D46); frame-time legs (O3); dt cap | no jump on return                |
| first paint              | rects not measured yet                 | page test           | animals `visibility: hidden` until first frame (D41)     | no flash at 0,0                  |
| tiny yard                | 220 px minimum height                  | pure test           | `yardBounds` centre fallback                             | animals bunched, still inside    |
| jsdom without matchMedia | page tests run with motion on          | page test stub (O4) | explicit stub                                            | n/a (tests only)                 |

Critical gaps: 0. Every path has a test and handling, and none fails silently.

### Worktree parallelization (PR ④)

| Step                          | Modules touched            | Depends on |
| ----------------------------- | -------------------------- | ---------- |
| 1 pure fns + `reducedMotion`  | src/lib                    | —          |
| 2 `figurePose` into PestLayer | src/components (PestLayer) | 1          |
| 3 `useYardMotion`             | src/hooks                  | 1          |
| 4 YardScene drawing + CSS     | src/components (YardScene) | 3          |
| 5 page tests                  | src/pages                  | 4          |

Lane A: 1 → 3 → 4 → 5. Lane B: 2, after 1 (independent of 3–5). This is small enough to run sequentially in one worktree: 2 lanes, 1 parallel step, otherwise sequential.

### Implementation Tasks (PR ④)

- [x] **P4-1 (P1, human: ~3h / CC: ~15min)** — lib — yard pure functions and the shared helpers
  - Surfaced by: Scope finding 1 and O1 (`yardBounds` with measured `grassTop`), D47 A (`standingPoint` with PR ③ ratios), D40 A and O3 (`nextYardLeg`, `YARD_TIMING`), D42 A (`figurePose`), D44 A (`src/lib/reducedMotion.ts`)
  - Files: src/lib/pestMotion.ts, src/lib/pestMotion.test.ts, src/lib/reducedMotion.ts, src/hooks/usePestMotion.ts
  - Verify: `npm test -- pestMotion usePestMotion`
- [x] **P4-2 (P1, human: ~1h / CC: ~5min)** — PestLayer — use `figurePose`
  - Surfaced by: D42 A
  - Files: src/components/PestLayer.tsx
  - Verify: `PestLayer.test.tsx:87-91` unchanged and green
- [x] **P4-3 (P1, human: ~1d / CC: ~45min)** — hook — `useYardMotion`
  - Surfaced by: D34, D40 A, D41 A, D45 A, D46 B, O2, O3, Section 1 production failures
  - Files: src/hooks/useYardMotion.ts, src/hooks/useYardMotion.test.tsx
  - Verify: hook tests (reduced motion + place, start points, stay/leave/return, move/remove, hidden/visible, resize, depth order, unmount)
- [x] **P4-4 (P1, human: ~3h / CC: ~20min)** — YardScene — draw from frames
  - Surfaced by: D41 A (remove `--col`/`--row`, hide until first frame), O6 (inner figure wrapper, `transform-origin: 50% 95%`, 90 ms), D45 A (z-index per frame, drop the `data-front` z rule)
  - Files: src/components/YardScene.tsx, src/components/YardScene.module.css
  - Verify: 360px look in the browser (/design-review), with motion on and with reduced motion
- [x] **P4-5 (P1, human: ~1h / CC: ~10min)** — page tests
  - Surfaced by: O4 (matchMedia stub for `YardPage.test.tsx:150-163`, rAF availability), Section 3 (transform after measure)
  - Files: src/pages/YardPage.test.tsx
  - Verify: `npm test -- YardPage`
- [x] **P4-6 (P3, human: ~30min / CC: ~5min)** — TODO — shared reduced-motion check for the 3 inline copies (D48 A, TODOS.md)

### Unresolved decisions (PR ④)

None.

### Completion summary (PR ④)

- Step 0: Scope Challenge — scope accepted as-is; gate re-run after O5, structure D43 A
- Reality rows: 7/7 tier-1 rows emitted, 0 unverified premises
- Architecture Review: 2 issues found (D40, D41)
- Code Quality Review: 3 issues found (D42 plus 2 corrections; the helper location was revised by D44)
- Test Review: diagram produced, 15 gaps identified (all required proof), plus O2 and O4 additions
- Performance Review: 0 issues found
- NOT in scope: written
- What already exists: written
- TODOS.md updates: 1 item proposed to user (D48 A, added)
- Failure modes: 0 critical gaps flagged
- Unresolved decisions: 0 in this review
- Outside voice: codex not installed; native Claude Plan subagent completed with 10 findings (6 corrections, 4 decisions D44–D47, plus the D43 gate re-run). This does not count as outside coverage.
- Parallelization: 2 lanes, 1 parallel / 4 sequential
- Lake Score: 3/3 (D40, D41 and D42 all picked the 9/10 option)

## Yard avoid and variety eng review (2026-12-02, branch feat/yard-avoid-variety)

Target: the yard animals avoid each other and move in more ways (design D48 to D52). Scope accepted as-is: 3 changed source files plus 1 new module (`src/lib/yardMotion.ts`).

### R17: where the per-frame yard rules live

Decision (user, D1 A): a new `src/lib/yardMotion.ts` owns every per-frame rule as pure functions behind `stepYard(animals, dt, random)`. That covers rest, home and roam (moved out of the hook), avoiding, wiggly paths, pace buckets with a 170 px/s cap, idle actions, chase and flee. `useYardMotion` keeps measuring, reduced motion, hidden tabs, the rAF loop and `subscribe`. `pestMotion.ts` is imported, not changed. Simulations run as plain loops in `yardMotion.test.ts`, without fake rAF.

Notes from building it:

- Head-on blocking: a plain separation push cancels the goal direction, and the walker jitters in place. When a neighbour is ahead within 1.5 × the near distance, the walker circles it on a side chosen once (`detour`). A step that would bring it closer than 0.85 × the near distance is not taken. After 2 s without progress it rests there and moves on to its next leg.
- The random draws are ordered so that `random() = 0` means normal pace, no chase and a look-around. The existing hook tests pass unchanged.
- The time spent at a liked item stays at D40's schedule: about 50 % over 5 minutes (52 % with chasing off). The test checks a 10-seed average of at least 45 %.

Fixes from code review:

- A crouching animal that starts to flee resets `squash` to 0, so it does not run crouched.
- The last step of a walk snaps onto the target only when the target is not within 0.85 × the near distance of a neighbour (the same `blockedBy` rule as any step).
- A chaser does not circle its own target as a head-on blocker; the 0.85 gap rule still applies to it.
- On resize, a resting animal moves onto its new home spot only when `crowdsSpot` says no neighbour is too close; otherwise it stays where it is, clamped into range.
- The look-around idle action honours the 0.4 s side hold (R18) like any other turn.

### R18: where the 0.4 s flip hold lives

Decision (user, D2 A): `stepYard` keeps each animal's `side` and how long it has been held. A turn is adopted only after 0.4 s. The emitted `facing` agrees with the held side, so the shared `figurePose` and `PestLayer` are unchanged. The crouch scale goes on top of the pose through `yardFigurePose`.

## GSTACK REVIEW REPORT

| Review         | Trigger                                           | Why                             | Runs                               | Status                                  | Findings                                                                |
| -------------- | ------------------------------------------------- | ------------------------------- | ---------------------------------- | --------------------------------------- | ----------------------------------------------------------------------- |
| CEO Review     | `/plan-ceo-review`                                | Scope & strategy                | 0                                  | —                                       | —                                                                       |
| Outside Review | native Claude Plan subagent (Codex not installed) | Independent 2nd opinion         | 1 (feat/yard-motion)               | unavailable (native fallback completed) | 10 findings: 6 corrections, 4 decisions (D44–D47), gate re-run (D43)    |
| Eng Review     | `/plan-eng-review`                                | Architecture & tests (required) | 1 (feat/yard-motion)               | issues_open (ISSUES OPEN)               | 20 issues, 0 critical gaps                                              |
| Design Review  | `/plan-design-review`                             | UI/UX gaps                      | 1 (feat/sticker-album, 2026-11-20) | clean (CLEAR)                           | score: 2/10 → 8/10, 22 decisions; yard mockup approved 2026-11-24 (D33) |
| DX Review      | `/plan-devex-review`                              | Developer experience gaps       | 0                                  | —                                       | —                                                                       |

- **OUTSIDE COVERAGE:** codex unavailable (not installed) for the PR ④ eng plan review. An in-host Claude Plan subagent completed within the 5-minute limit; it does not count as outside coverage.
- **VERDICT:** DESIGN CLEARED (earlier branch; PR ④ changes yard motion only, no new layout). Eng review for PR ④ is ISSUES OPEN: all 20 issues are mapped to tasks P4-1 to P4-6, with 0 unresolved decisions and 0 critical gaps. eng review required

NO UNRESOLVED DECISIONS

## Later change: start gold 300 (2026-12-11)

The start gold went from 30 to 300 for new players only (saved progress keeps its gold). The gold figures above assume a start of 30. With 300 the maximum is 6,880 (300 + 546×10 + 112×10), and a new player can buy three 100-gold shop items before solving anything. Shop prices were not changed.
