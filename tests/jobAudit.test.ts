import { afterEach, expect, test } from 'bun:test';
import { auditAndRewriteJobAd } from '../src/utils/claudeClient';

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });
const answer = (body: object, status = 200) => {
  globalThis.fetch = (async () => Response.json(body, { status })) as unknown as typeof fetch;
};
const AD = 'Agent, présentiel strict 5 j/5 au 3e étage, téléphone obligatoire';

test('without Claude, every adjustment has an effort level and no amount of money', async () => {
  answer({ error: 'off' }, 503);
  for (const lang of ['fr', 'ar', 'en'] as const) {
    const { mode, adaptations } = await auditAndRewriteJobAd(AD, lang);
    expect(mode).toBe('local');
    expect(adaptations.map((a) => a.effort)).toEqual(['low', 'low', 'structural']);
    expect(JSON.stringify(adaptations)).not.toMatch(/MAD|DH|درهم/);
  }
});

test('an effort level that Claude invents is not shown', async () => {
  answer({ text: JSON.stringify({ barriers: [], rewrittenAd: 'x', adaptations: [{ action: 'a', effort: 'medium', reference: '' }, { action: 'b', effort: '2 000 MAD', reference: '' }] }) });
  const { mode, adaptations } = await auditAndRewriteJobAd(AD, 'fr');
  expect(mode).toBe('claude');
  expect(adaptations.map((a) => a.effort)).toEqual(['medium', undefined]);
});
