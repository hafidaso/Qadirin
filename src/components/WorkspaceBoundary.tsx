import { Component, type ReactNode } from 'react';
import { t } from '../i18n';
import type { Lang } from '../types';

interface Props {
  children: ReactNode;
  lang: Lang;
  route: string;
}

export default class WorkspaceBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(previous: Props) {
    if (this.state.failed && previous.route !== this.props.route) {
      this.setState({ failed: false });
    }
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const { lang } = this.props;
    const offline = !navigator.onLine;

    return (
      <main id="main-content" className="workspace" tabIndex={-1}>
        <div className="panel" role="alert">
          <h1>{t(lang, { fr: 'Page indisponible', ar: 'الصفحة غير متاحة', en: 'Page unavailable' })}</h1>
          <p>{offline
            ? t(lang, { fr: 'Reconnectez-vous pour ouvrir cette page.', ar: 'أعد الاتصال بالإنترنت لفتح هذه الصفحة.', en: 'Reconnect to open this page.' })
            : t(lang, { fr: 'Actualisez la page pour réessayer.', ar: 'حدّث الصفحة لإعادة المحاولة.', en: 'Reload the page to try again.' })}</p>
          <button type="button" className="btn-primary" onClick={() => window.location.reload()}>{t(lang, { fr: 'Réessayer', ar: 'إعادة المحاولة', en: 'Try again' })}</button>
        </div>
      </main>
    );
  }
}
