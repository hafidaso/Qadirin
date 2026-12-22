import type { Lang } from '../types';
import { loadAfter, openingOrder, type RegionGap } from './coverage';

/** The spoken tour of the 3D map. The audio script reads the same texts, so change them here only. */
export function mapTour(regions: RegionGap[]): { region: string; plan?: boolean; text: Record<Lang, string> }[] {
  const worst = regions[0];
  const order = openingOrder(regions);
  const all = new Set(order.map((s) => s.province.nameFr));
  // Plain digits: voices read "98 700" better without a separator.
  const round = (n: number, to: number) => Math.round(n / to) * to;
  const [people, before, after] = [round(worst.people, 1000), round(worst.peoplePerCentre, 100), round(loadAfter(worst, all), 100)];
  return [
    {
      region: '',
      text: {
        fr: 'Voici le Maroc. Plus une région est haute, plus chaque centre d’orientation a de personnes à servir. En orange, les provinces qui n’ont aucun centre.',
        ar: 'هذا هو المغرب. كلما ارتفعت الجهة، زاد عدد الأشخاص لكل مركز توجيه. وباللون البرتقالي، الأقاليم التي ليس فيها أي مركز.',
        en: 'This is Morocco. The higher a region, the more people each orientation centre has to serve. In orange, the provinces with no centre at all.',
      },
    },
    {
      region: worst.code,
      text: {
        fr: `Le plus grand manque est ici : ${worst.nameFr}. ${worst.coaphCount} centres pour environ ${people} personnes à mobilité réduite, soit près de ${before} personnes par centre.`,
        ar: `أكبر نقص يوجد هنا: جهة ${worst.nameAr}. عدد المراكز ${worst.coaphCount} فقط، لحوالي ${people} شخص من ذوي الاحتياجات الخاصة، أي حوالي ${before} شخص لكل مركز.`,
        en: `The biggest gap is here: ${worst.nameFr}. ${worst.coaphCount} centres for about ${people} people with disabilities, close to ${before} people per centre.`,
      },
    },
    {
      region: '',
      plan: true,
      text: {
        fr: `Ouvrons un point d’accueil dans chacune de ces ${order.length} provinces, dans des maisons de jeunes déjà ouvertes. La région la plus chargée descend à environ ${after} personnes par centre.`,
        ar: `لنفتح شباكًا في كل إقليم من هذه الأقاليم، وعددها ${order.length}، داخل دور شباب مفتوحة أصلًا. ينخفض العدد في هذه الجهة إلى حوالي ${after} شخص لكل مركز.`,
        en: `Let us open a desk in each of these ${order.length} provinces, inside youth centres that are already open. That region drops to about ${after} people per centre.`,
      },
    },
    {
      region: '',
      text: {
        fr: 'À vous de décider. Cliquez sur une province orange pour construire votre propre plan, puis téléchargez-le.',
        ar: 'القرار لكم الآن. اضغطوا على أي إقليم برتقالي لبناء خطتكم، ثم حمّلوها.',
        en: 'Now it is your decision. Click any orange province to build your own plan, then download it.',
      },
    },
  ];
}
