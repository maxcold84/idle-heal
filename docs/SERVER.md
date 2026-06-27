# 서버 실행 가이드

고양이 해저탐험단 웹 앱을 로컬에서 띄우는 방법입니다.

## 사전 준비

- Node.js + npm 설치
- 프로젝트 루트: `"/Users/hanseunghun/cod25new/01. idle-heal"`
- 의존성 설치 (최초 1회)

```bash
cd "/Users/hanseunghun/cod25new/01. idle-heal/apps/web"
npm install
```

## 개발 서버 실행

- 일반 실행 (기본 호스트/포트)

```bash
cd "/Users/hanseunghun/cod25new/01. idle-heal/apps/web"
npm run dev
```

- 브라우저 접근 주소: [http://127.0.0.1:5173](http://127.0.0.1:5173)

- 포트를 고정해서 실행할 때

```bash
cd "/Users/hanseunghun/cod25new/01. idle-heal/apps/web"
npm run dev -- --host 127.0.0.1 --port 4174
```

- 위 경로를 바로 실행한 경우:

```bash
cd "/Users/hanseunghun/cod25new/01. idle-heal/apps/web" && npm run dev -- --host 127.0.0.1 --port 4174
```

## 빌드 후 미리보기 실행

```bash
cd "/Users/hanseunghun/cod25new/01. idle-heal/apps/web"
npm run build
npm run preview
```

- 빌드 출력은 `apps/web/dist`로 생성되며, 미리보기 기본 주소는 `http://127.0.0.1:4173`입니다.

## 자주 쓰는 운영

- 포트 충돌 시(이미 사용 중):
  - 포트만 바꿔 재실행합니다. 예: `--port 4174`
- 실행 중인 서버 중단:
  - 터미널에서 `Ctrl + C`
- 새 터미널 세션에서 실행 중인지 확인하려면
  - 동일 명령을 다시 실행해 충돌 메시지를 확인하거나, 사용 중인 포트 상태를 점검합니다.

## 참고

- 개발 스크립트는 `apps/web/package.json`의 `scripts`에 정의되어 있습니다.
