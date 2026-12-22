import { lazy } from 'react';
import { ArrowRight } from 'lucide-react';
import { LANDING_LINKS, NAV_MENUS, type LandingSection } from '../data/navigation';
import { copyFor, t } from '../i18n';
import type { Lang } from '../types';
import './editorial.css';

const About = lazy(() => import('./About'));
const Sources = lazy(() => import('./SourcesView'));
const Actors = lazy(() => import('./Actors'));
const Commitments = lazy(() => import('./Commitments'));

export default function ProjectView({ lang, section }: { lang: Lang; section: LandingSection }) {
  const l = copyFor(lang);
  const label = (id: LandingSection) => t(lang, LANDING_LINKS.find((x) => x.id === id)!.label);
  const next = (
    {
      'a-propos': 'projet',
      projet: 'comptes',
      comptes: 'engagements',
      engagements: 'sources',
      sources: 'a-propos',
    } as const
  )[section];
  return (
    <main tabIndex={-1} id="main-content" className="editorial">
      <nav className="crumbs" aria-label={l('Fil d’Ariane', 'مسار التصفح', 'Breadcrumb')}>
        <a href="#/">{l('Accueil', 'الرئيسية', 'Home')}</a>
        <span aria-hidden>/</span>
        {t(lang, NAV_MENUS[section === 'sources' ? 2 : 0].label)}
        <span aria-hidden>/</span>
        <b aria-current="page">{label(section)}</b>
      </nav>
      {section === 'a-propos' ? (
        <About lang={lang} />
      ) : section === 'sources' ? (
        <Sources lang={lang} />
      ) : section === 'engagements' ? (
        <Commitments lang={lang} />
      ) : (
        <Actors key={section} journey={section === 'projet'} lang={lang} />
      )}
      <nav className="continue" aria-label={l('Continuer la découverte', 'تابع الاكتشاف', 'Keep exploring')}>
        <span>{l('Continuer la découverte', 'تابع الاكتشاف', 'Keep exploring')}</span>
        <a href={'#/' + next}>
          {label(next)} <ArrowRight aria-hidden className="flip-rtl" />
        </a>
      </nav>
    </main>
  );
}
