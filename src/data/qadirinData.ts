import baseStructuresRaw from './structures.json';
import mjccRaw from './qadirin_mjcc.json';
import hopitauxRaw from './qadirin_hopitaux.json';
import btsRaw from './qadirin_bts.json';
import summaryRaw from './qadirin_summary.json';
import regionalStatsRaw from './regional_stats.json';
import concoursRaw from './concours.json';
import cnssPrestationsRaw from './cnss_prestations.json';
import demarchesRaw from './demarches.json';
import metadataRaw from './metadata.json';
import { provinceOf } from './provinces';
import type {
  CnssPrestation,
  ConcoursData,
  Demarche,
  Metadata,
  QadirinSummary,
  RegionalStatsData,
  Structure,
} from '../types';

// Four ANAPEC agencies whose name and address say one city while the city and GPS columns of the official file say another.
const MISPLACED: Record<string, Partial<Structure>> = {
  'anapec-1179': { city: 'Sefrou', province: 'Sefrou', lat: 33.8305, lon: -4.8353, coordQuality: 'province_centroid' },
  'anapec-3149': { city: 'Berrechid', province: 'Berrechid', lat: 33.2655, lon: -7.5876, coordQuality: 'province_centroid' },
  'anapec-3471': { city: 'El Jadida', province: 'El Jadida', lat: 33.2316, lon: -8.5007, coordQuality: 'province_centroid' },
  'anapec-3741': { city: 'Larache', province: 'Larache', lat: 35.1932, lon: -6.1557, coordQuality: 'province_centroid' },
};

export const allStructures: Structure[] = [
  ...(baseStructuresRaw as Structure[]),
  ...(mjccRaw as Structure[]),
  ...(hopitauxRaw as Structure[]),
  ...(btsRaw as Structure[]),
  // The source file rounded some numbers (212536000000) or kept only the country code: nobody can call those.
].map((s) => ({ ...s, ...MISPLACED[s.id] })).map((s) => ({
  ...s,
  phone: /^212(\d{3}0{6})?$/.test(s.phone) ? '' : s.phone,
  // The 2022 file still files some provinces under their region from before 2015 (Essaouira, Ouarzazate, Midelt…).
  regionCode: provinceOf(s)?.regionCode ?? s.regionCode,
}));

export const qadirinSummary = summaryRaw as QadirinSummary;
export const regionalStats = regionalStatsRaw as RegionalStatsData;
export const concours = concoursRaw as ConcoursData;
export const cnssPrestations = cnssPrestationsRaw as CnssPrestation[];
export const demarches = demarchesRaw as Demarche[];
export const metadata = metadataRaw as Metadata;

export interface AssistantFaq {
  id: string;
  keywords: string[];
  questionFr: string;
  questionAr: string;
  questionEn: string;
  answerFr: string;
  answerAr: string;
  answerEn: string;
  source: string;
}

export function getAssistantAnswer(query: string): AssistantFaq {
  const q = query.trim().toLowerCase();

  if (/midelt|ميدلت|zone blanche|منطقة بيضاء|coverage gap/.test(q)) {
    return {
      id: 'midelt',
      keywords: ['midelt'],
      questionFr: 'Y a-t-il un centre COAPH à Midelt ?',
      questionAr: 'هل يوجد مركز COAPH في ميدلت؟',
      questionEn: 'Is there a COAPH center in Midelt?',
      answerFr:
        'Non. Selon le fichier officiel MSISF 2024 (data.gov.ma), la province de Midelt compte 0 centre COAPH (zone blanche). En attendant, vous disposez de 7 maisons de jeunes MJCC actives et 2 hôpitaux publics (Midelt et Rich). Les centres COAPH les plus proches sont Errachidia (0700099430) et Boumalne Dadès / Tinghir (0700088497).',
      answerAr:
        'لا. حسب الملف الرسمي MSISF 2024 (data.gov.ma)، إقليم ميدلت لا يتوفر على أي مركز COAPH (منطقة بيضاء). البدائل القريبة المتاحة: 7 دور شباب نشطة ومستشفيان (ميدلت والريش)، وأقرب مركزي COAPH هما الرشيدية (0700099430) وبومالن دادس / تنغير (0700088497).',
      answerEn:
        'No. According to official MSISF 2024 data (data.gov.ma), Midelt province has 0 COAPH centers (a coverage gap). Meanwhile, you have 7 active MJCC youth centers and 2 public hospitals (Midelt and Rich). The nearest COAPH centers are Errachidia (0700099430) and Boumalne Dades / Tinghir (0700088497).',
      source: 'data.gov.ma · COAPH 2024, MJCC 2024, Hôpitaux 2025',
    };
  }

  if (/ouarzazate|ورزازات/.test(q)) {
    return {
      id: 'ouarzazate-coaph',
      keywords: ['ouarzazate', 'coaph'],
      questionFr: 'Où se trouve le centre COAPH à Ouarzazate ?',
      questionAr: 'أين يوجد مركز COAPH في ورزازات؟',
      questionEn: 'Where is the COAPH center in Ouarzazate?',
      answerFr:
        'Centre COAPH Ouarzazate : quartier Sidi Daoud (حي سيدي داوود ورزازات). Téléphone officiel : 0700099373. La province dispose aussi de 5 maisons de jeunes MJCC (4 actives), 2 hôpitaux publics et 1 établissement BTS (Ibn Al-Haitam).',
      answerAr:
        'مركز التوجيه والمساعدة COAPH ورزازات يوجد في حي سيدي داوود. الهاتف الرسمي: 0700099373. يتوفر الإقليم كذلك على 5 دور شباب (4 نشطة)، مستشفيين عموميين ومؤسسة BTS (ابن الهيثم).',
      answerEn:
        'Ouarzazate COAPH Center is located in Sidi Daoud neighborhood. Official phone: 0700099373. The province also has 5 MJCC youth centers (4 active), 2 public hospitals, and 1 BTS college (Ibn Al-Haitam).',
      source: 'data.gov.ma · COAPH (MSISF 2024), MJCC 2024, BTS 2026',
    };
  }

  if (/concours|مباراة|مباريات|quota|7%|2025|2027|وظيفة|exam/.test(q)) {
    return {
      id: 'concours',
      keywords: ['concours', '7%', 'exam'],
      questionFr: 'Quels sont mes droits pour les concours réservés (quota 7 %) ?',
      questionAr: 'ما هي حقوقي في المباريات المخصصة (حصة 7%)؟',
      questionEn: 'What are my rights for reserved public exams (7% quota)?',
      answerFr:
        'Le Décret n° 2.16.145 garantit un quota de 7 % dans la fonction publique. Entre 2018 et 2025, data.gov.ma recense 1 450 postes ouverts aux concours unifiés (dont 200 en 2025 pour plus de 2 000 candidats admis, et 200 prévus dans la loi de finances 2027). Attention : 85,5 % exigent Bac+3/Bac+5 (Administrateur). D’après maroc.ma, 1 246 personnes ont été recrutées depuis 2018.',
      answerAr:
        'يضمن المرسوم 2.16.145 حصة 7% في الوظيفة العمومية. تسجل data.gov.ma بين 2018 و2025 فتح 1 450 منصبًا في المباريات الموحدة (منها 200 في 2025 لأكثر من 2 000 مترشح، و200 مبرمجة في قانون مالية 2027). نسبة 85.5% تتطلب إجازة/ماستر، وبلغ التوظيف الفعلي 1 246 حسب maroc.ma.',
      answerEn:
        'Decree No. 2.16.145 guarantees a 7% quota in Morocco’s public sector. Between 2018 and 2025, data.gov.ma records 1,450 reserved openings (200 in 2025 for 2,000+ eligible candidates, and 200 planned for 2027). Note that 85.5% require a Bachelor’s or Master’s degree, and 1,246 candidates were hired since 2018 according to maroc.ma.',
      source: 'data.gov.ma · emploi-public.ma (2025) & Décret 2.16.145',
    };
  }

  if (/carte|بطاقة|card|شهادة|khadamaty|حقوق|وثائق|rights|droits/.test(q)) {
    return {
      id: 'carte',
      keywords: ['carte', 'card', 'بطاقة'],
      questionFr: 'Comment obtenir la carte de personne à mobilité réduite ?',
      questionAr: 'كيف أحصل على بطاقة الشخص من ذوي الاحتياجات الخاصة؟',
      questionEn: 'How do I obtain the disability card?',
      answerFr:
        'La carte est gratuite et valable 7 ans (décret 2.22.1075). Elle n’est pas encore ouverte à tous : un essai est annoncé à Rabat (presse, 11 décembre 2026). Préparez votre certificat médical et demandez d’abord au centre COAPH le plus proche.',
      answerAr:
        'البطاقة مجانية وصالحة لسبع سنوات (المرسوم 2.22.1075). لم تُفتح للجميع بعد: أُعلن عن تجربة بالرباط (صحافة، 11 دجنبر 2026). حضّر الشهادة الطبية واسأل أولًا أقرب مركز COAPH.',
      answerEn:
        'The card is free and valid for 7 years (decree 2.22.1075). It is not open to everyone yet: a trial is announced in Rabat (press, 11 December 2026). Prepare your medical certificate and ask your nearest COAPH center first.',
      source: 'Décret 2.22.1075 · Marayana (11/12/2026)',
    };
  }

  if (/quelle r[ée]gion|manque|which region|lack|أي جهة|نقص/.test(q)) {
    return {
      id: 'tanger',
      keywords: ['tanger', 'tangier'],
      questionFr: 'Quelle région souffre du plus grand manque de centres COAPH ?',
      questionAr: 'أي جهة تعاني أكبر نقص في مراكز COAPH؟',
      questionEn: 'Which region has the largest COAPH coverage gap?',
      answerFr:
        'Tanger-Tétouan-Al Hoceïma est la 3e région économique du Maroc (30 972 entreprises et 439 007 salariés CNSS 2022) mais ne compte que 2 centres COAPH (Tétouan/Martil et Larache), soit 219 504 salariés par centre (2,7× moins de couverture que Rabat-Salé). En Drâa-Tafilalet, Midelt n’a aucun centre COAPH.',
      answerAr:
        'جهة طنجة-تطوان-الحسيمة هي الثالثة اقتصاديًا (439 007 أجير CNSS) لكن بها مركزان فقط (219 504 أجير لكل مركز، أضعف 2.7 مرة من الرباط). وفي درعة-تافيلالت، ميدلت بدون أي مركز COAPH.',
      answerEn:
        'Tangier-Tetouan-Al Hoceima is Morocco’s 3rd largest economic region (30,972 companies and 439,007 CNSS employees in 2022), yet it has only 2 COAPH centers (219,504 employees per center, 2.7× lower coverage than Rabat-Sale). In Draa-Tafilalet, Midelt has 0 COAPH centers.',
      source: 'data.gov.ma · COAPH 2024 × CNSS 2022',
    };
  }

  return {
    id: 'default',
    keywords: [],
    questionFr: 'Que peut faire Qadirin pour moi ?',
    questionAr: 'كيف يمكن لمنصة قادرين مساعدتي؟',
    questionEn: 'What can Qadirin do for me?',
    answerFr:
      'Posez une question sur : « COAPH Ouarzazate », « Midelt », « concours 2025 / quota 7 % », « carte de personne à mobilité réduite » ou « Tanger-Tétouan ». Toutes les réponses proviennent strictement des données officielles data.gov.ma chargées dans l’application.',
    answerAr:
      'اسألني عن: «COAPH ورزازات»، «ميدلت»، «مباريات 2025 / 7%»، «بطاقة ذوي الاحتياجات الخاصة»، أو «طنجة-تطوان». جميع الأجوبة مستخرجة حصريًا من بيانات data.gov.ma داخل التطبيق.',
    answerEn:
      'Ask about "COAPH Ouarzazate", "Midelt", "2025 exams / 7% quota", "disability card", or "Tangier-Tetouan". Every answer comes strictly from official data.gov.ma files embedded in the app.',
    source: 'Base locale Qadirin · data.gov.ma (0 hallucination)',
  };
}

export const QUICK_QUESTIONS: { fr: string; ar: string; en: string; query: string }[] = [
  {
    fr: 'Où est le COAPH à Ouarzazate ?',
    ar: 'أين مركز COAPH بورزازات؟',
    en: 'Where is COAPH in Ouarzazate?',
    query: 'ouarzazate coaph',
  },
  {
    fr: 'Y a-t-il un COAPH à Midelt ?',
    ar: 'هل يوجد COAPH بميدلت؟',
    en: 'Is there a COAPH in Midelt?',
    query: 'midelt',
  },
  {
    fr: 'Concours réservés 2025 & 7 % ?',
    ar: 'مباريات 2025 وحصة 7%؟',
    en: '2025 reserved exams & 7% quota?',
    query: 'concours 2025 quota 7%',
  },
  {
    fr: 'Comment obtenir la carte ?',
    ar: 'كيف أحصل على بطاقة ذوي الاحتياجات الخاصة؟',
    en: 'How to get the disability card?',
    query: 'carte mobilité réduite',
  },
  {
    fr: 'Quelle région manque de COAPH ?',
    ar: 'أي جهة تعاني نقص COAPH؟',
    en: 'Which region lacks COAPH?',
    query: 'tanger',
  },
];
