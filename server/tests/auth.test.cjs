const { test } = require('node:test');
const assert = require('node:assert/strict');
require('ts-node/register');
const { authMiddleware } = require('../src/middleware/authMiddleware.ts');

function response() {
  return { code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
}

test('missing bearer token is rejected', async () => {
  const res = response();
  await authMiddleware(['manager'])({ headers: {} }, res, () => assert.fail('unexpected authorization'));
  assert.equal(res.code, 401);
});

test('malformed bearer header is rejected', async () => {
  const res = response();
  await authMiddleware(['manager'])({ headers: { authorization: 'Basic fake' } }, res, () => assert.fail('unexpected authorization'));
  assert.equal(res.code, 401);
});

test('missing authentication configuration fails closed', async () => {
  const oldIssuer = process.env.COGNITO_ISSUER;
  const oldClient = process.env.COGNITO_CLIENT_ID;
  delete process.env.COGNITO_ISSUER;
  delete process.env.COGNITO_CLIENT_ID;
  try {
    const res = response();
    await authMiddleware(['manager'])({ headers: { authorization: 'Bearer invalid' } }, res, () => assert.fail('unexpected authorization'));
    assert.equal(res.code, 503);
  } finally {
    if (oldIssuer !== undefined) process.env.COGNITO_ISSUER = oldIssuer;
    if (oldClient !== undefined) process.env.COGNITO_CLIENT_ID = oldClient;
  }
});
