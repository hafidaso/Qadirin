import { useId, useState } from 'react';
import { Send } from 'lucide-react';
import { supabase } from '../utils/supabase';
import { t } from '../i18n';
import type { Lang } from '../types';

interface ContactCandidateProps {
  lang: Lang;
  candidate: string;
  status: string; // '' = not asked yet
  phone: string;
}

export default function ContactCandidate({ lang, candidate, status, phone }: ContactCandidateProps) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [state, setState] = useState<'' | 'busy' | 'sent' | 'failed'>('');
  const fieldId = useId();

  if (status === 'accepted') {
    return (
      <p style={{ margin: '0.25rem 0 0' }}>
        <strong>{t(lang, { fr: 'Téléphone :', ar: 'الهاتف:', en: 'Phone:' })}</strong> <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} dir="ltr">{phone}</a>
      </p>
    );
  }
  if (status === 'declined') {
    return <p className="rights-meta">{t(lang, { fr: 'Cette personne ne souhaite pas être contactée.', ar: 'لا يرغب هذا الشخص في التواصل.', en: 'This person does not wish to be contacted.' })}</p>;
  }
  if (status === 'pending' || state === 'sent') {
    return <p className="rights-meta" role="status">{t(lang, { fr: 'Demande envoyée. Le nom et le téléphone s’afficheront ici si la personne accepte.', ar: 'أُرسل الطلب. سيظهر الاسم والهاتف هنا إذا قبل الشخص.', en: 'Request sent. The name and phone will appear here if the person accepts.' })}</p>;
  }
  if (!open) {
    return (
      <button type="button" className="btn-secondary" style={{ marginTop: '0.75rem' }} onClick={() => setOpen(true)}>
        <Send size={15} className="flip-rtl" aria-hidden="true" />
        {t(lang, { fr: 'Demander à contacter', ar: 'طلب التواصل', en: 'Ask to contact' })}
      </button>
    );
  }

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !message.trim()) return;
    setState('busy');
    const { data, error } = await supabase.rpc('request_contact', { candidate, note: message });
    setState(error || !data ? 'failed' : 'sent');
  };

  return (
    <form onSubmit={(e) => void send(e)} style={{ marginTop: '0.75rem' }}>
      <label className="field-label" htmlFor={fieldId}>{t(lang, { fr: 'Votre message : quel poste proposez-vous ?', ar: 'رسالتكم: ما العمل الذي تقترحونه؟', en: 'Your message: what job are you offering?' })}</label>
      <textarea id={fieldId} className="input-text" rows={3} maxLength={500} required autoFocus value={message} onChange={(e) => setMessage(e.target.value)} />
      <p className="rights-meta">{t(lang, { fr: 'Une seule demande est possible par personne.', ar: 'يمكن إرسال طلب واحد فقط لكل شخص.', en: 'You can send only one request per person.' })}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
        <button type="submit" className="btn-primary" disabled={state === 'busy'}>{t(lang, { fr: 'Envoyer la demande', ar: 'إرسال الطلب', en: 'Send request' })}</button>
        <button type="button" className="btn-secondary" disabled={state === 'busy'} onClick={() => setOpen(false)}>{t(lang, { fr: 'Annuler', ar: 'إلغاء', en: 'Cancel' })}</button>
      </div>
      {state === 'failed' && <p role="alert" style={{ marginBottom: 0, color: 'var(--alert-fg)' }}>{t(lang, { fr: 'La demande n’a pas été envoyée. La personne n’est peut-être plus visible : actualisez la page et réessayez.', ar: 'لم يُرسل الطلب. ربما لم يعد هذا الملف متاحًا: حدّثوا الصفحة وأعيدوا المحاولة.', en: 'The request was not sent. The person may no longer be visible: refresh the page and try again.' })}</p>}
    </form>
  );
}
