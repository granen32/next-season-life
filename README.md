# 나의 다음 계절 🌿

[게임 시작](https://next-season-life.onrender.com) · [초기 버전 플레이](https://granen32.github.io/next-season-life/)

가상의 마을에서 무작위로 태어나 여든 살까지 15번의 선택을 합니다. 열다섯에 보낸 방과 후 시간이 쉰 살의 일자리로 돌아옵니다. 1·2·4배속과 일시정지, 다음 선택으로 건너뛰기를 지원합니다. 7가지 엔딩과 최근 10개의 삶은 브라우저 앨범에 남습니다.

## 구조

- **Next.js · React · TypeScript** — 선택 카드, 픽셀 풍경, 진행 기록과 엔딩 수집 UI. 정적 빌드 결과를 Spring Boot의 static 리소스에 포함합니다.
- **Java 21 · Spring Boot** — `POST /api/seasons`에서 선택 번호 배열을 순서대로 재생합니다. 자금과 선택 가능 여부를 검사한 뒤 현재 능력치, 다음 이야기 또는 엔딩을 반환합니다.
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
curl -H "Content-Type: application/json" -d '{"seed":42,"path":[1,0]}' http://localhost:8080/api/seasons
node tests/life.mjs
```

선택 번호는 0부터 시작합니다. 빈 배열은 새 게임이며, 잘못된 번호와 자금이 부족한 선택에는 HTTP 400을 반환합니다.

기존 20세 버전은 /api/life로 이어서 플레이할 수 있습니다. 새 삶에서 출생 배경은 seed로 재현하며 실제 인구 통계와는 무관합니다.
