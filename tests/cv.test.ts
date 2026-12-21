import { expect, test } from 'bun:test';
import { EMPTY_PROFILE } from '../src/data/profileOptions';
import type { SharedPassport } from '../src/types';
import { cvLanguages, cvMissing, cvNeeds } from '../src/utils/cv';
import { encodePassport } from '../src/utils/passportLink';

const person = (profile = {}): SharedPassport => ({
  id: 'x', createdAt: '', candidateDisplayName: 'A', city: '', diplomaLabel: '', skills: [], needs: ['mobility_ramp'], note: '',
  targetEmployerId: '', shareEnabled: true, employerStatus: 'reviewing', employerReply: '', needResponses: {},
  profile: { ...EMPTY_PROFILE, languages: ['fr', 'sign'], phone: '0612345678', ageRange: '25-34', ...profile },
});

test('the CV reveals needs and sign language only when the person chooses to', () => {
  expect(cvNeeds(person(), 'fr')).toEqual([]);
  expect(cvLanguages(person(), 'fr')).toEqual(['Français']);
  expect(cvNeeds(person({ showNeedsInCv: true }), 'fr')).toHaveLength(1);
  expect(cvLanguages(person({ showNeedsInCv: true }), 'fr')).toHaveLength(2);
});

test('the shared link never carries phone or age', () => {
  const content = Buffer.from(encodePassport(person()), 'base64url').toString();
  expect(content).not.toContain('0612345678');
  expect(content).not.toContain('25-34');
});

test('passports saved before the unified form still work', () => {
  const old = { ...person(), profile: undefined };
  expect(cvLanguages(old, 'ar')).toEqual([]);
  expect(cvMissing(old).length).toBeGreaterThan(0);
});
