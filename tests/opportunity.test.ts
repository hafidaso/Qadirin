import { expect, test } from 'bun:test';
import { buildPlan, helpNear, readAd, type Person } from '../src/utils/opportunity';

const person: Person = { needs: ['mobility_ramp', 'hearing_written', 'flexible_remote'], skills: ['Excel'], education: 'bac', regionCode: 'DRT', city: 'Midelt' };

test('a real-looking ad becomes barriers, open questions and missing skills', () => {
  const job = readAd('Assistant(e) administratif(ve)\nBureau au 2e étage, présentiel. Traitement des appels téléphoniques, Excel. Bac+2 exigé.');
  const plan = buildPlan(job, person);
  expect(job.title).toBe('Assistant(e) administratif(ve)');
  expect(plan.adapt.map((a) => a.need).sort()).toEqual(['flexible_remote', 'hearing_written', 'mobility_ramp']);
  expect(plan.adapt.every((a) => a.rules.length > 0)).toBe(true);
  expect(plan.haveSkills).toEqual(['Excel']);
  expect(plan.missingSkills).toContain('Gestion administrative');
  expect(plan.degree).toBe('gap');
});

test('negations turn the meaning around', () => {
  expect(readAd('Entrée sans escalier').access.mobility_ramp).toBe('ok');
  expect(readAd('Pas de télétravail').access.flexible_remote).toBe('barrier');
  expect(readAd('Poste ouvert sans diplôme').level).toBe('none');
  expect(readAd('Poste ouvert sans diplôme').access.simple_onboarding).toBe('ok');
});

test('Arabic ads are read too, and what is not written stays unknown', () => {
  const job = readAd('مطلوب عون استقبال\nالعمل في الطابق الثاني، الرد على الهاتف، بدون دبلوم');
  expect(job.access.mobility_ramp).toBe('barrier');
  expect(job.access.hearing_written).toBe('barrier');
  expect(job.level).toBe('none');
  expect(job.skills).toContain('Accueil');
  expect(readAd('Vendeur').access.mobility_ramp).toBe('unknown');
  expect(readAd('Marchés publics, back-office').access.mobility_ramp).toBe('unknown');
  expect(readAd('Marchés publics, back-office').level).toBe('');
  expect(readAd('بيع').access.sanitary_pmr).toBe('unknown');
});

test('help is found in the city, else in the region, else nowhere', () => {
  expect(helpNear('anapec', person)?.regionCode).toBe('DRT');
  // The official file places a Berrechid agency in Ouarzazate.
  expect(helpNear('anapec', { city: 'Ouarzazate', regionCode: 'DRT' })?.nameFr).toContain('OUARZAZATE');
  expect(helpNear('coaph', person)?.regionCode).toBe('DRT');
  expect(helpNear('coaph', { city: '', regionCode: '' })).toBeUndefined();
});
