import type { Localized } from '../lib/data';

export const languages = { en: 'English', ko: '한국어' } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'en';

/** Pick the right language from a `{ en, ko }` value (falls back to English). */
export function tr(value: Localized | undefined | null, lang: Lang): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  return (lang === 'ko' && value.ko) || value.en || '';
}

/** Site-relative URL that respects `base` and the language prefix. */
export function href(lang: Lang, path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  const clean = path.replace(/^\//, '');
  const prefix = lang === 'ko' ? 'ko/' : '';
  return base + prefix + clean;
}

/** URL of a static asset in /public (respects `base`). External URLs pass through. */
export function asset(path: string): string {
  if (!path) return '';
  if (/^(https?:|mailto:|data:)/.test(path)) return path;
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  return base + path.replace(/^\//, '');
}

/** Same page in the other language. */
export function switchLangPath(pathname: string, to: Lang): string {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  let rest = pathname.startsWith(base) ? pathname.slice(base.length) : pathname.replace(/^\//, '');
  rest = rest.replace(/^ko(\/|$)/, '');
  return href(to, rest);
}

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-03" -> "Mar 2026" / "2026년 3월"; "2026-10-23" -> "Oct 23, 2026" / "2026년 10월 23일". */
export function formatDate(value: string | undefined, lang: Lang): string {
  if (!value) return '';
  const [y, m, d] = String(value).split('-');
  if (!m) return y;
  const mi = Number(m) - 1;
  if (lang === 'ko') return d ? `${y}년 ${Number(m)}월 ${Number(d)}일` : `${y}년 ${Number(m)}월`;
  return d ? `${MONTHS_EN[mi]} ${Number(d)}, ${y}` : `${MONTHS_EN[mi]} ${y}`;
}

export function formatRange(start: string, end: string, lang: Lang, expected = false): string {
  const s = formatDate(start, lang);
  const e = end ? formatDate(end, lang) : ui[lang].present;
  const exp = expected ? ` ${ui[lang].expected}` : '';
  return s ? `${s} – ${e}${exp}` : `${e}${exp}`;
}

export const ui = {
  en: {
    skip: 'Skip to main content',
    nav: {
      home: 'Home',
      research: 'Research',
      publications: 'Publications',
      conferences: 'Conferences',
      cv: 'CV',
      more: 'More',
      about: 'About',
      experience: 'Experience',
      awards: 'Awards & Honors',
      news: 'News',
      contact: 'Contact',
    },
    menu: 'Menu',
    themeToggle: 'Toggle dark mode',
    langSwitch: '한국어',
    langSwitchLabel: 'View this page in Korean',
    present: 'Present',
    expected: '(expected)',
    advisor: 'Advisor',
    downloadCv: 'Download CV (PDF)',
    viewCv: 'View CV',
    email: 'Email',
    draft: 'Private draft — not published',
    home: {
      about: 'About',
      interests: 'Research Interests',
      selectedResearch: 'Current Research',
      news: 'Recent News',
      selectedPubs: 'Selected Publications',
      featured: 'Featured Research',
      highlights: 'Recent Highlights',
      allResearch: 'All research',
      allNews: 'All news',
      allPubs: 'All publications',
    },
    research: {
      title: 'Research',
      intro: 'Projects on genetic, clinical and multimodal data in hearing and balance disorders.',
      emptyBefore: 'Project pages will be added as results are published. Current work is listed under ',
      emptyMid: ' and ',
      emptyAfter: '.',
      overview: 'Overview',
      objective: 'Objective',
      methods: 'Methods',
      keywords: 'Keywords',
      status: 'Status',
      since: 'Since',
      details: 'Project details',
      relatedPubs: 'Related publications',
      relatedPres: 'Related conference presentations',
      repo: 'Code repository',
      noneYet: 'None yet — will be added after publication.',
      noneYetPres: 'None listed yet.',
      back: 'All research',
      projects: 'Research Projects',
      applications: 'Application areas',
      readMore: 'Read more',
      schematic: 'Schematic of the analysis workflow (illustrative; not a result).',
      statusLabel: { ongoing: 'Ongoing', planned: 'Planned', completed: 'Completed' },
      privacy: 'Only general aims and methods are shown; unpublished results and patient data are not shared.',
    },
    pubs: {
      title: 'Publications',
      intro: 'Journal articles, conference papers and preprints, newest first.',
      legendMe: '= my name',
      search: 'Search titles',
      year: 'Year',
      area: 'Research area',
      type: 'Type',
      sort: 'Sort',
      newest: 'Newest first',
      oldest: 'Oldest first',
      all: 'All',
      reset: 'Reset',
      results: (n: number) => `${n} ${n === 1 ? 'publication' : 'publications'}`,
      noMatch: 'No publications match these filters.',
      empty:
        'No publications are listed yet. Peer-reviewed articles, conference papers and preprints will appear here once they are published.',
      types: {
        journal: 'Peer-reviewed Journal Articles',
        conference: 'Conference Papers',
        preprint: 'Preprints',
        other: 'Other Publications',
        under_review: 'Manuscripts Under Review',
      },
      typeShort: { journal: 'Journal', conference: 'Conference', preprint: 'Preprint', other: 'Other' },
      status: {
        published: 'Published',
        in_press: 'In press',
        accepted: 'Accepted',
        preprint: 'Preprint',
        under_review: 'Under review',
      },
      abstract: 'Abstract',
      bibtex: 'BibTeX',
      copy: 'Copy',
      copied: 'Copied',
      pdf: 'PDF',
      doi: 'DOI',
      code: 'Code',
      project: 'Project',
      equal: 'Equal contribution (co-first authors)',
      corresponding: 'Corresponding author',
      scholar: 'Full list on Google Scholar',
    },
    conf: {
      title: 'Conferences',
      intro: 'Oral and poster presentations, newest first.',
      all: 'All',
      oral: 'Oral Presentations',
      poster: 'Poster Presentations',
      invited: 'Invited Talks',
      empty: 'Conference presentations will be listed here.',
      poster_file: 'Poster',
      slides: 'Slides',
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      monthsLong: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      typeLong: { oral: 'Oral Presentation', poster: 'Poster Presentation', invited: 'Invited Talk' },
      presentedBy: 'Presented by',
    },
    pres: {
      title: 'Presentations',
      intro: 'Talks and posters at international and domestic conferences, invited talks and research seminars.',
      scope: { international: 'International Conferences', domestic: 'Domestic Conferences' },
      format: { oral: 'Oral', poster: 'Poster', invited: 'Invited talk', seminar: 'Research seminar' },
      filterAll: 'All',
      empty: 'Presentations will be listed here once details are confirmed.',
      poster: 'Poster',
      slides: 'Slides',
      video: 'Video',
      project: 'Related research',
    },
    exp: {
      title: 'Experience',
      intro: 'Education and research experience.',
      education: 'Education',
      research: 'Research Experience',
      professional: 'Professional Experience',
      international: 'International Research Experience',
      supervisor: 'Supervisor',
    },
    awards: {
      title: 'Awards & Honors',
      intro: 'Awards, scholarships and technical skills.',
      academic: 'Academic Awards',
      scholarship: 'Scholarships',
      research: 'Research Awards',
      certifications: 'Certifications',
      skills: 'Technical Skills',
      empty: 'Nothing listed yet.',
    },
    news: {
      title: 'News',
      intro: 'Research activities and milestones.',
      empty: 'No news yet.',
    },
    cv: {
      title: 'Curriculum Vitae',
      pdfPending: 'A PDF version will be available soon.',
      updated: 'Last updated',
      education: 'Education',
      interests: 'Research Interests',
      research: 'Research Experience',
      publications: 'Publications',
      presentations: 'Conference Presentations',
      awards: 'Awards & Honors',
      certifications: 'Certifications',
      skills: 'Technical Skills',
      languages: 'Languages',
      none: 'None listed yet.',
      print: 'Print',
    },
    contact: {
      title: 'Contact',
      intro:
        'I am glad to hear from researchers interested in collaboration, research exchange, or questions about my work. E-mail is the best way to reach me.',
      lab: 'Research lab',
      affiliation: 'Affiliation',
      profiles: 'Academic profiles',
      noEmail: 'E-mail address will be added soon.',
    },
    footer: {
      updated: 'Last updated',
      built: 'Built with Astro · Hosted on GitHub Pages',
    },
    notFound: { title: 'Page not found', text: 'The page you are looking for does not exist or has moved.', home: 'Back to home' },
    newsType: {
      presentation: 'Talk',
      project: 'Project',
      accepted: 'Accepted',
      published: 'Published',
      award: 'Award',
      program: 'Program',
      education: 'Education',
      other: 'News',
    },
  },
  ko: {
    skip: '본문으로 건너뛰기',
    nav: {
      home: '홈',
      research: '연구',
      publications: '논문',
      conferences: '학회 발표',
      cv: 'CV',
      more: '더보기',
      about: '소개',
      experience: '경력',
      awards: '수상 및 자격',
      news: '소식',
      contact: '연락처',
    },
    menu: '메뉴',
    themeToggle: '다크 모드 전환',
    langSwitch: 'English',
    langSwitchLabel: '이 페이지를 영어로 보기',
    present: '현재',
    expected: '(예정)',
    advisor: '지도교수',
    downloadCv: 'CV 다운로드 (PDF)',
    viewCv: 'CV 보기',
    email: '이메일',
    draft: '비공개 초안 — 배포되지 않음',
    home: {
      about: '소개',
      interests: '연구 관심 분야',
      selectedResearch: '진행 중인 연구',
      news: '최근 소식',
      selectedPubs: '대표 논문',
      featured: '대표 연구',
      highlights: '최근 소식',
      allResearch: '전체 연구',
      allNews: '전체 소식',
      allPubs: '전체 논문',
    },
    research: {
      title: '연구',
      intro: '청각·평형 질환을 대상으로 유전체·임상·다중모달 데이터를 다루는 연구 프로젝트입니다.',
      emptyBefore: '연구 결과가 공개되는 대로 프로젝트를 추가합니다. 현재 연구는 ',
      emptyMid: '과 ',
      emptyAfter: ' 페이지에서 볼 수 있습니다.',
      overview: '연구 개요',
      objective: '연구 목적',
      methods: '연구 방법',
      keywords: '키워드',
      status: '진행 상태',
      since: '시작',
      details: '상세 내용',
      relatedPubs: '관련 논문',
      relatedPres: '관련 발표',
      repo: '코드 저장소',
      noneYet: '아직 없음 — 출판 후 추가됩니다.',
      noneYetPres: '아직 등록된 발표가 없습니다.',
      back: '전체 연구',
      projects: '연구 프로젝트',
      applications: '적용 분야',
      readMore: '자세히 보기',
      schematic: '분석 흐름 모식도 (설명용이며 연구 결과가 아닙니다).',
      statusLabel: { ongoing: '진행 중', planned: '계획', completed: '완료' },
      privacy: '연구의 일반적인 목적과 방법만 소개하며, 미공개 결과와 환자 정보는 공개하지 않습니다.',
    },
    pubs: {
      title: '논문',
      intro: '학술지 논문, 학술대회 논문, 프리프린트를 최신순으로 정리했습니다.',
      legendMe: '= 본인',
      search: '논문 제목 검색',
      year: '연도',
      area: '연구 분야',
      type: '유형',
      sort: '정렬',
      newest: '최신순',
      oldest: '과거순',
      all: '전체',
      reset: '초기화',
      results: (n: number) => `논문 ${n}편`,
      noMatch: '조건에 맞는 논문이 없습니다.',
      empty: '아직 등록된 논문이 없습니다. 동료 심사 논문, 학술대회 논문, 프리프린트가 출판되면 이곳에 게시됩니다.',
      types: {
        journal: 'Peer-reviewed Journal Articles',
        conference: 'Conference Papers',
        preprint: 'Preprints',
        other: 'Other Publications',
        under_review: 'Manuscripts Under Review',
      },
      typeShort: { journal: '학술지', conference: '학술대회', preprint: '프리프린트', other: '기타' },
      status: {
        published: '게재',
        in_press: '인쇄 중',
        accepted: '게재 승인',
        preprint: '프리프린트',
        under_review: '심사 중',
      },
      abstract: '초록',
      bibtex: 'BibTeX',
      copy: '복사',
      copied: '복사됨',
      pdf: 'PDF',
      doi: 'DOI',
      code: '코드',
      project: '연구',
      equal: '공동 제1저자',
      corresponding: '교신저자',
      scholar: 'Google Scholar에서 전체 목록 보기',
    },
    conf: {
      title: '학회 발표',
      intro: '구연 및 포스터 발표를 최신순으로 정리했습니다.',
      all: '전체',
      oral: '구연 발표 (Oral)',
      poster: '포스터 발표 (Poster)',
      invited: '초청 강연',
      empty: '학회 발표가 이곳에 게시됩니다.',
      poster_file: '포스터',
      slides: '슬라이드',
      months: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
      monthsLong: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
      typeLong: { oral: '구연 발표', poster: '포스터 발표', invited: '초청 강연' },
      presentedBy: '발표자',
    },
    pres: {
      title: '학회 발표',
      intro: '국내외 학술대회 구연·포스터 발표, 초청 강연, 연구 세미나를 정리합니다.',
      scope: { international: '국제 학술대회', domestic: '국내 학술대회' },
      format: { oral: '구연', poster: '포스터', invited: '초청 강연', seminar: '연구 세미나' },
      filterAll: '전체',
      empty: '발표 정보가 확인되면 이곳에 게시됩니다.',
      poster: '포스터',
      slides: '슬라이드',
      video: '영상',
      project: '관련 연구',
    },
    exp: {
      title: '경력',
      intro: '학력과 연구 경력입니다.',
      education: '학력',
      research: '연구 경력',
      professional: '실무 경력',
      international: '국제 연구 경험',
      supervisor: '지도',
    },
    awards: {
      title: '수상 및 자격',
      intro: '수상, 장학금, 기술 역량을 정리합니다.',
      academic: '학업 우수상',
      scholarship: '장학금',
      research: '연구 관련 수상',
      certifications: '자격증',
      skills: '기술 역량',
      empty: '아직 등록된 항목이 없습니다.',
    },
    news: {
      title: '소식',
      intro: '연구 활동과 주요 이력을 시간순으로 정리합니다.',
      empty: '아직 소식이 없습니다.',
    },
    cv: {
      title: 'Curriculum Vitae',
      pdfPending: 'PDF 버전은 곧 제공될 예정입니다.',
      updated: '최종 수정',
      education: '학력',
      interests: '연구 관심 분야',
      research: '연구 경력',
      publications: '논문',
      presentations: '학회 발표',
      awards: '수상',
      certifications: '자격증',
      skills: '기술 역량',
      languages: '언어',
      none: '아직 없음',
      print: '인쇄',
    },
    contact: {
      title: '연락처',
      intro: '공동연구, 학술 교류, 연구에 관한 문의를 환영합니다. 이메일로 연락해 주시면 가장 빠르게 답변드릴 수 있습니다.',
      lab: '연구실',
      affiliation: '소속',
      profiles: '학술 프로필',
      noEmail: '이메일 주소는 곧 추가됩니다.',
    },
    footer: {
      updated: '최종 수정',
      built: 'Astro로 제작 · GitHub Pages 호스팅',
    },
    notFound: { title: '페이지를 찾을 수 없습니다', text: '요청하신 페이지가 없거나 이동되었습니다.', home: '홈으로' },
    newsType: {
      presentation: '발표',
      project: '연구',
      accepted: '게재 승인',
      published: '출판',
      award: '수상',
      program: '프로그램',
      education: '학력',
      other: '소식',
    },
  },
} as const;

export type UI = (typeof ui)['en'];
