// The contact form's backend. Cloudflare runs this only for addresses under /api/ (see wrangler.jsonc).
// Every other address is a static file from dist and never reaches this script.
//
// A message is accepted only after Cloudflare Turnstile confirms a human sent it.
// It is then emailed to the site owner, and the visitor is sent to /thanks/.

const TO = 'anupdhakal2000+blog@gmail.com'; // must be a verified destination address in Cloudflare
const FROM = 'contact@anupdhakal.com'; // must be on a domain set up for Cloudflare Email Sending
const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

const LIMITS = {name: 100, email: 254, subject: 150, message: 5000};
const MAX_BODY_BYTES = 32 * 1024; // far above any real message; stops large uploads before they are read
const TRAP_FIELD = 'fax_extension'; // a name no browser autofill will fill in

// The site's _headers file does not cover responses made here, so the important ones are repeated.
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Robots-Tag': 'noindex',
  'Cache-Control': 'no-store'
};

const escapeHtml = text =>
  text.replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);

// One line of text: no line breaks (they could forge email headers), trimmed, cut to a limit.
const oneLine = (value, max) =>
  String(value ?? '')
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, max);

function page(status, heading, detail) {
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>${escapeHtml(heading)}</title>
<style>body{font-family:system-ui,sans-serif;max-width:36rem;margin:15vh auto;padding:0 1.5rem;line-height:1.5;color-scheme:light dark}</style>
</head><body><h1>${escapeHtml(heading)}</h1><p>${escapeHtml(detail)}</p><p><a href="/contact/">Back to the contact page</a></p></body></html>`;
  return new Response(html, {status, headers: {'Content-Type': 'text/html; charset=utf-8', ...SECURITY_HEADERS}});
}

const redirect = (request, path) =>
  new Response(null, {status: 303, headers: {Location: new URL(path, request.url).href, ...SECURITY_HEADERS}});

async function isHuman(token, request, env) {
  if (!token) return false;
  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET_KEY);
  body.append('response', token);
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) body.append('remoteip', ip);
  try {
    const result = await (await fetch(VERIFY_URL, {method: 'POST', body})).json();
    return result.success === true;
  } catch (error) {
    console.error('Turnstile check failed', error);
    return false;
  }
}

async function handleContact(request, env) {
  if (request.method !== 'POST') {
    return new Response('Method not allowed', {status: 405, headers: {Allow: 'POST', ...SECURITY_HEADERS}});
  }

  const type = request.headers.get('Content-Type') ?? '';
  const length = Number(request.headers.get('Content-Length'));
  if (!/^(application\/x-www-form-urlencoded|multipart\/form-data)/i.test(type)) {
    return page(415, 'That did not work', 'The form was sent in a way this site does not accept.');
  }
  if (!Number.isFinite(length) || length <= 0 || length > MAX_BODY_BYTES) {
    return page(413, 'That message is too long', 'Please shorten your message and try again.');
  }
  // The form is live but the server half of the human check is not set up: our fault, not the visitor's.
  if (!env.TURNSTILE_SECRET_KEY) {
    console.error('TURNSTILE_SECRET_KEY is not set on the Worker');
    return page(500, 'The form is not working right now', 'Please use the email link on the contact page.');
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return page(400, 'That did not work', 'The form could not be read. Please try again.');
  }

  // Hidden field that people never see. A bot that fills it gets a fake success.
  if (form.get(TRAP_FIELD)) {
    console.warn('Contact form: trap field filled, message dropped');
    return redirect(request, '/thanks/');
  }

  const name = oneLine(form.get('name'), LIMITS.name);
  const email = oneLine(form.get('email'), LIMITS.email);
  const subject = oneLine(form.get('subject'), LIMITS.subject);
  const message = String(form.get('message') ?? '')
    .trim()
    .slice(0, LIMITS.message);

  if (!name || !subject || !message || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) {
    return page(400, 'Something is missing', 'Please fill in your name, a valid email, a subject and a message.');
  }

  if (!(await isHuman(String(form.get('cf-turnstile-response') ?? ''), request, env))) {
    return page(400, 'Could not confirm you are human', 'The check failed or ran out of time. Please go back and try again.');
  }

  try {
    await env.EMAIL.send({
      to: TO,
      from: {email: FROM, name: 'anupdhakal.com contact form'},
      replyTo: email,
      subject: `[Contact] ${subject}`,
      text: `From: ${name} <${email}>\n\n${message}`
    });
  } catch (error) {
    console.error('Email send failed', error?.code, error?.message);
    return page(502, 'The message was not sent', 'Something went wrong on our side. Please try again later, or use the email link on the contact page.');
  }

  return redirect(request, '/thanks/');
}

export default {
  async fetch(request, env) {
    const {pathname} = new URL(request.url);
    if (pathname === '/api/contact') return handleContact(request, env);
    // anything else under /api/ does not exist: answer with the site's own 404 page
    return env.ASSETS.fetch(request);
  }
};
