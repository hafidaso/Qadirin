import { useEffect, useState } from 'react';
import { supabase } from '../utils/supabase';
import { t } from '../i18n';
import type { Lang } from '../types';

interface ContactRequest {
  id: string;
  company: string;
  message: string;
  status: 'pending' | 'accepted' | 'declined';
}

// Companies asking for this person's name and phone. Nothing is revealed before "accept".
export default function ContactRequests({ lang, phone, onAnswered }: { lang: Lang; phone: string; onAnswered: () => void }) {
  const [requests, setRequests] = useState<ContactRequest[]>([]);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [failedId, setFailedId] = useState('');

  useEffect(() => {
    let current = true;
    void supabase?.rpc('my_contact_requests').then(({ data, error }) => {
      if (!current) return;
      setLoadFailed(Boolean(error));
      if (!error) setRequests(data as ContactRequest[]);
    });
    return () => {
      current = false;
    };
  }, [attempt]);

  const answer = async (id: string, accept: boolean) => {
    if (!supabase) return;
    setBusy(true);
    setFailedId('');
    const { data, error } = await supabase.rpc('answer_contact_request', { request: id, accept });
    if (error || !data) setFailedId(id);
    else {
      setRequests((list) => list.map((r) => (r.id === id ? { ...r, status: accept ? 'accepted' : 'declined' } : r)));
      onAnswered();
    }
    setBusy(false);
  };

  if (loadFailed) {
    return (
      <div className="panel" role="alert" style={{ marginBottom: '1.25rem' }}>
        <p style={{ marginTop: 0 }}>{t(lang, { fr: 'Les demandes des entreprises n’ont pas pu être chargées.', ar: 'تعذّر تحميل طلبات الشركات.', en: 'Company requests could not be loaded.' })}</p>
        <button type="button" className="btn-secondary" onClick={() => setAttempt((n) => n + 1)}>{t(lang, { fr: 'Réessayer', ar: 'إعادة المحاولة', en: 'Try again' })}</button>
      </div>
    );
  }
  if (!requests.length) return null;

  return (
    <section className="panel" aria-labelledby="req-h" style={{ marginBottom: '1.25rem' }}>
      <h2 id="req-h" className="section-title">{t(lang, { fr: 'Des entreprises veulent vous contacter', ar: 'شركات تريد التواصل معك', en: 'Companies want to contact you' })}</h2>
      <p className="rights-meta">{t(lang, { fr: 'Si vous acceptez, l’entreprise voit votre nom et votre téléphone, et peut les noter. Ne payez jamais pour obtenir un travail.', ar: 'إذا قبلت، سترى الشركة اسمك وهاتفك، وقد تحتفظ بهما. لا تدفع أبدًا أي مال مقابل الحصول على عمل.', en: 'If you accept, the company sees your name and phone, and may keep them. Never pay to get a job.' })}</p>
      {requests.map((r) => (
        <article key={r.id} className="org-row">
          <h3 style={{ margin: 0 }}>{r.company}</h3>
          <p className="cv-text" style={{ margin: '0.25rem 0 0.75rem', overflowWrap: 'anywhere' }}>{r.message}</p>
          <div role="status">
            {r.status === 'accepted' && <p style={{ marginTop: 0 }}>{t(lang, { fr: 'Accepté : cette entreprise voit votre nom et votre téléphone.', ar: 'قبلت: ترى هذه الشركة اسمك وهاتفك.', en: 'Accepted: this company sees your name and phone.' })}</p>}
            {r.status === 'declined' && <p style={{ marginTop: 0 }}>{t(lang, { fr: 'Refusé : cette entreprise ne voit ni votre nom ni votre téléphone.', ar: 'رفضت: لا ترى هذه الشركة اسمك ولا هاتفك.', en: 'Declined: this company sees neither your name nor your phone.' })}</p>}
          </div>
          {r.status !== 'accepted' && !phone && (
            <p style={{ marginTop: 0 }}>
              {t(lang, { fr: 'Pour accepter, ajoutez d’abord votre téléphone.', ar: 'لقبول الطلب، أضف رقم هاتفك أولًا.', en: 'To accept, first add your phone number.' })}{' '}
              <a href="#/jeune/passeport">{t(lang, { fr: 'Ajouter mon téléphone', ar: 'إضافة هاتفي', en: 'Add my phone' })}</a>
            </p>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {r.status !== 'accepted' && (
              <button type="button" className={r.status === 'pending' ? 'btn-primary' : 'btn-secondary'} disabled={busy || !phone} onClick={() => void answer(r.id, true)}>
                {r.status === 'pending' ? t(lang, { fr: 'Accepter', ar: 'قبول', en: 'Accept' }) : t(lang, { fr: 'Finalement, accepter', ar: 'غيّرت رأيي، أقبل', en: 'Accept after all' })}
              </button>
            )}
            {r.status !== 'declined' && (
              <button type="button" className="btn-secondary" disabled={busy} onClick={() => void answer(r.id, false)}>
                {r.status === 'pending' ? t(lang, { fr: 'Refuser', ar: 'رفض', en: 'Decline' }) : t(lang, { fr: 'Ne plus partager mes coordonnées', ar: 'إيقاف مشاركة اسمي وهاتفي', en: 'Stop sharing my details' })}
              </button>
            )}
          </div>
          {failedId === r.id && <p role="alert" style={{ marginBottom: 0, color: 'var(--alert-fg)' }}>{t(lang, { fr: 'Votre réponse n’est pas enregistrée. Réessayez.', ar: 'لم يُحفظ جوابك. أعد المحاولة.', en: 'Your answer is not saved. Try again.' })}</p>}
        </article>
      ))}
    </section>
  );
}
