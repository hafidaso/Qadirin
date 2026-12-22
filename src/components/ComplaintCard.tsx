import type { ReactNode } from 'react';
import { COMPLAINT_CATEGORIES, COMPLAINT_STATUS, placeName, type Complaint } from '../data/complaints';
import { t } from '../i18n';
import type { Lang } from '../types';

export default function ComplaintCard({ lang, complaint: c, children }: { lang: Lang; complaint: Complaint; children?: ReactNode }) {
  return (
    <article className="org-row">
      <h3 style={{ margin: 0 }}>{placeName(c.place_id, lang)}</h3>
      <p className="rights-meta">{t(lang, COMPLAINT_CATEGORIES[c.category])} · {new Date(c.created_at).toLocaleDateString(lang === 'ar' ? 'ar-MA' : lang)}</p>
      <span className={`status-cell ${COMPLAINT_STATUS[c.status].tone}`}>{t(lang, COMPLAINT_STATUS[c.status].label)}</span>
      <p style={{ margin: '0.5rem 0', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{c.message}</p>
      {children}
    </article>
  );
}
