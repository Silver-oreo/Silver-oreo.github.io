# 3분 컷 심문실 (Detective in 3 Min)

3분 안에 범인을 지목하는 인터랙티브 추리 게임 — 정적 사이트 (HTML / CSS / JS, 외부 CDN 없음).

🔗 **플레이: https://silver-oreo.github.io/**

## 사건 파일

| 회차 | 제목 | 난이도 |
|---|---|---|
| EP.01 | 사라진 법인카드 | 쉬움 |
| EP.02 | 새벽 2시, 편의점 금고 | 보통 |
| EP.03 | 동창회, 세 번째 와인잔 | 어려움 |
| EP.04 | 12층, 엘리베이터가 멈춘 10분 | 보통 |
| EP.05 | 발표 전날, 시제품이 사라졌다 | 어려움 |
| EP.06 | 경매 전야, 그림이 바뀌었다 | 어려움 |
| EP.07 | 송년회 발렛, 차가 41킬로미터를 달렸다 | 어려움 |
| EP.08 | 새벽 2시 41분, 백신이 8도를 넘은 11분 | 어려움 |
| EP.09 | 생방송 21:49, 방송에 나가지 않은 12초 | 어려움 |

세 명의 용의자, 세 장의 단서, 제한 시간 3분. 단서와 용의자를 조합해 심문하고, 결정적 증거로 범인을 지목하면 등급(S / A / B / F)이 매겨집니다. 최고 등급은 브라우저에 저장됩니다.

## 폴더 구조

```
├─ index.html            사건 파일 허브 (카드 9개 · 내 최고 등급 배지)
├─ cases/ep01~09.html    각 사건 페이지
├─ css/base.css          허브 · 문서 · 공통 스타일
├─ css/game.css          게임 화면 스타일
├─ js/case-index.js      사건 목록 메타데이터
├─ js/portraits.js       용의자 SVG 초상화 생성기
├─ js/engine.js          게임 엔진 (타이머 · 심문 · 지목 · 등급)
├─ js/data/ep01~09.js    사건별 데이터 (장면 · 인물 · 단서 · 대사 · 해설)
├─ js/hub.js             허브 카드 · 진행률 렌더링
├─ guide.html            플레이 방법 · 등급표 · 사건별 팁 · FAQ · 해설 아카이브
├─ about.html            사이트 소개
├─ privacy.html          개인정보처리방침
└─ robots.txt / sitemap.xml / ads.txt / favicon.svg / 404.html
```

## 로컬에서 실행

```bash
python3 -m http.server 8765
# http://localhost:8765/index.html
```
