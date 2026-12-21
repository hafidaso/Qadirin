import type { TrText } from '../i18n';
import type { CandidateProfile } from '../types';

export const EMPTY_PROFILE: CandidateProfile = {
  filledBy: 'self',
  ageRange: '',
  phone: '',
  regionCode: '',
  educationLevel: '',
  languages: [],
  experiences: [],
  summary: '',
  targetJob: '',
  targetCity: '',
  workMode: '',
  showToCompanies: false,
  wantsAssociationHelp: false,
  allowStatistics: false,
  showNeedsInCv: false,
};

type Options = Record<string, TrText>;

export const FILLED_BY: Options = {
  self: { fr: 'Moi-même', ar: 'أنا بنفسي', en: 'Myself' },
  family: { fr: 'Un membre de ma famille m’aide', ar: 'يساعدني أحد أفراد عائلتي', en: 'A family member is helping me' },
  association: { fr: 'Une association m’aide', ar: 'تساعدني جمعية', en: 'An association is helping me' },
};

export const AGE_RANGES: Options = {
  u18: { fr: 'Moins de 18 ans', ar: 'أقل من 18 سنة', en: 'Under 18' },
  '18-24': { fr: '18 à 24 ans', ar: 'من 18 إلى 24 سنة', en: '18 to 24' },
  '25-34': { fr: '25 à 34 ans', ar: 'من 25 إلى 34 سنة', en: '25 to 34' },
  '35-44': { fr: '35 à 44 ans', ar: 'من 35 إلى 44 سنة', en: '35 to 44' },
  '45-59': { fr: '45 à 59 ans', ar: 'من 45 إلى 59 سنة', en: '45 to 59' },
  '60+': { fr: '60 ans et plus', ar: '60 سنة فأكثر', en: '60 or over' },
};

export const EDUCATION_LEVELS: Options = {
  none: { fr: 'Sans diplôme', ar: 'بدون دبلوم', en: 'No degree' },
  primary: { fr: 'Primaire', ar: 'ابتدائي', en: 'Primary school' },
  middle: { fr: 'Collège', ar: 'إعدادي', en: 'Middle school' },
  vocational: { fr: 'Formation professionnelle', ar: 'تكوين مهني', en: 'Vocational training' },
  bac: { fr: 'Baccalauréat', ar: 'بكالوريا', en: 'Baccalaureate' },
  bac2: { fr: 'Bac+2', ar: 'باك+2', en: 'Two years after Bac' },
  bac3: { fr: 'Bac+3 ou plus', ar: 'باك+3 أو أكثر', en: 'Bachelor’s or higher' },
};

export const LANGUAGES: Options = {
  ar: { fr: 'Arabe / Darija', ar: 'العربية / الدارجة', en: 'Arabic / Darija' },
  zgh: { fr: 'Amazigh', ar: 'الأمازيغية', en: 'Amazigh' },
  fr: { fr: 'Français', ar: 'الفرنسية', en: 'French' },
  en: { fr: 'Anglais', ar: 'الإنجليزية', en: 'English' },
  es: { fr: 'Espagnol', ar: 'الإسبانية', en: 'Spanish' },
  sign: { fr: 'Langue des signes', ar: 'لغة الإشارة', en: 'Sign language' },
};

export const WORK_MODES: Options = {
  any: { fr: 'Peu importe', ar: 'لا يهم', en: 'No preference' },
  onsite: { fr: 'Sur place', ar: 'حضوري', en: 'On site' },
  remote: { fr: 'À distance', ar: 'عن بُعد', en: 'Remote' },
  hybrid: { fr: 'Hybride', ar: 'حضوري وعن بُعد', en: 'Hybrid' },
};
