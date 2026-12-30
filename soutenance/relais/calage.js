// Le calage du prompteur sur le film : fonctions pures, sans écran ni réseau.
// Un état du film : { mode, t, vitesse, a } — à l'instant `a` de l'horloge du Mac (ms), le film en était à `t` (s).
// mode : joue | pause | attente (le film attend qu'on le lance) | repos (rien à l'écran).

export const REPOS = { mode: "repos", t: 0, vitesse: 1, a: 0 };

/** Écart entre l'horloge du Mac et celle du téléphone, d'après des allers-retours { part, revient, mac } (ms). Le plus rapide est le plus juste. */
export function ecartHorloges(essais) {
  if (!essais.length) { return null; }
  const e = essais.reduce((x, y) => y.revient - y.part < x.revient - x.part ? y : x);
  return { ecart: e.mac - (e.part + e.revient) / 2, doute: (e.revient - e.part) / 2 };
}

/** Où en est le film à l'instant `mac` (ms, horloge du Mac), sans jamais dépasser sa fin. */
export function position(etat, mac, fin = Infinity) {
  return Math.min(fin, Math.max(0, etat.mode === "joue" ? etat.t + (mac - etat.a) / 1000 * etat.vitesse : etat.t));
}

/** Ce que le prompteur affiche : il avance avec le film et rattrape un petit écart en douceur, un grand d'un coup. dt en secondes. */
export function rattraper(affiche, vise, dt, avance) {
  if (affiche === null || Math.abs(affiche - vise) > 0.5) { return vise; }
  const attendu = affiche + avance;
  return vise + (attendu - vise) * Math.exp(-dt / 0.25);
}

/** Qui conduit : le Mac dès qu'il joue ; sinon le téléphone, s'il est parti seul ou si la liaison est perdue. */
export const conducteur = (distant, seul, relie) => seul && distant.mode !== "joue" && (seul.mode === "joue" || !relie) ? seul : distant;

/** Lignes de l'écran : mots { d, f, phrase, y } dans l'ordre -> { d, f, phrase, y }, une par ligne. */
export function lignes(mots) {
  const l = [];
  for (const m of mots) { const z = l.at(-1); if (z && z.y === m.y && z.phrase === m.phrase) { z.f = m.f; } else { l.push({ ...m }); } }
  return l;
}

/** Faut-il tenir l'écran allumé ? Toujours quand un film est prêt, en cours ou en pause : on peut attendre son tour longtemps. Sinon, dix minutes après le dernier usage. inactif en ms. */
export const tenirAllume = (mode, fini, inactif) => (mode !== "repos" && !fini) || inactif < 10 * 60e3;

const doux = x => x * x * (3 - 2 * x);
/** Hauteur du texte à placer sur le repère de lecture. Une ligne y reste pendant sa première moitié, puis laisse monter la suivante, qui est en place quand on la commence. À la fin d'une phrase, la suivante arrive aussitôt et attend. */
export function hauteur(l, t) {
  if (!l.length || t <= l[0].d) { return l[0]?.y ?? 0; }
  let i = l.length - 1; while (l[i].d > t) { i--; }
  const ici = l[i], apres = l[i + 1];
  if (!apres) { return ici.y; }
  const [de, a] = apres.phrase === ici.phrase ? [(ici.d + apres.d) / 2, apres.d] : [ici.f, Math.min(apres.d, ici.f + 0.6)];
  if (t <= de) { return ici.y; }
  if (t >= a) { return apres.y; }
  return ici.y + (apres.y - ici.y) * doux((t - de) / (a - de));
}

/** Le silence en cours, s'il dure au moins `mini` secondes : { reste, part }, part de 1 à 0. Les phrases sont { debut, fin }. */
export function silence(phrases, t, mini = 1) {
  const i = phrases.findIndex(p => t < p.debut);
  if (i < 0) { return null; }
  const de = i ? phrases[i - 1].fin : 0, duree = phrases[i].debut - de;
  return t < de || duree < mini ? null : { reste: phrases[i].debut - t, part: (phrases[i].debut - t) / duree };
}
