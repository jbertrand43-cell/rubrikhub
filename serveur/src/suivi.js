// Page de suivi : des totaux par jour, rien d'autre
// Les mêmes totaux pour le widget, du plus ancien au plus récent
// Temps moyen par téléphone, en secondes ; null si rien n'a été mesuré
const moyen = x => x && x.mesures ? Math.round(x.secondes / x.mesures) : null;
const duree = s => s === null ? '–' : s < 60 ? s + ' s' : Math.floor(s / 60) + ' min' + (s % 60 ? ' ' + String(s % 60).padStart(2, '0') : '');
export function totaux(l, auj) {
  const jours = Array.from({ length: 14 }, (_, i) => new Date(Date.parse(auj + 'T12:00:00Z') - (13 - i) * 864e5).toISOString().slice(0, 10));
  const serie = t => jours.map(j => { const x = l.find(y => y.jour === j && y.test === t); return { jour: j, ouvertures: x ? x.ouvertures : 0, telephones: x ? x.telephones : 0, temps: moyen(x) }; });
  return { jour: auj, officiel: serie(0), test: serie(1) };
}
export function page(l, auj) {
  const jours = Array.from({ length: 14 }, (_, i) => new Date(Date.parse(auj + 'T12:00:00Z') - i * 864e5).toISOString().slice(0, 10));
  const v = (j, t) => l.find(x => x.jour === j && x.test === t) || { ouvertures: 0, telephones: 0 };
  const nom = j => new Date(j + 'T12:00:00Z').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const bloc = (titre, t) => { const a = v(auj, t), max = Math.max(1, ...jours.map(j => v(j, t).ouvertures));
    return `<section><h2>${titre}</h2><div class="g"><p><b>${a.ouvertures}</b>ouverture${a.ouvertures > 1 ? 's' : ''} aujourd’hui</p><p><b>${a.telephones}</b>téléphone${a.telephones > 1 ? 's' : ''} aujourd’hui</p><p class="t"><b>${duree(moyen(a))}</b>${moyen(a) === null ? 'temps moyen, pas encore mesuré aujourd’hui' : 'en moyenne par téléphone aujourd’hui'}</p></div><table><tr><th>Jour</th><th></th><th>Ouvertures</th><th>Tél.</th><th>Temps</th></tr>${jours.map(j => { const x = v(j, t); return `<tr><td>${nom(j)}</td><td class="b"><i style="width:${100 * x.ouvertures / max}%"></i></td><td>${x.ouvertures}</td><td>${x.telephones}</td><td>${duree(moyen(x))}</td></tr>`; }).join('')}</table></section>`; };
  return `<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Suivi Rubrik’Hub</title><style>body{margin:0;background:#F9D74F;color:#111;font:500 16px/1.4 system-ui,-apple-system,sans-serif}main{max-width:480px;margin:auto;padding:24px 12px}h1{font-size:29px;line-height:1.1;margin:0 8px 16px}section{background:#fff;border-radius:26px;padding:18px;margin-bottom:12px}h2{font-size:19px;margin:0 0 12px}.g{display:grid;grid-template-columns:1fr 1fr;gap:8px}.g p{margin:0;background:#FDEFB8;border-radius:16px;padding:12px;font-size:14px}.g b{display:block;font-size:34px;line-height:1.1}table{width:100%;border-collapse:collapse;margin-top:14px;font-size:14px}th{font-size:12px;text-align:right;color:#555}th:first-child,td:first-child{text-align:left;white-space:nowrap}td{padding:7px 0;border-top:1px solid #ddd;text-align:right}.g .t{grid-column:1/-1}td+td,th+th{padding-left:8px;white-space:nowrap}.b{width:40%;min-width:44px;padding:7px 0 7px 8px}.b i{display:block;height:10px;border-radius:5px;background:#111}small{display:block;margin:0 8px}</style><main><h1>Suivi Rubrik’Hub</h1>${bloc('Appli officielle', 0)}${bloc('Version test', 1)}<small>Totaux anonymes : aucun nom, compte ou identifiant. Un téléphone est compté une fois par jour. Le temps s’arrête quand l’appli est fermée ou après 2 minutes sans y toucher.</small></main></html>`;
}
