# 나의 다음 계절 🌿

[게임 시작](https://next-season-life.onrender.com) · [초기 버전 플레이](https://granen32.github.io/next-season-life/)

스무 살의 첫 월급부터 여든 살의 편지까지. 5년마다 한 번, 총 12번 선택합니다. 자금, 건강, 관계, 경험에 따라 7가지 결말이 열립니다. 첫 여행에서 만난 친구나 함께 연 가게가 나중에 다시 등장합니다.

## 구조

- **Next.js · React · TypeScript** — 선택 카드, 픽셀 풍경, 진행 기록과 엔딩 수집 UI. 정적 빌드 결과를 Spring Boot의 static 리소스에 포함합니다.
- **Java 21 · Spring Boot** — `POST /api/life`에서 선택 번호 배열을 순서대로 재생합니다. 자금과 선택 가능 여부를 검사한 뒤 현재 능력치, 다음 이야기 또는 엔딩을 반환합니다.
- **저장** — 브라우저 localStorage에 선택 번호와 수집한 엔딩을 저장합니다. 브라우저나 도메인이 바뀌면 기록은 공유되지 않습니다.
- **배포** — Render에서 Docker 멀티 스테이지 빌드로 화면과 API를 하나의 서비스로 제공합니다. 루트의 index.html은 독립 실행 가능한 GitHub Pages 초기 버전입니다.

## 실행

```sh
docker build -t next-season-life .
docker run --rm -p 8080:8080 next-season-life
```

http://localhost:8080 에 접속하세요. Docker 없이 실행할 때는 Node.js 24, JDK 21, Gradle 8.14.3을 사용합니다.

```sh
cd frontend
npm ci
npm run build
cd ..
gradle bootRun
```

## API 확인

```sh
curl -H "Content-Type: application/json" -d '[1,0]' http://localhost:8080/api/life
node tests/life.mjs
```

선택 번호는 0부터 시작합니다. 빈 배열은 새 게임이며, 잘못된 번호와 자금이 부족한 선택에는 HTTP 400을 반환합니다.
