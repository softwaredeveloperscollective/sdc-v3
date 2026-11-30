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

const { getChapterNavigationProps, getChapterNavigationPaths } = require('../src/server/chapterNavigationProps');

test('static page props preload navigation with a timestamp and five-minute revalidation', async () => {
  const oldUrl = process.env.DATABASE_URL;
  process.env.DATABASE_URL = 'postgresql://local-test';
  const chapters = [{ id: 'calgary', name: 'Calgary' }];
  database.chapter = { findMany: async () => chapters };
  try {
    const before = Date.now();
    const result = await getChapterNavigationProps({});
    assert.deepEqual(result.props.chapterNavigation.chapters, chapters);
    assert.ok(result.props.chapterNavigation.updatedAt >= before);
    assert.equal(result.revalidate, 300);
    assert.deepEqual(await getChapterNavigationPaths({}), { paths: [], fallback: 'blocking' });
  } finally {
    if (oldUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = oldUrl;
  }
});

test('failed regeneration throws so Next keeps the last successful page', async () => {
  const oldUrl = process.env.DATABASE_URL;
  process.env.DATABASE_URL = 'postgresql://local-test';
  database.chapter = { findMany: async () => { throw new Error('Database unavailable'); } };
  try {
    await assert.rejects(getChapterNavigationProps({}), /Database unavailable/);
  } finally {
    if (oldUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = oldUrl;
  }
});

test('an unavailable build database preserves the client fallback and retries generation', async () => {
  const oldUrl = process.env.DATABASE_URL;
  process.env.DATABASE_URL = 'postgresql://local-test';
  database.chapter = { findMany: async () => { throw new Error('Missing preview table'); } };
  try {
    assert.deepEqual(await getChapterNavigationProps({ revalidateReason: 'build' }), { props: {}, revalidate: 60 });
  } finally {
    if (oldUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = oldUrl;
  }
});
