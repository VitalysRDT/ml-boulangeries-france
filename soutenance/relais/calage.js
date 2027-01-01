import '../lecteur/defilement.js'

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
  if (affiche === null || !avance || Math.abs(affiche - vise) > 0.5) { return vise; }
  const attendu = affiche + avance;
  return Math.max(affiche, vise + (attendu - vise) * Math.exp(-dt / 0.25));
}

/** Qui conduit : le Mac dès qu'il joue ; sinon le téléphone, s'il est parti seul ou si la liaison est perdue. */
export const conducteur = (distant, seul, relie) => seul && distant.mode !== "joue" && (seul.mode === "joue" || !relie) ? seul : distant;

export const { lignes, hauteur } = globalThis.Defilement

/** Faut-il tenir l'écran allumé ? Toujours quand un film est prêt, en cours ou en pause : on peut attendre son tour longtemps. Sinon, dix minutes après le dernier usage. inactif en ms. */
export const tenirAllume = (mode, fini, inactif) => (mode !== "repos" && !fini) || inactif < 10 * 60e3;

/** Le silence en cours, s'il dure au moins `mini` secondes : { reste, part }, part de 1 à 0. Les phrases sont { debut, fin }. */
export function silence(phrases, t, mini = 1) {
  const i = phrases.findIndex(p => t < p.debut);
  if (i < 0) { return null; }
  const de = i ? phrases[i - 1].fin : 0, duree = phrases[i].debut - de;
  return t < de || duree < mini ? null : { reste: phrases[i].debut - t, part: (phrases[i].debut - t) / duree };
}
