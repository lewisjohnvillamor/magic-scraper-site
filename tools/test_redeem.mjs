/* Tests /api/redeem (src/redeem.js) through the Worker's own fetch handler,
 * with an in-memory SQLite standing in for D1.
 *
 *     node tools/test_redeem.mjs
 *
 * The real codes are not in this repository, so the test makes one of its own
 * and adds its fingerprint to the list for the length of the run. Nothing may
 * be fetched from anywhere: AppSumo's rule is no checkout of any kind.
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

const fetched = [];
globalThis.fetch = async (url) => { fetched.push(String(url)); throw new Error('no fetch expected: ' + url); };

const CODE = 'MS-ABCDE-FGHJK-MNPQR-STVWX';
CODES.add(await fingerprint(CODE));
const env = { DB: d1(), ASSETS: { fetch: async () => new Response('') } };
const ask = async (code, e = env, method = 'POST') => {
  const res = await worker.fetch(new Request('https://magicscraper.app/api/redeem', {
    method, headers: { 'content-type': 'application/json', 'cf-connecting-ip': '1.2.3.4' },
    body: method === 'POST' ? JSON.stringify({ code }) : undefined,
  }), e);
  return { status: res.status, body: await res.json() };
};
const rows = () => env.DB.raw.prepare('SELECT * FROM redemptions').all();

console.log('normalising what a buyer pastes');
check(normalise(' ms-abcde fghjk-mnpqr-stvwx ') === CODE, 'lower case, spaces and a missing dash are forgiven');
check(normalise('ABCDEFGHJKMNPQRSTVWX') === CODE, 'the prefix can be left off');
check(normalise('MS-0BCDE-FGHJK-MNPQR-STVWX') === normalise('MS-OBCDE-FGHJK-MNPQR-STVWX'), 'O reads as 0');
check(normalise('MS-ABCDE') === null && normalise('MS-ABCDE-FGHJK-MNPQR-STVWU') === null && normalise('') === null, 'too short, a U, or nothing is not a code');
check(normalise('ABCD1234-ABCD1234-ABCD1234-ABCD1234') === null, 'a Gumroad key is not a code');

console.log('redeeming');
let r = await ask(' ms abcde fghjk mnpqr stvwx ');
check(r.status === 200 && r.body.ok === true && r.body.code === CODE, `a good code, typed loosely: good, and given back as written -- ${r.status} ${r.body.code || r.body.error}`);
check(!('url' in r.body), 'no link to a checkout of any kind');
check(rows().length === 1 && rows()[0].code === await fingerprint(CODE) && rows()[0].code !== CODE && Object.keys(rows()[0]).join() === 'code,offer,at', 'its first redemption is recorded: a fingerprint of the code (never the code, a working licence) and when, nothing about the person');
const at = rows()[0].at;
r = await ask(CODE);
check(r.status === 200 && rows().length === 1 && rows()[0].at === at, 'the same code again: still good, and the first time is kept');

r = await ask('MS-ZZZZZ-ZZZZZ-ZZZZZ-ZZZZZ');
check(r.status === 404 && /not recognised/.test(r.body.error) && rows().length === 1, 'a well-formed code that is not ours is refused and not recorded');
r = await ask('hello');
check(r.status === 400 && /MS-/.test(r.body.error), 'something that is not a code says what a code looks like');
r = await ask(CODE, env, 'GET');
check(r.status === 405, 'only POST');

const broken = { ...env, DB: { ...env.DB, prepare: (sql) => (/redemptions/.test(sql) && /INSERT/.test(sql) ? { bind: () => ({ run: async () => { throw new Error('d1 down'); } }) } : env.DB.prepare(sql)) } };
r = await ask(CODE, broken);
check(r.status === 200 && r.body.ok, 'a good code is still good when the count cannot be written');

check(fetched.length === 0, `nothing was fetched from anywhere -- ${fetched.join(' ') || 'none'}`);

if (fails.length) { console.log('\nFAILED ' + fails.length); process.exit(1); }
console.log('\nALL PASSED');
