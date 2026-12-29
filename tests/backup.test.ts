import { describe, expect, it } from 'vitest';
import { parseBackup, toCsv, toJson } from '../src/domain/backup';
import type { BusinessRecord } from '../src/types/record';

const records: BusinessRecord[] = [{ id: 'e', type: 'expense', date: '2026-12-01', amount: 200, category: '=1+1' }];

describe('sauvegarde', () => {
  it('relit ce qu’elle écrit', () => {
    expect(parseBackup(toJson(records))).toEqual(records);
  });

  it.each(['abc', 'null', '{"app":"autre","version":1,"records":[]}', '{"app":"ABLONI-To","version":1,"records":[{"id":"x"}]}'])(
    'refuse %s',
    (text) => expect(() => parseBackup(text)).toThrow('valide'),
  );

  it('neutralise les formules dans le CSV', () => {
    expect(toCsv(records)).toContain(`"'=1+1"`);
  });
});
