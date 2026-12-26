# my-app-support

개발자가 출시한 앱들의 고객지원, 개인정보처리방침, 이용약관, FAQ 및 문의 창구를 통합 관리하는 정적 웹사이트(GitHub Pages)입니다.

- **기술 스택**: 순수 HTML + CSS + 바닐라 JS (빌드 도구 없음)
- **다국어**: 한국어(`KO`) / 영어(`EN`) 실시간 전환 및 `?lang=ko` / `?lang=en` 쿼리 지원
- **테마**: 라이트 / 다크 모드 지원

---

## 사이트 구조

```text
my-app-support/
├── index.html                    # 멀티 앱 지원 허브
├── assets/
│   ├── css/style.css             # 공통 스타일 (라이트/다크 모드, 반응형)
│   ├── js/site.js                # 다국어, 테마, FAQ 검색/필터, 문의 폼 처리
│   └── icons/zerocal.png         # ZeroCal 앱 아이콘
└── apps/
    └── zerocal/
        ├── index.html            # ZeroCal 지원 메인
        ├── privacy.html          # 개인정보처리방침 (KO/EN)
        ├── terms.html            # 이용약관 (KO/EN)
        ├── faq.html              # 자주 묻는 질문 (검색 + 카테고리 필터)
        └── contact.html          # 문의하기 (사이트 내 입력 폼)
```

---

## GitHub Pages 배포 방법

1. 변경 사항을 `main` 브랜치에 커밋 & 푸시합니다.
2. GitHub 저장소의 **Settings → Pages → Build and deployment**에서:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` / `/(root)` 선택 후 **Save**
3. 잠시 후 아래 URL로 접속할 수 있습니다.

### ZeroCal 스토어 등록용 URL
- **지원 URL (App Store / Google Play)**:
  `https://jeahana.github.io/apps/zerocal/`
- **개인정보처리방침 (한국어)**:
  `https://jeahana.github.io/apps/zerocal/privacy.html?lang=ko`
- **개인정보처리방침 (영어)**:
  `https://jeahana.github.io/apps/zerocal/privacy.html?lang=en`
- **이용약관**:
  `https://jeahana.github.io/apps/zerocal/terms.html`
- **FAQ**:
  `https://jeahana.github.io/apps/zerocal/faq.html`
- **문의하기**:
  `https://jeahana.github.io/apps/zerocal/contact.html`

---

## 문의하기 (Google Forms 연동)

`apps/zerocal/contact.html`에 Google Forms가 반응형 `<iframe>`으로 임베드되어 있으며, 상단에 **새 창에서 양식 열기** 버튼과 이메일 복사 버튼을 함께 제공합니다.  
접수된 문의는 Google Forms 응답 및 연결된 스프레드시트/Gmail 알림으로 확인할 수 있습니다.

---

## 새 앱 추가 방법

1. `assets/icons/<app-slug>.png`에 앱 아이콘을 추가합니다.
2. `apps/zerocal/` 폴더를 복사해 `apps/<app-slug>/`로 만들고 내용을 수정합니다.
3. 루트 `index.html`에 새 앱 카드를 추가합니다.
