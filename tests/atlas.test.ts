import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Atlas } from '@/atlas/atlas';
import { nameKey, titleKey } from '@/atlas/keys';
import tables from '@/atlas/tables.json';
import { classify, classifyTrack } from '@/engine/classify';
import { FAMILIES, STYLES } from '@/engine/kin';
import type { Track } from '@/types';
import { track } from './helpers';

const file = readFileSync('public/atlas.bin');
const atlas = new Atlas(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer);
const fam = (i: number) => FAMILIES[i]?.id;

/** The shipped genre data itself. If a rebuild of the atlas breaks one of these, look before shipping it. */
describe('the genre atlas', () => {
  it('holds what it says it holds', () => {
    expect(atlas.sizes.artists).toBeGreaterThan(400_000);
    expect(atlas.sizes.names).toBeGreaterThan(700_000);
    expect(atlas.sizes.albums).toBeGreaterThan(15_000);
    expect(tables.families.length).toBeLessThanOrEqual(31);
    expect(tables.styles.length).toBeLessThanOrEqual(255);
  });

  it.each([
    ['2ye2Wgw4gimLv2eAKyk1NB', 'Metallica', 'metal', 'en'],
    ['4Z8W4fKeB5YxbusRsdQVPb', 'Radiohead', 'alt', 'en'],
    ['2YZyLoL8N0Wb9xBt1NhZWg', 'Kendrick Lamar', 'hip', 'en'],
    ['06HL4z0CvFAxyc27GXpf02', 'Taylor Swift', 'pop', 'en'],
    ['3ObDUGvTK5W2QJqBQyIkm1', 'ΛΕΞ', 'hip', 'el'],
    ['4cgCxnsmy9kDcl3oA2BYRY', 'Χάρις Αλεξίου', 'world', 'el'],
    ['4q3ewBCX7sLwd24euuV69X', 'Bad Bunny', 'lat', 'es'],
    ['3Nrfpe0tUJi4K4DXYWgMUX', 'BTS', 'kpop', 'en'],
    ['64tJ2EAv1R6UaZqc4iOCyj', 'YOASOBI', 'jpop', 'ja'],
    ['0kbYTNQb4Pb1rPbbaF0pT4', 'Miles Davis', 'jazz', 'en'],
    ['5aIqB5nVVvmFsvSdExz408', 'Johann Sebastian Bach', 'clas', 'en'],
    ['2QsynagSdAqZj3U9HgDzjD', 'Bob Marley & The Wailers', 'reg', 'en'],
    ['0YC192cP3KPCRWx8zr8MfZ', 'Hans Zimmer', 'ost', 'en'],
  ])('%s is %s: %s', (id, name, genre, lang) => {
    const byId = atlas.artist(id)!;
    expect([fam(byId.fam), byId.lang, byId.sure]).toEqual([genre, lang, 3]);
    expect(fam(atlas.name(nameKey(name))!.fam)).toBe(genre);
  });

  it('knows nothing about artists nobody listed', () => {
    expect(atlas.artist('0000000000000000000000')).toBeNull();
    expect(atlas.artist('')).toBeNull();
    expect(atlas.name(nameKey('Zxqv Wombat Orchestra 77'))).toBeNull();
  });

  it('refuses a file of another version', () => {
    expect(() => new Atlas(new ArrayBuffer(24))).toThrow(/does not match/);
  });
});

describe('finding a song its genre', () => {
  const by = (name: string, id = '', t: Partial<Track> = {}) => track({ artists: [{ id, name }], ...t });
  const genre = (t: Track) => classifyTrack(atlas, t);

  it('goes by the artist ID first and the name when there is none', () => {
    expect(genre(by('whatever it is called now', '2ye2Wgw4gimLv2eAKyk1NB'))).toMatchObject({ why: 'artist', sure: 3 });
    const named = genre(by('Metallica'));
    expect([fam(named.fam), named.why, named.sure]).toEqual(['metal', 'name', 3]);
  });

  it("doubts a stranger who shares a famous artist's name", () => {
    expect(genre(by('Metallica', '1111111111111111111111')).sure).toBe(1);
  });

  it('lets an album be another kind of music than its artist', () => {
    const country = genre(by('Beyoncé', '6vWDO969PvNqNYHIOW5v0m', { album: { id: 'x', name: 'COWBOY CARTER' } }));
    expect([fam(country.fam), fam(country.fam2), country.why]).toEqual(['cty', 'rnb', 'album']);
    expect(fam(genre(by('Post Malone', '246dkjvS1zLTtiykXe5h60', { album: { id: 'x', name: 'F-1 Trillion: Long Bed' } })).fam)).toBe('cty');
    expect(fam(genre(by('Beyoncé', '6vWDO969PvNqNYHIOW5v0m', { album: { id: 'x', name: 'Lemonade' } })).fam)).toBe('rnb');
  });

  it.each([
    ['Last Christmas', true], ['Wonderful Christmastime', true], ['Feliz Navidad', true], ['Santa Tell Me', true], ['Carol of the Bells', true], ['Χριστούγεννα', true], ['Stille Nacht', true],
    ['Santa Monica', false], ['Santa', false], ['Oh! Carol', false], ['Joy', false], ['Snowman', false],
  ])('Christmas or not: %s', (name, yes) => {
    expect(fam(genre(by('Taylor Swift', '06HL4z0CvFAxyc27GXpf02', { name })).fam) === 'xmas').toBe(yes);
  });

  it("doesn't file Noel Gallagher under Christmas", () => {
    const g = genre(by("Noel Gallagher's High Flying Birds", '', { album: { id: 'x', name: "Noel Gallagher's High Flying Birds" } }));
    expect(fam(g.fam)).not.toBe('xmas');
  });

  it('reads the language from the alphabet, else from the artist', () => {
    expect(genre(by('Nobody Knows This One', '', { name: 'Μέρες και νύχτες' })).lang).toBe('el');
    expect(genre(by('ΛΕΞ', '3ObDUGvTK5W2QJqBQyIkm1', { name: 'G.T.K.' })).lang).toBe('el');
    expect(genre(by('YOASOBI', '64tJ2EAv1R6UaZqc4iOCyj', { name: '夜' })).lang).toBe('ja');
  });

  it('uses a guest, the title, or the rest of the library for artists nobody knows', () => {
    const guest = genre(track({ artists: [{ id: '', name: 'Zxqv Wombat 77' }, { id: '2YZyLoL8N0Wb9xBt1NhZWg', name: 'Kendrick Lamar' }] }));
    expect([fam(guest.fam), guest.why, guest.sure]).toEqual(['hip', 'guest', 1]);
    const title = genre(by('Zxqv Wombat 77', '', { name: 'Cello Suite No. 1 in G major: Prelude' }));
    expect([fam(title.fam), title.why]).toEqual(['clas', 'title']);
    const [, lone] = classify(atlas, [track({ artists: [{ id: '2ye2Wgw4gimLv2eAKyk1NB', name: 'Metallica' }, { id: 'w', name: 'Zxqv Wombat 77' }] }), by('Zxqv Wombat 77', 'w')]);
    expect([fam(lone!.genre.fam), lone!.genre.why, lone!.genre.sure]).toEqual(['metal', 'library', 1]);
    expect(genre(by('Zxqv Wombat 77'))).toMatchObject({ fam: -1, sure: 0, why: 'none' });
  });

  it('keeps sub-genres inside their broad genre', () => {
    const g = genre(by('Metallica', '2ye2Wgw4gimLv2eAKyk1NB'));
    expect(STYLES[g.style]).toBe('Thrash Metal');
  });

  it('matches album titles without their edition', () => {
    expect(titleKey('Abbey Road (Super Deluxe Edition)')).toBe(titleKey('Abbey Road - 2019 Remaster'));
  });
});
