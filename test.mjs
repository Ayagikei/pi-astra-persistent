import test from 'node:test';
import assert from 'node:assert/strict';
import extension from './index.ts';

const payload = { model: 'gpt-6.3-astra', reasoning: { effort: 'high', summary: 'auto' }, tools: [], input: [] };
function session(flag = false, oauth = true) {
  const events = {};
  const ctx = {
    model: { id: payload.model, provider: 'openai', api: 'openai-responses', baseUrl: 'https://api.openai.com/v1' },
    modelRegistry: { isUsingOAuth: () => oauth }, hasUI: true,
    ui: { setStatus(key, value) { assert.equal(key, 'astra-persistent'); ctx.status = value; }, notify() {} },
    abort() { ctx.aborted = true; },
  };
  extension({
    on(name, fn) { events[name] = fn; }, registerFlag(name, config) { assert.equal(name, 'persistent'); assert.equal(config.default, false); },
    getFlag() { return flag; }, registerCommand(name, { handler }) { events[name] = handler; },
  });
  events.session_start({ reason: 'startup' }, ctx);
  return { ctx, events, send: () => events.before_provider_request({ payload }, ctx) ?? payload };
}

test('only this session changes effort, never the base request or other settings', async () => {
  const { ctx, events, send } = session();
  assert.equal(send(), payload);
  await events.persistent('on', ctx);
  assert.equal(ctx.status, 'persistent');
  assert.deepEqual(send(), { ...payload, reasoning: { effort: 'disabled', summary: 'auto' } });
  assert.equal(session().send(), payload);
  assert.equal(send().reasoning.effort, 'disabled');
  await events.persistent('off', ctx);
  assert.equal(ctx.status, undefined);
  assert.equal(send().reasoning.effort, 'high');
});

test('startup flag is not reapplied to other sessions, reload, or model switches', () => {
  for (const reason of ['new', 'resume', 'fork', 'reload']) {
    const { ctx, events, send } = session(true);
    assert.equal(send().reasoning.effort, 'disabled');
    events.session_start({ reason }, ctx);
    assert.equal(send(), payload);
  }
  const { ctx, events, send } = session(true);
  ctx.model.id = 'gpt-6-luna';
  events.model_select({}, ctx);
  ctx.model.id = payload.model;
  events.model_select({}, ctx);
  assert.equal(send(), payload);
});

test('reject incompatible opt-in without breaking normal API-key sessions', async () => {
  const { ctx, events, send } = session(false, false);
  await events.persistent('on', ctx);
  assert.equal(send(), payload);
  assert.equal(ctx.aborted, undefined);
  const explicit = session(true, false);
  explicit.send();
  assert.equal(explicit.ctx.aborted, true);
});
