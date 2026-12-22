import type { TrText } from '../i18n';
import type { PublishedOffer } from '../types';

/**
 * The one job sheet every company fills in. Apart from the title and the tasks, every answer is a code from a list,
 * so offers from different companies can be counted and compared.
 */
export const DISABILITIES: Record<PublishedOffer['disabilities'][number], TrText> = {
  motor: { fr: 'Mobilité réduite', ar: 'احتياجات حركية', en: 'Physical disability' },
  visual: { fr: 'Déficience visuelle', ar: 'احتياجات بصرية', en: 'Visual disability' },
  hearing: { fr: 'Déficience auditive', ar: 'احتياجات سمعية', en: 'Hearing disability' },
  speech: { fr: 'Trouble de la parole', ar: 'صعوبة في النطق', en: 'Speech disability' },
  intellectual: { fr: 'Déficience intellectuelle', ar: 'احتياجات ذهنية', en: 'Intellectual disability' },
  psychosocial: { fr: 'Trouble psychique', ar: 'احتياجات نفسية', en: 'Psychosocial disability' },
};

export const CONTRACTS: Record<PublishedOffer['contract'], TrText> = {
  cdi: { fr: 'CDI', ar: 'عقد غير محدد المدة', en: 'Permanent contract' },
  cdd: { fr: 'CDD', ar: 'عقد محدد المدة', en: 'Fixed-term contract' },
  anapec: { fr: 'Contrat d’insertion ANAPEC', ar: 'عقد إدماج ANAPEC', en: 'ANAPEC integration contract' },
  internship: { fr: 'Stage pré-embauche', ar: 'تدريب قبل التوظيف', en: 'Pre-hire internship' },
};

export const DIPLOMAS: PublishedOffer['diploma'][] = ['none', 'bac', 'bac2', 'bac3'];

export const DEMO_OFFERS: PublishedOffer[] = [
  {
    id: 'off-1', title: 'Assistant(e) administratif(ve)', company: 'Atlas Solidaire Services (démo)', city: 'Ouarzazate', regionCode: 'DRT',
    tasks: 'Saisir les dossiers sur ordinateur, classer les documents et répondre aux e-mails.',
    disabilities: ['motor', 'hearing', 'speech'], contract: 'internship', workMode: 'hybrid', salary: 2500, posts: 1, diploma: 'bac2',
    skills: ['Excel', 'Gestion administrative', 'Communication écrite'],
    accessRamp: 'confirmed', accessSanitary: 'to_verify', accessScreen: 'to_verify', accessWritten: 'confirmed', accessRemote: 'confirmed', accessOnboarding: 'confirmed',
    createdAt: '2026-12-18T10:00:00Z', isDemo: true,
  },
  {
    id: 'off-2', title: 'Agent service client (chat et e-mail)', company: 'Sud Connect Digital (démo)', city: 'Errachidia', regionCode: 'DRT',
    tasks: 'Répondre aux clients par écrit, suivre les réclamations et noter les réponses. Aucun appel téléphonique.',
    disabilities: ['hearing', 'speech', 'motor'], contract: 'cdi', workMode: 'hybrid', salary: 4500, posts: 3, diploma: 'bac2',
    skills: ['Communication écrite', 'Gestion réclamations', 'Excel'],
    accessRamp: 'confirmed', accessSanitary: 'confirmed', accessScreen: 'to_verify', accessWritten: 'confirmed', accessRemote: 'confirmed', accessOnboarding: 'confirmed',
    createdAt: '2026-12-17T10:00:00Z', isDemo: true,
  },
  {
    id: 'off-3', title: 'Agent d’archivage', company: 'Oasis Logistique (démo)', city: 'Midelt', regionCode: 'DRT',
    tasks: 'Trier, étiqueter et ranger les documents, avec des consignes illustrées et un tuteur.',
    disabilities: ['intellectual', 'hearing', 'psychosocial'], contract: 'anapec', workMode: 'onsite', salary: 3500, posts: 2, diploma: 'none',
    skills: ['Organisation', 'Rigueur', 'Base numérique'],
    accessRamp: 'to_verify', accessSanitary: 'to_verify', accessScreen: 'unavailable', accessWritten: 'confirmed', accessRemote: 'unavailable', accessOnboarding: 'confirmed',
    createdAt: '2026-12-16T10:00:00Z', isDemo: true,
  },
  {
    id: 'off-4', title: 'Téléconseiller(ère)', company: 'Casa Écoute Services (démo)', city: 'Casablanca', regionCode: 'CAS',
    tasks: 'Répondre aux appels, renseigner les clients et remplir leur fiche avec un lecteur d’écran.',
    disabilities: ['visual', 'motor'], contract: 'cdi', workMode: 'remote', salary: 4800, posts: 4, diploma: 'bac',
    skills: ['Accueil', 'Gestion réclamations', 'Base numérique'],
    accessRamp: 'confirmed', accessSanitary: 'confirmed', accessScreen: 'confirmed', accessWritten: 'unavailable', accessRemote: 'confirmed', accessOnboarding: 'confirmed',
    createdAt: '2026-12-15T10:00:00Z', isDemo: true,
  },
  {
    id: 'off-5', title: 'Couturier(ère) en atelier', company: 'Coopérative Fil de Fès (démo)', city: 'Fès', regionCode: 'FMK',
    tasks: 'Assembler et finir des vêtements, assis à un poste fixe, avec des modèles à suivre.',
    disabilities: ['hearing', 'speech', 'intellectual'], contract: 'cdd', workMode: 'onsite', salary: 3400, posts: 2, diploma: 'none',
    skills: ['Couture', 'Rigueur'],
    accessRamp: 'confirmed', accessSanitary: 'confirmed', accessScreen: 'unavailable', accessWritten: 'confirmed', accessRemote: 'unavailable', accessOnboarding: 'confirmed',
    createdAt: '2026-12-14T10:00:00Z', isDemo: true,
  },
];

type OldOffer = Omit<PublishedOffer, 'contract' | 'salary'> & { contract: string; salary: string };

/** Offers saved on this device: the examples are renewed, and those published with the earlier, shorter form get the new fields. */
export function currentOffers(saved: (PublishedOffer | OldOffer)[]): PublishedOffer[] {
  const own = saved.filter((offer) => !offer.isDemo).map((offer): PublishedOffer =>
    typeof offer.salary === 'number' ? offer as PublishedOffer : {
      ...offer,
      tasks: '',
      disabilities: [],
      contract: 'cdi', // the only contract the earlier form could publish
      workMode: offer.accessRemote === 'confirmed' ? 'hybrid' : 'onsite',
      salary: Number(offer.salary.replace(/\D/g, '')),
      posts: 1,
      accessScreen: 'to_verify',
      accessOnboarding: 'to_verify',
    });
  return [...own, ...DEMO_OFFERS];
}
