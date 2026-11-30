const { session, database } = require('./helpers.cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const { contributorsRouter } = require('../src/server/api/routers/contributors');
const handler = require('../src/pages/api/cron/sync-github-contributors').default;

test('only admins may synchronize contributors or change visibility', async () => {
  for (const role of [null, 'USER', 'MOD']) {
    const caller = contributorsRouter.createCaller({ session: role && session(role), prisma: {} });
    await assert.rejects(caller.updateFromGitHub(), { code: role ? 'FORBIDDEN' : 'UNAUTHORIZED' });
    await assert.rejects(caller.updateVisibility({ id: 'contributor', showPublic: false }), { code: role ? 'FORBIDDEN' : 'UNAUTHORIZED' });
  }
  let saved;
  const caller = contributorsRouter.createCaller({ session: session('ADMIN'), prisma: { contributor: { update: async args => (saved = args) } } });
  await caller.updateVisibility({ id: 'contributor', showPublic: false });
  assert.equal(saved.data.showPublic, false);
});

test('cron rejects missing secrets and invalid credentials without fetching', async t => {
  const oldSecret = process.env.CRON_SECRET;
  t.after(() => { if (oldSecret === undefined) delete process.env.CRON_SECRET; else process.env.CRON_SECRET = oldSecret; });
  t.mock.method(global, 'fetch', async () => { assert.fail('unauthorized fetch'); });
  for (const [secret, authorization] of [[undefined, 'Bearer '], ['secret', undefined], ['secret', 'Bearer wrong']]) {
    if (secret === undefined) delete process.env.CRON_SECRET; else process.env.CRON_SECRET = secret;
    let status;
    const res = { status: code => { status = code; return res; }, json: () => {} };
    await handler({ headers: { authorization } }, res);
    assert.equal(status, 401);
  }
});

test('authenticated cron and admin synchronize without a user session for cron', async t => {
  const oldSecret = process.env.CRON_SECRET;
  process.env.CRON_SECRET = 'secret';
  t.after(() => { if (oldSecret === undefined) delete process.env.CRON_SECRET; else process.env.CRON_SECRET = oldSecret; });
  t.mock.method(global, 'fetch', async () => ({ ok: true, json: async () => [] }));
  let status, body;
  const res = { status: code => { status = code; return res; }, json: value => { body = value; } };
  await handler({ headers: { authorization: 'Bearer secret' } }, res);
  assert.equal(status, 200);
  assert.equal(body.success, true);
  const result = await contributorsRouter.createCaller({ session: session('ADMIN'), prisma: database }).updateFromGitHub();
  assert.equal(result.success, true);
});
