import { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { COMPLAINT_CATEGORIES, placeName, type Complaint } from '../data/complaints';
import { allStructures } from '../data/qadirinData';
import { UI, copyFor, t } from '../i18n';
import type { Lang } from '../types';
import { searchPlaces } from '../utils/placeSearch';
import { supabase } from '../utils/supabase';
import ComplaintCard from './ComplaintCard';

const SHOWN = 6;

/** Complaints about a centre. Sent to the ministry only, never to the centre itself. */
export default function ComplaintsView({ lang, access, initialPlace, onSpeak }: {
  lang: Lang;
  access: 'person' | 'organisation' | 'signed-out';
  initialPlace: string;
  onSpeak: (text: string) => void;
}) {
  const l = copyFor(lang);
  const [placeId, setPlaceId] = useState(() => (allStructures.some((s) => s.id === initialPlace) ? initialPlace : ''));
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [message, setMessage] = useState('');
  const [phone, setPhone] = useState('');
  const [state, setState] = useState<'' | 'busy' | 'sent' | 'refused' | 'failed'>('');
  const [mine, setMine] = useState<Complaint[]>([]);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const searchField = useRef<HTMLInputElement>(null);
  const isPerson = access === 'person';

  useEffect(() => {
    if (!isPerson) return;
    let current = true;
    void supabase?.rpc('my_complaints').then(({ data, error }) => {
      if (!current) return;
      setLoadFailed(Boolean(error));
      if (!error) setMine(data as Complaint[]);
    });
    return () => {
      current = false;
    };
  }, [isPerson, attempt]);

  const found = useMemo(() => (search.trim() ? searchPlaces(allStructures, search) : []), [search]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!placeId) {
      searchField.current?.focus();
      return;
    }
    if (!supabase) return;
    setState('busy');
    const { data, error } = await supabase.rpc('file_complaint', { place: placeId, kind: category, note: message, contact_phone: phone });
    if (error || !data) {
      setState(error ? 'failed' : 'refused');
      return;
    }
    setState('sent');
    setPlaceId('');
    setSearch('');
    setCategory('');
    setMessage('');
    setPhone('');
    setAttempt((n) => n + 1);
  };

  const heading = l('Faire une réclamation', 'تقديم شكاية', 'Make a complaint');
  const intro = l(
    'Un centre vous a mal reçu, ou vous n’avez pas pu y entrer ? Dites-le ici et suivez la réponse.',
    'هل واجهت مشكلًا في أحد المراكز، أو لم تتمكن من دخوله؟ أخبرنا هنا وتابع الجواب.',
    'Did a centre treat you badly, or could you not get in? Tell us here and follow the answer.',
  );

  return (
    <section aria-labelledby="complaint-h">
      <div className="view-head">
        <div>
          <h1 id="complaint-h">{heading}</h1>
          <p>{intro}</p>
        </div>
        <button type="button" className="btn-secondary" onClick={() => onSpeak(`${heading}\n${intro}`)}>
          <Volume2 size={16} aria-hidden="true" />
          {t(lang, UI.readAloud)}
        </button>
      </div>

      {access === 'signed-out' && (
        <div className="panel">
          <h2 className="section-title">{l('Connectez-vous pour envoyer une réclamation', 'سجّل الدخول لإرسال شكاية', 'Sign in to send a complaint')}</h2>
          <p style={{ marginTop: 0 }}>{l('Votre compte vous permet de retrouver votre réclamation et de lire la réponse.', 'يسمح لك حسابك بتتبع شكايتك وقراءة الجواب.', 'Your account lets you find your complaint again and read the answer.')}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <a href="#/connexion" className="btn-primary">{l('Se connecter', 'دخول', 'Sign in')}</a>
            <a href="#/inscription" className="btn-secondary">{l('S’inscrire', 'إنشاء حساب', 'Sign up')}</a>
          </div>
        </div>
      )}
      {access === 'organisation' && (
        <div className="panel"><p style={{ margin: 0 }}>{l('Les réclamations s’envoient depuis un compte personnel, pas depuis celui d’une organisation.', 'تُرسل الشكايات من حساب شخصي، وليس من حساب مؤسسة.', 'Complaints are sent from a personal account, not from an organisation’s account.')}</p></div>
      )}

      {isPerson && (
        <form className="panel" onSubmit={(e) => void send(e)} style={{ display: 'grid', gap: '1.25rem', marginBottom: '1.25rem' }}>
          {placeId ? (
            <div>
              <span className="field-label">{l('Lieu concerné', 'المكان المعني', 'Place concerned')}</span>
              <p style={{ margin: '0 0 0.5rem' }}><strong>{placeName(placeId, lang)}</strong></p>
              <button type="button" className="btn-secondary" onClick={() => setPlaceId('')}>{l('Changer de lieu', 'تغيير المكان', 'Change place')}</button>
            </div>
          ) : (
            <div>
              <label className="field-label" htmlFor="complaint-place">{l('Quel lieu ? Écrivez son nom ou sa ville, puis choisissez-le', 'أي مكان؟ اكتب اسمه أو مدينته ثم اختره', 'Which place? Type its name or town, then choose it')}</label>
              <input ref={searchField} id="complaint-place" className="input-text" type="search" autoComplete="off" required aria-describedby="complaint-found" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={l('Ex. COAPH Rabat', 'مثال: COAPH الرباط', 'E.g. COAPH Rabat')} />
              <p id="complaint-found" className="rights-meta" role="status">
                {search.trim() && (!found.length
                  ? l('Aucun lieu trouvé. Essayez seulement la ville.', 'لم نجد أي مكان. جرّب كتابة المدينة فقط.', 'No place found. Try the town only.')
                  : found.length > SHOWN
                  ? l(`${found.length} lieux trouvés, voici les ${SHOWN} premiers. Précisez pour en voir d’autres.`, `عدد الأماكن: ${found.length}. هذه أول ${SHOWN}. أضف كلمة لتضييق البحث.`, `${found.length} places found, here are the first ${SHOWN}. Add a word to narrow down.`)
                  : l(`Lieux trouvés : ${found.length}`, `عدد الأماكن: ${found.length}`, `Places found: ${found.length}`))}
              </p>
              <div style={{ display: 'grid', gap: '0.5rem' }}>
                {found.slice(0, SHOWN).map((s) => (
                  <button key={s.id} type="button" className="btn-secondary" style={{ justifyContent: 'flex-start', textAlign: 'start', whiteSpace: 'normal' }} onClick={() => setPlaceId(s.id)}>{placeName(s.id, lang)}</button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="field-label" htmlFor="complaint-kind">{l('Quel est le problème ?', 'ما هو المشكل؟', 'What is the problem?')}</label>
            <select id="complaint-kind" className="input-select" required value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">{l('Choisir…', 'اختر…', 'Choose…')}</option>
              {Object.entries(COMPLAINT_CATEGORIES).map(([id, label]) => <option key={id} value={id}>{t(lang, label)}</option>)}
            </select>
          </div>

          <div>
            <label className="field-label" htmlFor="complaint-text">{l('Que s’est-il passé, et quand ?', 'ماذا حدث، ومتى؟', 'What happened, and when?')}</label>
            <textarea id="complaint-text" className="input-text" rows={5} minLength={10} maxLength={2000} required value={message} onChange={(e) => setMessage(e.target.value)} />
          </div>

          <div>
            <label className="field-label" htmlFor="complaint-phone">{l('Votre téléphone (facultatif)', 'رقم هاتفك (اختياري)', 'Your phone (optional)')}</label>
            <input id="complaint-phone" className="input-text" type="tel" dir="ltr" autoComplete="tel" maxLength={20} value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>

          <p className="rights-meta" style={{ margin: 0 }}>{l('Seuls les comptes de ministère vérifiés par Qadirin lisent votre texte et ce numéro. Le centre ne les voit pas ici. Votre nom n’est pas envoyé.', 'لا يقرأ نصك وهذا الرقم إلا حسابات الوزارة التي تحقق منها قادرين. لا يراهما المركز هنا، ولا يُرسل اسمك.', 'Only ministry accounts checked by Qadirin read your text and this number. The centre does not see them here. Your name is not sent.')}</p>
          <button type="submit" className="btn-primary" disabled={state === 'busy'}>{l('Envoyer la réclamation', 'إرسال الشكاية', 'Send the complaint')}</button>
          {state === 'refused' && <p role="alert" style={{ margin: 0, color: 'var(--alert-fg)' }}>{l('Réclamation non envoyée : vous pouvez en envoyer 5 par jour. Réessayez demain.', 'لم تُرسل الشكاية: يمكنك إرسال 5 شكايات في اليوم. حاول غدًا.', 'Complaint not sent: you can send 5 a day. Try again tomorrow.')}</p>}
          {state === 'failed' && <p role="alert" style={{ margin: 0, color: 'var(--alert-fg)' }}>{l('La réclamation n’a pas été envoyée. Votre texte est toujours là : réessayez.', 'لم تُرسل الشكاية. نصك ما زال هنا: أعد المحاولة.', 'The complaint was not sent. Your text is still here: try again.')}</p>}
        </form>
      )}

      {isPerson && (
        <div role="status">
          {state === 'sent' && <p className="feedback-banner">{l('Réclamation envoyée. La réponse s’affichera ci-dessous.', 'أُرسلت الشكاية. سيظهر الجواب أسفله.', 'Complaint sent. The answer will appear below.')}</p>}
        </div>
      )}
      {isPerson && loadFailed && (
        <div className="panel" role="alert">
          <p style={{ marginTop: 0 }}>{l('Vos réclamations n’ont pas pu être chargées.', 'تعذّر تحميل شكاياتك.', 'Your complaints could not be loaded.')}</p>
          <button type="button" className="btn-secondary" onClick={() => setAttempt((n) => n + 1)}>{l('Réessayer', 'إعادة المحاولة', 'Try again')}</button>
        </div>
      )}
      {isPerson && !loadFailed && mine.length > 0 && (
        <section className="panel" aria-labelledby="mine-h">
          <h2 id="mine-h" className="section-title">{l('Mes réclamations', 'شكاياتي', 'My complaints')}</h2>
          {mine.map((c) => (
            <ComplaintCard key={c.id} lang={lang} complaint={c}>
              {c.reply && <p style={{ margin: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}><strong>{l('Réponse :', 'الجواب:', 'Answer:')}</strong> {c.reply}</p>}
            </ComplaintCard>
          ))}
        </section>
      )}
    </section>
  );
}
