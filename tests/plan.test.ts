import { describe, expect, it } from 'vitest';
import { FAM, STYLES } from '@/engine/kin';
import { makePlan, maxPlaylists, minSize, nameFor, placeSong, type Song } from '@/engine/plan';
import { song, songs } from './helpers';

const auto = { count: null, languages: true };
const names = (list: Song[], o = auto) => makePlan(list, o).playlists.map((p) => `${p.name} ${p.songs.length}`);

/** Whatever goes in, every song comes out exactly once. */
function whole(list: Song[], o: { count: number | null; languages: boolean } = auto) {
  const plan = makePlan(list, o);
  const all = plan.playlists.flatMap((p) => p.songs);
  expect(all.length).toBe(list.length);
  expect(new Set(all).size).toBe(list.length);
  expect(new Set(plan.playlists.map((p) => p.name.toLowerCase())).size).toBe(plan.playlists.length);
  expect(plan.playlists.every((p) => p.songs.length > 0)).toBe(true);
  return plan;
}

describe('sorting into playlists', () => {
  it('makes one playlist per broad genre, biggest first', () => {
    expect(names([...songs(40, 'hip'), ...songs(100, 'rock'), ...songs(60, 'pop')])).toEqual(['Rock 100', 'Pop 60', 'Hip-Hop 40']);
  });

  it('folds a small genre into its sibling, and names both when both matter', () => {
    expect(names([...songs(100, 'rock'), ...songs(4, 'metal'), ...songs(80, 'hip')])).toEqual(['Rock 104', 'Hip-Hop 80']);
    expect(names([...songs(7, 'cty'), ...songs(6, 'folk'), ...songs(150, 'pop')])).toEqual(['Pop 150', 'Country & Folk 13']);
  });

  it('lets two siblings stand apart only when both have plenty of songs', () => {
    expect(names([...songs(100, 'rock'), ...songs(8, 'metal'), ...songs(92, 'pop')])).toEqual(['Rock 108', 'Pop 92']);
    expect(names([...songs(100, 'rock'), ...songs(40, 'metal'), ...songs(92, 'pop')])).toEqual(['Rock 100', 'Pop 92', 'Metal 40']);
  });

  it('sends a song to its second genre when the first has no playlist, without a question mark', () => {
    const jazzy = song('jazz', { fam2: FAM['soul']!, share: 0.55 });
    const plan = whole([...songs(90, 'rock'), ...songs(80, 'soul'), jazzy]);
    expect(plan.playlists.find((p) => p.name === 'Soul & Funk')!.songs).toContain(jazzy.track.id);
    expect(plan.unsure).toEqual([]);
  });

  it('never puts rap in rock: a small genre without a sibling goes song by song, marked as a guess', () => {
    const jazz = songs(3, 'jazz');
    const plan = whole([...songs(90, 'rock'), ...songs(90, 'soul'), ...jazz]);
    expect(plan.playlists.map((p) => p.name)).toEqual(['Soul & Funk', 'Rock']);
    expect(plan.playlists[0]!.songs).toEqual(expect.arrayContaining(jazz.map((s) => s.track.id)));
    expect(plan.unsure).toEqual(expect.arrayContaining(jazz.map((s) => s.track.id)));
  });

  it('gives a dozen songs that fit nowhere else a small playlist, and leaves a handful as guesses', () => {
    expect(names([...songs(150, 'rock'), ...songs(130, 'hip'), ...songs(12, 'lat')])).toEqual(['Rock 150', 'Hip-Hop 130', 'Latin 12']);
    expect(names([...songs(150, 'rock'), ...songs(130, 'hip'), ...songs(3, 'talk')])).toEqual(['Rock 153', 'Hip-Hop 130']);
  });

  it('places songs nobody knows, and says so', () => {
    const unknown = songs(5, null, { sure: 0, lang: '' });
    const plan = whole([...songs(60, 'rock'), ...songs(30, 'pop'), ...unknown]);
    expect(plan.unsure.sort()).toEqual(unknown.map((s) => s.track.id).sort());
    expect(whole(songs(12, null, { sure: 0, lang: '' })).playlists.map((p) => p.name)).toEqual(['Everything']);
  });

  it('gives a language its own playlist next to the genre', () => {
    expect(names([...songs(80, 'hip'), ...songs(20, 'hip', { lang: 'el' }), ...songs(100, 'rock')])).toEqual(['Rock 100', 'Hip-Hop 80', 'Greek Hip-Hop 20']);
  });

  it('keeps a few songs in another language where they are', () => {
    expect(names([...songs(80, 'hip'), ...songs(3, 'hip', { lang: 'el' }), ...songs(100, 'rock')])).toEqual(['Rock 100', 'Hip-Hop 83']);
  });

  it('names a playlist for its language when nearly all of it is one', () => {
    expect(names([...songs(50, 'world', { lang: 'el' }), ...songs(100, 'rock')])).toEqual(['Rock 100', 'Greek 50']);
    expect(names([...songs(40, 'pop', { lang: 'el' }), ...songs(2, 'pop'), ...songs(100, 'rock')])).toEqual(['Rock 100', 'Greek Pop 42']);
  });

  it('never makes a "Spanish Latin" or splits music without words', () => {
    expect(names([...songs(60, 'lat', { lang: 'es' }), ...songs(40, 'lat', { lang: 'en' }), ...songs(30, 'clas', { lang: 'de' }), ...songs(30, 'clas')])).toEqual(['Latin 100', 'Classical 60']);
  });

  it('can leave languages together', () => {
    expect(names([...songs(80, 'hip'), ...songs(20, 'hip', { lang: 'el' })], { count: null, languages: false })).toEqual(['Hip-Hop 100']);
  });

  it('makes exactly as many playlists as asked', () => {
    const lib = [
      ...songs(80, 'elec', { style: STYLES.indexOf('House') }), ...songs(40, 'elec', { style: STYLES.indexOf('Techno') }), ...songs(60, 'rock'), ...songs(30, 'alt'),
      ...songs(20, 'metal'), ...songs(50, 'hip'), ...songs(15, 'hip', { lang: 'es' }), ...songs(10, 'jazz'), ...songs(6, 'cty'),
    ];
    for (let k = 1; k <= 9; k++) expect(whole(lib, { count: k, languages: true }).playlists.length, `asked for ${k}`).toBe(k);
    // Three from nine genres: the big ones stay themselves, the handful of jazz and country is spread out.
    expect(whole(lib, { count: 3, languages: true }).playlists.map((p) => p.name)).toEqual(['Electronic', 'Rock & Alternative', 'Hip-Hop']);
  });

  it('stays within its own limits on a big mixed library', () => {
    const fams = ['pop', 'hip', 'rnb', 'soul', 'rock', 'alt', 'metal', 'punk', 'elec', 'amb', 'cty', 'folk', 'jazz', 'blue', 'clas', 'ost', 'lat', 'bra', 'reg', 'afr', 'kpop', 'jpop', 'desi', 'world'];
    const lib = fams.flatMap((f, i) => songs(40 + i * 7, f, { lang: i % 5 === 0 ? 'fr' : 'en' }));
    const plan = whole(lib);
    expect(plan.playlists.length).toBeLessThanOrEqual(maxPlaylists(lib.length));
    expect(Math.min(...plan.playlists.map((p) => p.songs.length))).toBeGreaterThanOrEqual(minSize(lib.length));
  });

  it('gives the same answer every time and copes with odd lists', () => {
    const lib = [...songs(30, 'rock'), ...songs(30, 'pop'), ...songs(9, 'jazz'), ...songs(4, null, { sure: 0 })];
    expect(makePlan(lib, auto)).toEqual(makePlan(lib, auto));
    expect(makePlan([], auto).playlists).toEqual([]);
    whole(songs(1, 'pop'));
    whole([song('rock'), song('hip')]);
    whole([song(null), song('hip')], { count: 5, languages: true });
  });
});

describe('names', () => {
  it('reads naturally', () => {
    const g = (fam: string, n: number, lang = 'en') => songs(n, fam, { lang }).map((s) => s.genre);
    const r = (...f: string[]) => ({ fams: f.map((x) => FAM[x]!) });
    expect(nameFor([...g('rock', 50), ...g('metal', 30)], r('rock', 'metal')).name).toBe('Rock & Metal');
    expect(nameFor([...g('rock', 90), ...g('metal', 5)], r('rock', 'metal')).name).toBe('Rock');
    expect(nameFor([...g('rnb', 50), ...g('soul', 30)], r('rnb', 'soul')).name).toBe('R&B & Soul');
    expect(nameFor([...g('kpop', 50), ...g('jpop', 30)], r('kpop', 'jpop')).name).toBe('K-Pop & J-Pop');
    expect(nameFor(g('hip', 9, 'el'), { ...r('hip'), langs: ['el'] }).name).toBe('Greek Hip-Hop');
    expect(nameFor(g('elec', 9), { ...r('elec'), styles: [STYLES.indexOf('House')] }).name).toBe('House');
  });
});

describe('placing one new song', () => {
  const lib = [...songs(80, 'hip'), ...songs(20, 'hip', { lang: 'el' }), ...songs(100, 'rock'), ...songs(8, 'metal')];
  const { playlists } = makePlan(lib, auto);
  const at = (s: Song, rules: Record<string, string> = {}) => {
    const r = placeSong(s, playlists, rules);
    return r && `${playlists.find((p) => p.key === r.key)!.name}${r.sure ? '' : '?'}`;
  };

  it('follows the same rules as the sort', () => {
    expect(at(song('hip'))).toBe('Hip-Hop');
    expect(at(song('hip', { lang: 'el' }))).toBe('Greek Hip-Hop');
    expect(at(song('metal'))).toBe('Rock');
    expect(at(song('punk'))).toBe('Rock?');
    expect(at(song('clas'))).toBeNull();
    expect(at(song(null))).toBeNull();
  });

  it('puts an artist where you put them before', () => {
    const rock = playlists.find((p) => p.name === 'Rock')!.key;
    const s = song('hip');
    expect(at(s, { [s.track.artists[0]!.id]: rock })).toBe('Rock');
  });
});
