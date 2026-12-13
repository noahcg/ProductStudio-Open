import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const { version } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
const tarball = resolve(`build/npm/product-studio-local-${version}.tgz`);
const installDir = await mkdtemp(join(tmpdir(), 'product-studio-npm-test-'));

try {
  execFileSync(process.execPath, [process.env.npm_execpath, 'install', '--no-audit', '--no-fund', tarball], {
    cwd: installDir,
    stdio: 'inherit',
  });
  execFileSync(process.execPath, [process.env.npm_execpath, 'exec', '--offline', '--', 'product-studio-local', '--help'], {
    cwd: installDir,
    stdio: 'inherit',
  });
  const launcher = join(installDir, 'node_modules', 'product-studio-local', 'bin', 'product-studio-local.mjs');
  execFileSync(process.execPath, ['--test', 'tests/first-run.cjs'], {
    cwd: root,
    env: { ...process.env, PRODUCT_STUDIO_TEST_CLI: launcher },
    stdio: 'inherit',
  });
} finally {
  await rm(installDir, { recursive: true, force: true });
}
