import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { keyOf } from './habits.js';

export const defaultStorePath = (home = homedir()) => join(home, '.prompt-habits', 'store.json');

/** Prompts the person saved or hid on purpose. Everything else is derived from history. */
export async function openStore(path = defaultStorePath()) {
  let data = { saved: {}, hidden: [] };
  try {
    data = { ...data, ...JSON.parse(await readFile(path, 'utf8')) };
  } catch (error) {
    if (error.code !== 'ENOENT') throw new Error(`Can't read ${path}: ${error.message}`, { cause: error });
  }

  const write = async () => {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(`${path}.tmp`, JSON.stringify(data, null, 2), { mode: 0o600 });
    await rename(`${path}.tmp`, path);
  };

  return {
    get saved() {
      return Object.entries(data.saved).map(([name, text]) => ({ name, text }));
    },
    isHidden: (text) => data.hidden.includes(keyOf(text)),
    async save(name, text) {
      data.saved[name] = text;
      data.hidden = data.hidden.filter((id) => id !== keyOf(text));
      await write();
    },
    /** Forgets a saved prompt, or stops suggesting one found in history. */
    async hide(text) {
      const id = keyOf(text);
      for (const [name, saved] of Object.entries(data.saved)) {
        if (name === text || saved === text) delete data.saved[name];
      }
      if (id && !data.hidden.includes(id)) data.hidden.push(id);
      await write();
    },
  };
}
