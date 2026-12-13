const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { mkdtemp, readFile, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const test = require('node:test');
const { setTimeout: delay } = require('node:timers/promises');
const { chromium } = require('playwright');

const product = 'First Run Product';
const project = 'First Run Project';
const task = 'First Run Task';
const demo = 'Field Notes Demo';
const demoEdit = 'Demo Only Product';
const packagedCli = process.env.PRODUCT_STUDIO_TEST_CLI;

async function withProductionServer(dataDir, source, run) {
  // Use a different working directory on each package launch to test home-based storage.
  const cwd = packagedCli ? await mkdtemp(join(dataDir, 'launch-')) : resolve(__dirname, '..');
  const args = packagedCli
    ? [packagedCli, source === 'mock' ? 'demo' : 'start', '--port', '0']
    : [require.resolve('next/dist/bin/next'), 'start', '--hostname', '127.0.0.1', '--port', '0'];
  // Port 0 lets the OS choose an unused loopback port for each run.
  const server = spawn(process.execPath, args, {
    cwd,
    env: {
      ...process.env,
      NODE_ENV: 'production',
      NEXT_TELEMETRY_DISABLED: '1',
      FORCE_COLOR: '0',
      DATA_SOURCE: source,
      ...(packagedCli ? { HOME: dataDir, USERPROFILE: dataDir } : {}),
      PRODUCT_STUDIO_DATA_DIR: packagedCli ? '' : dataDir,
      // Empty values take precedence over inherited credentials and Next's .env files.
      GITHUB_TOKEN: '',
      GITHUB_MODE: 'off',
      VERCEL_ACCESS_TOKEN: '',
      VERCEL_MODE: 'off',
      SUPABASE_ACCESS_TOKEN: '',
      SUPABASE_MONITOR_MODE: 'off',
      SUPABASE_URL: '',
      SUPABASE_ANON_KEY: '',
      CLOUDFLARE_API_TOKEN: '',
      CLOUDFLARE_ACCOUNT_ID: '',
      OPENAI_API_KEY: '',
      TASK_API_TOKEN: '',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let output = '';
  let closed = false;
  server.stdout.on('data', (chunk) => { output += chunk; });
  server.stderr.on('data', (chunk) => { output += chunk; });
  server.on('error', (error) => { output += `${error.message}\n`; });
  const stopped = new Promise((resolveStop) => {
    server.once('close', () => {
      closed = true;
      resolveStop();
    });
  });

  try {
    const deadline = Date.now() + 30_000;
    while (!closed && Date.now() < deadline) {
      const url = output.match(/Local:\s+(http:\/\/127\.0\.0\.1:\d+)/)?.[1];
      if (url) {
        await run(url);
        return;
      }
      await delay(100);
    }
    throw new Error(`Production server did not start in ${source} mode. Run npm run build first.`);
  } catch (error) {
    console.error(`Production server output (${source})\n${output}`);
    throw error;
  } finally {
    if (!closed) {
      server.kill('SIGTERM');
      const forceStop = setTimeout(() => server.kill('SIGKILL'), 5_000);
      try {
        await stopped;
      } finally {
        clearTimeout(forceStop);
      }
    }
  }
}

async function visitWorkspace(browser, dataDir, source, run) {
  await withProductionServer(dataDir, source, async (url) => {
    // A fresh context keeps client-side selections and caches out of the restart checks.
    const page = await browser.newPage({ baseURL: url });
    page.setDefaultTimeout(10_000);
    try {
      const response = await page.goto('/');
      assert.ok(response?.ok(), `Studio did not load in ${source} mode`);
      if (packagedCli) assert.ok((await page.request.get('/atmosphere-afternoon.webp')).ok(), 'Package is missing public assets');
      await page.getByRole('link', { name: 'Products', exact: true }).click();
      await page.getByRole('heading', { name: 'Products', level: 1 }).waitFor();
      await run(page);
    } catch (error) {
      console.error(await page.getByRole('main').innerText({ timeout: 1_000 }).catch(() => 'Browser page unavailable'));
      throw error;
    } finally {
      await page.close();
    }
  });
}

function workspaceNav(page) {
  return page.getByRole('navigation', { name: 'Products and projects' });
}

async function createProduct(page, name) {
  await workspaceNav(page).getByRole('button', { name: 'Create product' }).click();
  const field = page.getByRole('textbox', { name: 'Product name' });
  await field.fill(name);
  await page.locator('form').getByRole('button', { name: 'Create product' }).click();
  await field.waitFor({ state: 'hidden' });
  await workspaceNav(page).getByRole('button', { name, exact: true }).waitFor();
}

async function openSavedTask(page) {
  const nav = workspaceNav(page);
  await nav.getByRole('button', { name: product, exact: true }).click();
  await nav.getByRole('button', { name: /^First Run Project\b/ }).click();
  await page.getByRole('heading', { name: project, exact: true }).waitFor();
  await page.getByRole('region', { name: 'Project tasks' }).getByRole('button', { name: task, exact: true }).click();
  await page.getByRole('complementary', { name: 'Selected task' }).getByRole('heading', { name: task, exact: true }).waitFor();
}

async function verifyWorkspaceEdits(page) {
  const details = page.getByRole('complementary', { name: 'Selected task' });
  await details.getByRole('button', { name: 'Edit task' }).click();
  await page.getByRole('textbox', { name: 'Title', exact: true }).fill('Updated task');
  await page.locator('form').getByRole('button', { name: 'Save changes' }).click();
  await details.getByRole('heading', { name: 'Updated task' }).waitFor();
  page.once('dialog', (dialog) => dialog.accept());
  await details.getByRole('button', { name: 'Delete task' }).click();
  await page.getByRole('region', { name: 'Project tasks' }).getByText('No tasks for this project yet.').waitFor();

  const projectSettings = page.getByRole('button', { name: 'Project settings' });
  await projectSettings.click();
  await page.getByRole('textbox', { name: 'Project name' }).fill('Updated project');
  await page.locator('form').getByRole('button', { name: 'Save changes' }).click();
  await page.getByRole('heading', { name: 'Updated project' }).waitFor();
  await projectSettings.click();
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Delete project', exact: true }).click();
  await page.getByRole('heading', { name: `${product} has no projects yet` }).waitFor();

  await workspaceNav(page).getByRole('button', { name: `Edit ${product} settings` }).click();
  await page.getByRole('textbox', { name: 'Product name' }).fill('Updated product');
  await page.locator('form').getByRole('button', { name: 'Save settings' }).click();
  await page.getByRole('heading', { name: 'Updated product has no projects yet' }).waitFor();
}

test('first-run workspace persists across server restarts and stays separate from demo edits', async () => {
  const dataDir = await mkdtemp(join(tmpdir(), 'product-studio-first-run-'));
  const dataFile = packagedCli ? join(dataDir, '.product-studio', 'data.json') : join(dataDir, 'data.json');
  try {
    const browser = await chromium.launch();
    try {
      await visitWorkspace(browser, dataDir, 'local', async (page) => {
        await page.getByRole('heading', { name: 'No products yet' }).waitFor();
        await assert.rejects(readFile(dataFile), { code: 'ENOENT' });

        await createProduct(page, product);
        await page.getByRole('heading', { name: `${product} has no projects yet` }).waitFor();
        await workspaceNav(page).getByRole('button', { name: 'Create project' }).click();
        const projectName = page.getByRole('textbox', { name: 'Project name' });
        await projectName.fill(project);
        await page.locator('form').getByRole('button', { name: 'Create project' }).click();
        await projectName.waitFor({ state: 'hidden' });
        await page.getByRole('heading', { name: project, exact: true }).waitFor();
        const tasks = page.getByRole('region', { name: 'Project tasks' });
        await tasks.getByText('No tasks for this project yet.', { exact: true }).waitFor();
        await tasks.getByRole('button', { name: 'Add task' }).click();
        const taskTitle = page.getByRole('textbox', { name: 'Title', exact: true });
        await taskTitle.fill(task);
        await page.locator('form').getByRole('button', { name: 'Add task' }).click();
        await taskTitle.waitFor({ state: 'hidden' });
        await openSavedTask(page);
      });

      await visitWorkspace(browser, dataDir, 'local', openSavedTask);
      const savedWorkspace = await readFile(dataFile);

      await visitWorkspace(browser, dataDir, 'mock', async (page) => {
        const nav = workspaceNav(page);
        await nav.getByRole('button', { name: demo, exact: true }).waitFor();
        assert.equal(await nav.getByRole('button', { name: product, exact: true }).count(), 0);
        await createProduct(page, demoEdit);
      });

      assert.deepEqual(await readFile(dataFile), savedWorkspace, 'Demo edits changed the saved workspace file');
      await visitWorkspace(browser, dataDir, 'local', async (page) => {
        await openSavedTask(page);
        const nav = workspaceNav(page);
        assert.equal(await nav.getByRole('button', { name: demo, exact: true }).count(), 0);
        assert.equal(await nav.getByRole('button', { name: demoEdit, exact: true }).count(), 0);
        await verifyWorkspaceEdits(page);
      });
    } finally {
      await browser.close();
    }
  } finally {
    await rm(dataDir, { recursive: true, force: true });
  }
});
