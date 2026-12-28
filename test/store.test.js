import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { openStore } from '../src/store.js';

/** Gives each test its own folder, with an optional store file in it. */
async function setUp(t, content) {
  const folder = await mkdtemp(join(tmpdir(), 'prompt-habits-store-'));
  t.after(() => rm(folder, { recursive: true, force: true }));
  t.mock.method(console, 'error', () => {});
  const path = join(folder, 'store.json');
  if (content !== undefined) await writeFile(path, content);
  return { folder, path };
}

for (const content of ['{"saved": {"a"', '', 'null', '[1]', '{"saved": []}', '{"hidden": "x"}']) {
  test(`sets a damaged file aside: ${JSON.stringify(content)}`, async (t) => {
    const { folder, path } = await setUp(t, content);
    const store = await openStore(path);
    assert.deepEqual(store.saved, []);
    await store.save('new', 'run the tests');

    const bad = (await readdir(folder)).filter((name) => name.endsWith('.bad'));
    assert.equal(bad.length, 1);
    assert.equal(await readFile(join(folder, bad[0]), 'utf8'), content);
    assert.match(console.error.mock.calls[0].arguments[0], /damaged/);
    assert.deepEqual((await openStore(path)).saved, [{ name: 'new', text: 'run the tests' }]);
  });
}

test('keeps changes made by another client', async (t) => {
  const { path } = await setUp(t);
  const [first, second] = [await openStore(path), await openStore(path)];
  await first.save('one', 'run the tests');
  await second.save('two', 'commit and push');
  await first.hide('write a poem');
  await second.hide('one');

  const store = await openStore(path);
  assert.deepEqual(store.saved, [{ name: 'two', text: 'commit and push' }]);
  assert.ok(store.isHidden('write a poem'));
});

test('keeps every change made at the same time in one client', async (t) => {
  const { folder, path } = await setUp(t);
  const store = await openStore(path);
  await Promise.all(Array.from({ length: 20 }, (_, index) => store.save(`name-${index}`, `prompt number ${index}`)));
  assert.equal((await openStore(path)).saved.length, 20);
  assert.deepEqual(await readdir(folder), ['store.json']);
});
