import { expect, test } from 'bun:test';
// @ts-expect-error plain JavaScript module without types
import { refuseCall } from '../server/claudeProxy.mjs';

test('only this site may use the paid key, and not without limit', () => {
  const own = { origin: 'https://qadirin.vercel.app', host: 'qadirin.vercel.app', ip: '1.1.1.1' };
  expect(refuseCall({ ...own, origin: undefined }, 0)?.status).toBe(403);
  expect(refuseCall({ ...own, origin: 'https://other.example' }, 0)?.status).toBe(403);
  for (let i = 0; i < 20; i++) expect(refuseCall(own, i)).toBeNull();
  expect(refuseCall(own, 30)?.status).toBe(429);
  expect(refuseCall({ ...own, ip: '2.2.2.2' }, 30)).toBeNull();
  expect(refuseCall(own, 11 * 60 * 1000)).toBeNull();
});
