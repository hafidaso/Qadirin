import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Download, RotateCcw } from 'lucide-react';
import { PROVINCES, provinceOf, type Province } from '../data/provinces';
import { allStructures, qadirinSummary } from '../data/qadirinData';
import { UI, t, type TrText } from '../i18n';
import type { Lang, Structure, StructureCategory } from '../types';
import { regionGaps } from '../utils/coverage';
import { NO_FILTERS, countBy, filterPlaces, filterProvinces, hasCentre, toCsv, type PlaceFilters } from '../utils/explore';

const REGIONS = regionGaps();
const TYPES = Object.keys(UI.categories) as StructureCategory[];
const PAGE = 25;

type Region = (typeof REGIONS)[number];
type Measure = 'places' | 'people' | 'perCentre' | 'rate' | 'employees';

const MEASURES: Record<Measure, { label: TrText; value?: (r: Region) => number }> = {
  places: { label: { fr: 'Nombre de lieux', ar: 'عدد الأماكن', en: 'Number of places' } },
  people: { label: { fr: 'Personnes à mobilité réduite (estimation)', ar: 'الأشخاص من ذوي الاحتياجات الخاصة (تقدير)', en: 'People with disabilities (estimate)' }, value: (r) => Math.round(r.people / 1000) * 1000 },
  perCentre: { label: { fr: 'Personnes par centre COAPH (estimation)', ar: 'الأشخاص لكل مركز COAPH (تقدير)', en: 'People per COAPH centre (estimate)' }, value: (r) => Math.round(r.peoplePerCentre / 100) * 100 },
  rate: { label: { fr: 'Taux de mobilité réduite (%)', ar: 'نسبة ذوي الاحتياجات الخاصة (%)', en: 'Disability rate (%)' }, value: (r) => r.prevalence },
  employees: { label: { fr: 'Salariés déclarés à la CNSS (2022)', ar: 'الأجراء المصرح بهم في CNSS ‏(2022)', en: 'Employees declared to CNSS (2022)' }, value: (r) => r.cnssEmployees2022 },
};

interface Column<T> {
  key: string;
  label: string;
  value: (row: T) => string | number;
  isGap?: (row: T) => boolean;
}

interface BarItem {
  key: string;
  label: string;
  value: number;
}

export default function MinistryDashboard({ lang }: { lang: Lang }) {
  const [filters, setFilters] = useState<PlaceFilters>(NO_FILTERS);
  const [measure, setMeasure] = useState<Measure>('places');
  const [view, setView] = useState<'provinces' | 'places'>('provinces');
  const [sort, setSort] = useState<{ key: string; down: boolean }>({ key: 'province', down: false });
  const [limit, setLimit] = useState(PAGE);

  const number = new Intl.NumberFormat(lang === 'ar' ? 'ar-MA' : lang);
  const name = (p: { nameAr: string; nameFr: string }) => (lang === 'ar' ? p.nameAr : p.nameFr);
  const typeName = (type: StructureCategory) => t(lang, UI.categories[type]).replace(/ \(\d+\)$/, '');
  const regionName = (code: string) => name(REGIONS.find((r) => r.code === code)!);

  const set = (change: Partial<PlaceFilters>) => {
    setFilters((f) => ({ ...f, ...change }));
    setLimit(PAGE);
  };
  const isFiltered = JSON.stringify(filters) !== JSON.stringify(NO_FILTERS);

  const places = useMemo(() => filterPlaces(filters), [filters]);
  const area = filterProvinces(filters);
  // Each chart keeps showing the other choices of its own filter, so that one click is enough to compare.
  const byRegion = useMemo(() => countBy(filterPlaces({ ...filters, region: '', province: '' }), (s) => s.regionCode), [filters]);
  const byType = useMemo(() => countBy(filterPlaces({ ...filters, type: '' }), (s) => s.category), [filters]);
  const byProvince = useMemo(() => {
    const groups = new Map<Province, Structure[]>();
    for (const s of places) {
      const p = provinceOf(s)!;
      groups.set(p, [...(groups.get(p) ?? []), s]);
    }
    return groups;
  }, [places]);

  // A search has no area of its own: use the provinces of the places it finds.
  const zone = filters.query ? area.filter((p) => byProvince.has(p)) : area;
  const zoneRegions = REGIONS.filter((r) => zone.some((p) => p.regionCode === r.code));
  const national = zone.length === PROVINCES.length;
  const people = national
    ? parseFloat(qadirinSummary.rgph2024.totalPsh.replace(',', '.')) * 1_000_000
    : Math.round(zoneRegions.reduce((sum, r) => sum + r.people, 0) / 1000) * 1000;
  const centres = countBy(allStructures.filter((s) => s.category === 'coaph'), provinceOf);
  const wholeRegions = !filters.province && !filters.gapsOnly && !filters.query;
  const kpis = [
    { value: number.format(places.length), label: t(lang, { fr: 'lieux trouvés', ar: 'عدد الأماكن', en: 'places found' }) },
    { value: number.format(zone.reduce((sum, p) => sum + (centres.get(p) ?? 0), 0)), label: t(lang, { fr: 'centres COAPH dans cette zone', ar: 'مراكز COAPH في هذا النطاق', en: 'COAPH centres in this area' }) },
    { value: number.format(zone.filter((p) => !hasCentre(p)).length), label: t(lang, { fr: 'provinces sans centre COAPH', ar: 'أقاليم بلا مركز COAPH', en: 'provinces without a COAPH centre' }) },
    {
      value: number.format(people),
      label: national
        ? t(lang, { fr: 'personnes à mobilité réduite (recensement 2024)', ar: 'شخص من ذوي الاحتياجات الخاصة (إحصاء 2024)', en: 'people with disabilities (2024 census)' })
        : wholeRegions
        ? t(lang, { fr: 'personnes à mobilité réduite (estimation)', ar: 'شخص من ذوي الاحتياجات الخاصة (تقدير)', en: 'people with disabilities (estimate)' })
        : t(lang, { fr: 'personnes à mobilité réduite dans les régions concernées (estimation)', ar: 'شخص من ذوي الاحتياجات الخاصة في كامل الجهات المعنية (تقدير)', en: 'people with disabilities across the regions concerned (estimate)' }),
    },
  ];

  const measureOf = MEASURES[measure].value;
  const regionBars = REGIONS
    .map((r) => ({ key: r.code, label: name(r), value: measureOf ? measureOf(r) : byRegion.get(r.code) ?? 0 }))
    .sort((a, b) => b.value - a.value);
  const typeBars = TYPES.map((type) => ({ key: type, label: typeName(type), value: byType.get(type) ?? 0 })).sort((a, b) => b.value - a.value);

  const bars = (items: BarItem[], selected: string, onSelect: (key: string) => void, label: string) => {
    const max = Math.max(1, ...items.map((i) => i.value));
    return (
      <div className="region-bars" role="group" aria-label={label}>
        {items.map((item) => (
          <button key={item.key} type="button" aria-pressed={selected === item.key} onClick={() => onSelect(selected === item.key ? '' : item.key)}>
            <span className="region-name">{item.label}</span>
            <span className="region-track" aria-hidden="true"><span style={{ inlineSize: `${(item.value / max) * 100}%` }} /></span>
            <span className="region-value tabular">{number.format(item.value)}</span>
          </button>
        ))}
      </div>
    );
  };

  const provinceColumns: Column<Province>[] = [
    { key: 'province', label: t(lang, { fr: 'Province', ar: 'الإقليم', en: 'Province' }), value: name },
    { key: 'region', label: t(lang, { fr: 'Région', ar: 'الجهة', en: 'Region' }), value: (p) => regionName(p.regionCode) },
    ...TYPES.filter((type) => !filters.type || type === filters.type).map((type) => ({
      key: type,
      label: typeName(type),
      value: (p: Province) => (byProvince.get(p) ?? []).filter((s) => s.category === type).length,
      isGap: (p: Province) => type === 'coaph' && !hasCentre(p),
    })),
  ];
  const placeColumns: Column<Structure>[] = [
    { key: 'name', label: t(lang, { fr: 'Lieu', ar: 'المكان', en: 'Place' }), value: (s) => (lang === 'ar' && s.nameAr) || s.nameFr },
    { key: 'type', label: t(lang, { fr: 'Type', ar: 'النوع', en: 'Type' }), value: (s) => typeName(s.category) },
    { key: 'province', label: t(lang, { fr: 'Province', ar: 'الإقليم', en: 'Province' }), value: (s) => name(provinceOf(s)!) },
    { key: 'region', label: t(lang, { fr: 'Région', ar: 'الجهة', en: 'Region' }), value: (s) => regionName(s.regionCode) },
    {
      key: 'status',
      label: t(lang, { fr: 'État', ar: 'الحالة', en: 'Status' }),
      value: (s) =>
        s.category !== 'mjcc' ? t(lang, { fr: 'Non précisé', ar: 'غير محددة', en: 'Not stated' })
        : s.operational ? t(lang, { fr: 'Ouvert', ar: 'مفتوحة', en: 'Open' })
        : t(lang, { fr: 'Fermé ou en travaux', ar: 'مغلقة أو متوقفة', en: 'Closed or in works' }),
    },
    { key: 'phone', label: t(lang, { fr: 'Téléphone', ar: 'الهاتف', en: 'Phone' }), value: (s) => s.phone.replace(/^\+/, '00') },
  ];

  const sorted = <T,>(rows: T[], columns: Column<T>[]) => {
    const { value } = columns.find((c) => c.key === sort.key) ?? columns[0];
    return [...rows].sort((a, b) => {
      const [x, y] = [value(a), value(b)];
      const order = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), lang);
      return sort.down ? -order : order;
    });
  };

  const download = (rows: (string | number)[][]) => {
    const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `qadirin-${view}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const table = <T,>(rows: T[], columns: Column<T>[], label: string) => {
    const ordered = sorted(rows, columns);
    return (
      <>
        <div className="dash-table-head">
          <p role="status">{t(lang, { fr: 'Lignes :', ar: 'عدد الأسطر:', en: 'Rows:' })} <strong>{number.format(rows.length)}</strong></p>
          <button type="button" className="btn-secondary" disabled={!rows.length} onClick={() => download([columns.map((c) => c.label), ...ordered.map((row) => columns.map((c) => c.value(row)))])}>
            <Download size={16} aria-hidden="true" />
            {t(lang, { fr: 'Télécharger pour Excel', ar: 'تحميل لبرنامج Excel', en: 'Download for Excel' })}
          </button>
        </div>
        {rows.length === 0 ? (
          <p>{t(lang, { fr: 'Aucun résultat. Retirez un filtre.', ar: 'لا توجد نتائج. احذف أحد الفلاتر.', en: 'No results. Remove a filter.' })}</p>
        ) : (
          <div className="data-table-wrap" tabIndex={0} role="region" aria-label={label}>
            <table className="data-table">
              <thead>
                <tr>
                  {columns.map((c) => {
                    const active = c.key === sort.key;
                    return (
                      <th key={c.key} scope="col" aria-sort={active ? (sort.down ? 'descending' : 'ascending') : undefined}>
                        <button type="button" className="dash-sort" onClick={() => setSort({ key: c.key, down: active ? !sort.down : typeof c.value(rows[0]) === 'number' })}>
                          {c.label}
                          {active && (sort.down ? <ArrowDown size={14} aria-hidden="true" /> : <ArrowUp size={14} aria-hidden="true" />)}
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {ordered.slice(0, limit).map((row, i) => (
                  <tr key={i}>
                    {columns.map((c) => {
                      const value = c.value(row);
                      return <td key={c.key} className={c.isGap?.(row) ? 'dash-gap' : undefined}><bdi>{typeof value === 'number' ? number.format(value) : value}</bdi></td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {rows.length > limit && (
          <button type="button" className="btn-secondary" onClick={() => setLimit(limit + PAGE * 2)}>
            {t(lang, { fr: 'Afficher plus', ar: 'عرض المزيد', en: 'Show more' })}
          </button>
        )}
      </>
    );
  };

  const all = t(lang, { fr: 'Toutes', ar: 'الكل', en: 'All' });
  const chooseRegion = (region: string) => set({ region, province: '' });
  const byName = (a: Province, b: Province) => name(a).localeCompare(name(b), lang);
  const filteredProvinces = filters.type || filters.query || filters.closedOnly ? area.filter((p) => byProvince.has(p)) : area;

  return (
    <div className="dash">
      <section className="panel dash-filters" aria-label={t(lang, { fr: 'Filtres', ar: 'الفلاتر', en: 'Filters' })}>
        <div>
          <label className="field-label" htmlFor="dash-q">{t(lang, { fr: 'Rechercher', ar: 'بحث', en: 'Search' })}</label>
          <input id="dash-q" type="search" className="input-text" value={filters.query} onChange={(e) => set({ query: e.target.value })} placeholder={t(lang, { fr: 'Nom, ville, adresse', ar: 'اسم، مدينة، عنوان', en: 'Name, city, address' })} />
        </div>
        <div>
          <label className="field-label" htmlFor="dash-region">{t(lang, { fr: 'Région', ar: 'الجهة', en: 'Region' })}</label>
          <select id="dash-region" className="input-select" value={filters.region} onChange={(e) => chooseRegion(e.target.value)}>
            <option value="">{all}</option>
            {REGIONS.map((r) => <option key={r.code} value={r.code}>{name(r)}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="dash-province">{t(lang, { fr: 'Province', ar: 'الإقليم', en: 'Province' })}</label>
          <select id="dash-province" className="input-select" value={filters.province} onChange={(e) => set({ province: e.target.value })}>
            <option value="">{all}</option>
            {filterProvinces({ ...filters, province: '' }).sort(byName).map((p) => <option key={p.nameFr} value={p.nameFr}>{name(p)}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="dash-type">{t(lang, { fr: 'Type de lieu', ar: 'نوع المكان', en: 'Type of place' })}</label>
          <select id="dash-type" className="input-select" value={filters.type} onChange={(e) => set({ type: e.target.value as PlaceFilters['type'] })}>
            <option value="">{all}</option>
            {TYPES.map((type) => <option key={type} value={type}>{typeName(type)}</option>)}
          </select>
        </div>
        <div className="dash-checks">
          <label className="show-password">
            <input type="checkbox" checked={filters.gapsOnly} onChange={(e) => set({ gapsOnly: e.target.checked, province: '' })} />
            {t(lang, { fr: 'Provinces sans centre COAPH', ar: 'الأقاليم التي ليس فيها مركز COAPH', en: 'Provinces without a COAPH centre' })}
          </label>
          <label className="show-password">
            <input type="checkbox" checked={filters.closedOnly} onChange={(e) => set({ closedOnly: e.target.checked })} />
            {t(lang, { fr: 'Maisons de jeunes fermées ou en travaux', ar: 'دور الشباب المغلقة أو المتوقفة', en: 'Youth centres closed or in works' })}
          </label>
          <button type="button" className="btn-secondary" disabled={!isFiltered} onClick={() => set(NO_FILTERS)}>
            <RotateCcw size={16} aria-hidden="true" />
            {t(lang, { fr: 'Effacer les filtres', ar: 'مسح الفلاتر', en: 'Clear filters' })}
          </button>
        </div>
      </section>

      <dl className="panel decision-figures dash-kpis">
        {kpis.map((k) => <div key={k.label}><dt>{k.label}</dt><dd>{k.value}</dd></div>)}
      </dl>

      <div className="dash-charts">
        <section className="panel" aria-labelledby="dash-by-region">
          <h2 id="dash-by-region">{t(lang, { fr: 'Par région', ar: 'حسب الجهة', en: 'By region' })}</h2>
          <label className="field-label" htmlFor="dash-measure">{t(lang, { fr: 'Chiffre à comparer', ar: 'الرقم المراد مقارنته', en: 'Figure to compare' })}</label>
          <select id="dash-measure" className="input-select" value={measure} onChange={(e) => setMeasure(e.target.value as Measure)}>
            {(Object.keys(MEASURES) as Measure[]).map((m) => <option key={m} value={m}>{t(lang, MEASURES[m].label)}</option>)}
          </select>
          {bars(regionBars, filters.region, chooseRegion, t(lang, MEASURES[measure].label))}
          {measureOf && <p className="rights-meta">{t(lang, {
            fr: 'Ce chiffre porte sur toute la région : les filtres de type et de recherche ne le changent pas.',
            ar: 'هذا الرقم يخص الجهة كاملة، ولا يتغير مع فلتر النوع أو البحث.',
            en: 'This figure covers the whole region: the type and search filters do not change it.',
          })}</p>}
        </section>
        <section className="panel" aria-labelledby="dash-by-type">
          <h2 id="dash-by-type">{t(lang, { fr: 'Par type de lieu', ar: 'حسب نوع المكان', en: 'By type of place' })}</h2>
          <p className="rights-meta">{t(lang, { fr: 'Cliquez sur une barre pour filtrer toute la page. Cliquez encore pour annuler.', ar: 'اضغط على أي شريط لفلترة الصفحة كلها. اضغط مرة أخرى للإلغاء.', en: 'Click a bar to filter the whole page. Click again to undo.' })}</p>
          {bars(typeBars, filters.type, (type) => set({ type: type as PlaceFilters['type'] }), t(lang, { fr: 'Nombre de lieux par type', ar: 'عدد الأماكن حسب النوع', en: 'Places by type' }))}
        </section>
      </div>

      <section className="panel" aria-labelledby="dash-table">
        <h2 id="dash-table">{t(lang, { fr: 'Tableau détaillé', ar: 'الجدول المفصل', en: 'Detailed table' })}</h2>
        <div className="seg-group-light" role="group" aria-labelledby="dash-table">
          <button type="button" className="seg-btn" aria-pressed={view === 'provinces'} onClick={() => { setView('provinces'); setLimit(PAGE); }}>{t(lang, { fr: 'Par province', ar: 'حسب الإقليم', en: 'By province' })}</button>
          <button type="button" className="seg-btn" aria-pressed={view === 'places'} onClick={() => { setView('places'); setLimit(PAGE); }}>{t(lang, { fr: 'Liste des lieux', ar: 'لائحة الأماكن', en: 'List of places' })}</button>
        </div>
        {view === 'provinces'
          ? table(filteredProvinces, provinceColumns, t(lang, { fr: 'Lieux par province', ar: 'الأماكن حسب الإقليم', en: 'Places by province' }))
          : table(places, placeColumns, t(lang, { fr: 'Liste des lieux', ar: 'لائحة الأماكن', en: 'List of places' }))}
        <p className="rights-meta">{t(lang, {
          fr: 'Les fichiers publics n’ont pas tous la même date (2022 à 2026). Un zéro veut dire « absent du fichier », pas forcément « absent sur le terrain ». Seules les maisons de jeunes indiquent si elles sont ouvertes.',
          ar: 'الملفات العمومية ليست كلها من نفس السنة (2022 إلى 2026). الصفر يعني «غير موجود في الملف»، وليس بالضرورة «غير موجود في الواقع». ودور الشباب وحدها تذكر هل هي مفتوحة.',
          en: 'The public files have different dates (2022 to 2026). A zero means “not in the file”, not always “not on the ground”. Only youth centres state whether they are open.',
        })} <a href="#/sources">{t(lang, { fr: 'Nos sources', ar: 'مصادرنا', en: 'Our sources' })}</a></p>
      </section>
    </div>
  );
}
