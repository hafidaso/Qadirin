import { expect, test } from 'bun:test';
import { QUICK_QUESTIONS, allStructures, getAssistantAnswer } from '../src/data/qadirinData';
import { matchesSearch } from '../src/utils/discovery';
import { answerPlace, searchPlaces } from '../src/utils/placeSearch';

const top = (query: string) => searchPlaces(allStructures, query)[0];

test('places are found by several words, in French, Arabic or English', () => {
  for (const query of ['hôpital Rabat', 'rabat hopital', 'مستشفى الرباط', 'المستشفى في الرباط', 'hospital rabat']) {
    expect([query, top(query)?.category, top(query)?.city]).toEqual([query, 'hospital', 'Rabat']);
  }
  for (const query of ['طنجه', 'Tangier']) expect(top(query)?.city).toStartWith('Tanger');
  expect(top('maison de jeunes Ouarzazate')?.category).toBe('mjcc');
  expect(searchPlaces(allStructures, 'zzzz')).toHaveLength(0);
});

test('places in the city come before the rest of its region', () => {
  expect(searchPlaces(allStructures, 'Fes').slice(0, 10).map((s) => s.city).every((c) => /^f[eè]s$/i.test(c))).toBe(true);
});

test('search ignores accents, hamza, the article and word order, not missing words', () => {
  expect(matchesSearch('الحصول على بطاقة الشخص في وضعية إعاقة', 'اعاقة بطاقه')).toBe(true);
  expect(matchesSearch('Exonération de véhicule', 'vehicule exoneration')).toBe(true);
  expect(matchesSearch('Exonération de véhicule', 'vehicule rabat')).toBe(false);
  expect(matchesSearch('Formation professionnelle', 'fes')).toBe(false);
});

test('the assistant answers about the city that was asked', () => {
  expect(answerPlace('أين مركز COAPH في أكادير؟', 'ar')?.text).toContain('0700099425');
  expect(answerPlace('où est le centre COAPH à Rabat', 'fr')?.text).toContain('0600-059095');
  expect(answerPlace('أين مركز COAPH بطنجة؟', 'ar')?.text).toContain('لا تتضمن بياناتنا');
  expect(answerPlace('Comment obtenir la carte à Rabat ?', 'fr')).toBeNull();
  expect(getAssistantAnswer('مركز').id).toBe('default');
});

test('rounded phone numbers from the source file are not shown', () => {
  expect(allStructures.filter((s) => /0{6}$/.test(s.phone) || s.phone === '212')).toHaveLength(0);
});

test('each quick question gets its own answer', () => {
  const ids = ['ouarzazate-coaph', 'midelt', 'concours', 'carte', 'tanger'];
  for (const lang of ['fr', 'ar', 'en'] as const) {
    expect(QUICK_QUESTIONS.map((q) => (answerPlace(q[lang], lang) ? 'place' : getAssistantAnswer(q[lang]).id))).toEqual(ids);
  }
});
