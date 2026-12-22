import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Minus, Play, Plus, RotateCcw, RotateCw, Square, Undo2, Volume2 } from 'lucide-react';
import { t } from '../i18n';
import type { Lang } from '../types';
import { loadAfter, openingOrder, regionGaps } from '../utils/coverage';
import { toCsv } from '../utils/explore';
import { mapTour } from '../utils/mapTour';
import type { MoroccoModel } from '../utils/moroccoModel';
import { PROVINCES } from '../data/provinces';
import { playNaturalTts, stopAllSpeech } from '../utils/ttsPlayer';

const REGIONS = regionGaps();
const ORDER = openingOrder(REGIONS);
const HIGHEST = REGIONS[0].peoplePerCentre;
const GAPS = new Set(ORDER.map((s) => s.province.nameFr));
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

export default function MinistryMap3D({ lang }: { lang: Lang }) {
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
  const [regionCode, setRegionCode] = useState('');
  const [caption, setCaption] = useState('');
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const labels = useRef<Record<string, HTMLElement | null>>({});
  const model = useRef<MoroccoModel | null>(null);
  const run = useRef(0); // a new number cancels the sequence in progress
  const latest = useRef({ lang, opened, pick: (_: string) => {} });

  const number = new Intl.NumberFormat(lang === 'ar' ? 'ar-MA' : lang);
  const hundreds = (n: number) => number.format(Math.round(n / 100) * 100);
  const name = (p: { nameAr: string; nameFr: string }) => (lang === 'ar' ? p.nameAr : p.nameFr);
  const region = REGIONS.find((r) => r.code === regionCode);
  const peak = Math.max(...REGIONS.map((r) => loadAfter(r, opened)));

  const stop = () => {
    run.current++;
    stopAllSpeech();
    setPlaying(false);
    setCaption('');
  };
  const show = (code: string) => {
    setRegionCode(code);
    model.current?.focus(code);
  };
  const toggle = (province: string) => {
    stop();
    setOpened((now) => {
      const next = new Set(now);
      if (!next.delete(province)) next.add(province);
      return next;
    });
  };
  const openAll = async (id: number, pause: number) => {
    for (const { province } of ORDER) {
      if (run.current !== id) return;
      setOpened((now) => new Set(now).add(province.nameFr));
      await wait(pause);
    }
  };
  const playPlan = async () => {
    stop();
    const id = run.current;
    setPlaying(true);
    show('');
    setOpened(new Set());
    await wait(900);
    await openAll(id, 650);
    if (run.current === id) setPlaying(false);
  };
  const playTour = async () => {
    stop();
    const id = run.current;
    setPlaying(true);
    setOpened(new Set());
    for (const step of mapTour(REGIONS)) {
      if (run.current !== id) return;
      const text = step.text[lang];
      setCaption(text);
      show(step.region);
      if (step.plan) void openAll(id, 900);
      // Without sound, the caption still stays long enough to be read.
      await Promise.all([
        wait(text.length * 55),
        new Promise<void>((done) => void playNaturalTts({ text, lang, onStatus: (s) => s !== 'playing' && done() })),
      ]);
    }
    if (run.current === id) stop();
  };

  latest.current = {
    lang,
    opened,
    pick: (province) => {
      show(PROVINCES.find((p) => p.nameFr === province)!.regionCode);
      if (GAPS.has(province)) toggle(province);
    },
  };

  useEffect(() => {
    let gone = false;
    void import('../utils/moroccoModel')
      .then(({ createMoroccoModel }) => {
        if (gone || !stage.current) return;
        model.current = createMoroccoModel(stage.current, labels.current, {
          pick: (province) => latest.current.pick(province),
          hover: (province, x, y) => {
            const el = tag.current;
            const p = PROVINCES.find((q) => q.nameFr === province);
            if (!el) return;
            el.hidden = !p;
            if (p) {
              el.textContent = latest.current.lang === 'ar' ? p.nameAr : p.nameFr;
              el.style.transform = `translate(${x + 14}px, ${y + 14}px)`;
            }
          },
        });
        paint(latest.current.opened);
      })
      .catch(() => setFailed(true));
    return () => {
      gone = true;
      run.current++;
      stopAllSpeech();
      model.current?.dispose();
      model.current = null;
    };
  }, []);

  const paint = (open: ReadonlySet<string>) =>
    model.current?.update(
      Object.fromEntries(REGIONS.map((r) => [r.code, loadAfter(r, open) / HIGHEST])),
      (p) => (open.has(p) ? 'open' : GAPS.has(p) ? 'gap' : 'served'),
    );
  useEffect(() => { paint(opened); }, [opened]);

  const plan = useMemo(() => ORDER.filter((s) => opened.has(s.province.nameFr)), [opened]);
  const download = () => {
    const rows = [
      [t(lang, { fr: 'Priorité', ar: 'الأولوية', en: 'Priority' }), t(lang, { fr: 'Région', ar: 'الجهة', en: 'Region' }), t(lang, { fr: 'Province', ar: 'الإقليم', en: 'Province' }), t(lang, { fr: 'Maisons de jeunes ouvertes', ar: 'دور شباب مفتوحة', en: 'Open youth centres' }), t(lang, { fr: 'Exemples de lieux', ar: 'أمثلة لأماكن', en: 'Example places' }), t(lang, { fr: 'Personnes par centre aujourd’hui (région, estimation)', ar: 'الأشخاص لكل مركز اليوم (الجهة، تقدير)', en: 'People per centre today (region, estimate)' }), t(lang, { fr: 'Avec ce plan', ar: 'مع هذه الخطة', en: 'With this plan' })],
      ...plan.map(({ region: r, province: p }, i) => [i + 1, name(r), name(p), p.hosts.length, p.hosts.slice(0, 3).map(name).join(' ; '), Math.round(r.peoplePerCentre / 100) * 100, Math.round(loadAfter(r, opened) / 100) * 100]),
    ];
    const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'qadirin-plan.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="model">
      <div className="model-stage" ref={stage}>
        {REGIONS.map((r) => (
          <div key={r.code} ref={(el) => { labels.current[r.code] = el; }} className="model-label" aria-hidden="true">
            {name(r)} <strong>{hundreds(loadAfter(r, opened))}</strong>
          </div>
        ))}
        <div className="model-tag" ref={tag} hidden aria-hidden="true" />
        {failed && <p className="model-failed">{t(lang, { fr: 'La carte 3D ne peut pas s’afficher sur cet appareil. La liste des provinces fonctionne normalement.', ar: 'لا يمكن عرض الخريطة ثلاثية الأبعاد على هذا الجهاز. لائحة الأقاليم تعمل بشكل عادي.', en: 'The 3D map cannot be shown on this device. The list of provinces works as usual.' })}</p>}
        {!failed && (
          <div className="model-tools" role="group" aria-label={t(lang, { fr: 'Bouger la carte', ar: 'تحريك الخريطة', en: 'Move the map' })}>
            <button type="button" onClick={() => model.current?.zoom(0.75)} aria-label={t(lang, { fr: 'Rapprocher', ar: 'تقريب', en: 'Zoom in' })}><Plus size={18} aria-hidden="true" /></button>
            <button type="button" onClick={() => model.current?.zoom(1.33)} aria-label={t(lang, { fr: 'Éloigner', ar: 'إبعاد', en: 'Zoom out' })}><Minus size={18} aria-hidden="true" /></button>
            <button type="button" onClick={() => model.current?.turn(-0.6)} aria-label={t(lang, { fr: 'Tourner la carte', ar: 'تدوير الخريطة', en: 'Turn the map' })}><RotateCw size={18} aria-hidden="true" /></button>
            <button type="button" onClick={() => show('')} aria-label={t(lang, { fr: 'Voir tout le Maroc', ar: 'عرض المغرب كاملًا', en: 'See all of Morocco' })}><Undo2 size={18} aria-hidden="true" /></button>
          </div>
        )}
        {caption && <p className="model-caption" role="status">{caption.replace(/\d{4,}/g, (n) => number.format(Number(n)))}</p>}
      </div>

      <div className="model-panel">
        <ul className="model-legend">
          <li><span className="model-key model-key-height" aria-hidden="true" />{t(lang, { fr: 'Plus une région est haute, plus chaque centre COAPH a de personnes à servir.', ar: 'كلما ارتفعت الجهة، زاد عدد الأشخاص لكل مركز COAPH.', en: 'The higher a region, the more people each COAPH centre has to serve.' })}</li>
          <li><span className="model-key model-key-gap" aria-hidden="true" />{t(lang, { fr: 'Province sans centre. Cliquez dessus pour y ouvrir un point d’accueil.', ar: 'إقليم بلا مركز. اضغط عليه لتفتح فيه شباكًا.', en: 'Province without a centre. Click it to open a desk there.' })}</li>
          <li><span className="model-key model-key-open" aria-hidden="true" />{t(lang, { fr: 'Point d’accueil ouvert dans votre plan.', ar: 'شباك مفتوح في خطتك.', en: 'Desk opened in your plan.' })}</li>
        </ul>

        <dl className="model-result" aria-live="polite">
          <div>
            <dt>{t(lang, { fr: 'Provinces sans centre', ar: 'أقاليم بلا مركز', en: 'Provinces without a centre' })}</dt>
            <dd>{number.format(ORDER.length - opened.size)}</dd>
            <dd className="rights-meta">{t(lang, { fr: `aujourd’hui : ${ORDER.length}`, ar: `اليوم: ${ORDER.length}`, en: `today: ${ORDER.length}` })}</dd>
          </div>
          <div>
            <dt>{t(lang, { fr: 'Personnes par centre, région la plus chargée', ar: 'أشخاص لكل مركز في أكثر جهة ضغطًا', en: 'People per centre, most loaded region' })}</dt>
            <dd>{hundreds(peak)}</dd>
            <dd className="rights-meta">{t(lang, { fr: `aujourd’hui : ${hundreds(HIGHEST)}`, ar: `اليوم: ${hundreds(HIGHEST)}`, en: `today: ${hundreds(HIGHEST)}` })}</dd>
          </div>
        </dl>

        <div className="model-actions">
          {playing ? (
            <button type="button" className="btn-primary" onClick={stop}><Square size={16} aria-hidden="true" />{t(lang, { fr: 'Arrêter', ar: 'إيقاف', en: 'Stop' })}</button>
          ) : (
            <>
              <button type="button" className="btn-primary" onClick={() => void playPlan()}><Play size={16} aria-hidden="true" />{t(lang, { fr: 'Voir le plan proposé', ar: 'شاهد الخطة المقترحة', en: 'Watch the proposed plan' })}</button>
              <button type="button" className="btn-secondary" onClick={() => void playTour()}><Volume2 size={16} aria-hidden="true" />{t(lang, { fr: 'Explication à écouter', ar: 'شرح صوتي', en: 'Spoken tour' })}</button>
            </>
          )}
          <button type="button" className="btn-secondary" disabled={!opened.size} onClick={() => { stop(); setOpened(new Set()); show(''); }}><RotateCcw size={16} aria-hidden="true" />{t(lang, { fr: 'Recommencer', ar: 'ابدأ من جديد', en: 'Start again' })}</button>
          <button type="button" className="btn-secondary" disabled={!plan.length} onClick={download}><Download size={16} aria-hidden="true" />{t(lang, { fr: 'Télécharger mon plan', ar: 'تحميل خطتي', en: 'Download my plan' })}</button>
        </div>

        <fieldset className="model-list">
          <legend>{t(lang, { fr: 'Où ouvrir, par ordre de priorité', ar: 'أين نفتح؟ حسب الأولوية', en: 'Where to open, in order of priority' })}</legend>
          <ol>
            {ORDER.map(({ region: r, province: p }) => (
              <li key={p.nameFr}>
                <label>
                  <input type="checkbox" checked={opened.has(p.nameFr)} onChange={() => { show(r.code); toggle(p.nameFr); }} />
                  <span><strong>{name(p)}</strong> <span className="rights-meta">{t(lang, { fr: `Maisons de jeunes ouvertes : ${p.hosts.length}`, ar: `دور شباب مفتوحة: ${p.hosts.length}`, en: `Open youth centres: ${p.hosts.length}` })}</span></span>
                </label>
              </li>
            ))}
          </ol>
        </fieldset>

        <div>
          <label className="field-label" htmlFor="model-region">{t(lang, { fr: 'Regarder une région', ar: 'انظر إلى جهة', en: 'Look at a region' })}</label>
          <select id="model-region" className="input-select" value={regionCode} onChange={(e) => { stop(); show(e.target.value); }}>
            <option value="">{t(lang, { fr: 'Tout le Maroc', ar: 'المغرب كاملًا', en: 'All of Morocco' })}</option>
            {REGIONS.map((r) => <option key={r.code} value={r.code}>{name(r)}</option>)}
          </select>
          {region && (
            <p aria-live="polite">{t(lang, {
              fr: `Environ ${number.format(Math.round(region.people / 1000) * 1000)} personnes à mobilité réduite. Centres COAPH aujourd’hui : ${region.coaphCount}. Personnes par centre : ${hundreds(region.peoplePerCentre)} aujourd’hui, ${hundreds(loadAfter(region, opened))} avec votre plan.`,
              ar: `حوالي ${number.format(Math.round(region.people / 1000) * 1000)} شخص من ذوي الاحتياجات الخاصة. مراكز COAPH اليوم: ${region.coaphCount}. الأشخاص لكل مركز: ${hundreds(region.peoplePerCentre)} اليوم، و${hundreds(loadAfter(region, opened))} مع خطتك.`,
              en: `About ${number.format(Math.round(region.people / 1000) * 1000)} people with disabilities. COAPH centres today: ${region.coaphCount}. People per centre: ${hundreds(region.peoplePerCentre)} today, ${hundreds(loadAfter(region, opened))} with your plan.`,
            })}</p>
          )}
        </div>

        <p className="rights-meta">{t(lang, {
          fr: 'Estimation : population × taux de mobilité réduite de la région (recensement 2024), centres COAPH et maisons de jeunes (data.gov.ma, 2024). Le calcul compte un point d’accueil comme un centre ; il ne tient pas compte du personnel ni des distances. Limites : OpenStreetMap (ODbL), geoBoundaries.',
          ar: 'تقدير: سكان الجهة × نسبة ذوي الاحتياجات الخاصة فيها (إحصاء 2024)، ومراكز COAPH ودور الشباب (data.gov.ma، 2024). يعتبر الحساب كل شباك مركزًا، ولا يأخذ في الاعتبار عدد الموظفين ولا المسافات. الحدود: OpenStreetMap ‏(ODbL)، geoBoundaries.',
          en: 'Estimate: population × disability rate of the region (2024 census), COAPH and youth centres (data.gov.ma, 2024). A desk counts as one centre; staff and distances are not included. Boundaries: OpenStreetMap (ODbL), geoBoundaries.',
        })} <a href="#/sources">{t(lang, { fr: 'Nos sources', ar: 'مصادرنا', en: 'Our sources' })}</a></p>
      </div>
    </div>
  );
}
