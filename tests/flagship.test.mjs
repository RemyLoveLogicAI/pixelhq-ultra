import test from 'node:test';
import assert from 'node:assert/strict';
import { modules, moduleForView, viewsForModule } from '../src/flagship/modules.mjs';

test('each operational view belongs to exactly one flagship module', () => {
  assert.deepEqual(modules.map(m => m.id), ['nexus','councilops','chronos','dreamvault']);
  const views = modules.flatMap(m => m.views);
  assert.equal(new Set(views).size, views.length);
  assert.deepEqual([...views].sort(), ['Agents','Audit','Goals','Jobs','Missions','Schedules','Tools'].sort());
  assert.equal(moduleForView('Jobs').id, 'chronos');
  assert.equal(moduleForView('Goals').id, 'councilops');
  assert.equal(moduleForView('unknown'), null);
});
test('DreamVault has no falsely advertised live views', () => {
  assert.deepEqual(viewsForModule('dreamvault'), []);
  assert.equal(modules.find(m => m.id === 'dreamvault').state, 'planned');
  assert.throws(() => viewsForModule('unknown'), RangeError);
});
