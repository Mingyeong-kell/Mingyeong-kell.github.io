// Checks the YAML data files before every build (`npm run build`, `npm run validate`).
// Errors stop the build; warnings are printed but do not.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as yaml from 'js-yaml';

const DATA = 'src/data';
const errors = [];
const warnings = [];
const load = (f) => (existsSync(f) ? yaml.load(readFileSync(f, 'utf8'), { schema: yaml.CORE_SCHEMA }) : undefined);

const site = load(join(DATA, 'site.yaml'));
const profile = load(join(DATA, 'profile.yaml'));
const interests = load(join(DATA, 'interests.yaml'));
const research = load(join(DATA, 'research.yaml')) ?? [];
const areaIds = new Set(interests.areas.map((a) => a.id));
const projectIds = new Set(research.map((r) => r.id));

const LISTS = ['research', 'publications', 'conferences', 'news', 'education', 'experience'];

// Walk every string in an object (for TODO and file checks).
function* strings(obj, path = '') {
  if (typeof obj === 'string') yield [path, obj];
  else if (Array.isArray(obj)) for (const [i, v] of obj.entries()) yield* strings(v, `${path}[${i}]`);
  else if (obj && typeof obj === 'object') for (const [k, v] of Object.entries(obj)) yield* strings(v, path ? `${path}.${k}` : k);
}
const FILE_KEYS = /(^|\.)(photo|cvPdf|src|pdf|poster|slides|logo|figure)$/;
function checkFiles(obj, where) {
  for (const [path, value] of strings(obj)) {
    if (FILE_KEYS.test(path) && value.startsWith('/') && !existsSync(join('public', value))) {
      errors.push(`${where}: ${path} points to "${value}", but public${value} does not exist.`);
    }
    if (/\bTODO\b/.test(value)) warnings.push(`${where}: ${path} still contains "TODO" and will be visible on the site.`);
  }
}

checkFiles(profile, 'profile.yaml');
checkFiles(site, 'site.yaml');

for (const name of LISTS) {
  const file = join(DATA, `${name}.yaml`);
  const items = load(file) ?? [];
  if (!Array.isArray(items)) { errors.push(`${name}.yaml must be a list (use [] when empty).`); continue; }
  const seen = new Set();
  for (const [i, item] of items.entries()) {
    const where = `${name}.yaml #${i + 1}${item?.id ? ` (${item.id})` : ''}`;
    if (!item?.id) errors.push(`${where}: missing "id".`);
    else if (seen.has(item.id)) errors.push(`${where}: duplicate id "${item.id}".`);
    seen.add(item?.id);
    const vis = item?.visibility ?? 'public';
    if (vis !== 'public') {
      errors.push(`${where}: visibility is "${vis}". Non-public entries must live in src/data/private/${name}.yaml so they never reach GitHub.`);
      continue;
    }
    if (name === 'publications' && item.status === 'under_review' && !site.showUnderReview) {
      warnings.push(`${where}: status "under_review" — hidden because showUnderReview is false. Consider keeping it in src/data/private/.`);
    }
    if (item.presenter) {
      const clean = (a) => a.replace(/[*†‡#]+$/, '').trim();
      if (!(item.authors ?? []).map(clean).includes(item.presenter.trim())) errors.push(`${where}: presenter "${item.presenter}" is not in the author list.`);
    }
    for (const p of item.projects ?? []) if (!projectIds.has(p)) errors.push(`${where}: unknown project "${p}" (see research.yaml ids).`);
    for (const a of item.areas ?? []) if (!areaIds.has(a)) errors.push(`${where}: unknown research area "${a}" (see interests.yaml ids).`);
    checkFiles(item, where);
  }
}

if (/example\.github\.io/.test(site.url)) warnings.push('site.yaml: `url` is still the placeholder — set your real address before deploying (affects sitemap, canonical and social links).');

for (const w of warnings) console.warn(`⚠  ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`✗  ${e}`);
  console.error(`\nData validation failed with ${errors.length} error(s).`);
  process.exit(1);
}
console.log(`✓ Data files valid${warnings.length ? ` (${warnings.length} warning(s))` : ''}.`);
