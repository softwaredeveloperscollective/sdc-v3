const { session } = require('./helpers.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const { userRouter } = require('../src/server/api/routers/User/user');
const { eventRouter } = require('../src/server/api/routers/event');
const event = { name: 'Meetup', date: '2026-11-28', location: 'Calgary', description: '', startTime: '10:00 AM', chapterId: 'calgary' };

test('only administrators can change roles, including their own', async () => {
  for (const role of [null, 'USER', 'MOD']) {
    const caller = userRouter.createCaller({ session: role && session(role), prisma: {} });
    await assert.rejects(caller.updateRole({ id: 'actor', role: 'ADMIN' }), { code: role ? 'FORBIDDEN' : 'UNAUTHORIZED' });
  }
  let saved;
  const caller = userRouter.createCaller({ session: session('ADMIN'), prisma: { user: { update: async args => (saved = args) } } });
  await caller.updateRole({ id: 'member', role: 'MOD' });
  assert.deepEqual(saved, { where: { id: 'member' }, data: { role: 'MOD' } });
});

test('event management rejects ordinary members before database access', async () => {
  for (const role of [null, 'USER']) {
    const caller = eventRouter.createCaller({ session: role && session(role), prisma: {} });
    for (const [method, input] of [['create', event], ['update', { ...event, id: 'event' }], ['autoAssignUsersToProjects', { eventId: 'event' }], ['getAllUsersAttendingEventButNotInProjects', { eventId: 'event' }]]) {
      await assert.rejects(caller[method](input), { code: role ? 'FORBIDDEN' : 'UNAUTHORIZED' });
    }
  }
});

test('admins and moderators can create and edit events', async () => {
  for (const role of ['ADMIN', 'MOD']) {
    const caller = eventRouter.createCaller({ session: session(role), prisma: { event: { create: async args => args.data, update: async args => args.data } } });
    assert.equal((await caller.create(event)).name, 'Meetup');
    assert.equal((await caller.update({ ...event, id: 'event' })).name, 'Meetup');
  }
});
