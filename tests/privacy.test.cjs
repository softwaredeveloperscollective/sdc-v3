const { session } = require('./helpers.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const { userRouter } = require('../src/server/api/routers/User/user');
const { projectRouter } = require('../src/server/api/routers/project');
const { eventRouter } = require('../src/server/api/routers/event');

test('member emails are available only in the staff directory', async () => {
  for (const role of [null, 'USER']) {
    await assert.rejects(userRouter.createCaller({ session: role && session(role), prisma: {} }).getAll(), { code: role ? 'FORBIDDEN' : 'UNAUTHORIZED' });
  }
  for (const role of ['ADMIN', 'MOD']) {
    const caller = userRouter.createCaller({ session: session(role), prisma: { user: { findMany: async args => { assert.equal(args.select.email, true); return []; } } } });
    assert.deepEqual(await caller.getAll(), []);
  }
});

test('anonymous profile reads select display fields without private account fields', async () => {
  const caller = userRouter.createCaller({ session: null, prisma: { user: { findUnique: async args => {
    assert.ok(args.select);
    for (const field of ['email', 'emailVerified', 'role', 'eventId', 'accounts', 'sessions']) assert.equal(args.select[field], undefined);
    for (const field of ['name', 'title', 'website', 'createdAt', 'techs']) assert.ok(args.select[field]);
    return { id: 'member', name: 'Member' };
  } } } });
  assert.equal((await caller.getById({ id: 'member' })).name, 'Member');
});

test('public event and project author selections exclude email', async () => {
  const project = projectRouter.createCaller({ session: null, prisma: { project: { findUnique: async args => {
    assert.deepEqual(args.include.author.select, { id: true, name: true });
    return null;
  } } } });
  await project.findUnique({ id: 'project' });
  const event = eventRouter.createCaller({ session: null, prisma: { event: { findUnique: async args => {
    assert.deepEqual(args.include.projects.include.author.select, { id: true, name: true });
    return null;
  } } } });
  await event.findUnique({ id: 'event' });
});
