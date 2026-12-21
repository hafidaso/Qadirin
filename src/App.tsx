import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Contrast,
  FileText,
  Home,
  LogIn,
  LogOut,
  Map as MapIcon,
  MessageSquare,
  QrCode,
  UserRound,
  VolumeX,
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
import { useAccount } from './store/useAccount';
import { DEMO_PASSPORT, DEMO_USERS, useQadirinStore } from './store/useQadirinStore';
import { profileOf } from './utils/cv';
import type { AccountRole, CurrentUser, FontScale, Lang, PublishedOffer, SharedPassport } from './types';
import { UI, t } from './i18n';
import { playNaturalTts, stopAllSpeech, type TtsEngineStatus } from './utils/ttsPlayer';
import { decodePassport } from './utils/passportLink';
import LandingView, { LANDING_LINKS, type LandingSection } from './components/LandingView';
import LoginView from './components/LoginView';
import OrganisationView from './components/OrganisationView';
import ContactRequests from './components/ContactRequests';
import DeleteAccount from './components/DeleteAccount';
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
  login?: boolean;
  organisation?: boolean;
  account?: boolean;
  section?: LandingSection;
}

function parseHash(hash: string): ParsedRoute {
  const clean = hash.replace(/^#\/?/, '').replace(/^#/, '').trim();
  if (!clean) return { role: null, jeuneTab: 'home' };
  const parts = clean.split('/').filter(Boolean);
  const head = parts[0]?.toLowerCase();

  if (head === 'connexion' || head === 'login') return { role: null, jeuneTab: 'home', login: true };
  if (head === 'compte') return { role: null, jeuneTab: 'home', account: true };
  if (head === 'organisation') return { role: null, jeuneTab: 'home', organisation: true };
  const section = LANDING_LINKS.find((l) => l.id === head)?.id;
  if (section) return { role: null, jeuneTab: 'home', section };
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
    removePassport,
    importPassport,
    respondToPassport,
    submitReport,
    moderateReport,
    publishOffer,
    markSyncedNow,
  } = useQadirinStore();
  const session = useAccount();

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
  const [publicRoute, setPublicRoute] = useState(initialRoute);
  // Hiba's demo account and the visitor's own account share the same pages but never the same passport.
  const [isYouthDemo, setIsYouthDemo] = useState(() => sessionStorage.getItem('qadirin_demo') === '1');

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
      setPublicRoute(r);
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

  const enterRole = (role: AccountRole, demo: boolean) => {
    setIsYouthDemo(role === 'jeune' && demo);
    sessionStorage.setItem('qadirin_demo', role === 'jeune' && demo ? '1' : '0');
    window.location.hash = ROLE_PATHS[role];
  };

  const ownPassport = state.passports.find((p) => p.origin === 'mine');
  const inAccount = !isYouthDemo && session.signedIn && (!session.account || session.account.role === 'person');
  const myPassport = isYouthDemo
    ? state.passports.find((p) => p.id === DEMO_PASSPORT.id)
    : inAccount
    ? session.passport
    : ownPassport;
  // Until the account has loaded, an empty form could overwrite saved answers.
  const accountPending = !isYouthDemo && session.loadState !== 'ready';
  const saveMyPassport = (p: SharedPassport): Promise<boolean> => {
    if (inAccount) return session.savePassport(p);
    addOrUpdatePassport(p);
    return Promise.resolve(true);
  };
  const [importCount, setImportCount] = useState(0);
  const [saveFailed, setSaveFailed] = useState(false);

  // Consents given for this device only are asked again before anything is shared from an account.
  const moveToAccount = async (p: SharedPassport) => {
    const profile = { ...profileOf(p), showToCompanies: false, wantsAssociationHelp: false, allowStatistics: false };
    const ok = await session.savePassport({ ...p, profile });
    setSaveFailed(!ok);
    setImportCount((n) => n + 1);
    if (ok) removePassport(p.id);
  };

  const openAccount = () => {
    session.endRecovery();
    setIsYouthDemo(false);
    sessionStorage.setItem('qadirin_demo', '0');
    window.location.hash = '#/compte';
  };
  const { recovering, account } = session;
  const accountHome = account && (account.role === 'person' ? '#/jeune' : '#/organisation');
  const inOrganisation = !user && publicRoute.organisation && account && account.role !== 'person';

  useEffect(() => {
    if (recovering) window.location.hash = '#/connexion';
    else if (window.location.hash === '#/compte' && accountHome) window.location.replace(accountHome);
  }, [recovering, accountHome, publicRoute]);

  const eraseAccount = async () => {
    const ok = await session.deleteAccount();
    if (ok) window.location.hash = '#/';
    return ok;
  };

  const leave = async (e: React.MouseEvent) => {
    if (!inAccount && !inOrganisation) return;
    e.preventDefault();
    await session.signOut();
    window.location.hash = '#/connexion';
  };
  const sharedPassports = state.passports.filter((p) => p.shareEnabled);
  // Shown on the very first render, before importPassport has stored it.
  const employerPassports =
    linkedPassport && !state.passports.some((p) => p.id === linkedPassport.id)
      ? [linkedPassport, ...sharedPassports]
      : sharedPassports;

  const applyWithPassport = (offer: PublishedOffer) => {
    if (!myPassport?.shareEnabled) return;
    void saveMyPassport({
      ...myPassport,
      appliedOfferIds: [...(myPassport.appliedOfferIds ?? []), offer.id],
    }).then((ok) => setSaveFailed(!ok));
  };

  const isDemo = !inOrganisation && (user?.role !== 'jeune' || isYouthDemo);
  const accountName = inOrganisation
    ? account.org_name
    : user?.role === 'jeune' && !isYouthDemo ? myPassport?.candidateDisplayName ?? t(lang, UI.roles.jeune.title) : user?.name;

  const accountStatus =
    session.loadState === 'error' ? (
      <div className="panel" role="alert">
        <p style={{ marginTop: 0 }}>{t(lang, { fr: 'Votre compte n’a pas pu être chargé. Vérifiez votre connexion.', ar: 'تعذّر تحميل حسابك. تحقق من الاتصال.', en: 'Your account could not be loaded. Check your connection.' })}</p>
        <button type="button" className="btn-secondary" onClick={session.retry}>{t(lang, { fr: 'Réessayer', ar: 'إعادة المحاولة', en: 'Try again' })}</button>
      </div>
    ) : (
      <p role="status">{t(lang, { fr: 'Chargement de votre compte…', ar: 'جارٍ تحميل حسابك…', en: 'Loading your account…' })}</p>
    );

  return (
    <div>
      <a
        href="#main-content"
        className="skip-link"
        onClick={(e) => {
          // The hash is the router: following this link would leave the current page.
          e.preventDefault();
          document.getElementById('main-content')?.focus();
        }}
      >
        {t(lang, UI.skipToContent)}
      </a>

      <div className="a11y-strip" role="region" aria-label="Accessibilité et langue">
        <div className="a11y-strip-inner">
          {!isOnline && (
            <div className="a11y-source" role="status">
              <WifiOff size={13} aria-hidden="true" />
              {t(lang, { fr: 'Mode hors ligne', ar: 'وضع بدون أنترنت', en: 'Offline mode' })}
            </div>
          )}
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

          {user || inOrganisation ? (
            <div className="account-bar">
              <span className="account-name">
                <UserRound size={16} aria-hidden="true" />
                <span>{accountName}</span>
                {isDemo && <span className="status-cell status-miss">{t(lang, { fr: 'Démo', ar: 'تجريبي', en: 'Demo' })}</span>}
              </span>
              <a href="#/connexion" className="btn-secondary" onClick={(e) => void leave(e)}>
                <LogOut size={16} className="flip-rtl" aria-hidden="true" />
                {t(lang, { fr: 'Quitter', ar: 'خروج', en: 'Sign out' })}
              </a>
            </div>
          ) : (
            <>
              <nav className="main-nav" aria-label={t(lang, { fr: 'Menu principal', ar: 'القائمة الرئيسية', en: 'Main menu' })}>
                {LANDING_LINKS.map(({ id, label }) => (
                  <a key={id} href={`#/${id}`} className={`nav-tab ${publicRoute.section === id ? 'is-active' : ''}`}>
                    {t(lang, label)}
                  </a>
                ))}
              </nav>
              <a href={accountHome ?? '#/connexion'} className="btn-primary header-login" aria-current={publicRoute.login ? 'page' : undefined}>
                <LogIn size={17} className="flip-rtl" aria-hidden="true" />
                {accountHome ? t(lang, { fr: 'Mon espace', ar: 'حسابي', en: 'My space' }) : t(lang, { fr: 'Connexion', ar: 'تسجيل الدخول', en: 'Sign in' })}
              </a>
            </>
          )}
        </div>

        {user?.role === 'jeune' && (
          <div className="sub-nav-wrap desktop-sub-nav">
            <nav className="sub-nav" aria-label={t(lang, { fr: 'Navigation Espace Jeune', ar: 'أقسام حسابي', en: 'Youth workspace navigation' })}>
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
        inOrganisation ? (
          <main id="main-content" tabIndex={-1} className="workspace">
            <OrganisationView lang={lang} account={account} />
            <DeleteAccount lang={lang} onDelete={eraseAccount} />
          </main>
        ) : (publicRoute.account || publicRoute.organisation) && session.loadState !== 'ready' ? (
          <main id="main-content" tabIndex={-1} className="workspace">{accountStatus}</main>
        ) : publicRoute.login || publicRoute.account || publicRoute.organisation ? (
          <LoginView
            lang={lang}
            hasProfile={Boolean(ownPassport)}
            accountEmail={session.email}
            recovering={recovering}
            onAccount={openAccount}
            onEnter={enterRole}
          />
        ) : (
          <LandingView lang={lang} section={publicRoute.section} onSpeak={speak} />
        )
      ) : (
        <main id="main-content" tabIndex={-1} className={`workspace ${user.role === 'jeune' ? 'has-mobile-bar' : ''}`}>
          {user.role === 'jeune' && saveFailed && (
            <p className="caveat-note warn" role="alert">
              {t(lang, { fr: 'Votre dernier changement n’est pas enregistré. Vérifiez votre connexion et recommencez.', ar: 'لم يُحفظ آخر تغيير. تحقق من الاتصال وأعد المحاولة.', en: 'Your last change is not saved. Check your connection and try again.' })}
            </p>
          )}
          {user.role === 'jeune' && (jeuneTab === 'passport' || jeuneTab === 'cv') && accountPending && accountStatus}
          {user.role === 'jeune' && inAccount && !accountPending && !session.passport && ownPassport && (
            <div className="panel" style={{ marginBottom: '1.25rem' }}>
              <h2 className="section-title">
                {t(lang, { fr: `Un profil est déjà sur cet appareil : ${ownPassport.candidateDisplayName}`, ar: `يوجد ملف محفوظ على هذا الجهاز: ${ownPassport.candidateDisplayName}`, en: `A profile is already on this device: ${ownPassport.candidateDisplayName}` })}
              </h2>
              <p style={{ marginTop: 0 }}>{t(lang, { fr: 'Si c’est le vôtre, déplacez-le dans votre compte pour le retrouver partout.', ar: 'إذا كان ملفك، انقله إلى حسابك لتجده على أي جهاز.', en: 'If it is yours, move it to your account to find it anywhere.' })}</p>
              <button type="button" className="btn-primary" onClick={() => void moveToAccount(ownPassport)}>
                {t(lang, { fr: 'C’est le mien, le déplacer', ar: 'هذا ملفي، انقله', en: 'It is mine, move it' })}
              </button>
            </div>
          )}
          {user.role === 'jeune' && jeuneTab === 'home' && inAccount && account && (
            <ContactRequests lang={lang} phone={profileOf(session.passport).phone.trim()} />
          )}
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
              reporterLabel={isYouthDemo ? user.name : t(lang, { fr: 'Citoyen(ne)', ar: 'مواطن(ة)', en: 'Citizen' })}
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
          {user.role === 'jeune' && jeuneTab === 'passport' && !accountPending && (
            <QrPassportView
              key={`${isYouthDemo}-${account?.id}-${importCount}`}
              inAccount={inAccount}
              lang={lang}
              existing={myPassport}
              onSavePassport={saveMyPassport}
              onSpeakClip={speakClip}
            />
          )}
          {user.role === 'jeune' && jeuneTab === 'passport' && inAccount && !accountPending && (
            <DeleteAccount lang={lang} onDelete={eraseAccount} />
          )}
          {user.role === 'jeune' && jeuneTab === 'cv' && !accountPending && (
            <CvView lang={lang} passport={myPassport} onSave={(p) => void saveMyPassport(p).then((ok) => setSaveFailed(!ok))} />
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
