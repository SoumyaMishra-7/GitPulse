const API = 'https://api.github.com';
const cache = new Map();
const MAX_REPOS = 300;
export const SCAN_LIMIT = 8;
const TTL = 15 * 60_000;
const enc = encodeURIComponent;
export const normalizeUsername = value => {
  const candidate = value.trim().replace(/^https?:\/\/(?:www\.)?github\.com\//i, '').replace(/\/$/, '');
  return /^[a-z\d](?:[a-z\d-]{0,38})$/i.test(candidate) && !candidate.endsWith('-') && !candidate.includes('--') ? candidate : null;
};
export async function github(path) {
  const cached = cache.get(path);
  if (cached && Date.now() - cached.time < TTL) return cached.value;
  const response = await fetch(API + path, { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(18000) });
  if (!response.ok) {
    const reset = response.headers.get('x-ratelimit-reset');
    const limited = response.status === 429 || (response.status === 403 && response.headers.get('x-ratelimit-remaining') === '0');
    const error = new Error(limited ? 'GitHub API rate limit reached. ' + (reset ? 'Try again after ' + new Date(Number(reset) * 1000).toLocaleTimeString() + '.' : 'Please try later.') : response.status === 404 ? 'GitHub resource not found.' : 'GitHub request failed (' + response.status + ').');
    error.status = response.status;
    error.limited = limited;
    throw error;
  }
  const value = await response.json();
  cache.set(path, { value, time: Date.now() });
  if (cache.size > 300) cache.delete(cache.keys().next().value);
  return value;
}
export async function loadProfile(username) {
  const user = await github('/users/' + enc(username));
  const repos = [];
  let warning = '';
  for (let page = 1; page <= MAX_REPOS / 100; page++) {
    try {
      const data = await github('/users/' + enc(username) + '/repos?per_page=100&page=' + page + '&sort=updated&type=owner');
      if (!Array.isArray(data)) throw Error('Unexpected repository response.');
      repos.push(...data);
      if (data.length < 100) break;
    } catch (error) {
      warning = error.message;
      break;
    }
  }
  return { user, repos, warning, limitedList: user.public_repos > repos.length };
}
const skipPath = /(^|\/)(node_modules|vendor|venv|\.venv|dist|build|coverage|\.next|\.git|target|__pycache__)(\/|$)/i;
const lang = {
  js:'JavaScript', jsx:'JavaScript', mjs:'JavaScript', cjs:'JavaScript', ts:'TypeScript', tsx:'TypeScript',
  py:'Python', java:'Java', kt:'Kotlin', kts:'Kotlin', cpp:'C++', cc:'C++', cxx:'C++', c:'C',
  cs:'C#', go:'Go', rs:'Rust', rb:'Ruby', php:'PHP', swift:'Swift', sql:'SQL',
  html:'HTML', css:'CSS', scss:'Sass', vue:'Vue', svelte:'Svelte', sh:'Shell', dart:'Dart', r:'R'
};
const jsDeps = {
  react:'React', 'react-dom':'React', next:'Next.js', vue:'Vue', nuxt:'Nuxt', '@angular/core':'Angular',
  svelte:'Svelte', express:'Express', fastify:'Fastify', '@nestjs/core':'NestJS', koa:'Koa',
  typescript:'TypeScript', tailwindcss:'Tailwind CSS', vite:'Vite', webpack:'Webpack', redux:'Redux',
  '@reduxjs/toolkit':'Redux', mongoose:'MongoDB', mongodb:'MongoDB', pg:'PostgreSQL', mysql2:'MySQL',
  redis:'Redis', ioredis:'Redis', bullmq:'BullMQ', prisma:'Prisma', '@prisma/client':'Prisma',
  sequelize:'Sequelize', '@supabase/supabase-js':'Supabase', firebase:'Firebase', 'firebase-admin':'Firebase',
  'socket.io':'Socket.IO', ws:'WebSockets', axios:'Axios', graphql:'GraphQL', '@apollo/client':'GraphQL',
  jest:'Jest', vitest:'Vitest', '@playwright/test':'Playwright', playwright:'Playwright', cypress:'Cypress',
  mocha:'Mocha', openai:'OpenAI SDK', langchain:'LangChain', '@langchain/core':'LangChain',
  '@aws-sdk/client-s3':'AWS SDK', '@aws-sdk/client-dynamodb':'AWS SDK', 'aws-sdk':'AWS SDK',
  'chart.js':'Chart.js', recharts:'Recharts', d3:'D3.js', zod:'Zod', 'framer-motion':'Framer Motion'
};
const pyDeps = {
  fastapi:'FastAPI', flask:'Flask', django:'Django', celery:'Celery', redis:'Redis', sqlalchemy:'SQLAlchemy',
  psycopg:'PostgreSQL', 'psycopg2-binary':'PostgreSQL', psycopg2:'PostgreSQL', asyncpg:'PostgreSQL',
  pymongo:'MongoDB', motor:'MongoDB', pandas:'Pandas', numpy:'NumPy', 'scikit-learn':'Scikit-learn',
  torch:'PyTorch', tensorflow:'TensorFlow', pytest:'Pytest', openai:'OpenAI SDK', langchain:'LangChain',
  langgraph:'LangGraph', boto3:'AWS SDK', 'firebase-admin':'Firebase', uvicorn:'Uvicorn', pydantic:'Pydantic',
  httpx:'HTTPX', websockets:'WebSockets', supabase:'Supabase'
};
const base = path => path.split('/').at(-1).toLowerCase();
const manifest = path => /^(package\.json|requirements[^/]*\.txt|pyproject\.toml|pom\.xml|build\.gradle(?:\.kts)?|go\.mod|cargo\.toml)$/i.test(base(path));
export function inspectPaths(repo, files, truncated = false) {
  const evidence = [];
  const seen = new Set();
  const add = (skill, path, kind, detail) => {
    const k = skill + '|' + path + '|' + kind;
    if (!seen.has(k)) { seen.add(k); evidence.push({ skill, path, kind, detail, repo: repo.name, fullName: repo.full_name, branch: repo.default_branch }); }
  };
  const source = new Set();
  for (const file of files) {
    const path = file.path, name = base(path), ext = name.split('.').at(-1);
    if (lang[ext] && !source.has(lang[ext])) {
      source.add(lang[ext]); add(lang[ext], path, 'Source file', 'File extension .' + ext);
    }
    if (/^dockerfile(?:\.|$)|^docker-compose.*\.ya?ml$|^compose\.ya?ml$/.test(name)) add('Docker', path, 'Configuration', 'Container configuration');
    if (/^\.github\/workflows\/[^/]+\.ya?ml$/i.test(path)) add('GitHub Actions', path, 'Configuration', 'Workflow definition');
    if (/^terraform.*\.tf$|\.tf$/.test(name)) add('Terraform', path, 'Configuration', 'Terraform definition');
    if (/^kustomization\.ya?ml$|^chart\.yaml$/.test(name)) add('Kubernetes tooling', path, 'Configuration', 'Kustomize or Helm configuration');
    if (/^tailwind\.config\./.test(name)) add('Tailwind CSS', path, 'Configuration', 'Tailwind configuration');
    if (/^vite\.config\./.test(name)) add('Vite', path, 'Configuration', 'Vite configuration');
    if (/^vitest\.config\./.test(name)) add('Vitest', path, 'Configuration', 'Vitest configuration');
    if (/^playwright\.config\./.test(name)) add('Playwright', path, 'Configuration', 'Playwright configuration');
    if (/^schema\.prisma$/.test(name)) add('Prisma', path, 'Configuration', 'Prisma schema');
  }
  const has = fn => files.some(f => fn(f.path, base(f.path)));
  const checks = [
    { name:'README', pass:has((p,n)=>/^readme(?:\.|$)/i.test(n)), detail:'Project documentation file' },
    { name:'License', pass:has((p,n)=>/^(license|licence|copying)(?:\.|$)/i.test(n)) || Boolean(repo.license?.key && repo.license.key !== 'other'), detail:'License file or metadata' },
    { name:'Tests', pass:has((p,n)=>/(^|\/)(__tests__|tests?|spec)(\/|$)/i.test(p) || /(?:\.test\.|\.spec\.|^test_|_test\.)/i.test(n)), detail:'Test files or test directory' },
    { name:'CI workflow', pass:has(p=>/^\.github\/workflows\/[^/]+\.ya?ml$/i.test(p)) || has((p,n)=>['.gitlab-ci.yml','jenkinsfile','azure-pipelines.yml'].includes(n)), detail:'Automation configuration' },
    { name:'Git ignore', pass:has((p,n)=>n === '.gitignore'), detail:'Ignore rules' },
    { name:'Recent activity', pass:!!repo.pushed_at && Date.now()-new Date(repo.pushed_at).getTime() <= 180*86400000, detail:'Updated within 180 days' },
  ].map(c=>({ ...c, pass: truncated && !c.pass && c.name !== 'Recent activity' ? null : c.pass }));
  return { evidence, checks, add };
}
export function inspectManifest(path, content, add) {
  const name = base(path);
  if (name === 'package.json') {
    let parsed; try { parsed = JSON.parse(content); } catch { return; }
    if (parsed.engines?.node) add('Node.js',path,'Configuration','Node.js runtime specified in engines');
    for (const [section, deps] of Object.entries({ dependencies:parsed.dependencies, devDependencies:parsed.devDependencies, peerDependencies:parsed.peerDependencies, optionalDependencies:parsed.optionalDependencies })) {
      if (!deps || typeof deps !== 'object') continue;
      for (const dep of Object.keys(deps)) {
        if (jsDeps[dep]) add(jsDeps[dep], path, 'Dependency', section + ': ' + dep);
        if (['express','fastify','koa','@nestjs/core'].includes(dep)) add('Node.js',path,'Dependency',section + ': '+dep+' (Node runtime framework)');
      }
    }
  } else if (/^requirements.*\.txt$/.test(name)) {
    for (const line of content.split(/\r?\n/)) {
      const clean = line.trim().match(/^([a-zA-Z0-9_-]+)(?=\s|[<>=!~;\[]|$)/)?.[1].toLowerCase().replace(/_/g,'-');
      if (clean && pyDeps[clean]) add(pyDeps[clean], path, 'Dependency', clean + ' listed in requirements');
    }
  } else if (name === 'pyproject.toml') {
    const sections = content.split(/\r?\n(?=\[)/);
    for (const section of sections) {
      // Only dependency declarations, not arbitrary README strings or project names.
      const deps = section.startsWith('[tool.poetry.dependencies]') || section.startsWith('[tool.poetry.group.') && section.includes('.dependencies]') ? section : section.match(/(?:^|\n)\s*(?:dependencies|optional-dependencies)\s*=\s*\[[\s\S]*?\]/)?.[0] || '';
      for (const [dep, skill] of Object.entries(pyDeps)) {
        const escaped = dep.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
        if (new RegExp('(?:["\\\']|^\\s*)'+escaped+'(?=["\\\'\\s<>=!~;\\[])','im').test(deps)) add(skill, path, 'Dependency', dep + ' in dependency declaration');
      }
    }
  } else if (name === 'pom.xml') {
    for (const [key, skill] of [['spring-boot','Spring Boot'],['spring-data','Spring Data'],['junit','JUnit'],['postgresql','PostgreSQL'],['mysql-connector','MySQL']]) {
      if (new RegExp('<artifactId>\\s*'+key+'(?:[-\\w]*)\\s*</artifactId>','i').test(content)) add(skill,path,'Dependency','Maven artifact: '+key);
    }
  } else if (name.startsWith('build.gradle')) {
    if (/['"]org\.springframework\.boot['":]/.test(content)) add('Spring Boot',path,'Configuration','Spring Boot Gradle plugin');
    if (/['"]org\.junit\b/.test(content)) add('JUnit',path,'Dependency','JUnit Gradle declaration');
  }
}
const decode = data => new TextDecoder().decode(Uint8Array.from(atob(data.replace(/\s/g,'')), c=>c.charCodeAt(0)));
export async function scanRepo(repo) {
  const result = { repo, evidence:[], checks:[], status:'unavailable', note:'', manifestCount:0, manifestTotal:0 };
  const repoPath = '/repos/' + repo.full_name.split('/').map(enc).join('/');
  try {
    if (!repo.default_branch) throw Error('No default branch.');
    const tree = await github(repoPath + '/git/trees/' + enc(repo.default_branch) + '?recursive=1');
    if (!Array.isArray(tree.tree)) throw Error('Repository tree not available.');
    const files = tree.tree.filter(f=>f.type === 'blob' && !skipPath.test(f.path));
    const { evidence, checks, add } = inspectPaths(repo,files,!!tree.truncated);
    result.evidence=evidence; result.checks=checks;
    const manifests = files.filter(f=>manifest(f.path) && !/lock/.test(base(f.path))).sort((a,b)=>a.path.split('/').length-b.path.split('/').length || a.path.localeCompare(b.path));
    result.manifestTotal=manifests.length;
    const selected=manifests.filter(f=>!f.size || f.size<=150000).slice(0,3);
    let failures=0;
    for (const file of selected) {
      try {
        const blob=await github(repoPath+'/git/blobs/'+enc(file.sha));
        if (blob.encoding !== 'base64') throw Error('Unsupported file encoding.');
        inspectManifest(file.path,decode(blob.content),add); result.manifestCount++;
      } catch (error) { failures++; if(error.limited) {result.note=error.message;break;} }
    }
    result.status=tree.truncated || result.manifestCount<manifests.length || failures ? 'partial' : 'complete';
    result.note=result.note || (tree.truncated ? 'GitHub returned a truncated tree. ' : '') + (result.manifestCount<manifests.length ? 'Read '+result.manifestCount+' of '+manifests.length+' manifests (bounded scan).' : '');
  } catch (error) {result.note=error.message;}
  const known=result.checks.filter(c=>c.pass!==null);
  result.score=known.length ? Math.round(100*known.filter(c=>c.pass).length/known.length) : null;
  return result;
}
export async function scanRepositories(repos, onResult, onProgress) {
  const queue=repos.slice(0,SCAN_LIMIT);
  let next=0, done=0;
  async function worker() {
    while(next<queue.length) {
      const index=next++;
      const result=await scanRepo(queue[index]);
      onResult(result); onProgress(++done,queue.length);
    }
  }
  await Promise.all(Array.from({length:Math.min(3,queue.length)},worker));
}
export const fileUrl=e=>'https://github.com/'+e.fullName+'/blob/'+enc(e.branch)+'/'+e.path.split('/').map(enc).join('/');
export function summarizeEvidence(scans) {
  const map=new Map();
  for(const scan of scans) for(const evidence of scan.evidence) {
    if(!map.has(evidence.skill)) map.set(evidence.skill,[]);
    map.get(evidence.skill).push(evidence);
  }
  return Array.from(map,([skill,evidence])=>({skill,evidence:evidence.sort((a,b)=>Number(b.kind==='Dependency')-Number(a.kind==='Dependency')),count:new Set(evidence.map(e=>e.fullName)).size})).sort((a,b)=>b.count-a.count||a.skill.localeCompare(b.skill));
}
const aliases={ 'JavaScript':['javascript','js'], 'TypeScript':['typescript','ts'], 'C++':['c++'], 'C#':['c#','c sharp'], 'React':['react','react.js','reactjs'], 'Next.js':['next.js','nextjs'], 'Express':['express','express.js'], 'Node.js':['node.js','nodejs','node js'], 'PostgreSQL':['postgresql','postgres','psql'], 'Tailwind CSS':['tailwind','tailwind css','tailwindcss'], 'GitHub Actions':['github actions','ci/cd'], 'AWS SDK':['aws sdk','aws'], 'Spring Boot':['spring boot','springboot'], 'Kubernetes tooling':['kubernetes','k8s','helm'], 'OpenAI SDK':['openai','openai sdk'], 'REST APIs':['rest api','restful api','rest apis'], 'Data Structures':['data structures','dsa','algorithms'] };
const catalog=new Set([...Object.values(lang),...Object.values(jsDeps),...Object.values(pyDeps),...Object.keys(aliases),'Docker','Terraform','GitHub Actions','Spring Boot','Kubernetes tooling','JUnit','Prisma','WebSockets','Linux','System Design','Git','Kafka','RabbitMQ','Microservices','OAuth']);
const escapeRegex=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export function matchJob(description, skills) {
  const found=[...catalog].filter(skill=>(aliases[skill]||[skill]).some(alias=>new RegExp((alias==='js'||alias==='ts'?'(^|[^a-z0-9.])':'(^|[^a-z0-9])')+escapeRegex(alias.toLowerCase())+'(?=$|[^a-z0-9])','i').test(description)));
  // Avoid counting standalone JavaScript as Java, or plus/hash languages as C.
  const detected=found.filter(x=>x!=='C'||/(^|[^a-z0-9])c(?![+#])(?=$|[^a-z0-9])/i.test(description));
  const bySkill=new Map(skills.map(s=>[s.skill,s]));
  const matched=detected.filter(x=>bySkill.has(x)).map(x=>bySkill.get(x));
  const missing=detected.filter(x=>!bySkill.has(x));
  return { matched, missing, detected, score:detected.length ? Math.round(100*matched.length/detected.length) : null };
}
