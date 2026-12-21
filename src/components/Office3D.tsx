import { useEffect, useRef, useState } from 'react';
import { Check, Minus, Plus, RotateCw, TriangleAlert, Undo2 } from 'lucide-react';
import { ADAPTATION_RULES, type NeedKey } from '../data/adaptationCatalog';
import { t } from '../i18n';
import type { Lang } from '../types';
import { journey } from '../utils/office';
import type { OfficeModel } from '../utils/officeModel';

/** The office that changes with the accepted measures. The list beside it holds the same choices. */
export default function Office3D({ lang, needs, accepted, onToggle }: {
  lang: Lang;
  needs: NeedKey[];
  accepted: string[];
  onToggle: (ruleId: string) => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const labels = useRef<Record<string, HTMLElement | null>>({});
  const model = useRef<OfficeModel | null>(null);
  const [failed, setFailed] = useState(false);
  const [moving, setMoving] = useState(false);

  const rules = ADAPTATION_RULES.filter((r) => needs.includes(r.need));
  const left = rules.filter((r) => !accepted.includes(r.id)).length;
  const way = journey(needs, accepted);
  const pick = (id: string) => { if (rules.some((r) => r.id === id)) onToggle(id); };
  const paint = () => model.current?.update((id) => (!rules.some((r) => r.id === id) ? 'idle' : accepted.includes(id) ? 'done' : 'barrier'), way);
  const latest = useRef({ pick, paint });
  latest.current = { pick, paint };

  useEffect(() => {
    let gone = false;
    void import('../utils/officeModel')
      .then(({ createOfficeModel }) => {
        if (gone || !stage.current) return;
        model.current = createOfficeModel(stage.current, labels.current, { pick: (id) => latest.current.pick(id), stop: setMoving });
        latest.current.paint();
      })
      .catch(() => setFailed(true));
    return () => {
      gone = true;
      model.current?.dispose();
      model.current = null;
    };
  }, []);
  useEffect(() => { latest.current.paint(); }, [needs, accepted]);

  // Hiba is the demo profile that needs step-free access; other needs can be anyone's.
  const caption = !rules.length || (moving && !failed) ? ''
    : way.blockedBy === 'ramp-door' ? t(lang, { fr: 'Hiba arrive au travail. Elle s’arrête devant trois marches.', ar: 'تصل هبة إلى العمل، وتتوقف أمام ثلاث درجات.', en: 'Hiba arrives at work. She stops in front of three steps.' })
    : way.blockedBy ? t(lang, { fr: 'Hiba est entrée. Son bureau est à l’étage et elle ne peut pas y monter.', ar: 'دخلت هبة، لكن مكتبها في الطابق العلوي ولا يمكنها الصعود إليه.', en: 'Hiba is inside. Her desk is upstairs and she cannot get there.' })
    : left ? t(lang, { fr: `Le bureau est atteint. Obstacles restants pour y travailler : ${left}.`, ar: `تم الوصول إلى المكتب. العوائق المتبقية أمام العمل فيه: ${left}.`, en: `The desk is reached. Barriers left before working there: ${left}.` })
    : way.wheels ? t(lang, { fr: 'Hiba n’a pas changé. Ses compétences non plus. Seul son environnement a changé.', ar: 'هبة لم تتغير، ولا مهاراتها. وحدها بيئة عملها تغيّرت.', en: 'Hiba has not changed. Neither have her skills. Only her environment has.' })
    : t(lang, { fr: 'La personne n’a pas changé. Ses compétences non plus. Seul son environnement a changé.', ar: 'الشخص لم يتغير، ولا مهاراته. وحدها بيئة عمله تغيّرت.', en: 'The person has not changed. Neither have their skills. Only their environment has.' });

  return (
    <div className="model-stage no-print" ref={stage}>
      {rules.map((rule) => {
        const done = accepted.includes(rule.id);
        return (
          <div key={rule.id} ref={(el) => { labels.current[rule.id] = el; }} className={`model-label office-label ${done ? 'is-done' : 'is-barrier'}`} aria-hidden="true">
            {done ? <Check size={13} /> : <TriangleAlert size={13} />}{t(lang, rule.label)}
          </div>
        );
      })}
      {failed ? (
        <p className="model-failed">{t(lang, { fr: 'La scène 3D ne peut pas s’afficher sur cet appareil. La liste des mesures fonctionne normalement.', ar: 'لا يمكن عرض المشهد ثلاثي الأبعاد على هذا الجهاز. قائمة التدابير تعمل بشكل عادي.', en: 'The 3D scene cannot be shown on this device. The list of measures works as usual.' })}</p>
      ) : (
        <div className="model-tools" role="group" aria-label={t(lang, { fr: 'Bouger la scène', ar: 'تحريك المشهد', en: 'Move the scene' })}>
          <button type="button" onClick={() => model.current?.zoom(0.75)} aria-label={t(lang, { fr: 'Rapprocher', ar: 'تقريب', en: 'Zoom in' })}><Plus size={18} aria-hidden="true" /></button>
          <button type="button" onClick={() => model.current?.zoom(1.33)} aria-label={t(lang, { fr: 'Éloigner', ar: 'إبعاد', en: 'Zoom out' })}><Minus size={18} aria-hidden="true" /></button>
          <button type="button" onClick={() => model.current?.turn(-0.6)} aria-label={t(lang, { fr: 'Tourner la scène', ar: 'تدوير المشهد', en: 'Turn the scene' })}><RotateCw size={18} aria-hidden="true" /></button>
          <button type="button" onClick={() => model.current?.reset()} aria-label={t(lang, { fr: 'Voir tout le bâtiment', ar: 'عرض المبنى كاملًا', en: 'See the whole building' })}><Undo2 size={18} aria-hidden="true" /></button>
        </div>
      )}
      <p className={failed || !caption ? 'sr-only' : 'model-caption'} role="status">{caption}</p>
    </div>
  );
}
