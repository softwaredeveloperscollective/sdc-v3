const { session } = require('./helpers.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const { eventRouter } = require('../src/server/api/routers/event');

test('listing and assignment use event-scoped membership and skip assigned attendees on repeat', async () => {
  const members = [{ id: 'free', events: ['event'], projects: [] }, { id: 'assigned', events: ['event'], projects: ['event'] }, { id: 'other-event-project', events: ['event'], projects: ['other'] }, { id: 'outsider', events: [], projects: [] }];
  const assigned = [];
  const prisma = {
    user: {
      findMany: async ({ where }) => {
        assert.deepEqual(where, { memberOfEvents: { some: { id: 'event' } }, memberOfProjects: { none: { eventId: 'event' } } });
        return members.filter(m => m.events.includes(where.memberOfEvents.some.id) && !m.projects.includes(where.memberOfProjects.none.eventId));
      },
      update: async args => { assigned.push(args.where.id); members.find(m => m.id === args.where.id).projects.push('event'); return {}; },
    },
    project: { findMany: async ({ where }) => { assert.equal(where.eventId, 'event'); return [{ id: 'project-a' }, { id: 'project-b' }]; } },
  };
  prisma.$transaction = fn => fn(prisma);
  const caller = eventRouter.createCaller({ session: session('MOD'), prisma });
  assert.deepEqual((await caller.getAllUsersAttendingEventButNotInProjects({ eventId: 'event' })).map(m => m.id), ['free', 'other-event-project']);
  await caller.autoAssignUsersToProjects({ eventId: 'event' });
  await caller.autoAssignUsersToProjects({ eventId: 'event' });
  assert.deepEqual(assigned, ['free', 'other-event-project']);
  assert.deepEqual(await caller.getAllUsersAttendingEventButNotInProjects({ eventId: 'event' }), []);
});

test('an event without projects makes no assignment writes', async () => {
  const prisma = { user: { findMany: async () => [{ id: 'free' }] }, project: { findMany: async () => [] } };
  prisma.$transaction = fn => fn(prisma);
  const caller = eventRouter.createCaller({ session: session('ADMIN'), prisma });
  assert.equal((await caller.autoAssignUsersToProjects({ eventId: 'event' })).status, 'error');
});
