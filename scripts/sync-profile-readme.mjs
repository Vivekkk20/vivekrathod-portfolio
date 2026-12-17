import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';

export const PORTFOLIO_BASE_URL = 'https://vivekrathod-portfolio.vercel.app';
export const PROJECTS_START_MARKER = '<!-- AUTO:PROJECTS:START -->';
export const PROJECTS_END_MARKER = '<!-- AUTO:PROJECTS:END -->';
export const CERTS_START_MARKER = '<!-- AUTO:CERTIFICATIONS:START -->';
export const CERTS_END_MARKER = '<!-- AUTO:CERTIFICATIONS:END -->';

const DEFAULT_SOURCE_PATH = path.resolve(process.cwd(), 'src/data/portfolioData.ts');

/**
 * Transpiles a TypeScript portfolio data module to ESM in a temporary file and imports its exports.
 * Reuses src/data/portfolioData.ts directly with zero duplicated data files.
 */
export async function loadPortfolioSource(sourcePath = DEFAULT_SOURCE_PATH) {
  const absolutePath = path.resolve(sourcePath);
  const rawSource = await fs.readFile(absolutePath, 'utf8');

  const transpiled = ts.transpileModule(rawSource, {
    fileName: absolutePath,
    reportDiagnostics: true,
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      importsNotUsedAsValues: ts.ImportsNotUsedAsValues.Remove,
      isolatedModules: false,
    },
  });

  if (transpiled.diagnostics && transpiled.diagnostics.length > 0) {
    const errors = transpiled.diagnostics
      .filter((d) => d.category === ts.DiagnosticCategory.Error)
      .map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'));
    if (errors.length > 0) {
      throw new Error(`TypeScript syntax error in ${absolutePath}:\n${errors.join('\n')}`);
    }
  }

  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vr-portfolio-sync-'));
  const tmpModulePath = path.join(tmpDir, 'portfolioData.mjs');
  try {
    await fs.writeFile(tmpModulePath, transpiled.outputText, 'utf8');
    const mod = await import(`${pathToFileURL(tmpModulePath).href}?t=${Date.now()}-${Math.random()}`);
    return {
      projects: mod.PROJECTS_DATA,
      certifications: mod.CERTIFICATES_DATA,
    };
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

function assertNonEmptyString(value, fieldName, contextLabel) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`Invalid ${contextLabel}: "${fieldName}" must be a non-empty string.`);
  }
  return value.trim();
}

function assertValidOptionalHttpUrl(value, fieldName, contextLabel) {
  if (value === undefined || value === null || String(value).trim() === '') {
    return undefined;
  }
  let parsed;
  try {
    parsed = new URL(String(value).trim());
  } catch {
    throw new Error(`Invalid ${contextLabel}: "${fieldName}" is not a valid URL (${value}).`);
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error(`Invalid ${contextLabel}: "${fieldName}" must use http(s) (${value}).`);
  }
  return parsed.toString();
}

/**
 * Validates extracted portfolio projects and certifications cleanly before generating README output.
 */
export function validatePortfolioData(data) {
  if (!data || !Array.isArray(data.projects) || data.projects.length === 0) {
    throw new Error('Invalid source data: PROJECTS_DATA must be a non-empty array.');
  }
  if (!Array.isArray(data.certifications) || data.certifications.length === 0) {
    throw new Error('Invalid source data: CERTIFICATES_DATA must be a non-empty array.');
  }

  const seenProjectIds = new Set();
  const seenProjectSlugs = new Set();
  const projects = data.projects.map((item, idx) => {
    const label = `PROJECTS_DATA[${idx}]`;
    const id = assertNonEmptyString(item?.id, 'id', label);
    const slug = assertNonEmptyString(item?.slug, 'slug', label);
    if (seenProjectIds.has(id)) {
      throw new Error(`Duplicate project id detected: "${id}".`);
    }
    if (seenProjectSlugs.has(slug)) {
      throw new Error(`Duplicate project slug detected: "${slug}".`);
    }
    seenProjectIds.add(id);
    seenProjectSlugs.add(slug);

    const title = assertNonEmptyString(item?.title, 'title', `${label} (${id})`);
    const shortDescription = assertNonEmptyString(
      item?.shortDescription,
      'shortDescription',
      `${label} (${id})`
    );
    const githubUrl = assertValidOptionalHttpUrl(item?.githubUrl, 'githubUrl', `${label} (${id})`);
    const liveDemoUrl = assertValidOptionalHttpUrl(
      item?.liveDemoUrl,
      'liveDemoUrl',
      `${label} (${id})`
    );

    return {
      id,
      slug,
      title,
      shortDescription,
      technologies: Array.isArray(item?.technologies)
        ? item.technologies.filter((t) => typeof t === 'string' && t.trim()).map((t) => t.trim())
        : [],
      status: typeof item?.status === 'string' ? item.status.trim() : 'Completed',
      githubUrl,
      liveDemoUrl,
    };
  });

  const seenCertIds = new Set();
  const certifications = data.certifications.map((item, idx) => {
    const label = `CERTIFICATES_DATA[${idx}]`;
    const id = assertNonEmptyString(item?.id, 'id', label);
    if (seenCertIds.has(id)) {
      throw new Error(`Duplicate certificate id detected: "${id}".`);
    }
    seenCertIds.add(id);

    const title = assertNonEmptyString(item?.title, 'title', `${label} (${id})`);
    const issuer = assertNonEmptyString(item?.issuer, 'issuer', `${label} (${id})`);
    const category = assertNonEmptyString(item?.category, 'category', `${label} (${id})`);
    const issueDate = assertNonEmptyString(item?.issueDate, 'issueDate', `${label} (${id})`);
    const verificationUrl = assertValidOptionalHttpUrl(
      item?.verificationUrl,
      'verificationUrl',
      `${label} (${id})`
    );

    return {
      id,
      title,
      issuer,
      category,
      issueDate,
      verificationUrl,
      featured: Boolean(item?.featured),
    };
  });

  return { projects, certifications };
}

function escapeMarkdownText(value) {
  return String(value).replace(/\r?\n+/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Renders deterministic Markdown for the managed PROJECTS section using portfolio source data.
 */
export function renderProjectsSection(projects, baseUrl = PORTFOLIO_BASE_URL) {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const lines = [
    `**Portfolio Projects (${projects.length} Total)** · [View Full Gallery](${cleanBase}/projects)`,
    '',
  ];

  for (const project of projects) {
    const caseStudyUrl = `${cleanBase}/projects/${encodeURIComponent(project.slug)}`;
    const primaryUrl = project.githubUrl || caseStudyUrl;
    const links = [`[Portfolio](${caseStudyUrl})`];
    if (project.liveDemoUrl) {
      links.push(`[Live Demo](${project.liveDemoUrl})`);
    }
    const statusSuffix = project.status === 'In Development' ? ' _(In Development)_' : '';
    lines.push(
      `- **[${escapeMarkdownText(project.title)}](${primaryUrl})** (${links.join(' · ')}) — ${escapeMarkdownText(project.shortDescription)}${statusSuffix}`
    );
  }

  return lines.join('\n');
}

/**
 * Renders deterministic Markdown for the managed CERTIFICATIONS section using portfolio source data.
 */
export function renderCertificationsSection(certifications, baseUrl = PORTFOLIO_BASE_URL) {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const categoryCounts = new Map();
  for (const cert of certifications) {
    categoryCounts.set(cert.category, (categoryCounts.get(cert.category) || 0) + 1);
  }

  const categorySummary = [...categoryCounts.entries()]
    .map(([category, count]) => `${escapeMarkdownText(category)}: ${count}`)
    .join(' · ');

  const lines = [
    `View complete credentials: **[Certifications & Training (${certifications.length})](${cleanBase}/certifications)** · **[Education & Roadmap](${cleanBase}/education)**`,
    '',
    '<details>',
    `<summary>All Verified Credentials (${certifications.length}) — ${categorySummary}</summary>`,
    '',
  ];

  for (const cert of certifications) {
    const meta = [escapeMarkdownText(cert.issuer), escapeMarkdownText(cert.issueDate)].join(' · ');
    const verifyLink = cert.verificationUrl ? ` · [Verify](${cert.verificationUrl})` : '';
    lines.push(`- **${escapeMarkdownText(cert.title)}** — ${meta}${verifyLink}`);
  }

  lines.push('', '</details>');
  return lines.join('\n');
}

function replaceManagedSection(content, startMarker, endMarker, innerMarkdown, eol) {
  const startIndex = content.indexOf(startMarker);
  const endIndex = content.indexOf(endMarker);

  if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
    throw new Error(
      `Target README is missing valid managed markers: "${startMarker}" ... "${endMarker}".`
    );
  }
  if (content.indexOf(startMarker, startIndex + startMarker.length) !== -1) {
    throw new Error(`Duplicate start marker found in target README: "${startMarker}".`);
  }
  if (content.indexOf(endMarker, endIndex + endMarker.length) !== -1) {
    throw new Error(`Duplicate end marker found in target README: "${endMarker}".`);
  }

  const before = content.slice(0, startIndex + startMarker.length);
  const after = content.slice(endIndex);
  const normalizedInner = innerMarkdown.replace(/\r?\n/g, eol);

  return `${before}${eol}${normalizedInner}${eol}${after}`;
}

function extractUnmanagedSegments(content) {
  const pStart = content.indexOf(PROJECTS_START_MARKER);
  const pEnd = content.indexOf(PROJECTS_END_MARKER);
  const cStart = content.indexOf(CERTS_START_MARKER);
  const cEnd = content.indexOf(CERTS_END_MARKER);

  if (pStart === -1 || pEnd === -1 || cStart === -1 || cEnd === -1) {
    return null;
  }

  const ranges = [
    { start: pStart + PROJECTS_START_MARKER.length, end: pEnd },
    { start: cStart + CERTS_START_MARKER.length, end: cEnd },
  ].sort((a, b) => a.start - b.start);

  return [
    content.slice(0, ranges[0].start),
    content.slice(ranges[0].end, ranges[1].start),
    content.slice(ranges[1].end),
  ];
}

/**
 * Generates updated README content while enforcing byte-for-byte preservation outside managed markers.
 */
export function buildSyncedReadme(currentReadme, validatedData, baseUrl = PORTFOLIO_BASE_URL) {
  const eol = currentReadme.includes('\r\n') ? '\r\n' : '\n';
  const projectsBlock = renderProjectsSection(validatedData.projects, baseUrl);
  const certsBlock = renderCertificationsSection(validatedData.certifications, baseUrl);

  let nextReadme = replaceManagedSection(
    currentReadme,
    PROJECTS_START_MARKER,
    PROJECTS_END_MARKER,
    projectsBlock,
    eol
  );
  nextReadme = replaceManagedSection(
    nextReadme,
    CERTS_START_MARKER,
    CERTS_END_MARKER,
    certsBlock,
    eol
  );

  // Strict Personal Identity Protection: assert all non-managed text remained identical
  const prevStatic = extractUnmanagedSegments(currentReadme);
  const nextStatic = extractUnmanagedSegments(nextReadme);
  if (
    !prevStatic ||
    !nextStatic ||
    prevStatic.length !== nextStatic.length ||
    prevStatic.some((seg, i) => seg !== nextStatic[i])
  ) {
    throw new Error('Safety abort: unmanaged README content would have changed.');
  }

  return nextReadme;
}

/**
 * Verifies that a target GitHub push token env var is present when running in authenticated CI mode.
 */
export function assertSyncTokenAvailable(env = process.env, tokenVarName = 'PROFILE_README_SYNC_TOKEN') {
  const token = env[tokenVarName];
  if (typeof token !== 'string' || token.trim().length === 0) {
    throw new Error(
      `Authentication error: missing required "${tokenVarName}" secret/environment variable for pushing to Vivekkk20/Vivekkk20.`
    );
  }
  return true;
}

/**
 * Synchronizes portfolio projects & certifications into a target README.md file.
 */
export async function syncProfileReadme({
  sourcePath = DEFAULT_SOURCE_PATH,
  targetPath,
  baseUrl = PORTFOLIO_BASE_URL,
  dryRun = false,
} = {}) {
  if (!targetPath) {
    throw new Error('Missing required "--target <path-to-README.md>" argument.');
  }

  const resolvedTarget = path.resolve(targetPath);
  const rawData = await loadPortfolioSource(sourcePath);
  const validated = validatePortfolioData(rawData);
  const currentReadme = await fs.readFile(resolvedTarget, 'utf8');
  const nextReadme = buildSyncedReadme(currentReadme, validated, baseUrl);
  const changed = nextReadme !== currentReadme;

  if (changed && !dryRun) {
    await fs.writeFile(resolvedTarget, nextReadme, 'utf8');
  }

  return {
    changed,
    dryRun,
    targetPath: resolvedTarget,
    projectCount: validated.projects.length,
    certificationCount: validated.certifications.length,
    projectIds: validated.projects.map((p) => p.id),
    certificationIds: validated.certifications.map((c) => c.id),
  };
}

function parseCliArgs(argv) {
  const args = {
    sourcePath: DEFAULT_SOURCE_PATH,
    targetPath: '',
    baseUrl: PORTFOLIO_BASE_URL,
    dryRun: false,
    json: false,
    requireAuthEnv: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--source' && argv[i + 1]) {
      args.sourcePath = argv[++i];
    } else if (token === '--target' && argv[i + 1]) {
      args.targetPath = argv[++i];
    } else if (token === '--portfolio-base-url' && argv[i + 1]) {
      args.baseUrl = argv[++i];
    } else if (token === '--dry-run' || token === '--check') {
      args.dryRun = true;
    } else if (token === '--json') {
      args.json = true;
    } else if (token === '--require-auth-env') {
      args.requireAuthEnv = true;
    } else if (token === '--help' || token === '-h') {
      console.log(
        'Usage: node scripts/sync-profile-readme.mjs --target <README.md> [--source <portfolioData.ts>] [--dry-run] [--json] [--require-auth-env]'
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown CLI argument: ${token}`);
    }
  }

  return args;
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));

if (isEntrypoint) {
  try {
    const opts = parseCliArgs(process.argv.slice(2));
    if (opts.requireAuthEnv) {
      assertSyncTokenAvailable(process.env);
    }
    const result = await syncProfileReadme(opts);
    if (opts.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(
        `[readme-sync] projects=${result.projectCount} certifications=${result.certificationCount} changed=${result.changed} dryRun=${result.dryRun}`
      );
    }
  } catch (err) {
    console.error(`[readme-sync] ERROR: ${err.message}`);
    process.exitCode = 1;
  }
}
