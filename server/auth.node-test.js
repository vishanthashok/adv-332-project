import assert from 'node:assert/strict';
import { test } from 'node:test';
import { demoGate } from './demo-auth.js';

const origin = 'https://filmiq.example';
const env = {
  DEMO_EMAIL: 'demo@filmiq.example',
  DEMO_PASSWORD: 'test-password',
  DEMO_SESSION_SECRET: 'a-test-fixture-with-more-than-32-characters',
};
const request = (path, options) => new Request(origin + path, options);

function submit(path, fields = {}, from = origin, site) {
  const headers = new Headers({ Origin: from });
  if (site) headers.set('Sec-Fetch-Site', site);
  return request(path, { method: 'POST', headers, body: new URLSearchParams(fields) });
}

const credentials = { email: env.DEMO_EMAIL, password: env.DEMO_PASSWORD, next: '/app/review/psg-barcelona-demo?moment=psg-2' };

test('deep links redirect to login and JS and video require authorization', async () => {
  const response = await demoGate(request(credentials.next), env);
  assert.equal(response.status, 303);
  assert.equal(new URL(response.headers.get('location'), origin).searchParams.get('next'), credentials.next);
  assert.equal((await demoGate(request('/psg-barcelona-demo.mp4'), env)).status, 401);
  assert.equal((await demoGate(request('/assets/index.js'), env)).status, 401);
  const page = await demoGate(request('/sign-in'), env);
  assert.equal(page.status, 200);
  assert.equal(page.headers.get('referrer-policy'), 'same-origin');
  assert.match(await page.text(), /name="password"/);
});

test('credentials issue a secure session and retain a workspace deep link', async () => {
  const response = await demoGate(submit('/sign-in', credentials), env);
  assert.equal(response.status, 303);
  assert.equal(response.headers.get('location'), credentials.next);
  const setCookie = response.headers.get('set-cookie');
  for (const flag of ['Secure', 'HttpOnly', 'SameSite=Lax', 'Path=/']) assert.match(setCookie, new RegExp(flag));
  const cookie = setCookie.split(';')[0];
  assert.equal(await demoGate(request('/app', { headers: { cookie } }), env), null);
  assert.equal(await demoGate(request('/psg-barcelona-demo.mp4', { headers: { cookie } }), env), null);
  assert.equal((await demoGate(request('/app', { headers: { cookie: cookie.replace('.', '.a') } }), env)).status, 303);
  assert.equal((await demoGate(request('/app', { headers: { cookie } }), { ...env, DEMO_PASSWORD: 'rotated' })).status, 303);
});

test('same-origin browser forms work when Origin is null or differs from the deployment URL', async () => {
  for (const browserOrigin of ['null', 'https://filmiq-alias.example']) {
    const response = await demoGate(submit('/sign-in', credentials, browserOrigin, 'same-origin'), env);
    assert.equal(response.status, 303);
    assert.equal(response.headers.get('location'), credentials.next);
    assert.ok(response.headers.has('set-cookie'));
  }

  const logout = await demoGate(submit('/sign-out', {}, 'null', 'same-origin'), env);
  assert.equal(logout.status, 303);
  assert.match(logout.headers.get('set-cookie'), /Max-Age=0/);
});

test('other origins cannot submit either auth form through a browser', async () => {
  for (const path of ['/sign-in', '/sign-out']) {
    for (const site of ['cross-site', 'same-site', 'none']) {
      const response = await demoGate(submit(path, credentials, 'null', site), env);
      assert.equal(response.status, 403);
      assert.equal(response.headers.has('set-cookie'), false);
    }
    assert.equal((await demoGate(submit(path, credentials, 'null'), env)).status, 403);
  }
});

test('incorrect credentials, missing configuration, and cross-origin posts fail closed', async () => {
  assert.equal((await demoGate(submit('/sign-in', { ...credentials, password: 'incorrect' }), env)).status, 401);
  assert.equal((await demoGate(submit('/sign-in', credentials, 'https://another.example'), env)).status, 403);
  assert.equal((await demoGate(submit('/sign-in', credentials), {})).status, 503);
  assert.equal((await demoGate(request('/sign-in'), {})).status, 503);
  assert.equal((await demoGate(request('/app'), {})).status, 303);
});

test('redirects stay in the workspace and sign-out clears the session', async () => {
  const response = await demoGate(submit('/sign-in', { ...credentials, next: '//another.example' }), env);
  assert.equal(response.headers.get('location'), '/app');
  const logout = await demoGate(submit('/sign-out'), env);
  assert.equal(logout.status, 303);
  assert.equal(logout.headers.get('location'), '/sign-in');
  assert.match(logout.headers.get('set-cookie'), /Max-Age=0/);
});
