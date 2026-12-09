/**
 * Data layer — reads the YAML files in src/data/, validates them, and returns
 * only what may be shown publicly.
 *
 *  - src/data/*.yaml          public data, committed to GitHub
 *  - src/data/private/*.yaml  drafts & unpublished items, git-ignored,
 *                             merged ONLY by `npm run dev:private`
 *
 * A production build (`npm run build`) never reads src/data/private/, and it
 * drops any entry whose `visibility` is not "public", so drafts cannot reach
 * the deployed site even by mistake.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import * as yaml from 'js-yaml';
import { z } from 'astro/zod';

const DATA_DIR = join(process.cwd(), 'src', 'data');
export const INCLUDE_PRIVATE = process.env.INCLUDE_PRIVATE === 'true' && import.meta.env.DEV;

/* ----------------------------------------------------------------- types */

const L = z.union([z.string(), z.object({ en: z.string().default(''), ko: z.string().optional() })]);
export type Localized = z.infer<typeof L>;
const Visibility = z.enum(['public', 'draft', 'private']).default('public');
const YM = z.union([z.string(), z.number()]).transform((v) => String(v ?? '')).default('');
const Url = z.string().default('');
const LinkStr = z.string().optional().default('');

const base = { id: z.string(), visibility: Visibility };

const Figure = z
  .object({ src: z.string(), alt: L.optional(), caption: L.optional() })
  .nullable()
  .optional();

export const ResearchSchema = z.object({
  ...base,
  order: z.number().default(99),
  status: z.enum(['ongoing', 'planned', 'completed']).default('ongoing'),
  since: YM,
  title: L,
  summary: L,
  purpose: L.optional(), // one-line aim shown on Home
  overview: L.optional(),
  objective: L.optional(),
  methods: z.array(z.string()).default([]),
  pipeline: z.array(z.string()).default([]),
  keywords: z.array(z.string()).default([]),
  areas: z.array(z.string()).default([]),
  figure: Figure,
  methodsShort: z.array(z.string()).default([]), // 3-5 key methods shown in the list
  related: z.array(z.string()).default([]), // ids of conferences / publications from this project
  icon: z.string().default('target'), // concept icon shown when there is no approved figure
  featured: z.boolean().default(false), // show on Home (max 3)
  github: LinkStr,
  details: L.optional(),
});

export const PublicationSchema = z.object({
  ...base,
  type: z.enum(['journal', 'conference', 'preprint', 'other']),
  status: z
    .enum(['published', 'in_press', 'accepted', 'preprint', 'under_review'])
    .default('published'),
  year: z.number(),
  date: YM.optional(),
  title: z.string(),
  authors: z.array(z.string()).default([]),
  venue: z.string().default(''),
  venueShort: z.string().default(''),
  volume: z.union([z.string(), z.number()]).transform(String).optional(),
  issue: z.union([z.string(), z.number()]).transform(String).optional(),
  pages: z.string().optional(),
  summary: L.optional(), // one or two sentences, shown under the entry
  abstract: z.string().default(''), // optional, behind an "Abstract" toggle
  figure: Figure,
  doi: LinkStr,
  pdf: LinkStr,
  projectPage: LinkStr,
  code: LinkStr,
  url: LinkStr,
  bibtex: z.string().optional(),
  projects: z.array(z.string()).default([]),
  areas: z.array(z.string()).default([]),
  selected: z.boolean().default(false),
  award: z.string().default(''),
  note: L.optional(),
});

export const ConferenceSchema = z.object({
  ...base,
  format: z.enum(['oral', 'poster', 'invited']),
  date: YM,
  title: z.string(),
  authors: z.array(z.string()).default([]),
  event: z.string(),
  eventUrl: LinkStr,
  presenter: z.string().default(''), // presenting author, exactly as in `authors`; leave '' if not confirmed
  eventShort: z.string().default(''), // official abbreviation shown on screen; `event` keeps the full name
  location: z.string().default(''),
  scope: z.enum(['international', 'domestic']).optional(),
  projects: z.array(z.string()).default([]),
  poster: LinkStr,
  slides: LinkStr,
  award: z.string().default(''),
});

export const NewsSchema = z.object({
  ...base,
  date: YM,
  type: z
    .enum(['presentation', 'project', 'accepted', 'published', 'award', 'program', 'education', 'other'])
    .default('other'),
  text: L,
  short: L.optional(), // one-line version for Home highlights
  link: LinkStr,
});

export const EducationSchema = z.object({
  ...base,
  degree: L,
  institution: L,
  location: L.optional(),
  start: YM,
  end: YM,
  expected: z.boolean().default(false),
  advisor: L.optional(),
  details: z.array(L).default([]),
  logo: LinkStr,
});

export const ExperienceSchema = z.object({
  ...base,
  category: z.enum(['research', 'professional', 'international']),
  role: L,
  organization: L,
  url: LinkStr,
  location: L.optional(),
  start: YM,
  end: YM,
  supervisor: L.optional(),
  highlights: z.array(L).default([]),
  logo: LinkStr,
});

const SkillsSchema = z.object({
  groups: z.array(z.object({ label: L, items: z.array(z.string()) })).default([]),
  languages: z.array(z.object({ name: L, level: L.optional() })).default([]),
});

const InterestsSchema = z.object({
  statement: L,
  areas: z.array(z.object({ id: z.string(), name: L, keywords: L.optional() })),
  applications: z.array(L).default([]),
});

const ProfileSchema = z.object({
  name: z.object({ en: z.string(), ko: z.string().default('') }),
  authorAliases: z.array(z.string()).default([]),
  position: L,
  program: L.optional(),
  department: L,
  university: L,
  campus: L.optional(),
  lab: z.object({ name: z.string(), url: Url }),
  advisor: z.object({ name: L, url: Url }),
  location: L,
  photo: Url,
  links: z.object({
    email: Url,
    googleScholar: Url,
    github: Url,
    orcid: Url,
    linkedin: Url,
  }),
  cvPdf: Url,
  headline: L.optional(),
  intro: L.optional(),
  about: L,
  openTo: L.optional(),
});

const SiteSchema = z.object({
  url: z.string(),
  base: z.string().default('/'),
  title: L,
  description: L,
  tagline: L,
  showUnderReview: z.boolean().default(false),
  home: z.object({ newsCount: z.number().default(5), selectedPublicationsCount: z.number().default(4) }),
  publications: z
    .object({ showFiltersFrom: z.number().default(10) })
    .default({ showFiltersFrom: 10 }),
  googleSiteVerification: z.string().default(''),
});

const CoauthorSchema = z.array(z.object({ name: z.string(), url: z.string() }));

/* ---------------------------------------------------------------- loader */

function readYaml(file: string): unknown {
  if (!existsSync(file)) return undefined;
  // CORE_SCHEMA: dates such as 2026-10-23 stay plain strings.
  return yaml.load(readFileSync(file, 'utf8'), { schema: yaml.CORE_SCHEMA });
}

function fail(name: string, error: z.ZodError): never {
  const lines = error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
  throw new Error(`\n[data] src/data/${name}.yaml is invalid:\n${lines}\n`);
}

function loadObject<T extends z.ZodTypeAny>(name: string, schema: T): z.infer<T> {
  const parsed = schema.safeParse(readYaml(join(DATA_DIR, `${name}.yaml`)));
  if (!parsed.success) fail(name, parsed.error);
  return parsed.data;
}

export type WithDraft<T> = T & { isDraft: boolean };

function loadList<T extends z.ZodTypeAny>(name: string, item: T): WithDraft<z.infer<T>>[] {
  const out: WithDraft<z.infer<T>>[] = [];
  const sources: [string, boolean][] = [[join(DATA_DIR, `${name}.yaml`), false]];
  if (INCLUDE_PRIVATE) sources.push([join(DATA_DIR, 'private', `${name}.yaml`), true]);

  for (const [file, fromPrivate] of sources) {
    const raw = readYaml(file) ?? [];
    const parsed = z.array(item).safeParse(raw);
    if (!parsed.success) fail(fromPrivate ? `private/${name}` : name, parsed.error);
    for (const entry of parsed.data) {
      const isPublic = entry.visibility === 'public' && !fromPrivate;
      if (!isPublic && !INCLUDE_PRIVATE) continue; // never in production
      out.push({ ...entry, isDraft: !isPublic });
    }
  }
  return out;
}

/* ------------------------------------------------------------- accessors */

const cache = new Map<string, unknown>();
function memo<T>(key: string, fn: () => T): T {
  if (import.meta.env.DEV) return fn(); // always re-read YAML while editing
  if (!cache.has(key)) cache.set(key, fn());
  return cache.get(key) as T;
}

export const getSite = () => memo('site', () => loadObject('site', SiteSchema));
export const getProfile = () => memo('profile', () => loadObject('profile', ProfileSchema));
export const getInterests = () => memo('interests', () => loadObject('interests', InterestsSchema));
export const getSkills = () => memo('skills', () => loadObject('skills', SkillsSchema));
export const getCoauthors = () =>
  memo('coauthors', () => loadObject('coauthors', CoauthorSchema.default([])));

export const getResearch = () =>
  memo('research', () => loadList('research', ResearchSchema).sort((a, b) => a.order - b.order));

/** Publications, newest first. Under-review items appear only if enabled in site.yaml (or in private preview). */
export const getPublications = () =>
  memo('publications', () =>
    loadList('publications', PublicationSchema)
      .filter((p) => p.status !== 'under_review' || getSite().showUnderReview || p.isDraft)
      .sort((a, b) => b.year - a.year || String(b.date ?? '').localeCompare(String(a.date ?? ''))),
  );

export const getConferences = () =>
  memo('conferences', () =>
    loadList('conferences', ConferenceSchema).sort((a, b) => b.date.localeCompare(a.date)),
  );
export type Conference = ReturnType<typeof getConferences>[number];

const NEWS_RANK: Record<string, number> = { published: 0, accepted: 1, award: 2, presentation: 3 };
export const getNews = () =>
  memo('news', () =>
    loadList('news', NewsSchema).sort(
      (a, b) => b.date.localeCompare(a.date) || (NEWS_RANK[a.type] ?? 9) - (NEWS_RANK[b.type] ?? 9),
    ),
  );

const byStartDesc = <T extends { start: string; end: string }>(a: T, b: T) =>
  (b.end || '9999').localeCompare(a.end || '9999') || b.start.localeCompare(a.start);

export const getEducation = () =>
  memo('education', () => loadList('education', EducationSchema).sort(byStartDesc));
export const getExperience = () =>
  memo('experience', () => loadList('experience', ExperienceSchema).sort(byStartDesc));

export type Research = ReturnType<typeof getResearch>[number];
export type Publication = ReturnType<typeof getPublications>[number];
export type News = ReturnType<typeof getNews>[number];

/** Flat lookup: interest id -> localized name. */
export function interestName(id: string): Localized {
  return getInterests().areas.find((a) => a.id === id)?.name ?? id;
}
