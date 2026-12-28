import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseHistory } from '../src/index.js';

const isKept = (text) => parseHistory(JSON.stringify({ text, time: 1 }), (line) => line).length === 1;

test('skips prompts that contain a credential', () => {
  // Joined here so that secret scanners don't mistake these made-up values for real ones.
  const fake = (prefix) => prefix + 'abcdefghij'.repeat(3) + '1234567890';
  for (const text of [
    'connect to postgres://admin:hunter2@db.example.com/app',
    'use redis://:hunter2@localhost:6379',
    `curl -H "Authorization: Bearer ${fake('')}"`,
    `use ${fake('glpat-')}`,
    `use ${fake('hf_')}`,
    `use ${fake('npm_')}`,
    `use ${fake('ghp_')}`,
    `use ${fake('sk-')}`,
    'deploy with token=abc123secret',
  ]) {
    assert.ok(!isKept(text), text);
  }
});

test('keeps prompts that only look a little like one', () => {
  for (const text of [
    'summarize https://example.com:8080/a@b',
    'connect to postgres://localhost:5432/app',
    'add bearer authentication-middleware to the server',
    'run npm_config_registry',
    'explain how the token refresh works',
  ]) {
    assert.ok(isKept(text), text);
  }
});
