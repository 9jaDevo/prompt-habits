/** Makes a short command name: "Testleri çalıştır ve düzelt" → "testleri-calistir-ve-duzelt" */
export function toName(text, taken = new Set()) {
  const base =
    text
      .replace(/[ıİ]/g, 'i')
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .match(/[a-z0-9]+/g)
      ?.slice(0, 5)
      .join('-')
      .slice(0, 48) ?? 'prompt';
  let name = base;
  for (let n = 2; taken.has(name); n += 1) name = `${base}-${n}`;
  taken.add(name);
  return name;
}
