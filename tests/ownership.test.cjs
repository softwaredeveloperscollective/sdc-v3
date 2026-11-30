const { session } = require('./helpers.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const { projectRouter } = require('../src/server/api/routers/project');
const cases = [
  ['updateComment', { id: 'comment', comment: 'Edited' }, 'comment'],
  ['deleteComment', { id: 'comment' }, 'comment'],
  ['deleteAllProjectComments', { projectId: 'project' }, 'project'],
  ['deleteProject', { projectId: 'project' }, 'project'],
  ['editProject', { projectId: 'project', name: 'Edited', description: '', techs: [] }, 'project'],
];

test('non-owners cannot edit or delete projects or comments', async () => {
  for (const [method, input, model] of cases) {
    const prisma = { [model]: { findUnique: async () => ({ authorId: 'owner', userId: 'owner', techs: [] }) } };
    await assert.rejects(projectRouter.createCaller({ session: session(), prisma })[method](input), { code: 'FORBIDDEN' });
    await assert.rejects(projectRouter.createCaller({ session: null, prisma })[method](input), { code: 'UNAUTHORIZED' });
  }
});

test('missing resources return NOT_FOUND without writing', async () => {
  for (const [method, input, model] of cases) {
    const prisma = { [model]: { findUnique: async () => null } };
    await assert.rejects(projectRouter.createCaller({ session: session('ADMIN'), prisma })[method](input), { code: 'NOT_FOUND' });
  }
});

test('owners and moderators retain edit and delete access', async () => {
  for (const actor of [session('USER', 'owner'), session('MOD'), session('ADMIN')]) {
    for (const [method, input] of cases) {
      let writes = 0;
      const model = { findUnique: async () => ({ authorId: 'owner', userId: 'owner', techs: [] }), update: async () => { writes++; return {}; }, delete: async () => { writes++; return {}; }, deleteMany: async () => { writes++; return { count: 1 }; } };
      const prisma = { project: model, comment: model, like: model, tech: model };
      prisma.$transaction = fn => fn(prisma);
      await projectRouter.createCaller({ session: actor, prisma })[method](input);
      assert.ok(writes > 0, method);
    }
  }
});
