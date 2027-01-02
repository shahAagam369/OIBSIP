import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { get, put, del } from '@vercel/blob';
import { randomBytes, createHash } from 'node:crypto';
import argon2 from 'argon2';

const app = express();
const origin = 'https://oibsip-folio-auth-as369.vercel.app';
app.set('trust proxy', 1);
const options = {access:'private',addRandomSuffix:false,allowOverwrite:false};
const read = async path => {
  const blob = await get(path,{access:'private',useCache:false});
  return blob ? new Response(blob.stream).json() : null;
};
const member = name => 'members/' + digest(name.toLowerCase()) + '.json';
const session = id => 'sessions/' + id + '.json';
const lifetime = 30 * 60 * 1000;
const dummy = await argon2.hash(randomBytes(32));
const cookie = { secure:true, httpOnly: true, sameSite: 'strict', path: '/' };
const digest = token => createHash('sha256').update(token).digest('hex');
const limit = rateLimit({windowMs: 60000, limit: 20, message: 'Please wait a minute and try again.'});

app.use(helmet({referrerPolicy:{policy:'same-origin'},contentSecurityPolicy:{directives:{upgradeInsecureRequests:null}}, strictTransportSecurity:true}));
app.use(express.urlencoded({extended:false, limit:'4kb'}));
app.use(async (req,res,next) => {
  res.set('Cache-Control','no-store');
  if (req.method === 'POST' && req.get('Origin') !== origin) {
    return res.sendStatus(403);
  }
  const token = req.headers.cookie?.match(/(?:^|; *)folio=([a-f0-9]{64})(?:;|$)/)?.[1];
  req.sid = digest(token || '');
  const active = token && await read(session(req.sid));
  if (active?.expires > Date.now()) req.user = active.name;
  next();
});

function page(title, body) {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · Folio</title><link rel="stylesheet" href="/style.css">
</head><body><main>
<aside aria-hidden="true"><div class="sun"></div><div class="far"></div><div class="near"></div>
<small>01 / The High Pass</small></aside>
<section><div class="panel"><div class="brand"><i></i>Folio</div>
${body}</div></section></main></body></html>`;
}

function account(register, error='', notice='') {
  const title = register ? 'Create account' : 'Welcome back';
  const path = register ? '/register' : '/login';
  return page(title, `<h1>${title}</h1>
  <p>${notice || (register ? 'Demo only. Use a test username and a unique demo password.' : 'Log in to your personal dashboard.')}</p>
  ${error ? '<p role="alert">' + error + '</p>' : ''}
  <form action="${path}" method="post">
    <label for="name">Username</label>
    <input id="name" name="name" autocomplete="username" required maxlength="32" autocapitalize="none" spellcheck="false">
    ${register ? '<small>3–32 letters, numbers or underscores.</small>' : ''}
    <label for="password">Password</label>
    <input id="password" name="password" type="password" autocomplete="${register?'new':'current'}-password" required maxlength="128">
    ${register ? '<small>At least 8 characters, including a number.</small>' : ''}
    <button>${register ? 'Register' : 'Login'} <span aria-hidden="true">→</span></button>
  </form>
  <p class="switch">${register ? 'Already registered? <a href="/login">Login</a>' : 'New to Folio? <a href="/register">Create account</a>'}</p>`);
}

app.get('/', (req,res) => res.redirect(req.user ? '/dashboard' : '/login'));
app.get('/register', (req,res) => res.send(account(true)));
app.get('/login', (req,res) => res.send(account(false,'', req.query.created === '1' ? 'Account created. Log in to continue.' : '')));

app.post(['/register','/login'], limit, async (req,res) => {
  const register = req.path === '/register';
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const password = req.body?.password;
  const invalid = 'Incorrect username or password.';
  const fail = (message, status=400) => res.status(status).send(account(register,message));
  if (!/^[a-zA-Z0-9_]{3,32}$/.test(name)) return fail(register ? 'Use 3–32 letters, numbers or underscores.' : invalid);
  if (typeof password !== 'string' || password.length > 128 || !password.trim()) {
    return fail(register ? 'Enter a password of up to 128 characters.' : invalid);
  }
  if (register) {
    if ([...password].length < 8 || !/[0-9]/.test(password)) return fail('Use at least 8 characters and include a number.');
    const hash = await argon2.hash(password, {type:argon2.argon2id});
    const path = member(name);
    if (await read(path)) return fail('That username is taken. Try another.',409);
    try {
      await put(path,JSON.stringify({name,hash}),options);
    } catch (err) {
      if (await read(path)) return fail('That username is taken. Try another.',409);
      throw err;
    }

    return res.redirect(303,'/login?created=1');
  }

  const user = await read(member(name));
  const valid = await argon2.verify(user?.hash || dummy, password);
  if (!valid || !user) return fail(invalid,401);
  const token = randomBytes(32).toString('hex');
  if (req.user) await del(session(req.sid));
  await put(session(digest(token)),JSON.stringify({name:user.name,expires:Date.now()+lifetime}),options);
  res.cookie('folio',token,{...cookie,maxAge:lifetime});
  res.redirect(303,'/dashboard');
});

app.get('/dashboard', (req,res) => {
  if (!req.user) return res.redirect('/login');
  // Usernames are limited to ASCII letters, digits and underscores.
  res.send(page('Dashboard', `<small>Personal dashboard</small>
    <h1>Hello, ${req.user}.</h1><p>You’re signed in. Your session lasts 30 minutes from login.</p>
    <form method="post" action="/logout"><button>Logout <span aria-hidden="true">→</span></button></form>`));
});
app.post('/logout', async (req,res) => {
  if (req.user) await del(session(req.sid));
  res.clearCookie('folio',cookie);
  res.redirect(303,'/login');
});
app.use((err,req,res,next) => {console.error(err.name,err.message.replace(/[A-Za-z0-9_.-]{24,}/g,'[hidden]').slice(0,170),err.stack?.split('\n').at(-2));res.status(err.status || 500).send('Unable to process this request.');});
export default app;