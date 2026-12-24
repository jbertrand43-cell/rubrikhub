// Rubrik'Hub : retient les téléphones abonnés et leur envoie la notification du matin.
// On ne garde que l'adresse technique de notification, sans nom, e-mail ni adresse IP.
import { DurableObject } from 'cloudflare:workers';
import { chiffre, jeton, nouvelleCle } from './push.js';

const APPLI = 'https://jbertrand43-cell.github.io', EDITION = APPLI + '/rubrikhub/editions/derniere.json';
const HOTES = /^(web\.push\.apple\.com|[a-z0-9-]+\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.notify\.windows\.com)$/;
const MAX = 500, LOT = 20;
const aujourdhui = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });

export default {
  async fetch(req, env) {
    const cors = { 'access-control-allow-origin': APPLI, 'access-control-allow-methods': 'GET, POST', 'access-control-allow-headers': 'content-type', vary: 'origin' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (new URL(req.url).pathname === '/') return new Response('Serveur de notifications de Rubrik’Hub : tout est en place.', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    let r;
    if (req.method === 'POST' && req.headers.get('origin') !== APPLI) r = json({ erreur: 'origine' }, 403);
    else r = await env.HUB.get(env.HUB.idFromName('hub')).fetch(req);
    r = new Response(r.body, r); for (const k in cors) r.headers.set(k, cors[k]);
    return r;
  },
  async scheduled(_, env) { await env.HUB.get(env.HUB.idFromName('hub')).matin(); }
};

export class Hub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS abonnes (adresse TEXT PRIMARY KEY, cle TEXT, auth TEXT, fait TEXT, essai INTEGER DEFAULT 0)');
  }
  async cles() { let c = await this.ctx.storage.get('cles'); if (!c) { c = await nouvelleCle(); await this.ctx.storage.put('cles', c); } return c; }
  async fetch(req) {
    const p = new URL(req.url).pathname;
    if (req.method === 'GET' && p === '/cle') return json({ cle: (await this.cles()).pub });
    if (req.method !== 'POST') return json({ erreur: 'introuvable' }, 404);
    const t = await req.text(); if (t.length > 3000) return json({ erreur: 'trop long' }, 413);
    let d; try { d = JSON.parse(t); } catch { return json({ erreur: 'format' }, 400); }
    const s = d && d.sub, adresse = s && s.endpoint; let u;
    try { u = new URL(adresse); } catch { return json({ erreur: 'adresse' }, 400); }
    if (u.protocol !== 'https:' || u.port || !HOTES.test(u.hostname)) return json({ erreur: 'adresse' }, 400);
    if (p === '/desabonne') { this.sql.exec('DELETE FROM abonnes WHERE adresse = ?', adresse); return json({ ok: true }); }
    if (p === '/abonne') {
      const k = s.keys || {};
      if (!/^[\w-]{87}=?$/.test(k.p256dh || '') || !/^[\w-]{22}={0,2}$/.test(k.auth || '')) return json({ erreur: 'cles' }, 400);
      if (this.sql.exec('SELECT count(*) n FROM abonnes').one().n >= MAX) return json({ erreur: 'complet' }, 503);
      const e = await this.edition().catch(() => null);
      this.sql.exec('INSERT INTO abonnes (adresse, cle, auth, fait) VALUES (?, ?, ?, ?) ON CONFLICT(adresse) DO UPDATE SET cle = excluded.cle, auth = excluded.auth', adresse, k.p256dh, k.auth, e ? e.date : '');
      return json({ ok: true });
    }
    if (p === '/essai') {
      const a = this.sql.exec('SELECT * FROM abonnes WHERE adresse = ?', adresse).toArray()[0];
      if (!a) return json({ erreur: 'inconnu' }, 404);
      if (Date.now() - a.essai < 30000) return json({ erreur: 'patiente' }, 429);
      this.sql.exec('UPDATE abonnes SET essai = ? WHERE adresse = ?', Date.now(), adresse);
      const c = await this.envoie(a, { title: 'Rubrik’Hub', body: 'Tout marche ! À demain matin.' });
      return json({ ok: c < 300, code: c }, c < 300 ? 200 : 502);
    }
    return json({ erreur: 'introuvable' }, 404);
  }
  async edition() { const r = await fetch(EDITION + '?t=' + Date.now()); if (!r.ok) throw new Error(r.status); return r.json(); }
  async matin() {
    const jour = aujourdhui(), l = this.sql.exec('SELECT * FROM abonnes WHERE fait IS NOT ? LIMIT ?', jour, LOT).toArray();
    if (!l.length) return 0;
    const e = await this.edition(); if (e.date !== jour) return 0;
    const t = k => (e.items.find(x => x.k === k) || {}).titre, body = [t('hl'), t('bonne') || t('tech')].filter(Boolean).join(' • ') || 'La nouvelle édition est arrivée.';
    for (const a of l) { const c = await this.envoie(a, { title: 'Ton édition est prête !', body }).catch(() => 0); if (c >= 200 && c < 300 || c >= 400 && c < 429) this.sql.exec('UPDATE abonnes SET fait = ? WHERE adresse = ?', jour, a.adresse); }
    return l.length;
  }
  async envoie(a, msg) {
    const c = await this.cles(), r = await fetch(a.adresse, { method: 'POST', body: await chiffre(JSON.stringify(msg), a.cle, a.auth),
      headers: { 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: '36000', urgency: 'normal', authorization: await jeton(new URL(a.adresse).origin, c, APPLI + '/rubrikhub/') } });
    if (r.status === 404 || r.status === 410) this.sql.exec('DELETE FROM abonnes WHERE adresse = ?', a.adresse);
    return r.status;
  }
}
