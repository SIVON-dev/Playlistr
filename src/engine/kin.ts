/** How close two broad genres are, 0-1. Used to merge playlists that are too small and to place songs with no home. */
import tables from '@/atlas/tables.json';

export interface Family {
  id: string;
  name: string;
  emoji: string;
  clan: string;
}

export const FAMILIES = tables.families as Family[];
export const STYLES = tables.styles as string[];
export const FAM = Object.fromEntries(FAMILIES.map((f, i) => [f.id, i])) as Record<string, number>;

const TABLE: Record<string, Record<string, number>> = {
  pop: { kpop: 0.4, jpop: 0.4, cpop: 0.4, elec: 0.35, rnb: 0.35, alt: 0.3, rock: 0.3, desi: 0.3, mena: 0.3, world: 0.3, soul: 0.25, lat: 0.25, folk: 0.25, cty: 0.25, afr: 0.25, reg: 0.2, gosp: 0.2, xmas: 0.2, bra: 0.2, hip: 0.2, jazz: 0.15, ost: 0.15, kids: 0.15 },
  hip: { rnb: 0.45, afr: 0.3, reg: 0.25, soul: 0.25, elec: 0.2, lat: 0.2, amb: 0.15 },
  rnb: { soul: 0.6, afr: 0.25, jazz: 0.2, gosp: 0.2, amb: 0.1 },
  soul: { jazz: 0.35, blue: 0.3, gosp: 0.25, elec: 0.15, reg: 0.15 },
  rock: { alt: 0.7, metal: 0.55, punk: 0.55, blue: 0.35, cty: 0.25, folk: 0.25, jpop: 0.15 },
  alt: { punk: 0.55, metal: 0.4, folk: 0.35, elec: 0.25, amb: 0.2 },
  metal: { punk: 0.5, elec: 0.1 },
  punk: { reg: 0.1 },
  elec: { amb: 0.5, afr: 0.15 },
  amb: { clas: 0.4, ost: 0.35, jazz: 0.25, folk: 0.15 },
  cty: { folk: 0.6, blue: 0.25, gosp: 0.15 },
  folk: { world: 0.35, blue: 0.2, gosp: 0.15 },
  jazz: { blue: 0.5, clas: 0.3, bra: 0.25, lat: 0.2, ost: 0.15, xmas: 0.1 },
  blue: { gosp: 0.15 },
  clas: { ost: 0.55, world: 0.1, xmas: 0.1 },
  ost: { kids: 0.2, jpop: 0.15 },
  lat: { bra: 0.4, reg: 0.25, world: 0.2, afr: 0.15 },
  bra: { world: 0.2 },
  reg: { afr: 0.3 },
  afr: { world: 0.25 },
  kpop: { jpop: 0.5, cpop: 0.5 },
  jpop: { cpop: 0.5 },
  desi: { mena: 0.35, world: 0.3 },
  mena: { world: 0.4 },
  kids: { talk: 0.15 },
};

const KIN: number[][] = FAMILIES.map((a, i) =>
  FAMILIES.map((b, j) => (i === j ? 1 : (TABLE[a.id]?.[b.id] ?? TABLE[b.id]?.[a.id] ?? 0.05))),
);

export const kin = (a: number, b: number): number => (a < 0 || b < 0 ? 0 : KIN[a]![b]!);

/** Close enough to share a playlist when one of them is too small to stand alone. */
export const SIBLINGS = 0.5;
