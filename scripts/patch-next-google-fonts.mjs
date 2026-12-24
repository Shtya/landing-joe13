#!/usr/bin/env node
/**
 * Keeps `next build` from failing at random on Google fonts.
 *
 * Google sometimes answers with font addresses that have no file extension
 * (https://fonts.gstatic.com/l/font?kit=...). Next 14.2.5 reads the extension without checking,
 * so the build stops with "Cannot read properties of null (reading '1')" in `next/font`.
 * Those files are woff2, which is what this falls back to.
 *
 * Idempotent, and never fails the install: if Next's code changed, it only logs a warning.
 */
import { readFile, writeFile } from 'fs/promises';

const file = new URL('../node_modules/next/dist/compiled/@next/font/dist/google/loader.js', import.meta.url);
const BEFORE = '.exec(googleFontFileUrl)[1];';
const AFTER = ".exec(googleFontFileUrl)?.[1] ?? 'woff2';";

try {
  const source = await readFile(file, 'utf8');
  if (source.includes(AFTER)) console.log('[patch-next-fonts] already applied');
  else if (source.split(BEFORE).length !== 2) console.warn('[patch-next-fonts] Next changed; not applied');
  else {
    await writeFile(file, source.replace(BEFORE, AFTER));
    console.log('[patch-next-fonts] applied');
  }
} catch (error) {
  console.warn('[patch-next-fonts] skipped:', error.message);
}
