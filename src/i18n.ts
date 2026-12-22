import type { Lang, StructureCategory } from './types';

export interface TrText {
  fr: string;
  ar: string;
  en: string;
}

export function t(lang: Lang, text: TrText): string {
  return text[lang];
}

export const UI = {
  brandName: { fr: 'Qadirin', ar: 'قادرين', en: 'Qadirin' },
  brandSub: {
    fr: 'Nous sommes capables',
    ar: 'نحن قادرون',
    en: 'We are capable',
  },
  skipToContent: {
    fr: 'Aller au contenu principal',
    ar: 'انتقل إلى المحتوى الرئيسي',
    en: 'Skip to main content',
  },
  readAloud: { fr: 'Lire à voix haute', ar: 'قراءة صوتية', en: 'Read aloud' },
  aiNotice: { fr: 'Votre texte est envoyé à un service d’IA (Claude). N’écrivez ni nom, ni téléphone, ni information médicale.', ar: 'يُرسل نصك إلى خدمة ذكاء اصطناعي (Claude). لا تكتب اسمك أو هاتفك أو أي معلومة طبية.', en: 'Your text is sent to an AI service (Claude). Do not include names, phone numbers or medical information.' },
  voiceUnavailable: {
    fr: 'La voix n’est pas disponible pour une partie de ce texte. Réessayez plus tard.',
    ar: 'الصوت غير متاح لجزء من هذا النص. حاول لاحقًا.',
    en: 'The voice is not available for part of this text. Try again later.',
  },
  stopReading: { fr: 'Arrêter', ar: 'إيقاف', en: 'Stop' },
  contrast: { fr: 'Contraste élevé', ar: 'تباين عالٍ', en: 'High contrast' },
  textSize: { fr: 'Taille du texte', ar: 'حجم الخط', en: 'Text size' },
  categories: {
    coaph: { fr: 'Centres COAPH (80)', ar: 'مراكز COAPH (80)', en: 'COAPH centers (80)' },
    handicap_assoc: { fr: 'Associations pour personnes à mobilité réduite (47)', ar: 'جمعيات ذوي الاحتياجات الخاصة (47)', en: 'Disability associations (47)' },
    mjcc: { fr: 'Maisons de jeunes MJCC (687)', ar: 'دور الشباب MJCC (687)', en: 'Youth centers MJCC (687)' },
    ofppt: { fr: 'OFPPT / ISTA (157)', ar: 'التكوين المهني OFPPT (157)', en: 'OFPPT / ISTA training (157)' },
    anapec: { fr: 'Agences ANAPEC (109)', ar: 'وكالات أنابيك (109)', en: 'ANAPEC agencies (109)' },
    entraide: { fr: 'Entraide Nationale (100)', ar: 'التعاون الوطني (100)', en: 'Entraide Nationale (100)' },
    hospital: { fr: 'Hôpitaux publics (184)', ar: 'المستشفيات العمومية (184)', en: 'Public hospitals (184)' },
    bts: { fr: 'Centres BTS 2026 (50)', ar: 'مؤسسات BTS 2026 (50)', en: 'BTS colleges 2026 (50)' },
  } as Record<StructureCategory, TrText>,
  mySpace: { fr: 'Mon espace', ar: 'فضائي الشخصي', en: 'My space' },
};

// Short form for inline editorial copy. All three translations are required.
export const copyFor = (lang: Lang) => (fr: string, ar: string, en: string) => t(lang,{fr,ar,en});
