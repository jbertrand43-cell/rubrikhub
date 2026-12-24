// Envoie la notification du matin. Le secret NOTIFS vient du téléphone (bouton « M'avertir chaque matin »).
const fs = require('fs'), wp = require('web-push');
const test = process.env.TEST === 'true';
if (!process.env.NOTIFS) { console.log('Pas de secret NOTIFS : aucune notification à envoyer.'); process.exit(test ? 1 : 0); }
let n; try { n = JSON.parse(Buffer.from(process.env.NOTIFS.trim(), 'base64').toString()); } catch (e) { console.log('Le secret NOTIFS est illisible : recopie le code en entier.'); process.exit(1); }
const ed = JSON.parse(fs.readFileSync('editions/derniere.json', 'utf8'));
const auj = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date());
if (ed.date !== auj && !test) { console.log('L’édition n’est pas celle du jour : rien à envoyer.'); process.exit(0); }
const t = k => (ed.items.find(x => x.k === k) || {}).titre;
const body = [t('hl'), t('bonne') || t('tech')].filter(Boolean).join(' • ') || 'La nouvelle édition est arrivée.';
wp.setVapidDetails('https://jbertrand43-cell.github.io/rubrikhub/', n.pub, n.priv);
wp.sendNotification(n.sub, JSON.stringify({ title: 'Ton édition est prête !', body }), { TTL: 36000 })
  .then(() => console.log('Notification envoyée.'))
  .catch(e => { console.log('Échec de l’envoi, code', e.statusCode || 'inconnu', [404, 410].includes(e.statusCode) ? ': abonnement expiré, il faut réactiver les notifications dans l’appli.' : ''); process.exit(1); });
