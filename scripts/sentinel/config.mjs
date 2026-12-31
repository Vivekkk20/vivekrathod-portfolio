export const SITE_URL = 'https://vivekrathod-portfolio.vercel.app';
export const REPO_OWNER = 'Vivekkk20';
export const PORTFOLIO_REPO = 'vivekrathod-portfolio';
export const PROFILE_REPO = 'Vivekkk20';
export const INDEXNOW_KEY = 'bbd2e5675508f573b4fdc43046c5f2b2';

export const EXPECTED_CANONICAL_ROUTES = [
  '/',
  '/about',
  '/expertise',
  '/experience',
  '/education',
  '/projects',
  '/projects/stegovault',
  '/projects/securevault',
  '/projects/file-integrity-checker',
  '/projects/netguard-vulnerability-scanner',
  '/projects/smartpark-management-dashboard',
  '/projects/ai-cybersecurity-learning-ctf-platform',
  '/projects/windows-login-log-analyzer',
  '/certifications',
  '/contact',
];

export const PRIORITY_INSPECTION_URLS = [
  `${SITE_URL}/`,
  `${SITE_URL}/about`,
  `${SITE_URL}/education`,
  `${SITE_URL}/experience`,
  `${SITE_URL}/expertise`,
];

export const KEY_ASSETS = [
  '/robots.txt',
  '/sitemap.xml',
  '/llms.txt',
  '/favicon.svg',
  '/favicon.ico',
  '/og-image.png',
  '/images/vivek-portrait.jpg',
  '/images/vivek-portrait.webp',
  '/images/vivek-portrait-480.webp',
  '/images/certs/cert-csf.jpg',
  '/resume.pdf',
  `/${INDEXNOW_KEY}.txt`,
];

export const VERIFIED_SAME_AS = [
  'https://github.com/Vivekkk20',
  'https://www.linkedin.com/in/vivek-rathod-06871335a',
  'https://tryhackme.com/p/vivekkk20',
];

export const EXPECTED_GSC_META = 'FJ6pZ9igSKewwFwj0HmefOuwUtQXh1WfWk5aHi3gLdA';
export const EXPECTED_BING_META = '7BE2A7E1C891560608E9ECE75AB2650E';

export const SIMULATED_CRAWLERS = [
  { name: 'Googlebot', ua: 'Googlebot/2.1 (+http://www.google.com/bot.html)' },
  { name: 'Bingbot', ua: 'Bingbot/2.0 (+http://www.bing.com/bingbot.htm)' },
  { name: 'OAI-SearchBot', ua: 'OAI-SearchBot/1.0 (+https://openai.com/searchbot)' },
  { name: 'ChatGPT-User', ua: 'ChatGPT-User/1.0 (+https://openai.com/bot)' },
  { name: 'PerplexityBot', ua: 'PerplexityBot/1.0' },
];

export const ANTI_BOT_SKIP_HOSTS = [
  'linkedin.com',
  'www.linkedin.com',
  'in.linkedin.com',
  'tryhackme.com',
];

export const ALERT_LABELS = ['seo-sentinel', 'seo-sentinel-alert'];
export const DEFAULT_TIMEOUT_MS = 12000;
export const DEFAULT_RETRIES = 2;
export const RETENTION_DAYS = 90;
