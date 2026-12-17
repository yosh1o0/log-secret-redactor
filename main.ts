// Log secret redactor: mask API keys, emails and card numbers in order.
//
// The three passes run in the exact order the brief fixes — keys first,
// then emails on the result, then cards — because earlier replacements
// change what later patterns can match. Each pass is a single native
// regex replace over the whole text, which keeps the program to three
// linear scans with no per-line overhead. Input is the single file in
// /input and the sanitized text goes to the matching file in /output,
// byte for byte apart from the masks; stdin/stdout is the local fallback.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const KEY_RE = /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const CARD_RE = /\b(?:\d{4}[- ]?){3}\d{4}\b/g;

export function redact(text: string): string {
  // Cheap substring guards skip a full regex scan when a pattern cannot
  // possibly match; the pass order and semantics are unchanged.
  let out = text;
  if (out.includes('sk_') || out.includes('pk_') || out.includes('mfk_')) {
    out = out.replace(KEY_RE, '[KEY]');
  }
  if (out.includes('@')) {
    out = out.replace(EMAIL_RE, '[EMAIL]');
  }
  if (/[0-9]/.test(out)) {
    out = out.replace(CARD_RE, '[CARD]');
  }
  return out;
}

function main(): void {
  let names: string[] = [];
  try {
    names = readdirSync('/input').filter((name) => name.endsWith('.in')).sort();
  } catch {
    names = [];
  }
  if (names.length > 0) {
    const name = names[0];
    const text = readFileSync(join('/input', name), 'utf8');
    mkdirSync('/output', { recursive: true });
    writeFileSync(join('/output', name.slice(0, -3) + '.out'), redact(text));
  } else {
    const text = readFileSync(0, 'utf8');
    process.stdout.write(redact(text));
  }
}

main();
