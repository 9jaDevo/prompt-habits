import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { findHabits, keyOf, suggest } from '../src/index.js';
import { openStore } from '../src/store.js';

const SAME = [
  ["run the tests", "testleri çalıştır"],
  ["run all the tests", "tüm testleri çalıştır"],
  ["commit and push", "commit et ve pushla"],
  ["commit and push", "commit at ve push yap"],
  ["review this PR", "bu PR'ı incele"],
  ["review PR 12", "PR 15'i incele"],
  ["review pull request 3", "PR 7'yi inceler misin"],
  ["explain src/a/b.js", "src/a/b.js'i açıkla"],
  ["write tests for this file", "bu dosya için test yaz"],
  ["add tests to this file", "bu dosyaya test ekle"],
  ["summarize the changes", "değişiklikleri özetle"],
  ["write a commit message", "commit mesajı yaz"],
  ["write a commit message", "bir commit mesajı yazar mısın"],
  ["translate this to English", "bunu İngilizceye çevir"],
  ["translate this to Turkish", "bunu türkçe'ye çevir"],
  ["fix this bug", "bu hatayı düzelt"],
  ["update the README", "README'yi güncelle"],
  ["find the errors in the code", "koddaki hataları bul"],
  ["find errors in the code", "kodda hataları bul"],
  ["explain this code step by step", "bu kodu adım adım açıkla"],
  ["can you explain this function", "bu fonksiyonu açıklar mısın"],
  ["start the server again", "sunucuyu yeniden başlat"],
  ["show me the results", "bana sonuçları göster"],
  ["delete this branch", "bu dalı sil"],
  ["summarize https://a.b/c", "https://x.y/z özetle"],
  ["fix the bugs in this file", "bu dosyadaki hataları düzelt"],
  ["docker'ı başlat", "start docker"],
];

const DIFFERENT = [
  ["add tests to the code", "kodu teste ekle"],
  ["convert python to go", "go'yu python'a dönüştür"],
  ["translate English to Turkish", "türkçeyi ingilizceye çevir"],
  ["rename \"a\" to \"b\"", "\"a\"yı \"b\" yap"],
  ["delete the file", "dosyayı silme"],
  ["push the changes", "değişiklikleri pushlama"],
  ["don't delete the file", "dosyayı sil"],
  ["open the file", "dosyayı kapat"],
  ["write code for the test", "kod için test yaz"],
  ["compare the code with the test", "testi kodla karşılaştır"],
  ["start the server", "sunucuyu durdur"],
  ["add a comment to the page", "sayfayı yoruma ekle"],
  ["fix the test", "testi sil"],
  ["run the tests", "testler çalıştı mı"],
  ["review PR 12", "PR 12'den incele"],
  ["test and deploy", "deploy et ve test et"],
  ["fix the problem", "soruyu düzelt"],
  ["delete the commit", "commit et"],
  ["run it", "testleri çalıştır"],
];

test('the same prompt in English and Turkish is one habit', () => {
  for (const [one, other] of SAME) assert.equal(keyOf(one), keyOf(other), `${one} | ${other}`);
});

test('prompts that only share words stay apart', () => {
  for (const [one, other] of DIFFERENT) assert.notEqual(keyOf(one), keyOf(other), `${one} | ${other}`);
});

const now = Date.UTC(2026, 11, 29);
const history = (texts) => texts.map((text, day) => ({ text, time: now - day * 86_400_000, session: `s${day}` }));
const mixed = ['testleri çalıştır', 'run the tests', 'testleri çalıştır'];

test('uses in both languages add up, and the most used wording is shown', () => {
  const [habit, ...others] = findHabits(history(mixed), { now });
  assert.deepEqual(others, []);
  assert.equal(habit.uses, 3);
  assert.equal(habit.text, 'testleri çalıştır');
  assert.deepEqual(habit.wordings, ['testleri çalıştır', 'run the tests']);
});

test('a draft is completed in the language it was started in', () => {
  const habits = findHabits(history(mixed), { now });
  assert.equal(suggest(habits, { draft: 'run' })[0].text, 'run the tests');
  assert.equal(suggest(habits, { draft: 'test' })[0].text, 'testleri çalıştır');
  assert.deepEqual(suggest(habits, { after: 'run the tests' }), []);
});

test('hiding a prompt hides it in both languages, also when hidden by an older version', async (t) => {
  const folder = await mkdtemp(join(tmpdir(), 'prompt-habits-languages-'));
  t.after(() => rm(folder, { recursive: true, force: true }));
  const path = join(folder, 'store.json');
  await writeFile(path, JSON.stringify({ hidden: ['run test'] }));
  const store = await openStore(path);
  assert.ok(store.isHidden('testleri çalıştır'));
  await store.save('tests', 'testleri çalıştır');
  assert.ok(!store.isHidden('run the tests'));
  await store.hide('commit and push');
  assert.ok((await openStore(path)).isHidden('commit et ve pushla'));
});
