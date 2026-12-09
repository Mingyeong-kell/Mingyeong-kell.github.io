import { getProfile, type Publication } from './data';
import { authorsPlain, doiUrl } from './format';

export function personLd(siteUrl: string) {
  const p = getProfile();
  const sameAs = [p.links.googleScholar, p.links.github, p.links.orcid, p.links.linkedin].filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: p.name.en,
    alternateName: [p.name.ko, ...p.authorAliases].filter((n, i, a) => n && n !== p.name.en && a.indexOf(n) === i),
    url: siteUrl,
    jobTitle: typeof p.position === 'string' ? p.position : p.position.en,
    affiliation: {
      '@type': 'CollegeOrUniversity',
      name: typeof p.university === 'string' ? p.university : p.university.en,
      department: { '@type': 'Organization', name: typeof p.department === 'string' ? p.department : p.department.en },
    },
    memberOf: { '@type': 'Organization', name: p.lab.name, ...(p.lab.url ? { url: p.lab.url } : {}) },
    knowsAbout: [
      'Medical Artificial Intelligence', 'Biomedical Data Science', 'Bioinformatics', 'Statistical Genetics',
      'Computational Phenotyping', 'Multi-omics Data Integration', 'Multimodal Machine Learning',
      'Precision Medicine', 'Digital Healthcare',
    ],
    ...(p.links.email ? { email: `mailto:${p.links.email}` } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function articleLd(pub: Publication) {
  const doi = doiUrl(pub.doi);
  return {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: pub.title.slice(0, 110),
    name: pub.title,
    author: authorsPlain(pub.authors).map((name) => ({ '@type': 'Person', name })),
    datePublished: pub.date || String(pub.year),
    ...(pub.venue ? { isPartOf: { '@type': pub.type === 'journal' ? 'Periodical' : 'CreativeWork', name: pub.venue } } : {}),
    ...(pub.abstract ? { abstract: pub.abstract } : {}),
    ...(doi ? { url: doi, sameAs: doi, identifier: { '@type': 'PropertyValue', propertyID: 'DOI', value: pub.doi } } : {}),
  };
}
