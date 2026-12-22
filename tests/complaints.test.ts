import { expect, test } from 'bun:test';
import { COMPLAINT_CATEGORIES, COMPLAINT_STATUS } from '../src/data/complaints';
import { allStructures } from '../src/data/qadirinData';

test('the database accepts exactly the answers of the complaint form, for every listed place', async () => {
  const sql = await Bun.file('supabase/migrations/20261222111856_complaints.sql').text();
  const listed = (start: string) => [...sql.slice(sql.indexOf(start) + start.length).split(')')[0].matchAll(/'([^']+)'/g)].map((m) => m[1]).sort();
  expect(listed('category in (')).toEqual(Object.keys(COMPLAINT_CATEGORIES).sort());
  expect(listed('status in (')).toEqual(Object.keys(COMPLAINT_STATUS).sort());
  const place = new RegExp(sql.match(/place_id ~ '([^']+)'/)![1]);
  expect(allStructures.filter((s) => !place.test(s.id))).toEqual([]);
});
