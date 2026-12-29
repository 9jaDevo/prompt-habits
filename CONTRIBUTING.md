# Contributing

Issues and pull requests are welcome in English or Turkish.

Good first changes:

- **Read another app's history.** Add an entry to `SOURCES` in `src/history.js`, with a sample line in `test/server.test.js`.
- **Teach it a Turkish and English word pair** in `src/languages.js`, with an example in `test/languages.test.js`.
- **Add filler words for your language** to `FILLER` in `src/habits.js`.
- **Recognize another kind of variable** in `VARIABLES` in `src/habits.js`.

Please use made-up prompts in tests and issues, not your real history.

```sh
npm install
npm test
```
