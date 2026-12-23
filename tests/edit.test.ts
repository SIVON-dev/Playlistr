import { describe, expect, it } from 'vitest';
import * as edit from '@/engine/edit';
import { FAM, STYLES } from '@/engine/kin';
import { bestSplits, splitOptions } from '@/engine/split';
import type { Plan } from '@/types';
import { songs } from './helpers';

const plan = (): Plan => ({
  playlists: [
    { key: 'p1', name: 'Rock', emoji: '🎸', rules: [{ fams: [FAM['rock']!] }], songs: ['a', 'b', 'c'] },
    { key: 'p2', name: 'Pop', emoji: '✨', rules: [{ fams: [FAM['pop']!] }], songs: ['d', 'e'] },
  ],
  leftOut: [],
  unsure: ['b', 'e'],
});
const at = (p: Plan) => Object.fromEntries(p.playlists.map((x) => [x.name, x.songs.join('')]));

describe('changing a plan by hand', () => {
  it('moves songs to the top, settles them and leaves the old plan alone', () => {
    const before = plan();
    const after = edit.moveSongs(before, ['b'], 'p2');
    expect(at(after)).toEqual({ Rock: 'ac', Pop: 'bde' });
    expect(after.unsure).toEqual(['e']);
    expect(before).toEqual(plan());
    expect(edit.moveSongs(before, ['b'], 'nowhere')).toBe(before);
  });

  it('moving a song where it already is changes nothing but the question mark', () => {
    expect(at(edit.moveSongs(plan(), ['b'], 'p1'))).toEqual({ Rock: 'abc', Pop: 'de' });
  });

  it('leaves songs out and takes them back', () => {
    const out = edit.leaveOut(plan(), ['a', 'e']);
    expect([at(out), out.leftOut, out.unsure]).toEqual([{ Rock: 'bc', Pop: 'd' }, ['a', 'e'], ['b']]);
    const back = edit.moveSongs(out, ['a'], 'p2');
    expect([at(back), back.leftOut]).toEqual([{ Rock: 'bc', Pop: 'ad' }, ['e']]);
  });

  it('merges playlists together with their rules', () => {
    const m = edit.mergeInto(plan(), 'p2', 'p1');
    expect(at(m)).toEqual({ Rock: 'abcde' });
    expect(m.playlists[0]!.rules).toHaveLength(2);
    expect(edit.mergeInto(plan(), 'p1', 'p1')).toEqual(plan());
  });

  it('deletes a playlist without losing its songs', () => {
    const d = edit.deletePlaylist(plan(), 'p1');
    expect([at(d), d.leftOut, d.unsure]).toEqual([{ Pop: 'de' }, ['a', 'b', 'c'], ['e']]);
  });

  it('makes new playlists with a fresh key and an unused name', () => {
    const one = edit.addPlaylist(plan(), 'Rock', ['d']);
    expect([one.key, at(one.plan)]).toEqual(['p3', { Rock: 'abc', Pop: 'e', 'Rock 2': 'd' }]);
    expect(edit.rename(one.plan, 'p3', '  Late   night ').playlists[2]).toMatchObject({ name: 'Late night', named: true });
    expect(edit.rename(one.plan, 'p3', '   ')).toBe(one.plan);
  });

  it('splitting is not checking: a guess stays a guess', () => {
    const r = edit.pullOut(plan(), { label: 'x', name: 'Britpop', rule: { styles: [1] }, ids: ['b', 'c'] }, '🎧');
    expect([at(r.plan), r.plan.unsure]).toEqual([{ Rock: 'a', Pop: 'de', Britpop: 'bc' }, ['b', 'e']]);
  });
});

describe('ways to split a playlist', () => {
  const house = STYLES.indexOf('House');
  const list = [
    ...songs(30, 'elec', { style: house }, { album: { id: 'x', name: 'y', year: 1996 } }),
    ...songs(20, 'elec', { style: STYLES.indexOf('Techno') }, { album: { id: 'x', name: 'y', year: 2004 } }),
    ...songs(12, 'elec', { lang: 'fr' }),
    ...songs(2, 'elec', { style: STYLES.indexOf('Trance') }),
  ];

  it('offers sub-genres, languages and decades that are really there', () => {
    const groups = splitOptions(list, { name: 'Electronic', rules: [{ fams: [FAM['elec']!] }] });
    expect(groups.map((g) => [g.kind, g.options.map((o) => `${o.label} ${o.ids.length}`)])).toEqual([
      ['style', ['House 30', 'Techno 20']],
      ['language', ['French 12']],
      ['decade', ['1990s 30', '2000s 20']],
    ]);
    expect(groups[0]!.options[0]!.rule).toEqual({ fams: [FAM['elec']!], styles: [house] });
    expect(bestSplits(groups).map((o) => o.label)).toEqual(['House', 'Techno', 'French', '1990s']);
  });

  it('offers nothing when there is nothing to split', () => {
    expect(splitOptions(songs(20, 'rock'), { name: 'Rock', rules: [{ fams: [FAM['rock']!] }] })).toEqual([]);
  });
});
