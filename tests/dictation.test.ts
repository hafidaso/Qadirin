import { afterEach, expect, test } from 'bun:test';
import { heardText, startDictation } from '../src/utils/dictation';

const said = (...parts: string[]) => parts.map((transcript) => [{ transcript }]);
const scope = globalThis as unknown as { window?: unknown };
const before = scope.window;
afterEach(() => { scope.window = before; });

test('sentences are joined, and repeated beginnings are kept once', () => {
  expect(heardText(said('Où est le COAPH', ' à Midelt ?'))).toBe('Où est le COAPH à Midelt ?');
  expect(heardText(said('أين', 'أين يوجد', 'أين يوجد المركز'))).toBe('أين يوجد المركز');
  expect(heardText(said(''))).toBe('');
});

test('a recording gives its text once, a cancelled one gives nothing, and problems are named', () => {
  let rec: any;
  scope.window = { webkitSpeechRecognition: class { constructor() { rec = this; } start() {} stop() { this.onend(); } abort() { this.onend(); } onend() {} } };
  const ends: unknown[][] = [];
  const record = () => startDictation('ar', () => {}, (...end) => ends.push(end));

  const sent = record();
  expect(rec.lang).toBe('ar-MA');
  rec.onresult({ results: said('سلام') });
  sent?.stop();
  rec.onend();
  expect(ends.splice(0)).toEqual([['سلام', undefined]]);

  const cancelled = record();
  rec.onresult({ results: said('سلام') });
  cancelled?.cancel();
  expect(ends).toEqual([]);

  record();
  rec.onerror({ error: 'not-allowed' });
  rec.onend();
  scope.window = {};
  record();
  expect(ends).toEqual([['', 'blocked'], ['', 'unsupported']]);
});
