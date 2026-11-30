const { session } = require('./helpers.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const { userRouter } = require('../src/server/api/routers/User/user');
const { projectRouter } = require('../src/server/api/routers/project');
const { eventRouter } = require('../src/server/api/routers/event');
const { likeRouter } = require('../src/server/api/routers/like');

test('profile, attendance, and membership ignore forged identities', async () => {
  let saved;
  const ctx = { session: session(), prisma: { user: { update: async args => (saved = args) } } };
  const cases = [
    [userRouter, 'update', { id: 'victim', title: 'Developer' }],
    ...['attendEvent', 'leaveEvent'].map(method => [eventRouter, method, { eventId: 'event', userId: 'victim' }]),
    ...['joinProject', 'leaveProject'].map(method => [projectRouter, method, { projectId: 'project', userId: 'victim' }]),
  ];
  for (const [router, method, input] of cases) {
    await router.createCaller(ctx)[method](input);
    assert.equal(saved.where.id, 'actor');
    await assert.rejects(router.createCaller({ ...ctx, session: null })[method](input), { code: 'UNAUTHORIZED' });
  }
});

test('projects and comments are authored by the signed-in member', async () => {
  let saved;
  const create = async args => (saved = args);
  const caller = projectRouter.createCaller({ session: session(), prisma: { project: { create }, comment: { create } } });
  const input = { name: 'Project', description: '', eventId: 'event', techs: [], authorId: 'victim', superProjectId: 'super' };
  await caller.create(input);
  assert.equal(saved.data.author.connect.id, 'actor');
  assert.equal(saved.data.superProject.create.author.connect.id, 'actor');
  await caller.createAndAssociateWithSuperProject(input);
  assert.equal(saved.data.author.connect.id, 'actor');
  await caller.createComment({ comment: 'Hello', projectId: 'project', authorId: 'victim' });
  assert.equal(saved.data.user.connect.id, 'actor');
});

test('like lookup, creation, and removal use the session identity', async () => {
  let saved;
  let exists = false;
  const caller = likeRouter.createCaller({ session: session(), prisma: { like: {
    findUnique: async args => { assert.equal(args.where.projectId_userId.userId, 'actor'); return exists ? {} : null; },
    create: async args => (saved = args), delete: async args => (saved = args),
  } } });
  const input = { projectId: 'project', userId: 'victim' };
  await caller.findUnique(input);
  await caller.create(input);
  assert.equal(saved.data.user.connect.id, 'actor');
  exists = true;
  await caller.create(input);
  assert.equal(saved.where.projectId_userId.userId, 'actor');
});
