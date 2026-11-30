const { session } = require('./helpers.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const { projectRouter } = require('../src/server/api/routers/project');
const existing = { authorId: 'actor', techs: [{ id: 'association-react', masterTechId: 'react' }, { id: 'association-node', masterTechId: 'node' }] };
const input = { projectId: 'project', name: 'Project', description: 'Description' };

async function edit(techs) {
  let saved;
  const caller = projectRouter.createCaller({ session: session(), prisma: { project: {
    findUnique: async () => existing,
    update: async args => (saved = args),
  } } });
  await caller.editProject({ ...input, techs });
  return saved;
}

test('unchanged selections preserve their existing association IDs', async () => {
  const saved = await edit(['react', 'node']);
  assert.deepEqual(saved.data.techs, { deleteMany: { id: { in: [] } }, create: [] });
});

test('additions are deduplicated and removals use association IDs in one nested write', async () => {
  const saved = await edit(['react', 'typescript', 'typescript']);
  assert.equal(saved.where.id, 'project');
  assert.deepEqual(saved.data.techs, { deleteMany: { id: { in: ['association-node'] } }, create: [{ masterTechId: 'typescript' }] });
  assert.equal(saved.data.name, input.name);
});

test('clearing selections removes all project associations', async () => {
  assert.deepEqual((await edit([])).data.techs, { deleteMany: { id: { in: ['association-react', 'association-node'] } }, create: [] });
});

test('missing projects return NOT_FOUND before any write', async () => {
  const caller = projectRouter.createCaller({ session: session(), prisma: { project: { findUnique: async () => null } } });
  await assert.rejects(caller.editProject({ ...input, techs: [] }), { code: 'NOT_FOUND' });
});
