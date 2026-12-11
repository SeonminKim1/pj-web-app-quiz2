---
name: request
description: 이 프로젝트의 모든 작업 요청이 들어오는 입구. 요청을 나누고 갈래를 정해 /spec으로 GitHub 이슈를 만들고, 갈래에 맞는 gstack 스킬로 처리한 뒤, 반영된 기획·디자인을 Notion에 맞춘다. Use for: /request, 요청, 바꾸고 싶어, 이거 해줘, 고쳐줘, 만들어줘.
---

# /request — 모든 작업의 입구

사용자는 `/request <하고 싶은 것>`으로 일을 맡긴다. 이 스킬은 미들웨어다: 요청을 받아 이슈로 남기고, 맞는 gstack 스킬에 넘기고, 끝나면 Notion을 맞춘다. 직접 일을 다 하지 않고 순서를 지킨다.

## 1. 받기

1. 요청이 여러 가지면 한 건씩 나누고, 나눈 목록을 한 줄로 보여 준다.
2. 건마다 아래 표에서 갈래를 고른다. **표에 없거나 두 갈래 사이에서 애매하면 정하지 말고 사용자에게 묻는다**(AskUserQuestion: 가까운 갈래 2~3개 + "새 갈래"). 새 갈래로 정하면 이 표에 한 줄 더한다.
3. 관련 Notion 기능 페이지(아래 "Notion")와 코드를 읽어 지금 모습을 안다.

| 갈래 | 언제 | 라벨 | 처리 스킬 | Notion 반영 |
| --- | --- | --- | --- | --- |
| 아이디어 | 해 볼지 모름 | `idea` | /office-hours (안 하면 이슈를 열어 둔 채 끝) | 하기로 하면 |
| 기획 | 새 기능, 규칙·수치·범위 변경 | `기획` | 크면 /autoplan, 작으면 /plan-eng-review | 기능 페이지·기획서 |
| 디자인 | 보이는 모습·움직임 | `디자인` | /plan-design-review (시안 비교 /design-shotgun) | 기능 페이지·디자인 가이드 |
| 버그 | 동작이 잘못됨(오류, 깨짐, 문서와 다름) | `bug` | /qa | 없음 |
| 콘텐츠 | 문제 추가·수정 | `콘텐츠` | `docs/development.md` "작업 레시피" | 없음 |
| 개발 | 기술 부채, 리팩터링, 성능, 보안 | `개발` | /plan-eng-review (성능 /benchmark, 보안 /cso) | 없음 |
| 문서·운영 | 저장소 문서, 작업 절차, 배포·설정 | `문서` | /document-release (배포 설정 /setup-deploy) | 절차가 바뀌면 Notion 허브 |

## 2. 이슈 만들기 (/spec)

`/spec --no-execute --no-gate`로 요청서 이슈를 만든다(질문으로 빈 곳을 채우고, 초안을 사용자에게 확인받고, 등록한다). `--execute`는 아래 3단계 순서를 건너뛰어서, Codex 품질 검사(`--no-gate`로 끔)는 쓰지 않기로 해서 뺀다. 민감 정보 가리기는 그대로 돈다.

- 이슈 본문 맨 위에 `## 원문`(사용자 말 그대로, 개인정보는 가림)과 `갈래: …`를 넣는다.
- 갈래 라벨을 달고 Project에 넣는다: `gh project item-add 4 --owner SeonminKim1 --url <이슈>` (Status Todo).
- 저장소가 공개라 이슈도 공개다(사용자 동의함).

## 3. 처리

1. 갈래의 처리 스킬을 돌린다. 스킬이 묻는 결정은 사용자에게 묻는다. 시작하면 Project Status를 In Progress로.
2. 코드를 고치면: `main`에서 브랜치(`feat/` 새 기능, 그 밖 `fix/`·`docs/`, 이전 PR 위에 쌓지 않음) → 구현 → /build-check(lint, format:check, typecheck, test) → 화면이 바뀌면 /design-review.
3. PR은 Claude가 이 순서로 연다(이 절차의 기준은 여기 한 곳):
   1. `/code-review high main...<브랜치>`로 리뷰하고 지적을 고친다.
   2. 고쳤으면 /build-check를 다시 통과시키고 커밋한다.
   3. `git push -u origin <브랜치>` → `gh pr create`(본문에 `Closes #<이슈>`). /gstack-ship은 쓰지 않는다(VERSION·CHANGELOG를 고치고 main push를 할 수 있어서).
   4. **머지는 사용자만 한다.** Claude는 머지·자동 머지·`main`에 직접 push를 하지 않는다.
   5. PR 주소를 알리고 "머지하면 알려 주세요"라고 말한다. 사용자가 `/ship`을 입력하면 열린 PR을 리뷰하고 머지까지 지켜본다(Claude는 /ship을 시작할 수 없다).
   6. 새 대화를 시작하거나 `main`을 받아올 때 `gh pr list --state merged --limit 5`로 머지된 PR을 보고, 4단계를 안 한 것이 있으면 한다.

## 4. 마무리 (머지 뒤)

1. /canary로 배포를 확인한다.
2. **Notion 맞추기**: 이번에 반영된 기획·디자인을 Notion에 적는다(갈래 표 "Notion 반영"). 앱에 들어간 것만 적는다.
3. 이슈에 "처리 기록" 댓글: 고친 Notion 문서, 반영 날짜. 이슈는 PR 머지로 닫히고 Project Status는 Done.

## Notion

"게임 놀이터": https://app.notion.com/p/429347b9722481039065e54009801f0c (Notion MCP로 읽고 쓴다)

- 기획서: 개요, 콘셉트, 콘텐츠 규칙, 기능 지도, 원칙, 지표, 열린 질문
- 디자인 가이드: 모든 화면에 걸친 색·글꼴·모양·그림·움직임·접근성
- 기능 DB: 앱의 한 영역 = 페이지 하나(상태 운영 중·만드는 중), 안은 "기획"·"디자인"
- 한 내용은 한 곳에만. 기능별 규칙은 기능 페이지, 여러 기능에 걸친 것만 기획서·디자인 가이드.
- Notion에는 이슈·PR 번호, 브랜치, 파일 경로를 쓰지 않는다. 결정 번호(D·S)는 코드 주석이 가리키므로 바꾸지 않는다.
