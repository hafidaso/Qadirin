import { allStructures, regionalStats } from '../data/qadirinData';
import type { RegionStat, Structure } from '../types';
import { terms } from './discovery';

// The youth-centre file and the COAPH file spell or group some provinces differently (left: youth centres, right: COAPH).
const SAME_PROVINCE = new Map(
  [
    ['ابن سليمان', 'بنسليمان'], ['س.البرنوصي زناتة', 'سيدي البرنوصي'], ['ابن مسيك مولاي رشيد', 'بنمسيك'],
    ['عين الشق الحي الحسني', 'عين الشق'], ['الدار البيضاء آنفا', 'انفا'], ['د.المستقلة تواكة', 'الرباط'],
    ['تزنيت', 'تيزنيت'], ['يفرن', 'إفران'], ['م,يعقوب', 'مولاي يعقوب'], ['فكيك', 'فجيج- بوعرفة'],
    ['الناضور', 'الناظور'], ['اسا/الزاك', 'أسا'], ['سيدي ايفني', 'سيدي إفني'], ['الفقيه بنصالح', 'الفقيه بن صالح'],
  ].map(([youth, coaph]) => [terms(youth), terms(coaph)])
);

const FRENCH_NAMES: Record<string, string> = {
  'طنجة أصيلة': 'Tanger-Assilah', 'الحسيمة': 'Al Hoceïma', 'شفشاون': 'Chefchaouen', 'وزان': 'Ouezzane',
  'المضيق الفنيدق': 'M’diq-Fnideq', 'الفحص أنجرة': 'Fahs-Anjra', 'سيدي بنور': 'Sidi Bennour',
  'الحاجب': 'El Hajeb', 'صفرو': 'Sefrou', 'ميدلت': 'Midelt',
};

export interface UncoveredProvince {
  nameAr: string;
  nameFr: string;
  regionCode: string;
  /** Open youth centres that could host an orientation desk, towns first. */
  hosts: Structure[];
  closed: number;
}

export interface RegionGap extends RegionStat {
  uncovered: UncoveredProvince[];
}

/** Crosses two data.gov.ma files: provinces that have youth centres but no COAPH centre. */
export function uncoveredProvinces(structures: Structure[] = allStructures): UncoveredProvince[] {
  const served = new Set(structures.filter((s) => s.category === 'coaph').map((s) => terms(s.province)));
  const youth = structures.filter((s) => s.category === 'mjcc');
  return [...new Set(youth.map((s) => s.province))]
    .filter((name) => !served.has(SAME_PROVINCE.get(terms(name)) ?? terms(name)))
    .map((name) => {
      const centres = youth.filter((s) => s.province === name);
      return {
        nameAr: name,
        nameFr: FRENCH_NAMES[name] ?? name,
        regionCode: centres[0].regionCode,
        hosts: centres.filter((s) => s.operational).sort((a, b) => Number(b.milieu === 'Urbain') - Number(a.milieu === 'Urbain')),
        closed: centres.filter((s) => !s.operational).length,
      };
    })
    .sort((a, b) => b.hosts.length - a.hosts.length);
}

/** Every region with its uncovered provinces, most employees per centre first. */
export function regionGaps(): RegionGap[] {
  const uncovered = uncoveredProvinces();
  return regionalStats.regions
    .map((r) => ({ ...r, uncovered: uncovered.filter((p) => p.regionCode === r.code) }))
    .sort((a, b) => (b.employeesPerCoaph ?? 0) - (a.employeesPerCoaph ?? 0));
}
