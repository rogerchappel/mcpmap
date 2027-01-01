import test from 'node:test';
import assert from 'node:assert/strict';
import { parseJsonc, stripJsonComments } from '../../src/jsonc.js';

test('strips line and block comments while keeping URLs', () => {
  const source = '{"url":"https://example.test/a//b",/*x*/"ok":true}// tail';
  assert.equal((parseJsonc(source, 'inline') as { ok: boolean }).ok, true);
  assert.match(stripJsonComments(source), /https:\/\/example/);
});

test('accepts trailing commas', () => {
  assert.deepEqual(parseJsonc('{"a":[1,2,],}', 'inline'), { a: [1, 2] });
});

test('rejects unterminated block comments while accepting valid block comments', () => {
  assert.deepEqual(parseJsonc('{"ok":true} /* valid */', 'inline'), { ok: true });
  for (const source of ['{"ok":true} /*', '{"ok":true} /* unfinished']) {
    assert.throws(() => parseJsonc(source, 'inline'), (error: unknown) =>
      error instanceof Error && 'code' in error && error.code === 'PARSE_ERROR');
  }
});

test('rejects single-quoted strings even when comments or trailing commas are present', () => {
  for (const source of ["{'a':1}", "{'a':1,}", "{'a':/* comment */1}"]) {
    assert.throws(() => parseJsonc(source, 'inline'), (error: unknown) =>
      error instanceof Error && 'code' in error && error.code === 'PARSE_ERROR');
  }
});

test('does not treat comment markers or trailing commas inside JSON strings as syntax', () => {
  assert.deepEqual(parseJsonc('{"text":"it\'s // content,}",}', 'inline'), { text: "it's // content,}" });
});
