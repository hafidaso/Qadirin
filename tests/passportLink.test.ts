import { expect, test } from 'bun:test';
import QRCode from 'qrcode';
import type { SharedPassport } from '../src/types';
import { decodePassport, encodePassport } from '../src/utils/passportLink';

const passport: SharedPassport = {
  id: 'qdr-x1',
  createdAt: '',
  candidateDisplayName: 'سلمى É.',
  city: 'الدار البيضاء',
  diplomaLabel: 'بدون دبلوم',
  skills: ['Excel', 'Design graphique'],
  needs: ['mobility_ramp'],
  note: 'مرحبا 👋',
  targetEmployerId: '',
  shareEnabled: true,
  employerStatus: 'reviewing',
  employerReply: 'private reply',
  needResponses: {},
  origin: 'mine',
};
const token = (v: unknown) => Buffer.from(JSON.stringify(v)).toString('base64url');

test('a shared passport opens as the same person on another device', () => {
  const out = decodePassport(encodePassport(passport))!;
  for (const k of ['id', 'candidateDisplayName', 'city', 'diplomaLabel', 'skills', 'needs', 'note'] as const) {
    expect(out[k]).toEqual(passport[k]);
  }
  expect(out.origin).toBe('link');
  expect(out.employerReply).toBe('');
});

test('unreadable links are rejected and unknown values dropped', () => {
  for (const bad of ['qdr-hiba-01', '', '%%%', token({}), token(['id', 'n']), token(['id', 5, '', '', [], [], ''])]) {
    expect(decodePassport(bad)).toBeNull();
  }
  const out = decodePassport(token(['id', 'n', '', '', ['Excel', 'x', 3], ['diabetes'], '']))!;
  expect(out.skills).toEqual(['Excel']);
  expect(out.needs).toEqual([]);
});

test('the longest Arabic passport the form allows still fits in a QR code', () => {
  const max = { ...passport, candidateDisplayName: 'س'.repeat(60), city: 'س'.repeat(60), diplomaLabel: 'س'.repeat(120), note: 'س'.repeat(300) };
  const url = `https://qadirin.example.ma/#/passport/${encodePassport(max)}`;
  expect(() => QRCode.create(url, { errorCorrectionLevel: 'L' })).not.toThrow();
});
