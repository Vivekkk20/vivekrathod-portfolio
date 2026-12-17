import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import {
  PROJECTS_START_MARKER,
  PROJECTS_END_MARKER,
  CERTS_START_MARKER,
  CERTS_END_MARKER,
  assertSyncTokenAvailable,
  syncProfileReadme,
} from './sync-profile-readme.mjs';

const execFileAsync = promisify(execFile);

const BASE_README_FIXTURE = `<!-- Section 01: Professional Introduction -->
Vivek Rathod — Cybersecurity & IT Operations Professional

<!-- Section 02: About Me -->
I am Vivek Rathod, pursuing B.Sc. (Cyber and Digital Science) at K. K. Wagh College (SPPU) with cybersecurity internship experience at Bits and Bytes Services.

<!-- Section 05: Projects & Certifications -->
<img width="100%" src="assets/05-projects-certifications.png" alt="Key Projects, Certifications, and Hands-On Labs" />

${PROJECTS_START_MARKER}
stale projects
${PROJECTS_END_MARKER}

${CERTS_START_MARKER}
stale certifications (19)
${CERTS_END_MARKER}

<!-- Section 06: Let's Connect -->
Official Portfolio: https://vivekrathod-portfolio.vercel.app/
`;

function makeSourceTs({ projects, certifications }) {
  return `export interface Project { id: string; slug: string; title: string; }
export const PROJECTS_DATA = ${JSON.stringify(projects, null, 2)};
export const CERTIFICATES_DATA = ${JSON.stringify(certifications, null, 2)};
`;
}

function sampleProjects() {
  return [
    {
      id: 'proj-alpha',
      slug: 'proj-alpha',
      title: 'Project Alpha',
      status: 'Completed',
      shortDescription: 'Alpha defensive security utility.',
      technologies: ['Python'],
      githubUrl: 'https://github.com/Vivekkk20/proj-alpha',
    },
    {
      id: 'proj-beta',
      slug: 'proj-beta',
      title: 'Project Beta',
      status: 'In Development',
      shortDescription: 'Beta portal with optional links.',
      technologies: ['TypeScript'],
      liveDemoUrl: 'https://beta.example.com/',
    },
  ];
}

function sampleCerts() {
  return [
    {
      id: 'cert-1',
      title: 'Credential One',
      issuer: 'Issuer A',
      category: 'Courses',
      issueDate: '1 Dec 2026',
      verificationUrl: 'https://verify.example.com/1',
      featured: true,
    },
    {
      id: 'cert-2',
      title: 'Credential Two',
      issuer: 'Issuer B',
      category: 'Job Simulations',
      issueDate: '2 Dec 2026',
      featured: false,
    },
  ];
}

async function runTests() {
  const workDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vr-sync-tests-'));
  const sourceFile = path.join(workDir, 'fixturePortfolioData.ts');
  const readmeFile = path.join(workDir, 'README.md');
  const results = [];

  async function test(name, fn) {
    await fn();
    results.push({ name, status: 'PASS' });
  }

  try {
    await fs.writeFile(readmeFile, BASE_README_FIXTURE, 'utf8');

    // 1. Initial sync + missing optional links + personal identity preservation
    await test('initial sync & missing optional links', async () => {
      const projects = sampleProjects();
      const certs = sampleCerts();
      await fs.writeFile(sourceFile, makeSourceTs({ projects, certifications: certs }), 'utf8');
      const res = await syncProfileReadme({ sourcePath: sourceFile, targetPath: readmeFile });
      assert.equal(res.changed, true);
      assert.equal(res.projectCount, 2);
      assert.equal(res.certificationCount, 2);
      const out = await fs.readFile(readmeFile, 'utf8');
      assert.ok(out.includes('**Portfolio Projects (2 Total)**'));
      assert.ok(out.includes('**[Project Alpha](https://github.com/Vivekkk20/proj-alpha)**'));
      assert.ok(out.includes('**[Project Beta](https://vivekrathod-portfolio.vercel.app/projects/proj-beta)**'));
      assert.ok(!out.includes('undefined'));
      assert.ok(out.includes('**[Certifications & Training (2)](https://vivekrathod-portfolio.vercel.app/certifications)**'));
      assert.ok(out.includes('I am Vivek Rathod, pursuing B.Sc. (Cyber and Digital Science)'));
    });

    // 2. Unchanged source data (no-op idempotency)
    await test('unchanged source data produces no changes', async () => {
      const before = await fs.readFile(readmeFile, 'utf8');
      const res = await syncProfileReadme({ sourcePath: sourceFile, targetPath: readmeFile });
      const after = await fs.readFile(readmeFile, 'utf8');
      assert.equal(res.changed, false);
      assert.equal(after, before);
    });

    // 3. Adding a project
    await test('adding a project updates count and appends entry once', async () => {
      const projects = [
        ...sampleProjects(),
        {
          id: 'proj-gamma',
          slug: 'proj-gamma',
          title: 'Project Gamma',
          status: 'Completed',
          shortDescription: 'Gamma log inspection utility.',
          githubUrl: 'https://github.com/Vivekkk20/proj-gamma',
          liveDemoUrl: 'https://gamma.example.com/',
        },
      ];
      await fs.writeFile(
        sourceFile,
        makeSourceTs({ projects, certifications: sampleCerts() }),
        'utf8'
      );
      const res = await syncProfileReadme({ sourcePath: sourceFile, targetPath: readmeFile });
      assert.equal(res.changed, true);
      assert.equal(res.projectCount, 3);
      const out = await fs.readFile(readmeFile, 'utf8');
      assert.ok(out.includes('**Portfolio Projects (3 Total)**'));
      assert.equal(out.match(/Project Gamma/g)?.length, 1);
      assert.ok(out.includes('[Live Demo](https://gamma.example.com/)'));
    });

    // 4. Updating a project
    await test('updating a project refreshes description without duplicating entry', async () => {
      const projects = sampleProjects();
      projects[0] = {
        ...projects[0],
        shortDescription: 'Updated Alpha defensive telemetry engine.',
      };
      await fs.writeFile(
        sourceFile,
        makeSourceTs({ projects, certifications: sampleCerts() }),
        'utf8'
      );
      const res = await syncProfileReadme({ sourcePath: sourceFile, targetPath: readmeFile });
      assert.equal(res.changed, true);
      const out = await fs.readFile(readmeFile, 'utf8');
      assert.ok(out.includes('Updated Alpha defensive telemetry engine.'));
      assert.ok(!out.includes('Alpha defensive security utility.'));
      assert.equal(out.match(/Project Alpha/g)?.length, 1);
    });

    // 5. Removing a project
    await test('removing a project updates count and removes entry', async () => {
      const projects = [sampleProjects()[0]];
      await fs.writeFile(
        sourceFile,
        makeSourceTs({ projects, certifications: sampleCerts() }),
        'utf8'
      );
      const res = await syncProfileReadme({ sourcePath: sourceFile, targetPath: readmeFile });
      assert.equal(res.changed, true);
      assert.equal(res.projectCount, 1);
      const out = await fs.readFile(readmeFile, 'utf8');
      assert.ok(out.includes('**Portfolio Projects (1 Total)**'));
      assert.ok(!out.includes('Project Beta'));
    });

    // 6. Adding a certification
    await test('adding a certification updates dynamic count and list', async () => {
      const certs = [
        ...sampleCerts(),
        {
          id: 'cert-3',
          title: 'Credential Three',
          issuer: 'Issuer C',
          category: 'Hands-on Labs',
          issueDate: '17 Dec 2026',
        },
      ];
      await fs.writeFile(
        sourceFile,
        makeSourceTs({ projects: sampleProjects(), certifications: certs }),
        'utf8'
      );
      const res = await syncProfileReadme({ sourcePath: sourceFile, targetPath: readmeFile });
      assert.equal(res.changed, true);
      assert.equal(res.certificationCount, 3);
      const out = await fs.readFile(readmeFile, 'utf8');
      assert.ok(out.includes('Certifications & Training (3)'));
      assert.ok(out.includes('**Credential Three** — Issuer C · 17 Dec 2026'));
    });

    // 7. Removing a certification
    await test('removing a certification decreases count and removes entry', async () => {
      const certs = [sampleCerts()[0]];
      await fs.writeFile(
        sourceFile,
        makeSourceTs({ projects: sampleProjects(), certifications: certs }),
        'utf8'
      );
      const res = await syncProfileReadme({ sourcePath: sourceFile, targetPath: readmeFile });
      assert.equal(res.changed, true);
      assert.equal(res.certificationCount, 1);
      const out = await fs.readFile(readmeFile, 'utf8');
      assert.ok(out.includes('Certifications & Training (1)'));
      assert.ok(!out.includes('Credential Two'));
    });

    // 8. Invalid source data & missing markers fail safely without corrupting README
    await test('invalid source data (duplicate id / bad URL / missing markers) aborts safely', async () => {
      const goodReadmeBefore = await fs.readFile(readmeFile, 'utf8');

      // Duplicate ID
      const dupProjects = [sampleProjects()[0], { ...sampleProjects()[0], slug: 'other-slug' }];
      await fs.writeFile(
        sourceFile,
        makeSourceTs({ projects: dupProjects, certifications: sampleCerts() }),
        'utf8'
      );
      await assert.rejects(
        syncProfileReadme({ sourcePath: sourceFile, targetPath: readmeFile }),
        /Duplicate project id/
      );

      // Invalid URL
      const badUrlProjects = [{ ...sampleProjects()[0], githubUrl: 'not-a-valid-url' }];
      await fs.writeFile(
        sourceFile,
        makeSourceTs({ projects: badUrlProjects, certifications: sampleCerts() }),
        'utf8'
      );
      await assert.rejects(
        syncProfileReadme({ sourcePath: sourceFile, targetPath: readmeFile }),
        /not a valid URL/
      );

      // Missing markers
      const brokenReadme = path.join(workDir, 'BROKEN.md');
      await fs.writeFile(brokenReadme, '# No managed markers', 'utf8');
      await fs.writeFile(
        sourceFile,
        makeSourceTs({ projects: sampleProjects(), certifications: sampleCerts() }),
        'utf8'
      );
      await assert.rejects(
        syncProfileReadme({ sourcePath: sourceFile, targetPath: brokenReadme }),
        /missing valid managed markers/
      );

      // Verify good README stayed untouched on failures
      assert.equal(await fs.readFile(readmeFile, 'utf8'), goodReadmeBefore);
    });

    // 9. Authentication failure test (missing/empty token fails cleanly via CLI & helper)
    await test('authentication failure aborts with non-zero exit when token secret is missing', async () => {
      assert.throws(() => assertSyncTokenAvailable({}), /PROFILE_README_SYNC_TOKEN/);
      assert.throws(
        () => assertSyncTokenAvailable({ PROFILE_README_SYNC_TOKEN: '   ' }),
        /PROFILE_README_SYNC_TOKEN/
      );
      await assert.rejects(
        execFileAsync(
          process.execPath,
          ['scripts/sync-profile-readme.mjs', '--target', readmeFile, '--source', sourceFile, '--dry-run', '--require-auth-env'],
          {
            cwd: process.cwd(),
            env: { ...process.env, PROFILE_README_SYNC_TOKEN: '' },
          }
        ),
        (err) => err.code === 1 && /PROFILE_README_SYNC_TOKEN/.test(err.stderr || '')
      );
    });

    console.log(JSON.stringify({ totalTests: results.length, passed: results.length, results }, null, 2));
  } finally {
    await fs.rm(workDir, { recursive: true, force: true });
  }
}

runTests().catch((err) => {
  console.error('[readme-sync-test] FAILED:', err);
  process.exitCode = 1;
});
