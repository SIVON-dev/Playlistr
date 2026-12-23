import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { hashKey, nameKey, titleKey } from '@/atlas/keys';

const fx = JSON.parse(readFileSync(new URL('./fixtures/keys.json', import.meta.url), 'utf8')) as {
  names: [string, string, number][];
  titles: [string, string][];
};

describe('name keys', () => {
  it('match the Python builder exactly', () => {
    for (const [name, key, hash] of fx.names) {
      expect(nameKey(name), name).toBe(key);
      const { hi, lo } = hashKey(key);
      expect(hi * 2 ** 24 + lo, name).toBe(hash);
    }
    for (const [title, key] of fx.titles) expect(titleKey(title), title).toBe(key);
  });

  it('treat spelling variants as the same artist', () => {
    expect(nameKey('The Beatles')).toBe(nameKey('Beatles'));
    expect(nameKey('A$AP Rocky')).toBe(nameKey('ASAP Rocky'));
    expect(nameKey('Beyoncé')).toBe(nameKey('Beyonce'));
    expect(nameKey('ΑΝΝΑ ΒΙΣΣΗ')).toBe(nameKey('Άννα Βίσση'));
  });

  it('ignore edition and remaster notes in titles', () => {
    expect(titleKey('Abbey Road (Remastered)')).toBe('abbeyroad');
    expect(titleKey('Hotel California - 2013 Remaster')).toBe('hotelcalifornia');
    expect(titleKey("(What's Going On)")).toBe('whatsgoingon');
  });
});
