import { allStructures, metadata, qadirinSummary, concours, demarches, cnssPrestations } from './qadirinData';
import type { StructureCategory } from '../types';

export const datasets = [...metadata.datasets, ...qadirinSummary.newDatasets];
export const placeSource: Record<StructureCategory, string> = {
  coaph: 'coaph',
  mjcc: 'mjcc-2024',
  hospital: 'hopitaux-2025',
  bts: 'bts-2026',
  ofppt: 'geoportail',
  anapec: 'geoportail',
  entraide: 'geoportail',
  handicap_assoc: 'geoportail',
};
const from = (id: string) => allStructures.filter((s) => placeSource[s.category] === id);
export const geo = from('geoportail');
export const exact = geo.filter((s) => s.coordQuality === 'gps_exact');
export const counts: Record<string, number> = {
  ...Object.fromEntries([...new Set(Object.values(placeSource))].map((id) => [id, from(id).length])),
  idarati: demarches.length,
  'concours-etat': concours.reservedRows.length,
  'concours-ep': concours.summary.etablissementsRows + concours.summary.collectivitesRows,
  cnss: cnssPrestations.length,
};
