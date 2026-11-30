// Run the actual tRPC routers with explicit sessions and database doubles.
// No credentials or live database are used by this test suite.
const Module = require('node:module');
const path = require('node:path');
require('ts-node').register({
  transpileOnly: true,
  compilerOptions: { module: 'CommonJS', moduleResolution: 'node' },
});
const database = {};
const originalLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === '@/server/db') return { prisma: database };
  if (request === '@/server/auth') return { getServerAuthSession: async () => null };
  const resolved = request.startsWith('@/')
    ? path.join(__dirname, '..', 'src', request.slice(2))
    : request;
  return originalLoad.call(this, resolved, parent, isMain);
};
const session = (role = 'USER', id = 'actor') => ({
  user: { id, role }, expires: '2099-01-01T00:00:00.000Z',
});
module.exports = { session, database };
