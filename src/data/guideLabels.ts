import type { Demarche, Lang } from '../types';
import { copyFor } from '../i18n';

const titles: Record<string, string> = {
  'idarati-2033': 'Medical certificate confirming disability',
  'sp-626': 'Disability card',
  'sp-625': 'Apply for disability support from the ministry',
  'idarati-808': 'Extend CNOPS health cover for children with disabilities',
  'idarati-816': 'CNOPS co-payment exemption for long-term illness or disability',
  'idarati-96': 'Customs exemption for an adapted vehicle',
  'idarati-1130': 'Customs exemption for an adapted vehicle',
  'idarati-1429':
    'Customs exemption for donations to the state and public-interest associations, including utility vehicles',
  'idarati-1782': 'Individual approval of an adapted vehicle',
  'idarati-1934': 'Customs exemption for imported wheelchairs',
  'idarati-216': 'CNSS family allowances (permanent incapacity above 70%)',
  'sp-297': 'Processing disability pension claims',
  'sp-299': 'Periodic proof of life for pension recipients (old age, disability, survivors)',
  'sp-300': 'Periodic proof of life for disability pension recipients',
};
const countries: Record<string, string> = {
  'Pays-Bas': 'Netherlands',
  Québec: 'Quebec',
  Libye: 'Libya',
  Danemark: 'Denmark',
  Suède: 'Sweden',
  Belgique: 'Belgium',
  Espagne: 'Spain',
  Allemagne: 'Germany',
  Tunisie: 'Tunisia',
};
export function procedureTitle(item: Demarche, lang: Lang) {
  if (lang === 'ar') return item.titleAr;
  if (lang === 'fr') return item.titleFr;
  if (titles[item.id]) return titles[item.id];
  if (item.category === 'education') return 'University support person authorisation · ' + item.org;
  const country = item.titleFr.match(/Maroc - (.+)\)/)?.[1];
  if (country) return 'Disability pension (Morocco – ' + (countries[country] ?? country) + ')';
  if (item.titleFr.startsWith('Rente accident')) return 'Work injury annuity (incapacity ≥ 10%)';
  if (item.titleFr.startsWith('Capital accident')) return 'Work injury lump sum (incapacity below 10%)';
  return item.titleFr;
}

// Keep the exact source wording available alongside the short translation.
export function filingPlace(item: Demarche, lang: Lang) {
  const l = copyFor(lang);
  if (lang === 'ar' && !item.id.startsWith('sp-')) return item.deposit;
  if (item.category === 'education')
    return l(
      'Établissement universitaire concerné',
      'المؤسسة الجامعية المعنية',
      'Relevant university institution',
    );
  if (item.category === 'health_amo')
    return l('Délégations régionales de la CNOPS', 'المندوبيات الجهوية للصندوق', 'CNOPS regional offices');
  if (item.category === 'social_cnss') {
    if (item.deposit.includes('الشغل'))
      return l(
        'Ministère du Travail et de l’Insertion professionnelle',
        'وزارة الشغل والإدماج المهني',
        'Ministry of Labour and Professional Integration',
      );
    return item.id.startsWith('sp-')
      ? l('Agences de la CNSS', 'وكالات الصندوق الوطني للضمان الاجتماعي', 'CNSS branches')
      : l(
          'Directions régionales et agences de la CNSS',
          'المديريات الجهوية ووكالات الصندوق',
          'CNSS regional offices and branches',
        );
  }
  const byId: Record<string, string> = {
    'idarati-2033': l(
      'Hôpitaux et centres hospitaliers régionaux et provinciaux',
      'المستشفيات والمراكز الاستشفائية الجهوية والإقليمية',
      'Hospitals and regional and provincial hospital centres',
    ),
    'idarati-96': l(
      'Administration des douanes et impôts indirects',
      'إدارة الجمارك والضرائب غير المباشرة',
      'Customs and Indirect Taxes Administration',
    ),
    'idarati-1130': l(
      'Ministère de la Solidarité, du Développement social, de l’Égalité et de la Famille',
      'وزارة التضامن والتنمية الاجتماعية والمساواة والأسرة',
      'Ministry of Solidarity, Social Development, Equality and Family',
    ),
    'idarati-1429': l(
      'Directions provinciales des douanes',
      'المديريات الإقليمية للجمارك',
      'Provincial customs offices',
    ),
    'idarati-1782': l(
      'Centre national d’essais et d’homologation',
      'المركز الوطني لإجراء الاختبارات والتصديق',
      'National testing and approval centre',
    ),
    'idarati-1934': l(
      'Bureaux ordonnateurs des douanes',
      'مكاتب الأمر بالصرف للجمارك',
      'Customs authorising offices',
    ),
  };
  return byId[item.id] ?? item.deposit;
}
