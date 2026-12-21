import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  Contrast,
  Database,
  FileText,
  HeartHandshake,
  Home,
  Landmark,
  Map as MapIcon,
  MessageSquare,
  QrCode,
  UserRound,
  VolumeX,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  allStructures,
  cnssPrestations,
  concours,
  demarches,
  metadata,
  regionalStats,
} from './data/qadirinData';
import { DEMO_USERS, useQadirinStore } from './store/useQadirinStore';
import type { AccountRole, CurrentUser, FontScale, Lang, PublishedOffer } from './types';
import { UI, t } from './i18n';
import { playNaturalTts, stopAllSpeech, type TtsEngineStatus } from './utils/ttsPlayer';
import { decodePassport } from './utils/passportLink';
import { getOfflineCacheInfo } from './utils/offlineCache';
import RoleGateway from './components/RoleGateway';
import JeuneHomeView from './components/JeuneHomeView';
import QadirinMap from './components/QadirinMap';
import CvView from './components/CvView';
import QrPassportView from './components/QrPassportView';
import DarijaAssistantView from './components/DarijaAssistantView';
import RightsGuideView from './components/RightsGuideView';
import OffersAndConcoursView from './components/OffersAndConcoursView';
import EmployerAccountView from './components/EmployerAccountView';
import AssociationAccountView from './components/AssociationAccountView';
import DeciderAccountView from './components/DeciderAccountView';
import OpenDataSystemView from './components/OpenDataSystemView';

type JeuneTab = 'home' | 'map' | 'offers' | 'rights' | 'passport' | 'cv' | 'assistant';

const ROLE_PATHS: Record<AccountRole, string> = {
  jeune: '#/jeune',
  employer: '#/employeur',
  association: '#/association',
  decider: '#/decideur',
  opendata: '#/opendata',
};

const JEUNE_TAB_PATHS: Record<JeuneTab, string> = {
  home: '#/jeune',
  map: '#/jeune/carte',
  offers: '#/jeune/offres',
  rights: '#/jeune/droits',
  passport: '#/jeune/passeport',
  cv: '#/jeune/cv',
  assistant: '#/jeune/assistant',
};

interface ParsedRoute {
  role: AccountRole | null;
  jeuneTab: JeuneTab;
  passportId?: string;
}

function parseHash(hash: string): ParsedRoute {
  const clean = hash.replace(/^#\/?/, '').replace(/^#/, '').trim();
  if (!clean) return { role: null, jeuneTab: 'home' };
  const parts = clean.split('/').filter(Boolean);
  const head = parts[0]?.toLowerCase();

  if (head === 'passport' && parts[1]) {
    return { role: 'employer', jeuneTab: 'home', passportId: parts[1] };
  }
  if (head === 'jeune') {
    const sub = parts[1]?.toLowerCase();
    const tab: JeuneTab =
      sub === 'carte' || sub === 'map'
        ? 'map'
        : sub === 'offres' || sub === 'offers' || sub === 'emploi'
        ? 'offers'
        : sub === 'droits' || sub === 'rights'
        ? 'rights'
        : sub === 'passeport' || sub === 'passport'
        ? 'passport'
        : sub === 'cv'
        ? 'cv'
        : sub === 'assistant'
        ? 'assistant'
        : 'home';
    return { role: 'jeune', jeuneTab: tab };
  }
  if (head === 'employeur' || head === 'employer') {
    return {
      role: 'employer',
      jeuneTab: 'home',
      passportId: parts[1] === 'passport' ? parts[2] : undefined,
    };
  }
  if (head === 'association' || head === 'coaph') {
    return { role: 'association', jeuneTab: 'home' };
  }
  if (head === 'decideur' || head === 'decider') {
    return { role: 'decider', jeuneTab: 'home' };
  }
  if (head === 'opendata' || head === 'data') {
    return { role: 'opendata', jeuneTab: 'home' };
  }
  return { role: null, jeuneTab: 'home' };
}

function QadirinLogo() {
  return (
    <svg className="brand-mark" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect width="36" height="36" rx="8" fill="var(--accent)" />
      <circle cx="18" cy="12" r="3" fill="var(--accent-ink)" />
      <path
        d="M10.5 18.5h15M18 15v6.5l-4 7M18 21.5l4 7"
        stroke="var(--accent-ink)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function App() {
  const {
    state,
    addOrUpdatePassport,
    importPassport,
    respondToPassport,
    submitReport,
    moderateReport,
    publishOffer,
    markSyncedNow,
  } = useQadirinStore();

  const initialRoute = parseHash(window.location.hash);

  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem('qadirin_lang');
    return saved === 'ar' || saved === 'en' ? saved : 'fr';
  });
  const [scale, setScale] = useState<FontScale>(() => {
    const saved = localStorage.getItem('qadirin_scale');
    return saved === 'large' || saved === 'xlarge' ? saved : 'normal';
  });
  const [highContrast, setHighContrast] = useState(
    () => localStorage.getItem('qadirin_contrast') === 'high'
  );
  const [user, setUser] = useState<CurrentUser | null>(
    () => (initialRoute.role ? DEMO_USERS[initialRoute.role] : null)
  );
  const [jeuneTab, setJeuneTab] = useState<JeuneTab>(initialRoute.jeuneTab);
  const [passportToken, setPassportToken] = useState(initialRoute.passportId);
  const linkedPassport = useMemo(() => (passportToken ? decodePassport(passportToken) : null), [passportToken]);
  const highlightPassportId = linkedPassport?.id ?? passportToken;

  useEffect(() => {
    if (linkedPassport) importPassport(linkedPassport);
  }, [linkedPassport, importPassport]);

  const [ttsStatus, setTtsStatus] = useState<TtsEngineStatus>('idle');
  const isSpeaking = ttsStatus !== 'idle';
  const [isOnline, setIsOnline] = useState<boolean>(() => navigator.onLine);
  const [cacheInfo] = useState(() => getOfflineCacheInfo());

  useEffect(() => {
    const onUp = () => setIsOnline(true);
    const onDown = () => setIsOnline(false);
    window.addEventListener('online', onUp);
    window.addEventListener('offline', onDown);
    return () => {
      window.removeEventListener('online', onUp);
      window.removeEventListener('offline', onDown);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('qadirin_lang', lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.scale = scale;
    localStorage.setItem('qadirin_scale', scale);
  }, [scale]);

  useEffect(() => {
    document.documentElement.dataset.contrast = highContrast ? 'high' : 'normal';
    localStorage.setItem('qadirin_contrast', highContrast ? 'high' : 'normal');
  }, [highContrast]);

  // Keep React state synced with browser URL hash (back/forward, pasted links, refresh)
  useEffect(() => {
    const syncFromHash = () => {
      const r = parseHash(window.location.hash);
      setUser((prev) => {
        if (!r.role) return null;
        if (prev?.role === r.role) return prev;
        return DEMO_USERS[r.role];
      });
      setJeuneTab(r.jeuneTab);
      setPassportToken(r.passportId);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const stopSpeech = useCallback(() => {
    stopAllSpeech();
    setTtsStatus('idle');
  }, []);

  const speak = useCallback(
    (text: string) => {
      void playNaturalTts({ text, lang, onStatus: setTtsStatus });
    },
    [lang]
  );

  const speakClip = useCallback(
    (clipId: string, fallback: string) => {
      void playNaturalTts({ clipId, text: fallback, lang, onStatus: setTtsStatus });
    },
    [lang]
  );

  useEffect(() => {
    stopSpeech();
  }, [user, jeuneTab, lang, stopSpeech]);

  const enterRole = (role: AccountRole, customEmail?: string) => {
    const base = DEMO_USERS[role];
    setUser(customEmail ? { ...base, email: customEmail, name: customEmail.split('@')[0] } : base);
    if (role === 'jeune') setJeuneTab('home');
    window.location.hash = ROLE_PATHS[role];
  };

  const pendingReports = state.reports.filter((r) => r.status === 'declared').length;
  const myPassport = state.passports.find((p) => p.origin === 'mine');
  const sharedPassports = state.passports.filter((p) => p.shareEnabled);
  // Shown on the very first render, before importPassport has stored it.
  const employerPassports =
    linkedPassport && !state.passports.some((p) => p.id === linkedPassport.id)
      ? [linkedPassport, ...sharedPassports]
      : sharedPassports;
  const pendingPassports = sharedPassports.length;

  const applyWithPassport = (offer: PublishedOffer) => {
    if (!myPassport?.shareEnabled) return;
    addOrUpdatePassport({
      ...myPassport,
      appliedOfferIds: [...(myPassport.appliedOfferIds ?? []), offer.id],
    });
  };

  const accountMenu: {
    role: AccountRole;
    href: string;
    icon: typeof UserRound;
    label: { fr: string; ar: string; en: string };
    count?: number;
  }[] = [
    {
      role: 'jeune',
      href: ROLE_PATHS.jeune,
      icon: UserRound,
      label: { fr: 'Jeune (Hiba)', ar: 'حساب هبة', en: 'Youth (Hiba)' },
    },
    {
      role: 'employer',
      href: ROLE_PATHS.employer,
      icon: Building2,
      label: { fr: 'Employeur', ar: 'الشركة', en: 'Employer' },
      count: pendingPassports,
    },
    {
      role: 'association',
      href: ROLE_PATHS.association,
      icon: HeartHandshake,
      label: { fr: 'Association / COAPH', ar: 'الجمعية / COAPH', en: 'Association / COAPH' },
      count: pendingReports,
    },
    {
      role: 'decider',
      href: ROLE_PATHS.decider,
      icon: Landmark,
      label: { fr: 'Décideur', ar: 'صانع القرار', en: 'Policymaker' },
    },
    {
      role: 'opendata',
      href: ROLE_PATHS.opendata,
      icon: Database,
      label: { fr: 'data.gov.ma', ar: 'data.gov.ma', en: 'data.gov.ma' },
    },
  ];

  return (
    <div>
      <a href="#main-content" className="skip-link">
        {t(lang, UI.skipToContent)}
      </a>

      <div className="a11y-strip" role="region" aria-label="Accessibilité et langue">
        <div className="a11y-strip-inner">
          <div className="a11y-source" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', alignItems: 'center' }}>
            <span>{t(lang, UI.openDataNotice)}</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', opacity: 0.9 }}>
              {isOnline ? <Wifi size={13} aria-hidden="true" /> : <WifiOff size={13} aria-hidden="true" />}
              {!isOnline
                ? t(lang, { fr: 'Mode hors ligne actif', ar: 'وضع بدون أنترنت مفعّل', en: 'Offline mode active' })
                : cacheInfo.saved
                ? t(lang, {
                    fr: `Sauvé hors ligne (${Math.max(1, Math.round(cacheInfo.sizeKb / 102.4) / 10)} Mo)`,
                    ar: `محفوظ بدون أنترنت (${Math.max(1, Math.round(cacheInfo.sizeKb / 102.4) / 10)} Mo)`,
                    en: `Saved offline (${Math.max(1, Math.round(cacheInfo.sizeKb / 102.4) / 10)} MB)`,
                  })
                : t(lang, { fr: 'En ligne', ar: 'متصل', en: 'Online' })}
            </span>
          </div>
          <div className="a11y-controls">
            <div className="seg-group" role="group" aria-label="Langue">
              <button type="button" className="seg-btn" aria-pressed={lang === 'fr'} onClick={() => setLang('fr')}>FR</button>
              <button type="button" className="seg-btn" aria-pressed={lang === 'ar'} onClick={() => setLang('ar')}>العربية</button>
              <button type="button" className="seg-btn" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
            </div>
            <div className="seg-group" dir="ltr" role="group" aria-label={t(lang, UI.textSize)}>
              <button type="button" className="seg-btn" aria-pressed={scale === 'normal'} onClick={() => setScale('normal')}>A</button>
              <button type="button" className="seg-btn" aria-pressed={scale === 'large'} onClick={() => setScale('large')}>A+</button>
              <button type="button" className="seg-btn" aria-pressed={scale === 'xlarge'} onClick={() => setScale('xlarge')}>A++</button>
            </div>
            <button type="button" className="a11y-toggle" aria-pressed={highContrast} onClick={() => setHighContrast((v) => !v)}>
              <Contrast size={14} aria-hidden="true" />
              <span>{t(lang, UI.contrast)}</span>
            </button>
            {isSpeaking && (
              <button type="button" className="a11y-toggle" onClick={stopSpeech}>
                <VolumeX size={14} aria-hidden="true" />
                <span>
                  {t(lang, UI.stopReading)} (
                  {ttsStatus === 'studio_mp3'
                    ? 'Golha'
                    : ttsStatus === 'local_neural'
                    ? 'NeuTTS'
                    : t(lang, { fr: 'Voix', ar: 'صوت', en: 'Voice' })}
                  )
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      <header className="site-header">
        <div className="header-inner">
          <a href="#/" className="brand">
            <QadirinLogo />
            <span className="brand-text">
              <span className="brand-name">{lang === 'ar' ? 'قادرين' : 'Qadirin · قادرين'}</span>
              <span className="brand-sub">{t(lang, UI.brandSub)}</span>
            </span>
          </a>

          <nav className="main-nav" aria-label={t(lang, { fr: 'Comptes et accès directs', ar: 'الدخول للحسابات', en: 'Accounts and direct links' })}>
            {accountMenu.map(({ role, href, icon: Icon, label, count }) => {
              const active = user?.role === role;
              return (
                <a
                  key={role}
                  href={href}
                  className={`nav-tab ${active ? 'is-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{t(lang, label)}</span>
                  {typeof count === 'number' && count > 0 && (
                    <span className="nav-count tabular" aria-label={`${count}`}>
                      {count}
                    </span>
                  )}
                </a>
              );
            })}
          </nav>
        </div>

        {user?.role === 'jeune' && (
          <div className="sub-nav-wrap desktop-sub-nav">
            <nav className="sub-nav" aria-label={t(lang, { fr: 'Navigation Espace Jeune', ar: 'أقسام حساب هبة', en: 'Youth workspace navigation' })}>
              <a href={JEUNE_TAB_PATHS.home} className={`sub-tab ${jeuneTab === 'home' ? 'is-active' : ''}`} aria-current={jeuneTab === 'home' ? 'page' : undefined}>
                <Home size={15} aria-hidden="true" />
                <span>{t(lang, { fr: 'Accueil', ar: 'الرئيسية', en: 'Home' })}</span>
              </a>
              <a href={JEUNE_TAB_PATHS.map} className={`sub-tab ${jeuneTab === 'map' ? 'is-active' : ''}`} aria-current={jeuneTab === 'map' ? 'page' : undefined}>
                <MapIcon size={15} aria-hidden="true" />
                <span>{t(lang, { fr: 'Lieux proches', ar: 'قريب مني', en: 'Nearby' })}</span>
              </a>
              <a href={JEUNE_TAB_PATHS.offers} className={`sub-tab ${jeuneTab === 'offers' ? 'is-active' : ''}`} aria-current={jeuneTab === 'offers' ? 'page' : undefined}>
                <Briefcase size={15} aria-hidden="true" />
                <span>{t(lang, { fr: `Offres (${state.offers.length})`, ar: `الفرص (${state.offers.length})`, en: `Jobs (${state.offers.length})` })}</span>
              </a>
              <a href={JEUNE_TAB_PATHS.rights} className={`sub-tab ${jeuneTab === 'rights' ? 'is-active' : ''}`} aria-current={jeuneTab === 'rights' ? 'page' : undefined}>
                <FileText size={15} aria-hidden="true" />
                <span>{t(lang, { fr: 'Mes droits', ar: 'حقوقي', en: 'Rights' })}</span>
              </a>
              <a href={JEUNE_TAB_PATHS.passport} className={`sub-tab ${jeuneTab === 'passport' ? 'is-active' : ''}`} aria-current={jeuneTab === 'passport' ? 'page' : undefined}>
                <QrCode size={15} aria-hidden="true" />
                <span>{t(lang, { fr: 'Mon profil', ar: 'ملفي المهني', en: 'My profile' })}</span>
              </a>
              <a href={JEUNE_TAB_PATHS.cv} className={`sub-tab ${jeuneTab === 'cv' ? 'is-active' : ''}`} aria-current={jeuneTab === 'cv' ? 'page' : undefined}>
                <FileText size={15} aria-hidden="true" />
                <span>{t(lang, { fr: 'Mon CV', ar: 'سيرتي الذاتية', en: 'My CV' })}</span>
              </a>
              <a href={JEUNE_TAB_PATHS.assistant} className={`sub-tab ${jeuneTab === 'assistant' ? 'is-active' : ''}`} aria-current={jeuneTab === 'assistant' ? 'page' : undefined}>
                <MessageSquare size={15} aria-hidden="true" />
                <span>{t(lang, { fr: 'Assistant', ar: 'المساعد', en: 'Assistant' })}</span>
              </a>
            </nav>
          </div>
        )}
      </header>

      {!user ? (
        <RoleGateway
          lang={lang}
          pendingReports={pendingReports}
          pendingPassports={pendingPassports}
          onEnterRole={enterRole}
          onSpeak={() => speakClip('welcome_gateway', t(lang, { fr: 'Bienvenue sur Qadirin. Les droits existent, nous les rendons atteignables.', ar: 'مرحبًا بكم في قادرين. الحقوق موجودة، ونحن نجعلها في المتناول.', en: 'Welcome to Qadirin. Rights exist, and we make them reachable.' }))}
        />
      ) : (
        <main id="main-content" className={`workspace ${user.role === 'jeune' ? 'has-mobile-bar' : ''}`}>
          {user.role === 'jeune' && jeuneTab === 'home' && (
            <JeuneHomeView
              lang={lang}
              offersCount={state.offers.length}
              hasEmployerReply={Boolean(myPassport?.employerReply)}
              onSpeakClip={speakClip}
            />
          )}
          {user.role === 'jeune' && jeuneTab === 'map' && (
            <QadirinMap
              lang={lang}
              structures={allStructures}
              regions={regionalStats.regions}
              reports={state.reports}
              reporterLabel={user.name}
              onSubmitReport={submitReport}
              onSpeakClip={speakClip}
            />
          )}
          {user.role === 'jeune' && jeuneTab === 'offers' && (
            <OffersAndConcoursView
              lang={lang}
              offers={state.offers}
              concours={concours}
              myPassport={myPassport}
              onApplyWithPassport={applyWithPassport}
              onSpeak={(txt) => speakClip('offers_intro', txt)}
            />
          )}
          {user.role === 'jeune' && jeuneTab === 'rights' && (
            <RightsGuideView lang={lang} demarches={demarches} onSpeak={(txt) => speakClip('rights_intro', txt)} />
          )}
          {user.role === 'jeune' && jeuneTab === 'passport' && (
            <QrPassportView
              lang={lang}
              existing={myPassport}
              onSavePassport={addOrUpdatePassport}
              onSpeakClip={speakClip}
            />
          )}
          {user.role === 'jeune' && jeuneTab === 'cv' && (
            <CvView lang={lang} passport={myPassport} onSave={addOrUpdatePassport} />
          )}
          {user.role === 'jeune' && jeuneTab === 'assistant' && (
            <DarijaAssistantView lang={lang} onSpeakClip={speakClip} />
          )}

          {user.role === 'employer' && (
            <EmployerAccountView
              key={highlightPassportId}
              lang={lang}
              passports={employerPassports}
              offers={state.offers}
              highlightPassportId={highlightPassportId}
              onRespond={respondToPassport}
              onPublishOffer={publishOffer}
              onSpeak={speak}
            />
          )}

          {user.role === 'association' && (
            <AssociationAccountView
              lang={lang}
              reports={state.reports}
              validatorName={user.name}
              onModerate={moderateReport}
              onSpeak={speak}
            />
          )}

          {user.role === 'decider' && (
            <DeciderAccountView
              lang={lang}
              reports={state.reports}
              passports={sharedPassports}
              regionalStats={regionalStats}
              concours={concours}
              cnssPrestations={cnssPrestations}
              metadata={metadata}
              onSpeak={speak}
            />
          )}

          {user.role === 'opendata' && (
            <OpenDataSystemView
              lang={lang}
              metadata={metadata}
              reports={state.reports}
              passports={sharedPassports}
              lastSyncAt={state.lastSyncAt}
              onSyncNow={markSyncedNow}
              onSpeak={speak}
            />
          )}
        </main>
      )}

      {user?.role === 'jeune' && (
        <nav className="mobile-bottom-nav" aria-label={t(lang, { fr: 'Menu mobile Jeune', ar: 'قائمة الهاتف', en: 'Mobile navigation' })}>
          <a href={JEUNE_TAB_PATHS.home} className={jeuneTab === 'home' ? 'is-active' : ''} aria-current={jeuneTab === 'home' ? 'page' : undefined}>
            <Home size={20} aria-hidden="true" />
            <span>{t(lang, { fr: 'Accueil', ar: 'الرئيسية', en: 'Home' })}</span>
          </a>
          <a href={JEUNE_TAB_PATHS.map} className={jeuneTab === 'map' ? 'is-active' : ''} aria-current={jeuneTab === 'map' ? 'page' : undefined}>
            <MapIcon size={20} aria-hidden="true" />
            <span>{t(lang, { fr: 'Lieux', ar: 'مراكز', en: 'Places' })}</span>
          </a>
          <a href={JEUNE_TAB_PATHS.offers} className={jeuneTab === 'offers' ? 'is-active' : ''} aria-current={jeuneTab === 'offers' ? 'page' : undefined}>
            <Briefcase size={20} aria-hidden="true" />
            <span>{t(lang, { fr: 'Offres', ar: 'فرص', en: 'Jobs' })}</span>
          </a>
          <a href={JEUNE_TAB_PATHS.passport} className={jeuneTab === 'passport' || jeuneTab === 'cv' ? 'is-active' : ''} aria-current={jeuneTab === 'passport' ? 'page' : undefined}>
            <UserRound size={20} aria-hidden="true" />
            <span>{t(lang, { fr: 'Profil', ar: 'ملفي', en: 'Profile' })}</span>
          </a>
          <a href={JEUNE_TAB_PATHS.assistant} className={jeuneTab === 'assistant' ? 'is-active' : ''} aria-current={jeuneTab === 'assistant' ? 'page' : undefined}>
            <MessageSquare size={20} aria-hidden="true" />
            <span>{t(lang, { fr: 'Aide', ar: 'مساعد', en: 'Help' })}</span>
          </a>
        </nav>
      )}

      <footer className="site-footer">
        <div className="footer-inner">
          <div>
            <strong>{lang === 'ar' ? 'قادرين' : 'Qadirin · قادرين'}</strong> :{' '}
            {t(lang, {
              fr: 'Les droits existent. Qadirin les rend atteignables.',
              ar: 'الحقوق موجودة. قادرين تجعلها في المتناول.',
              en: 'Rights exist. Qadirin makes them reachable.',
            })}
          </div>
          <div>
            {t(lang, {
              fr: 'Licence ODbL · data.gov.ma (MSISF, MJCC, MTNRA, CNSS, Santé, MENPS, MATNUHPV) · RGPH 2024',
              ar: 'رخصة ODbL · data.gov.ma (التضامن، الشباب، MTNRA، CNSS، الصحة، التعليم، MATNUHPV)',
              en: 'ODbL license · data.gov.ma (MSISF, MJCC, MTNRA, CNSS, Health, MENPS, MATNUHPV) · Census 2024',
            })}
          </div>
        </div>
      </footer>
    </div>
  );
}
