export type Lang = 'fr' | 'ar' | 'en';
export type FontScale = 'normal' | 'large' | 'xlarge';

export type AccountRole = 'jeune' | 'employer' | 'association' | 'decider';

export type StructureCategory =
  | 'coaph'
  | 'handicap_assoc'
  | 'mjcc'
  | 'ofppt'
  | 'anapec'
  | 'entraide'
  | 'hospital'
  | 'bts';

export interface Structure {
  id: string;
  category: StructureCategory;
  nameFr: string;
  nameAr: string;
  addressFr: string;
  addressAr: string;
  city: string;
  province: string;
  regionCode: string;
  regionFr?: string;
  phone: string;
  website?: string;
  email?: string;
  lat: number;
  lon: number;
  coordQuality: 'gps_exact' | 'province_centroid';
  pilotZone?: boolean;
  milieu?: string;
  yearOpened?: string;
  operational?: boolean;
  statusNote?: string;
  source: string;
  verificationStatus?: string;
}

export interface RegionStat {
  code: string;
  nameFr: string;
  nameAr: string;
  lat: number;
  lon: number;
  coaphCount: number;
  cnssEnterprises2022: number;
  cnssEmployees2022: number;
  enterprisesPerCoaph: number | null;
  employeesPerCoaph: number | null;
}

export interface RegionalStatsData {
  regions: RegionStat[];
  sectors2022: { sector: string; enterprises: number; employees: number; sharePct: number }[];
}

export interface CnssPrestation {
  name: string;
  group: string;
  isInvalidite: boolean;
  beneficiaries2021: number;
  beneficiaries2022: number;
  spendingMillionMad2021: number;
  spendingMillionMad2022: number;
  diffBeneficiariesPct: number | null;
  diffSpendingPct: number | null;
  avgMonthlyMad2021: number | null;
  avgMonthlyMad2022: number | null;
}

export interface ConcoursData {
  summary: {
    etatRows: number;
    etatPosts: number;
    etatPosts2018_2025: number;
    etablissementsRows: number;
    etablissementsPosts: number;
    etablissementsReservedPosts: number;
    collectivitesRows: number;
    collectivitesPosts: number;
    collectivitesReservedPosts: number;
    totalPublicPostsAll3: number;
    reservedLines: number;
    reservedPosts: number;
    shareOfEtatAllPct: number;
    shareOfEtat2018_2025Pct: number;
    shareOfAll3Pct: number;
    sorecFalsePositivesExcluded: number;
    dateRange: string;
  };
  timeline: { year: number; totalPostsEtat: number; reservedPosts: number; reservedPct: number; quotaTarget7Pct: number }[];
  grades: { grade: string; posts: number; sharePct: number }[];
  reservedRows: {
    year: number;
    publishedAt: string;
    deadlineAt: string;
    examAt: string;
    grade: string;
    posts: number;
    views: number;
    levelLabel: string;
  }[];
}

export interface Demarche {
  id: string;
  category: 'card_rights' | 'health_amo' | 'education' | 'mobility_tax' | 'social_cnss';
  titleAr: string;
  titleFr: string;
  org: string;
  fee: string;
  deposit: string;
  delivery: string;
  source: string;
  isFree: boolean;
}

export interface Metadata {
  generatedFrom: string;
  license: string;
  counts: {
    totalStructures: number;
    coaph: number;
    handicapAssoc: number;
    ofppt: number;
    anapec: number;
    entraide: number;
    pilotZoneRsk: number;
    demarches: number;
    reservedConcoursPosts: number;
  };
  datasets: { id: string; title: string; org: string; updated: string; url: string; tier: number; note: string }[];
  contextTier2: {
    hcpNeet2023: {
      inactiveHealthOrDisabilityPct: number;
      aged15to24Pct: number;
      primaryOrLessPct: number;
      caveatFr: string;
      caveatAr: string;
      sourceUrl: string;
    };
    unicefNeet: { healthIssuesPct: number; sourceUrl: string };
    legalFramework: { code: string; detail: string }[];
  };
}

export interface DraaProvinceRow {
  province: string;
  provinceAr: string;
  coaph: number;
  mjcc: number;
  mjccActive: number;
  hospitals: number;
  bts: number;
  isWhiteZone: boolean;
}

export interface QadirinSummary {
  mjccTotal: number;
  mjccIssuesFlagged: number;
  mjccDraaTotal: number;
  mjccDraaActive: number;
  hospitalsTotal: number;
  hospitalsDraa: number;
  btsTotal: number;
  btsDraa: number;
  draaProvinces: DraaProvinceRow[];
  rgph2024: {
    totalPsh: string;
    prevalencePct: number;
    employedPct: number;
    noSchoolPct: number;
    healthCoveragePct: number;
    draaPopulation: number;
    draaRuralPct: number;
    recruitedSince2018: number;
    openedInDataGovSince2018: number;
    fillRatePct: number;
    concours2025Posts: number;
    concours2025Candidates: number;
    concours2027Planned: number;
    annualGraduatesRange: string;
  };
  newDatasets: {
    id: string;
    title: string;
    org: string;
    updated: string;
    rows: number;
    note: string;
    gps: string;
    url: string;
  }[];
}

export type AccommodationStatus = 'pending' | 'confirmed' | 'to_verify' | 'to_adapt';

export interface WorkExperience {
  role: string;
  place: string;
  period: string;
  description: string;
}

// Unified form answers. Select values are keys of src/data/profileOptions.ts, '' = not answered.
export interface CandidateProfile {
  filledBy: string;
  ageRange: string;
  phone: string;
  regionCode: string;
  educationLevel: string;
  languages: string[];
  experiences: WorkExperience[];
  summary: string;
  targetJob: string;
  targetCity: string;
  workMode: string;
  showToCompanies: boolean;
  wantsAssociationHelp: boolean;
  allowStatistics: boolean;
  showNeedsInCv: boolean;
}

export interface SharedPassport {
  id: string;
  createdAt: string;
  candidateDisplayName: string;
  city: string;
  diplomaLabel: string;
  skills: string[];
  needs: string[]; // functional needs ONLY — ZERO medical diagnosis
  note: string;
  targetEmployerId: string;
  shareEnabled: boolean;
  employerStatus: 'new' | 'reviewing' | 'ready_interview' | 'adapting' | 'not_selected';
  employerReply: string;
  needResponses: Record<string, AccommodationStatus>;
  origin?: 'mine' | 'link'; // created here, received by link; absent = demo example
  appliedOfferIds?: string[];
  profile?: CandidateProfile; // never part of the shared link
}

export interface AccessibilityReport {
  id: string;
  structureId: string;
  structureName: string;
  province: string;
  regionCode: string;
  createdAt: string;
  reporterLabel: string;
  q1StepFree: boolean;
  q2ElevatorOrGround: boolean;
  q3SanitaryPmr: boolean;
  q4SignageContrast: boolean;
  q5WrittenOrLsm: boolean;
  comment: string;
  status: 'declared' | 'verified' | 'rejected';
  validatorName?: string;
  validatorNote?: string;
  validatedAt?: string;
}

type OfferAccess = 'confirmed' | 'to_verify' | 'unavailable';

// The unified job sheet: labels of the coded answers are in data/offerSheet.ts.
export interface PublishedOffer {
  id: string;
  title: string;
  company: string;
  city: string; // nameFr of PROVINCES
  regionCode: string;
  tasks: string;
  disabilities: ('motor' | 'visual' | 'hearing' | 'speech' | 'intellectual' | 'psychosocial')[];
  contract: 'cdi' | 'cdd' | 'anapec' | 'internship';
  workMode: 'onsite' | 'hybrid' | 'remote';
  salary: number; // MAD per month
  posts: number;
  diploma: 'none' | 'bac' | 'bac2' | 'bac3';
  skills: string[];
  accessRamp: OfferAccess;
  accessSanitary: OfferAccess;
  accessScreen: OfferAccess;
  accessWritten: OfferAccess;
  accessRemote: OfferAccess;
  accessOnboarding: OfferAccess;
  createdAt: string;
  isDemo?: boolean;
  online?: boolean; // from the shared database, published by a checked company
}

// A real account, as stored in the database (supabase/migrations).
export interface Account {
  id: string;
  role: 'person' | 'employer' | 'association' | 'decider';
  org_name: string;
  region_code: string;
  approved: boolean;
}

export interface CurrentUser {
  role: AccountRole;
  name: string;
  org: string;
  regionCode: string;
  email: string;
}
