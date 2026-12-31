// Rubrik'Hub : retient les téléphones abonnés et leur envoie la notification du matin.
// On ne garde que l'adresse technique de notification et les heures choisies, sans nom, e-mail ni adresse IP.
// Si le rappel du soir ou une heure tardive est choisi : aussi le dernier jour d'ouverture et la série en cours.
import { DurableObject } from 'cloudflare:workers';
import { chiffre, jeton, nouvelleCle } from './push.js';
import { rappel } from './rappel.js';
import { page, totaux } from './suivi.js';

const SITES = ['https://jbertrand43-cell.github.io', 'https://rubrikhub.github.io']; // adresses autorisées
const APPLI = SITES[0], EDITION = APPLI + '/rubrikhub/editions/derniere.json';
const HOTES = /^(web\.push\.apple\.com|[a-z0-9-]+\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.notify\.windows\.com)$/;
const MAX = 500, LOT = 20;
const aujourdhui = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());
const heure = () => +new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', hourCycle: 'h23' }).format(new Date());
const entier = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
// Colonnes ajoutées avec la 1.1. matin : 0 dès la parution, 11 à 17 heure choisie, -1 désactivé. soir : 0 désactivé, 18 à 22.
const AJOUTS = { matin: 'INTEGER DEFAULT 0', soir: 'INTEGER DEFAULT 0', faitsoir: 'TEXT', jour: 'TEXT', serie: 'INTEGER DEFAULT 0', joker: 'INTEGER', dits: 'INTEGER DEFAULT 0', vu: 'TEXT' };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json' } });

export default {
  async fetch(req, env) {
    const site = req.headers.get('origin'), cors = { 'access-control-allow-origin': SITES.includes(site) ? site : APPLI, 'access-control-allow-methods': 'GET, POST', 'access-control-allow-headers': 'content-type', vary: 'origin' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (new URL(req.url).pathname === '/') return new Response('Serveur de notifications de Rubrik’Hub : tout est en place.', { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    let r;
    if (req.method === 'POST' && !SITES.includes(site)) r = json({ erreur: 'origine' }, 403);
    else r = await env.HUB.get(env.HUB.idFromName('hub')).fetch(req);
    r = new Response(r.body, r); for (const k in cors) r.headers.set(k, cors[k]);
    return r;
  },
  async scheduled(_, env) { await env.HUB.get(env.HUB.idFromName('hub')).passage(); }
};

export class Hub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS abonnes (adresse TEXT PRIMARY KEY, cle TEXT, auth TEXT, fait TEXT, essai INTEGER DEFAULT 0)');
    // Suivi anonyme : seulement des totaux par jour
    this.sql.exec('CREATE TABLE IF NOT EXISTS suivi (jour TEXT, test INTEGER, ouvertures INTEGER DEFAULT 0, telephones INTEGER DEFAULT 0, PRIMARY KEY (jour, test))');
    const ls = this.sql.exec('PRAGMA table_info(suivi)').toArray().map(c => c.name);
    for (const c of ['secondes', 'mesures']) if (!ls.includes(c)) this.sql.exec(`ALTER TABLE suivi ADD COLUMN ${c} INTEGER DEFAULT 0`);
    const la = this.sql.exec('PRAGMA table_info(abonnes)').toArray().map(c => c.name);
    for (const c in AJOUTS) if (!la.includes(c)) this.sql.exec(`ALTER TABLE abonnes ADD COLUMN ${c} ${AJOUTS[c]}`);
  }
  async cles() { let c = await this.ctx.storage.get('cles'); if (!c) { c = await nouvelleCle(); await this.ctx.storage.put('cles', c); } return c; }
  async fetch(req) {
    const p = new URL(req.url).pathname;
    if (req.method === 'GET' && p === '/cle') return json({ cle: (await this.cles()).pub });
    if (req.method === 'GET' && p === '/suivi.json') return new Response(JSON.stringify(totaux(this.sql.exec('SELECT * FROM suivi ORDER BY jour DESC LIMIT 60').toArray(), aujourdhui())), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
    if (req.method === 'GET' && p === '/suivi') return new Response(page(this.sql.exec('SELECT * FROM suivi ORDER BY jour DESC LIMIT 60').toArray(), aujourdhui()), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
    if (req.method !== 'POST') return json({ erreur: 'introuvable' }, 404);
    const t = await req.text(); if (t.length > 3000) return json({ erreur: 'trop long' }, 413);
    let d; try { d = JSON.parse(t); } catch { return json({ erreur: 'format' }, 400); }
    if (p === '/compte') {
      const un = d && d.premier === true ? 1 : 0;
      this.sql.exec('INSERT INTO suivi (jour, test, ouvertures, telephones) VALUES (?, ?, 1, ?) ON CONFLICT(jour, test) DO UPDATE SET ouvertures = ouvertures + 1, telephones = telephones + excluded.telephones', aujourdhui(), d && d.test === true ? 1 : 0, un);
      return json({ ok: true });
    }
    // Temps de lecture : ajouté au total du jour. « mesures » = téléphones dont le temps est connu ce jour-là.
    if (p === '/temps') {
      if (!d || !entier(d.s, 1, 3600)) return json({ erreur: 'temps' }, 400);
      this.sql.exec('INSERT INTO suivi (jour, test, secondes, mesures) VALUES (?, ?, ?, ?) ON CONFLICT(jour, test) DO UPDATE SET secondes = secondes + excluded.secondes, mesures = mesures + excluded.mesures', aujourdhui(), d.test === true ? 1 : 0, d.s, d.premier === true ? 1 : 0);
      return json({ ok: true });
    }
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
      if (d.etat) this.regle(adresse, d);
      return json({ ok: true });
    }
    if (p === '/reglages') return this.regle(adresse, d) ? json({ ok: true }) : json({ erreur: 'inconnu' }, 404);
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
  async passage() { await this.matin().catch(() => 0); await this.soir(); }
  async matin() {
    const jour = aujourdhui(), h = heure();
    // Heure tardive choisie et édition déjà ouverte : inutile de prévenir
    this.sql.exec('UPDATE abonnes SET fait = ? WHERE matin > 0 AND vu = ? AND fait IS NOT ?', jour, jour, jour);
    const l = this.sql.exec('SELECT * FROM abonnes WHERE fait IS NOT ? AND matin >= 0 AND matin <= ? LIMIT ?', jour, h, LOT).toArray();
    if (!l.length) return 0;
    const e = await this.edition(); if (e.date !== jour) return 0;
    const t = k => (e.items.find(x => x.k === k) || {}).titre, body = [t('hl'), t('bonne') || t('tech')].filter(Boolean).join(' • ') || 'La nouvelle édition est arrivée.';
    for (const a of l) { const c = await this.envoie(a, { title: 'Ton édition est prête !', body }).catch(() => 0); if (c >= 200 && c < 300 || c >= 400 && c < 429) this.sql.exec('UPDATE abonnes SET fait = ? WHERE adresse = ?', jour, a.adresse); }
    return l.length;
  }
  async soir() {
    const jour = aujourdhui(), h = heure(); if (h < 18 || h > 22) return 0;
    const l = this.sql.exec('SELECT * FROM abonnes WHERE soir > 0 AND soir <= ? AND faitsoir IS NOT ? AND jour IS NOT ? LIMIT ?', h, jour, jour, LOT).toArray();
    for (const a of l) {
      const m = rappel(a, jour), c = m ? await this.envoie(a, { title: m.title, body: m.body }, 10800).catch(() => 0) : 200;
      if (c >= 200 && c < 300 || c >= 400 && c < 429) this.sql.exec('UPDATE abonnes SET faitsoir = ?, dits = ? WHERE adresse = ?', jour, m ? m.dits : a.dits, a.adresse);
    }
    return l.length;
  }
  // Heures choisies et, seulement si elles en ont besoin, dernière ouverture et série
  regle(adresse, d) {
    const a = this.sql.exec('SELECT * FROM abonnes WHERE adresse = ?', adresse).toArray()[0]; if (!a) return false;
    const matin = d.matin === 0 || d.matin === -1 || entier(d.matin, 11, 17) ? d.matin : a.matin, soir = d.soir === 0 || entier(d.soir, 18, 22) ? d.soir : a.soir, e = d.etat || {};
    if (soir > 0 || matin > 0) this.sql.exec('UPDATE abonnes SET matin = ?, soir = ?, jour = ?, serie = ?, joker = ?, vu = ?, dits = 0 WHERE adresse = ?', matin, soir, aujourdhui(),
      entier(e.serie, 0, 9999) ? e.serie : 0, entier(e.joker, 0, 99999) ? e.joker : null, /^\d{4}-\d\d-\d\d$/.test(e.vu) ? e.vu : null, adresse);
    else this.sql.exec('UPDATE abonnes SET matin = ?, soir = 0, jour = NULL, serie = 0, joker = NULL, vu = NULL, dits = 0, faitsoir = NULL WHERE adresse = ?', matin, adresse);
    return true;
  }
  async envoie(a, msg, ttl = 36000) {
    const c = await this.cles(), r = await fetch(a.adresse, { method: 'POST', body: await chiffre(JSON.stringify(msg), a.cle, a.auth),
      headers: { 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: String(ttl), urgency: 'normal', authorization: await jeton(new URL(a.adresse).origin, c, APPLI + '/rubrikhub/') } });
    if (r.status === 404 || r.status === 410) this.sql.exec('DELETE FROM abonnes WHERE adresse = ?', a.adresse);
    return r.status;
  }
}
