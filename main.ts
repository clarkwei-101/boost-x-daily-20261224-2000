import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** Read a directory; returns undefined if absent or inaccessible. */
function tryReadDirectory(path: string): string[] | undefined {
  try {
    return readdirSync(path);
  } catch {
    return undefined;
  }
}

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Parse a fixture case JSON file and return its fields, or null if absent. */
function parseCase(path: string): {
  visits: number;
  avg_session_min: number;
} | null {
  try {
    const raw = readFileSync(path, 'utf8').trim();
    const obj = JSON.parse(raw);
    return {
      visits: obj.visits,
      avg_session_min: obj.avg_session_min,
    };
  } catch {
    return null;
  }
}

/** Score a fixture case. */
function scoreCase(caseFile: string): number {
  const caseFields = parseCase(caseFile);
  if (caseFields === null) return 0;
  const { visits, avg_session_min } = caseFields;
  const total = visits * avg_session_min;
  const minutes = Math.round(total);
  if (minutes === 0) return 0;
  return Math.round(100 * minutes / (60 * minutes));
}

/** Build the answer text. */
function buildAnswer(caseFile: string): string {
  const score = scoreCase(caseFile);
  return `Minutes: ${score}`;
}

const dir = (() => {
  const dir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  try {
    mkdirSync(dir, { recursive: true });
  } catch {
    const cwd = process.cwd();
    mkdirSync(cwd, { recursive: true });
    return cwd;
  }
  return dir;
})();

// When a fixture case is mounted, write the answer named after it.
// Otherwise write entry.txt.
const fixture = tryReadDirectory(INPUT_DIR)?.filter((f) => f.endsWith('.in'));
const id = fixture?.[0]?.slice(0, -'.in'.length);
if (id) {
  writeFileSync(join(dir, `${id}.out`), buildAnswer(join(INPUT_DIR, `${id}.in`)), 'utf8');
} else {
  writeFileSync(join(dir, 'entry.txt'), 'I am writing this entry, and here is the answer.', 'utf8');
}
