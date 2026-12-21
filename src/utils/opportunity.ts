import { ADAPTATION_RULES, ALL_SKILLS, NEED_OPTIONS, type AdaptationRule, type NeedKey } from '../data/adaptationCatalog';
import { allStructures } from '../data/qadirinData';
import type { PublishedOffer, SharedPassport, Structure, StructureCategory } from '../types';
import { profileOf } from './cv';
import { searchPlaces } from './placeSearch';
import { terms } from './terms';

export type Level = '' | 'none' | 'bac' | 'bac2' | 'bac3'; // '' = the ad does not say
export type Access = 'ok' | 'barrier' | 'unknown';

export interface Opportunity {
  title: string;
  skills: string[];
  level: Level;
  access: Record<NeedKey, Access>;
  physical: boolean; // standing, heavy loads, driving: no standard adaptation answers these
}

export interface Person {
  needs: NeedKey[];
  skills: string[];
  education: string; // key of EDUCATION_LEVELS, '' = not answered
  regionCode: string;
  city: string;
}

export interface Plan {
  ready: NeedKey[];
  adapt: { need: NeedKey; rules: AdaptationRule[] }[];
  ask: { need: NeedKey; rules: AdaptationRule[] }[];
  haveSkills: string[];
  missingSkills: string[];
  degree: 'ok' | 'gap' | 'unknown';
  physical: boolean;
}

const NEEDS = NEED_OPTIONS.map((n) => n.id);

// Written for text already simplified by terms(): lower case, no accents, no punctuation. Each entry starts a word.
const SKILL_WORDS: Record<string, string> = {
  Excel: 'excel|tableur|اكسيل|اكسل',
  Comptabilité: 'comptab|facturation|accounting|محاسب|فواتير',
  'Gestion administrative': 'administrati|secretariat|assistante? de direction|اداري|سكرتار',
  'Communication écrite': 'communication ecrite|redaction|redactionnel|written|كتابي',
  'Gestion réclamations': 'reclamation|service client|relation client|customer (service|support)|شكاي|خدمه الزبناء',
  Organisation: 'organis|تنظيم',
  Rigueur: 'rigueur|rigoureu|attention to detail|دقه',
  'Base numérique': 'informatique|bureautique|saisie|ordinateur|computer|حاسوب|معلوميات',
  'Design graphique': 'graphi|infograph|photoshop|canva|تصميم',
  'Développement web': 'developpeur|developpement web|javascript|web developer|برمجه|مطور',
  Accueil: 'accueil|reception|استقبال',
  Vente: 'vente|vendeu|commercial|sales|بيع|بائع|مبيعات',
  Couture: 'coutur|confection|sewing|خياط',
  Artisanat: 'artisan|حرفي|صناعه تقليديه',
  Cuisine: 'cuisin|patiss|cook|طبخ|طباخ',
  Agriculture: 'agricol|agriculture|farm|فلاح',
};

// [what blocks, what already helps]
const SIGNALS: Record<NeedKey, [blocks: string, helps: string]> = {
  mobility_ramp: ['etage|escalier|marches(?! public)|stairs|طابق|درج(?= |$)', 'plain pied|rampe|rez de chaussee|ascenseur|fauteuil roulant|step free|ground floor|elevator|ولوجيات|مصعد|منحدر'],
  sanitary_pmr: ['^$', 'sanitaires? (adapte|accessible)|toilettes? (adapte|accessible)|accessible (restroom|toilet)|مرافق صحيه مهياه'],
  hearing_written: ['telephon|appels|phone|call cent|centre d appel|هاتف|مكالمات', 'chat|e mail|email|courriel|communication ecrite|whatsapp|كتابي|دردشه|بريد الكتروني'],
  visual_screen: ['papier|formulaires? manuscrit|paper|ورقي', 'lecteur d ecran|nvda|wcag|screen reader|قاري الشاشه'],
  flexible_remote: ['presentiel|sur site|sur place|on site|حضوري', 'teletravail|hybride|a distance|horaires? (flexible|amenage)|remote|hybrid|flexible hours|عن بعد|توقيت مرن'],
  simple_onboarding: ['diplome|bac(?= |$)|baccalaureat|licence|master|degree|دبلوم|شهاده|باك|اجازه', 'debutant|formation assuree|formation interne|no experience|بدون تجربه|تكوين داخلي'],
};

const NEGATION = '(?:pas (?:de |d )?|sans |aucune? |non |no |without |بدون |لا يوجد |دون )';

/** "Sans escalier" helps while "pas de télétravail" blocks: a negation turns the word around. */
function access(text: string, [blocks, helps]: [string, string]): Access {
  const found = (words: string, negated: boolean) =>
    [...text.matchAll(new RegExp(`(?<=^| )(${NEGATION})?(?:ال|بال|و|وال|لل)?(?:${words})`, 'g'))].some((m) => Boolean(m[1]) === negated);
  const good = found(helps, false) || found(blocks, true);
  const bad = found(blocks, false) || found(helps, true);
  return good === bad ? 'unknown' : good ? 'ok' : 'barrier';
}

const starts = (text: string, words: string) => new RegExp(`(?:^| )(?:ال|بال|و|وال|لل)?(?:${words})`).test(text);

/** Read any job ad (French, Arabic, English) with word rules: nothing is guessed, what is not written stays "unknown". */
export function readAd(ad: string): Opportunity {
  const text = terms(ad);
  const noDegree = starts(text, `${NEGATION}(?:diplome|degree|دبلوم|شهاده)`);
  const level: Level = noDegree ? 'none'
    : starts(text, 'bac 2|bts|dts|dut|technicien specialise|باك 2') ? 'bac2'
    : starts(text, 'bac 3|bac 4|bac 5|licence|master|ingenieur|bachelor|باك 3|باك 5|اجازه|ماستر') ? 'bac3'
    : starts(text, 'bac(?= |$)|baccalaureat|باك|بكالوريا') ? 'bac'
    : '';
  return {
    title: ad.split('\n').map((line) => line.trim()).find(Boolean)?.slice(0, 80) ?? '',
    skills: ALL_SKILLS.filter((skill) => starts(text, SKILL_WORDS[skill])),
    level,
    access: Object.fromEntries(NEEDS.map((need) => [need, access(text, SIGNALS[need])])) as Record<NeedKey, Access>,
    physical: starts(text, 'debout|port de charge|charges lourdes|manutention|permis de conduire|standing|heavy lift|driving licen|وقوف|حمل الاثقال|رخصه السياقه'),
  };
}

export function fromOffer(offer: PublishedOffer, title: string): Opportunity {
  const declared = (value: PublishedOffer['accessRamp']): Access => (value === 'confirmed' ? 'ok' : value === 'unavailable' ? 'barrier' : 'unknown');
  return {
    title,
    skills: offer.skills,
    level: offer.diploma,
    access: {
      mobility_ramp: declared(offer.accessRamp),
      sanitary_pmr: declared(offer.accessSanitary),
      hearing_written: declared(offer.accessWritten),
      flexible_remote: declared(offer.accessRemote),
      visual_screen: declared(offer.accessScreen),
      simple_onboarding: declared(offer.accessOnboarding),
    },
    physical: false,
  };
}

export function personOf(passport?: SharedPassport): Person {
  const profile = profileOf(passport);
  return {
    needs: NEEDS.filter((need) => passport?.needs.includes(need)),
    skills: passport?.skills ?? [],
    education: profile.educationLevel,
    regionCode: profile.regionCode,
    city: passport?.city ?? '',
  };
}

const RANK: Record<string, number> = { none: 0, primary: 0, middle: 0, vocational: 1, bac: 2, bac2: 3, bac3: 4 };

export function buildPlan(job: Opportunity, person: Person): Plan {
  const having = (status: Access) => person.needs.filter((need) => job.access[need] === status);
  const withRules = (need: NeedKey) => ({ need, rules: ADAPTATION_RULES.filter((rule) => rule.need === need) });
  return {
    ready: having('ok'),
    adapt: having('barrier').map(withRules),
    ask: having('unknown').map(withRules),
    haveSkills: job.skills.filter((skill) => person.skills.includes(skill)),
    missingSkills: job.skills.filter((skill) => !person.skills.includes(skill)),
    degree: job.level === 'none' ? 'ok' : !job.level || !(person.education in RANK) ? 'unknown' : RANK[person.education] >= RANK[job.level] ? 'ok' : 'gap',
    physical: job.physical && person.needs.includes('mobility_ramp'),
  };
}

/** The closest open place of one type: the person's city first, then a place in the region that can be called. */
export function helpNear(category: StructureCategory, person: Pick<Person, 'city' | 'regionCode'>): Structure | undefined {
  const open = allStructures.filter((s) => s.category === category && s.operational !== false && (!person.regionCode || s.regionCode === person.regionCode));
  const local = person.city ? searchPlaces(open, person.city) : [];
  const choices = local.length ? local : person.regionCode ? open : [];
  return choices.find((s) => s.phone) ?? choices[0];
}

/** Best first: skills already there, same region, then the fewest things to change. */
export function rankOffers(offers: PublishedOffer[], person: Person): { offer: PublishedOffer; plan: Plan }[] {
  const score = ({ offer, plan }: { offer: PublishedOffer; plan: Plan }) =>
    (3 * plan.haveSkills.length) / Math.max(1, offer.skills.length) +
    (person.regionCode && offer.regionCode === person.regionCode ? 2 : 0) -
    plan.adapt.length - plan.ask.length / 2 - (plan.degree === 'gap' ? 2 : 0);
  return offers
    .map((offer) => ({ offer, plan: buildPlan(fromOffer(offer, offer.title), person) }))
    .sort((a, b) => score(b) - score(a));
}
