const { database } = require('./helpers.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const { chapterRouter } = require('../src/server/api/routers/chapter');
const { getChapterNavigation } = require('../src/server/queries/chapterNavigation');

test('navigation only requests active, alphabetized chapter IDs and names', async () => {
  let query;
  const chapters = [{ id: 'calgary', name: 'Calgary' }];
  const db = { chapter: { findMany: async input => { query = input; return chapters; } } };
  assert.deepEqual(await getChapterNavigation(db), chapters);
  assert.deepEqual(query, {
    where: { isActive: true }, orderBy: { name: 'asc' }, select: { id: true, name: true },
  });
});

test('anonymous navigation response excludes extra database fields', async () => {
  const caller = chapterRouter.createCaller({ session: null, prisma: {
    chapter: { findMany: async () => [{ id: 'calgary', name: 'Calgary', location: 'Private metadata', _count: { events: 10 } }] },
  } });
  assert.deepEqual(await caller.getNavigation(), [{ id: 'calgary', name: 'Calgary' }]);
});

test('no active chapters returns an empty navigation list', async () => {
  assert.deepEqual(await getChapterNavigation({ chapter: { findMany: async () => [] } }), []);
});
