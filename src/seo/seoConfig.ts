import { PERSONAL_INFO, PROJECTS_DATA, INTERNSHIP_DATA, CERTIFICATES_DATA } from '../data/portfolioData';

export const SITE_URL = 'https://vivekrathod-portfolio.vercel.app';
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;
export const PORTRAIT_IMAGE_URL = `${SITE_URL}/images/vivek-portrait.jpg`;

export interface RouteSeoMeta {
  path: string;
  title: string;
  description: string;
  keywords: string;
  canonicalUrl: string;
  robots: string;
  ogType: 'website' | 'profile' | 'article';
  breadcrumbs: Array<{ name: string; path: string }>;
  noindex?: boolean;
}

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const BASE_PERSON_SCHEMA = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: PERSONAL_INFO.name,
  givenName: 'Vivek',
  familyName: 'Rathod',
  alternateName: ['vivekkk20', 'Vivekkk20', 'Vivek Rathod Cybersecurity'],
  url: `${SITE_URL}/`,
  mainEntityOfPage: { '@id': `${SITE_URL}/#profilepage` },
  image: {
    '@type': 'ImageObject',
    url: PORTRAIT_IMAGE_URL,
    width: 800,
    height: 800,
    caption: `${PERSONAL_INFO.name} — ${PERSONAL_INFO.title}`,
  },
  jobTitle: PERSONAL_INFO.headline,
  description:
    `${PERSONAL_INFO.name} is a ${PERSONAL_INFO.headline} pursuing a ${PERSONAL_INFO.degree} at ${PERSONAL_INFO.college} (${PERSONAL_INFO.university}) in ${PERSONAL_INFO.location}, with internship experience at ${INTERNSHIP_DATA.company} and focus areas in Cybersecurity, Digital Forensics, SOC Operations, and System Administration.`,
  email: `mailto:${PERSONAL_INFO.email}`,
  nationality: {
    '@type': 'Country',
    name: 'India',
  },
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Nashik',
    addressRegion: 'Maharashtra',
    addressCountry: 'IN',
  },
  homeLocation: {
    '@type': 'Place',
    name: PERSONAL_INFO.location,
  },
  affiliation: [
    {
      '@type': 'CollegeOrUniversity',
      name: PERSONAL_INFO.university,
    },
    {
      '@type': 'CollegeOrUniversity',
      name: PERSONAL_INFO.college,
    },
  ],
  worksFor: {
    '@type': 'Organization',
    name: INTERNSHIP_DATA.company,
  },
  knowsAbout: [
    'Cybersecurity',
    'Digital Forensics',
    'SOC Operations',
    'System Administration',
    'IT Operations',
    'Offensive Security',
    'Vulnerability Assessment and Penetration Testing',
    'Network Security',
    'Linux Administration',
    'Python Security Scripting',
    'Cryptography and Steganography',
  ],
  sameAs: [
    PERSONAL_INFO.githubUrl,
    PERSONAL_INFO.linkedinUrl,
    PERSONAL_INFO.tryhackmeUrl,
  ],
};

const BASE_WEBSITE_SCHEMA = {
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  name: PERSONAL_INFO.name,
  alternateName: `${PERSONAL_INFO.name} Portfolio`,
  url: `${SITE_URL}/`,
  inLanguage: 'en-IN',
  publisher: {
    '@id': PERSON_ID,
  },
};

export const STATIC_ROUTES_META: Record<string, RouteSeoMeta> = {
  '/': {
    path: '/',
    title: 'Vivek Rathod — Cybersecurity Student | Offensive Security & SOC',
    description:
      `Official portfolio of Vivek Rathod — Cybersecurity & IT Operations Professional pursuing B.Sc. (Cyber and Digital Science) at K. K. Wagh College, Nashik (SPPU), with experience at Bits and Bytes Services.`,
    keywords:
      'Vivek Rathod, Vivek Rathod Nashik, Vivek Rathod SPPU, Vivek Rathod K. K. Wagh, Vivek Rathod cybersecurity, Cybersecurity and IT Operations, Digital Forensics, SOC Operations, System Administration',
    canonicalUrl: `${SITE_URL}/`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    ogType: 'profile',
    breadcrumbs: [{ name: 'Home', path: '/' }],
  },
  '/about': {
    path: '/about',
    title: 'Vivek Rathod — About | Cybersecurity Student & Lab Practitioner',
    description:
      'About Vivek Rathod: Cybersecurity & IT Operations Professional pursuing B.Sc. (Cyber and Digital Science) at K. K. Wagh College, Nashik (SPPU), with experience at Bits and Bytes Services.',
    keywords:
      'About Vivek Rathod, vivekkk20, Vivek Rathod TryHackMe, Vivek Rathod Hack The Box, Vivek Rathod Nashik, Vivek Rathod K. K. Wagh, Bits and Bytes Services',
    canonicalUrl: `${SITE_URL}/about`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    ogType: 'profile',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
    ],
  },
  '/expertise': {
    path: '/expertise',
    title: 'Vivek Rathod — Technical Expertise | Offensive & Defensive Skills',
    description:
      'Technical expertise of Vivek Rathod across offensive security, networking, Linux administration, Python scripting, and defensive SOC monitoring.',
    keywords:
      'Vivek Rathod skills, offensive security tools, SOC operations, Nmap, Burp Suite, Wireshark, Linux administration',
    canonicalUrl: `${SITE_URL}/expertise`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    ogType: 'website',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Expertise', path: '/expertise' },
    ],
  },
  '/experience': {
    path: '/experience',
    title: 'Vivek Rathod — Experience | Cybersecurity Intern',
    description:
      'Cybersecurity Internship experience of Vivek Rathod at Bits and Bytes Services covering systems security, network traffic analysis, and defensive monitoring.',
    keywords:
      'Vivek Rathod experience, Vivek Rathod cybersecurity intern, Bits and Bytes Services',
    canonicalUrl: `${SITE_URL}/experience`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    ogType: 'website',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Experience', path: '/experience' },
    ],
  },
  '/education': {
    path: '/education',
    title: 'Vivek Rathod — Education | B.Sc. (Cyber and Digital Science), SPPU',
    description:
      'Academic background of Vivek Rathod pursuing B.Sc. (Cyber and Digital Science) (2025–2028) at K. K. Wagh College, SPPU, Nashik.',
    keywords:
      'Vivek Rathod education, Vivek Rathod K. K. Wagh, Vivek Rathod SPPU, B.Sc. Cyber and Digital Science, B.Sc. Cyber Digital Science',
    canonicalUrl: `${SITE_URL}/education`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    ogType: 'website',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Education', path: '/education' },
    ],
  },
  '/projects': {
    path: '/projects',
    title: 'Vivek Rathod — Projects | Security Tools & Software Engineering',
    description:
      'Cybersecurity and software projects by Vivek Rathod: StegoVault, SecureVault, File Integrity Checker, NetGuard Scanner, SmartPark 3D, and CYBERSEC AI.',
    keywords:
      'Vivek Rathod projects, StegoVault, SecureVault, NetGuard Scanner, File Integrity Checker, SmartPark, CYBERSEC AI',
    canonicalUrl: `${SITE_URL}/projects`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    ogType: 'website',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Projects', path: '/projects' },
    ],
  },
  '/certifications': {
    path: '/certifications',
    title: `Vivek Rathod — Certifications (${CERTIFICATES_DATA.length}) | Credentials`,
    description:
      `Explore ${CERTIFICATES_DATA.length} verified cybersecurity certificates by Vivek Rathod from Deloitte, Mastercard, Tata, Cisco, CyberWarfare Labs, and TryHackMe.`,
    keywords:
      'Vivek Rathod certifications, Vivek Rathod certificates, CyberWarfare Labs, Deloitte cyber simulation, TryHackMe Vivek Rathod',
    canonicalUrl: `${SITE_URL}/certifications`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    ogType: 'website',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Certifications', path: '/certifications' },
    ],
  },
  '/contact': {
    path: '/contact',
    title: 'Vivek Rathod — Contact | Get In Touch',
    description:
      'Contact Vivek Rathod for cybersecurity internships, SOC analyst and junior penetration testing opportunities, or technical collaboration.',
    keywords:
      'Contact Vivek Rathod, vr6011171@gmail.com, Vivek Rathod GitHub, Vivek Rathod LinkedIn',
    canonicalUrl: `${SITE_URL}/contact`,
    robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    ogType: 'website',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Contact', path: '/contact' },
    ],
  },
};

export const NOT_FOUND_META: RouteSeoMeta = {
  path: '/404',
  title: 'Page Not Found — Vivek Rathod',
  description: 'The requested page could not be found on Vivek Rathod’s portfolio.',
  keywords: 'Vivek Rathod',
  canonicalUrl: `${SITE_URL}/`,
  robots: 'noindex, nofollow',
  ogType: 'website',
  breadcrumbs: [{ name: 'Home', path: '/' }],
  noindex: true,
};

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  const cleaned = pathname.replace(/\/+$/, '');
  if (cleaned === '/certifications/all') return '/certifications';
  return cleaned || '/';
}

export function getRouteSeoMeta(pathname: string): RouteSeoMeta {
  const path = normalizePathname(pathname);
  if (STATIC_ROUTES_META[path]) {
    return STATIC_ROUTES_META[path];
  }

  if (path.startsWith('/projects/')) {
    const slug = path.slice('/projects/'.length);
    const project = PROJECTS_DATA.find((p) => p.slug === slug);
    if (project) {
      const compactTitle =
        project.title.length > 36
          ? `Vivek Rathod — ${project.officialName || project.title} | Case Study`
          : `Vivek Rathod — ${project.title} | Project Case Study`;
      const rawDesc = `${project.shortDescription} Built by Vivek Rathod (${project.technologies.slice(0, 3).join(', ')}).`;
      const compactDesc =
        rawDesc.length > 160 ? `${rawDesc.slice(0, 157).trimEnd()}...` : rawDesc;
      return {
        path,
        title: compactTitle,
        description: compactDesc,
        keywords: `${project.title}, Vivek Rathod, ${project.technologies.join(', ')}`,
        canonicalUrl: `${SITE_URL}/projects/${project.slug}`,
        robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
        ogType: 'article',
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: 'Projects', path: '/projects' },
          { name: project.title, path: `/projects/${project.slug}` },
        ],
      };
    }
  }

  return NOT_FOUND_META;
}

export function getStructuredDataForRoute(pathname: string): Record<string, unknown> {
  const meta = getRouteSeoMeta(pathname);
  const path = normalizePathname(pathname);

  const breadcrumbList = {
    '@type': 'BreadcrumbList',
    itemListElement: meta.breadcrumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${crumb.path}`,
    })),
  };

  if (meta.noindex) {
    return {
      '@context': 'https://schema.org',
      '@graph': [BASE_WEBSITE_SCHEMA, BASE_PERSON_SCHEMA],
    };
  }

  const graph: Array<Record<string, unknown>> = [BASE_WEBSITE_SCHEMA, BASE_PERSON_SCHEMA];

  if (path === '/') {
    graph.push({
      '@type': 'ProfilePage',
      '@id': `${SITE_URL}/#profilepage`,
      url: `${SITE_URL}/`,
      name: meta.title,
      description: meta.description,
      inLanguage: 'en-IN',
      dateModified: '2026-12-17T21:15:00+05:30',
      isPartOf: { '@id': WEBSITE_ID },
      mainEntity: { '@id': PERSON_ID },
    });

    graph.push({
      '@type': 'ItemList',
      name: 'Cybersecurity & Software Projects by Vivek Rathod',
      itemListOrder: 'https://schema.org/ItemListOrderAscending',
      numberOfItems: PROJECTS_DATA.length,
      itemListElement: PROJECTS_DATA.map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: p.title,
        url: `${SITE_URL}/projects/${p.slug}`,
      })),
    });
  } else if (path === '/about') {
    graph.push({
      '@type': 'ProfilePage',
      '@id': `${SITE_URL}/about#profilepage`,
      url: meta.canonicalUrl,
      name: meta.title,
      description: meta.description,
      inLanguage: 'en-IN',
      dateModified: '2026-12-17T21:15:00+05:30',
      isPartOf: { '@id': WEBSITE_ID },
      mainEntity: { '@id': PERSON_ID },
    });
    graph.push(breadcrumbList);
  } else if (path.startsWith('/projects/')) {
    const slug = path.slice('/projects/'.length);
    const project = PROJECTS_DATA.find((p) => p.slug === slug);
    graph.push({
      '@type': 'WebPage',
      url: meta.canonicalUrl,
      name: meta.title,
      description: meta.description,
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': PERSON_ID },
    });
    if (project) {
      graph.push({
        '@type': 'SoftwareApplication',
        name: project.title,
        description: project.shortDescription,
        applicationCategory: 'SecurityApplication',
        operatingSystem: 'Cross-platform',
        url: meta.canonicalUrl,
        ...(project.githubUrl ? { codeRepository: project.githubUrl } : {}),
        author: { '@id': PERSON_ID },
        programmingLanguage: project.technologies.slice(0, 6),
      });
    }
    graph.push(breadcrumbList);
  } else {
    const pageType =
      path === '/projects' || path === '/certifications'
        ? 'CollectionPage'
        : path === '/contact'
          ? 'ContactPage'
          : 'WebPage';
    graph.push({
      '@type': pageType,
      url: meta.canonicalUrl,
      name: meta.title,
      description: meta.description,
      inLanguage: 'en-IN',
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': PERSON_ID },
    });
    graph.push(breadcrumbList);
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export const PRERENDER_ROUTES: string[] = [
  '/',
  '/about',
  '/expertise',
  '/experience',
  '/education',
  '/projects',
  ...PROJECTS_DATA.map((p) => `/projects/${p.slug}`),
  '/certifications',
  '/contact',
];
