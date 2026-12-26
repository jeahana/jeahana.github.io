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
  `https://jeahana.github.io/my-app-support/apps/zerocal/`
- **개인정보처리방침 (한국어)**:
  `https://jeahana.github.io/my-app-support/apps/zerocal/privacy.html?lang=ko`
- **개인정보처리방침 (영어)**:
  `https://jeahana.github.io/my-app-support/apps/zerocal/privacy.html?lang=en`
- **이용약관**:
  `https://jeahana.github.io/my-app-support/apps/zerocal/terms.html`
- **FAQ**:
  `https://jeahana.github.io/my-app-support/apps/zerocal/faq.html`
- **문의하기**:
  `https://jeahana.github.io/my-app-support/apps/zerocal/contact.html`

---

## 문의 폼 직접 전송 설정 (Formspree / Web3Forms)

기본 상태에서는 사용자가 문의 폼을 제출하면 **미리 작성된 이메일(`mailto:`) + 복사용 텍스트**로 동작합니다.  
이메일 앱 없이 **사이트 내에서 바로 이메일 수신**을 원하시면:

1. [Formspree](https://formspree.io/) 또는 [Web3Forms](https://web3forms.com/)에서 무료 폼 엔드포인트를 발급받습니다.
2. `assets/js/site.js` 상단의 `CONTACT_CONFIG.FORM_ENDPOINT`에 URL을 붙여넣습니다.
   ```js
   const CONTACT_CONFIG = {
     FORM_ENDPOINT: "https://formspree.io/f/yourFormId",
     SUPPORT_EMAIL: "jeahana@gmail.com",
   };
   ```
3. 저장 후 푸시하면 즉시 비동기 직접 전송 모드로 전환됩니다.

---

## 새 앱 추가 방법

1. `assets/icons/<app-slug>.png`에 앱 아이콘을 추가합니다.
2. `apps/zerocal/` 폴더를 복사해 `apps/<app-slug>/`로 만들고 내용을 수정합니다.
3. 루트 `index.html`에 새 앱 카드를 추가합니다.
