import { memo, useState } from 'react';
import { UI, t, copyFor } from '../i18n';
import type { Lang } from '../types';
import { allStructures, regionalStats } from '../data/qadirinData';
import { datasets, placeSource } from '../data/sourceFacts';

const colors = [
  '#ffcf55',
  '#67d2b4',
  '#ffa387',
  '#eff5dc',
  '#96c0f7',
  '#e6a8cf',
  '#c7e36a',
  '#90e7fa',
  '#f2b478',
  '#beadff',
  '#e9f7fe',
  '#a9eacd',
];
const sources = new Map(datasets.map((d) => [d.id, d]));
const regions = new Map(regionalStats.regions.map((r) => [r.code, r]));

// Every dot keeps its record id when the grouping changes. Area follows group size.
export default memo(function Constellation({ lang }: { lang: Lang }) {
  const l = copyFor(lang);
  const number = new Intl.NumberFormat(lang === 'ar' ? 'ar-MA' : lang);
  const [mode, setMode] = useState(0);
  const options = [
    l('Ensemble', 'الكل', 'All'),
    l('Source', 'المصدر', 'Source'),
    l('Ministère', 'الوزارة', 'Ministry'),
    l('Catégorie', 'الفئة', 'Category'),
    l('Région', 'الجهة', 'Region'),
    l('Service', 'الخدمة', 'Service'),
  ];
  const groups = new Map<string, number>();
  const points = allStructures.map((s) => {
    const d = sources.get(placeSource[s.category])!;
    const region = regions.get(s.regionCode);
    const purpose =
      s.category === 'mjcc' || s.category === 'coaph'
        ? l('Analyse de couverture', 'تحليل التغطية', 'Coverage analysis')
        : s.category === 'bts' || s.category === 'ofppt'
          ? l('Recherche de formations', 'البحث عن التكوين', 'Training search')
          : l('Autres lieux sur la carte', 'باقي المواقع على الخريطة', 'Other mapped places');
    const name = [
      l('Lieux référencés', 'المواقع المسجّلة', 'Listed places'),
      d.title,
      d.org === 'Ministère de la Santé' ? l('Santé', 'الصحة', 'Health') : d.org,
      t(lang, UI.categories[s.category]).replace(/ \(\d+\)$/, ''),
      (lang === 'ar' ? region?.nameAr : region?.nameFr) ?? s.regionCode,
      purpose,
    ][mode];
    const n = groups.get(name) ?? 0;
    groups.set(name, n + 1);
    return { id: s.id, name, n, category: s.category };
  });
  const names = [...groups.keys()];
  const cols = Math.min(names.length, Math.ceil(Math.sqrt(names.length * 1.18))),
    rows = Math.ceil(names.length / cols);
  const w = 540 / cols,
    h = 400 / rows;
  const step = (0.45 * Math.min(w, h)) / Math.sqrt(Math.max(...groups.values()));
  return (
    <div className="sky">
      <div className="ed-switch" role="group" aria-label={l('Regrouper par', 'تجميع حسب', 'Group by')}>
        {options.map((o, i) => (
          <button key={i} aria-pressed={i === mode} onClick={() => setMode(i)}>
            {o}
          </button>
        ))}
      </div>
      <div className="sky-content">
        <svg direction="ltr" viewBox="0 0 540 400" aria-hidden="true">
          {points.map(({ id, name, n, category }) => {
            const g = names.indexOf(name),
              a = n * 2.399963,
              r = step * Math.sqrt(n);
            const x = w * ((g % cols) + 0.5) + r * Math.cos(a) * (mode ? 1 : 1.26),
              y = h * (Math.floor(g / cols) + 0.5) + r * Math.sin(a);
            return (
              <circle
                key={id}
                r={Math.min(3.3, step * 0.67)}
                fill={colors[mode ? g % colors.length : Object.keys(placeSource).indexOf(category)]}
                style={{ transform: 'translate(' + x + 'px,' + y + 'px)' }}
              />
            );
          })}
          {mode > 0 &&
            names.map((name, i) => (
              <text
                key={name}
                x={w * ((i % cols) + 0.06)}
                y={h * (Math.floor(i / cols) + 0.19)}
                fill="white"
                fontSize="16"
                fontWeight="700"
              >
                {i + 1}
              </text>
            ))}
        </svg>
        <div>
          <strong role="status">
            {options[mode]} · {number.format(allStructures.length)}
          </strong>
          <table>
            <caption>
              {l('Un point par fiche de lieu.', 'نقطة لكل سجلّ مكان.', 'One dot per place record.')}
            </caption>
            <tbody>
              {names.map((name, i) => (
                <tr key={name}>
                  <th scope="row">
                    {mode > 0 && (
                      <span aria-hidden style={{ background: colors[i % colors.length] }}>
                        {i + 1}
                      </span>
                    )}
                    <bdi lang={mode === 1 ? 'fr' : undefined}>{name}</bdi>
                  </th>
                  <td>{number.format(groups.get(name)!)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <small>
            {mode === 5
              ? l(
                  'Un usage principal par fiche. Tous ces lieux figurent aussi sur la carte.',
                  'استعمال رئيسي واحد لكل سجل. كل المواقع تظهر أيضًا على الخريطة.',
                  'One primary use per record. All places also appear on the map.',
                )
              : l(
                  'Les distances entre points ne sont pas géographiques.',
                  'المسافات بين النقط لا تمثل المسافات الجغرافية.',
                  'Spacing does not represent geographic distance.',
                )}
          </small>
        </div>
      </div>
    </div>
  );
});
