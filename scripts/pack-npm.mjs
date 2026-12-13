import { execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const scratch = await mkdtemp(join(tmpdir(), 'product-studio-pack-'));
const source = join(scratch, 'source');
const stage = join(scratch, 'package');
const destination = resolve('build/npm');

function npm(args, cwd, env = process.env) {
  execFileSync(process.execPath, [process.env.npm_execpath, ...args], { cwd, env, stdio: 'inherit' });
}

try {
  await mkdir(source);
  await mkdir(stage);
  await mkdir(destination, { recursive: true });
  // Build from an explicit source list so workspace data and .env files stay out.
  for (const item of ['AGENTS.md', 'package.json', 'package-lock.json', 'src', 'public', 'postcss.config.mjs', 'tsconfig.json']) {
    await cp(join(root, item), join(source, item), { recursive: true });
  }
  npm(['ci', '--no-audit', '--no-fund'], source);
  const buildEnvironment = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('NEXT_')));
  npm(['run', 'build'], source, {
    ...buildEnvironment,
    NEXT_TELEMETRY_DISABLED: '1',
    DATA_SOURCE: 'local',
    PRODUCT_STUDIO_DATA_DIR: join(scratch, 'workspace'),
    GITHUB_MODE: 'off',
    VERCEL_MODE: 'off',
    SUPABASE_MONITOR_MODE: 'off',
  });

  const build = join(source, '.next');
  const packagedBuild = join(stage, '.next');
  await mkdir(packagedBuild);
  for (const item of ['server', 'static']) {
    await cp(join(build, item), join(packagedBuild, item), {
      recursive: true,
      filter: (file) => !file.endsWith('.map') && !file.endsWith('.nft.json'),
    });
  }
  for (const item of await readdir(build, { withFileTypes: true })) {
    if (!item.isFile() || (item.name !== 'BUILD_ID' && !item.name.endsWith('.json')) || item.name.endsWith('.nft.json')) continue;
    const content = await readFile(join(build, item.name), 'utf8');
    const buildPath = JSON.stringify(source).slice(1, -1);
    await writeFile(join(packagedBuild, item.name), content.replaceAll(buildPath, '.'));
  }
  for (const item of ['public', 'LICENSE', 'LICENSE-LUCIDE', 'THIRD_PARTY_NOTICES.md']) {
    await cp(join(root, item), join(stage, item), { recursive: true });
  }
  await mkdir(join(stage, 'bin'));
  const launcher = 'product-studio-local.mjs';
  await cp(join(root, 'scripts', launcher), join(stage, 'bin', launcher));
  await cp(join(root, 'docs', 'npm-readme.md'), join(stage, 'README.md'));

  const project = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  const lock = JSON.parse(await readFile(join(root, 'package-lock.json'), 'utf8'));
  const manifest = {
    name: 'product-studio-local',
    version: project.version,
    description: 'Run Product Studio, a local workspace for your products and projects.',
    license: project.license,
    engines: { node: '>=24' },
    repository: { type: 'git', url: 'git+https://github.com/noahcg/ProductStudio-Open.git' },
    bin: { 'product-studio-local': `bin/${launcher}` },
    files: ['.next', 'bin', 'public', 'LICENSE-LUCIDE', 'THIRD_PARTY_NOTICES.md', 'npm-shrinkwrap.json'],
    dependencies: project.dependencies,
  };
  const packages = Object.fromEntries(Object.entries(lock.packages).filter(([name, entry]) => name && !entry.dev));
  const { name, version, license, engines, dependencies, bin } = manifest;
  const shrinkwrap = {
    name, version, lockfileVersion: lock.lockfileVersion, requires: true,
    packages: { '': { name, version, license, engines, dependencies, bin }, ...packages },
  };
  await writeFile(join(stage, 'package.json'), JSON.stringify(manifest, null, 2));
  await writeFile(join(stage, 'npm-shrinkwrap.json'), JSON.stringify(shrinkwrap, null, 2));
  npm(['pack', '--pack-destination', destination], stage);
  console.log(`Tarball: ${join(destination, `${name}-${version}.tgz`)}`);
} finally {
  await rm(scratch, { recursive: true, force: true });
}
