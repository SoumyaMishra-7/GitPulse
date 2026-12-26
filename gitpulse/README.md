# GitPulse — Developer intelligence
GitPulse analyzes public GitHub profiles, identifies technology signals with file-level evidence, checks repository hygiene, and compares recognized job description requirements against observed evidence.

Live: https://git-pulse-five.vercel.app/

## Run locally
From the repository root:
```sh
cd gitpulse
npm ci
npm run dev
npm run build
node --test tests/analysis.test.js
```
The React 19 / Vite 7 frontend is deployed directly on Vercel, with root directory `gitpulse` and output directory `dist`. The legacy Express backend is not required by the frontend.

## Analysis methodology
- Profile and repository data comes from GitHub's public REST API. Up to 300 owned repositories are loaded.
- The initial inspection scans at most eight recently updated non-fork, non-archived repositories, with three concurrent workers. Additional repositories may be inspected manually.
- Recursive file trees detect source extensions, workflow files and infrastructure configuration; vendor and generated directories are excluded. Up to three small selected manifests per repository are read to identify declared dependencies. File links point to the public repository's default branch.
- Every skill signal links to a source, configuration or dependency declaration. These are evidence of technology presence, not proof of expertise, individual authorship, or correct implementation.
- Health is the equally weighted proportion of known checks passed: README, license, tests, CI, ignore rules and activity within 180 days. Missing signals in truncated trees are marked unknown. This is not a vulnerability scan or a guarantee that tests pass.
- Job matching reports recognized technology terms with matching evidence divided by recognized terms in the JD. Unobserved does not imply that a person lacks a skill. No eligibility or hiring prediction is made.
- GitHub's anonymous rate limit applies; successful requests are cached in memory for 15 minutes. Partial and unavailable scans are explicitly marked.

## Design
A responsive developer workstation aesthetic, with CSS animations, an explicitly labeled illustrative scanner preview, accessible focus states and reduced-motion support. No AI-generated artwork or fabricated live analytics.

## Tests
`node --test tests/analysis.test.js` covers username validation, evidence extraction, file links, partial trees, job matching, and API failure handling.
