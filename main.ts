import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startGameServer, DEFAULT_GAME_DIR, DEFAULT_PORT } from './serve.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const GAME_META = {
  id: 'second-look-v3',
  title: 'Second Look',
  version: '3.0.0',
  scenes: 4,
  differencesPerScene: 8,
} as const;

interface ShotEntry {
  name: string;
  url: string;
  description?: string;
}

interface ShotsManifest {
  viewport: { width: number; height: number };
  waitMs?: number;
  shots: ShotEntry[];
}

const REQUIRED_GAME_ASSETS = [
  'index.html',
  'styles.css',
  'app.js',
  'audio.js',
  'draw-helpers.js',
  'scenes.js',
  'scenes-part1.js',
  'scenes-part2.js',
] as const;

const REQUIRED_SHOTS = ['title', 'play', 'platform', 'complete'] as const;

async function readShotsManifest(): Promise<ShotsManifest> {
  const manifestPath = path.join(__dirname, 'shots.json');
  const raw = await fs.readFile(manifestPath, 'utf-8');
  const parsed = JSON.parse(raw) as ShotsManifest;

  if (
    !parsed ||
    typeof parsed.viewport?.width !== 'number' ||
    typeof parsed.viewport?.height !== 'number' ||
    parsed.viewport.width < 320 ||
    parsed.viewport.height < 320
  ) {
    throw new Error('Invalid shots.json: viewport width and height must be numbers >= 320.');
  }

  if (!Array.isArray(parsed.shots) || parsed.shots.length === 0) {
    throw new Error('Invalid shots.json: shots must be a non-empty array.');
  }

  const seenNames = new Set<string>();
  for (const shot of parsed.shots) {
    if (!shot.name || typeof shot.name !== 'string') {
      throw new Error('Invalid shots.json: every shot must have a string name.');
    }
    if (seenNames.has(shot.name)) {
      throw new Error(`Invalid shots.json: duplicate shot name "${shot.name}".`);
    }
    if (typeof shot.url !== 'string' || !shot.url.startsWith('/?shot=')) {
      throw new Error(`Invalid shots.json: shot "${shot.name}" must use a "/?shot=..." URL.`);
    }
    seenNames.add(shot.name);
  }

  for (const reqShot of REQUIRED_SHOTS) {
    if (!seenNames.has(reqShot)) {
      throw new Error(`Invalid shots.json: missing required deterministic shot "${reqShot}".`);
    }
  }

  return parsed;
}

async function validateBundleIntegrity(gameDir: string): Promise<void> {
  for (const asset of REQUIRED_GAME_ASSETS) {
    const assetPath = path.join(gameDir, asset);
    const stat = await fs.stat(assetPath).catch(() => null);
    if (!stat || !stat.isFile() || stat.size === 0) {
      throw new Error(`Missing or empty game asset: game/${asset}`);
    }
  }
}

function parseValidatedPort(argv: string[]): number {
  const portIdx = argv.indexOf('--port');
  if (portIdx === -1) return DEFAULT_PORT;
  const rawVal = argv[portIdx + 1];
  if (!rawVal) {
    throw new Error('Flag --port requires an integer value between 0 and 65535.');
  }
  const parsed = Number(rawVal);
  if (!Number.isInteger(parsed) || parsed < 0 || parsed > 65535) {
    throw new Error(`Invalid --port value "${rawVal}": expected integer 0..65535.`);
  }
  return parsed;
}

export async function runVerificationCheck(): Promise<{
  ok: boolean;
  checkedUrls: string[];
  shots: string[];
}> {
  await validateBundleIntegrity(DEFAULT_GAME_DIR);
  const manifest = await readShotsManifest();
  const running = await startGameServer({ port: 0, gameDir: DEFAULT_GAME_DIR });

  try {
    const urlsToCheck = [
      '/health',
      '/',
      ...REQUIRED_GAME_ASSETS.filter((a) => a !== 'index.html').map((a) => `/${a}`),
      ...manifest.shots.map((s) => s.url),
    ];

    for (const relUrl of urlsToCheck) {
      const resp = await fetch(`${running.url}${relUrl}`);
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status} while checking ${relUrl}`);
      }
      const body = await resp.text();
      if (relUrl === '/health') {
        const health = JSON.parse(body) as { ok?: boolean; game?: string };
        if (!health.ok || health.game !== GAME_META.id) {
          throw new Error(`Unexpected /health payload: ${body}`);
        }
      } else if (relUrl.startsWith('/?shot=') || relUrl === '/') {
        if (!body.includes('SECOND') || !body.includes('./app.js')) {
          throw new Error(`Unexpected HTML response at ${relUrl}`);
        }
      }
    }

    // Security guard check: confirm directory traversal is rejected
    const traversalResp = await fetch(`${running.url}/..%2fpackage.json`);
    if (traversalResp.status !== 403 && traversalResp.status !== 404) {
      throw new Error(`Path traversal guard failed: expected 403/404, got ${traversalResp.status}`);
    }

    return {
      ok: true,
      checkedUrls: urlsToCheck,
      shots: manifest.shots.map((s) => s.name),
    };
  } finally {
    await running.close();
  }
}

export async function runEntry(argv: string[]): Promise<void> {
  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(
      [
        `${GAME_META.title} v${GAME_META.version}`,
        'Usage:',
        '  node main.ts             Run integrity & HTTP smoke verification (default)',
        '  node main.ts --check     Run integrity & HTTP smoke verification',
        '  node main.ts --play      Start local HTTP server (optional --port <0..65535>)',
      ].join('\n')
    );
    return;
  }

  const wantsPlay = argv.includes('--play') || argv.includes('--serve');
  if (wantsPlay) {
    await validateBundleIntegrity(DEFAULT_GAME_DIR);
    const port = parseValidatedPort(argv);
    const running = await startGameServer({ port, gameDir: DEFAULT_GAME_DIR });
    console.log(`${GAME_META.title} v${GAME_META.version} live at ${running.url}`);
    const shutdown = async () => {
      await running.close();
      process.exit(0);
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
    return;
  }

  const report = await runVerificationCheck();
  console.log(
    JSON.stringify(
      {
        game: GAME_META,
        verified: report.ok,
        shots: report.shots,
        endpointsChecked: report.checkedUrls.length,
      },
      null,
      2
    )
  );
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun) {
  try {
    await runEntry(process.argv.slice(2));
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[second-look-v3] Entry error: ${message}`);
    process.exitCode = 1;
  }
}
