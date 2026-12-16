/*
 * /api/redeem: is this AppSumo code one of ours?
 *
 * AppSumo's rule is that a buyer's code unlocks the product with no checkout of
 * any kind. So the code itself is the licence: the buyer pastes it into the
 * extension's "Upgrade to Pro", and the extension (2.1.8 and later) checks it
 * there, offline, against the same fingerprints as this file. Nothing is
 * bought, and the extension asks nobody.
 *
 * This endpoint is for the /redeem page AppSumo's "Redeem now" button opens: it
 * tells the buyer straight away whether the code is good, before they go to
 * the extension, and records the first time each code was redeemed (so there is
 * a count). Nothing about the person is stored.
 *
 * A code is ours when its fingerprint is in src/appsumo_codes.js (see
 * tools/appsumo_codes.py); the codes themselves are not in this public repo.
 * The extension carries a copy of that list (its tools/appsumo_codes.py).
 *
 * Refunds: AppSumo reports a refunded code; its fingerprint goes into the
 * extension's MDS_APPSUMO_REVOKED in the next release.
 *
 * (The table's `offer` column is from the first version, which sent buyers to
 * a $0 Gumroad checkout. AppSumo does not allow that, so it is no longer used.)
 */

import { CODES } from './appsumo_codes.js';

const SUPPORT = 'support@magicscraper.app';
const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

// What a buyer pastes, as we wrote it: "MS-XXXXX-XXXXX-XXXXX-XXXXX". Spaces,
// lower case, a missing prefix and the letters Crockford's alphabet reads as
// digits (O as 0, I and L as 1) are forgiven; anything else is not a code.
// The extension's lib/license.js reads a code by exactly these rules.
export function normalise(input) {
  let s = String(input == null ? '' : input).toUpperCase().replace(/[\s\-‐-―]/g, '');
  if (s.startsWith('MS')) s = s.slice(2);
  s = s.replace(/O/g, '0').replace(/[IL]/g, '1');
  if (s.length !== 20 || [...s].some((ch) => CROCKFORD.indexOf(ch) < 0)) return null;
  return 'MS-' + s.match(/.{5}/g).join('-');
}

export async function fingerprint(code) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code)));
  return Array.from(d.slice(0, 16), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function redeem(request, env) {
  if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  let body;
  if (!/^application\/json\b/i.test(request.headers.get('content-type') || '')) return json({ error: 'send JSON' }, 415);
  try { body = await request.json(); } catch (e) { return json({ error: 'bad json' }, 400); }
  const code = normalise(body && body.code);
  if (!code) {
    return json({ error: 'That does not look like a Magic Scraper code. It starts with MS- and has four groups of five letters and digits.' }, 400);
  }
  if (!CODES.has(await fingerprint(code))) {
    return json({ error: `That code was not recognised. Copy it again from AppSumo, or email ${SUPPORT} with your AppSumo receipt.` }, 404);
  }
  // The first redemption of each code, for a count. Only the code's
  // fingerprint is kept: a code is a working licence, so a copy of the table
  // must not hand any out. A failure here must not stop a good code.
  try {
    await env.DB.prepare(`INSERT OR IGNORE INTO redemptions (code, offer, at) VALUES (?, '', ?)`)
      .bind(await fingerprint(code), new Date().toISOString()).run();
  } catch (e) { /* the answer below still stands */ }
  return json({ ok: true, code });
}
