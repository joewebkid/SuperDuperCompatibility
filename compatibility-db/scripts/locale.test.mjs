import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { choose, translate, localizedRun } from '../site/locale.mjs';

test('URL beats saved choice and browser; unknown locale falls back to English',()=>{
  assert.equal(choose('en','ru','ru-RU'),'en');
  assert.equal(choose(null,'ru','en-US'),'ru');
  assert.equal(choose('bad',null,'ru-RU'),'ru');
  assert.equal(choose('bad',null,'de-DE'),'en');
  assert.equal(translate('Verified','ru'),'Проверено');
  assert.equal(translate('Verified','en'),'Verified');
  assert.equal(translate('Shark Dash','ru'),'Shark Dash');
});
test('Translated history keeps every build and scope; legacy evidence falls back intact',async()=>{
  const runs=JSON.parse(await readFile(new URL('../data/test-runs.json',import.meta.url),'utf8'));
  let count=0;
  for (const run of Object.values(runs).flat()) {
    assert.equal(localizedRun(run,'en'),run);
    const localized=localizedRun(run,'ru');
    if (!run.ru) { assert.equal(localized,run); continue; }
    count++;
    assert.equal(localized.buildSha256,run.buildSha256);
    assert.equal(localized.checks.length,run.checks.length);
    for(const text of [localized.summary,localized.limits,...localized.checks]) assert.match(text,/[а-яё]/i);
  }
  assert.ok(count>=4);
});
