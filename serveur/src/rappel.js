// Règles du rappel du soir. Les jours sont des numéros (jours depuis 1970), le joker est le lundi de la semaine où il a servi.
export const jn = s => { const [a, m, j] = s.split('-').map(Number); return Date.UTC(a, m - 1, j) / 864e5; };
export const lundi = n => n - (n + 3) % 7;

// Renvoie { titre, texte, dits } ou null s'il n'y a rien à dire ce soir. a.jour : dernière ouverture.
export function rappel(a, auj) {
  if (!a.jour) return null;
  const t = jn(auj), d = jn(a.jour), absent = t - d; if (absent <= 0) return null;
  // La série tient-elle encore, avec un joker par semaine pour les jours déjà manqués ?
  let j = a.joker, vivante = a.serie >= 2;
  for (let k = d + 1; vivante && k < t; k++) { if (lundi(k) === j) vivante = false; else j = lundi(k); }
  if (vivante) return lundi(t) === j
    ? { title: `Ta série de ${a.serie} jours s’arrête ce soir !`, body: 'Trois minutes suffisent pour la sauver.', dits: a.dits }
    : { title: `Ta série de ${a.serie} jours t’attend`, body: 'Passe lire ton édition et garde ton joker pour un autre jour.', dits: a.dits };
  // Sans série : après 3 jours, puis une semaine plus tard, puis plus rien
  if (absent >= 3 && a.dits === 0 || absent >= 10 && a.dits === 1) return { title: 'Tu te souviens de nous ?', body: 'Des bonnes nouvelles t’attendent dans Rubrik’Hub.', dits: a.dits + 1 };
  return null;
}
