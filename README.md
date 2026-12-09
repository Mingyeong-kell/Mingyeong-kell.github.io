# Mingyeong Kim — Academic Website

연구자 개인 홈페이지(영어 기본 / 한국어 전환, 라이트·다크 모드)의 전체 소스코드입니다.
**코드를 고치지 않고 `src/data/`의 YAML 파일만 수정하면** 모든 페이지(Home·Research·Publications·Conferences·News·CV 등)에 자동 반영됩니다.

- 기술 스택: **Astro 7 (정적 사이트) + TypeScript + 순수 CSS**, 데이터는 **YAML**
- 배포: **GitHub Pages (무료)** — Vercel / Netlify도 그대로 사용 가능
- 서버·데이터베이스 없음, 유료 서비스 없음

> 디자인 시스템, 참고 홈페이지 분석, 정보 구조, 기술 스택 선택 이유는 [`docs/DESIGN.md`](docs/DESIGN.md)에 있습니다.

---

## 1. 빠른 시작

필요한 것: [Node.js](https://nodejs.org) **22.23.4 이상** (LTS 22.x 최신 버전 설치 권장)

```bash
npm install          # 처음 한 번
npm run dev          # http://localhost:4321 에서 미리보기 (YAML 수정 시 자동 새로고침)
npm run dev:private  # 비공개 초안까지 포함해서 미리보기 (내 컴퓨터에서만)
npm run build        # 데이터 검증 → 빌드(dist/) → 내부 링크 검사
npm run preview      # 빌드 결과 미리보기
```

| 명령어 | 하는 일 |
|---|---|
| `npm run validate` | YAML 데이터 검사 (중복 id, 없는 파일 경로, 공개 파일 속 비공개 항목, 남은 TODO 등) |
| `npm run check:links` | 빌드된 사이트의 내부 링크 검사 (`build`에 포함) |
| `npm run check:external` | DOI·공동저자 홈페이지 등 외부 링크까지 실제로 접속해 검사 |
| `node scripts/make-brand-assets.mjs` | 이름·소속 변경 후 파비콘과 공유용 이미지(og-default.png) 재생성 |

---

## 2. 폴더 구조

```
academic-website/
├─ src/
│  ├─ data/                  ← ★ 평소에는 여기만 수정합니다
│  │  ├─ site.yaml           사이트 주소, 제목, 표시 설정 (심사 중 논문 표시 여부 등)
│  │  ├─ profile.yaml        이름·소속·사진·이메일·링크·CV PDF·자기소개
│  │  ├─ interests.yaml      연구 관심 분야 4개 (이름 + 키워드)
│  │  ├─ research.yaml       연구 프로젝트 (비어 있으면 안내 문구만 표시)
│  │  ├─ publications.yaml   논문
│  │  ├─ conferences.yaml    학회 발표 (Oral / Poster)
│  │  ├─ news.yaml           소식 (학회 발표·연구 시작·논문 게재 등 있었던 일)
│  │  ├─ education.yaml      학력
│  │  ├─ experience.yaml     연구·실무·국제 경력
│  │  ├─ skills.yaml         기술 역량 (CV에 표시, 숙련도 점수 없음)
│  │  ├─ coauthors.yaml      공동저자 홈페이지 링크
│  │  └─ private/            ← 비공개 초안 (Git에 올라가지 않음, 배포되지 않음)
│  ├─ views/                 페이지 화면 (영어·한국어 공용)
│  ├─ components/            헤더, 사이드바, 논문 항목 등 부품
│  ├─ layouts/Base.astro     공통 레이아웃 + SEO 메타데이터
│  ├─ i18n/ui.ts             메뉴·버튼 등 화면 문구 (영어/한국어)
│  ├─ lib/                   데이터 로딩·검증, 저자 강조, BibTeX, 구조화 데이터
│  ├─ styles/global.css      디자인 시스템 (색상·글꼴·간격)
│  └─ pages/                 URL 구조 (/, /research/, /ko/...)
├─ public/                   그대로 배포되는 파일
│  ├─ images/profile/        프로필 사진
│  ├─ images/research/       연구 대표 그림
│  ├─ images/publications/   논문 대표 그림
│  ├─ images/logos/          (권한 확인 후) 기관 로고
│  └─ files/cv/              CV PDF
├─ docs/
│  ├─ DESIGN.md              디자인·구조 설계 문서
│  └─ templates/             항목 추가용 YAML 예시
├─ scripts/                  데이터 검증, 링크 검사, 파비콘 생성
└─ .github/workflows/        GitHub Pages 자동 배포, 월간 외부 링크 검사
```

---

## 3. 데이터 수정 방법

모든 항목은 같은 규칙을 따릅니다.

- **`id`**: 항목마다 고유한 영문 소문자 이름 (예: `kim2027meniere`)
- **`visibility: public`**: 공개 파일(`src/data/*.yaml`)에는 공개 항목만 둡니다.
- 영어/한국어가 다른 문장은 `{ en: ..., ko: ... }` 형식으로 씁니다. `ko`를 비우면 영어가 표시됩니다.
- 논문 제목·학술지명·학회명은 번역하지 않고 공식 명칭 그대로 한 번만 씁니다.
- 쉼표가 들어간 값은 큰따옴표로 감쌉니다: `note: "GWAS, TWAS"`
- 날짜는 `2026-03` 또는 `2026-10-23` 형식입니다.

### 3.1 새 논문 추가
Publications는 해외 연구자 홈페이지의 전통적인 방식으로 구성됩니다.

- 제1저자·공동 제1저자·공저자 논문을 나누지 않고 **하나의 목록**으로 표시하며, **출판 연도별(최신순)** 로 묶습니다. 같은 연도 안에서는 `date`로 정렬됩니다.
- 저자 순서는 입력한 그대로 표시됩니다. 본인 이름은 **굵게+밑줄**, `*` = 공동 제1저자, `†` = 교신저자이며, 기호의 의미는 페이지 상단에 표시됩니다.
- 게재 논문에는 상태 표시가 붙지 않고, `Preprint` · `Accepted` · `In press`만 작은 글자로 구분 표시됩니다. 실적 통계나 저자 역할별 분류는 없습니다.
- 검색·필터 막대는 논문 수가 `site.yaml`의 `publications.showFiltersFrom`(기본 10편) 이상일 때만 나타납니다.

추가 방법
1. `docs/templates/publication.example.yaml`의 블록을 복사해 `src/data/publications.yaml`에 붙여넣습니다. (파일 내용이 `[]`뿐이라면 `[]`를 지우고 붙여넣기)
2. `authors`는 **논문에 인쇄된 순서 그대로** 쓰고, `*`·`†`는 **논문에 명시된 경우에만** 붙입니다.
   본인 이름은 `profile.yaml`의 `authorAliases`에 있는 표기 중 하나와 일치하면 자동으로 강조됩니다.
3. `volume`, `issue`, `pages`를 입력하면 *Journal*, 12(3), 101–110, 2025. 형식으로 표시됩니다.
4. `summary`(선택)는 한두 문장 요약으로, 항목 아래에 표시됩니다. `abstract`(선택)는 Abstract 버튼을 눌렀을 때만 보입니다.
5. 대표 그림은 `public/images/publications/`에 넣고 `figure.src`에 경로를 씁니다. 그림이 있는 논문에만 그림 칸이 생깁니다. (출판사 재사용 조건 확인)
6. 링크 버튼은 값이 있는 것만 나타납니다: PDF · DOI · Code · BibTeX(항상, 자동 생성 또는 `bibtex:`에 붙여넣은 내용) · Abstract.
7. `projects:`에 연구 id를 넣으면 해당 연구 상세 페이지의 "Related publications"에도 표시됩니다.

**Home의 Selected Publications**에는 직접 `selected: true`로 지정한 논문만 표시됩니다(최대 `site.yaml`의 `home.selectedPublicationsCount`편). 지정한 논문이 없으면 이 영역은 Home에 나타나지 않습니다.

**심사 중(Under review) 원고**는 `src/data/private/publications.yaml`에 둡니다. 공동저자 동의를 받아 꼭 공개해야 할 때만 `site.yaml`의 `showUnderReview: true`로 바꾸고 항목을 공개 파일로 옮기세요. 이 경우에도 연도별 목록과 섞이지 않고 맨 아래 "Manuscripts Under Review" 영역에 따로 표시되며, Home에는 나오지 않습니다.

### 3.2 Conferences — 학회 발표
`src/data/conferences.yaml`에 발표 1건당 블록 하나를 추가합니다(예시: `docs/templates/conference.example.yaml`).
페이지에서는 **Oral → 연도 → 월 → 제목·저자·학회명, 장소**, 그 아래 **Poster** 순서로 자동 정리되며, CV에도 같은 형식으로 들어갑니다.
- `format`: `oral` / `poster` / `invited`
- `date`: 학회(또는 발표) 날짜. 화면에는 월만 표시됩니다.
- `authors`: 초록에 실린 순서대로. 본인 이름은 자동 강조.
- `presenter`: 실제 발표자(저자 목록과 같은 철자). 확인되지 않으면 `""`로 비워 두세요. 다른 사람이 발표한 경우에만 화면에 "Presented by …"가 표시됩니다.
- `event`: 학회 공식 전체 명칭(CV와 마우스오버에 표시). `eventShort`: 공식 약칭(예: `IFOS 2026`)으로, 페이지에는 이 이름이 보입니다.
- 발표 형식이 확실하지 않은 발표는 `src/data/private/conferences.yaml`에 두었다가, 확인되면 옮깁니다.

현재 등록: 구연 3건(Politzer 2026, 대한이비인후과학회 2026 추계, IFOS 2026), 포스터 3건(APCMBE 2026, 대한의용생체공학회 2026 춘계, ICORL 2026).

### 3.3 News — 있었던 일 기록하기
학회 발표, 연구 시작, 논문 게재, 수상, 프로그램 참여 등은 모두 `src/data/news.yaml`에 한 줄씩 추가합니다.
화면에는 `2026.12  내용` 형식으로 최신순으로 표시되고, Home의 Recent News에는 최근 3개(`site.yaml`의 `home.newsCount`)가 나옵니다. 문장은 **날짜 + 핵심 한 줄**로 짧게 쓰세요.

```yaml
- id: 2026-10-oral              # 겹치지 않는 아무 이름
  visibility: public
  date: 2026-10                 # 2026.10 으로 표시 (2026-10-23 이면 2026.10.23)
  type: presentation            # presentation | project | accepted | published | award | program | education | other
  text:
    en: Gave an oral presentation at the **2026 Fall Meeting of ...**, Busan.
    ko: 2026 ○○학회 추계학술대회(부산)에서 구연 발표를 했습니다.
```
`short`에는 Home의 Recent Highlights에 나갈 한 줄 요약을 씁니다(예: `Oral presentation at IFOS 2026.`). `**굵게**`와 `[링크](https://...)`를 쓸 수 있습니다. 문장이 `[`나 `*`로 **시작하면** 큰따옴표로 감싸야 합니다. `type`은 화면에 표시되지 않으며 나중에 분류할 때를 위한 값입니다.

### 3.4 연구 프로젝트 · 경력
- 프로젝트는 `src/data/research.yaml`에 있고, 템플릿은 `docs/templates/research.example.yaml`입니다.
- **Home의 Featured Research:** `featured: true`인 프로젝트 3개가 **제목 + `purpose`(한 줄 연구 목적)**로 표시됩니다. 방법론은 상세 페이지에만 나옵니다.
- **Research 페이지:** 제목, 한 문장 설명, 방법론, 상세 링크가 얇은 구분선으로 나뉜 목록으로 나옵니다.
- **그림:** 출판되었거나 공개가 승인된 그림을 `figure`에 넣은 프로젝트에만 표시됩니다. 비어 있으면 이미지 영역 자체가 생기지 않습니다.
- 경력은 `docs/templates/experience.example.yaml`을 복사해서 추가합니다.

### 3.4.1 Home 문구
- **Hero:** `profile.yaml`의 `headline`(한 줄)과 `intro`(한 문장)를 씁니다. 연구 관심 분야(방법론 4개 + 키워드)와 적용 분야(정밀의료, 청각·전정 질환)는 Research 페이지 상단에 표시됩니다(`interests.yaml`의 `areas`, `applications`).
- **About 페이지:** 긴 소개는 `profile.yaml`의 `about`에 씁니다. More → About에서 보입니다.
- **Selected Publications:** `publications.yaml`에서 `selected: true`인 논문이 나옵니다.
- **Recent Highlights:** news 중 type이 published, accepted, presentation, award인 최신 3개가 나옵니다.

### 3.5 프로필 사진
1. 정사각형 사진(400×400px 이상, JPG/WebP 권장)을 `public/images/profile/`에 넣습니다.
2. `profile.yaml`: `photo: /images/profile/파일명.jpg`
사진이 없으면 이니셜(MK) 원형 이미지가 표시됩니다.

### 3.6 CV PDF
1. PDF를 `public/files/cv/`에 넣습니다. (예: `Mingyeong_Kim_CV.pdf`)
2. `profile.yaml`: `cvPdf: /files/cv/Mingyeong_Kim_CV.pdf`
파일이 지정되기 전에는 다운로드 버튼이 **표시되지 않고**, 웹 CV 페이지와 인쇄(PDF로 저장) 버튼만 제공됩니다.
경로를 지정했는데 파일이 없으면 `npm run build`가 오류를 내서 깨진 버튼이 배포되지 않습니다.
웹 CV 페이지(`/cv/`)는 다른 페이지와 같은 YAML에서 만들어지므로 항상 내용이 일치합니다.

### 3.7 이메일·Google Scholar·GitHub·ORCID·LinkedIn
`profile.yaml`의 `links:`에 입력합니다. 빈 값은 화면에 나타나지 않습니다(작동하지 않는 링크가 생기지 않음).

### 3.8 공동저자 홈페이지 링크
`coauthors.yaml`에 `- name: 저자명` / `url: 주소`를 추가하면 모든 논문의 해당 이름이 링크가 됩니다.

---

## 4. 비공개 데이터 관리 (중요)

| 위치 | Git(GitHub)에 올라감 | 배포 사이트에 포함 | 미리보기 |
|---|---|---|---|
| `src/data/*.yaml` (`visibility: public`) | ✅ | ✅ | `npm run dev` |
| `src/data/private/*.yaml` | ❌ (`.gitignore`) | ❌ | `npm run dev:private` (빨간 점선 + DRAFT 표시) |

- 공개 파일에 `visibility: draft` 또는 `private` 항목이 있으면 **빌드가 실패**합니다. 실수로 GitHub에 올라가는 것을 막기 위해서입니다.
- 프로덕션 빌드(`npm run build`, GitHub Actions)는 `private/` 폴더를 아예 읽지 않습니다.
- `private/` 폴더는 GitHub에 백업되지 않으므로 별도로 안전한 곳에 백업하세요.

현재 `private/`에는 메니에르병 TWAS 원고(심사 중)만 들어 있습니다.

---

## 5. GitHub에 올리기

저장소: **https://github.com/Mingyeong-kell/Mingyeong-kell.github.io**
배포 주소: **https://mingyeong-kell.github.io** (`site.yaml`에 이미 설정됨, `base: /`)

1. GitHub에 위 이름(`Mingyeong-kell.github.io`)으로 **비어 있는** Public 저장소를 만듭니다. README, .gitignore를 추가하는 옵션은 체크하지 않습니다.
2. 압축을 푼 `academic-website` 폴더에서 터미널을 열고:
   ```bash
   git init
   git add .
   git status            # ← src/data/private/ 의 yaml 파일이 목록에 없는지 확인
   git commit -m "Initial academic website"
   git branch -M main
   git remote add origin https://github.com/Mingyeong-kell/Mingyeong-kell.github.io.git
   git push -u origin main
   ```
   처음 push할 때 GitHub 로그인 창이 뜨면 로그인합니다. (Git이 없다면 [git-scm.com](https://git-scm.com)에서 설치하거나 GitHub Desktop을 사용해도 됩니다.)

## 6. GitHub Pages 배포

1. 저장소 **Settings → Pages → Build and deployment → Source: GitHub Actions** 선택
2. `main`에 push할 때마다 `.github/workflows/deploy.yml`이 자동으로 검증 → 빌드 → 배포합니다. (Actions 탭에서 진행 확인, 1~2분)
3. 데이터 오류나 깨진 내부 링크가 있으면 배포가 중단되고 이전 버전이 유지됩니다.

**개인 도메인 연결**: Settings → Pages → Custom domain에 도메인 입력 → DNS 설정(GitHub 안내 참고) → `site.yaml`의 `url`을 새 도메인으로, `base: /`로 변경.

### Vercel / Netlify (대안)
저장소를 연결하고 다음과 같이 설정하면 됩니다.
- Build command: `npm run build` · Output directory: `dist` · Node.js 22
- 환경 변수 `SITE_URL`에 해당 서비스의 주소를 넣으면 `site.yaml`의 `url` 대신 사용됩니다.

## 7. Google 검색 등록

1. 배포 후 [Google Search Console](https://search.google.com/search-console)에서 URL 접두어 방식으로 사이트 추가
2. "HTML 태그" 인증의 `content="..."` 값을 `site.yaml`의 `googleSiteVerification`에 넣고 다시 배포
3. Sitemaps 메뉴에 `sitemap-index.xml` 제출

자동 포함된 SEO 요소: 페이지별 title/description, canonical, 영어·한국어 hreflang, sitemap, robots.txt,
Open Graph·Twitter 카드(공유 이미지 `public/og-default.png`), Schema.org `Person`(Home)·`ScholarlyArticle`(Publications) 구조화 데이터.

---

## 8. 배포 전 확인 목록

- [ ] 프로필 사진 (`public/images/profile/` + `profile.yaml`의 `photo`)
- [ ] (선택) Google Scholar, LinkedIn 주소
- [ ] `npm run build` 성공, `npm run check:external` 통과
- [ ] `git status`에 `src/data/private/*.yaml`이 없는지 확인

## 9. 디자인 수치 바꾸기
간격과 글자 크기는 `src/styles/global.css` 맨 위 `:root`에 모여 있습니다.

| 변수 | 값 | 의미 |
|---|---|---|
| `--container` | 960px | 모든 페이지 공통 폭 (사이드바 없음) |
| `--measure` | 720px | 긴 문단 최대 폭 |
| `--photo` | 140px | Home 프로필 사진 |
| `--fs-body` | 16px | 본문 글자 |
| `--lh` | 1.5 (한국어 1.6) | 행간 |
| `--s-1` / `--s-2` / `--s-3` / `--s-4` / `--s-5` | 4 / 9 / 12 / 16 / 30px | 항목 내부 / 문단 / 섹션 제목 아래 / 항목 사이 / 섹션 사이 |
| `--top-pad` | 36px | 상단 여백 |
| 학회·논문 항목 | 제목 16px/1.5, 저자·학회 14px/1.62, 줄 사이 6px, 항목 사이 24~26px, 연도 사이 40px | `global.css`의 conferences / publications 블록 |

## 10. 문제 해결

| 증상 | 해결 |
|---|---|
| `npm install` 오류 / Node 버전 경고 | Node.js 22 최신 버전 설치 후 `node -v` 확인 |
| `src/data/xxx.yaml is invalid` | 오류에 표시된 항목 경로(예: `3.year`)의 형식을 확인. 쉼표가 있는 값은 따옴표로 감싸기 |
| 내용이 잘려서 표시됨 | `{ en: A, B }`처럼 쉼표가 있는 값 → `{ en: "A, B" }` |
| 배포 후 CSS가 깨지고 링크가 404 | `site.yaml`의 `base`가 저장소 이름과 맞는지 확인 |
| 사진·PDF가 안 보임 | 경로가 `/`로 시작하고 `public/` 아래 실제 파일명과 대소문자까지 같은지 확인 |
| 한글 페이지만 수정하고 싶음 | 해당 항목의 `ko:` 값만 수정. 메뉴·버튼 문구는 `src/i18n/ui.ts` |
