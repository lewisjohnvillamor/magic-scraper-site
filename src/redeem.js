/*
 * /api/redeem: an AppSumo code turned into a Magic Scraper Pro licence.
 *
 * The extension checks Pro keys with Gumroad and nothing else, so an AppSumo
 * buyer has to end up with a Gumroad key. This hands each valid code its own
 * Gumroad offer code -- 100% off, usable once -- and sends the buyer to the
 * product page with it. Gumroad takes their email, issues the licence key and
 * sends the receipt exactly as it does for a paying customer, and the key is
 * pasted into the extension the usual way. The extension does not change.
 *
 * A code is ours when its fingerprint is in src/appsumo_codes.js (see
 * tools/appsumo_codes.py); the codes themselves are not in this public repo.
 *
 * Stored per redemption: the code and the Gumroad offer code it was given, and
 * when. Nothing about the person -- Gumroad has their email, as for any sale.
 * Asking again with the same code returns the same Gumroad link, so a buyer
 * who closed the tab before checking out is not stuck; once Gumroad has used
 * that link up, a second person gets nothing from it.
 *
 * Refunds: AppSumo reports a refunded code. Look its offer code up in the
 * redemptions table, find the Gumroad sale made with that offer code, and
 * disable the licence key on that sale in Gumroad.
 *
 * Needs the Worker secret GUMROAD_TOKEN: an access token from Gumroad
 * (Settings > Advanced > Applications). Until it is set, a valid code is told
 * to email support, which can redeem it by hand.
 */

import { CODES } from './appsumo_codes.js';

// The same product the extension verifies keys against (lib/license.js).
const PRODUCT_ID = '5RJAH-foQ1gNQTP11ue_2A==';
const STORE = 'https://magicscraper.gumroad.com/l/magicscraper/';
const SUPPORT = 'support@magicscraper.app';
const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
// A claim that never got its Gumroad link (the Worker died between the two)
// is released after this long, so the code can be tried again.
const STALE_MS = 2 * 60 * 1000;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

// What a buyer pastes, as we wrote it: "MS-XXXXX-XXXXX-XXXXX-XXXXX". Spaces,
// lower case, a missing prefix and the letters Crockford's alphabet reads as
// digits (O as 0, I and L as 1) are forgiven; anything else is not a code.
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

function offerName() {
  const r = crypto.getRandomValues(new Uint8Array(16));
  return 'AS' + Array.from(r, (b) => CROCKFORD[b & 31]).join('');
}

async function gumroadOffer(env, name) {
  const body = new URLSearchParams({
    access_token: env.GUMROAD_TOKEN, name, offer_type: 'percent', amount_off: '100', max_purchase_count: '1',
  });
  try {
    const res = await fetch(`https://api.gumroad.com/v2/products/${encodeURIComponent(PRODUCT_ID)}/offer_codes`, {
      method: 'POST', body, headers: { 'content-type': 'application/x-www-form-urlencoded' },
    });
    const data = await res.json().catch(() => null);
    return !!(res.ok && data && data.success);
  } catch (e) {
    return false;
  }
}

export async function redeem(request, env) {
  if (request.method !== 'POST') return json({ error: 'method not allowed' }, 405);
  let body;
  try { body = await request.json(); } catch (e) { return json({ error: 'bad json' }, 400); }
  const code = normalise(body && body.code);
  if (!code) {
    return json({ error: 'That does not look like a Magic Scraper code. It starts with MS- and has four groups of five letters and digits.' }, 400);
  }
  if (!CODES.has(await fingerprint(code))) {
    return json({ error: `That code was not recognised. Copy it again from AppSumo, or email ${SUPPORT} with your AppSumo receipt.` }, 404);
  }
  const db = env.DB;
  const offerUrl = (offer) => json({ url: STORE + offer, code });

  let row = await db.prepare('SELECT offer, at FROM redemptions WHERE code = ?').bind(code).first();
  if (row && row.offer) return offerUrl(row.offer);
  if (row && Date.now() - Date.parse(row.at) > STALE_MS) {
    await db.prepare(`DELETE FROM redemptions WHERE code = ? AND offer = ''`).bind(code).run();
    row = null;
  }
  if (row) return json({ error: 'That code is being redeemed right now. Try again in a minute.' }, 409);
  if (!env.GUMROAD_TOKEN) {
    return json({ error: `Your code is valid, but redemption is not switched on yet. Email ${SUPPORT} with the code and you will get your key by hand.` }, 503);
  }

  // Claim the code before asking Gumroad, so two presses cannot make two links.
  const claim = await db.prepare(`INSERT OR IGNORE INTO redemptions (code, offer, at) VALUES (?, '', ?)`)
    .bind(code, new Date().toISOString()).run();
  if (!claim.meta || !claim.meta.changes) return json({ error: 'That code is being redeemed right now. Try again in a minute.' }, 409);

  const offer = offerName();
  if (!(await gumroadOffer(env, offer))) {
    await db.prepare(`DELETE FROM redemptions WHERE code = ? AND offer = ''`).bind(code).run();
    return json({ error: `Gumroad did not answer. Your code is still good: try again in a few minutes, or email ${SUPPORT}.` }, 502);
  }
  await db.prepare('UPDATE redemptions SET offer = ? WHERE code = ?').bind(offer, code).run();
  return offerUrl(offer);
}
