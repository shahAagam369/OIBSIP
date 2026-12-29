import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { randomBytes } from 'node:crypto';

test('registration, session and logout', {timeout:15000}, async t => {
  const proc = spawn(process.execPath, ['server.js'], {
    env: {...process.env, PORT:'8146', DB_PATH:':memory:'}
  });
  t.after(() => proc.kill());
  const origin = String((await once(proc.stdout,'data'))[0]).trim();
  const password = randomBytes(12).toString('hex') + '2';
  function post(path, secret=password, cookie='') {
    return fetch(origin + path, {
      method:'POST', redirect:'manual', headers:{origin,cookie},
      body:new URLSearchParams({name:'visitor',password:secret})
    });
  }
  const dashboard = cookie => fetch(origin + '/dashboard', {redirect:'manual', headers:{cookie}});
  assert.equal((await dashboard('')).status,302);
  assert.equal((await post('/register','short')).status,400);
  assert.equal((await post('/register')).status,303);
  assert.equal((await post('/register')).status,409);
  assert.equal((await post('/login','incorrect')).status,401);
  const login = await post('/login');
  assert.equal(login.status,303);
  const cookie = login.headers.get('set-cookie').split(';')[0];
  assert.equal((await dashboard(cookie)).status,200);
  assert.equal((await post('/logout','',cookie)).status,303);
  assert.equal((await dashboard(cookie)).status,302);
});
