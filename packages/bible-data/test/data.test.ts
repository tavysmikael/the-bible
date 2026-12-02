import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseReference, slugify } from '../src/index.ts';

void test('preserva byte a byte cada JSON BLIVRE do legado', () => {
  const source = resolve(import.meta.dirname, '../../..', 'prisma/seed-data/BLIVRE');
  const target = resolve(import.meta.dirname, '../data');
  const names = readdirSync(source)
    .filter((name) => name.endsWith('.json'))
    .sort();
  assert.equal(names.length, 66);
  assert.deepEqual(
    readdirSync(target)
      .filter((name) => name.endsWith('.json'))
      .sort(),
    names,
  );
  for (const name of names)
    assert.deepEqual(readFileSync(resolve(source, name)), readFileSync(resolve(target, name)));
});
void test('preserva slugs e interpreta referências sem aceitar posições inválidas', () => {
  assert.equal(slugify('1 João'), '1-joao');
  assert.equal(slugify('Cânticos'), 'canticos');
  assert.deepEqual(parseReference('João 3:16'), { bookName: 'João', chapter: 3, verse: 16 });
  assert.deepEqual(parseReference('jo 3'), { bookName: 'jo', chapter: 3 });
  assert.equal(parseReference('João 0:16'), null);
  assert.equal(parseReference('sem referência'), null);
});
