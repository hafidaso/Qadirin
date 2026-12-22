import type { Lang } from '../types';

export interface TtsClipDef {
  id: string;
  texts: Record<Lang, string>;
}

/**
 * 11 core natural TTS scripts for Qadirin · قادرين (FR / AR / EN).
 */
export const TTS_CLIPS: Record<string, TtsClipDef> = {
  welcome_gateway: {
    id: 'welcome_gateway',
    texts: {
      fr: 'Bienvenue sur Qadirin. Les droits existent, nous les rendons atteignables. Touchez le grand bouton pour accéder directement aux aides, aux centres proches et à votre profil, sans créer de compte.',
      ar: 'مرحبًا بكم في منصة قادرين. الحقوق موجودة، ونحن نجعلها في المتناول. اضغط على الزر الرئيسي للوصول مباشرةً إلى حقوقك، والمراكز القريبة، وملفك المهني بدون إنشاء حساب.',
      en: 'Welcome to Qadirin. Rights exist, and we make them reachable. Tap the main button to access your rights, nearby support centers, and your profile with no account required.',
    },
  },
  jeune_home: {
    id: 'jeune_home',
    texts: {
      fr: 'Choisissez ce que vous voulez faire maintenant : connaître vos droits, trouver un centre près de chez vous, préparer votre profil, voir les offres, ou poser une question.',
      ar: 'اختر ما تريد فعله الآن: معرفة حقوقك، إيجاد أقرب مركز، تجهيز ملفك المهني، تصفح فرص الشغل، أو طرح سؤال.',
      en: 'Choose what you would like to do: learn about your rights, find a center near you, create your profile, browse jobs, or ask a question.',
    },
  },
  map_intro: {
    id: 'map_intro',
    texts: {
      fr: 'Voici les centres d’orientation, les maisons de jeunes, les formations et les hôpitaux près de chez vous. Choisissez votre ville dans la liste, ou affichez la carte si vous avez du réseau.',
      ar: 'هذه أقرب مراكز التوجيه ودور الشباب والتكوين والمستشفيات. اختر مدينتك من القائمة أو افتح الخريطة.',
      en: 'Here are the support centers, youth houses, training institutes, and hospitals near you. Pick your city from the fast list, or switch to the map anytime.',
    },
  },
  passport_intro: {
    id: 'passport_intro',
    texts: {
      fr: 'Remplissez un seul formulaire en six étapes pour créer votre CV et votre profil. Vous pouvez vous arrêter et continuer plus tard. Aucun diagnostic médical n’est demandé.',
      ar: 'املأ استمارة واحدة من ست خطوات لإنشاء سيرتك الذاتية وملفك المهني. يمكنك التوقف والمتابعة لاحقًا، ولا نطلب أي تشخيص طبي.',
      en: 'Fill in one form in six steps to create your CV and your profile. You can stop and continue later. No medical diagnosis is ever required.',
    },
  },
  offers_intro: {
    id: 'offers_intro',
    texts: {
      fr: 'Retrouvez ici des offres de démonstration. Les anciens concours réservés sont dans les archives : ils sont terminés.',
      ar: 'ستجد هنا عروض عمل تجريبية. أما المباريات المخصصة السابقة فهي في الأرشيف لأنها انتهت.',
      en: 'Find demo jobs here. Past reserved competitions are in the archive because they are over.',
    },
  },
  'faq_ouarzazate-coaph': {
    id: 'faq_ouarzazate-coaph',
    texts: {
      fr: 'À Ouarzazate, le centre COAPH se trouve au quartier Sidi Daoud. Téléphone officiel : 07 00 09 93 73.',
      ar: 'في ورزازات، يوجد مركز COAPH بحي سيدي داوود. الهاتف الرسمي: 0700099373.',
      en: 'In Ouarzazate, the COAPH center is located in Sidi Daoud neighborhood. Official phone number: 07 00 09 93 73.',
    },
  },
  faq_midelt: {
    id: 'faq_midelt',
    texts: {
      fr: 'Non, Midelt n’a pas encore de centre COAPH. En attendant, vous avez 7 maisons de jeunes actives et 2 hôpitaux publics. Le COAPH le plus proche est à Errachidia.',
      ar: 'لا يوجد مركز COAPH في ميدلت حاليًا. تتوفر 7 دور شباب نشطة ومستشفيان، وأقرب مركز COAPH يوجد في الرشيدية.',
      en: 'No, Midelt currently has no COAPH center. You still have 7 active youth centers and 2 public hospitals. The nearest COAPH center is in Errachidia.',
    },
  },
  faq_concours: {
    id: 'faq_concours',
    texts: {
      fr: 'Le décret 2-16-145 garantit un quota de 7 pour cent. Entre 2018 et 2025, 1 450 postes ont été ouverts aux concours unifiés, et 200 postes sont prévus en 2027.',
      ar: 'يضمن المرسوم 2.16.145 حصة 7 بالمئة. بين 2018 و2025 فُتح 1 450 منصبًا في المباريات الموحدة، و200 منصب مبرمج في 2027.',
      en: 'Decree 2-16-145 guarantees a 7 percent public-sector quota. Between 2018 and 2025, 1,450 reserved positions were opened, with 200 more planned for 2027.',
    },
  },
  faq_carte: {
    id: 'faq_carte',
    texts: {
      fr: 'La carte de personne à mobilité réduite est gratuite et valable 7 ans. Elle n’est pas encore ouverte à tous : demandez d’abord au COAPH le plus proche.',
      ar: 'بطاقة الشخص من ذوي الاحتياجات الخاصة مجانية وصالحة 7 سنوات. لم تُفتح للجميع بعد: اسأل أولًا أقرب مركز COAPH.',
      en: 'The disability card is free and valid for 7 years. It is not open to everyone yet: ask your nearest COAPH center first.',
    },
  },
  faq_tanger: {
    id: 'faq_tanger',
    texts: {
      fr: 'Tanger-Tétouan-Al Hoceïma est la troisième région économique du Maroc, mais ne compte que 2 centres COAPH pour 439 007 salariés CNSS.',
      ar: 'جهة طنجة-تطوان-الحسيمة هي الثالثة اقتصاديًا، لكن فيها مركزان فقط لـ 439 007 أجير CNSS.',
      en: 'Tangier-Tetouan-Al Hoceima is Morocco’s third largest economy, yet it has only 2 COAPH centers for 439,007 CNSS-registered employees.',
    },
  },
  faq_default: {
    id: 'faq_default',
    texts: {
      fr: 'Posez une question sur Ouarzazate, Midelt, les concours réservés, ou la carte de personne à mobilité réduite. Je réponds uniquement avec les données officielles data.gov.ma.',
      ar: 'اسألني عن ورزازات، ميدلت، المباريات المخصصة، أو بطاقة ذوي الاحتياجات الخاصة. أجيب فقط من بيانات data.gov.ma الرسمية.',
      en: 'Ask about Ouarzazate, Midelt, reserved public exams, or the disability card. Every answer comes strictly from official data.gov.ma datasets.',
    },
  },
};
