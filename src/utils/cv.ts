import { NEED_OPTIONS } from '../data/adaptationCatalog';
import { EMPTY_PROFILE, LANGUAGES } from '../data/profileOptions';
import { t, type TrText } from '../i18n';
import type { CandidateProfile, Lang, SharedPassport } from '../types';

export function profileOf(p?: SharedPassport): CandidateProfile {
  return { ...EMPTY_PROFILE, ...p?.profile };
}

// Needs and sign language can reveal a disability: both stay out of the CV unless the person opts in.
export function cvNeeds(p: SharedPassport, lang: Lang): string[] {
  if (!profileOf(p).showNeedsInCv) return [];
  return NEED_OPTIONS.filter((n) => p.needs.includes(n.id)).map((n) => t(lang, n.label));
}

export function cvLanguages(p: SharedPassport, lang: Lang): string[] {
  const profile = profileOf(p);
  return profile.languages.filter((id) => LANGUAGES[id] && (id !== 'sign' || profile.showNeedsInCv)).map((id) => t(lang, LANGUAGES[id]));
}

export function cvMissing(p: SharedPassport): TrText[] {
  const profile = profileOf(p);
  const missing: TrText[] = [];
  if (!profile.phone) missing.push({ fr: 'Un numéro de téléphone pour vous joindre', ar: 'رقم هاتف للتواصل معك', en: 'A phone number to reach you' });
  if (!profile.targetJob) missing.push({ fr: 'Le travail que vous cherchez', ar: 'العمل الذي تبحث عنه', en: 'The job you are looking for' });
  if (!profile.summary) missing.push({ fr: 'Une ou deux phrases de présentation', ar: 'جملة أو جملتان للتعريف بنفسك', en: 'One or two sentences about you' });
  if (!profile.experiences.length) missing.push({ fr: 'Une expérience : stage, bénévolat, aide familiale…', ar: 'تجربة: تدريب، تطوع، مساعدة العائلة…', en: 'One experience: internship, volunteering, family help…' });
  else if (profile.experiences.some((e) => !e.description)) missing.push({ fr: 'Ce que vous faisiez dans chaque expérience', ar: 'ما كنت تفعله في كل تجربة', en: 'What you did in each experience' });
  if (!p.skills.length) missing.push({ fr: 'Vos compétences', ar: 'مهاراتك', en: 'Your skills' });
  if (!profile.languages.length) missing.push({ fr: 'Vos langues', ar: 'لغاتك', en: 'Your languages' });
  return missing;
}
