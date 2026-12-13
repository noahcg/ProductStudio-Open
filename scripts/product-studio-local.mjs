#!/usr/bin/env node
import { homedir } from 'node:os';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const help = `Usage: product-studio-local [start|demo] [--port <port>]

  start    Serve your local workspace at http://127.0.0.1:3000
  demo     Serve the fictional demo at http://127.0.0.1:3001

Set PRODUCT_STUDIO_DATA_DIR to change the workspace location.
Default: ${join(homedir(), '.product-studio')}
`;

let options;
try {
  options = parseArgs({
    allowPositionals: true,
    options: {
      help: { type: 'boolean', short: 'h' },
      port: { type: 'string', short: 'p' },
    },
  });
} catch (error) {
  console.error(error.message);
  console.error(help);
  process.exit(1);
}

if (options.values.help) {
  console.log(help);
  process.exit(0);
}

const [command = 'start'] = options.positionals;
const demo = command === 'demo';
const port = options.values.port ?? (demo ? '3001' : '3000');
if (options.positionals.length > 1 || (!demo && command !== 'start') || !/^\d{1,5}$/.test(port) || Number(port) > 65535) {
  console.error(help);
  process.exit(1);
}

// Resolve relative overrides before switching to the installed app directory.
const dataDir = process.env.PRODUCT_STUDIO_DATA_DIR?.trim();
process.env.PRODUCT_STUDIO_DATA_DIR = dataDir ? resolve(dataDir) : join(homedir(), '.product-studio');
process.env.DATA_SOURCE = demo ? 'mock' : 'local';
process.env.NODE_ENV = 'production';
process.env.NEXT_TELEMETRY_DISABLED = '1';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));

const next = createRequire(import.meta.url).resolve('next/dist/bin/next');
process.argv = [process.execPath, next, 'start', '--hostname', '127.0.0.1', '--port', port];
await import(pathToFileURL(next).href);
