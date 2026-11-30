const { session } = require('./helpers.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const { userRouter } = require('../src/server/api/routers/User/user');
const fields = ['title', 'github', 'twitter', 'linkedin', 'website'];

test('empty and whitespace-only profile fields clear saved values', async () => {
  for (const field of fields) {
    for (const value of ['', '   ']) {
      let saved;
      const caller = userRouter.createCaller({ session: session(), prisma: { user: { update: async args => (saved = args) } } });
      await caller.update({ id: 'actor', [field]: value });
      assert.deepEqual(saved.data, { [field]: null });
    }
  }
});

test('omitted fields stay unchanged and supplied fields are trimmed', async () => {
  let saved;
  const caller = userRouter.createCaller({ session: session(), prisma: { user: { update: async args => (saved = args) } } });
  await caller.update({ id: 'actor' });
  assert.deepEqual(saved.data, {});
  await caller.update({ id: 'actor', title: ' Developer ', website: ' https://example.com ' });
  assert.deepEqual(saved.data, { title: 'Developer', website: 'https://example.com' });
});
