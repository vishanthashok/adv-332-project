import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { signInPage } from './sign-in.js';

const cookieName = '__Host-filmiq-session';
const sessionDuration = 12 * 60 * 60;
const cookieFlags = 'Path=/; HttpOnly; Secure; SameSite=Lax';
const noStore = { 'Cache-Control': 'private, no-store' };

function redirect(location, cookie) {
  const headers = new Headers({ ...noStore, Location: location });
  if (cookie) headers.set('Set-Cookie', cookie);
  return new Response(null, { status: 303, headers });
}

function signIn(destination, error, status = 200, ready = true) {
  return new Response(signInPage(destination, error, ready), {
    status,
    headers: {
      ...noStore,
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'same-origin',
    },
  });
}

function returnPath(value) {
  if (!value || !value.startsWith('/')) return '/app';
  const origin = 'https://filmiq.invalid';
  try {
    const url = new URL(value, origin);
    if (url.origin === origin && (url.pathname === '/app' || url.pathname.startsWith('/app/'))) {
      return url.pathname + url.search;
    }
  } catch {
    // An invalid deep link can still open the workspace overview.
  }
  return '/app';
}

function equal(first, second) {
  const hash = value => createHash('sha256').update(value).digest();
  return timingSafeEqual(hash(first), hash(second));
}

function signature(expires, email, password, secret) {
  return createHmac('sha256', secret).update(JSON.stringify([expires, email, password])).digest('base64url');
}

function hasSession(request, email, password, secret) {
  const cookies = request.headers.get('cookie') ?? '';
  const token = cookies.split(';').map(item => item.trim()).find(item => item.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
  const match = /^(\d{1,12})\.([\w-]{43})$/.exec(token ?? '');
  if (!match) return false;
  const [, expires, signed] = match;
  return Number(expires) > Math.floor(Date.now() / 1000) && equal(signed, signature(expires, email, password, secret));
}

export async function demoGate(request, env) {
  const url = new URL(request.url);
  const { pathname } = url;
  if (pathname === '/favicon.svg' && (request.method === 'GET' || request.method === 'HEAD')) return null;

  const email = env.DEMO_EMAIL?.trim().toLowerCase() ?? '';
  const password = env.DEMO_PASSWORD ?? '';
  const secret = env.DEMO_SESSION_SECRET ?? '';
  const ready = Boolean(email && password && secret.length >= 32);
  const session = ready && hasSession(request, email, password, secret);
  const destination = returnPath(url.searchParams.get('next'));

  if (pathname === '/sign-in' || pathname === '/sign-out') {
    if (request.method === 'GET' && pathname === '/sign-in') {
      if (session) return redirect(destination);
      return ready ? signIn(destination) : signIn(destination, 'Demo access is awaiting configuration.', 503, false);
    }
    if (request.method !== 'POST') {
      return new Response(null, { status: 405, headers: { ...noStore, Allow: pathname === '/sign-in' ? 'GET, POST' : 'POST' } });
    }
    // Fetch Metadata uses the browser-facing origin, including on Vercel aliases.
    const fetchSite = request.headers.get('sec-fetch-site');
    const sameOrigin = fetchSite === null
      ? request.headers.get('origin') === url.origin
      : fetchSite === 'same-origin';
    if (!sameOrigin) {
      return new Response('Request origin is invalid.', { status: 403, headers: noStore });
    }
    if (pathname === '/sign-out') {
      return redirect('/sign-in', `${cookieName}=; Max-Age=0; ${cookieFlags}`);
    }
    if (!ready) return signIn(destination, 'Demo access is awaiting configuration.', 503, false);
    if (!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')) {
      return signIn(destination, 'Submit the sign-in form to continue.', 400);
    }
    if (Number(request.headers.get('content-length')) > 4096) return signIn(destination, 'The sign-in form is too large.', 400);
    const body = await request.text();
    if (body.length > 4096) return signIn(destination, 'The sign-in form is too large.', 400);
    const fields = new URLSearchParams(body);
    const target = returnPath(fields.get('next'));
    const emailMatches = equal((fields.get('email') ?? '').trim().toLowerCase(), email);
    const passwordMatches = equal(fields.get('password') ?? '', password);
    if (!emailMatches || !passwordMatches) return signIn(target, 'The email or password is incorrect.', 401);

    const expires = String(Math.floor(Date.now() / 1000) + sessionDuration);
    const token = `${expires}.${signature(expires, email, password, secret)}`;
    return redirect(target, `${cookieName}=${token}; Max-Age=${sessionDuration}; ${cookieFlags}`);
  }

  if (session) return null;
  if (request.method === 'GET' && (!pathname.includes('.') || request.headers.get('sec-fetch-mode') === 'navigate')) {
    const next = returnPath(pathname + url.search);
    return redirect('/sign-in?next=' + encodeURIComponent(next));
  }
  return new Response('Sign-in required.', { status: 401, headers: noStore });
}
