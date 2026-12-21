import { useCallback, useEffect, useState } from 'react';
import type {
  AccessibilityReport,
  AccommodationStatus,
  AccountRole,
  CurrentUser,
  PublishedOffer,
  SharedPassport,
} from '../types';

const STORAGE_KEY = 'qadirin_live_state_v1';

export interface QadirinLiveState {
  passports: SharedPassport[];
  reports: AccessibilityReport[];
  offers: PublishedOffer[];
  lastSyncAt: string;
}

export const DEMO_PASSPORT: SharedPassport = {
  id: 'qdr-hiba-01',
  createdAt: '2026-12-21T09:15:00Z',
  candidateDisplayName: 'Hiba',
  city: 'Ouarzazate',
  diplomaLabel: 'Bac+1 · Faculté Polydisciplinaire de Ouarzazate',
  skills: ['Excel', 'Gestion administrative', 'Communication écrite'],
  needs: ['mobility_ramp', 'sanitary_pmr', 'flexible_remote'],
  note: 'Souhaite un stage ou premier emploi accessible au rez-de-chaussée ou avec ascenseur.',
  targetEmployerId: 'emp-draa-tech',
  shareEnabled: true,
  employerStatus: 'reviewing',
  employerReply: '',
  needResponses: {
    mobility_ramp: 'pending',
    sanitary_pmr: 'pending',
    flexible_remote: 'pending',
  },
  profile: {
    filledBy: 'self',
    ageRange: '18-24',
    phone: '',
    regionCode: 'DRT',
    educationLevel: 'bac',
    languages: ['ar', 'fr'],
    experiences: [
      {
        role: 'Bénévole administrative (exemple)',
        place: 'Association locale, Ouarzazate',
        period: '2025',
        description: 'Saisie des inscriptions sur Excel et réponses aux e-mails.',
      },
    ],
    summary: 'Organisée et à l’aise à l’écrit, je cherche un premier emploi administratif.',
    targetJob: 'Assistante administrative',
    targetCity: 'Ouarzazate',
    workMode: 'hybrid',
    showToCompanies: false,
    wantsAssociationHelp: false,
    allowStatistics: false,
    showNeedsInCv: false,
  },
};

const DEFAULT_STATE: QadirinLiveState = {
  passports: [DEMO_PASSPORT],
  reports: [
    {
      id: 'rep-01',
      structureId: 'coaph-59',
      structureName: 'COAPH Ouarzazate (Sidi Daoud)',
      province: 'Ouarzazate',
      regionCode: 'DRT',
      createdAt: '2026-12-20T14:30:00Z',
      reporterLabel: 'Hiba (exemple)',
      q1StepFree: true,
      q2ElevatorOrGround: true,
      q3SanitaryPmr: false,
      q4SignageContrast: true,
      q5WrittenOrLsm: false,
      comment: 'Accueil au rez-de-chaussée praticable en fauteuil, sanitaires PMR à vérifier.',
      status: 'declared',
    },
    {
      id: 'rep-02',
      structureId: 'handicap_assoc-1',
      structureName: 'Fondation Lalla Asmae Pour Les Enfants Sourds',
      province: 'Rabat',
      regionCode: 'RSK',
      createdAt: '2026-12-19T11:00:00Z',
      reporterLabel: 'Association partenaire',
      q1StepFree: true,
      q2ElevatorOrGround: true,
      q3SanitaryPmr: true,
      q4SignageContrast: true,
      q5WrittenOrLsm: true,
      comment: 'Signalétique contrastée et accompagnement en langue des signes confirmés.',
      status: 'verified',
      validatorName: 'COAPH Rabat',
      validatorNote: 'Vérifié lors de la visite de terrain (exemple de démonstration).',
      validatedAt: '2026-12-20T10:00:00Z',
    },
  ],
  offers: [
    {
      id: 'off-1',
      title: 'Stagiaire assistante administrative',
      company: 'Atlas Solidaire Services (démo)',
      city: 'Ouarzazate',
      regionCode: 'DRT',
      contract: 'Stage pré-embauche · 2 500 MAD',
      salary: '2 500 MAD',
      diploma: 'bac2',
      skills: ['Excel', 'Gestion administrative', 'Communication écrite'],
      accessRamp: 'confirmed',
      accessSanitary: 'to_verify',
      accessWritten: 'confirmed',
      accessRemote: 'confirmed',
      createdAt: '2026-12-18T10:00:00Z',
      isDemo: true,
    },
    {
      id: 'off-2',
      title: 'Agent service client (chat & e-mail)',
      company: 'Sud Connect Digital (démo)',
      city: 'Errachidia / Hybride',
      regionCode: 'DRT',
      contract: 'CDI · 4 500 MAD',
      salary: '4 500 MAD',
      diploma: 'bac2',
      skills: ['Communication écrite', 'Gestion réclamations', 'Excel'],
      accessRamp: 'confirmed',
      accessSanitary: 'confirmed',
      accessWritten: 'confirmed',
      accessRemote: 'confirmed',
      createdAt: '2026-12-17T10:00:00Z',
      isDemo: true,
    },
    {
      id: 'off-3',
      title: 'Agent back-office & archivage (sans diplôme)',
      company: 'Oasis Logistique (démo)',
      city: 'Midelt / Télétravail partiel',
      regionCode: 'DRT',
      contract: 'ANAPEC / CDD · 3 500 MAD',
      salary: '3 500 MAD',
      diploma: 'none',
      skills: ['Organisation', 'Rigueur', 'Base numérique'],
      accessRamp: 'to_verify',
      accessSanitary: 'to_verify',
      accessWritten: 'confirmed',
      accessRemote: 'confirmed',
      createdAt: '2026-12-16T10:00:00Z',
      isDemo: true,
    },
  ],
  lastSyncAt: '2026-12-21T19:50:00Z',
};

export const DEMO_USERS: Record<AccountRole, CurrentUser> = {
  jeune: {
    role: 'jeune',
    name: 'Hiba',
    org: 'Ouarzazate · Drâa-Tafilalet',
    regionCode: 'DRT',
    email: 'hiba@demo.qadirin.ma',
  },
  employer: {
    role: 'employer',
    name: 'Atlas Solidaire Services',
    org: 'Employeur partenaire · Ouarzazate',
    regionCode: 'DRT',
    email: 'rh@atlas-solidaire.ma',
  },
  association: {
    role: 'association',
    name: 'COAPH Drâa-Tafilalet',
    org: 'Validation terrain · Ouarzazate',
    regionCode: 'DRT',
    email: 'coaph-dt@qadirin.ma',
  },
  decider: {
    role: 'decider',
    name: 'Direction Régionale & MSISF',
    org: 'Pilotage inclusion & zones blanches',
    regionCode: 'ALL',
    email: 'pilotage@qadirin.ma',
  },
  opendata: {
    role: 'opendata',
    name: 'Connecteur data.gov.ma',
    org: 'Synchronisation & republication ODbL',
    regionCode: 'ALL',
    email: 'opendata@qadirin.ma',
  },
};

// Earlier versions saved the visitor's own passport over the demo one: give it back its own identity.
function splitFromDemo(passports: SharedPassport[]): SharedPassport[] {
  const identity = (p: SharedPassport) =>
    JSON.stringify([p.candidateDisplayName.replace(' (Ouarzazate)', ''), p.city, p.diplomaLabel, p.skills, p.needs]);
  return passports.flatMap((p) => {
    // A demo passport with a profile was saved by this version: edits made in Hiba's demo account stay there.
    if (p.id !== DEMO_PASSPORT.id || p.origin || p.profile) return [p];
    if (identity(p) === identity(DEMO_PASSPORT)) return [{ ...p, candidateDisplayName: DEMO_PASSPORT.candidateDisplayName, profile: DEMO_PASSPORT.profile }];
    return [{ ...p, id: `qdr-${Date.now().toString(36)}`, origin: 'mine' as const }, DEMO_PASSPORT];
  });
}

function loadInitial(): QadirinLiveState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as QadirinLiveState;
      if (parsed.passports && parsed.reports && parsed.offers) {
        return { ...parsed, passports: splitFromDemo(parsed.passports) };
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_STATE;
}

export function useQadirinStore() {
  const [state, setState] = useState<QadirinLiveState>(loadInitial);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const addOrUpdatePassport = useCallback((passport: SharedPassport) => {
    setState((prev) => {
      const exists = prev.passports.some((p) => p.id === passport.id);
      return {
        ...prev,
        passports: exists
          ? prev.passports.map((p) => (p.id === passport.id ? passport : p))
          : [passport, ...prev.passports],
      };
    });
  }, []);

  const removePassport = useCallback((id: string) => {
    setState((prev) => ({ ...prev, passports: prev.passports.filter((p) => p.id !== id) }));
  }, []);

  const importPassport = useCallback((passport: SharedPassport) => {
    setState((prev) => {
      const known = prev.passports.find((p) => p.id === passport.id);
      if (known?.origin === 'mine') return prev;
      const { employerStatus, employerReply, needResponses } = known ?? passport;
      const merged = { ...passport, employerStatus, employerReply, needResponses };
      return { ...prev, passports: [merged, ...prev.passports.filter((p) => p.id !== passport.id)] };
    });
  }, []);

  const respondToPassport = useCallback(
    (
      passportId: string,
      status: SharedPassport['employerStatus'],
      reply: string,
      needResponses: Record<string, AccommodationStatus>
    ) => {
      setState((prev) => ({
        ...prev,
        passports: prev.passports.map((p) =>
          p.id === passportId
            ? { ...p, employerStatus: status, employerReply: reply, needResponses }
            : p
        ),
      }));
    },
    []
  );

  const submitReport = useCallback((report: Omit<AccessibilityReport, 'id' | 'createdAt' | 'status'>) => {
    const created: AccessibilityReport = {
      ...report,
      id: `rep-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString(),
      status: 'declared',
    };
    setState((prev) => ({
      ...prev,
      reports: [created, ...prev.reports],
    }));
    return created;
  }, []);

  const moderateReport = useCallback(
    (reportId: string, status: 'verified' | 'rejected', validatorName: string, note: string) => {
      setState((prev) => ({
        ...prev,
        reports: prev.reports.map((r) =>
          r.id === reportId
            ? {
                ...r,
                status,
                validatorName,
                validatorNote: note,
                validatedAt: new Date().toISOString(),
              }
            : r
        ),
      }));
    },
    []
  );

  const publishOffer = useCallback((offer: Omit<PublishedOffer, 'id' | 'createdAt'>) => {
    const created: PublishedOffer = {
      ...offer,
      id: `off-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      offers: [created, ...prev.offers],
    }));
    return created;
  }, []);

  const markSyncedNow = useCallback(() => {
    setState((prev) => ({ ...prev, lastSyncAt: new Date().toISOString() }));
  }, []);

  const resetDemo = useCallback(() => {
    setState(DEFAULT_STATE);
  }, []);

  return {
    state,
    addOrUpdatePassport,
    removePassport,
    importPassport,
    respondToPassport,
    submitReport,
    moderateReport,
    publishOffer,
    markSyncedNow,
    resetDemo,
  };
}
