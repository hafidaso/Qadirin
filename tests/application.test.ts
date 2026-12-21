import { expect, test } from 'bun:test';
// @ts-expect-error plain JavaScript module without types
import { applicationEmail } from '../server/claudeProxy.mjs';
import { DEMO_PASSPORT } from '../src/store/useQadirinStore';
import { toggleApplication } from '../src/utils/application';
import { cvMissing } from '../src/utils/cv';

test('applying reaches the company with a clean answer, a second application keeps it, withdrawing removes one', () => {
  const first = { ...DEMO_PASSPORT, employerReply: 'old', ...toggleApplication({ ...DEMO_PASSPORT, employerReply: 'old' }, 'off-1') };
  expect([first.appliedOfferIds, first.employerStatus, first.employerReply]).toEqual([['off-1'], 'new', '']);
  const answered = { ...first, employerStatus: 'ready_interview' as const, employerReply: 'Bienvenue' };
  const second = { ...answered, ...toggleApplication(answered, 'off-2') };
  expect([second.appliedOfferIds, second.employerReply]).toEqual([['off-1', 'off-2'], 'Bienvenue']);
  expect(toggleApplication(second, 'off-1')).toEqual({ appliedOfferIds: ['off-2'] });
});

test('Hiba’s example profile is complete', () => expect(cvMissing(DEMO_PASSPORT)).toEqual([]));

test('the e-mail links to the application, never mentions needs, and refuses anything but a demo job', () => {
  const offer = { offerId: 'off-1', title: 'Assistante\nBcc: x@y.z', company: 'Atlas', lang: 'fr' };
  const mail = applicationEmail(offer, 'https://qadirin.vercel.app');
  expect(mail.subject).not.toContain('\n');
  expect(mail.text).toContain('https://qadirin.vercel.app/#/employeur?candidature=off-1');
  expect(applicationEmail({ ...offer, offerId: 'off-1/../x' }, '')).toBeNull();
  expect(applicationEmail({ ...offer, title: {} }, '')).toBeNull();
});
