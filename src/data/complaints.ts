import { allStructures } from './qadirinData';
import type { TrText } from '../i18n';
import type { Lang } from '../types';

export interface Complaint {
  id: string;
  place_id: string;
  category: string;
  message: string;
  phone: string;
  status: 'sent' | 'in_progress' | 'closed';
  reply: string;
  created_at: string;
}

export const COMPLAINT_CATEGORIES: Record<string, TrText> = {
  access: { fr: 'Je n’ai pas pu entrer ou circuler', ar: 'لم أتمكن من الدخول أو التنقل داخل المكان', en: 'I could not get in or move around' },
  refusal: { fr: 'On a refusé de me recevoir ou de m’aider', ar: 'رفضوا استقبالي أو مساعدتي', en: 'They refused to see me or help me' },
  behaviour: { fr: 'On m’a mal traité(e)', ar: 'تعرضت لسوء المعاملة', en: 'I was treated badly' },
  service: { fr: 'Fermé, trop d’attente ou service absent', ar: 'مغلق أو انتظار طويل أو خدمة غير متوفرة', en: 'Closed, long wait or missing service' },
  information: { fr: 'Informations fausses ou pas claires', ar: 'معلومات خاطئة أو غير واضحة', en: 'Wrong or unclear information' },
  other: { fr: 'Autre problème', ar: 'مشكل آخر', en: 'Another problem' },
};

export const COMPLAINT_STATUS: Record<Complaint['status'], { label: TrText; tone: string }> = {
  sent: { label: { fr: 'Envoyée', ar: 'أُرسلت', en: 'Sent' }, tone: 'status-miss' },
  in_progress: { label: { fr: 'En cours de traitement', ar: 'قيد المعالجة', en: 'In progress' }, tone: 'status-warn' },
  closed: { label: { fr: 'Réponse donnée', ar: 'تم الرد', en: 'Answered' }, tone: 'status-ok' },
};

export function placeName(id: string, lang: Lang) {
  const place = allStructures.find((s) => s.id === id);
  if (!place) return id;
  const name = (lang === 'ar' && place.nameAr) || place.nameFr || place.nameAr;
  return place.city ? `${name} · ${place.city}` : name;
}
