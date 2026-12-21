import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { t } from '../i18n';
import type { Lang } from '../types';

export default function DeleteAccount({ lang, onDelete }: { lang: Lang; onDelete: () => Promise<boolean> }) {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const confirm = async () => {
    setBusy(true);
    setFailed(!(await onDelete()));
    setBusy(false);
  };

  return (
    <div className="panel" style={{ marginTop: '1.25rem' }}>
      <h2 className="section-title">{t(lang, { fr: 'Supprimer mon compte', ar: 'حذف حسابي', en: 'Delete my account' })}</h2>
      {asking ? (
        <>
          <p role="alert" style={{ marginTop: 0 }}>{t(lang, { fr: 'Votre compte et toutes ses données seront effacés définitivement. Continuer ?', ar: 'سيُحذف حسابك وكل بياناته نهائيًا. هل تريد المتابعة؟', en: 'Your account and all its data will be erased permanently. Continue?' })}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button type="button" className="btn-secondary" disabled={busy} onClick={() => setAsking(false)}>{t(lang, { fr: 'Annuler', ar: 'إلغاء', en: 'Cancel' })}</button>
            <button type="button" className="btn-primary" disabled={busy} onClick={() => void confirm()}>
              <Trash2 size={15} aria-hidden="true" />
              {t(lang, { fr: 'Oui, tout effacer', ar: 'نعم، احذف كل شيء', en: 'Yes, erase everything' })}
            </button>
          </div>
          {failed && <p role="alert" style={{ color: 'var(--alert-fg)' }}>{t(lang, { fr: 'Le compte n’a pas été supprimé. Réessayez.', ar: 'لم يُحذف الحساب. أعد المحاولة.', en: 'The account was not deleted. Try again.' })}</p>}
        </>
      ) : (
        <button type="button" className="btn-secondary" onClick={() => setAsking(true)}>
          <Trash2 size={15} aria-hidden="true" />
          {t(lang, { fr: 'Supprimer mon compte et mes données', ar: 'حذف حسابي وبياناتي', en: 'Delete my account and data' })}
        </button>
      )}
    </div>
  );
}
