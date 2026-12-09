import { marked } from 'marked';
import { getCoauthors, getProfile, type Publication } from './data';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const normalizeName = (s: string) => s.toLowerCase().replace(/[^a-z가-힣]/g, '');

/** Is this author string one of my own name spellings? */
export function isMe(name: string): boolean {
  const n = normalizeName(name.replace(/[*†‡#]+$/, ''));
  const p = getProfile();
  return [p.name.en, p.name.ko, ...p.authorAliases].some((a) => normalizeName(a) === n);
}

/**
 * Render an author list to HTML.
 *  - trailing "*" = equal contribution, "†" = corresponding author
 *  - my name -> <strong class="me">
 *  - names listed in coauthors.yaml -> link to their homepage
 */
export function authorsHtml(authors: string[]): string {
  const coauthors = getCoauthors();
  return authors
    .map((raw) => {
      const m = raw.trim().match(/^(.*?)([*†‡#]*)$/)!;
      const name = m[1].trim();
      const marks = m[2] ? `<sup>${esc(m[2])}</sup>` : '';
      if (isMe(name)) return `<strong class="me">${esc(name)}</strong>${marks}`;
      const link = coauthors.find((c) => normalizeName(c.name) === normalizeName(name));
      if (link?.url)
        return `<a href="${esc(link.url)}" rel="noopener" target="_blank">${esc(name)}</a>${marks}`;
      return `${esc(name)}${marks}`;
    })
    .join(', ');
}

export const authorsPlain = (authors: string[]) =>
  authors.map((a) => a.replace(/[*†‡#]+$/, '').trim());

export const doiUrl = (doi: string) =>
  !doi ? '' : /^https?:/.test(doi) ? doi : `https://doi.org/${doi.replace(/^doi:\s*/i, '')}`;

/** Use the BibTeX from the data file if given, otherwise build a reasonable one. */
export function bibtexFor(p: Publication): string {
  if (p.bibtex) return p.bibtex.trim();
  const first = authorsPlain(p.authors)[0] ?? 'anon';
  const last = first.split(/\s+/).pop()!.toLowerCase().replace(/[^a-z]/g, '') || 'anon';
  const word = p.title.toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/).find((w) => w.length > 3) ?? '';
  const key = `${last}${p.year}${word}`;
  const kind = p.type === 'journal' ? 'article' : p.type === 'conference' ? 'inproceedings' : 'misc';
  const venueField = p.type === 'journal' ? 'journal' : p.type === 'conference' ? 'booktitle' : 'howpublished';
  const fields: [string, string | undefined][] = [
    ['title', `{${p.title}}`],
    ['author', authorsPlain(p.authors).join(' and ')],
    [venueField, p.venue],
    ['year', String(p.year)],
    ['volume', p.volume],
    ['pages', p.pages],
    ['doi', p.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, '')],
  ];
  const body = fields
    .filter(([, v]) => v)
    .map(([k, v]) => `  ${k} = {${v}}`)
    .join(',\n');
  return `@${kind}{${key},\n${body}\n}`;
}

export const md = (s: string) => marked.parse(s ?? '', { async: false }) as string;
export const mdInline = (s: string) => marked.parseInline(s ?? '', { async: false }) as string;
