import { expect, test } from 'bun:test';
import { NAV_MENUS } from '../src/data/navigation';
import { DEMO_OFFERS } from '../src/data/offerSheet';
import { allStructures } from '../src/data/qadirinData';

const query = (path: string) =>
  NAV_MENUS.flatMap((menu) => menu.links)
    .filter((link) => link.href.startsWith(`${path}?`))
    .map((link) => new URLSearchParams(link.href.split('?')[1]));

test('menu links that filter a page always find something', () => {
  const [offers] = query('#/emploi');
  expect(DEMO_OFFERS.some((offer) => offer.contract === offers.get('contrat'))).toBe(true);
  const [places] = query('#/lieux');
  for (const type of places.get('type')!.split(',')) expect(allStructures.some((s) => s.category === type)).toBe(true);
});
