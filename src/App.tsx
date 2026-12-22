import { Fragment, lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Accessibility,
  Bell,
  Briefcase,
  ChevronDown,
  Menu,
  Volume2,
  Contrast,
  FileText,
  Home,
  LogOut,
  Map as MapIcon,
  MessageSquare,
  UserRound,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import {
  allStructures,
  concours,
  demarches,
  regionalStats,
} from './data/qadirinData';
import { useAccount } from './store/useAccount';
import { useOnlineOffers } from './store/useOnlineOffers';
import { DEMO_PASSPORT, DEMO_USERS, useQadirinStore } from './store/useQadirinStore';
import { profileOf } from './utils/cv';
import type { AccessibilityReport, AccountRole, CurrentUser, FontScale, Lang, PublishedOffer, SharedPassport } from './types';
import { UI, t } from './i18n';
import { MAP_LINK, NAV_MENUS } from './data/navigation';
import { supabase } from './utils/supabase';
import { playNaturalTts, stopAllSpeech, type TtsEngineStatus } from './utils/ttsPlayer';
import { decodePassport } from './utils/passportLink';
import { notifyDemoCompany, toggleApplication } from './utils/application';
import LandingView from './components/LandingView';
import { LANDING_LINKS, type LandingSection } from './data/navigation';
import LoginView from './components/LoginView';
import WorkspaceBoundary from './components/WorkspaceBoundary';
import OrganisationView from './components/OrganisationView';
import ContactRequests from './components/ContactRequests';
import DeleteAccount from './components/DeleteAccount';
import JeuneHomeView from './components/JeuneHomeView';

const ProjectView = lazy(() => import('./components/ProjectView'));
const QadirinMap = lazy(() => import('./components/QadirinMap'));

const CvView = lazy(() => import('./components/CvView'));

const QrPassportView = lazy(() => import('./components/QrPassportView'));

const DarijaAssistantView = lazy(() => import('./components/DarijaAssistantView'));

const RightsGuideView = lazy(() => import('./components/RightsGuideView'));

const OffersAndConcoursView = lazy(() => import('./components/OffersAndConcoursView'));

const ComplaintsView = lazy(() => import('./components/ComplaintsView'));

const JobAdapterView = lazy(() => import('./components/JobAdapterView'));

const EmployerAccountView = lazy(() => import('./components/EmployerAccountView'));

const AssociationAccountView = lazy(() => import('./components/AssociationAccountView'));

const DeciderAccountView = lazy(() => import('./components/DeciderAccountView'));

type JeuneTab = 'home' | 'map' | 'offers' | 'rights' | 'passport' | 'cv' | 'assistant';

const PUBLIC_REPORTS: AccessibilityReport[] = [];

const ROLE_PATHS: Record<AccountRole, string> = {
  jeune: '#/jeune',
  employer: '#/employeur',
  association: '#/association',
  decider: '#/decideur',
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
  signup?: boolean;
  discovery?: 'offers' | 'map' | 'rights' | 'adapt' | 'complaints';
  query?: string;
  organisation?: boolean;
  account?: boolean;
  section?: LandingSection;
}

function parseHash(hash: string): ParsedRoute {
  const [path, query] = hash.split('?', 2);
  const clean = path.replace(/^#\/?/, '').replace(/^#/, '').trim();
  if (!clean) return { role: null, jeuneTab: 'home' };
  const parts = clean.split('/').filter(Boolean);
  const head = parts[0]?.toLowerCase();

  const discovery = head === 'emploi' ? 'offers' : head === 'lieux' ? 'map' : head === 'droits' ? 'rights' : head === 'amenagement' ? 'adapt' : head === 'reclamations' ? 'complaints' : undefined;
  if (discovery) return { role: null, jeuneTab: 'home', discovery, query };
  if (head === 'connexion' || head === 'login') return { role: null, jeuneTab: 'home', login: true, query };
  if (head === 'inscription') return { role: null, jeuneTab: 'home', signup: true, query };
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
    return { role: 'jeune', jeuneTab: tab, query };
  }
  if (head === 'employeur' || head === 'employer') {
    return {
      role: 'employer',
      jeuneTab: 'home',
      passportId: parts[1] === 'passport' ? parts[2] : undefined,
      query,
    };
  }
  if (head === 'association' || head === 'coaph') {
    return { role: 'association', jeuneTab: 'home' };
  }
  if (head === 'decideur' || head === 'decider') {
    return { role: 'decider', jeuneTab: 'home' };
  }
  // Links to the former open data account.
  if (head === 'opendata' || head === 'data') return { role: null, jeuneTab: 'home', section: 'sources' };
  return { role: null, jeuneTab: 'home' };
}

function QadirinLogo() {
  return (
    <svg className="brand-mark" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect width="36" height="36" rx="8" fill="var(--accent)" />
      <path d="M24.5 24.5a9 9 0 1 1 2.2-5.9v8.6l-6-6" stroke="var(--accent-ink)" strokeWidth="2.35" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="17" cy="15" r="1.25" fill="var(--accent-ink)" />
      <circle cx="21" cy="15" r="1.25" fill="var(--accent-ink)" />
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
  } = useQadirinStore();
  const online = useOnlineOffers();
  const offers = useMemo(() => [...online.offers, ...state.offers], [online.offers, state.offers]);
  const session = useAccount();

  const [initialRoute] = useState(() => parseHash(window.location.hash));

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
  const isSpeaking = ttsStatus === 'playing';
  const [isOnline, setIsOnline] = useState<boolean>(() => navigator.onLine);
  const [publicRoute, setPublicRoute] = useState(initialRoute);
  const [openMenu, setOpenMenu] = useState<'access' | 'navigation' | 'account' | (typeof NAV_MENUS)[number]['id'] | null>(null);
  // The space opened last (demo or profile without an account) stays reachable from the public pages.
  const [visitedRole, setVisitedRole] = useState(initialRoute.role);
  const routeQuery = new URLSearchParams(publicRoute.query);
  const languageLabel = t(lang, { fr: 'Langue', ar: 'اللغة', en: 'Language' });
  const navigationLabel = t(lang, { fr: 'Menu principal', ar: 'القائمة الرئيسية', en: 'Main menu' });
  const signInLabel = t(lang, { fr: 'Se connecter', ar: 'دخول', en: 'Sign in' });
  const signUpLabel = t(lang, { fr: 'S’inscrire', ar: 'إنشاء حساب', en: 'Sign up' });
  const accessLabel = t(lang, { fr: 'Accessibilité', ar: 'الولوجية', en: 'Accessibility' });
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
      if (r.role) setVisitedRole(r.role);
      setOpenMenu(null);
      setPublicRoute(r);
      setJeuneTab(r.jeuneTab);
      setPassportToken(r.passportId);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  useEffect(() => {
    if (publicRoute === initialRoute) return;
    // Suspense can commit its loading landmark before the destination exists.
    const focusDestination = () => {
      const main = document.querySelector<HTMLElement>('main#main-content:not([data-loading])');
      if (!main || main.style.display === 'none') return false;
      if (!main.contains(document.activeElement)) main.focus({preventScroll:true});
      return true;
    };
    if (focusDestination()) return;
    const observer = new MutationObserver(() => { if (focusDestination()) observer.disconnect(); });
    observer.observe(document.getElementById('root')!,{childList:true,subtree:true});
    return () => observer.disconnect();
  }, [initialRoute, publicRoute]);

  useEffect(() => {
    if (!openMenu) return;
    const closeOutside = (event: Event) => {
      if (event.target instanceof Element && !event.target.closest('.site-header')) setOpenMenu(null);
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, [openMenu]);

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
  }, [publicRoute, lang, stopSpeech]);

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
  const ownOrganisation = !user && account && account.role !== 'person' ? account : null;
  const spaceRole = user?.role ?? (account ? (account.role === 'person' ? 'jeune' : null) : visitedRole);
  const spaceHome = ownOrganisation ? '#/organisation' : spaceRole && ROLE_PATHS[spaceRole];

  // Companies waiting for this person's answer. Checked again on each page and after each answer.
  const personId = inAccount ? account?.id : undefined;
  const [pendingRequests, setPendingRequests] = useState(0);
  const [answerCount, setAnswerCount] = useState(0);
  useEffect(() => {
    if (!personId) {
      setPendingRequests(0);
      return;
    }
    let current = true;
    void supabase?.rpc('my_contact_requests').then(({ data, error }) => {
      if (current && !error) setPendingRequests((data as { status: string }[]).filter((r) => r.status === 'pending').length);
    });
    return () => {
      current = false;
    };
  }, [personId, publicRoute, answerCount]);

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
    setVisitedRole(null);
    if ((!inAccount || spaceRole !== 'jeune') && !ownOrganisation) return;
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

  const [emailedOfferIds, setEmailedOfferIds] = useState<string[]>([]);
  const applyWithPassport = (offer: PublishedOffer) => {
    if (!myPassport) return;
    const applied = myPassport.appliedOfferIds ?? [];
    const withdraw = applied.includes(offer.id);
    if (!withdraw && !myPassport.shareEnabled) return;
    void saveMyPassport({ ...myPassport, ...toggleApplication(myPassport, offer.id) }).then((ok) => setSaveFailed(!ok));
    setEmailedOfferIds((ids) => ids.filter((id) => id !== offer.id));
    // Only the fictional candidate triggers an e-mail: a real person's application never leaves this way.
    if (!withdraw && isYouthDemo && offer.isDemo) {
      void notifyDemoCompany(offer, lang).then((sent) => sent && setEmailedOfferIds((ids) => [...ids, offer.id]));
    }
  };

  // The link in the company's e-mail also works on another device: Hiba is an example, so her application can be shown there.
  const mailedOfferId = user?.role === 'employer' ? routeQuery.get('candidature') : null;
  useEffect(() => {
    const hiba = state.passports.find((p) => p.id === DEMO_PASSPORT.id);
    if (!hiba || !mailedOfferId || hiba.appliedOfferIds?.includes(mailedOfferId) || !state.offers.some((o) => o.id === mailedOfferId)) return;
    addOrUpdatePassport({ ...hiba, ...toggleApplication(hiba, mailedOfferId) });
    // Once is enough: the application may be withdrawn later on this device.
  }, [mailedOfferId]);

  const isDemo = !ownOrganisation && (spaceRole !== 'jeune' || isYouthDemo);
  const accountName = ownOrganisation
    ? ownOrganisation.org_name
    : spaceRole === 'jeune' && !isYouthDemo ? myPassport?.candidateDisplayName ?? '' : spaceRole ? DEMO_USERS[spaceRole].name : '';
  const spaceLinks = spaceRole === 'jeune'
    ? [
        { href: JEUNE_TAB_PATHS.home, label: { fr: 'Accueil de mon espace', ar: 'رئيسية فضائي', en: 'My space home' } },
        { href: JEUNE_TAB_PATHS.passport, label: { fr: 'Mon profil', ar: 'ملفي المهني', en: 'My profile' } },
        { href: JEUNE_TAB_PATHS.cv, label: { fr: 'Mon CV', ar: 'سيرتي الذاتية', en: 'My CV' } },
        { href: JEUNE_TAB_PATHS.offers, label: { fr: 'Mes offres', ar: 'فرص الشغل', en: 'My jobs' } },
        { href: '#/reclamations', label: { fr: 'Mes réclamations', ar: 'شكاياتي', en: 'My complaints' } },
        { href: JEUNE_TAB_PATHS.assistant, label: { fr: 'Assistant', ar: 'المساعد', en: 'Assistant' } },
      ]
    : spaceHome ? [{ href: spaceHome, label: { fr: 'Ouvrir mon espace', ar: 'فتح فضائي', en: 'Open my space' } }] : [];
  const pendingLabel = t(lang, { fr: `Notifications : ${pendingRequests} demande(s) en attente`, ar: `الإشعارات: ${pendingRequests} طلبات في الانتظار`, en: `Notifications: ${pendingRequests} pending request(s)` });
  const currentPage = (href: string) => (window.location.hash === href ? 'page' : undefined);
  const toggleMenu = (id: NonNullable<typeof openMenu>) => ({
    id: `toggle-${id}`,
    type: 'button' as const,
    'aria-controls': `header-${id}`,
    'aria-expanded': openMenu === id,
    onClick: () => setOpenMenu(openMenu === id ? null : id),
  });
  // A link to the page already open changes no hash, so the menu is closed here.
  const closeOnLink = (event: React.MouseEvent) => {
    if (event.target instanceof Element && event.target.closest('a')) setOpenMenu(null);
  };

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

      {!isOnline && <p className="offline-note" role="status"><WifiOff size={16} aria-hidden="true" />{t(lang, { fr: 'Mode hors ligne', ar: 'وضع دون إنترنت', en: 'Offline mode' })}</p>}
      {ttsStatus === 'unavailable' && <p className="offline-note voice-note" role="status"><VolumeX size={16} aria-hidden="true" />{t(lang, UI.voiceUnavailable)}</p>}

      <header className="site-header talent-header" onKeyDown={(event) => {
        if (event.key !== 'Escape' || !openMenu) return;
        document.getElementById(`toggle-${openMenu}`)?.focus();
        setOpenMenu(null);
      }}>
        <div className="header-inner">
          <a href="#/" className="brand">
            <QadirinLogo />
            <span className="brand-text">
              <span className="brand-name">{lang === 'ar' ? 'قادرين' : 'Qadirin'}</span>
              <span className="brand-sub">{lang === 'ar' ? 'Qadirin' : <span lang="ar">قادرين</span>}</span>
            </span>
          </a>

          <nav className="main-nav talent-public-nav" aria-label={navigationLabel} onClick={closeOnLink}>
            {NAV_MENUS.map(({ id, label, links }, index) => (
              <Fragment key={id}>
                {index === 2 && <a href={MAP_LINK.href} className="nav-tab" aria-current={publicRoute.discovery === 'map' && !routeQuery.has('type') ? 'page' : undefined}>{t(lang, MAP_LINK.label)}</a>}
                <div className="nav-menu">
                  <button {...toggleMenu(id)} className={`nav-tab ${links.some(({ href }) => currentPage(href)) ? 'is-active' : ''}`}>{t(lang, label)}<ChevronDown size={16} aria-hidden="true" /></button>
                  <div id={`header-${id}`} className="header-popover header-menu" hidden={openMenu !== id}>
                    {links.map((link) => <a key={link.href} href={link.href} aria-current={currentPage(link.href)}>{t(lang, link.label)}</a>)}
                  </div>
                </div>
              </Fragment>
            ))}
          </nav>
          <div className="talent-header-controls">
            <label className="language-picker"><span className="sr-only">{languageLabel}</span>
              <select value={lang} onChange={(event) => setLang(event.target.value as Lang)}>
                <option value="fr" lang="fr">FR</option><option value="ar" lang="ar">ع</option><option value="en" lang="en">EN</option>
              </select>
            </label>
            <button className="header-control" {...toggleMenu('access')}>
              <Accessibility size={21} aria-hidden="true" /><span className="header-access-label">{accessLabel}</span>
            </button>
            {isSpeaking && <button className="header-control" type="button" onClick={stopSpeech} aria-label={t(lang, UI.stopReading)}><VolumeX size={21} aria-hidden="true" /></button>}
            {personId && <a href="#/jeune" className="header-control header-bell" aria-label={pendingLabel} title={pendingLabel}><Bell size={21} aria-hidden="true" />{pendingRequests > 0 && <span className="nav-count" aria-hidden="true">{pendingRequests}</span>}</a>}
            {spaceHome ? (
              <button className="header-control" {...toggleMenu('account')}>
                <UserRound size={21} aria-hidden="true" /><span className="header-access-label">{t(lang, UI.mySpace)}</span><ChevronDown size={16} aria-hidden="true" />
              </button>
            ) : <>
              <a href="#/connexion" className="btn-secondary header-login" aria-current={publicRoute.login ? 'page' : undefined}>{signInLabel}</a>
              <a href="#/inscription" className="btn-primary header-login" aria-current={publicRoute.signup ? 'page' : undefined}>{signUpLabel}</a>
            </>}
            <button className="header-control header-nav-toggle" aria-label={navigationLabel} {...toggleMenu('navigation')}><Menu size={22} aria-hidden="true" /></button>
          </div>
          <div id="header-access" className="header-popover" hidden={openMenu !== 'access'}>
            <div className="a11y-control-row" role="group" aria-label={t(lang, UI.textSize)}>
              <strong>{t(lang, UI.textSize)}</strong>
              <div className="seg-group-light" dir="ltr">
                {([['normal', 'A'], ['large', 'A+'], ['xlarge', 'A++']] as const).map(([value, label]) => <button key={value} type="button" className="seg-btn" aria-pressed={scale === value} onClick={() => setScale(value)}>{label}</button>)}
              </div>
            </div>
            <button type="button" className="btn-secondary" aria-pressed={highContrast} onClick={() => setHighContrast(!highContrast)}><Contrast size={17} aria-hidden="true" />{t(lang, UI.contrast)}</button>
            <button type="button" className="btn-secondary" onClick={() => {
              const content = document.querySelector<HTMLElement>('main h1');
              const intro = document.querySelector<HTMLElement>('main .talent-intro, main .view-head p');
              // One line per element: each one is recorded separately.
              speak([content, intro].flatMap((el) => (el ? [el.innerText.replace(/\s+/g, ' ').trim()] : [])).join('\n'));
            }}><Volume2 size={17} aria-hidden="true" />{t(lang, UI.readAloud)}</button>
          </div>
          {spaceHome && (
            <nav id="header-account" className="header-popover header-menu" aria-label={t(lang, UI.mySpace)} hidden={openMenu !== 'account'} onClick={closeOnLink}>
              {(accountName || isDemo) && <p className="account-name">
                <span>{accountName}</span>
                {isDemo && <span className="status-cell status-miss">{t(lang, { fr: 'Démo', ar: 'تجريبي', en: 'Demo' })}</span>}
              </p>}
              {spaceLinks.map(({ href, label }) => <a key={href} href={href} aria-current={currentPage(href)}>{t(lang, label)}</a>)}
              <a href="#/connexion" onClick={(e) => void leave(e)}><LogOut size={16} className="flip-rtl" aria-hidden="true" />{t(lang, { fr: 'Quitter', ar: 'خروج', en: 'Sign out' })}</a>
            </nav>
          )}
          <nav id="header-navigation" className="header-popover header-menu" aria-label={navigationLabel} hidden={openMenu !== 'navigation'} onClick={closeOnLink}>
            {!spaceHome && <div className="header-menu-account">
              <a href="#/connexion" className="btn-secondary">{signInLabel}</a>
              <a href="#/inscription" className="btn-primary">{signUpLabel}</a>
            </div>}
            <a href={MAP_LINK.href}><strong>{t(lang, MAP_LINK.label)}</strong></a>
            {NAV_MENUS.map(({ id, label, links }) => (
              <div key={id} role="group" aria-labelledby={`menu-${id}`}>
                <p id={`menu-${id}`}>{t(lang, label)}</p>
                {links.map((link) => <a key={link.href} href={link.href} aria-current={currentPage(link.href)}>{t(lang, link.label)}</a>)}
              </div>
            ))}
          </nav>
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
                <span>{t(lang, { fr: `Offres (${offers.length})`, ar: `الفرص (${offers.length})`, en: `Jobs (${offers.length})` })}</span>
              </a>
              <a href={JEUNE_TAB_PATHS.rights} className={`sub-tab ${jeuneTab === 'rights' ? 'is-active' : ''}`} aria-current={jeuneTab === 'rights' ? 'page' : undefined}>
                <FileText size={15} aria-hidden="true" />
                <span>{t(lang, { fr: 'Mes droits', ar: 'حقوقي', en: 'Rights' })}</span>
              </a>
              <a href={JEUNE_TAB_PATHS.passport} className={`sub-tab ${jeuneTab === 'passport' ? 'is-active' : ''}`} aria-current={jeuneTab === 'passport' ? 'page' : undefined}>
                <UserRound size={15} aria-hidden="true" />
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

      <WorkspaceBoundary lang={lang} route={window.location.hash}>
        <Suspense fallback={<main data-loading id="main-content" tabIndex={-1} className="workspace"><p role="status">{t(lang, { fr: 'Chargement…', ar: 'جارٍ التحميل…', en: 'Loading…' })}</p></main>}>
        {!user ? (
          inOrganisation ? (
            <main id="main-content" tabIndex={-1} className="workspace">
              <OrganisationView lang={lang} account={account} onOffersChanged={() => void online.refresh()} onSpeak={speak} />
              <DeleteAccount lang={lang} onDelete={eraseAccount} />
            </main>
          ) : (publicRoute.account || publicRoute.organisation) && session.loadState !== 'ready' ? (
            <main id="main-content" tabIndex={-1} className="workspace">{accountStatus}</main>
          ) : publicRoute.login || publicRoute.signup || publicRoute.account || publicRoute.organisation ? (
            <LoginView
              key={publicRoute.query}
              signup={publicRoute.signup}
              signupAs={routeQuery.get('profil')}
              lang={lang}
              hasProfile={Boolean(ownPassport)}
              accountEmail={session.email}
              recovering={recovering}
              onAccount={openAccount}
              onEnter={enterRole}
            />
          ) : publicRoute.discovery ? (
            <main id="main-content" tabIndex={-1} className="workspace discovery-workspace">
              {publicRoute.discovery === 'offers' && <OffersAndConcoursView key={publicRoute.query} lang={lang} offers={offers} offersFailed={online.failed} concours={concours} query={publicRoute.query} onSpeak={speak} />}
              {publicRoute.discovery === 'rights' && <RightsGuideView lang={lang} demarches={demarches} onSpeak={speak} />}
              {publicRoute.discovery === 'complaints' && (session.loadState !== 'ready' ? accountStatus : (
                <ComplaintsView key={`${account?.id}-${publicRoute.query}`} lang={lang} access={!account ? 'signed-out' : account.role === 'person' ? 'person' : 'organisation'} initialPlace={routeQuery.get('lieu') ?? ''} onSpeak={speak} />
              ))}
              {publicRoute.discovery === 'adapt' && <JobAdapterView key={publicRoute.query} lang={lang} onSpeak={speak} />}
              {publicRoute.discovery === 'map' && <QadirinMap key={publicRoute.query} lang={lang} structures={allStructures} regions={regionalStats.regions} reports={PUBLIC_REPORTS} initialQuery={routeQuery.get('q') ?? ''} initialCats={routeQuery.get('type')?.split(',')} initialView={routeQuery.get('vue') === 'carte' ? 'map' : 'list'} onSpeakClip={speakClip} />}
            </main>
          ) : publicRoute.section ? (
            <ProjectView lang={lang} section={publicRoute.section} />
          ) : (
            <LandingView lang={lang} offers={offers} onDemo={() => enterRole('jeune', true)} onSpeak={speak} />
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
              <ContactRequests lang={lang} onAnswered={() => setAnswerCount((n) => n + 1)} phone={profileOf(session.passport).phone.trim()} />
            )}
            {user.role === 'jeune' && jeuneTab === 'home' && (
              <JeuneHomeView
                lang={lang}
                offers={offers}
                passport={myPassport}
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
                offers={offers}
                offersFailed={online.failed}
                concours={concours}
                myPassport={myPassport}
                query={publicRoute.query}
                key={publicRoute.query}
                onApplyWithPassport={applyWithPassport}
                isExample={isYouthDemo}
                emailedOfferIds={emailedOfferIds}
                onSpeak={(txt) => speakClip('offers_intro', txt)}
              />
            )}
            {user.role === 'jeune' && jeuneTab === 'rights' && (
              <RightsGuideView lang={lang} demarches={demarches} onSpeak={speak} />
            )}
            {user.role === 'jeune' && jeuneTab === 'passport' && !accountPending && (
              <QrPassportView
                key={`${isYouthDemo}-${account?.id}-${importCount}`}
                inAccount={inAccount}
                lang={lang}
                existing={myPassport}
                startSharing={routeQuery.has('partage')}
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
              <DeciderAccountView lang={lang} onSpeak={speak} />
            )}
          </main>
        )}

        </Suspense>
      </WorkspaceBoundary>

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
          <nav className="footer-links" aria-label={t(lang, { fr: 'Informations', ar: 'معلومات', en: 'Information' })}>
            {LANDING_LINKS.map(({ id, label }) => <a key={id} href={`#/${id}`}>{t(lang, label)}</a>)}
          </nav>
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
