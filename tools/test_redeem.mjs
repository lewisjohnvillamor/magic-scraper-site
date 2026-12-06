/* Tests /api/redeem (src/redeem.js) through the Worker's own fetch handler,
 * with an in-memory SQLite standing in for D1 and a stand-in for Gumroad.
 *
 *     node tools/test_redeem.mjs
 *
 * The real codes are not in this repository, so the test makes one of its own
 * and adds its fingerprint to the list for the length of the run.
 */
import { DatabaseSync } from 'node:sqlite';
import worker from '../src/index.js';
import { CODES } from '../src/appsumo_codes.js';
import { normalise, fingerprint } from '../src/redeem.js';

const fails = [];
const check = (ok, what) => { console.log((ok ? '  ok   ' : '  FAIL ') + what); if (!ok) fails.push(what); };

// D1's surface, as much of it as the Worker uses, over node:sqlite.
function d1() {
  const db = new DatabaseSync(':memory:');
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async () => db.prepare(sql).get(...args) || null,
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    run: async () => { const r = db.prepare(sql).run(...args); return { meta: { changes: Number(r.changes) } }; },
  });
  return { prepare: (sql) => stmt(sql), batch: async (list) => { for (const s of list) await s.run(); return []; }, raw: db };
}

// Gumroad: records each offer code asked for, and can be told to fail.
const gumroad = { calls: [], fail: false };
globalThis.fetch = async (url, init) => {
  if (!String(url).startsWith('https://api.gumroad.com/')) throw new Error('unexpected fetch ' + url);
  const form = new URLSearchParams(init.body);
  gumroad.calls.push({ url: String(url), form: Object.fromEntries(form) });
  if (gumroad.fail) return new Response(JSON.stringify({ success: false, message: 'nope' }), { status: 500 });
  return new Response(JSON.stringify({ success: true, offer_code: { name: form.get('name') } }), { status: 200 });
};

const CODE = 'MS-ABCDE-FGHJK-MNPQR-STVWX';
CODES.add(await fingerprint(CODE));
const env = { DB: d1(), GUMROAD_TOKEN: 'test-token', ASSETS: { fetch: async () => new Response('') } };
const ask = async (code, e = env, method = 'POST') => {
  const res = await worker.fetch(new Request('https://magicscraper.app/api/redeem', {
    method, headers: { 'content-type': 'application/json', 'cf-connecting-ip': '1.2.3.4' },
    body: method === 'POST' ? JSON.stringify({ code }) : undefined,
  }), e);
  return { status: res.status, body: await res.json() };
};

console.log('normalising what a buyer pastes');
check(normalise(' ms-abcde fghjk-mnpqr-stvwx ') === CODE, 'lower case, spaces and a missing dash are forgiven');
check(normalise('ABCDEFGHJKMNPQRSTVWX') === CODE, 'the prefix can be left off');
check(normalise('MS-0BCDE-FGHJK-MNPQR-STVWX') === normalise('MS-OBCDE-FGHJK-MNPQR-STVWX'), 'O reads as 0');
check(normalise('MS-ABCDE') === null && normalise('MS-ABCDE-FGHJK-MNPQR-STVWU') === null && normalise('') === null, 'too short, a U, or nothing is not a code');

console.log('redeeming');
let r = await ask(CODE);
check(r.status === 200 && /^https:\/\/magicscraper\.gumroad\.com\/l\/magicscraper\/AS[0-9A-Z]{16}$/.test(r.body.url), `a good code gets a Gumroad link -- ${r.status} ${r.body.url || r.body.error}`);
const first = r.body.url;
const call = gumroad.calls[0];
check(gumroad.calls.length === 1 && call.url.endsWith('/v2/products/5RJAH-foQ1gNQTP11ue_2A%3D%3D/offer_codes'), 'one offer code was made, on the Pro product');
check(call && call.form.offer_type === 'percent' && call.form.amount_off === '100' && call.form.max_purchase_count === '1' && call.form.access_token === 'test-token',
  'and it is 100% off, usable once, made with the token');
check(call && first.endsWith('/' + call.form.name), 'the link carries that offer code');

r = await ask(' ms abcde fghjk mnpqr stvwx ');
check(r.status === 200 && r.body.url === first && gumroad.calls.length === 1, 'the same code again, typed loosely: the same link, no second offer code');

r = await ask('MS-ZZZZZ-ZZZZZ-ZZZZZ-ZZZZZ');
check(r.status === 404 && /not recognised/.test(r.body.error), 'a well-formed code that is not ours is refused');
r = await ask('hello');
check(r.status === 400 && /MS-/.test(r.body.error), 'something that is not a code says what a code looks like');
r = await ask(CODE, env, 'GET');
check(r.status === 405, 'only POST');

console.log('when Gumroad or the setup fails');
const CODE2 = 'MS-22222-33333-44444-55555';
CODES.add(await fingerprint(CODE2));
gumroad.fail = true;
r = await ask(CODE2);
check(r.status === 502 && /still good/.test(r.body.error), 'Gumroad failing: an error that says the code still works');
check(!env.DB.raw.prepare('SELECT 1 FROM redemptions WHERE code = ?').get(CODE2), 'and the code is not left claimed');
gumroad.fail = false;
r = await ask(CODE2);
check(r.status === 200 && r.body.url && r.body.url !== first, 'trying again once Gumroad is back works, with its own link');

const CODE3 = 'MS-66666-77777-88888-99999';
CODES.add(await fingerprint(CODE3));
r = await ask(CODE3, { ...env, GUMROAD_TOKEN: '' });
check(r.status === 503 && /email/i.test(r.body.error), 'no Gumroad token yet: a valid code is told to email support');

env.DB.raw.prepare(`INSERT INTO redemptions (code, offer, at) VALUES (?, '', ?)`).run(CODE3, new Date().toISOString());
r = await ask(CODE3);
check(r.status === 409, 'a code being redeemed this moment is not redeemed twice');
env.DB.raw.prepare(`UPDATE redemptions SET at = ? WHERE code = ?`).run(new Date(Date.now() - 10 * 60 * 1000).toISOString(), CODE3);
r = await ask(CODE3);
check(r.status === 200 && r.body.url, 'a claim left behind ten minutes ago is released and the code redeems');

const stored = env.DB.raw.prepare('SELECT * FROM redemptions').all();
check(stored.length === 3 && stored.every((s) => Object.keys(s).join() === 'code,offer,at'), 'stored per redemption: the code, its offer code and when -- nothing else');

if (fails.length) { console.log('\nFAILED ' + fails.length); process.exit(1); }
console.log('\nALL PASSED');
