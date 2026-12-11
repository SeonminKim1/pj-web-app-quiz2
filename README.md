# 게임 놀이터

넌센스·MBTI 퀴즈를 스테이지로 풀고, 마음에 드는 문제는 링크 하나로 단톡방에 낼 수 있는 무료 웹앱입니다.

**바로 하기: https://quiz-noriteo.netlify.app**

## 이런 걸 할 수 있어요

- **넌센스·MBTI 문제 수백 개**를 스테이지로 풀어요. 막히면 힌트를 열고, 맞힐수록 칭호가 올라가요.
- **문제 링크로 친구에게 내기.** 링크를 단톡방에 붙여 넣으면 문제 카드가 미리보기로 떠요.
- **방해꾼 동물.** 고른 동물이 풀이 화면을 돌아다니며 훼방을 놓아요.
- **골드와 보상.** 맞히면 골드를 벌고, 스티커와 모자를 모으고, 산 물건으로 내 놀이터를 꾸며요.
- **설치와 오프라인.** 홈 화면에 설치할 수 있고, 한 번 연 뒤에는 인터넷이 없어도 풀 수 있어요.

## 개인정보

회원 가입과 로그인이 없고, 진행은 쓰고 있는 기기에 저장돼요. 무엇을 저장하고 무엇이 밖으로 나가는지는 앱의 [개인정보처리방침](https://quiz-noriteo.netlify.app/privacy)에 있어요.

## 만든 방식

React + TypeScript(Vite)로 만든 정적 사이트이고, 서버와 데이터베이스가 없어요. 빌드할 때 공유할 문제마다 페이지와 카드 이미지를 미리 만들고, Netlify가 배포합니다.

## 개발

Node 22가 필요합니다.

```sh
npm ci
npm run dev       # http://localhost:5173
npm test && npm run typecheck && npm run lint && npm run format:check
```

빌드 단계, 문제 데이터 형식과 추가 방법, 배포는 [개발 가이드](docs/development.md)에 있습니다. 작업 요청과 규칙은 [CLAUDE.md](CLAUDE.md)를 봐 주세요.

## 문의

궁금한 점이나 고칠 곳은 [GitHub 이슈](https://github.com/SeonminKim1/pj-web-app-quiz2/issues)에 남겨 주세요.
