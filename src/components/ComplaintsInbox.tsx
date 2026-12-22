import { useEffect, useState } from 'react';
import type { Complaint } from '../data/complaints';
import { copyFor } from '../i18n';
import type { Lang } from '../types';
import { supabase } from '../utils/supabase';
import ComplaintCard from './ComplaintCard';

function AnswerForm({ lang, complaint, onSaved }: { lang: Lang; complaint: Complaint; onSaved: (status: Complaint['status'], reply: string) => void }) {
  const l = copyFor(lang);
  const [reply, setReply] = useState(complaint.reply);
  const [state, setState] = useState<'' | 'busy' | 'saved' | 'failed'>('');
  const id = `answer-${complaint.id}`;

  const save = async (status: Complaint['status']) => {
    if (!supabase) return;
    setState('busy');
    const { data, error } = await supabase.rpc('answer_complaint', { complaint: complaint.id, new_status: status, answer: reply });
    setState(error || !data ? 'failed' : 'saved');
    if (!error && data) onSaved(status, reply.trim());
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); void save('closed'); }}>
      {complaint.phone && <p style={{ marginTop: 0 }}><strong>{l('Téléphone :', 'الهاتف:', 'Phone:')}</strong> <a href={`tel:${complaint.phone.replace(/[^\d+]/g, '')}`} dir="ltr">{complaint.phone}</a></p>}
      <label className="field-label" htmlFor={id}>{l('Réponse visible par la personne', 'الجواب الذي سيراه الشخص', 'Answer shown to the person')}</label>
      <textarea id={id} className="input-text" rows={3} maxLength={2000} required value={reply} onChange={(e) => setReply(e.target.value)} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
        <button type="submit" className="btn-primary" disabled={state === 'busy' || !reply.trim()}>{l('Répondre et clôturer', 'الرد وإغلاق الشكاية', 'Answer and close')}</button>
        <button type="button" className="btn-secondary" disabled={state === 'busy'} onClick={() => void save('in_progress')}>{l('Marquer « en cours »', 'وضعها قيد المعالجة', 'Mark as in progress')}</button>
      </div>
      <p role="status" className="rights-meta">{state === 'saved' && l('Enregistré.', 'تم الحفظ.', 'Saved.')}</p>
      {state === 'failed' && <p role="alert" style={{ margin: 0, color: 'var(--alert-fg)' }}>{l('La réponse n’est pas enregistrée. Réessayez.', 'لم يُحفظ الجواب. أعد المحاولة.', 'The answer is not saved. Try again.')}</p>}
    </form>
  );
}

/** Complaints about centres, for a checked ministry account. */
export default function ComplaintsInbox({ lang }: { lang: Lang }) {
  const l = copyFor(lang);
  const [rows, setRows] = useState<Complaint[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    void supabase?.rpc('ministry_complaints').then(({ data, error }) => {
      if (!current) return;
      setFailed(Boolean(error));
      if (!error) setRows(data as Complaint[]);
    });
    return () => {
      current = false;
    };
  }, [attempt]);

  return (
    <section className="panel" aria-labelledby="inbox-h" style={{ marginBottom: '1.25rem' }}>
      <h2 id="inbox-h" className="section-title">{l('Réclamations sur les centres', 'شكايات حول المراكز', 'Complaints about centres')}</h2>
      {failed ? (
        <div role="alert">
          <p style={{ marginTop: 0 }}>{l('Les réclamations n’ont pas pu être chargées.', 'تعذّر تحميل الشكايات.', 'Complaints could not be loaded.')}</p>
          <button type="button" className="btn-secondary" onClick={() => setAttempt((n) => n + 1)}>{l('Réessayer', 'إعادة المحاولة', 'Try again')}</button>
        </div>
      ) : !rows ? (
        <p role="status">{l('Chargement…', 'جارٍ التحميل…', 'Loading…')}</p>
      ) : !rows.length ? (
        <p style={{ margin: 0 }}>{l('Aucune réclamation pour le moment.', 'لا توجد أي شكاية حاليًا.', 'No complaints yet.')}</p>
      ) : rows.map((c) => (
        <ComplaintCard key={c.id} lang={lang} complaint={c}>
          <AnswerForm lang={lang} complaint={c} onSaved={(status, reply) => setRows((list) => list!.map((r) => (r.id === c.id ? { ...r, status, reply } : r)))} />
        </ComplaintCard>
      ))}
    </section>
  );
}
