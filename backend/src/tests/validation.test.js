const test = require('node:test');
const assert = require('node:assert/strict');

const { fail, ok } = require('../utils/apiResponse');

test('apiResponse.fail shape includes code', () => {
  const res = { statusCode: 200, payload: null, status(code){ this.statusCode = code; return this; }, json(data){ this.payload=data; return this; } };
  fail(res, 'Bad request', 400, 'VALIDATION_ERROR', [{ field: 'name', message: 'required' }]);
  assert.equal(res.statusCode, 400);
  assert.equal(res.payload.success, false);
  assert.equal(res.payload.code, 'VALIDATION_ERROR');
  assert.equal(res.payload.errors.length, 1);
});

test('apiResponse.ok shape', () => {
  const res = { statusCode: 200, payload: null, status(code){ this.statusCode = code; return this; }, json(data){ this.payload=data; return this; } };
  ok(res, { a: 1 }, 'Done', 201);
  assert.equal(res.statusCode, 201);
  assert.equal(res.payload.success, true);
  assert.equal(res.payload.data.a, 1);
});
