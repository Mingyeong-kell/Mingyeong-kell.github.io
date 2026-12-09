# Design document

## 1. Reference analysis (Dec 2026)

| Site | What works | Taken into this design |
|---|---|---|
| Taero Kim (AcademicPages) | Persistent left profile sidebar; publications grouped by research topic; each entry has thumbnail, venue line, author list with own name in bold, short abstract | Left sidebar on every page (desktop); thumbnail + venue + bold-name entries; research-area filter instead of fixed topic sections |
| Harim Chun | Quick-facts intro; research interests as themed groups with linked studies; presentations with poster thumbnails and PDF links | Interests grouped and connected |
| Jun Hyeong Kim | Compact dated News list, venue labels before titles, link buttons (PDF/Code), date-range experience entries | News list with type labels; status/year labels on publications; chip-style link buttons; timeline experience |
| Minsu Lee | Publications split by peer-review status, then year | Under-review manuscripts kept in a separate, hidden-by-default group; never mixed with published work |
| Liran Mao (Minimal Light) | Single clean text column, small thumbnails, co-first/corresponding markers | `*` and `†` markers with a legend; restrained, text-first layout |
| AcademicPages / al-folio / HugoBlox | Data-file driven content, BibTeX toggles, dark mode, CV page | YAML data layer, BibTeX copy, light/dark theme, web CV from the same data |

Text and images from these sites were not copied; only structural ideas were used.

## 2. Information architecture

Primary navigation (always visible): **Home · Research · Publications · Conferences · News · CV**
Secondary ("More" menu): **Experience · Contact**

Conference presentations are grouped Oral → Poster, then by year and month. Other milestones are dated News items (`2026.10  ...`).

```
/                     Home: profile sidebar, statement, About, Research Interests map,
                      Current Research, Recent News, Selected Publications
/about/               Biography, interests, education
/research/            Visual project grid: visual · area · title · summary · methods
/research/<id>/       (per project) overview, objective, methods, keywords, status, details,
                      related publications (auto-linked), repository
/conferences/         Oral / Poster / Invited, each by year then month
/publications/        One list grouped by year (newest first); legend for * and †; search/filter only for long lists
/experience/          Timelines: Education, Research, Professional, International
/news/                Dated log (YYYY.MM), by year; latest items on Home
/cv/                  Web CV generated from the same data; print-to-PDF; PDF download when provided
/contact/             E-mail, affiliation, lab, academic profiles
/ko/...               Korean versions of every page
```

Research interests are four areas with a keyword line each (interests.yaml).

## 3. Design system (Dec 2026 — minimal, typography-first)

Principle: remove rather than add. No icon tiles, placeholder images, cards, shadows or
background panels; hierarchy comes from type size, weight, colour and spacing.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#fbfbf9` | `#0f141b` | page |
| `--heading` | `#14284b` navy | `#e9eef5` | titles, own name |
| `--text` | `#2b3038` | `#d5dbe3` | body |
| `--muted` | `#5d6675` slate | `#9aa5b4` | authors' venue, meta |
| `--accent` | `#2c6e85` teal | `#7db6ca` | links, date/type line |

- **Layout**: one single-column container (960px) for header, every page and footer; no profile sidebar on sub-pages; running text limited to 720px.
- **Type**: Inter, body 16px / 1.5 (Korean 1.6).
- **Home**: profile hero (photo, name, degree & affiliation, headline, one sentence, research interests as one text line, Email · GitHub · ORCID · CV) → Featured Research (title + keywords, thin rules) → Selected Publications → Recent Highlights (3).
- **Research**: plain list with thin rules — title, one-sentence summary, methods, details link; a figure only when an approved one exists.
- **Publications & Conferences** share one rhythm: year heading 18px; entries separated by thin rules (24–26px apart); small date/type line above the title (conferences); title 16px/500–600/1.5; authors and venue 14px/1.62 with 6px between lines; own name bold, no underline; conference names not italic. Conferences keep an All / Oral / Poster filter.

## 4. Technology choice

**Astro (static output) + YAML data + plain CSS**, deployed by GitHub Actions to GitHub Pages.

- *Static and free*: the build is plain HTML/CSS with ~3 KB of JavaScript (theme toggle, filters, BibTeX copy). No server, database or paid service; also runs unchanged on Vercel/Netlify.
- *Data-driven*: every page is generated from `src/data/*.yaml`. Each file is validated against a schema at build time, so a typo produces a clear error instead of a broken page.
- *Privacy by construction*: drafts live in a git-ignored folder that production builds never read; the validator rejects non-public entries in committed files.
- *Bilingual routing*: one view component per page renders both `/…` and `/ko/…`, with `hreflang` alternates.
- *Why not the alternatives*: Jekyll (AcademicPages, al-folio) needs Ruby and its templating is harder to extend with filters/validation; Next.js static export adds a React runtime the site does not need; Tailwind was left out to keep the design tokens readable in one CSS file.
