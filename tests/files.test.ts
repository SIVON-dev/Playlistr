import { describe, expect, it } from 'vitest';
import { parseCsv, readText, splitArtists } from '@/library/files';

const ID = '0VjIjW4GlUZAMYd2vXMi3b';

describe('reading songs from files', () => {
  it("reads Spotify's own data download", () => {
    const lib = JSON.stringify({ tracks: [{ artist: 'The Weeknd', album: 'After Hours', track: 'Blinding Lights', uri: `spotify:track:${ID}` }], albums: [] });
    const [liked] = readText(lib, 'YourLibrary.json');
    expect(liked).toMatchObject({ name: 'Liked Songs', tracks: [{ id: ID, uri: `spotify:track:${ID}`, name: 'Blinding Lights', artists: [{ name: 'The Weeknd' }] }] });
    const pls = JSON.stringify({ playlists: [{ name: 'Gym', items: [{ track: { trackName: 'POWER', artistName: 'Kanye West', albumName: 'MBDTF', trackUri: `spotify:track:${ID}` }, addedDate: '2024-02-01' }, { track: null }] }] });
    expect(readText(pls, 'Playlist1.json')[0]).toMatchObject({ name: 'Gym', tracks: [{ name: 'POWER', added: '2024-02-01T00:00:00Z' }] });
  });

  it('reads an Exportify CSV with quotes, commas and line breaks', () => {
    const csv = `"Track URI","Track Name","Album Name","Artist Name(s)","Release Date"\n"spotify:track:${ID}","Hello, Goodbye","Magical ""Mystery"" Tour","The Beatles","1967-11-27"\n`;
    expect(readText(csv, 'beatles.csv')[0]).toMatchObject({ name: 'beatles', tracks: [{ id: ID, name: 'Hello, Goodbye', album: { name: 'Magical "Mystery" Tour', year: 1967 } }] });
    expect(parseCsv('a;b\n"x\ny";2')).toEqual([['a', 'b'], ['x\ny', '2']]);
  });

  it('keeps separate playlists from one TuneMyMusic file', () => {
    const csv = 'Track name,Artist name,Album,Playlist name,Type,ISRC,Spotify - id\nA,B,C,One,Playlist,,' + ID + '\nD,E,F,Two,Playlist,,\n';
    const lists = readText(csv, 'My Library.csv');
    expect(lists.map((l) => l.name)).toEqual(['One', 'Two']);
    expect(lists[0]!.tracks[0]!.uri).toBe(`spotify:track:${ID}`);
    expect(lists[1]!.tracks[0]!.uri).toBeUndefined();
  });

  it('reads plain lines', () => {
    const [l] = readText('1. Daft Punk - One More Time\nBohemian Rhapsody by Queen\n\nnonsense', 'Pasted songs');
    expect(l!.tracks.map((t) => [t.artists[0]!.name, t.name])).toEqual([['Daft Punk', 'One More Time'], ['Queen', 'Bohemian Rhapsody']]);
  });

  it('tells two artists from one with a comma in the name', () => {
    expect(splitArtists('Drake, 21 Savage')).toEqual(['Drake', '21 Savage']);
    expect(splitArtists('Tyler, The Creator')).toEqual(['Tyler, The Creator']);
    expect(splitArtists('Earth, Wind & Fire')).toEqual(['Earth, Wind & Fire']);
    expect(splitArtists('Drake;21 Savage')).toEqual(['Drake', '21 Savage']);
  });

  it('says what it can read when it finds nothing', () => {
    expect(() => readText('hello', 'x.txt')).toThrow(/couldn't find songs/);
    expect(() => readText('{oops', 'x.json')).toThrow(/valid JSON/);
  });
});
