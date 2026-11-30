const { database } = require('./helpers.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const { checkAndCreateEvent } = require('../src/server/schedules/loadEvents');
const { getLastSaturdayOfMonth } = require('../src/utils/getLastSaturday');

test('another chapter event does not suppress Calgary and a second run does not duplicate it', async () => {
  const events = [{ id: 'other-event', chapterId: 'edmonton', date: getLastSaturdayOfMonth(2026, 11) }];
  database.chapter = { findFirst: async args => { assert.deepEqual(args.where, { name: 'Calgary', isActive: true }); return { id: 'calgary' }; } };
  database.event = {
    findFirst: async ({ where }) => events.find(e => e.chapterId === where.chapterId && e.date >= where.date.gte && e.date < where.date.lt),
    create: async ({ data }) => { const event = { ...data, id: 'calgary-event' }; events.push(event); return event; },
  };
  await checkAndCreateEvent(2026, 11);
  await checkAndCreateEvent(2026, 11);
  assert.equal(events.length, 2);
  assert.equal(events[1].chapterId, 'calgary');
});

test('missing or inactive Calgary chapter cannot produce an unassigned event', async () => {
  database.chapter = { findFirst: async args => { assert.equal(args.where.isActive, true); return null; } };
  database.event = { create: () => assert.fail('must not create an orphan event') };
  await assert.rejects(checkAndCreateEvent(2026, 12), /active Calgary chapter/);
});
